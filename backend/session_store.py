from __future__ import annotations

import time
import uuid
from dataclasses import dataclass, field


@dataclass
class ChatSession:
    session_id: str
    history: list[dict] = field(default_factory=list)
    latest_context: dict = field(default_factory=dict)
    updated_at: float = field(default_factory=time.time)


class SessionStore:
    def __init__(self, ttl_seconds: int = 60 * 60 * 6, max_messages: int = 20) -> None:
        self.ttl_seconds = ttl_seconds
        self.max_messages = max_messages
        self._sessions: dict[str, ChatSession] = {}

    def _cleanup(self) -> None:
        now = time.time()
        stale = [sid for sid, s in self._sessions.items() if (now - s.updated_at) > self.ttl_seconds]
        for sid in stale:
            del self._sessions[sid]

    def get_or_create(self, session_id: str | None = None) -> ChatSession:
        self._cleanup()
        if session_id and session_id in self._sessions:
            session = self._sessions[session_id]
            session.updated_at = time.time()
            return session

        sid = session_id or str(uuid.uuid4())
        session = ChatSession(session_id=sid)
        self._sessions[sid] = session
        return session

    def upsert_context(self, session_id: str, context: dict) -> None:
        session = self.get_or_create(session_id)
        session.latest_context = context
        session.updated_at = time.time()

    def append_turn(self, session_id: str, role: str, content: str) -> None:
        session = self.get_or_create(session_id)
        session.history.append({"role": role, "content": content})
        if len(session.history) > self.max_messages:
            session.history = session.history[-self.max_messages :]
        session.updated_at = time.time()
