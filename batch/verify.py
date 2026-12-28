from app.main import create_app
from fastapi.testclient import TestClient
from pathlib import Path
from app.services.system_service import SystemService
c=TestClient(create_app())
print(SystemService().inference_devices())
d=next(Path('/application/data/projects').glob('7a3e*'))
for xml in sorted(d.glob('models/*/variants/*/*.xml'))[:2]:
 url=f'/api/projects/{d.name}/image-inference/{xml.parents[2].name}/{xml.parent.name}'
 for device in ['cpu','cuda-0']:
  for f in list((d/'dataset').glob('*-thumb.jpg'))[:2]:
   r=c.post(url,params={'device':device,'threshold':0.1},files={'file':('x.jpg',f.read_bytes())})
   print(r.status_code,r.text[:200],flush=True)
   assert r.status_code==200
  assert c.post(url,files={'file':('bad.jpg',b'bad')}).status_code==422
print('PASS')
