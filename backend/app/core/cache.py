import json
import logging
from typing import Any, Optional
import redis
from app.core.config import settings

logger = logging.getLogger("app")

# Initialize Redis client. If it fails, log error and allow graceful degradation.
try:
    redis_client = redis.Redis(
        host=settings.REDIS_HOST,
        port=settings.REDIS_PORT,
        decode_responses=True,
        socket_timeout=2.0
    )
except Exception as e:
    logger.error(f"Failed to connect to Redis: {e}")
    redis_client = None

def get_cache(key: str) -> Optional[Any]:
    if not redis_client:
        return None
    try:
        val = redis_client.get(key)
        if val:
            return json.loads(val)
    except Exception as e:
        logger.warning(f"Redis get error for key {key}: {e}")
    return None

def set_cache(key: str, value: Any, expire_seconds: int = 3600) -> bool:
    if not redis_client:
        return False
    try:
        serialized = json.dumps(value)
        redis_client.setex(key, expire_seconds, serialized)
        return True
    except Exception as e:
        logger.warning(f"Redis set error for key {key}: {e}")
        return False

def delete_cache(key: str) -> bool:
    if not redis_client:
        return False
    try:
        redis_client.delete(key)
        return True
    except Exception as e:
        logger.warning(f"Redis delete error for key {key}: {e}")
        return False
