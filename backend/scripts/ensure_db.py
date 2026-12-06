"""Create target database if it does not exist yet."""
import sys
from pathlib import Path
import psycopg2

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from app.config import settings  # noqa: E402

url = settings.sync_database_url.replace("postgresql+psycopg2://", "postgresql://")
base_url, db_name = url.rsplit("/", 1)
db_name = db_name.split("?")[0]

conn = psycopg2.connect(f"{base_url}/postgres")
conn.autocommit = True
cur = conn.cursor()
cur.execute("SELECT 1 FROM pg_database WHERE datname = %s", (db_name,))
if not cur.fetchone():
    cur.execute(f'CREATE DATABASE "{db_name}"')
    print(f"Created database: {db_name}")
else:
    print(f"Database already exists: {db_name}")
conn.close()
