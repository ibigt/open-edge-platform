"""Project-local dataset splitting. Published revisions and annotation payloads stay untouched."""
import asyncio
import hashlib
import json
import os
import random
import sqlite3
from collections import Counter, defaultdict
from contextlib import closing
from datetime import datetime, timezone
from typing import Literal
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from app.api.dependencies import get_job_queue
from app.settings import get_settings

router = APIRouter(prefix="/api/projects/{project_id}/dataset/resplit", tags=["Dataset split"])
SUBSETS = ("training", "validation", "testing", "unassigned")
LIMIT = asyncio.Semaphore(2)


class Split(BaseModel):
    ratios: list[int] = Field(min_length=3, max_length=3)
    mode: Literal["random", "similar", "restore"]
    seed: int = Field(ge=0, le=2147483647)
    token: str = Field(default="", max_length=64)


def fail(code):
    raise HTTPException(409, code)


def snapshot(db, pid):
    if not db.execute("SELECT 1 FROM projects WHERE id=?", (pid,)).fetchone():
        raise HTTPException(404, "project")
    rows = db.execute("""
        SELECT d.id,d.subset,d.subset_assigned_at,d.updated_at,m.video_id,m.type
        FROM dataset_items d JOIN media m ON m.id=d.id AND m.project_id=d.project_id
        WHERE d.project_id=? AND d.user_reviewed=1 AND d.annotation_data IS NOT NULL
          AND d.annotation_data!='null' AND m.type!='video' ORDER BY d.id
    """, (pid,)).fetchall()
    return rows


def counts(labels):
    c = Counter(labels)
    return [c[k] for k in SUBSETS]


def targets(n, ratios):
    if sum(ratios)!=100 or min(ratios)<1:
        fail("ratios")
    sizes = [max(1,n*r//100) for r in ratios]
    while sum(sizes)!=n:
        delta = 1 if sum(sizes)<n else -1
        i = max((i for i in range(3) if delta>0 or sizes[i]>1),
                key=lambda i: delta*(n*ratios[i]-sizes[i]*100))
        sizes[i]+=delta
    return sizes


def clusters(rows, folder, similar):
    parents = list(range(len(rows)))
    def root(i):
        while parents[i]!=i:
            parents[i]=parents[parents[i]]
            i=parents[i]
        return i

    videos = {}
    if similar:
        import cv2
        import numpy as np
        seen = {}
        bands = defaultdict(list)
    for i,(mid,_,_,_,video,kind) in enumerate(rows):
        if video:
            parents[i]=videos.setdefault(video,i)
        if not similar or video:
            continue
        thumb = folder / (str(UUID(mid))+"-thumb.jpg")
        image = cv2.imread(str(thumb),cv2.IMREAD_GRAYSCALE)
        if image is None:
            fail("thumb")
        small = cv2.resize(image,(32,32),interpolation=cv2.INTER_AREA).astype(np.float32)
        d = cv2.dct(small)[:8,:8].ravel()[1:]
        ph = int.from_bytes(np.packbits(d>np.median(d)).tobytes(),"little")
        # Five bands guarantee a shared band when at most four bits differ.
        if ph in seen:
            parents[i]=root(seen[ph])
            continue
        seen[ph]=i
        for band in range(5):
            bucket=bands[band,(ph>>(13*band))&8191]
            for other in bucket:
                if (ph^other).bit_count()<=4:
                    parents[root(i)]=root(seen[other])
            bucket.append(ph)
    groups=defaultdict(list)
    for i,row in enumerate(rows):
        groups[root(i)].append(row[0])
    return list(groups.values())


def allocate(groups, sizes, seed):
    if len(groups)<3:
        fail("groups")
    random.Random(seed).shuffle(groups)
    groups.sort(key=len,reverse=True)
    left=sizes.copy()
    plan={}
    for idx,group in enumerate(groups):
        empty=[j for j in range(3) if left[j]==sizes[j]]
        choices=empty if len(groups)-idx==len(empty) else range(3)
        j=max(choices,key=lambda j:left[j])
        left[j]-=len(group)
        plan.update(dict.fromkeys(group,SUBSETS[j]))
    return plan


def digest(data):
    return hashlib.sha256(json.dumps(data,sort_keys=True).encode()).hexdigest()


def run(pid, spec, apply=False):
    settings=get_settings()
    folder=settings.data_dir/"split-backups"/pid
    with closing(sqlite3.connect(str(settings.data_dir/settings.database_file),timeout=5)) as db:
        db.execute("PRAGMA foreign_keys=ON")
        rows=snapshot(db,pid)
        old={r[0]:r[1] for r in rows}
        if len(rows)<3:
            fail("few")
        sizes=targets(len(rows),spec.ratios)
        latest=max(folder.glob("*.json"),default=None)
        if spec.mode=="restore":
            if not latest:
                fail("noBackup")
            backup=json.loads(latest.read_text())
            if backup["after"]!=old or backup["project"]!=pid or set(old)!=set(backup["before"]):
                fail("staleBackup")
            plan=backup["before"]
            if not set(plan.values()).issubset(SUBSETS):
                fail("staleBackup")
            groups=[]
        else:
            groups=clusters(rows,settings.data_dir/"projects"/pid/"dataset",spec.mode=="similar")
            plan=allocate(groups,sizes,spec.seed)
        token=digest([pid,rows,plan,spec.mode,spec.ratios,spec.seed])
        changed=[mid for mid in plan if old[mid]!=plan[mid]]
        result=dict(token=token,current=counts(old.values()),proposed=counts(plan.values()),
                    changed=len(changed),total=len(rows),groups=len(groups),target=sizes,
                    backup=latest.stem if latest else None)
        if not apply:
            return result
        if spec.token!=token or not changed:
            fail("stale")
        with db:
            db.execute("BEGIN IMMEDIATE")
            if snapshot(db,pid)!=rows:
                fail("stale")
            folder.mkdir(parents=True,exist_ok=True,mode=0o700)
            key=datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%S%fZ")+"-"+uuid4().hex[:8]
            tmp=folder/(key+".tmp")
            with tmp.open("x") as f:
                json.dump(dict(project=pid,before=old,after=plan,
                               assigned={r[0]:r[2] for r in rows},mode=spec.mode,
                               seed=spec.seed,ratios=spec.ratios),f)
                f.flush()
                os.fsync(f.fileno())
            restore=spec.mode=="restore"
            db.executemany("""UPDATE dataset_items SET subset=?,
                subset_assigned_at=CASE WHEN ? THEN ? ELSE CURRENT_TIMESTAMP END,
                updated_at=CURRENT_TIMESTAMP WHERE id=? AND project_id=?""",
                [(plan[mid],restore,backup["assigned"][mid] if restore else None,mid,pid) for mid in changed])
            if {r[0]:r[1] for r in snapshot(db,pid)}!=plan:
                fail("stale")
            tmp.rename(folder/(key+".json"))
            result["backup"]=key
        return result


@router.post("/preview")
async def preview(project_id: UUID,spec: Split,queue=Depends(get_job_queue)):
    async with LIMIT:
        result=await asyncio.to_thread(run,str(project_id),spec)
    result["busy"]=any(str(getattr(j.params,"project_id",None))==str(project_id) for j in queue.list_non_completed())
    return result


@router.post("/apply")
async def apply(project_id: UUID,spec: Split,request: Request,queue=Depends(get_job_queue)):
    if request.headers.get("sec-fetch-site","same-origin") not in ("same-origin","none") or not spec.token:
        raise HTTPException(403,"preview")
    async with queue._lock:
        if any(str(getattr(j.params,"project_id",None))==str(project_id) for j in queue.list_non_completed()):
            fail("busy")
        return await asyncio.to_thread(run,str(project_id),spec,True)

