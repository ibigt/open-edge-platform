set -eu -o pipefail
cd /home/nvidia/workspace/open-edge-platform
exec >>batch/deploy.log 2>&1
date
idle(){
 curl -kfSs --max-time 10 https://localhost:7860/api/jobs | python3 -c 'import json,sys
jobs=json.load(sys.stdin)
assert isinstance(jobs,list)
pending=[(x["status"],x["progress"]) for x in jobs if x["status"] not in ("DONE","FAILED","CANCELLED","CANCELED")]
print(pending)
sys.exit(bool(pending))'
}
verify(){
 curl -kfSs --max-time 30 https://localhost:7860/api/system/devices/inference | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d);assert {"cpu","cuda"}<={x["type"] for x in d}' || return 1
 curl -kfSs --max-time 20 https://localhost:7860/projects/7a3e74c4-f945-48b7-b58c-9eb6d7673337/inference | cmp - batch/ui/dist/index.html || return 1
 test "$(curl -ks -o /dev/null -w '%{http_code}' --max-time 15 -X POST https://localhost:7860/api/projects/7a3e74c4-f945-48b7-b58c-9eb6d7673337/image-inference/0d67abd6-e402-4ee0-90a9-5dce6f77492c/a9cb9e32-a050-4a38-91c2-c2a58bb02bfc)" = 422
}
for i in {1..2880}; do
 if idle && sleep 15 && idle; then
  cmp compose.yaml batch/before.yaml
  test "$(docker image inspect -f '{{.Id}}' local/geti:gb10-zh-images)" = sha256:3389e5297d2cffb1b3882398dc685dfdc88e7e4585fa7b642bc000fd551cd739
  docker compose -f batch/after.yaml --project-directory "$PWD" config -q
  idle || continue
  date
  cp batch/after.yaml compose.yaml
  if docker compose up -d --wait --wait-timeout 150 geti && verify; then
   echo DEPLOYED
   date
   exit 0
  fi
  echo ROLLBACK
  cp batch/before.yaml compose.yaml
  docker compose up -d --wait --wait-timeout 150 geti
  exit 1
 fi
 sleep 30
done
echo TIMEOUT
exit 2
