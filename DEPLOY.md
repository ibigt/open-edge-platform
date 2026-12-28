# Geti 3.2.0 on GB10

Source snapshot in app/ from https://github.com/open-edge-platform/geti/releases/tag/app/v3.2.0 via GitHub codeload (3.2.0.tgz).
The local ARM64 build uses the NVIDIA PyTorch 26.05 image, its CUDA PyTorch and torchvision, Python 3.12 instead of upstream 3.13 and PyAV wheels instead of Intel VPL.
The frontend is built with ASSET_PREFIX=/html in app/application/ui/dist.
app/runtime holds ARM64 dependencies selected from the backend uv.lock with a native Datumaro build. Keep both directories for offline image rebuilds.

Run from /home/nvidia/workspace/open-edge-platform

    sudo docker build -t local/geti:3.2.0-gb10 .
    sudo docker compose up -d
    sudo docker compose ps
    sudo docker compose logs --tail 100 geti
    sudo docker compose stop
    sudo docker compose start

Data, checkpoints and certificates persist under ./data and logs under ./logs. Back up both while stopped.
The service has no built-in authentication. Keep the loopback binding.
On the client run

    ssh -N -L 127.0.0.1:7860:127.0.0.1:7860 nvidia@172.171.115.19

Open https://localhost:7860 while the tunnel is connected. The certificate is self-signed.
Review the application license on first use.

## Simplified Chinese UI (2026-12-17)
The active image local/geti:3.2.0-gb10-zh extends the original GB10 image.
Frontend sources are in ui-zh/src, dictionaries under ui-zh/src/i18n/locales.
The UI defaults to zh-CN. The language switch saves the choice in local storage (geti-language).
Use local port 17860 on the Windows client because 7860 is reserved.

    ssh -N -L localhost:17860:127.0.0.1:7860 nvidia@172.171.115.19

Open https://localhost:17860/

Rebuild from /home/nvidia/workspace/open-edge-platform after editing UI sources

    sudo docker run --user 1000:1000 -v "$PWD/ui-zh:/ui" -w /ui -v "$PWD/app/application/ui/node_modules:/ui/node_modules" -v "$PWD/ui-zh/cache:/ui/node_modules/.cache" -e ASSET_PREFIX=/html -e HOME=/tmp node:20-slim sh -c 'node_modules/.bin/tsc --noEmit && npm run build'
    sudo docker build -t local/geti:3.2.0-gb10-zh ui-zh
    sudo docker compose up -d --wait

Restore the previous image using the preserved configuration

    cp compose.original.yaml compose.yaml
    sudo docker compose up -d --wait

To return to the bilingual image use compose.zh.yaml in place of compose.original.yaml.

## HTTPS inference preview
The active image local/geti:3.2.0-gb10-zh-preview extends local/geti:3.2.0-gb10-zh.
The inference page uses /api/webrtc/preview.mjpg over HTTPS. To test native WebRTC append ?transport=webrtc to the inference page URL.
After rebuilding ui-zh, copy its dist directory into preview-fix/ and build the preview image from preview-fix/Dockerfile.
To roll back the preview only, copy preview-fix/compose.before.yaml to compose.yaml and run sudo docker compose up -d --wait.
The loop flag is saved separately in the video source settings.
