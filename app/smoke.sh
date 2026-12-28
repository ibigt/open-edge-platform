cd /src/application/backend
export PYTHONPATH=/src/application/backend:/src/library/src DATA_DIR=/tmp/geti-test LOG_DIR=/tmp/geti-logs STATIC_FILES_DIR=/src/application/ui/dist ENVIRONMENT=prod
python -c 'from app.main import create_app; print(create_app()); import torch, torchvision, openvino; print(torch.cuda.get_device_name());print(torch.ones(2,device="cuda")+1); import getitune'
