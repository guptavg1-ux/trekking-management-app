from app.database import db
from datetime import datetime


class Booking(db.Model):
    __tablename__ = "bookings"

    id = db.Column(db.Integer, primary_key=True)

    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    trek_id = db.Column(db.Integer, db.ForeignKey("treks.id"), nullable=False)

    booking_date = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    status = db.Column(db.String(20), default="Booked", nullable=False)

    user = db.relationship(
        "User",
        back_populates="bookings",
        foreign_keys=[user_id]
    )

    trek = db.relationship(
        "Trek",
        back_populates="bookings",
        foreign_keys=[trek_id]
    )


    __table_args__ = (
        db.CheckConstraint(
            "status IN ('Booked', 'Cancelled', 'Completed')",
            name="check_valid_booking_status"
        ),
    )
    
    def __repr__(self):
        return f"<Booking {self.id}>"
