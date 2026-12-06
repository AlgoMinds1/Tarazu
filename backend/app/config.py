from urllib.parse import quote
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str = "postgresql+psycopg2://postgres:postgres@localhost:5432/mandimind"
    api_title: str = "MandiMind API"
    api_version: str = "0.1.0"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000"
    cors_origin_regex: str = r"https://.*\.vercel\.app"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @property
    def cors_origins_list(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip()]

    @property
    def sync_database_url(self) -> str:
        url = self.database_url.strip()
        if url.startswith("postgres://"):
            url = url.replace("postgres://", "postgresql+psycopg2://", 1)
        elif url.startswith("postgresql://"):
            url = url.replace("postgresql://", "postgresql+psycopg2://", 1)
        elif url.startswith("postgresql+psycopg://"):
            url = url.replace("postgresql+psycopg://", "postgresql+psycopg2://", 1)

        # Handle unencoded special characters (e.g. '@') in the password
        if "://" in url and "@" in url:
            scheme, rest = url.split("://", 1)
            creds, host_and_db = rest.rsplit("@", 1)
            if ":" in creds:
                user, pwd = creds.split(":", 1)
                if "@" in pwd or "#" in pwd or "%" in pwd:
                    pwd = quote(pwd, safe="")
                    url = f"{scheme}://{user}:{pwd}@{host_and_db}"
        return url


settings = Settings()
