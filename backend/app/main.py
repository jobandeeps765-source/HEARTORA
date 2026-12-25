
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.api.routes import router
from app.core.config import settings

app = FastAPI(title=settings.PROJECT_NAME, version="1.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS or ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(router, prefix='/api')

reports_dir = settings.BASE_DIR / 'machine_learning' / 'reports'
if reports_dir.exists():
    app.mount('/reports', StaticFiles(directory=str(reports_dir)), name='reports')

@app.get('/')
def root():
    return {'name': 'HEARTORA API', 'status': 'running'}
