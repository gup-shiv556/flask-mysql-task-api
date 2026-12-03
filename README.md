# TaskFlow — Flask API + React Dashboard

**Independent portfolio demonstration project.** This sample is not work performed for a former employer or client.

A full-stack task manager with a Flask REST API and a responsive React dashboard.

## Features

### React dashboard
- View tasks in a clean, responsive interface
- Add, edit and delete tasks
- Mark tasks as completed or to do
- Filter by all, to do and completed
- Search task titles and descriptions
- Progress summary and task counts
- Loading, empty and API error states

### Flask API
- CRUD endpoints for tasks
- Flask application factory and SQLAlchemy ORM
- MySQL support through PyMySQL
- SQLite fallback for quick local testing
- JSON validation and error responses
- Configurable CORS for the separately hosted frontend
- Pytest tests using an isolated in-memory SQLite database

## Project structure

```text
.
├── app.py
├── requirements.txt
├── tests/
│   └── test_api.py
└── frontend/
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        └── styles.css
```

## Run the API

1. Install Python 3.10+.
2. Run `pip install -r requirements.txt`.
3. Copy `.env.example` to `.env` and set `DATABASE_URL` if needed.
4. Run `python app.py`.
5. The API runs at `http://localhost:5000`.

SQLite is the default so the demo can run without a MySQL server. To use MySQL, create a database and set `DATABASE_URL` to:

`mysql+pymysql://USERNAME:PASSWORD@HOST:3306/DATABASE`

Never commit real credentials. Use environment variables or a hosting provider's secret manager.

## Run the React dashboard

1. Open a second terminal and go to the `frontend` directory.
2. Install packages with `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_API_URL=http://localhost:5000` (or your deployed API URL).
5. Run `npm run dev`.
6. Open the local URL printed by Vite, usually `http://localhost:5173`.

The Flask API allows the local Vite origin by default. For a separately hosted frontend, set the backend environment variable `FRONTEND_ORIGINS` to the exact frontend origin (comma-separated if there is more than one), for example:

`FRONTEND_ORIGINS=https://your-dashboard.example.com`

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/<id>` | Get one task |
| PATCH | `/api/tasks/<id>` | Update task |
| DELETE | `/api/tasks/<id>` | Delete task |

## Tests

Run backend tests with `pytest -q`.

## Production considerations

Before production use, add authentication and authorization, database migrations, rate limiting, monitoring, and deployment-specific secret management. Configure CORS with only the required frontend origins. Describe this as a completed portfolio project only after running and verifying both the API and dashboard.
