from pathlib import Path
from gbadapter import load_gpu
from model_api.models import Model
import cv2
d=next(Path('/application/data/projects').glob('7a3e*'))
for xml in sorted(d.glob('models/*/variants/*/*.xml')):
 print(xml,flush=True)
 m=load_gpu(xml)
 import onnxruntime as ort,numpy as np
 sess=ort.InferenceSession(str(next(xml.parent.parent.glob('*/*.onnx'))))
 cpu=Model.create_model(str(xml))
 m.set_callback(lambda r,u: print('callback',len(r.scores),u))
 for a in [m,cpu]:a.set_param('confidence_threshold',0.1)
 for f in list((d/'dataset').glob('*-thumb.jpg'))[:5]:
  im=cv2.imread(str(f))[:,:,::-1].copy()
  r=m(im);a=m.inference_adapter;d,meta=m.base_preprocess(im);x=a.preprocessor(d[a.input]);raw=sess.run(a.output_names,{a.input:x.astype('float32')});q=m.postprocess(dict(zip(a.output_names,raw)),meta)
  print(r.scores[:3],q.scores[:3],r.bboxes[:1],q.bboxes[:1],r.label_names[:1])
 m.infer_async(im,user_data='ok')
