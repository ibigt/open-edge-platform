from pathlib import Path
from gbadapter import load_gpu
import cv2,traceback,gc
for xml in Path('/application/data/projects').glob('624*/models/409*/variants/*/model.xml'):
 try:
  if not list(xml.parent.parent.glob('*/model.onnx')):continue
  d=xml.parents[4]
  im=cv2.imread(str(next(d.glob('dataset/*-thumb.jpg'))))[:,:,::-1].copy()
  m=load_gpu(xml)
  r=m(im)
  print('PASS',xml.parents[2].name,r.scores[:2],flush=True)
  del m
  gc.collect()
 except Exception:traceback.print_exc()

