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
export const postPredict = async (payload: any) => {
  try { return await api.post('/predict', payload).then(r => r.data) } catch (e) {
    // demo fallback: simple heuristic explanation when backend unavailable
    // use schema-based score approximation? No fake result; return informative error.
    const err: any = new Error('Live prediction API is not reachable. Run the HEARTORA backend locally (see README) for real model predictions.')
    err.code = 'DEMO_MODE'
    throw err
  }
}
export const reportUrl = (name: string) => {
  const base = (import.meta.env.VITE_API_URL || '').replace(/\/api$/, '')
  // if no explicit API configured (deployed demo), serve from public/reports
  if (!import.meta.env.VITE_API_URL) return `${import.meta.env.BASE_URL}reports/${name}`
  return `${base}/reports/${name}`
}
