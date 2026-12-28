set -e
echo 'deb https://mirrors.huaweicloud.com/ubuntu-ports noble main universe
deb https://mirrors.huaweicloud.com/ubuntu-ports noble-updates main universe' >/tmp/rust.list
APTARGS="-o Dir::Etc::sourcelist=/tmp/rust.list -o Dir::Etc::sourceparts=- -o Acquire::Retries=2"
apt-get $APTARGS update
DEBIAN_FRONTEND=noninteractive apt-get $APTARGS install -y --no-install-recommends cargo rustc
rustc -V
uv pip install --system --break-system-packages --no-deps datumaro==1.13.11 -i https://mirrors.huaweicloud.com/repository/pypi/simple
