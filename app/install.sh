cd /src
python deps.py > deps.txt || exit
export UV_HTTP_TIMEOUT=45 UV_CONCURRENT_DOWNLOADS=16
uv pip install --system --break-system-packages --no-deps -r deps.txt -i https://pypi.tuna.tsinghua.edu.cn/simple --index https://mirrors.huaweicloud.com/repository/pypi/simple --index-strategy unsafe-best-match
