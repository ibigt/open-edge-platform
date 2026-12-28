from pathlib import Path
def source(f):return Path(f+'.orig').read_text(encoding='utf-8-sig')
s=source('system_service.py')
i=s.index('        if spec.is_cuda():')
s=s[:i]+s[s.index('        device = self._inference.find(spec)',i):]
s=s.replace('        if spec.is_cuda():\n            return False\n','')
s=s.replace('        return found\n','''        import importlib.util
        if importlib.util.find_spec("tensorrt"):
            for gpu in TrainingDeviceCatalog().devices():
                if gpu.type == DeviceType.CUDA and gpu.index == 0:
                    found.append(gpu.model_copy(update={"name":gpu.name+" · TensorRT"}))
        return found
''')
Path('system_service.py').write_text(s)
s=source('model_loader.py').replace('        ie = create_core()', '''        if device.type.value == "cuda":
            from app.gbadapter import load_gpu
            return LoadedModelHandle(model_id,variant_id,device,load_gpu(model_xml_path),datetime.now())
        ie = create_core()''')
Path('model_loader.py').write_text(s)
s=source('main.py').replace('    app.include_router(resplit_router)','''    app.include_router(resplit_router)
    from app.batch_images import router as images_router
    app.include_router(images_router)''')
Path('main.py').write_text(s)
Path('Dockerfile').write_text("""FROM local/geti:3.2.0-gb10-zh-split
COPY main.py gbengine.py gbadapter.py batch_images.py /application/backend/app/
COPY system_service.py /application/backend/app/services/
COPY model_loader.py /application/backend/app/services/inference/
COPY ui/dist/ /application/html/
""")
Path('.dockerignore').write_text("**\n!*.py\n!ui\n!ui/dist\n!ui/dist/**\nui/src\nui/cache\nui/node_modules\n")

s=source('pipeline_service.py').replace('        if model_revision_id is None:', '''        if device.startswith("cuda") and ("device" in partial_config or model_revision_id):
            from app.settings import get_settings
            mid = model_revision_id or pipeline.model_id
            if mid:
                folder = get_settings().data_dir / "projects" / str(pipeline.project_id) / "models" / str(UUID(str(mid))) / "variants"
                if not next(folder.glob("*/model.onnx"), None):
                    raise IncompatibleModelVariantError("此模型缺少 ONNX 文件，请使用 CPU。")
                if not model_revision_id and pipeline.model_variant and pipeline.model_variant.precision == ModelPrecision.INT8:
                    raise IncompatibleModelVariantError("请先选择 FP16 版本，再切换到 NVIDIA GPU。")
        if model_revision_id is None:''',1)
Path('pipeline_service.py').write_text(s)
with open('Dockerfile','a') as f:f.write('COPY pipeline_service.py /application/backend/app/services/\n')

