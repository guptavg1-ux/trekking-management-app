from flask import Flask
from app.database import db, init_redis
from app.routes.home import home_bp
from app.routes.auth import auth_bp
from app.routes.admin import admin_bp
from app.routes.treks import trek_bp
from app.routes.trekker import trekker_bp
from pathlib import Path

from app import models


PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent

def create_app():
    app = Flask(__name__,
                static_folder=str(PROJECT_ROOT / "frontend"),
                static_url_path="/static")

    app.config.from_object("config.Config")

    db.init_app(app)
    init_redis(app)

    app.register_blueprint(home_bp, url_prefix="/")
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(trek_bp, url_prefix="/api")
    app.register_blueprint(trekker_bp, url_prefix="/api/trekker")

    return app
