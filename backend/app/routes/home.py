from flask import Blueprint, render_template, jsonify, current_app
from app.utils.decorators import login_required, role_required

# Create a blueprint
home_bp = Blueprint("home", __name__)

@home_bp.route("/health")
def health_check():
    return {
        "message": "Trekking Management Application API is running!",
        "status": "success"
    }

@home_bp.route("/")
def home():
    return render_template("index.html")  


@home_bp.route("/test-login")
@login_required
def test_login():
    return jsonify({
        "message": "You are logged in!"
    }), 200


@home_bp.route("/test-admin")
@role_required("admin")
def test_admin():
    return jsonify({
        "message": "Welcome Admin!"
    }), 200


@home_bp.route("/test-staff")
@role_required("staff")
def test_staff():
    return jsonify({
        "message": "Welcome Staff!"
    }), 200


@home_bp.route("/test-trekker")
@role_required("trekker")
def test_trekker():
    return jsonify({
        "message": "Welcome Trekker!"
    }), 200


@home_bp.route("/redis-test", methods=["GET"])
def redis_test():
    redis_client = current_app.extensions["redis"]

    redis_client.set("test_key", "Redis is connected")
    value = redis_client.get("test_key")

    return jsonify({
        "redis_status": value
    }), 200