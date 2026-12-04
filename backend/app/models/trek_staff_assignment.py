from app.database import db
from datetime import datetime


class TrekStaffAssignment(db.Model):
    __tablename__ = "trek_staff_assignments"

    staff_id = db.Column(db.Integer, db.ForeignKey("users.id"), primary_key=True)

    trek_id = db.Column(db.Integer, db.ForeignKey("treks.id"), primary_key=True)

    role_on_trek = db.Column(db.String(50), nullable=False)

    assigned_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    staff = db.relationship(
        "User",
        back_populates="trek_assignments",
        foreign_keys=[staff_id]
    )

    trek = db.relationship(
        "Trek",
        back_populates="staff_assignments",
        foreign_keys=[trek_id]
    )

    def __repr__(self):
        return f"<TrekStaffAssignment staff={self.staff_id}, trek={self.trek_id}>"
