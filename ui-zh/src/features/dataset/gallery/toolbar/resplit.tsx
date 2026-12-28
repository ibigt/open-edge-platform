import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@geti-ui/ui';
import { useQueryClient } from '@tanstack/react-query';
import { useProjectIdentifier } from 'hooks/use-project-identifier.hook';
import { language } from '../../../../i18n/config';
import './resplit.scss';

const t = (zh:string,en:string) => language==='en'?en:zh;
const title=t('重新划分数据集','Resplit dataset');
const names=[t('训练','Training'),t('验证','Validation'),t('测试','Testing'),t('未分配','Unassigned')];
const errors: Record<string,string>={
    few:t('至少需要 3 个已审核的标注样本。','At least 3 reviewed samples are required.'),
    ratios:t('三个比例都必须是正整数，合计为 100%。','Enter positive whole percentages totaling 100%.'),
    groups:t('独立组不足 3 个。可尝试随机划分，或补充不同来源的数据。','Fewer than 3 groups. Try random splitting or add distinct sources.'),
    thumb:t('无法读取部分缩略图，请检查文件或改用随机划分。','Missing thumbnails. Check the files or try random splitting.'),
    busy:t('此项目有任务正在执行或排队。请在任务结束后重新预览。','This project has pending or active jobs. Preview again after they finish.'),
    stale:t('样本或划分已变化，请重新预览。','The dataset changed. Preview again.'),
    staleBackup:t('当前样本或划分与备份不匹配，无法直接恢复。','Cannot restore because the dataset has changed.'),
    noBackup:t('尚无可恢复的备份。','No previous split to restore.'),
    network:t('请求未完成，请刷新页面核对当前划分。','Request failed. Refresh to check the current split.'),
};
type Plan={total:number; current:number[]; proposed:number[]; changed:number; groups:number;target:number[]; token:string;busy:boolean;backup:string|null};
const colors=['#51bbf3','#4bceaa','#d3a4ff','#8996a5'];

export const Resplit = () => {
    const [open,setOpen]=useState(false);
    const id=useProjectIdentifier();
    return <>
        <Button variant="secondary" onPress={()=>setOpen(true)}>{title}</Button>
        {open && createPortal(<SplitDialog key={id} id={id} close={()=>setOpen(false)}/>, document.body)}
    </>;
};

function SplitDialog({id,close}:{id:string;close:()=>void}){
    const ref=useRef<HTMLDialogElement>(null);
    const client=useQueryClient();
    const [ratios,setRatios]=useState([70,20,10]);
    const [mode,setMode]=useState('similar');
    const [seed,setSeed]=useState(()=>Math.floor(Math.random()*2147483647));
    const [plan,setPlan]=useState<Plan>();
    const [error,setError]=useState('');
    const [saving,setSaving]=useState(false);
    const [success,setSuccess]=useState('');
    const [agreed,setAgreed]=useState(false);
    const restore=mode==='restore';
    const valid=ratios.every(x=>Number.isInteger(x)&&x>0)&&ratios.reduce((a,b)=>a+b,0)===100;
    const url='/api/projects/'+id+'/dataset/resplit/';
    const request=async(path:string,signal?:AbortSignal,token='')=>{
        const response=await fetch(url+path,{method:'POST',signal,headers:{'Content-Type':'application/json'},
            body:JSON.stringify({ratios:restore?[70,20,10]:ratios,mode,seed,token})});
        const data=await response.json();
        if(!response.ok)throw new Error(errors[data.detail]||errors.network);
        return data as Plan;
    };
    useEffect(()=>{
        const dialog=ref.current!;
        dialog.showModal();
        return ()=>dialog.close();
    },[]);
    useEffect(()=>{
        const controller=new AbortController();
        setPlan(undefined);setError('');setAgreed(false);
        if(!restore&&!valid){setError(errors.ratios);return;}
        const timer=setTimeout(()=>{
            request('preview',controller.signal).then(x=>{if(!controller.signal.aborted)setPlan(x)})
            .catch(e=>{if(!controller.signal.aborted)setError(e instanceof TypeError?errors.network:e.message)});
        },300);
        return ()=>{clearTimeout(timer);controller.abort()};
    },[ratios,mode,seed,id]);
    const save=async()=>{
        if(!plan||saving||!agreed||plan.busy||!plan.changed)return;
        setSaving(true);
        try{
            const result=await request('apply',undefined,plan.token);
            setSuccess(result.backup||'OK');
            void client.invalidateQueries();
        }catch(e){setError(e instanceof Error&&!(e instanceof TypeError)?e.message:errors.network);setPlan(undefined)}
        finally{setSaving(false)}
    };
    const notice=error||(plan?.busy?errors.busy:'');
    return <dialog ref={ref} className="geti-split" aria-labelledby="split-heading" onCancel={e=>{e.preventDefault();if(!saving)close()}}>
        <h2 id="split-heading">{title}</h2>
        {success?<section role="status">
            <h3>{restore?t('已恢复上一次划分','Previous split restored'):t('数据集已重新划分','Dataset resplit complete')}</h3>
            <p>{names.map((name,i)=>name+' '+plan?.proposed[i]).join('  /  ')}</p>
            <p>{t('操作前的划分已备份，备份编号','Previous split saved as')} <code>{success}</code></p>
        </section>:<>
        <p>{t('作用于当前项目的全部已审核标注样本，不受页面筛选和视图限制。原图、标注和历史数据集版本保持不变。','Applies to all reviewed samples in this project, regardless of filters or view. Images, annotations and past revisions stay intact.')}</p>
        <fieldset disabled={saving}>
            <label>{t('划分方式','Method')}
                <select value={mode} onChange={e=>setMode(e.target.value)}>
                    <option value="similar">{t('相似图片分组','Group similar images')}</option>
                    <option value="random">{t('随机划分','Random split')}</option>
                    <option value="restore">{t('恢复上一次划分','Restore previous split')}</option>
                </select>
            </label>
            {!restore&&<div className="split-inputs">{names.slice(0,3).map((n,i)=><label key={n}>{n} %
                <input type="number" min={1} max={98} step={1} value={Number.isNaN(ratios[i])?'':ratios[i]}
                onChange={e=>setRatios(ratios.map((v,j)=>j===i?e.target.valueAsNumber:v))}/>
            </label>)}</div>}
        </fieldset>
        <p>{restore?t('恢复最近一次操作前的样本归属。当前划分也会自动备份。','Restore the last split. The current split will also be backed up.'):
            t('同一视频的帧保持在一起。分组时实际数量可能偏离目标。','Frames of one video stay together. Groups can shift actual counts.')}</p>
        {plan&&<section>
            <strong>{t('分配预览','Preview')} · {plan.total} {t('个样本','samples')}</strong>
            <div className="split-bar">{plan.proposed.map((v,i)=><span key={i} style={{flex:v,backgroundColor:colors[i]}}/>)}</div>
            <table><thead><tr><th>{t('子集','Subset')}</th><th>{t('当前','Now')}</th>{!restore&&<th>{t('目标','Target')}</th>}<th>{t('调整后','After')}</th></tr></thead>
            <tbody>{names.map((n,i)=>i===3&&!plan.current[i]&&!plan.proposed[i]?null:<tr key={n}>
                <td><i style={{background:colors[i]}}/>{n}</td><td>{plan.current[i]}</td>{!restore&&<td>{plan.target[i]??0}</td>}<td><b>{plan.proposed[i]}</b></td>
            </tr>)}</tbody></table>
            <p>{t('将改变归属的样本','Reassigned samples')} · {plan.changed} {mode==='similar'&&(' / '+plan.groups+t(' 个独立组',' groups'))}</p>
        </section>}
        {notice?<p role="alert">{notice}</p>:!plan?<p role="status">{t('正在计算预览…','Calculating…')}</p>:null}
        {plan&&!notice&&plan.changed>0&&<label className="split-confirm"><input type="checkbox" checked={agreed} disabled={saving} onChange={e=>setAgreed(e.target.checked)}/>
        {t('我确认替换当前划分。系统将自动备份。重新划分后，旧模型可能已见过新测试样本，建议从默认预训练权重重新训练。','Replace this split after automatic backup. Earlier models may have seen new test samples. Retrain from default pretrained weights.')}</label>}
        </>}
        <footer>
            {!success&&!restore&&<button disabled={saving} onClick={()=>setSeed((seed+1)%2147483647)}>{t('重新抽样','Resample')}</button>}
            <button disabled={saving} onClick={close}>{success?t('完成','Done'):t('取消','Cancel')}</button>
            {!success&&<button className="split-primary" onClick={save} disabled={!agreed||!plan?.changed||saving||!!notice}>{saving?t('保存中…','Saving…'):restore?t('确认恢复','Restore'):t('确认划分','Apply split')}</button>}
        </footer>
    </dialog>
}
