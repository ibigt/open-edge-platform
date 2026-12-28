# Geti 图片推理与 GB10

前端位于 ui-zh/src/features/inference/batch.tsx 和 batch.scss，入口在推理工具栏和添加输入源列表，路由在 routes/inference/inference.tsx。build 使用的源码快照在 batch/ui。代码以中文为默认，支持切换英文。批量推理使用当前项目选中的模型、设备、置信度，文件由浏览器逐张 POST，断开或退出不保留结果，不导入训练集。暂停会中止当前请求，服务器可能完成已收到的单张推理。推理图片上限为单张 50 MiB、5000 万像素。当前以目标检测为主，只展示检测框、类别和置信度，不绘制分割蒙版。

后端修改点见 batch/patch.py 和 *.orig。模型加载器在 CPU 使用 OpenVINO，在 cuda-0 使用同一模型的 ONNX 导出文件及 TensorRT，沿用 model_api 预处理、后处理和实时流回调。GB10 需可用 ONNX 版本，选择 FP16 条目，不支持 INT8 或任意多输入、动态输出网络。FP16 是原始模型版本标记，TensorRT 实际计算精度由导出图及引擎决定。首次 GPU 加载会编译并缓存到 data/trt-cache，以模型内容、运行时和设备区分。引擎仅用于本机，避免载入外来的 plan 文件。不同导出格式的输出可能存在差异。

生产镜像 local/geti:gb10-zh-images 基于 local/geti:3.2.0-gb10-zh-split。工作区根目录下 sudo docker build -t local/geti:gb10-zh-images batch 可从构建产物重新打包。切换前检查 /api/jobs。部署日志 batch/deploy.log，一次性服务 geti-images-switch，检查设备、前端、路由。before.yaml、after.yaml 为当次切换配置。回退时先把项目推理设备切回 CPU，确认没有任务，保留其它设置，把 compose.yaml 的镜像改回 local/geti:3.2.0-gb10-zh-split，再运行 sudo docker compose up -d --wait geti。测试使用 batch/qa 隔离数据库，禁止将 QA 进程直接指向生产数据库。
