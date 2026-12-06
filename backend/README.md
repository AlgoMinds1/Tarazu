# MandiMind Backend (Phase 3)

FastAPI + PostgreSQL 18 + Alembic backend for MandiMind (`Tarazu/backend`).

## Prerequisites
- Python 3.12+
- PostgreSQL 18 running on `localhost:5432` with database `mandimind`
- `backend/.env` containing `DATABASE_URL=postgresql://postgres:<password>@localhost:5432/mandimind`

## Setup & Migrations
```powershell
cd c:\Users\Anil\Desktop\Projects\MandiMind\Tarazu\backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python -m alembic upgrade head
```

## Idempotent Data Ingestion
```powershell
python scripts\ingest_agmarknet.py
python scripts\ingest_weather.py
python scripts\ingest_events.py
python scripts\verify_counts.py
```

## Run Backend (Port 8000)
```powershell
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```
API docs: http://localhost:8000/docs

## Run Frontend (Port 3000)
Ensure `Tarazu/.env.local` has `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`, then:
```powershell
cd c:\Users\Anil\Desktop\Projects\MandiMind\Tarazu
npm run dev
```
