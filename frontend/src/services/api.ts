import axios from 'axios'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
export const api = axios.create({ baseURL: API_BASE, timeout: 8000 })

const BASE = import.meta.env.BASE_URL || '/';
async function withFallback<T>(fn: () => Promise<T>, path: string): Promise<T> {
  try { return await fn() } catch (e) {
    // static demo fallback (for deployed frontend without backend)
    const map: any = {
      '/health': `${BASE}demo-health.json`,
      '/dashboard': `${BASE}demo-dashboard.json`,
      '/models': `${BASE}demo-models.json`,
      '/analytics': `${BASE}demo-analytics.json`,
      '/schema': `${BASE}demo-schema.json`,
      '/dataset': `${BASE}demo-dataset.json`,
      '/profile': `${BASE}demo-profile.json`,
    }
    const fallback = map[path]
    if (fallback) {
      const r = await fetch(fallback)
      if (r.ok) return await r.json()
    }
    throw e
  }
}

export const getHealth = () => withFallback(() => api.get('/health').then(r => r.data), '/health')
export const getDashboard = () => withFallback(() => api.get('/dashboard').then(r => r.data), '/dashboard')
export const getModels = () => withFallback(() => api.get('/models').then(r => r.data), '/models')
export const getAnalytics = () => withFallback(() => api.get('/analytics').then(r => r.data), '/analytics')
export const getSchema = () => withFallback(() => api.get('/schema').then(r => r.data), '/schema')
export const getDataset = (params: any) => withFallback(() => api.get('/dataset', { params }).then(r => r.data), '/dataset')
export const getProfile = () => withFallback(() => api.get('/profile').then(r => r.data), '/profile')
let _model: any = null;
async function loadModel() {
  if (_model) return _model;
  const r = await fetch(`${import.meta.env.BASE_URL}model-export.json`);
  if (!r.ok) throw new Error('Model export not found');
  _model = await r.json();
  return _model;
}

function sigmoid(z: number) { return 1 / (1 + Math.exp(-z)); }

export async function predictLocal(payload: any) {
  const m = await loadModel();
  const values: number[] = [];
  // numeric: scale then append
  m.numeric_cols.forEach((c: string, i: number) => {
    const v = Number(payload[c] ?? 0);
    const mean = m.scaler_mean[i] ?? 0;
    const scale = m.scaler_scale[i] || 1;
    values.push((v - mean) / scale);
  });
  // categorical: one-hot in saved order
  m.categorical_cols.forEach((c: string) => {
    const val = String(payload[c] ?? '');
    // categories inferred from feature names like Col_Value
    // build mapping by scanning feature names for this col
    const prefix = c + '_';
    const cats = m.cat_feature_names.filter((n: string) => n.startsWith(prefix)).map((n: string) => n.slice(prefix.length));
    cats.forEach((cat: string) => values.push(val === cat ? 1 : 0));
  });
  let z = m.intercept;
  for (let i = 0; i < m.coef.length; i++) z += (m.coef[i] || 0) * (values[i] || 0);
  const prob = sigmoid(z);
  const pred = prob >= 0.5 ? 1 : 0;
  const risk = prob < 0.33 ? 'Low' : prob < 0.66 ? 'Moderate' : 'High';
  return {
    prediction: pred,
    prediction_label: pred ? 'Readmitted within 30 days' : 'Not readmitted within 30 days',
    probability: Number(prob.toFixed(4)),
    risk_level: risk,
    model_name: `${m.model_name} (in-browser)`,
    timestamp: new Date().toISOString(),
    disclaimer: 'HEARTORA is an educational research prototype. This output is not a medical diagnosis.'
  };
}

export const postPredict = async (payload: any) => {
  try { return await api.post('/predict', payload).then(r => r.data) } catch (e) {
    try { return await predictLocal(payload); }
    catch (_) {
      const err: any = new Error('Prediction unavailable. Run the HEARTORA backend locally (see README).');
      err.code = 'DEMO_MODE';
      throw err;
    }
  }
}
export const reportUrl = (name: string) => {
  const base = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '')
  // if no explicit API configured (deployed demo), serve from public/reports
  if (!import.meta.env.VITE_API_URL) return `${import.meta.env.BASE_URL}reports/${name}`
  return `${base}/reports/${name}`
}
