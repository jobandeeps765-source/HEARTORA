# HEARTORA API Documentation

Base URL (local): `http://localhost:8000/api`

## Endpoints
- `GET /api/health` ? service/model status.
- `GET /api/dashboard` ? dataset profile + best model + tuned model comparison.
- `GET /api/schema` ? prediction form schema (feature names/types/ranges) + model meta.
- `POST /api/predict` ? run readmission risk prediction.
  - Body: JSON object with required feature fields (see `/api/schema`).
  - Returns: `prediction` (0/1), `prediction_label`, `probability` (0-1), `risk_level` (Low/Moderate/High), `model_name`, `timestamp`, `disclaimer`.
- `GET /api/models` ? all trained model metrics, confusion matrices, best params.
- `GET /api/analytics` ? dataset + feature + results bundle.
- `GET /api/dataset?limit=25&offset=0&gender=&outcome=` ? paginated dataset rows.
- `GET /api/profile` ? dataset profile summary.
- `GET /api/roc` ? ROC curve points for tuned models.
- `POST /api/reports` ? runs prediction and stores a local report entry.
- `GET /api/reports?limit=20` ? list saved report entries.

## Notes
- Primary model excludes leakage-risk features: `Length_of_Stay`, `ICU_Admission`, `Emergency_Admission`.
- Inputs are validated by Pydantic; invalid payload returns 422/400.
- CORS configured via `HEARTORA_ALLOWED_ORIGINS`.
