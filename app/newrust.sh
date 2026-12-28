set -e
apt-get -o DPkg::Lock::Timeout=300 -o Dir::Etc::sourcelist=/tmp/rust.list -o Dir::Etc::sourceparts=- install -y --no-install-recommends cargo-1.91 rustc-1.91
export PATH=/usr/lib/rust-1.91/bin:$PATH
rustc -V
cargo -V
cd $(find /root/.cache/uv/sdists-v11/index -name Cargo.toml | grep datumaro|head -1|xargs dirname)
cargo fetch
cd /src
uv pip install --system --break-system-packages --no-deps datumaro==1.13.11 -i https://mirrors.huaweicloud.com/repository/pypi/simple
