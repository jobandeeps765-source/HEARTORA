# HEARTORA Deployment

## Backend (Render)
- Root: repo root (or backend) with Python env
- Build: `pip install -r requirements.txt`
- Start: `cd backend && uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Env: `HEARTORA_ALLOWED_ORIGINS=https://<your-vercel-domain>`, `HEARTORA_ENV=production`

## Frontend (Vercel)
- Root directory: `frontend`
- Build: `npm run build`
- Output: `dist`
- Env: `VITE_API_URL=https://<your-backend>/api`

## Verify after deploy
- GET /api/health returns model_loaded true
- POST /api/predict returns probability + risk
- Dashboard/model/dataset pages load real data
- Theme toggle and 3D heart render (WebGL)
