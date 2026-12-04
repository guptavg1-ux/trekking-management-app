from app import create_app
from app.database import db

from app.models import User, Trek, Booking, TrekStaffAssignment
from app.seed import create_admin

app = create_app()

if __name__ == "__main__":

    with app.app_context():
        db.create_all()

        create_admin()

        print("Database initialization completed!")

    app.run(debug=True)
