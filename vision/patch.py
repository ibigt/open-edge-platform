from pathlib import Path
p=Path('models.orig')
s=p.read_text().replace('import io\n','import io\n').replace('from app.api.dependencies import (','from app.vision_export import build_meta, disposition\nfrom app.api.dependencies import (')
s=s.replace(next(x for x in s.splitlines() if 'filename = f"model-' in x),'''    revision = model_service.get_model(project_id=project.id, model_id=model_id)
    filename, metadata = build_meta(project, revision, model_variant, paths)''')
s=s.replace('    zip_buffer.seek(0)','        zip_file.writestr("vision_meta.json", metadata)\n\n    zip_buffer.seek(0)')
s=s.replace(next(x for x in s.splitlines() if 'Content-Disposition' in x and '{filename}' in x),'        headers={"Content-Disposition": disposition(filename)},')
Path('models.py').write_text(s)
Path('Dockerfile').write_text("""FROM local/geti:gb10-zh-queue
COPY vision_export.py /application/backend/app/
COPY models.py /application/backend/app/api/routers/
COPY ui/dist/ /application/html/
""")
Path('.dockerignore').write_text('**\n!models.py\n!vision_export.py\n!ui\n!ui/dist\n!ui/dist/**\nui/src\nui/cache\nui/node_modules\n')
