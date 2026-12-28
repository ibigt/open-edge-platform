from pathlib import Path
root=Path("ui/src/features/models/model-listing")
p=root/'utils/utils.ts'
s=p.read_text().split('export const getModelVariantBinaryFilename')[0]
p.write_text(s+r'''export const getModelVariantBinaryFilename = (
    project: string,
    model: Pick<Model, 'id' | 'architecture'>,
    variant: Pick<ModelVariant, 'format' | 'precision'>
): string => {
    const clean = project.replace(/[\/\\:*?"<>|\p{Cc}]/gu, '_');
    const arch = model.architecture.toLowerCase().replace(/[^a-z0-9]+/g, '_')
        .replace(/^(?:object_detection|instance_segmentation|image_classification|classification|segmentation|detection)_/, '');
    const suffix = '-' + arch + '-' + model.id.slice(0, 8) + '-' + variant.format + '-' + variant.precision + '.zip';
    const encoder = new TextEncoder();
    let prefix = '';
    for (const ch of clean) {
        if (encoder.encode(prefix + ch + suffix).length > 255) break;
        prefix += ch;
    }
    return (prefix || 'Geti') + suffix;
};
''')
p=root/'model-variants/model-variant-table.component.tsx'
s=p.read_text().replace('    const projectId = useProjectIdentifier();','    const projectId = useProjectIdentifier();\n    const { data: project } = useProject();').replace('getModelVariantBinaryFilename(model.id, variant)','getModelVariantBinaryFilename(project.name, model, variant)')
p.write_text("import { useProject } from 'hooks/api/project.hook';\n"+s)
p=root/'model-variants/model-variant-table.component.test.tsx'
s=p.read_text().replace("describe('ModelVariantTable'", """vi.mock('hooks/api/project.hook', () => ({ useProject: () => ({data: {name: '叶片/污渍'}}) }));

describe('ModelVariantTable'""").replace('model-$'+'{String(model.id)', '叶片_污渍-yolox_x-$'+'{String(model.id)')
p.write_text(s)
