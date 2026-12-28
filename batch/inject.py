from pathlib import Path
root=Path('ui/src')
f=root/'routes/inference/inference.tsx'
s=f.read_text()
s="""import {useState,useEffect} from 'react';
import {BatchImages} from '../../features/inference/batch';
"""+s.replace('export const Inference = () => {','''export const Inference = () => {
    const [batch,setBatch]=useState(false);
    useEffect(()=>{
        const open=()=>setBatch(true);
        window.addEventListener('geti-batch',open);
        return ()=>window.removeEventListener('geti-batch',open);
    },[]);''').replace('<StreamContainer />','{batch?<BatchImages close={()=>setBatch(false)}/>:<StreamContainer />}')
f.write_text(s)
f=root/'features/inference/sources/source-options.tsx'
s=f.read_text()
f.write_text("import {Button} from '@geti-ui/ui';\nimport {batchTitle,openBatch} from '../batch';\n"+s.replace('                    // TODO: Reenable after MVP\n                    // {\n                    //     label: \'Images folder\',','''                    {label:batchTitle,value:'batch_images',icon:<span aria-hidden="true">▧</span>,content:<Button variant="accent" onPress={openBatch}>{batchTitle} · JPG / PNG / WebP</Button>},
                    // TODO: Reenable after MVP
                    // {
                    //     label: 'Images folder','''))
f=root/'features/inference/header/inference-header.component.tsx'
f.write_text("import {Button} from '@geti-ui/ui';\nimport {batchTitle,openBatch} from '../batch';\n"+f.read_text().replace('</Suspense>','</Suspense>\n                <Button variant="secondary" onPress={openBatch}>{batchTitle}</Button>'))

