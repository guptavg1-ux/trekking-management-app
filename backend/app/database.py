from flask_sqlalchemy import SQLAlchemy
import redis

db = SQLAlchemy()

def init_redis(app):
    redis_client = redis.Redis.from_url(
        app.config["REDIS_URL"],
        decode_responses=True
    )

    app.extensions["redis"] = redis_client