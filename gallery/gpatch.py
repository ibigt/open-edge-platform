from pathlib import Path
root=Path('ui/src')
def edit(file,*pairs):
 p=root/file
 s=p.read_text()
 for a,b in pairs:
  assert a in s,a
  s=s.replace(a,b)
 p.write_text(s)
edit('routes/inference/inference.tsx',('    return (\n        <Grid','    if(batch)return <BatchImages close={()=>setBatch(false)}/>;\n    return (\n        <Grid'),('{batch?<BatchImages close={()=>setBatch(false)}/>:<StreamContainer />}','<StreamContainer />'))
edit('features/inference/header/active-model.component.tsx',('ActiveModel = ()','ActiveModel = ({stacked=false}:{stacked?:boolean})'),("labelPosition={'side'}","labelPosition={stacked?'top':'side'}"),("minWidth={'size-3400'}","minWidth={stacked?0:'size-3400'} width={stacked?'100%':undefined}"))
edit('components/confidence-threshold/confidence-threshold.component.tsx',("import { tr }","import { tr, language }"),("name={'Confidence threshold'}","name={language==='en'?'Confidence threshold':'置信度阈值'}"))
edit('features/inference/sources/source-options.tsx',('import {batchTitle,openBatch}',"import {language} from '../../../i18n/config';\nimport {Mark,batchTitle,openBatch}"),('<span aria-hidden="true">▧</span>','<Mark icon="photo"/>'),('{batchTitle} · JPG / PNG / WebP',"{language==='en'?'Open batch inference':'进入批量图片推理'}"))
edit('features/inference/header/inference-header.component.tsx',('import {batchTitle,openBatch}', 'import {Mark,batchTitle,openBatch}'),('import { Flex, View }','import { Flex, View, Text }'),('>{batchTitle}</Button>','><Mark icon="photo"/><Text>{batchTitle}</Text></Button>'))

