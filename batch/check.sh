verify(){
 curl -kfSs --max-time 30 https://localhost:17863/api/system/devices/inference | python3 -c 'import json,sys;d=json.load(sys.stdin);print(d);assert {"cpu","cuda"}<={x["type"] for x in d}' || return 1
 curl -kfSs --max-time 20 https://localhost:17863/projects/7a3e74c4-f945-48b7-b58c-9eb6d7673337/inference | cmp - batch/ui/dist/index.html || return 1
 test "$(curl -ks -o /dev/null -w '%{http_code}' --max-time 15 -X POST https://localhost:17863/api/projects/7a3e74c4-f945-48b7-b58c-9eb6d7673337/image-inference/0d67abd6-e402-4ee0-90a9-5dce6f77492c/a9cb9e32-a050-4a38-91c2-c2a58bb02bfc)" = 422
}
