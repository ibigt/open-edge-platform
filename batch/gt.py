from pathlib import Path
from gbadapter import load_gpu
from model_api.models import Model
import cv2
d=next(Path('/application/data/projects').glob('7a3e*'))
for xml in sorted(d.glob('models/*/variants/*/*.xml')):
 print(xml,flush=True)
 m=load_gpu(xml)
 cpu=Model.create_model(str(xml))
 m.set_callback(lambda r,u: print('callback',len(r.scores),u))
 for a in [m,cpu]:a.set_param('confidence_threshold',0.1)
 for f in list((d/'dataset').glob('*-thumb.jpg'))[:5]:
  im=cv2.imread(str(f))[:,:,::-1].copy()
  r=m(im);q=cpu(im)
  print(r.scores[:3],q.scores[:3],r.bboxes[:1],q.bboxes[:1],r.label_names[:1])
 m.infer_async(im,user_data='ok')
