from pathlib import Path
import hashlib,fcntl,os
def engine_path(path):
 import tensorrt as trt,torch
 folder=Path('/application/data/trt-cache')
 folder.mkdir(mode=0o700,exist_ok=True)
 key=hashlib.sha256(path.read_bytes()).hexdigest()+'-'+trt.__version__+'-'+torch.cuda.get_device_name().replace(' ','_')
 out=folder/(key+'.plan')
 with (folder/'build.lock').open('a') as lock:
  fcntl.flock(lock,fcntl.LOCK_EX)
  if not out.exists():
   logger=trt.Logger(trt.Logger.ERROR)
   builder=trt.Builder(logger)
   net=builder.create_network(0)
   parser=trt.OnnxParser(net,logger)
   if not parser.parse_from_file(str(path)):raise RuntimeError(str(parser.get_error(0)))
   config=builder.create_builder_config()
   config.builder_optimization_level=1
   config.set_memory_pool_limit(trt.MemoryPoolType.WORKSPACE,2**30)
   x=net.get_input(0)
   print(path,x.shape,[net.get_output(i).shape for i in range(net.num_outputs)],flush=True)
   if x.shape[0]<0:
    p=builder.create_optimization_profile()
    s=(1,*x.shape[1:])
    p.set_shape(x.name,s,s,s)
    config.add_optimization_profile(p)
   data=builder.build_serialized_network(net,config)
   if not data:raise RuntimeError('TensorRT build failed')
   tmp=out.with_suffix('.part')
   tmp.write_bytes(bytes(data))
   os.replace(tmp,out)
 return out
if __name__=='__main__':
 for f in sorted(Path('/application/data/projects').glob('7a3e*/models/*/variants/*/model.onnx')):
  print(engine_path(f),flush=True)
