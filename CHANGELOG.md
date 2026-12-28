# 变更日志

## 2026-12-28 · Geti 3.2.0 / NVIDIA GB10 首次纳入版本管理

本次记录服务器已有的定制版本。运行服务为 `geti`，镜像为 `local/geti:gb10-zh-precision`。

### 功能

- 中文界面、站点图标及数据集工具栏、项目选择器和推理模型列表布局调整。
- 数据集重新划分支持预览、确认和恢复。项目列表显示训练状态。
- 从历史模型打开重新训练弹窗，回填可编辑配置，支持选择 FP16、BF16 和 FP32。
- WebRTC 预览修复、GB10 TensorRT 推理、批量图片推理及队列管理。
- OpenVINO、ONNX、PyTorch 导出文件名包含项目、架构、八位模型 ID、格式和精度，ZIP 根目录附带 vision_meta.json。

### 源码和部署

- `app/` 保存 Geti 应用与训练库，`ui-zh/` 保存当前定制前端。中间版本的前端副本不纳入管理。
- 现有增量镜像依次经过 ui-zh、preview-fix、resplit、batch、gallery、queue、vision、brand、toolbar、fit、trainbadge、retryui、precision。
- 以 `app/application/backend/app/` 为基准核对部署差异时，注意以下覆盖文件。

| 来源 | 在后端 app 目录中的位置 |
| --- | --- |
| preview-fix/webrtc.py | api/routers/webrtc.py |
| resplit/resplit.py | resplit.py |
| batch/main.py、gbengine.py、gbadapter.py、batch_images.py | 根目录同名文件 |
| batch/pipeline_service.py、system_service.py | services/ |
| batch/model_loader.py | services/inference/ |

原有 DEPLOY.md 记录基础部署。完整重建还依赖本地父镜像、ARM64 运行环境和前端构建产物，单独克隆仓库无法直接复现当前镜像。运行数据、数据库、日志、备份和训练权重需独立保存。
