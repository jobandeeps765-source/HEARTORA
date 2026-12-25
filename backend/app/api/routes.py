
from fastapi import APIRouter, HTTPException, Query
from app.services.ml_service import ml_service
from app.schemas.prediction import PatientInput
from app.core.config import settings
import pandas as pd
import numpy as np
import json

router = APIRouter()

@router.get('/health')
def health():
    return ml_service.health()

@router.get('/dashboard')
def dashboard():
    profile = ml_service.profile or {}
    metrics = ml_service.metrics or {}
    results = (metrics.get('results') or {})
    best_name = results.get('_best_primary_model')
    best = results.get(best_name, {}) if best_name else {}
    comparison = ml_service.comparison or []
    tuned = [r for r in comparison if r['model'] in ['Logistic Regression (tuned)','KNN (tuned)','Decision Tree (tuned)']]
    return {
        'profile': profile,
        'best_model': {'name': best_name, **{k:best.get(k) for k in ['test_accuracy','precision','recall','f1','roc_auc','train_accuracy']}},
        'model_comparison': tuned,
        'target_distribution': {
            'readmitted': profile.get('readmitted', 0),
            'not_readmitted': profile.get('not_readmitted', 0)
        }
    }

@router.post('/predict')
def predict(payload: PatientInput):
    try:
        return ml_service.predict(payload.model_dump())
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Prediction failed: {e}')

@router.get('/models')
def models():
    metrics = ml_service.metrics or {}
    results = metrics.get('results') or {}
    best_name = results.get('_best_primary_model')
    items = []
    for name, r in results.items():
        if name.startswith('_'): continue
        cm = r.get('confusion_matrix', [[0,0],[0,0]])
        items.append({
            'name': name,
            'train_accuracy': r.get('train_accuracy'),
            'test_accuracy': r.get('test_accuracy'),
            'precision': r.get('precision'),
            'recall': r.get('recall'),
            'f1': r.get('f1'),
            'roc_auc': r.get('roc_auc'),
            'train_roc_auc': r.get('train_roc_auc'),
            'cv_best_f1': r.get('cv_best_f1'),
            'best_params': r.get('best_params'),
            'note': r.get('note'),
            'confusion_matrix': {'tn':cm[0][0],'fp':cm[0][1],'fn':cm[1][0],'tp':cm[1][1]},
            'is_best': name == best_name
        })
    return {
        'best_model': best_name,
        'models': items,
        'feature_info': metrics.get('features', {}),
        'split': metrics.get('split', {}),
        'dataset': metrics.get('dataset', {})
    }

@router.get('/analytics')
def analytics():
    metrics = ml_service.metrics or {}
    profile = ml_service.profile or {}
    return {
        'dataset': metrics.get('dataset', {}),
        'profile': profile,
        'features': metrics.get('features', {}),
        'results': metrics.get('results', {}),
    }

@router.get('/dataset')
def dataset(limit: int = Query(25, ge=1, le=200), offset: int = Query(0, ge=0), gender: str = None, outcome: str = None):
    if not settings.DATA_PATH.exists():
        raise HTTPException(status_code=404, detail='Dataset not found')
    df = pd.read_csv(settings.DATA_PATH)
    if gender in ['Male','Female']:
        df = df[df['Gender'] == gender]
    if outcome in ['0','1']:
        df = df[df['Readmitted_30_Days'] == int(outcome)]
    total = len(df)
    page = df.iloc[offset:offset+limit]
    page = page.where(pd.notnull(page), None)
    return {
        'total': total,
        'limit': limit,
        'offset': offset,
        'columns': list(df.columns),
        'rows': page.to_dict(orient='records')
    }

@router.get('/schema')
def schema():
    return {'schema': ml_service.schema or [], 'meta': ml_service.meta or {}}

@router.get('/profile')
def profile():
    return ml_service.profile or {}

@router.get('/roc')
def roc():
    import joblib
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import roc_curve
    meta = ml_service.meta or {}
    if not settings.DATA_PATH.exists():
        raise HTTPException(status_code=404, detail='Dataset not found')
    df = pd.read_csv(settings.DATA_PATH)
    target = meta.get('target','Readmitted_30_Days')
    y = df[target].astype(int)
    cols = meta.get('feature_columns', [])
    X = df[cols].copy()
    X_train, X_test, y_train, y_test = train_test_split(X,y,test_size=0.2,random_state=42,stratify=y)
    model_files = {
        'Logistic Regression': settings.BASE_DIR/'machine_learning/saved_models/logistic_regression_tuned.joblib',
        'KNN': settings.BASE_DIR/'machine_learning/saved_models/knn_tuned.joblib',
        'Decision Tree': settings.BASE_DIR/'machine_learning/saved_models/decision_tree_tuned.joblib',
    }
    curves = []
    for name, path in model_files.items():
        if not path.exists():
            continue
        model = joblib.load(path)
        prob = model.predict_proba(X_test)[:,1]
        fpr, tpr, _ = roc_curve(y_test, prob)
        if len(fpr) > 120:
            idx = np.linspace(0, len(fpr)-1, 120, dtype=int)
            fpr, tpr = fpr[idx], tpr[idx]
        curves.append({'name': name, 'points':[{'fpr':float(a),'tpr':float(b)} for a,b in zip(fpr,tpr)]})
    return {'curves': curves}

REPORTS_FILE = settings.BASE_DIR / 'machine_learning' / 'reports' / 'prediction_history.json'

def _load_reports():
    if REPORTS_FILE.exists():
        try:
            return json.loads(REPORTS_FILE.read_text(encoding='utf-8'))
        except Exception:
            return []
    return []

def _save_reports(items):
    REPORTS_FILE.parent.mkdir(parents=True, exist_ok=True)
    REPORTS_FILE.write_text(json.dumps(items[-200:], indent=2), encoding='utf-8')

@router.post('/reports')
def save_report(payload: PatientInput):
    try:
        result = ml_service.predict(payload.model_dump())
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Prediction failed: {e}')
    items = _load_reports()
    items.append({'input': payload.model_dump(), 'result': result})
    _save_reports(items)
    return {'saved': True, 'count': len(items), 'result': result}

@router.get('/reports')
def list_reports(limit: int = Query(20, ge=1, le=100)):
    items = _load_reports()
    return {'count': len(items), 'items': list(reversed(items[-limit:]))}
