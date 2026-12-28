"""Metadata for vision-platform exports. Never deserialize a PyTorch checkpoint."""
import json
import re
from pathlib import Path
from urllib.parse import quote

from defusedxml import ElementTree
from loguru import logger

TASKS = {"detection":"detect", "instance_segmentation":"segment", "segmentation":"segment",
         "classification":"classify"}
SIZES = {"nano":"n","small":"s","medium":"m","large":"l","xlarge":"x"}


def architecture(identifier):
    normalized = re.sub("[^a-z0-9]+", "_", identifier.lower())
    return re.sub(r"^(?:object_detection|instance_segmentation|image_classification|classification|segmentation|detection)_", "", normalized)


def ordered(names, ids):
    if ids and len(ids)==len(names) and all(str(x).isdecimal() for x in ids):
        return [v for _,v in sorted(zip(map(int,ids),names),key=lambda pair:pair[0])]
    # UUID label identifiers are not output indices. Preserve training order.
    return list(names)


def read_export(path):
    if path.suffix == ".xml":
        tree = ElementTree.parse(path)
        node = tree.find("./rt_info/model_info/label_info")
        raw = node.get("value") if node is not None else None
        first = tree.find("./layers/layer[@type='Parameter']/data")
        shape = first.get("shape","").split(",") if first is not None else []
    else:
        import onnx
        model = onnx.load(str(path), load_external_data=False)
        raw = next((p.value for p in model.metadata_props if p.key=="model_info label_info"), None)
        shape = [str(d.dim_value) for d in model.graph.input[0].type.tensor_type.shape.dim]
    edge = 0
    if len(shape)==4:
        hw = shape[1:3] if shape[-1] in ("1","3","4") else shape[2:]
        if all(str(x).isdigit() and int(x)>0 for x in hw):
            edge = max(map(int,hw))
    info = json.loads(raw) if raw else {}
    return ordered(info.get("label_names",[]),info.get("label_ids",[])),edge


def config_edge(config):
    if not config.is_file():
        return 0
    # Some saved YAML contains Python object tags. Read only the two numeric scalars.
    dims = re.findall(r"(?m)^\s*input_size_(?:height|width):\s*(\d+)\b",config.read_text(encoding="utf-8"))
    return max(map(int,dims),default=0)


def build_meta(project, revision, variant, paths):
    arch = architecture(revision.architecture)
    short = str(revision.id)[:8]
    task = str(project.task.task_type)
    directory = Path(paths[0]).parent.parent
    names,edge = [],0
    # Prefer this exact variant. PyTorch uses its sibling export from the same revision.
    candidates = [Path(p) for p in paths if Path(p).suffix in (".xml",".onnx")]
    candidates.extend(sorted(directory.glob("*/model.xml")))
    candidates.extend(sorted(directory.glob("*/model.onnx")))
    for path in dict.fromkeys(candidates):
        try:
            labels,dimension = read_export(path)
        except Exception as exc:
            logger.warning("Cannot read export metadata from {}: {}",path,exc)
            continue
        names = names or labels
        edge = edge or dimension
        if names and edge:
            break
    if not names:
        labels = revision.training_info.label_schema_revision.get("labels",[])
        names = ordered([x["name"] for x in labels],[x.get("id") for x in labels])
    edge = edge or config_edge(directory.parent/"config.yaml")
    if not edge:
        folder = Path(__file__).parent/"supported_models"/"manifests"/task
        edge = config_edge(folder/(arch+".yaml"))
    token = arch.split("_")[-1]
    size = token if token in {"n","s","m","l","x"} else SIZES.get(token,"?")
    fmt,prec = str(variant.format),str(variant.precision)
    suffix = f"-{arch}-{short}-{fmt}-{prec}.zip"
    clean = re.sub(r'[/\\:*?"<>|\x00-\x1f\x7f-\x9f]', "_", project.name)
    prefix = clean.encode()[:max(0,255-len(suffix.encode()))].decode("utf-8","ignore") or "Geti"
    filename = prefix+suffix
    meta = dict(name=filename[:-4],model_id=short,series="Geti",model_arch=arch,
                task_type=TASKS[task],size=size,classes=names,input_size=edge,
                format=fmt,precision=prec,
                description=f"Geti 导出 · 项目: {project.name} · 架构: {arch} · 格式: {fmt}-{prec}")
    return filename,json.dumps(meta,ensure_ascii=False,indent=2).encode("utf-8")


def disposition(filename):
    return "attachment; filename*=UTF-8''"+quote(filename,safe="")

