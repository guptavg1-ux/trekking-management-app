import json
from flask import current_app


CACHE_TIMEOUT = 300


def get_cache():
    return current_app.extensions["redis"]


def get_cached_data(key):
    redis_client = get_cache()
    cached_data = redis_client.get(key)

    if cached_data:
        return json.loads(cached_data)

    return None


def set_cached_data(key, data):
    redis_client = get_cache()

    redis_client.setex(
        key,
        CACHE_TIMEOUT,
        json.dumps(data)
    )

def delete_cache(key):
    redis_client = get_cache()
    redis_client.delete(key)


def delete_cache_pattern(pattern):
    redis_client = get_cache()

    for key in redis_client.scan_iter(match=pattern):
        redis_client.delete(key)

def invalidate_trek_cache(trek_id=None):
    # Invalidate all trek listing caches
    delete_cache_pattern("treks:list:*")

    # Invalidate a specific trek's details cache
    if trek_id is not None:
        delete_cache(f"treks:detail:{trek_id}")