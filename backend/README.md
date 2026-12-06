# MandiMind Backend (FastAPI + Supabase PostgreSQL)

FastAPI + PostgreSQL (Supabase Session Pooler) + Alembic backend in `Tarazu/backend`.

## Teammate Setup
1. **Clone the repository** and enter `Tarazu/backend`:
   ```powershell
   cd Tarazu\backend
   ```
2. **Create and activate the virtual environment**, then install dependencies:
   ```powershell
   python -m venv .venv
   .\.venv\Scripts\Activate.ps1
   pip install -r requirements.txt
   ```
3. **Configure `backend/.env`**:
   - Copy `.env.example` to `.env` and paste the shared Supabase Session pooler `DATABASE_URL` (with `?sslmode=require`).
   - **Important**: `DATABASE_URL` is shared privately with teammates and **never committed** (`backend/.env` is in `.gitignore`).
4. **Run FastAPI (Port 8000)**:
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```
   API docs: http://localhost:8000/docs

## Migrations & Idempotent Jobs (Maintainers)
```powershell
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe scripts\ingest_agmarknet.py
.\.venv\Scripts\python.exe scripts\ingest_weather.py
.\.venv\Scripts\python.exe scripts\ingest_events.py
.\.venv\Scripts\python.exe scripts\run_nightly.py
```

## Run Frontend (Port 3000)
Ensure `Tarazu/.env.local` has `NEXT_PUBLIC_API_BASE_URL=http://localhost:8000`, then:
```powershell
cd ..
npm run dev
```
