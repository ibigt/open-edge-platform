from pathlib import Path
from types import SimpleNamespace as NS
from app.vision_export import build_meta,ordered,architecture
import json
assert ordered(['十','二','零'],['10','2','0'])==['零','二','十']
assert ordered(['b','a'],['uuid-z','uuid-a'])==['b','a']
for task,target in [('detection','detect'),('instance_segmentation','segment'),('segmentation','segment'),('classification','classify')]:
 for arch,size in [('yolo11-n','n'),('dfine-x','x'),('rfdetr-n','n'),('yolox-s','s'),('foo','?'),('abc-l','l'),('dfine-m','m')]:
  p=NS(name='中文/'+chr(92)+':*?"<>|',task=NS(task_type=task))
  m=NS(id='61032dbd-test',architecture='object-detection-'+arch,training_info=NS(label_schema_revision={'labels':[]}))
  f,raw=build_meta(p,m,NS(format='onnx',precision='fp16'),[next(Path('/application/data/projects').glob('624*/models/bd78*/variants/*/model.xml'))])
  j=json.loads(raw)
  assert f=='中文_________-'+arch.replace('-','_')+'-61032dbd-onnx-fp16.zip',f
  assert j['task_type']==target and j['size']==size
for xml in Path('/application/data/projects').glob('*/models/*/variants/*/*.xml'):
 f,raw=build_meta(p,m,NS(format='openvino',precision='fp16'),[xml])
 j=json.loads(raw)
 assert j['input_size']>0 and j['classes']
 print(xml.parents[2].name[:8],j['input_size'],j['classes'])
print('PASS')
