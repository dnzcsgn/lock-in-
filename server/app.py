from flask import request, session
from config import create_app, db
from models import User, Category, Task

app = create_app()


@app.route("/")
def home():
    return {"message": "Lock In API is running"}


# ------------------------
# AUTH
# ------------------------

@app.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    if not username or not email or not password:
        return {"error": "Username, email, and password are required"}, 400

    existing_user = User.query.filter(
        (User.username == username) | (User.email == email)
    ).first()

    if existing_user:
        return {"error": "Username or email already exists"}, 400

    new_user = User(username=username, email=email)
    new_user.password_hash = password

    db.session.add(new_user)
    db.session.commit()

    session["user_id"] = new_user.id

    return new_user.to_dict(), 201


@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    user = User.query.filter_by(email=email).first()

    if user and user.authenticate(password):
        session["user_id"] = user.id
        return user.to_dict(), 200

    return {"error": "Invalid email or password"}, 401


@app.route("/check_session", methods=["GET"])
def check_session():
    user_id = session.get("user_id")

    if user_id:
        user = User.query.get(user_id)
        if user:
            return user.to_dict(), 200

    return {"error": "Unauthorized"}, 401


@app.route("/logout", methods=["DELETE"])
def logout():
    session.pop("user_id", None)
    return {}, 204


# ------------------------
# CATEGORY ROUTES
# ------------------------

@app.route("/categories", methods=["GET", "POST"])
def categories():
    user_id = session.get("user_id")
    if not user_id:
        return {"error": "Unauthorized"}, 401

    if request.method == "GET":
        page = request.args.get("page", 1, type=int)
        per_page = request.args.get("per_page", 10, type=int)

        pagination = Category.query.filter_by(user_id=user_id).paginate(
            page=page,
            per_page=per_page,
            error_out=False
        )

        return {
            "categories": [category.to_dict() for category in pagination.items],
            "page": pagination.page,
            "pages": pagination.pages,
            "total": pagination.total
        }, 200

    data = request.get_json()
    name = data.get("name")

    if not name:
        return {"error": "Category name is required"}, 400

    new_category = Category(name=name, user_id=user_id)
    db.session.add(new_category)
    db.session.commit()

    return new_category.to_dict(), 201


@app.route("/categories/<int:id>", methods=["GET", "PATCH", "DELETE"])
def category_by_id(id):
    user_id = session.get("user_id")
    if not user_id:
        return {"error": "Unauthorized"}, 401

    category = Category.query.get(id)

    if not category:
        return {"error": "Category not found"}, 404

    if category.user_id != user_id:
        return {"error": "Forbidden"}, 403

    if request.method == "GET":
        return category.to_dict(include_tasks=True), 200

    if request.method == "PATCH":
        data = request.get_json()
        category.name = data.get("name", category.name)
        db.session.commit()
        return category.to_dict(), 200

    db.session.delete(category)
    db.session.commit()
    return {}, 204


# ------------------------
# TASK ROUTES
# ------------------------

@app.route("/tasks", methods=["GET", "POST"])
def tasks():
    user_id = session.get("user_id")
    if not user_id:
        return {"error": "Unauthorized"}, 401

    if request.method == "GET":
        page = request.args.get("page", 1, type=int)
        per_page = request.args.get("per_page", 10, type=int)

        pagination = Task.query.join(Category).filter(
            Category.user_id == user_id
        ).paginate(page=page, per_page=per_page, error_out=False)

        return {
            "tasks": [task.to_dict() for task in pagination.items],
            "page": pagination.page,
            "pages": pagination.pages,
            "total": pagination.total
        }, 200

    data = request.get_json()

    title = data.get("title")
    description = data.get("description")
    due_date = data.get("due_date")
    completed = data.get("completed", False)
    category_id = data.get("category_id")

    if not title or not category_id:
        return {"error": "Title and category_id are required"}, 400

    category = Category.query.get(category_id)

    if not category:
        return {"error": "Category not found"}, 404

    if category.user_id != user_id:
        return {"error": "Forbidden"}, 403

    new_task = Task(
        title=title,
        description=description,
        due_date=due_date,
        completed=completed,
        category_id=category_id
    )

    db.session.add(new_task)
    db.session.commit()

    return new_task.to_dict(), 201


@app.route("/tasks/<int:id>", methods=["GET", "PATCH", "DELETE"])
def task_by_id(id):
    user_id = session.get("user_id")
    if not user_id:
        return {"error": "Unauthorized"}, 401

    task = Task.query.get(id)

    if not task:
        return {"error": "Task not found"}, 404

    if task.category.user_id != user_id:
        return {"error": "Forbidden"}, 403

    if request.method == "GET":
        return task.to_dict(), 200

    if request.method == "PATCH":
        data = request.get_json()

        task.title = data.get("title", task.title)
        task.description = data.get("description", task.description)
        task.due_date = data.get("due_date", task.due_date)
        task.completed = data.get("completed", task.completed)

        if data.get("category_id"):
            new_category = Category.query.get(data["category_id"])
            if not new_category:
                return {"error": "New category not found"}, 404
            if new_category.user_id != user_id:
                return {"error": "Forbidden"}, 403
            task.category_id = data["category_id"]

        db.session.commit()
        return task.to_dict(), 200

    db.session.delete(task)
    db.session.commit()
    return {}, 204


if __name__ == "__main__":
    app.run(port=5555, debug=True)