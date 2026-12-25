# HEARTORA
**Intelligence That Understands Life.**

Heart failure 30-day readmission prediction and healthcare analytics platform (educational research prototype).

## What's included
- `dataset_12000_records.csv` ? 12,000-record heart failure dataset (real data source)
- `machine_learning/` ? training outputs, saved models, evaluation reports/plots
- `backend/` ? FastAPI API serving real predictions + analytics
- `frontend/` ? React + TypeScript + Vite app (Crimson Pulse theme, 3D anatomical heart)

## ML (actual results, primary model excludes leakage suspects)
Target: `Readmitted_30_Days` (0=8400, 1=3600). Stratified 80/20 split.
Excluded from primary features: `Patient_ID`, `Length_of_Stay`, `ICU_Admission`, `Emergency_Admission` (leakage-risk sensitivity checked separately).

| Model (tuned) | Test Acc | Precision | Recall | F1 | ROC-AUC | Train-Test Gap |
|---|---:|---:|---:|---:|---:|---:|
| Logistic Regression (selected) | 0.8467 | 0.7066 | 0.8361 | 0.7659 | 0.9183 | -0.003 |
| KNN | 0.8271 | 0.8106 | 0.5528 | 0.6573 | 0.8920 | 0.173 |
| Decision Tree | 0.7950 | 0.6293 | 0.7708 | 0.6929 | 0.8568 | 0.041 |

## Run locally
### Backend
```bash
cd backend
# pip install -r ../requirements.txt
set PYTHONPATH=.
python -m uvicorn app.main:app --reload --port 8000
```
API: http://localhost:8000/api/health

### Frontend
```bash
cd frontend
npm install
npm run dev
```
App: http://localhost:5173 (set `VITE_API_URL` for non-local API)

## Deployment notes
- Frontend: Vercel (build `npm run build`, output `dist`, set `VITE_API_URL` to deployed backend `/api`).
- Backend: Render/Railway (start `uvicorn app.main:app --host 0.0.0.0 --port $PORT`, set `HEARTORA_ALLOWED_ORIGINS` to frontend URL).
- Ensure `dataset_12000_records.csv` and `machine_learning/` artifacts are included in backend deploy.

## Medical disclaimer
HEARTORA is an educational research prototype. Predictions are not medical diagnoses and must not replace professional clinical judgment.
