from app import app
from config import db
from models import User, Category, Task

with app.app_context():
    print("Clearing data...")
    Task.query.delete()
    Category.query.delete()
    User.query.delete()

    print("Seeding data...")

    user1 = User(username="deniz", email="deniz@example.com")
    user1.password_hash = "1234"

    db.session.add(user1)
    db.session.commit()

    study = Category(name="Study", user_id=user1.id)
    gym = Category(name="Gym", user_id=user1.id)
    meals = Category(name="Meals", user_id=user1.id)
    shopping = Category(name="Shopping", user_id=user1.id)

    db.session.add_all([study, gym, meals, shopping])
    db.session.commit()

    t1 = Task(
        title="Finish Flask routes",
        description="Complete category and task routes",
        due_date="2026-04-01",
        completed=False,
        category_id=study.id
    )

    t2 = Task(
        title="Push day workout",
        description="Chest, shoulders, triceps",
        due_date="2026-04-01",
        completed=False,
        category_id=gym.id
    )

    db.session.add_all([t1, t2])
    db.session.commit()

    print("Done seeding!")