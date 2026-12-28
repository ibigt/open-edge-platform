import sqlite3,asyncio
from types import SimpleNamespace
from fastapi import FastAPI
from fastapi.testclient import TestClient
from app import resplit as r
from app.main import create_app
app=create_app()
jobs=[]
queue=SimpleNamespace(_lock=asyncio.Lock(),list_non_completed=lambda:jobs)
app.dependency_overrides[r.get_job_queue]=lambda:queue
client=TestClient(app)
pid='624eb079-9970-4ef8-92cc-d9a63770a73c'
url='/api/projects/'+pid+'/dataset/resplit/'
db=sqlite3.connect('/application/data/geti.db')
def check():
    return db.execute('select id,subset,subset_assigned_at,annotation_data from dataset_items order by id').fetchall()
before=check()
def post(path='preview',code=200,**extra):
    res=client.post(url+path,json=dict({'mode':'similar','seed':42,'ratios':[70,20,10]},**extra))
    print(path,res.status_code,res.text[:250])
    assert res.status_code==code
    return res.json()
post(code=409,ratios=[50,5,10])
jobs.append(SimpleNamespace(params=SimpleNamespace(project_id=pid)))
p=post()
assert p['busy'] and p['total']==354 and p['proposed']==[248,71,35,0]
post('apply',409,token=p['token'])
jobs.clear()
assert before==check()
for mode in ['similar','random']:
    p=post(mode=mode)
    a=post('apply',mode=mode,token=p['token'])
    assert a['backup'] and check()!=before
    post('apply',409,mode=mode,token=p['token'])
    q=post(mode='restore')
    post('apply',mode='restore',token=q['token'])
    assert before==check()
print('PASS')

