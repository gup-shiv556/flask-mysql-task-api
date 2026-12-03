import os
from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy.exc import SQLAlchemyError

db = SQLAlchemy()

class Task(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=False, default="")
    completed = db.Column(db.Boolean, nullable=False, default=False)

    def to_dict(self):
        return {"id": self.id, "title": self.title,
                "description": self.description, "completed": self.completed}

def create_app(test_config=None):
    app = Flask(__name__)
    app.config.update(
        SQLALCHEMY_DATABASE_URI=os.getenv("DATABASE_URL", "sqlite:///tasks.db"),
        SQLALCHEMY_TRACK_MODIFICATIONS=False
    )
    if test_config:
        app.config.update(test_config)
    db.init_app(app)

    # Allow the separately hosted React app to call this API.
    allowed_origins = {
        origin.strip() for origin in os.getenv(
            "FRONTEND_ORIGINS", "http://localhost:5173"
        ).split(",") if origin.strip()
    }

    @app.after_request
    def add_cors_headers(response):
        origin = request.headers.get("Origin")
        if origin in allowed_origins:
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Vary"] = "Origin"
            response.headers["Access-Control-Allow-Headers"] = "Content-Type"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PATCH, DELETE, OPTIONS"
        return response

    @app.get("/health")
    def health():
        return jsonify({"status": "ok", "service": "task-api"}), 200

    @app.get("/api/tasks")
    def list_tasks():
        return jsonify([t.to_dict() for t in Task.query.order_by(Task.id.desc()).all()]), 200

    @app.post("/api/tasks")
    def create_task():
        data = request.get_json(silent=True)
        if not isinstance(data, dict):
            return jsonify({"error": "Request body must be valid JSON"}), 400
        title = data.get("title")
        description = data.get("description", "")
        if not isinstance(title, str) or not title.strip():
            return jsonify({"error": "title is required and must be non-empty"}), 400
        if len(title.strip()) > 120:
            return jsonify({"error": "title must be 120 characters or fewer"}), 400
        if not isinstance(description, str):
            return jsonify({"error": "description must be a string"}), 400
        task = Task(title=title.strip(), description=description.strip())
        db.session.add(task)
        db.session.commit()
        return jsonify(task.to_dict()), 201

    @app.get("/api/tasks/<int:task_id>")
    def get_task(task_id):
        task = db.session.get(Task, task_id)
        if task is None:
            return jsonify({"error": "Task not found"}), 404
        return jsonify(task.to_dict()), 200

    @app.patch("/api/tasks/<int:task_id>")
    def update_task(task_id):
        task = db.session.get(Task, task_id)
        if task is None:
            return jsonify({"error": "Task not found"}), 404
        data = request.get_json(silent=True)
        if not isinstance(data, dict) or not data:
            return jsonify({"error": "Provide fields to update"}), 400
        if "title" in data:
            value = data["title"]
            if not isinstance(value, str) or not value.strip() or len(value.strip()) > 120:
                return jsonify({"error": "title must be a non-empty string of at most 120 characters"}), 400
            task.title = value.strip()
        if "description" in data:
            if not isinstance(data["description"], str):
                return jsonify({"error": "description must be a string"}), 400
            task.description = data["description"].strip()
        if "completed" in data:
            if not isinstance(data["completed"], bool):
                return jsonify({"error": "completed must be a boolean"}), 400
            task.completed = data["completed"]
        db.session.commit()
        return jsonify(task.to_dict()), 200

    @app.delete("/api/tasks/<int:task_id>")
    def delete_task(task_id):
        task = db.session.get(Task, task_id)
        if task is None:
            return jsonify({"error": "Task not found"}), 404
        db.session.delete(task)
        db.session.commit()
        return jsonify({"message": "Task deleted"}), 200

    @app.errorhandler(404)
    def not_found(_):
        return jsonify({"error": "Route not found"}), 404

    @app.errorhandler(SQLAlchemyError)
    def database_error(error):
        db.session.rollback()
        app.logger.exception("Database operation failed: %s", error)
        return jsonify({"error": "Database operation failed"}), 500

    return app

app = create_app()

if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")), debug=False)
