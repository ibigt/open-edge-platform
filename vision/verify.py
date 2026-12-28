import hashlib,io,json,ssl,sys,urllib.request,zipfile
from pathlib import Path
from email.message import Message
base='https://localhost:'+sys.argv[1]+'/api/projects/624eb079-9970-4ef8-92cc-d9a63770a73c/models/bd78465f-da78-416f-8581-1771923c97fd'
def get(url): return urllib.request.urlopen(url,context=ssl._create_unverified_context(),timeout=150)
mode=sys.argv[2]
baseline=Path('vision/original.json')
original={} if mode=='old' else json.loads(baseline.read_text())
for v in json.load(get(base))['variants']:
 if v['files_deleted']: continue
 fmt,prec=v['format'],v['precision']
 with get(base+'/variants/'+v['id']+'/binary') as res:
  fn=res.headers.get_filename()
  data=res.read()
 with zipfile.ZipFile(io.BytesIO(data)) as z:
  assert z.testzip() is None
  hashes={p:hashlib.sha256(z.read(p)).hexdigest() for p in z.namelist() if p!='vision_meta.json'}
  print(fn,list(hashes),flush=True)
  key=fmt+'-'+prec
  if mode=='old':
   original[key]=hashes
   continue
  assert hashes==original[key],(hashes.keys(),original[key].keys())
  assert z.namelist().count('vision_meta.json')==1
  raw=z.read('vision_meta.json')
  m=json.loads(raw)
  expected='叶片污渍-yolox_s-bd78465f-'+key
  assert fn==expected+'.zip',(fn,expected)
  assert '叶片污渍'.encode() in raw
  assert m==dict(name=expected,model_id='bd78465f',series='Geti',model_arch='yolox_s',task_type='detect',size='s',classes=['叶片污渍'],input_size=640,format=fmt,precision=prec,description='Geti 导出 · 项目: 叶片污渍 · 架构: yolox_s · 格式: '+key),m
  if fmt=='openvino':
   print(raw.decode())
   if mode=='live':Path('vision',fn).write_bytes(data)
assert {k.split('-')[0] for k in original}=={'openvino','onnx','pytorch'}
if mode=='old':baseline.write_text(json.dumps(original))
print('PASS')
