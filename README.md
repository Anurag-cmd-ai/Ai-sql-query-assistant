# AI SQL Query Assistant

Ask questions about a SQLite database in plain English. Gemini generates SQL, the Flask backend executes it, and the React frontend displays the answer and results.

## Features

- Browse database tables, columns, and row counts.
- Generate SQL from a natural-language question using Gemini.
- Review and edit generated SQL before executing it.
- Retry a failed generated query once with Gemini.
- View an English summary, result metrics, and returned rows.
- Display eligible results as a bar chart and export results to CSV.
- Set a maximum number of rows to return.

## Tech stack

- **Frontend:** React, Vite, JavaScript, Tailwind CSS, Axios, Lucide React
- **Backend:** Python, Flask, Flask-CORS, SQLAlchemy, Pandas
- **AI:** Google Gen AI SDK with Gemini
- **Database:** SQLite

## Project structure

```text
.
├── backend/
│   ├── database/
│   │   └── db.py
│   ├── routes/
│   │   ├── database_routes.py
│   │   └── query_routes.py
│   ├── services/
│   │   ├── llm_service.py
│   │   └── query_service.py
│   ├── .env.example
│   ├── config.py
│   ├── requirements.txt
│   └── run.py
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── tests/
│   │   └── csv.test.js
│   ├── .env.example
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── sample_db/
│   ├── tshirt_store_notes.txt
│   ├── tshirt_store_queries.sql
│   └── tshirt_store_schema.sql
├── tests/
│   ├── live_gemini.py
│   └── test_backend.py
├── .env.example
├── build_sqlite_db.py
├── mystore.db
├── render.yaml
└── README.md
```

The application uses `mystore.db`. The notes file provides optional context to Gemini; the SQL files in `sample_db` are reference material.

## Requirements

- Python 3.12 or 3.13
- Node.js 20.19+ or 22.12+
- A Gemini API key for natural-language queries

## Run locally on Windows

Run the following commands from the project root in PowerShell.

### 1. Install backend dependencies

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
```

### 2. Configure the backend

Create or edit `backend\.env`:

```powershell
notepad .\backend\.env
```

Add your Gemini API key and the application settings:

```dotenv
GOOGLE_API_KEY="your_real_gemini_api_key"
GEMINI_MODEL="gemini-2.5-flash"
DB_FILE="mystore.db"
DOMAIN_NOTES_FILE="sample_db/tshirt_store_notes.txt"
```

Replace the key placeholder with your real key. Keep `.env` files private; do not commit them.

### 3. Start the backend

From the project root:

```powershell
.\.venv\Scripts\python.exe -m backend.run
```

Keep this terminal open. The backend runs at <http://127.0.0.1:5000>. Its API health endpoint is <http://127.0.0.1:5000/api/health>.

### 4. Install and start the frontend

Open a second PowerShell window:

```powershell
Set-Location "C:\path\to\ai-sql-query-assistant\frontend"
npm.cmd ci
npm.cmd run dev
```

Open <http://localhost:5173> in your browser. If PowerShell blocks `npm`, use `npm.cmd` as shown.

## Tests and production build

From the project root, run the backend tests:

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

From the `frontend` directory, run the frontend tests and production build:

```powershell
npm.cmd test
npm.cmd run build
```

The live Gemini integration check requires a valid API key and internet access. Run it from the project root:

```powershell
.\.venv\Scripts\python.exe -m tests.live_gemini
```

## API endpoints

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check that the backend is running |
| GET | `/api/database/status` | Check the SQLite connection |
| GET | `/api/database/tables` | List tables, columns, and row counts |
| GET | `/api/database/schema` | Return the database schema |
| POST | `/api/query/ask` | Generate, execute, and explain a query |
| POST | `/api/query/execute` | Execute edited SQL |

Example request to generate a query:

```json
{
  "question": "How many t-shirts are in stock?",
  "max_rows": 100
}
```

Example request to execute SQL:

```json
{
  "sql": "SELECT COUNT(*) AS total FROM t_shirts",
  "max_rows": 100
}
```

The maximum allowed result size is 500 rows. The `max_rows` value caps returned results.

## Rebuilding the sample database

`build_sqlite_db.py` recreates `mystore.db` with sample t-shirt and discount data. **Running it replaces the existing database**, so only run it when you intend to rebuild the sample data:

```powershell
.\.venv\Scripts\python.exe build_sqlite_db.py
```

## Author 

Anurag Tiwari
Linkedin - `https://www.linkedin.com/in/anurag-tiwari-7a13743ba/`