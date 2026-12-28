#!/bin/bash
set -eu -o pipefail
api=https://127.0.0.1:7860
idle(){
 curl --max-time 10 -kfsS "$api/api/jobs" | python3 -c 'import json,sys; jobs=json.load(sys.stdin);sys.exit(0 if isinstance(jobs,list) and all(j["status"] in ("DONE","FAILED","CANCELLED") for j in jobs) else 1)'
}
same(){
 cmp -s compose.yaml precision/before.yaml && [ "$(docker compose ps -q geti)" = "$1" ] && curl --max-time 10 -kfsS "$api/" |cmp -s - retryui/ui/dist/index.html
}
same "$1" || exit 2
echo "Waiting for current jobs to finish"
while true;do
 if idle; then
   sleep 25
   if idle;then break;fi
 fi
 sleep 20
done
same "$1" || exit 2
idle || exit 3
echo "Idle. Switching image"
cp precision/after.yaml compose.yaml
if docker compose up -d --no-build --no-deps geti; then
 for i in $(seq 1 60); do
  sleep 3
  if curl -kfs --max-time 5 "$api/api/system/info" >/dev/null && curl -kfs --max-time 5 "$api/" |cmp -s - precision/ui/dist/index.html && curl -kfs --max-time 5 "$api/api/jobs" >/dev/null; then
    echo "Ready: precision";exit 0
  fi
 done
fi
echo "Failed health check"
cmp compose.yaml precision/after.yaml || exit 4
if curl --max-time 5 -kfs "$api/api/jobs" >/dev/null && ! idle; then exit 5;fi
cp precision/before.yaml compose.yaml
docker compose up -d --no-build --no-deps geti
echo "Rolled back"
exit 1
