from flask import Blueprint, request, session, jsonify
from app.database import db
from app.models import User, Trek, Booking
from app.utils.decorators import role_required    
from app.utils.cache import invalidate_trek_cache

trekker_bp = Blueprint("trekker", __name__)

@trekker_bp.route("/bookings", methods=["POST"])
@role_required("trekker")
def create_booking():
    user_id = session["user_id"]

    data = request.get_json(silent=True) or {}
    trek_id = data.get("trek_id")

    if not isinstance(trek_id, int) or isinstance(trek_id, bool) or trek_id <= 0:
        return jsonify({"error": "A valid trek_id is required"}), 400

    trek = db.session.get(Trek, trek_id)

    if not trek or not trek.is_active:
        return jsonify({"error": "Trek not found"}), 404

    if trek.status != "Open":
        return jsonify({"error": "This trek is not open for booking"}), 400

    # Check for an existing active booking
    existing_booking = Booking.query.filter_by(
        user_id=user_id,
        trek_id=trek_id,
        status="Booked"
    ).first()

    if existing_booking:
        return jsonify({
            "error": "You already have an active booking for this trek"
        }), 409

    # Check available capacity
    booked_count = Booking.query.filter_by(
        trek_id=trek_id,
        status="Booked"
    ).count()

    if booked_count >= trek.total_slots:
        return jsonify({"error": "No available slots for this trek"}), 409

    booking = Booking(
        user_id=user_id,
        trek_id=trek_id,
        status="Booked"
    )

    db.session.add(booking)
    db.session.commit()

    invalidate_trek_cache(trek.id)

    return jsonify({
        "message": "Trek booked successfully",
        "booking": {
            "id": booking.id,
            "trek_id": trek.id,
            "trek_name": trek.name,
            "booking_date": booking.booking_date.isoformat(),
            "status": booking.status
        }
    }), 201


@trekker_bp.route("/bookings", methods=["GET"])
@role_required("trekker")
def get_trekker_bookings():
    user_id = session["user_id"]

    bookings = Booking.query.filter_by(
        user_id=user_id
    ).order_by(Booking.booking_date.desc()).all()

    booking_list = []

    for booking in bookings:
        trek = booking.trek

        booking_list.append({
            "booking_id": booking.id,
            "trek_id": trek.id,
            "trek_name": trek.name,
            "location": trek.location,
            "difficulty": trek.difficulty,
            "start_date": trek.start_date.isoformat(),
            "end_date": trek.end_date.isoformat(),
            "booking_date": booking.booking_date.isoformat(),
            "booking_status": booking.status,
            "trek_status": trek.status
        })

    return jsonify({
        "bookings": booking_list
    }), 200

@trekker_bp.route("/bookings/<int:booking_id>/cancel", methods=["PATCH"])
@role_required("trekker")
def cancel_booking(booking_id):
    user_id = session["user_id"]

    booking = Booking.query.filter_by(
        id=booking_id,
        user_id=user_id
    ).first()

    if not booking:
        return jsonify({"error": "Booking not found"}), 404

    if booking.status != "Booked":
        return jsonify({
            "error": "Only active bookings can be cancelled"
        }), 400

    if booking.trek.status in ["Started", "Completed"]:
        return jsonify({
            "error": "You cannot cancel a booking after the trek has started"
        }), 400

    booking.status = "Cancelled"
    db.session.commit()

    invalidate_trek_cache(booking.trek.id)

    return jsonify({
        "message": "Booking cancelled successfully",
        "booking_id": booking.id,
        "status": booking.status
    }), 200

@trekker_bp.route("/profile", methods=["GET"])
@role_required("trekker")
def get_trekker_profile():
    user_id = session["user_id"]
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    return jsonify({
        "profile": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "role": user.role,
            "created_at": user.created_at.isoformat()
        }
    }), 200

@trekker_bp.route("/profile", methods=["PATCH"])
@role_required("trekker")
def update_trekker_profile():
    user_id = session["user_id"]
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    data = request.get_json(silent=True)

    if not isinstance(data, dict) or not data:
        return jsonify({"error": "Please provide profile details to update"}), 400

    allowed_fields = {"name", "phone"}

    if not set(data.keys()).issubset(allowed_fields):
        return jsonify({
            "error": "Only name and phone can be updated through this API"
        }), 400

    if "name" in data:
        name = data["name"]

        if not isinstance(name, str) or not name.strip():
            return jsonify({"error": "Name cannot be empty"}), 400

        if len(name.strip()) > 100:
            return jsonify({"error": "Name cannot exceed 100 characters"}), 400

        user.name = name.strip()

    if "phone" in data:
        phone = data["phone"]

        if phone is not None and not isinstance(phone, str):
            return jsonify({"error": "Phone must be a string"}), 400

        if phone is not None and len(phone.strip()) > 20:
            return jsonify({"error": "Phone cannot exceed 20 characters"}), 400

        user.phone = phone.strip() or None if phone is not None else None

    db.session.commit()

    return jsonify({
        "message": "Profile updated successfully",
        "profile": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone
        }
    }), 200


@trekker_bp.route("/dashboard", methods=["GET"])
@role_required("trekker")
def trekker_dashboard():
    user_id = session["user_id"]

    # Get treks available for browsing
    available_treks = Trek.query.filter(
        Trek.is_active == True,
        Trek.status.in_(["Approved", "Open"])
    ).all()

    available_trek_data = []

    for trek in available_treks:
        booked_count = Booking.query.filter_by(
            trek_id=trek.id,
            status="Booked"
        ).count()

        available_trek_data.append({
            "trek_id": trek.id,
            "name": trek.name,
            "location": trek.location,
            "difficulty": trek.difficulty,
            "duration_days": trek.duration_days,
            "start_date": trek.start_date.isoformat(),
            "end_date": trek.end_date.isoformat(),
            "status": trek.status,
            "total_slots": trek.total_slots,
            "available_slots": trek.total_slots - booked_count
        })

    # Get this trekker's complete booking history
    bookings = Booking.query.filter_by(
        user_id=user_id
    ).order_by(Booking.booking_date.desc()).all()

    booking_data = []

    for booking in bookings:
        trek = booking.trek

        if not trek:
            continue

        booking_data.append({
            "booking_id": booking.id,
            "trek_id": trek.id,
            "trek_name": trek.name,
            "location": trek.location,
            "start_date": trek.start_date.isoformat(),
            "end_date": trek.end_date.isoformat(),
            "trek_status": trek.status,
            "booking_status": booking.status,
            "booking_date": booking.booking_date.isoformat()
        })

    return jsonify({
        "available_treks": available_trek_data,
        "booked_treks": booking_data,
        "total_available_treks": len(available_trek_data),
        "total_bookings": len(booking_data)
    }), 200