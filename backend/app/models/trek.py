from app.database import db
from datetime import datetime

class Trek(db.Model):
    __tablename__ = "treks"

    id = db.Column(db.Integer, primary_key=True)

    name = db.Column(db.String(150),nullable=False)

    description = db.Column(db.Text)

    location = db.Column(db.String(150),nullable=False)

    difficulty = db.Column(db.String(20), nullable=False)

    duration_days = db.Column(db.Integer, nullable=False)

    total_slots = db.Column(db.Integer, nullable=False)

    start_date = db.Column(db.Date, nullable=False)

    end_date = db.Column(db.Date, nullable=False)

    status = db.Column(db.String(20), default="Pending", nullable=False)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    is_active = db.Column(db.Boolean, default=True, nullable=False)

    bookings = db.relationship(
        "Booking",
        back_populates="trek",
        foreign_keys="Booking.trek_id"
    )

    staff_assignments = db.relationship(
        "TrekStaffAssignment",
        back_populates="trek",
        foreign_keys="TrekStaffAssignment.trek_id"
    )


    __table_args__ = (
        db.CheckConstraint(
            "difficulty IN ('Easy', 'Moderate', 'Hard')",
            name="check_valid_trek_difficulty"
        ),
        db.CheckConstraint(
            "status IN ('Pending', 'Approved', 'Open', 'Closed', 'Started', 'Completed')",
            name="check_valid_trek_status"
        ),
        db.CheckConstraint(
            "duration_days > 0",
            name="check_positive_duration"
        ),
        db.CheckConstraint(
            "total_slots > 0",
            name="check_positive_total_slots"
        ),
        db.CheckConstraint(
            "end_date >= start_date",
            name="check_valid_trek_dates"
        ),
    )

    def __repr__(self):
        return f"<Trek {self.name}>"
