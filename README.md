# Flask + MySQL Task Management REST API

**Independent portfolio demonstration project.** This sample is not work performed for a former employer or client.

## Features
- CRUD endpoints for tasks
- Flask application factory and SQLAlchemy ORM
- MySQL support through PyMySQL
- SQLite fallback for quick local testing
- JSON validation and error responses
- Pytest tests using an isolated in-memory SQLite database

## Endpoints
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/<id>` | Get one task |
| PATCH | `/api/tasks/<id>` | Update task |
| DELETE | `/api/tasks/<id>` | Delete task |

## Run
1. Install Python 3.10+.
2. Run `pip install -r requirements.txt`.
3. Copy `.env.example` to `.env` and set `DATABASE_URL` if needed.
4. Run `python app.py`.
5. Visit `http://localhost:5000/health`.

SQLite is the default so the demo can run without a MySQL server. To use MySQL, create a database and set `DATABASE_URL` to:
`mysql+pymysql://USERNAME:PASSWORD@HOST:3306/DATABASE`

Never commit real credentials. Use environment variables or a hosting provider's secret manager.

## Tests
Run `pytest -q`.

## Production considerations
Before production use, add database migrations, authentication and authorization, rate limiting, monitoring, and deployment-specific secret management. Describe this as a completed portfolio project only after running and verifying it.
