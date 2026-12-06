# Deployment Guide (Vercel + Render)

- **Frontend (Next.js)**: Deployed on **Vercel** from the repository root.
- **Backend (FastAPI + PostgreSQL)**: Deployed on **Render** from `backend/` using `render.yaml`.

---

## 1. Deploy Backend on Render

1. Push this repository to GitHub/GitLab.
2. In the [Render Dashboard](https://dashboard.render.com/), click **New + -> Blueprint** and select this repository.
   - Render reads `render.yaml` at the repo root and provisions:
     - `mandimind-db` (PostgreSQL)
     - `mandimind-api` (Python FastAPI web service with `rootDir: backend`)
3. Wait for the first deploy to finish. Render will automatically run:
   - `pip install -r requirements.txt`
   - `python -m alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Verify the health endpoint:
   - `https://<your-render-service>.onrender.com/health` -> `{"status":"ok"}`
5. *(Optional / First-time setup)* Populate the database using Render's **Shell** tab on `mandimind-api`:
   ```bash
   python scripts/ingest_agmarknet.py
   python scripts/ingest_weather.py
   python scripts/ingest_events.py
   python scripts/verify_counts.py
   ```
6. *(Optional)* If you use a custom domain on Vercel, add it to `CORS_ORIGINS` (comma-separated) in Render's **Environment** settings. `https://*.vercel.app` is already allowed via `CORS_ORIGIN_REGEX`.

---

## 2. Deploy Frontend on Vercel

1. In the [Vercel Dashboard](https://vercel.com/new), import this repository.
   - **Framework Preset**: Next.js (auto-detected)
   - **Root Directory**: `.` (repo root)
2. Add the environment variable:
   - `NEXT_PUBLIC_API_BASE_URL` = `https://<your-render-service>.onrender.com` (no trailing slash needed)
3. Click **Deploy**.

> **Note:** On Render's free tier, the backend spins down after 15 minutes of inactivity and takes ~30–60 seconds to cold-start on the first request.
