# Tarazu (MandiMind)

**Tarazu (MandiMind)** is a multilingual agricultural mandi price intelligence platform for Indian farmers and traders. It provides short-term commodity price forecasts with uncertainty intervals, net take-home price comparisons across nearby mandis, an instant **Bhav Check** offer evaluator, and a public **Trust Ledger** tracking forecast accuracy against baselines.

---

## Features

- **Farmer & Trader Portals** (`/farmer`, `/trader`, `/admin`): Track latest modal prices, 7-day and 14-day price forecasts with conformal prediction bands, and net take-home estimates after transport, commission, handling, and shrinkage.
- **Bhav Check**: Evaluate a buyer's quoted price in English, Hindi, or Marathi (text/voice-style parsing) and get a clear **Green / Amber / Red / Grey** verdict against forecast ranges.
- **Mandi Explorer & Comparison** (`/explore`): Compare nearby mandis by distance, arrivals, and net realization for supported crops (`onion`, `tomato`, `potato`).
- **Trust Ledger & Data Sources** (`/trust`, `/sources`, `/about`): Transparent backtest metrics, coverage tracking, and source attribution.
- **Multilingual UI**: Supports English (`en`), Hindi (`hi`), and Marathi (`mr`), with offline `localStorage` caching for resilience on low-connectivity networks.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 15 (App Router), React 19, Tailwind CSS v4, Lucide React |
| **Backend** | FastAPI, SQLAlchemy 2.0, Alembic, Pydantic Settings, Uvicorn |
| **Database** | PostgreSQL |
| **ML / Forecasting** | LightGBM, scikit-learn, pandas, numpy (conformal intervals & residual baselines) |

---

## Project Structure

```text
Tarazu/
├── src/
│   ├── app/                  # Next.js App Router pages & fallback /api/v1/* routes
│   ├── components/           # UI components (BhavCheckWidget, FanChart, PortalShell, etc.)
│   ├── context/              # AppContext (language & state)
│   ├── lib/                  # API client, bhav parser, take-home calculator
│   └── mock/                 # Translations (en/hi/mr) & fallback mandi data
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app, CORS, /health
│   │   ├── config.py         # Pydantic settings & DATABASE_URL normalization
│   │   ├── db.py             # SQLAlchemy engine & session
│   │   ├── models.py         # ORM models (Mandi, Price, Arrival, Forecast, etc.)
│   │   ├── routers/api_v1.py # /api/v1/* endpoints
│   │   └── ml/               # Feature engineering, baselines, conformal intervals, bhav_check
│   ├── alembic/              # Database migrations
│   ├── scripts/              # Data ingestion & verification scripts
│   └── requirements.txt
├── docs/                     # OpenAPI spec (openapi.yaml) & source docs
├── tests/                    # Frontend unit tests (phase2.test.mjs)
├── render.yaml               # Render Blueprint (PostgreSQL + FastAPI)
└── DEPLOYMENT.md             # Vercel + Render deployment guide
```

---

## Local Development

### 1. Frontend (Next.js)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

> **Standalone mode:** If `NEXT_PUBLIC_API_BASE_URL` is unset, the frontend automatically uses the built-in Next.js API routes under `src/app/api/v1/*`.

### 2. Backend (FastAPI + PostgreSQL)

Prerequisites: Python 3.12+ and PostgreSQL running locally.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env             # Update DATABASE_URL with your Postgres credentials
python -m alembic upgrade head
```

*(Optional)* Run idempotent data ingestion:

```bash
python scripts/ingest_agmarknet.py
python scripts/ingest_weather.py
python scripts/ingest_events.py
python scripts/verify_counts.py
```

Start the API server on port `8000`:

```bash
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

To connect the frontend to the local FastAPI backend, create `.env.local` in the repository root:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

---

## API Endpoints

Interactive API docs are available at `http://localhost:8000/docs` when the backend is running (see also [docs/openapi.yaml](docs/openapi.yaml)).

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/health` | Service health check |
| `GET` | `/api/v1/mandis` | List mandis with latest prices, arrivals, and 7d forecasts |
| `GET` | `/api/v1/forecasts` | Multi-horizon price forecast series for a mandi & crop |
| `POST` | `/api/v1/bhav-check` | Evaluate a quoted price against model forecasts |
| `GET` | `/api/v1/trust-ledger` | Historical forecast accuracy & baseline comparison |

---

## Testing

```bash
npm test
```

Runs `node --test tests/phase2.test.mjs` covering the multilingual Bhav Check parser, take-home price arithmetic, and verdict rules.

---

## Deployment

This project is configured for split deployment:

- **Frontend on Vercel** (repository root)
- **Backend + PostgreSQL on Render** (`backend/` via [render.yaml](render.yaml))

See [DEPLOYMENT.md](DEPLOYMENT.md) for full step-by-step setup instructions and environment variables.
