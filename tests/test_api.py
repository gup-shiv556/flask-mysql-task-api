import pytest
from app import create_app, db

@pytest.fixture()
def client():
    app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": "sqlite://"})
    with app.app_context():
        db.create_all()
        yield app.test_client()
        db.drop_all()

def test_health(client):
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json["status"] == "ok"

def test_task_crud(client):
    response = client.post("/api/tasks", json={"title": "Build API", "description": "Demo"})
    assert response.status_code == 201
    task_id = response.json["id"]
    assert client.get("/api/tasks").json[0]["title"] == "Build API"
    updated = client.patch(f"/api/tasks/{task_id}", json={"completed": True})
    assert updated.json["completed"] is True
    assert client.delete(f"/api/tasks/{task_id}").status_code == 200
    assert client.get(f"/api/tasks/{task_id}").status_code == 404

def test_validation(client):
    assert client.post("/api/tasks", json={"title": " "}).status_code == 400
