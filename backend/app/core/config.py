
from pathlib import Path
import os
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[3]
load_dotenv(BASE_DIR / ".env")

class Settings:
    BASE_DIR = BASE_DIR
    PROJECT_NAME = "HEARTORA API"
    ENV = os.getenv("HEARTORA_ENV", "development")
    ALLOWED_ORIGINS = [o.strip() for o in os.getenv("HEARTORA_ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",") if o.strip()]
    DATA_PATH = BASE_DIR / "dataset_12000_records.csv"
    MODEL_PATH = BASE_DIR / "machine_learning" / "saved_models" / "best_model.joblib"
    META_PATH = BASE_DIR / "machine_learning" / "saved_models" / "model_meta.json"
    METRICS_PATH = BASE_DIR / "machine_learning" / "reports" / "metrics_summary.json"
    PROFILE_PATH = BASE_DIR / "machine_learning" / "reports" / "dataset_profile.json"
    SCHEMA_PATH = BASE_DIR / "machine_learning" / "reports" / "feature_schema.json"
    COMPARISON_CSV = BASE_DIR / "machine_learning" / "reports" / "model_comparison.csv"

settings = Settings()
