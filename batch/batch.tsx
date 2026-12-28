import {useEffect,useRef,useState} from 'react';
import {usePipeline} from '../../hooks/api/pipeline.hook';
import {useProjectIdentifier} from '../../hooks/use-project-identifier.hook';
import {language} from '../../i18n/config';
import './batch.scss';

const t=(zh:string,en:string)=>language==='en'?en:zh;
export const batchTitle=t('图片文件','Image files');
export const openBatch=()=>window.dispatchEvent(new Event('geti-batch'));
type Item={label:string;score:number;box?:number[]};
type Result={preview?:string;width:number;items:Item[];device:string;error?:string};
const name=(f:File)=>f.webkitRelativePath||f.name;
const accept='.jpg,.jpeg,.png,.bmp,.webp,.tif,.tiff';
const gpu=t('NVIDIA GB10 · TensorRT','NVIDIA GB10 · TensorRT');
const unsupported=t('无法使用当前模型或设备，请检查模型或切换 CPU 后重试','Check model or retry on CPU');

function Picture({file,result}:{file:File;result?:Result}){
 const canvas=useRef<HTMLCanvasElement>(null);
 const [bad,setBad]=useState(false);
 useEffect(()=>{
  const c=canvas.current!;
  c.width=1;c.height=1;setBad(false);
  const url=URL.createObjectURL(file);
  const im=new Image();
  im.onload=()=>{
   const scale=Math.min(1,2200/Math.max(im.width,im.height));
   c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);
   const ctx=c.getContext('2d')!;
   ctx.drawImage(im,0,0,c.width,c.height);
   const px=Math.max(12,Math.round(c.width/65));
   ctx.font='bold '+px+'px system-ui';ctx.lineWidth=Math.max(2,px/8);
   for(const item of result?.items||[]){
    if(!item.box)continue;
    const [x,y,x2,y2]=item.box.map(v=>v*c.width/(result?.width||im.width));
    ctx.strokeStyle=ctx.fillStyle='#2bf7bc';
    ctx.strokeRect(x,y,x2-x,y2-y);
    const text=item.label+' '+(item.score*100).toFixed(1)+'%';
    const w=ctx.measureText(text).width+10;
    const left=Math.max(0,Math.min(c.width-w,x)),top=Math.max(0,y-px-8);
    ctx.fillRect(left,top,w,px+8);ctx.fillStyle='#062622';ctx.fillText(text,left+5,top+px+1);
   }
  };
  im.onerror=()=>setBad(true);
  im.src=result?.preview||url;
  return ()=>{im.onload=null;im.onerror=null;URL.revokeObjectURL(url)};
 },[file,result]);
 return <>{bad&&t('浏览器无法显示此图片','Preview unavailable')}<canvas ref={canvas} hidden={bad}/></>
}

export function BatchImages({close}:{close:()=>void}){
 const {data:p}=usePipeline();
 const id=useProjectIdentifier();
 const model=p.model?.id,variant=p.model_variant?.id;
 const threshold=p.inference?.confidence_threshold??p.model_variant?.optimal_confidence_threshold??0.4;
 const device=p.device;
 const key=[id,model,variant,device,threshold].join('/');
 const [files,setFiles]=useState<File[]>([]);
 const [index,setIndex]=useState(0);
 const [done,setDone]=useState(0);
 const [fail,setFail]=useState(0);
 const [busy,setBusy]=useState(false);
 const [hint,setHint]=useState('');
 const [delay,setDelay]=useState(1000);
 const results=useRef<Result[]>([]);
 const ctrl=useRef<AbortController|null>(null);
 const multi=useRef<HTMLInputElement>(null),folder=useRef<HTMLInputElement>(null);
 const reset=()=>{results.current=[];setIndex(0);setFail(0);setDone(0);setHint('')};
 const stop=()=>{ctrl.current?.abort();ctrl.current=null;setBusy(false)};
 useEffect(()=>{stop();reset();return ()=>ctrl.current?.abort()},[key]);
 const select=(input:HTMLInputElement)=>{
  const list=Array.from(input.files||[]);
  input.value='';
  if(!list.length)return;
  const images=list.filter(f=>/\.(jpe?g|bmp|png|webp|tiff?)$/i.test(f.name));
  images.sort((a,b)=>name(a).localeCompare(name(b),undefined,{numeric:true}));
  reset();setFiles(images);
  if(list.length!==images.length)setHint(t('已跳过非支持格式 ','Unsupported files skipped ')+(list.length-images.length));
 };
 const start=async()=>{
  if(!model||!variant||busy)return;
  const controller=new AbortController();ctrl.current=controller;const signal=controller.signal;
  setBusy(true);setHint('');
  const first=done===files.length?0:done;
  if(!first)reset();
  try{
   for(let i=first;i<files.length&&!signal.aborted;i++){
    setIndex(i);
    const data=new FormData();data.append('file',files[i]);
    let result:Result;
    try{
     const res=await fetch('/api/projects/'+id+'/image-inference/'+model+'/'+variant+'?device='+encodeURIComponent(device)+'&threshold='+threshold,{method:'POST',body:data,signal});
     if([422,413].includes(res.status))result={width:0,items:[],device,error:t('图片损坏或过大','Invalid or oversized image')};
     else if(!res.ok){setHint(unsupported);break}
     else result=await res.json();
    }catch{if(!signal.aborted)setHint(t('连接中断，请继续重试','Connection lost. Resume to retry.'));break}
    if(signal.aborted)break;
    results.current[i]=result;
    if(result.error)setFail(x=>x+1);
    setDone(i+1);
    if(delay&&i+1<files.length)await new Promise(r=>setTimeout(r,delay));
   }
  }finally{if(ctrl.current===controller)stop()}
 };
 const current=files[index],r=results.current[index];
 const finished=done===files.length&&done>0;
 return <div className="geti-batch">
  <header><strong>{t('批量图片推理','Batch inference')}</strong><span>{device.startsWith('cuda')?gpu:device.toUpperCase()} · {t('阈值','Threshold')} {Number(threshold.toFixed(3))}</span>
   <button onClick={()=>{stop();close()}}>{t('退出图片模式','Exit image mode')}</button></header>
  <div className="gb-tools">
   <input type="file" ref={multi} hidden multiple accept={accept} onChange={e=>select(e.currentTarget)}/>
   <input type="file" ref={el=>{folder.current=el;el?.setAttribute('webkitdirectory','')}} hidden multiple onChange={e=>select(e.currentTarget)}/>
   <button disabled={busy} onClick={()=>multi.current?.click()}>{t('选择图片','Select images')}</button>
   <button disabled={busy} onClick={()=>folder.current?.click()}>{t('选择文件夹','Select folder')}</button>
   <select aria-label={t('展示间隔','Display interval')} disabled={busy} value={delay} onChange={e=>setDelay(Number(e.target.value))}>
    <option value={0}>{t('连续推理','No delay')}</option>{[1,2,5].map(x=><option key={x} value={x*1000}>{x} s</option>)}
   </select>
   <button className="gb-start" disabled={!current||!variant||!model} onClick={busy?stop:start}>{busy?t('暂停','Pause'):finished?t('重新推理','Restart'):done?t('继续推理','Resume'):t('开始推理','Start inference')}</button>
   <span>{done} / {files.length} · {t('失败','Failed')} {fail}</span>
  </div>
  <progress value={done} max={files.length||1}/>
  {(!model||!variant||hint)&&<div role="alert">{!model||!variant?t('请先选择模型','Select a model'):hint}</div>}
  <main>{current?<Picture file={current} result={r}/>:<div><h2>{t('选择多张图片或整个文件夹','Choose images or a folder')}</h2>
   <p>JPG · PNG · BMP · WebP · TIFF</p><p>{t('按文件名顺序上传并推理，不加入数据集。无需启动视频流。','Files are processed in name order, outside the dataset. No video required.')}</p>
   <p>{t('单张最多 50 MB、5000 万像素。退出或更改模型、设备、阈值会清空结果。','Max 50 MB / 50 MP each. Exiting or changing model, device or threshold clears results.')}</p></div>}</main>
  {current&&<><div className="gb-nav">
   <button disabled={busy||!index} onClick={()=>setIndex(index-1)}>{t('上一张','Previous')}</button>
   <select disabled={busy} aria-label={t('查看图片','Review image')} value={index} onChange={e=>setIndex(Number(e.target.value))}>{busy?<option value={index}>{index+1} · {name(current)}</option>:files.map((f,i)=><option key={i} value={i}>{i+1} · {name(f)} {results.current[i]?.error?' ⚠':i<done?' ✓':''}</option>)}</select>
   <button disabled={busy||index>=files.length-1} onClick={()=>setIndex(index+1)}>{t('下一张','Next')}</button>
  </div><div className="gb-result">{!r?(busy?t('推理中，首次构建 GPU 引擎可能需要几分钟…','Running. Initial GPU build can take minutes…'):t('等待推理','Waiting')):r.error||(r.items.length?r.items.map(a=>a.label+' '+(a.score*100).toFixed(1)+'%').join('   ·   '):t('未检测到目标','No detections'))}</div></>}
 </div>
}
