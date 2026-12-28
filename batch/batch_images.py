from uuid import UUID
from threading import Lock
from pathlib import Path
from io import BytesIO
import numpy as np
from PIL import Image,ImageOps
from fastapi import APIRouter,HTTPException,Query,UploadFile
from app.services.inference.model_loader import ModelLoader
from app.services.system_service import SystemService
from app.settings import get_settings
from loguru import logger

router=APIRouter()
lock=Lock()
handle=None

@router.post('/api/projects/{project_id}/image-inference/{model_id}/{variant_id}')
def predict(project_id:UUID,model_id:UUID,variant_id:UUID,file:UploadFile,device:str='cpu',threshold:float=Query(0.4,ge=0,le=1)):
 global handle
 xml=get_settings().data_dir/'projects'/str(project_id)/'models'/str(model_id)/'variants'/str(variant_id)/'model.xml'
 if not xml.is_file():raise HTTPException(404,'model')
 if file.size and file.size>50*1024**2:raise HTTPException(413,'image')
 try:
  dev=SystemService().inference_device(device)
 except ValueError:raise HTTPException(409,'device')
 with lock:
  try:
   with Image.open(file.file,formats=['JPEG','PNG','WEBP','BMP','TIFF']) as img:
    if img.width*img.height>50000000:raise ValueError()
    image=ImageOps.exif_transpose(img).convert('RGB')
    rgb=np.array(image)
    preview=None
    if img.format=='TIFF':
     import base64
     image.thumbnail((1600,1600))
     out=BytesIO()
     image.save(out,format='JPEG',quality=89)
     preview='data:image/jpeg;base64,'+base64.b64encode(out.getvalue()).decode()
  except Exception:raise HTTPException(422,'image')
  try:
   if handle is None or (handle.model_id,handle.variant_id,handle.device)!=(model_id,variant_id,dev):
    if handle:
     ModelLoader.unload(handle)
     handle=None
    handle=ModelLoader.load(model_id,variant_id,xml,dev)
   m=handle.model
   if hasattr(m.params,'confidence_threshold'):m.set_param('confidence_threshold',threshold)
   result=m(rgb)
   items=[]
   if hasattr(result,'bboxes'):
    for i,(b,s) in enumerate(zip(result.bboxes,result.scores)):
     if s>=threshold:
      items.append(dict(box=list(map(float,b)),label=str(result.label_names[i]),score=float(s)))
   elif hasattr(result,'top_labels'):
    for label in result.top_labels:
     items.append(dict(label=str(label[1]),score=float(label[2])))
   else:raise ValueError('unsupported task')
   return dict(preview=preview,width=rgb.shape[1],height=rgb.shape[0],device=device,items=items)
  except Exception:
   logger.exception('Image inference failed')
   raise HTTPException(409,'model')

