FROM local/geti:3.2.0-gb10-zh-split
COPY main.py gbengine.py gbadapter.py batch_images.py /application/backend/app/
COPY system_service.py /application/backend/app/services/
COPY model_loader.py /application/backend/app/services/inference/
COPY ui/dist/ /application/html/
COPY pipeline_service.py /application/backend/app/services/
