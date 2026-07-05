import json
from typing import Any

import redis

from config import settings


class Cache:
    def __init__(self) -> None:
        try:
            self.client = redis.from_url(settings.redis_url, decode_responses=True)
            self.client.ping()
        except Exception:
            self.client = None

    def get_json(self, key: str) -> Any | None:
        if not self.client:
            return None
        value = self.client.get(key)
        return json.loads(value) if value else None

    def set_json(self, key: str, value: Any, ttl_seconds: int = 86400) -> None:
        if self.client:
            self.client.setex(key, ttl_seconds, json.dumps(value))


cache = Cache()
