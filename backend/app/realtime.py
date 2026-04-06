from __future__ import annotations

import asyncio
import json
import logging
from collections.abc import Iterable

from fastapi import WebSocket


class ConnectionManager:
    def __init__(self) -> None:
        self._active_connections: set[WebSocket] = set()
        self._lock = asyncio.Lock()
        self._logger = logging.getLogger("aionex.realtime")

    async def connect(self, websocket: WebSocket) -> None:
        await websocket.accept()
        async with self._lock:
            self._active_connections.add(websocket)
            active_count = len(self._active_connections)
        self._logger.info("WebSocket client connected. active_connections=%s", active_count)

    async def disconnect(self, websocket: WebSocket) -> None:
        async with self._lock:
            if websocket in self._active_connections:
                self._active_connections.remove(websocket)
            active_count = len(self._active_connections)
        self._logger.info("WebSocket client disconnected. active_connections=%s", active_count)

    async def broadcast(self, event: dict) -> None:
        message = json.dumps(event)
        stale: list[WebSocket] = []
        async with self._lock:
            sockets: Iterable[WebSocket] = tuple(self._active_connections)
        for socket in sockets:
            try:
                await socket.send_text(message)
            except Exception as exc:
                self._logger.exception("WebSocket broadcast failed: %s", exc)
                stale.append(socket)
        if stale:
            async with self._lock:
                for socket in stale:
                    self._active_connections.discard(socket)
