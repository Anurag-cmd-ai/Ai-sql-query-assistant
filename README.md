# AI SQL Query Assistant

Query a SQLite database in plain English. Gemini generates SQL, the Flask backend runs it, and the React workspace shows the answer and data.

## Features

- Browse tables, columns and row counts.
- Ask a question with the included t-shirt examples or your own text.
- Review and edit generated SQL, then run it again.
- View an English explanation, result metrics, a table, CSV export and an optional bar chart.
- Retry a failed generated query once with Gemini.
- Set the maximum displayed rows.

## Stack

React, Vite, JavaScript, Tailwind CSS, Axios and Lucide React make up the frontend. Flask, Flask-CORS, SQLAlchemy, Pandas and the Google Gen AI SDK make up the backend. SQLite stores the sample data.

## Project layout

```text
.
├── backend/
│   ├── database/
│   │   ├── __init__.py
│   │   └── db.py
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── database_routes.py
│   │   └── query_routes.py
│   ├── services/
│   │   ├── __init__.py
│   │   ├── llm_service.py
│   │   └── query_service.py
│   ├── __init__.py
│   ├── config.py
│   ├── run.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/components/
│   │   ├── Sidebar.jsx
│   │   ├── QueryInput.jsx
│   │   ├── SQLEditor.jsx
│   │   ├── ResultsTable.jsx
│   │   ├── ResultSummary.jsx
│   │   └── Loading.jsx
│   ├── src/pages/Home.jsx
│   ├── src/services/
│   │   ├── api.js
│   │   └── csv.js
│   ├── src/App.jsx
│   ├── src/main.jsx
│   ├── src/index.css
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vercel.json
│   ├── .env.example
│   └── tests/csv.test.js
├── sample_db/
│   ├── tshirt_store_notes.txt
│   ├── tshirt_store_schema.sql
│   └── tshirt_store_queries.sql
├── tests/
│   ├── __init__.py
│   ├── test_backend.py
│   └── live_gemini.py
├── mystore.db
├── build_sqlite_db.py
├── render.yaml
├── .env.example
└── .gitignore
```

The database, sample files and database builder were copied from the original project. The Flask and React files were created for this migration. The local `.env` was also copied for local use and is excluded from Git. The original project folder was left unchanged.

The two reference SQL files are the original MySQL examples. The running application uses `mystore.db` and SQLite. The optional notes file gives Gemini context about the sample data. A missing notes file is treated as empty.

## Local setup

Install Python 3.12 or 3.13 and Node.js 20.19+ or 22.12+. On Windows, for example, install Python and Node.js using these commands if they are not already installed.

```powershell
winget install Python.Python.3.13
winget install OpenJS.NodeJS.LTS
```

Open a new PowerShell window in the project directory. Create a Python environment and install the backend packages.

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
if (!(Test-Path .env)) { Copy-Item .env.example .env }
```

Edit `.env` and set `GOOGLE_API_KEY` to your Gemini API key. The other defaults are shown below.

```dotenv
GOOGLE_API_KEY=your_google_api_key
GEMINI_MODEL=gemini-2.5-flash
DB_FILE=mystore.db
DOMAIN_NOTES_FILE=sample_db/tshirt_store_notes.txt
```

Paths are relative to the project root unless absolute. You may also put backend variables in `backend/.env` or set them in the process environment. The supplied SQLite file is included. To rebuild the sample, run `python build_sqlite_db.py`. This replaces the existing sample database.

Start the backend from the project root.

```powershell
python -m backend.run
```

In a second terminal, install and start the frontend.

```powershell
Set-Location frontend
npm install
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Open http://localhost:5173. The backend listens at http://localhost:5000. The frontend reads `VITE_API_BASE_URL` from `frontend/.env`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| GET | /api/health | Check the Flask process |
| GET | /api/database/status | Check the SQLite connection |
| GET | /api/database/tables | List tables, columns and row counts |
| GET | /api/database/schema | Return the SQLite schema |
| POST | /api/query/ask | Generate, run and explain a query |
| POST | /api/query/execute | Run an edited query |

Ask accepts `{"question":"How many shirts are in stock?","max_rows":100}`. Execute accepts `{"sql":"SELECT COUNT(*) AS total FROM t_shirts","max_rows":100}`. Successful query responses contain `question`, `sql`, `answer`, `data`, `columns`, `total_rows`, `execution_time`, `was_fixed` and `error`. Execution time measures the final database query. The row count is the number of returned rows, capped by the setting.

## Tests

From the project root with the Python environment active:

```powershell
python -m unittest discover -s tests -v
python -m tests.live_gemini
```

The first command tests Flask, SQLite and the correction flow with mocked Gemini responses. The second sends the sample schema and a question to the configured Gemini service. It requires a working key and network access. Inside `frontend`, run `npm test` for the CSV tests and `npm run build` for the production build.

## Deployment

The repository includes deployment settings for Render and Vercel. The application still needs an independent review of SQL safety and public API protections before public use. The requested additional SQL safety validation has not been implemented.

### Render

1. Connect the repository to Render and create a Blueprint from `render.yaml`, or create a Python web service from the repository root.
2. Use `pip install -r backend/requirements.txt` as the build command and `gunicorn backend.run:app --bind 0.0.0.0:$PORT` as the start command.
3. Set `GOOGLE_API_KEY`, `GEMINI_MODEL`, `DB_FILE` and `DOMAIN_NOTES_FILE` in the service environment. The included database and notes work with the example paths.
4. Check the service's `/api/health` and `/api/database/status` endpoints.

Render's ordinary filesystem is ephemeral. The committed demo database can be read after each deployment. If database changes must persist, attach a Render persistent disk on an eligible service, copy the database to its mount path and set `DB_FILE` to the absolute path on the disk. This application opens SQLite for reading. See [Render persistent disks](https://render.com/docs/disks) and [Flask deployment](https://render.com/docs/deploy-flask).

### Vercel

1. Import the repository into Vercel and choose `frontend` as the root directory.
2. Select Vite. The build command is `npm run build` and the output directory is `dist`.
3. Set `VITE_API_BASE_URL` to the Render service URL, for example `https://your-service.onrender.com`.
4. Deploy after the backend is ready. Redeploy the frontend after changing its environment variable.

See [Vite on Vercel](https://vercel.com/docs/frameworks/frontend/vite) and [Vercel environment variables](https://vercel.com/docs/environment-variables/managing-environment-variables).

## GitHub

Create an empty repository on GitHub. From the project root, run the following commands, replacing the remote URL with your repository URL.

```powershell
git init
git add .
git status
git commit -m "Migrate SQL assistant to Flask and React"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Check the staged file list before committing. The local `.env` files are excluded by `.gitignore`. If an `origin` remote already exists, use its existing URL or update it with `git remote set-url origin`.

