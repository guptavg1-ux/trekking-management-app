from app.database import db
from datetime import datetime
class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    phone = db.Column(db.String(20))
    role = db.Column(db.String(20), nullable=False)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    bookings = db.relationship("Booking", back_populates="user", foreign_keys="Booking.user_id")
    trek_assignments = db.relationship("TrekStaffAssignment", back_populates="staff", foreign_keys="TrekStaffAssignment.staff_id")

    __table_args__ = (
        db.CheckConstraint(
            "role IN ('admin', 'staff', 'trekker')",
            name="check_valid_user_role"
        ),
    )

    def __repr__(self):
        return f"<User {self.email}>"