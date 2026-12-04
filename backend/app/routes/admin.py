from flask import Blueprint, request, jsonify
from app.database import db
from app.models import User, Trek, TrekStaffAssignment, Booking
from app.utils.decorators import role_required
from werkzeug.security import generate_password_hash
from datetime import datetime

admin_bp = Blueprint("admin", __name__)


@admin_bp.route("/staff", methods=["POST"])
@role_required("admin")
def create_staff():
    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Invalid request data"
        }), 400

    name = data.get("name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    phone = data.get("phone", "").strip()

    if not name or not email or not password:
        return jsonify({
            "message": "Name, email and password are required"
        }), 400

    if len(password) < 8:
        return jsonify({
            "message": "Password must contain at least 8 characters"
        }), 400

    existing_user = User.query.filter_by(email=email).first()

    if existing_user:
        return jsonify({
            "message": "Email is already registered"
        }), 409

    new_staff = User(
        name=name,
        email=email,
        password_hash=generate_password_hash(password),
        phone=phone or None,
        role="staff",
        is_active=True
    )

    db.session.add(new_staff)
    db.session.commit()

    return jsonify({
        "message": "Staff account created successfully",
        "staff": {
            "id": new_staff.id,
            "name": new_staff.name,
            "email": new_staff.email,
            "role": new_staff.role
        }
    }), 201


@admin_bp.route("/staff", methods=["GET"])
@role_required("admin")
def get_all_staff():
    staff_members = User.query.filter_by(
        role="staff"
    ).order_by(User.name.asc()).all()

    staff_list = []

    for staff in staff_members:
        staff_list.append({
            "id": staff.id,
            "name": staff.name,
            "email": staff.email,
            "phone": staff.phone,
            "is_active": staff.is_active,
            "created_at": staff.created_at.isoformat()
        })

    return jsonify({
        "staff": staff_list
    }), 200


@admin_bp.route("/treks/<int:trek_id>/staff", methods=["POST"])
@role_required("admin")
def assign_staff_to_trek(trek_id):
    data = request.get_json(silent=True) or {}

    staff_id = data.get("staff_id")
    role_on_trek = data.get("role_on_trek")

    if not staff_id or not role_on_trek:
        return jsonify({
            "error": "staff_id and role_on_trek are required"
        }), 400

    trek = db.session.get(Trek, trek_id)

    if not trek or not trek.is_active:
        return jsonify({"error": "Trek not found"}), 404

    staff = db.session.get(User, staff_id)

    if not staff or staff.role != "staff" or not staff.is_active:
        return jsonify({"error": "Valid active staff member not found"}), 404

    existing_assignment = db.session.get(
        TrekStaffAssignment, (staff_id, trek_id)
    )

    if existing_assignment:
        return jsonify({
            "error": "This staff member is already assigned to this trek"
        }), 409

    assignment = TrekStaffAssignment(
        staff_id=staff_id,
        trek_id=trek_id,
        role_on_trek=role_on_trek.strip()
    )

    db.session.add(assignment)
    db.session.commit()

    return jsonify({
        "message": "Staff assigned successfully",
        "staff_id": staff_id,
        "trek_id": trek_id,
        "role_on_trek": assignment.role_on_trek
    }), 201

@admin_bp.route("/treks/<int:trek_id>/staff", methods=["GET"])
@role_required("admin")
def get_trek_staff(trek_id):
    trek = db.session.get(Trek, trek_id)

    if not trek:
        return jsonify({"error": "Trek not found"}), 404

    assignments = TrekStaffAssignment.query.filter_by(
        trek_id=trek_id
    ).all()

    staff_list = []

    for assignment in assignments:
        staff = assignment.staff

        staff_list.append({
            "staff_id": staff.id,
            "name": staff.name,
            "email": staff.email,
            "role_on_trek": assignment.role_on_trek,
            "assigned_at": assignment.assigned_at.isoformat()
        })

    return jsonify({"staff": staff_list}), 200


@admin_bp.route("/bookings", methods=["GET"])
@role_required("admin")
def get_all_bookings():
    bookings = Booking.query.order_by(
        Booking.booking_date.desc()
    ).all()

    booking_list = []

    for booking in bookings:
        booking_list.append({
            "booking_id": booking.id,
            "user": {
                "id": booking.user.id,
                "name": booking.user.name,
                "email": booking.user.email
            },
            "trek": {
                "id": booking.trek.id,
                "name": booking.trek.name,
                "location": booking.trek.location,
                "start_date": booking.trek.start_date.isoformat(),
                "end_date": booking.trek.end_date.isoformat()
            },
            "booking_date": booking.booking_date.isoformat(),
            "booking_status": booking.status
        })

    return jsonify({
        "total_bookings": len(booking_list),
        "bookings": booking_list
    }), 200

@admin_bp.route("/users", methods=["GET"])
@role_required("admin")
def get_all_users():
    query = User.query.filter(
        User.role.in_(["trekker", "staff"])
    )

    role = request.args.get("role")
    search = request.args.get("search")

    if role:
        if role not in ["trekker", "staff"]:
            return jsonify({"error": "Invalid role"}), 400

        query = query.filter_by(role=role)

    if search:
        search = search.strip()

        query = query.filter(
            db.or_(
                User.name.ilike(f"%{search}%"),
                User.email.ilike(f"%{search}%")
            )
        )

    users = query.order_by(User.name.asc()).all()

    user_list = []

    for user in users:
        user_list.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "phone": user.phone,
            "role": user.role,
            "is_active": user.is_active,
            "created_at": user.created_at.isoformat()
        })

    return jsonify({
        "total_users": len(user_list),
        "users": user_list
    }), 200


@admin_bp.route("/users/<int:user_id>/status", methods=["PATCH"])
@role_required("admin")
def update_user_status(user_id):
    user = db.session.get(User, user_id)

    if not user:
        return jsonify({"error": "User not found"}), 404

    if user.role == "admin":
        return jsonify({
            "error": "Admin account status cannot be changed through this API"
        }), 403

    data = request.get_json(silent=True) or {}
    is_active = data.get("is_active")

    if not isinstance(is_active, bool):
        return jsonify({
            "error": "is_active must be true or false"
        }), 400

    user.is_active = is_active
    db.session.commit()

    return jsonify({
        "message": "User status updated successfully",
        "user_id": user.id,
        "is_active": user.is_active
    }), 200


@admin_bp.route("/treks/search", methods=["GET"])
@role_required("admin")
def search_treks():
    query = Trek.query

    search = request.args.get("search")
    location = request.args.get("location")
    difficulty = request.args.get("difficulty")
    status = request.args.get("status")
    is_active = request.args.get("is_active")

    if search:
        query = query.filter(
            Trek.name.ilike(f"%{search.strip()}%")
        )

    if location:
        query = query.filter(
            Trek.location.ilike(f"%{location.strip()}%")
        )

    if difficulty:
        if difficulty not in ["Easy", "Moderate", "Hard"]:
            return jsonify({"error": "Invalid difficulty"}), 400

        query = query.filter_by(difficulty=difficulty)

    if status:
        allowed_statuses = [
            "Pending", "Approved", "Open",
            "Closed", "Started", "Completed"
        ]

        if status not in allowed_statuses:
            return jsonify({"error": "Invalid trek status"}), 400

        query = query.filter_by(status=status)

    if is_active is not None:
        if is_active.lower() not in ["true", "false"]:
            return jsonify({"error": "is_active must be true or false"}), 400

        query = query.filter_by(is_active=is_active.lower() == "true")

    treks = query.order_by(Trek.start_date.asc()).all()

    trek_list = []

    for trek in treks:
        trek_list.append({
            "id": trek.id,
            "name": trek.name,
            "location": trek.location,
            "difficulty": trek.difficulty,
            "duration_days": trek.duration_days,
            "total_slots": trek.total_slots,
            "start_date": trek.start_date.isoformat(),
            "end_date": trek.end_date.isoformat(),
            "status": trek.status,
            "is_active": trek.is_active
        })

    return jsonify({
        "total_treks": len(trek_list),
        "treks": trek_list
    }), 200

@admin_bp.route("/dashboard", methods=["GET"])
@role_required("admin")
def get_admin_dashboard():
    total_treks = Trek.query.count()

    active_treks = Trek.query.filter_by(
        is_active=True
    ).count()

    inactive_treks = Trek.query.filter_by(
        is_active=False
    ).count()

    total_trekkers = User.query.filter_by(
        role="trekker"
    ).count()

    total_staff = User.query.filter_by(
        role="staff"
    ).count()

    active_users = User.query.filter_by(
        is_active=True
    ).filter(
        User.role.in_(["trekker", "staff"])
    ).count()

    total_bookings = Booking.query.count()

    booked_count = Booking.query.filter_by(
        status="Booked"
    ).count()

    cancelled_count = Booking.query.filter_by(
        status="Cancelled"
    ).count()

    completed_count = Booking.query.filter_by(
        status="Completed"
    ).count()

    return jsonify({
        "dashboard": {
            "treks": {
                "total": total_treks,
                "active": active_treks,
                "inactive": inactive_treks
            },
            "users": {
                "total_trekkers": total_trekkers,
                "total_staff": total_staff,
                "active_users": active_users
            },
            "bookings": {
                "total": total_bookings,
                "booked": booked_count,
                "cancelled": cancelled_count,
                "completed": completed_count
            }
        }
    }), 200