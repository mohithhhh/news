import time
from typing import Any, Optional


class EventStore:
    def __init__(self, ttl: int = 3600):
        self._store: dict[str, tuple[Any, float]] = {}
        self.ttl = ttl

    def set(self, key: str, value: Any) -> None:
        self._store[key] = (value, time.time())

    def get(self, key: str) -> Optional[Any]:
        if key not in self._store:
            return None
        value, timestamp = self._store[key]
        if time.time() - timestamp > self.ttl:
            del self._store[key]
            return None
        return value

    def cleanup(self) -> None:
        now = time.time()
        expired = [k for k, (_, t) in self._store.items() if now - t > self.ttl]
        for key in expired:
            del self._store[key]

    def size(self) -> int:
        return len(self._store)


event_store = EventStore()
