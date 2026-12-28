import numpy as np,torch,tensorrt as trt,onnx
from types import SimpleNamespace
from model_api.adapters.onnx_adapter import ONNXRuntimeAdapter,load_parameters_from_onnx
from model_api.models import Model
from threading import Lock
try:
 from .gbengine import engine_path
except ImportError:
 from gbengine import engine_path

class GBAdapter(ONNXRuntimeAdapter):
 def __init__(self,path):
  self.guard=Lock()
  self.logger=trt.Logger(trt.Logger.ERROR)
  self.runtime=trt.Runtime(self.logger)
  self.engine=e=self.runtime.deserialize_cuda_engine(engine_path(path).read_bytes())
  self.ctx=c=e.create_execution_context()
  self.stream=torch.cuda.Stream()
  self.names=[e.get_tensor_name(i) for i in range(e.num_io_tensors)]
  self.input=next(n for n in self.names if e.get_tensor_mode(n)==trt.TensorIOMode.INPUT)
  self.output_names=[n for n in self.names if n!=self.input]
  shape=(1,*e.get_tensor_shape(self.input)[1:])
  if not c.set_input_shape(self.input,shape):raise ValueError('input shape')
  self.buffers={}
  for n in self.names:
   s=tuple(c.get_tensor_shape(n))
   if min(s)<0:raise ValueError('dynamic output')
   dt=torch.from_numpy(np.empty((),dtype=trt.nptype(e.get_tensor_dtype(n)))).dtype
   self.buffers[n]=torch.empty(s,device='cuda',dtype=dt)
   c.set_tensor_address(n,self.buffers[n].data_ptr())
  def meta(n):
   x=self.buffers[n]
   return SimpleNamespace(name=n,shape=list(x.shape),type='tensor('+str(x.dtype).split('.')[-1].replace('float32','float')+')')
  self.session=SimpleNamespace(get_inputs=lambda:[meta(self.input)],get_outputs=lambda:[meta(n) for n in self.output_names])
  self.model=onnx.load(path)
  self.onnx_metadata=load_parameters_from_onnx(self.model)
  self.preprocessor=lambda x:x
 def infer_sync(self,dict_data):
  x=np.ascontiguousarray(self.preprocessor(dict_data[self.input]))
  with self.guard,torch.cuda.stream(self.stream):
   buf=self.buffers[self.input]
   if tuple(buf.shape)!=x.shape:raise ValueError((x.shape,buf.shape))
   buf.copy_(torch.from_numpy(x))
   if not self.ctx.execute_async_v3(self.stream.cuda_stream):raise RuntimeError('TRT execution')
   return {n:self.buffers[n].cpu().numpy() for n in self.output_names}
 def infer_async(self,dict_data,callback_data):
  self.callback_fn(self.infer_sync(dict_data),callback_data)
 def get_raw_result(self,infer_result):
  return infer_result

def load_gpu(xml):
 f=next(xml.parent.parent.glob('*/model.onnx'),None)
 if not f:raise ValueError('Missing ONNX variant')
 return Model.create_model(GBAdapter(f))

