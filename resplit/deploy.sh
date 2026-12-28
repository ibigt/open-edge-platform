set -eu -o pipefail
cd /home/nvidia/workspace/open-edge-platform
exec >>resplit/deploy.log 2>&1
date
idle(){
 curl -kfSs --max-time 10 https://localhost:7860/api/jobs | python3 -c 'import json,sys
jobs=json.load(sys.stdin)
assert isinstance(jobs,list) and jobs
pending=[(x["status"],x["progress"]) for x in jobs if x["status"] not in ("DONE","FAILED","CANCELLED","CANCELED")]
print(pending)
sys.exit(bool(pending))'
}
for i in {1..240}; do
 if idle && sleep 10 && idle; then
   cmp compose.yaml resplit/before.yaml
   grep -q 'image: local/geti:3.2.0-gb10-zh-split$' resplit/after.yaml
   docker compose -f resplit/after.yaml --project-directory "$PWD" config -q
   idle || continue
   date
   cp resplit/after.yaml compose.yaml
   if docker compose up -d --wait --wait-timeout 150 geti && curl -kfSs --max-time 30 -H 'Content-Type: application/json' -d '{"mode":"random","ratios":[70,20,10],"seed":42}' https://localhost:7860/api/projects/624eb079-9970-4ef8-92cc-d9a63770a73c/dataset/resplit/preview | python3 -c 'import json,sys;p=json.load(sys.stdin);print(p["total"],p["current"]);assert p["token"]'; then
      echo DEPLOYED
      date
      exit 0
   fi
   echo ROLLBACK
   cp resplit/before.yaml compose.yaml
   docker compose up -d --wait --wait-timeout 150 geti
   exit 1
 fi
 sleep 20
done
echo TIMEOUT
exit 2
