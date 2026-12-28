import {ActionButton,AlertDialog,Checkbox,DialogContainer} from '@geti-ui/ui';
import {Delete} from '@geti-ui/ui/icons';
import {Button,Text} from '@geti-ui/ui';
import {ActiveModel} from './header/active-model.component';
import {StreamInferenceDevices} from './aside/stream-inference-devices.component';
import {PipelineConfidenceThreshold} from './aside/pipeline-confidence-threshold.component';
import {useWebRTCConnection} from './stream/web-rtc-connection-provider';
const paths={
 grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
 photo:'M4 3h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM2 17l6-6 5 5 3-3 6 6M17 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 folder:'M2 18V6a2 2 0 0 1 2-2h6l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
 back:'M21 12H3m8-8-8 8 8 8',play:'M6 4v16l13-8Z',pause:'M8 5v14M16 5v14',prev:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',
 sliders:'M3 6h4m4 0h10M3 18h10m4 0h4M9 4v4M15 16v4M3 12h7m4 0h7M12 10v4',
 list:'M4 5h1m4 0h11M4 12h1m4 0h11M4 19h1m4 0h11',
};
export function Mark({icon}:{icon:keyof typeof paths}){
 return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path style={{fill:"none"}} d={paths[icon]}/></svg>
}
function Art(){
 return <svg width="144" height="104" viewBox="0 0 144 104" fill="none" aria-hidden="true">
  <g strokeWidth="1.8" strokeLinejoin="round">
  <rect x="22" y="24" width="82" height="59" rx="7" transform="rotate(-13 63 53)" fill="#193341" stroke="#377891"/>
  <rect x="33" y="18" width="82" height="60" rx="7" transform="rotate(9 74 48)" fill="#154862" stroke="#38a3cf"/>
  <rect x="29" y="29" width="86" height="62" rx="7" fill="#112a37" stroke="#63dbff"/>
  <path d="M36 79 58 54 77 74 89 62 108 82H36Z" stroke="#00c7fd" fill="#006988"/>
  <circle cx="88" cy="47" r="6" fill="#64e2ff"/>
  <circle cx="111" cy="80" r="16" fill="#00c7fd" stroke="#19313c" strokeWidth="3"/>
  <path d="M111 87V73m-6 6 6-6 6 6" stroke="#072533" strokeLinecap="round"/>
  <path d="M11 29h8m-4-4v8m108-16h10m-5-5v10" stroke="#48cffa" strokeLinecap="round"/>
  </g></svg>
}
function Thumb({file,result}:{file:File;result?:Result}){
 const [url,setUrl]=useState('');
 useEffect(()=>{const u=URL.createObjectURL(file);setUrl(u);return ()=>URL.revokeObjectURL(u)},[file]);
 return <span className="gi-thumb" style={{backgroundImage:'url('+(result?.preview||url)+')'}}><Mark icon="photo"/></span>
}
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
 const [drag,setDrag]=useState(false);
 const {stop:stopVideo,status}=useWebRTCConnection();
 useEffect(()=>{if(status==='connected'||status==='connecting')void stopVideo()},[status,stopVideo]);
 const [selected,setSelected]=useState(new Set<number>());
 const [pending,setPending]=useState<Set<number>|null>(null);
 const [grid,setGrid]=useState(false);
 const anchor=useRef<number|null>(null);
 const toggle=(i:number,range=false)=>{
  const from=range?(anchor.current??index):i;
  setSelected(old=>{
   const next=new Set(old);
   if(range){for(let k=Math.min(i,from);k<=Math.max(i,from);k++)next.add(k)}
   else if(next.has(i))next.delete(i);else next.add(i);
   return next;
  });
  if(!range)anchor.current=i;
 };
 const all=(checked:boolean)=>{setSelected(new Set(checked?files.map((_,i)=>i):[]));anchor.current=null};
 const ask=()=>{if(!busy&&files.length)setPending(selected.size?new Set(selected):new Set([index]))};
 const remove=()=>{
  if(!pending||busy)return;
  const kept=files.filter((_,i)=>!pending.has(i));
  const before=files.slice(0,index).filter((_,i)=>!pending.has(i)).length;
  results.current=results.current.filter((_,i)=>!pending.has(i));
  setDone(results.current.length);setFail(results.current.filter(a=>a.error).length);
  setFiles(kept);setIndex(Math.max(0,Math.min(before,kept.length-1)));
  all(false);setHint('');setPending(null);if(!kept.length)setGrid(false);
 };
 useEffect(()=>{
  if(!files.length||busy||pending)return;
  const keys=(e:KeyboardEvent)=>{
   if(e.defaultPrevented||e.isComposing||e.altKey||document.querySelector('[role="dialog"],[role="alertdialog"],[role="listbox"],[role="menu"]'))return;
   const el=e.target as HTMLElement;
   if(el?.closest?.('textarea,select,input:not([type=checkbox]),[contenteditable=true],[role=slider],[role=combobox],[role=spinbutton],.gi-fields,.gi-delay'))return;
   if(e.ctrlKey||e.metaKey){
    if(e.key.toLowerCase()==='a'){e.preventDefault();all(true)}
    return;
   }
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();
    const n=Math.min(files.length-1,Math.max(0,index+(e.key==='ArrowLeft'?-1:1)));
    if(e.shiftKey){if(anchor.current===null)anchor.current=index;toggle(n,true)}
    setIndex(n);
   }else if(e.key==='Delete'&&!e.repeat){e.preventDefault();ask()}
   else if(e.key==='Escape')all(false);
  };
  window.addEventListener('keydown',keys);
  return ()=>window.removeEventListener('keydown',keys);
 });
 useEffect(()=>{
  const el=document.querySelector(grid?'.gi-card[aria-current=true]':'.gi-entry[aria-current=true]');
  el?.scrollIntoView({block:'nearest'});
 },[index,grid,busy]);
 const check=(i:number)=><Checkbox aria-label={t('选择 ','Select ')+name(files[i])} isSelected={selected.has(i)} isDisabled={busy} onChange={()=>toggle(i)}/>;
 const pick=(e:React.MouseEvent,i:number)=>{
  if(e.shiftKey||e.ctrlKey||e.metaKey)toggle(i,e.shiftKey);
  else {setIndex(i);anchor.current=i}
 };
 const select=(input:HTMLInputElement)=>{
  const list=Array.from(input.files||[]);input.value='';load(list)
 };
 const load=(list:File[])=>{
  if(!list.length)return;
  const images=list.filter(f=>/\.(jpe?g|bmp|png|webp|tiff?)$/i.test(f.name));
  images.sort((a,b)=>name(a).localeCompare(name(b),undefined,{numeric:true}));
  if(!images.length){setHint(t('请选择支持的图片格式，导入文件夹请使用“选择文件夹”。','Choose supported images or use Select folder.'));return}
  if(busy||pending)return;
  setHint('');setFiles(old=>old.concat(images));
  if(list.length!==images.length)setHint(t('已跳过非支持格式 ','Unsupported files skipped ')+(list.length-images.length));
 };
 const start=async()=>{
  if(!model||!variant||busy)return;
  const controller=new AbortController();ctrl.current=controller;const signal=controller.signal;
  setGrid(false);all(false);setBusy(true);setHint('');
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
 const first=Math.floor(index/20)*20;
 const state=busy?t('推理中','Running'):finished?t('已完成','Complete'):done?t('已暂停','Paused'):current?t('准备就绪','Ready'):t('等待导入','Waiting for images');
 const actions=<div className="gi-actions">
    <Button variant={current?'secondary':'accent'} isDisabled={busy} onPress={()=>multi.current?.click()}><Mark icon="photo"/><Text>{current?t('添加图片','Add images'):t('选择图片','Select images')}</Text></Button>
    <Button variant="secondary" isDisabled={busy} onPress={()=>folder.current?.click()}><Mark icon="folder"/><Text>{current?t('添加文件夹','Add folder'):t('选择文件夹','Select folder')}</Text></Button>
 </div>;
 return <div className="gi">
  <input type="file" ref={multi} hidden multiple accept={accept} onChange={e=>select(e.currentTarget)}/>
  <input type="file" ref={el=>{folder.current=el;el?.setAttribute('webkitdirectory','')}} hidden multiple onChange={e=>select(e.currentTarget)}/>
  <div className="gi-left">
   <div className="gi-head">
    <button className="gi-back" onClick={()=>{stop();close()}} title={t('退出图片模式','Exit image mode')} aria-label={t('退出图片模式','Exit image mode')}><Mark icon="back"/></button>
    <h2>{t('批量图片推理','Batch inference')}</h2>
    <span className={'gi-status '+(busy||finished?'gi-active':'')}>{state}</span>
    {current&&actions}
   </div>
   {current&&<div className="gi-selectbar">
     <Checkbox aria-label={t('全选','Select all')} isDisabled={busy} isSelected={selected.size===files.length} isIndeterminate={selected.size>0&&selected.size<files.length} onChange={all}>{t('全选','Select all')}</Checkbox>
     <span>{selected.size?t('已选 ','Selected ')+selected.size+' / '+files.length:files.length+t(' 张图片',' images')}</span>
     <ActionButton isQuiet isDisabled={busy} aria-label={t('删除图片','Delete images')} onPress={ask}><Delete/><Text>{selected.size?t('删除所选','Delete selected'):t('删除当前','Delete current')}</Text></ActionButton>
     <div className="gi-spacer"/>
     <small>← → {t('切换','Navigate')}　Del {t('删除','Delete')}</small>
     <ActionButton isQuiet isDisabled={busy} onPress={()=>setGrid(!grid)} aria-label={grid?t('大图预览','Preview'):t('网格视图','Grid view')}><Mark icon={grid?'photo':'grid'}/><Text>{grid?t('大图预览','Preview'):t('网格视图','Grid view')}</Text></ActionButton>
   </div>}
   <DialogContainer onDismiss={()=>setPending(null)}>
    {pending&&<AlertDialog title={t('删除图片','Delete images')} variant="destructive" autoFocusButton="secondary"
     primaryActionLabel={t('确认删除','Delete')} secondaryActionLabel={t('取消','Cancel')} onPrimaryAction={remove}>
     <Text>{language==='en'?'Remove '+pending.size+' image(s) and their results from this queue? Local files and datasets will stay unchanged.':'确定从本次推理队列中删除 '+pending.size+' 张图片及对应的推理结果吗？本地原图和数据集不会受到影响。'}</Text>
     {pending.size===1&&<p style={{overflowWrap:'anywhere'}}>{name(files[Array.from(pending)[0]])}</p>}
    </AlertDialog>}
   </DialogContainer>
   {(!model||!variant||hint)&&<div role="alert">{!model||!variant?t('请先选择模型','Select a model'):hint}</div>}
   <div className={'gi-stage '+(drag?'gi-drag':'')+(current?' gi-filled':'')} onDragOver={e=>{e.preventDefault();if(!busy&&!pending)setDrag(true)}} onDragLeave={e=>{if(!(e.relatedTarget instanceof Node)||!e.currentTarget.contains(e.relatedTarget))setDrag(false)}} onDrop={e=>{e.preventDefault();setDrag(false);if(!busy&&!pending)load(Array.from(e.dataTransfer.files))}}>
    {current&&grid?<div className="gi-grid">
     {files.slice(first,first+20).map((file,j)=>{
      const i=first+j;
      return <div key={i} className="gi-card" aria-current={index===i} data-checked={selected.has(i)}>
       <button title={name(file)} onClick={e=>pick(e,i)} onDoubleClick={()=>{setIndex(i);setGrid(false)}}>
        <Thumb file={file} result={results.current[i]}/><span className="gi-name">{name(file)}</span>
       </button>
       <div className="gi-tick">{check(i)}</div>
      </div>
     })}
    </div>:current?<Picture file={current} result={r}/>:<div className="gi-drop">
     <Art/>
     <h3>{drag?t('松开以导入图片','Drop to import'):t('拖放图片到这里','Drop images here')}</h3>
     <p>{t('可一次选择多张图片，或导入整个文件夹','Select multiple images or import a folder')}</p>
     {actions}
     <small>JPG · PNG · BMP · WebP · TIFF &nbsp; | &nbsp; {t('每张 ≤ 50 MB，最多 5000 万像素','Up to 50 MB and 50 MP each')}</small>
    </div>}
   </div>
   {current&&<div className="gi-summary">
    <div className="gi-nav">
     <button disabled={busy||index===0} aria-label={t('上一张','Previous')} onClick={()=>setIndex(index-1)}><Mark icon="prev"/></button>
     {index+1} / {files.length}
     <button disabled={busy||index+1===files.length} aria-label={t('下一张','Next')} onClick={()=>setIndex(index+1)}><Mark icon="next"/></button>
    </div>
    <span className="gi-name" title={name(current)}>{name(current)}</span>
    <div className="gi-labels">{!r?(busy?t('正在推理…','Running…'):t('等待推理','Waiting')):r.error?<em>{r.error}</em>:r.items.length?r.items.map((a,i)=><span key={i}>{a.label} <b>{(a.score*100).toFixed(1)}%</b></span>):t('未检测到目标','No detections')}</div>
   </div>}
  </div>
  <aside className="gi-panel">
   <div className="gi-scroll">
    <h2><Mark icon="sliders"/>{t('推理配置','Inference settings')}</h2>
    <div className="gi-fields" inert={busy}>
     <ActiveModel stacked/>
     <StreamInferenceDevices/>
     <PipelineConfidenceThreshold/>
    </div>
    <div className="gi-delay"><span>{t('展示间隔','Display interval')}</span>
     <div>{[0,1000,2000,5000].map(x=><button key={x} disabled={busy} aria-pressed={delay===x} onClick={()=>setDelay(x)}>{x?x/1000+t(' 秒',' s'):t('连续','Off')}</button>)}</div>
    </div>
    <section className="gi-queue">
     <h2><Mark icon="list"/>{t('图片队列','Image queue')}<span>{files.length}</span></h2>
     {current?<><div className="gi-count" aria-live="polite"><span>{t('已处理','Processed')} {done} / {files.length}</span><span>{t('失败','Failed')} {fail}</span></div>
     <div className="gi-track"><div style={{width:100*done/files.length+'%'}}/></div>
     {files.length>20&&<select aria-label={t('队列分页','Pages')} disabled={busy} value={first} onChange={e=>setIndex(Number(e.target.value))}>{Array.from({length:Math.ceil(files.length/20)},(_,i)=><option key={i} value={i*20}>{i*20+1} – {Math.min(i*20+20,files.length)}</option>)}</select>}
     {files.slice(first,first+20).map((file,j)=>{
      const i=first+j,a=results.current[i];
      return <div key={i} className="gi-entry" aria-current={index===i} data-checked={selected.has(i)}>{check(i)}<button className="gi-row" disabled={busy} title={name(file)} onClick={e=>pick(e,i)}>
       <Thumb file={file} result={a}/><span className="gi-name">{name(file)}</span>
       {a?.error?<em>{t('失败','Failed')}</em>:a?<b>{a.items.length+t(' 个目标',' found')}</b>:busy&&index===i?state:'—'}</button></div>
     })}
     </>:<div className="gi-none"><Mark icon="photo"/>{t('导入后，图片将按文件名排序','Images will appear in filename order')}</div>}
    </section>
   </div>
   <div className="gi-bottom">
    <small>{current?t('退出或更改模型、设备、阈值将清空结果','Leaving or changing inference settings clears results'):t('仅用于本次推理，图片不会加入数据集','Images are not added to your dataset')}</small>
    <Button variant="accent" width="100%" isDisabled={!current||!variant||!model} onPress={()=>{if(busy)stop();else void start()}}><Text><span className="gi-primary"><Mark icon={busy?'pause':'play'}/>{busy?t('暂停','Pause'):finished?t('重新推理','Restart'):done?t('继续推理','Resume'):t('开始推理','Start inference')}</span></Text></Button>
   </div>
  </aside>
 </div>
}
