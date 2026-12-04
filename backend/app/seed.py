from app.database import db
from app.models import User
from werkzeug.security import generate_password_hash


def create_admin():
    admin = User.query.filter_by(role="admin").first()

    if admin:
        print("Admin account already exists.")
        return

    admin = User(
        name="Admin",
        email="admin@trekking.com",
        password_hash=generate_password_hash("Admin@123"),
        phone="9999999999",
        role="admin",
        is_active=True
    )

    db.session.add(admin)
    db.session.commit()

    print("Admin account created successfully!")
