
import json, joblib, pandas as pd
from datetime import datetime, timezone
from pathlib import Path
from app.core.config import settings

class MLService:
    def __init__(self):
        self.model = None
        self.meta = None
        self.metrics = None
        self.profile = None
        self.schema = None
        self.comparison = None
        self._load()

    def _load(self):
        if settings.MODEL_PATH.exists():
            self.model = joblib.load(settings.MODEL_PATH)
        if settings.META_PATH.exists():
            self.meta = json.loads(settings.META_PATH.read_text(encoding='utf-8'))
        if settings.METRICS_PATH.exists():
            self.metrics = json.loads(settings.METRICS_PATH.read_text(encoding='utf-8'))
        if settings.PROFILE_PATH.exists():
            self.profile = json.loads(settings.PROFILE_PATH.read_text(encoding='utf-8'))
        if settings.SCHEMA_PATH.exists():
            self.schema = json.loads(settings.SCHEMA_PATH.read_text(encoding='utf-8'))
        if settings.COMPARISON_CSV.exists():
            self.comparison = pd.read_csv(settings.COMPARISON_CSV).to_dict(orient='records')

    def health(self):
        return {
            'status': 'ok',
            'model_loaded': self.model is not None,
            'model_name': (self.meta or {}).get('best_model_name'),
            'dataset_available': settings.DATA_PATH.exists(),
        }

    def predict(self, payload: dict):
        if self.model is None or self.meta is None:
            raise RuntimeError('Model not loaded')
        cols = self.meta['feature_columns']
        row = {c: payload.get(c) for c in cols}
        # basic safety: ensure no missing
        missing = [c for c in cols if row[c] is None]
        if missing:
            raise ValueError(f'Missing fields: {missing}')
        X = pd.DataFrame([row], columns=cols)
        prob = float(self.model.predict_proba(X)[0][1])
        pred = int(prob >= 0.5)
        if prob < 0.33:
            risk = 'Low'
        elif prob < 0.66:
            risk = 'Moderate'
        else:
            risk = 'High'
        label = 'Readmitted within 30 days' if pred == 1 else 'Not readmitted within 30 days'
        return {
            'prediction': pred,
            'prediction_label': label,
            'probability': round(prob, 4),
            'risk_level': risk,
            'model_name': self.meta.get('best_model_name'),
            'timestamp': datetime.now(timezone.utc).isoformat(),
            'disclaimer': 'HEARTORA is an educational research prototype. This output is not a medical diagnosis.'
        }

ml_service = MLService()
