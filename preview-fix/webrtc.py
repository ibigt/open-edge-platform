# Copyright (C) 2025 Intel Corporation
# SPDX-License-Identifier: Apache-2.0

"""WebRTC API Endpoints"""

from typing import Annotated

from fastapi import APIRouter, Depends, status
from fastapi.exceptions import HTTPException
from loguru import logger

from app.api.dependencies import get_ice_servers
from app.api.dependencies import get_webrtc_manager as get_webrtc
from app.api.schemas import WebRTCConfigResponse, WebRTCIceServer
from app.models.webrtc import Answer, InputData, Offer
from app.webrtc.manager import WebRTCManager

router = APIRouter(prefix="/api/webrtc", tags=["WebRTC"])


@router.post(
    "/offer",
    response_model=Answer,
    responses={
        status.HTTP_200_OK: {"description": "WebRTC Answer"},
        status.HTTP_400_BAD_REQUEST: {"description": "Invalid SDP type or parameters"},
    },
)
async def create_webrtc_offer(offer: Offer, webrtc_manager: Annotated[WebRTCManager, Depends(get_webrtc)]) -> Answer:
    """Create a WebRTC offer"""
    try:
        return await webrtc_manager.handle_offer(offer)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid WebRTC offer parameters.",
        )
    except Exception:
        logger.exception("Error processing WebRTC offer")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process WebRTC offer",
        )


@router.post(
    "/input_hook",
    responses={
        status.HTTP_200_OK: {"description": "WebRTC input data updated"},
    },
)
async def webrtc_input_hook(data: InputData, webrtc_manager: Annotated[WebRTCManager, Depends(get_webrtc)]) -> None:
    """Update webrtc input with user data"""
    webrtc_manager.set_input(data)


@router.get(
    path="/config",
    response_model=WebRTCConfigResponse,
    responses={status.HTTP_200_OK: {"description": "WebRTC configuration"}},
)
async def get_webrtc_config(ice_servers: Annotated[list[dict], Depends(get_ice_servers)]) -> WebRTCConfigResponse:
    """Get WebRTC configuration including ICE servers"""
    servers = [WebRTCIceServer(**server) for server in ice_servers]
    return WebRTCConfigResponse(iceServers=servers)


@router.get("/preview.mjpg", include_in_schema=False)
async def preview(webrtc_manager: Annotated[WebRTCManager, Depends(get_webrtc)]):
    """Serve the same annotated BGR frames over the existing HTTPS connection."""
    import asyncio
    import cv2
    from fastapi.responses import StreamingResponse

    async def frames():
        previous = None
        idle = 0
        while idle < 200:
            frame = webrtc_manager._frame_broadcaster.latest_frame
            if frame is None or frame is previous:
                idle += 1
                await asyncio.sleep(0.06)
                continue
            previous = frame
            idle = 0
            ok, data = await asyncio.to_thread(cv2.imencode, ".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 82])
            if ok:
                yield (b"--getiframe\r\nContent-Type: image/jpeg\r\nContent-Length: "
                       + str(data.size).encode() + b"\r\n\r\n" + data.tobytes() + b"\r\n")
            await asyncio.sleep(0.08)
        yield b"--getiframe--\r\n"

    return StreamingResponse(frames(), media_type="multipart/x-mixed-replace; boundary=getiframe",
                             headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no",
                                      "Cross-Origin-Resource-Policy": "same-origin"})
