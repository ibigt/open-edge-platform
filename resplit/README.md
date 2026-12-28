# Geti 3.2.0 数据集重新划分

在数据集页取消所有媒体勾选，点击上传媒体和训练模型之间的「重新划分数据集」。适用于整个项目中的已审核标注样本，包含已审核的空标注。预览不会写入。可选相似图片分组、随机划分或恢复上一次划分。比例为正整数，合计 100%，默认 70/20/10。至少需要三个独立组。两种模式下同一视频的帧均放在同一子集。相似模式用缩略图感知哈希近似分组，不保证按类别平衡，也不能保证消除所有重复样本。建议按场景检查数据泄漏，重新划分后用默认预训练权重训练。

项目有任务时禁止写入。先写备份再提交 SQLite 事务。备份位于 data/split-backups/<项目 UUID>/，仅保存分配信息，不是完整数据备份。界面可撤销最近一次操作，要求样本 ID 和当前归属与该次操作的结果一致。已发布的数据集版本不变。

## 维护

服务器目录 /home/nvidia/workspace/open-edge-platform 。resplit/ 保存独立扩展，ui-zh/src/features/dataset/gallery/toolbar 也已同步修改。前端构建产物位于 resplit/dist。主程序基于 local/geti:3.2.0-gb10-zh-preview，路由在 resplit/main.py 注册，resplit/resplit.py 依赖当前数据库表结构及任务队列接口。升级 Geti 时先检查兼容性。

从工作区根目录构建镜像 `sudo docker build -t local/geti:3.2.0-gb10-zh-split resplit`。fullqa.py 仅用于隔离测试副本，会修改副本数据，禁止挂载生产数据运行测试。before.yaml 和 after.yaml 为此次升级前后配置。切换日志见 resplit/deploy.log。回退时确认无任务，保留当前 compose.yaml 其他设置，仅将 geti 的镜像改回 local/geti:3.2.0-gb10-zh-preview，再执行 `sudo docker compose up -d --wait geti`。回退镜像不会撤销已提交的数据划分。
