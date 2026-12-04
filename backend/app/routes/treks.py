from flask import Blueprint, request, jsonify, session
from datetime import datetime
from app.database import db
from app.models import Trek, Booking, TrekStaffAssignment
from app.utils.decorators import role_required

import json
from app.utils.cache import get_cached_data, set_cached_data, invalidate_trek_cache

trek_bp = Blueprint("trek", __name__)


@trek_bp.route("/admin/treks", methods=["POST"])
@role_required("admin")
def create_trek():
    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Invalid request data"
        }), 400

    name = data.get("name", "").strip()
    description = data.get("description", "").strip()
    location = data.get("location", "").strip()
    difficulty = data.get("difficulty", "")
    duration_days = data.get("duration_days")
    total_slots = data.get("total_slots")
    start_date = data.get("start_date")
    end_date = data.get("end_date")

    if not all([name, location, difficulty, duration_days, 
        total_slots, start_date, end_date
    ]):
        return jsonify({
            "message": "All required fields must be provided"
        }), 400

    # Validate difficulty
    if difficulty not in ["Easy", "Moderate", "Hard"]:
        return jsonify({
            "message": "Invalid difficulty level"
        }), 400

    # Validate numeric fields
    if (
        not isinstance(duration_days, int)
        or isinstance(duration_days, bool)
        or not isinstance(total_slots, int)
        or isinstance(total_slots, bool)
        or duration_days <= 0
        or total_slots <= 0
    ):
        return jsonify({
            "message": "Duration and slots must be positive integers"
        }), 400

    # Validate dates
    try:
        start_date = datetime.strptime(
            start_date, "%Y-%m-%d"
        ).date()

        end_date = datetime.strptime(
            end_date, "%Y-%m-%d"
        ).date()

    except (ValueError, TypeError):
        return jsonify({
            "message": "Dates must use YYYY-MM-DD format"
        }), 400

    if end_date < start_date:
        return jsonify({
            "message": "End date cannot be before start date"
        }), 400

    # Create Trek
    new_trek = Trek(
        name=name,
        description=description,
        location=location,
        difficulty=difficulty,
        duration_days=duration_days,
        total_slots=total_slots,
        start_date=start_date,
        end_date=end_date,
        status="Pending",
        is_active=True
    )

    db.session.add(new_trek)
    db.session.commit()

    invalidate_trek_cache()

    return jsonify({
        "message": "Trek created successfully",
        "trek": {
            "id": new_trek.id,
            "name": new_trek.name,
            "location": new_trek.location,
            "difficulty": new_trek.difficulty,
            "status": new_trek.status
        }
    }), 201



@trek_bp.route("/admin/treks", methods=["GET"])
@role_required("admin")
def get_all_treks():
    treks = Trek.query.order_by(
        Trek.id.desc()
    ).all()

    trek_list = []

    for trek in treks:
        trek_list.append({
            "id": trek.id,
            "name": trek.name,
            "description": trek.description,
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
        "treks": trek_list
    }), 200



@trek_bp.route("/admin/treks/<int:trek_id>", methods=["GET"])
@role_required("admin")
def get_trek_details(trek_id):
    trek = db.session.get(Trek, trek_id)

    if not trek:
        return jsonify({
            "message": "Trek not found"
        }), 404

    return jsonify({
        "trek": {
            "id": trek.id,
            "name": trek.name,
            "description": trek.description,
            "location": trek.location,
            "difficulty": trek.difficulty,
            "duration_days": trek.duration_days,
            "total_slots": trek.total_slots,
            "start_date": trek.start_date.isoformat(),
            "end_date": trek.end_date.isoformat(),
            "status": trek.status,
            "is_active": trek.is_active
        }
    }), 200



@trek_bp.route("/admin/treks/<int:trek_id>", methods=["PUT"])
@role_required("admin")
def update_trek(trek_id):
    trek = db.session.get(Trek, trek_id)

    if not trek:
        return jsonify({
            "message": "Trek not found"
        }), 404

    if not trek.is_active:
        return jsonify({
            "message": "Cannot update an inactive trek"
        }), 400

    data = request.get_json()

    if not data:
        return jsonify({
            "message": "Invalid request data"
        }), 400

    # Update text fields if supplied
    if "name" in data:
        name = data["name"].strip()
        if not name:
            return jsonify({"message": "Name cannot be empty"}), 400
        trek.name = name

    if "description" in data:
        trek.description = data["description"]

    if "location" in data:
        location = data["location"].strip()
        if not location:
            return jsonify({"message": "Location cannot be empty"}), 400
        trek.location = location

    if "difficulty" in data:
        if data["difficulty"] not in ["Easy", "Moderate", "Hard"]:
            return jsonify({"message": "Invalid difficulty"}), 400
        trek.difficulty = data["difficulty"]

    if "duration_days" in data:
        value = data["duration_days"]
        if not isinstance(value, int) or isinstance(value, bool) or value <= 0:
            return jsonify({"message": "Invalid duration"}), 400
        trek.duration_days = value

    if "total_slots" in data:
        value = data["total_slots"]

        if not isinstance(value, int) or isinstance(value, bool) or value <= 0:
            return jsonify({"message": "Invalid total slots"}), 400

        booked_count = Booking.query.filter_by(
            trek_id=trek.id,
            status="Booked"
        ).count()

        if value < booked_count:
            return jsonify({
                "message": f"Cannot reduce capacity below {booked_count} active bookings"
            }), 400

        trek.total_slots = value

    try:
        if "start_date" in data:
            trek.start_date = datetime.strptime(
                data["start_date"], "%Y-%m-%d"
            ).date()

        if "end_date" in data:
            trek.end_date = datetime.strptime(
                data["end_date"], "%Y-%m-%d"
            ).date()

    except (ValueError, TypeError):
        return jsonify({
            "message": "Dates must use YYYY-MM-DD format"
        }), 400

    if trek.end_date < trek.start_date:
        return jsonify({
            "message": "End date cannot be before start date"
        }), 400

    db.session.commit()

    invalidate_trek_cache(trek.id)

    return jsonify({
        "message": "Trek updated successfully",
        "trek_id": trek.id
    }), 200



@trek_bp.route("/admin/treks/<int:trek_id>", methods=["DELETE"])
@role_required("admin")
def delete_trek(trek_id):
    trek = db.session.get(Trek, trek_id)

    if not trek:
        return jsonify({
            "message": "Trek not found"
        }), 404

    if not trek.is_active:
        return jsonify({
            "message": "Trek is already inactive"
        }), 400

    trek.is_active = False
    db.session.commit()

    invalidate_trek_cache(trek.id)

    return jsonify({
        "message": "Trek deactivated successfully"
    }), 200



@trek_bp.route("/admin/treks/<int:trek_id>/status", methods=["PATCH"])
@role_required("admin")
def update_trek_status(trek_id):
    trek = db.session.get(Trek, trek_id)

    if not trek:
        return jsonify({
            "message": "Trek not found"
        }), 404

    if not trek.is_active:
        return jsonify({
            "message": "Cannot update an inactive trek"
        }), 400

    data = request.get_json()

    if not data or "status" not in data:
        return jsonify({
            "message": "Status is required"
        }), 400

    allowed_statuses = [
        "Pending",
        "Approved",
        "Open",
        "Closed",
        "Started",
        "Completed"
    ]

    new_status = data["status"]

    if new_status not in allowed_statuses:
        return jsonify({
            "message": "Invalid trek status"
        }), 400

    trek.status = new_status
    db.session.commit()

    invalidate_trek_cache(trek.id)

    return jsonify({
        "message": "Trek status updated successfully",
        "status": trek.status
    }), 200


def format_trek(trek):
    booked_count = Booking.query.filter_by(
        trek_id=trek.id,
        status="Booked"
    ).count()

    return {
        "id": trek.id,
        "name": trek.name,
        "description": trek.description,
        "location": trek.location,
        "difficulty": trek.difficulty,
        "duration_days": trek.duration_days,
        "total_slots": trek.total_slots,
        "available_slots": trek.total_slots - booked_count,
        "start_date": trek.start_date.isoformat(),
        "end_date": trek.end_date.isoformat(),
        "status": trek.status
    }


def get_public_treks():
    return Trek.query.filter(
        Trek.is_active == True,
        Trek.status.in_(["Approved", "Open"])
    )

@trek_bp.route("/treks", methods=["GET"])
def get_treks():
    # Generate a separate cache key for each filter combination
    filters = request.args.to_dict()
    cache_key = "treks:list:" + json.dumps(filters, sort_keys=True)

    # Check Redis first
    cached_data = get_cached_data(cache_key)

    if cached_data is not None:
        return jsonify(cached_data), 200

    
    query = get_public_treks()

    difficulty = request.args.get("difficulty")
    location = request.args.get("location")
    min_duration = request.args.get("min_duration")
    max_duration = request.args.get("max_duration")

    if difficulty:
        if difficulty not in ["Easy", "Moderate", "Hard"]:
            return jsonify({"error": "Invalid difficulty"}), 400

        query = query.filter_by(difficulty=difficulty)

    if location:
        query = query.filter(
            Trek.location.ilike(f"%{location}%")
        )

    try:
        if min_duration:
            min_duration = int(min_duration)
            if min_duration <= 0:
                return jsonify({"error": "Minimum duration must be positive"}), 400
            query = query.filter(Trek.duration_days >= min_duration)

        if max_duration:
            max_duration = int(max_duration)
            if max_duration <= 0:
                return jsonify({"error": "Maximum duration must be positive"}), 400
            query = query.filter(Trek.duration_days <= max_duration)

    except ValueError:
        return jsonify({"error": "Duration filters must be integers"}), 400

    if min_duration and max_duration and min_duration > max_duration:
        return jsonify({"error": "Minimum duration cannot exceed maximum duration"}), 400

    treks = query.order_by(Trek.start_date.asc()).all()

    response_data = {
        "treks": [format_trek(trek) for trek in treks]
    }

    set_cached_data(cache_key, response_data)

    return jsonify(response_data), 200


@trek_bp.route("/treks/<int:trek_id>", methods=["GET"])
def get_trek_details_trekker(trek_id):

    cache_key = f"treks:detail:{trek_id}"

    cached_data = get_cached_data(cache_key)

    if cached_data is not None:
        return jsonify(cached_data), 200

    
    trek = get_public_treks().filter_by(id=trek_id).first()

    if not trek:
        return jsonify({"error": "Trek not found"}), 404

    response_data = {
        "trek": format_trek(trek)
    }

    set_cached_data(cache_key, response_data)

    return jsonify(response_data), 200


@trek_bp.route("/staff/treks", methods=["GET"])
@role_required("staff")
def get_assigned_treks():
    staff_id = session["user_id"]

    assignments = TrekStaffAssignment.query.filter_by(
        staff_id=staff_id
    ).all()

    treks = [assignment.trek for assignment in assignments]

    return jsonify({
        "treks": [format_trek(trek) for trek in treks if trek.is_active]
    }), 200


@trek_bp.route("/staff/treks/<int:trek_id>/slots", methods=["PATCH"])
@role_required("staff")
def update_trek_slots(trek_id):
    staff_id = session["user_id"]

    assignment = TrekStaffAssignment.query.filter_by(
        staff_id=staff_id,
        trek_id=trek_id
    ).first()

    if not assignment:
        return jsonify({
            "error": "You are not assigned to this trek"
        }), 403

    trek = db.session.get(Trek, trek_id)

    if not trek or not trek.is_active:
        return jsonify({"error": "Trek not found"}), 404

    data = request.get_json(silent=True) or {}
    total_slots = data.get("total_slots")

    if not isinstance(total_slots, int) or isinstance(total_slots, bool) or total_slots <= 0:
        return jsonify({
            "error": "Total slots must be a positive integer"
        }), 400

    booked_count = Booking.query.filter_by(
        trek_id=trek.id,
        status="Booked"
    ).count()

    if total_slots < booked_count:
        return jsonify({
            "error": f"Cannot reduce slots below the {booked_count} active bookings"
        }), 400

    trek.total_slots = total_slots
    db.session.commit()

    invalidate_trek_cache(trek.id)

    return jsonify({
        "message": "Trek slots updated successfully",
        "total_slots": trek.total_slots,
        "available_slots": trek.total_slots - booked_count
    }), 200


@trek_bp.route("/staff/treks/<int:trek_id>/status", methods=["PATCH"])
@role_required("staff")
def update_trek_status_staff(trek_id):
    staff_id = session["user_id"]

    assignment = TrekStaffAssignment.query.filter_by(
        staff_id=staff_id,
        trek_id=trek_id
    ).first()

    if not assignment:
        return jsonify({
            "error": "You are not assigned to this trek"
        }), 403

    trek = db.session.get(Trek, trek_id)

    if not trek or not trek.is_active:
        return jsonify({"error": "Trek not found"}), 404

    data = request.get_json(silent=True) or {}
    new_status = data.get("status")

    allowed_statuses = ["Open", "Closed", "Started", "Completed"]

    if new_status not in allowed_statuses:
        return jsonify({
            "error": "Invalid status. Allowed statuses: Open, Closed, Started, Completed"
        }), 400

    # Prevent invalid status transitions
    valid_transitions = {
        "Approved": ["Open", "Closed"],
        "Open": ["Closed", "Started"],
        "Closed": ["Open", "Started"],
        "Started": ["Completed"]
    }

    if new_status not in valid_transitions.get(trek.status, []):
        return jsonify({
            "error": f"Cannot change status from {trek.status} to {new_status}"
        }), 400

    trek.status = new_status
    db.session.commit()

    invalidate_trek_cache(trek.id)

    return jsonify({
        "message": "Trek status updated successfully",
        "trek_id": trek.id,
        "status": trek.status
    }), 200


@trek_bp.route("/staff/treks/<int:trek_id>/bookings", methods=["GET"])
@role_required("staff")
def get_trek_bookings_staff(trek_id):
    staff_id = session["user_id"]

    assignment = TrekStaffAssignment.query.filter_by(
        staff_id=staff_id,
        trek_id=trek_id
    ).first()

    if not assignment:
        return jsonify({
            "error": "You are not assigned to this trek"
        }), 403

    trek = db.session.get(Trek, trek_id)

    if not trek:
        return jsonify({"error": "Trek not found"}), 404

    bookings = Booking.query.filter_by(
        trek_id=trek_id
    ).order_by(Booking.booking_date.desc()).all()

    participants = []

    for booking in bookings:
        participants.append({
            "booking_id": booking.id,
            "user_id": booking.user.id,
            "name": booking.user.name,
            "email": booking.user.email,
            "phone": booking.user.phone,
            "booking_date": booking.booking_date.isoformat(),
            "booking_status": booking.status
        })

    return jsonify({
        "trek_id": trek.id,
        "trek_name": trek.name,
        "participants": participants
    }), 200


@trek_bp.route("/staff/dashboard", methods=["GET"])
@role_required("staff")
def staff_dashboard():
    staff_id = session["user_id"]

    assignments = TrekStaffAssignment.query.filter_by(
        staff_id=staff_id
    ).all()

    assigned_treks = []

    for assignment in assignments:
        trek = db.session.get(Trek, assignment.trek_id)

        if not trek or not trek.is_active:
            continue

        participant_count = Booking.query.filter_by(
            trek_id=trek.id,
            status="Booked"
        ).count()

        assigned_treks.append({
            "trek_id": trek.id,
            "name": trek.name,
            "location": trek.location,
            "start_date": trek.start_date.isoformat(),
            "end_date": trek.end_date.isoformat(),
            "status": trek.status,
            "total_slots": trek.total_slots,
            "registered_users": participant_count,
            "role_on_trek": assignment.role_on_trek
        })

    return jsonify({
        "assigned_treks": assigned_treks,
        "total_assigned_treks": len(assigned_treks)
    }), 200


@trek_bp.route("/staff/treks/<int:trek_id>/bookings/<int:booking_id>", methods=["PATCH"])
@role_required("staff")
def update_participant_booking(trek_id, booking_id):
    staff_id = session["user_id"]
    
    # Confirm that this staff member is assigned to the trek
    assignment = TrekStaffAssignment.query.filter_by(
        staff_id=staff_id,
        trek_id=trek_id
    ).first()

    if not assignment:
        return jsonify({"error": "You are not assigned to this trek"}), 403

    trek = db.session.get(Trek, trek_id)

    if not trek or not trek.is_active:
        return jsonify({"error": "Trek not found"}), 404

    booking = db.session.get(Booking, booking_id)

    if not booking or booking.trek_id != trek_id:
        return jsonify({"error": "Booking not found for this trek"}), 404

    data = request.get_json() or {}
    new_status = data.get("status")

    if new_status not in ["Cancelled", "Completed"]:
        return jsonify({
            "error": "Status must be Cancelled or Completed"
        }), 400

    if booking.status != "Booked":
        return jsonify({
            "error": "Only active bookings can be updated"
        }), 400

    if new_status == "Cancelled" and trek.status in ["Started", "Completed"]:
        return jsonify({
            "error": "Bookings cannot be cancelled after the trek has started"
        }), 400

    if new_status == "Completed" and trek.status != "Completed":
        return jsonify({
            "error": "A booking can be marked Completed only after the trek is completed"
        }), 400

    booking.status = new_status
    db.session.commit()

    invalidate_trek_cache(trek.id)

    return jsonify({
        "message": "Participant booking status updated successfully",
        "booking_id": booking.id,
        "status": booking.status
    }), 200