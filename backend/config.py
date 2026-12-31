import os
from pathlib import Path

from dotenv import load_dotenv

ROOT_DIR = Path(__file__).resolve().parent.parent
load_dotenv(ROOT_DIR / "backend" / ".env")
load_dotenv(ROOT_DIR / ".env")


def project_path(value):
    path = Path(value)
    return path if path.is_absolute() else ROOT_DIR / path


class Config:
    GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY", "")
    GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-2.5-flash")
    DB_FILE = project_path(os.getenv("DB_FILE", "mystore.db"))
    DOMAIN_NOTES_FILE = os.getenv("DOMAIN_NOTES_FILE", "sample_db/tshirt_store_notes.txt")
    MAX_RESULT_ROWS = 500

