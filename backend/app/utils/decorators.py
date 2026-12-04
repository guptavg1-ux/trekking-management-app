from functools import wraps
from flask import session, jsonify
from app.models import User
from app.database import db


def login_required(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        user_id = session.get("user_id")

        if not user_id:
            return jsonify({
                "message": "Authentication required"
            }), 401

        user = db.session.get(User, user_id)

        if not user or not user.is_active:
            session.clear()
            return jsonify({
                "message": "Invalid or inactive account"
            }), 401

        return func(*args, **kwargs)

    return wrapper


def role_required(*allowed_roles):
    def decorator(func):
        @wraps(func)
        def wrapper(*args, **kwargs):
            user_id = session.get("user_id")

            if not user_id:
                return jsonify({
                    "message": "Authentication required"
                }), 401

            user = db.session.get(User, user_id)

            if not user or not user.is_active:
                session.clear()
                return jsonify({
                    "message": "Invalid or inactive account"
                }), 401

            if user.role not in allowed_roles:
                return jsonify({
                    "message": "You do not have permission"
                }), 403

            return func(*args, **kwargs)

        return wrapper

    return decorator
