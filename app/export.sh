set -e
uv pip install --offline --target /src/runtime --no-deps --link-mode copy -r linux.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
uv pip install --offline --target /src/runtime --no-deps --link-mode copy datumaro==1.13.11 -i https://mirrors.huaweicloud.com/repository/pypi/simple
