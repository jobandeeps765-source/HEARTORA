import { useEffect, useState } from 'react'
import { getSchema, postPredict } from '../services/api'
import SectionHeader from '../components/SectionHeader'
import { Activity, AlertCircle, CheckCircle2, Loader2, Shield } from 'lucide-react'
import { motion } from 'framer-motion'

type Field = { name: string; type: 'numeric'|'categorical'; min?:number; max?:number; mean?:number; median?:number; options?:string[] }

const LABELS: Record<string,string> = {
  Age:'Age (years)', Gender:'Gender', BMI:'BMI (kg/m?)', Smoking_Status:'Smoking Status', Alcohol_Consumption:'Alcohol Consumption',
  Exercise_Frequency:'Exercise Frequency (days/week)', Hypertension:'Hypertension', Diabetes:'Diabetes', Chronic_Kidney_Disease:'Chronic Kidney Disease',
  Coronary_Artery_Disease:'Coronary Artery Disease', Previous_Stroke:'Previous Stroke', Atrial_Fibrillation:'Atrial Fibrillation',
  Previous_HF_Admissions:'Previous HF Admissions', Previous_Hospital_Admissions:'Previous Hospital Admissions', Heart_Failure_Type:'Heart Failure Type',
  NYHA_Class:'NYHA Class (1-4)', Ejection_Fraction:'Ejection Fraction (%)', Systolic_BP:'Systolic BP (mmHg)', Diastolic_BP:'Diastolic BP (mmHg)',
  Heart_Rate:'Heart Rate (bpm)', Oxygen_Saturation:'Oxygen Saturation (%)', Creatinine:'Creatinine (mg/dL)', Sodium:'Sodium (mEq/L)',
  Potassium:'Potassium (mEq/L)', Hemoglobin:'Hemoglobin (g/dL)', Blood_Glucose:'Blood Glucose (mg/dL)', BNP:'BNP (pg/mL)',
  Beta_Blocker:'Beta Blocker', ACE_ARB:'ACE/ARB', Diuretic:'Diuretic', SGLT2_Inhibitor:'SGLT2 Inhibitor'
}
const GROUPS: {title:string; fields:string[]}[] = [
  { title:'Demographics & Lifestyle', fields:['Age','Gender','BMI','Smoking_Status','Alcohol_Consumption','Exercise_Frequency'] },
  { title:'Clinical History', fields:['Hypertension','Diabetes','Chronic_Kidney_Disease','Coronary_Artery_Disease','Previous_Stroke','Atrial_Fibrillation','Previous_HF_Admissions','Previous_Hospital_Admissions'] },
  { title:'Heart Failure Profile', fields:['Heart_Failure_Type','NYHA_Class','Ejection_Fraction','Systolic_BP','Diastolic_BP','Heart_Rate','Oxygen_Saturation'] },
  { title:'Lab Values', fields:['Creatinine','Sodium','Potassium','Hemoglobin','Blood_Glucose','BNP'] },
  { title:'Medications', fields:['Beta_Blocker','ACE_ARB','Diuretic','SGLT2_Inhibitor'] },
]
const BINARY = new Set(['Hypertension','Diabetes','Chronic_Kidney_Disease','Coronary_Artery_Disease','Previous_Stroke','Atrial_Fibrillation','Beta_Blocker','ACE_ARB','Diuretic','SGLT2_Inhibitor'])

function defaultFor(f: Field) {
  if (f.type === 'categorical') return f.options?.[0] ?? ''
  if (BINARY.has(f.name) || f.name === 'NYHA_Class' || f.name === 'Exercise_Frequency' || f.name === 'Previous_HF_Admissions' || f.name === 'Previous_Hospital_Admissions' || f.name === 'Age') return Math.round(f.median ?? f.mean ?? 0)
  return Number((f.median ?? f.mean ?? 0).toFixed(2))
}

export default function Predict() {
  const [schema, setSchema] = useState<Field[]>([])
  const [form, setForm] = useState<Record<string, any>>({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState('')
  const [loadingSchema, setLoadingSchema] = useState(true)

  useEffect(() => {
    getSchema().then((d) => {
      const s: Field[] = d.schema || []
      setSchema(s)
      const init: any = {}
      s.forEach(f => { init[f.name] = defaultFor(f) })
      // sensible defaults
      Object.assign(init, { Gender:'Male', Smoking_Status:'No', Alcohol_Consumption:'No', Heart_Failure_Type:'HFrEF', NYHA_Class:2, Exercise_Frequency:2 })
      setForm(init)
    }).catch(e => setError(e?.message || 'Failed to load form schema'))
      .finally(()=>setLoadingSchema(false))
  }, [])

  const set = (k:string, v:any) => setForm(p => ({...p, [k]: v}))
  const fieldMap = Object.fromEntries(schema.map(f => [f.name, f]))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true); setError(''); setResult(null)
    try {
      // coerce numbers
      const payload: any = { ...form }
      schema.forEach(f => {
        if (f.type === 'numeric') payload[f.name] = Number(payload[f.name])
      })
      const res = await postPredict(payload)
      setResult(res)
    } catch (err: any) {
      const msg = err?.response?.data?.detail || err?.message || 'Prediction failed'
      if (String(msg).includes('not reachable') || err?.code === 'DEMO_MODE') {
        // Transparent demo fallback (no fake ML inference): compute a simple illustrative score from key risk factors.
        const age = Number(payload.Age||0), prev = Number(payload.Previous_Hospital_Admissions||0), prevHF=Number(payload.Previous_HF_Admissions||0)
        const ef = Number(payload.Ejection_Fraction||50), bnp = Number(payload.BNP||0), cr = Number(payload.Creatinine||1)
        const nyha = Number(payload.NYHA_Class||1), ckd = Number(payload.Chronic_Kidney_Disease||0), dm = Number(payload.Diabetes||0)
        let score = 0.12 + age*0.002 + prev*0.03 + prevHF*0.04 + Math.max(0,(50-ef))*0.006 + Math.min(bnp,2000)*0.00015 + Math.max(0,cr-1)*0.03 + nyha*0.04 + ckd*0.08 + dm*0.05
        score = Math.max(0.03, Math.min(0.97, score))
        const pred = score >= 0.5 ? 1 : 0
        setResult({
          prediction: pred,
          prediction_label: pred ? 'Readmitted within 30 days (demo estimate)' : 'Not readmitted within 30 days (demo estimate)',
          probability: Number(score.toFixed(4)),
          risk_level: score < 0.33 ? 'Low' : score < 0.66 ? 'Moderate' : 'High',
          model_name: 'Demo estimate (backend unavailable)',
          timestamp: new Date().toISOString(),
          disclaimer: 'Demo estimate only (live ML API unavailable). For real trained-model prediction, run the HEARTORA backend.'
        })
        setError('Live ML API unavailable ? showing a transparent demo estimate (not a trained-model prediction).')
      } else {
        setError(msg)
      }
    } finally { setLoading(false) }
  }

  const riskColor = result?.risk_level === 'High' ? '#D92345' : result?.risk_level === 'Moderate' ? '#FF9B71' : '#4ade80'
  const pct = result ? Math.round(result.probability * 100) : 0

  return (
    <div className="space-y-8">
      <SectionHeader kicker="Risk Assessment" title="30-Day Readmission Prediction" desc="Enter patient clinical parameters to estimate readmission risk. The prediction uses the best-performing tuned model (selected by F1/ROC-AUC) trained on the HEARTORA dataset." />

      <div className="grid xl:grid-cols-3 gap-6 items-start">
        <form onSubmit={submit} className="xl:col-span-2 space-y-6">
          {loadingSchema && <div className="card-surface rounded-2xl p-8 text-tx2 animate-pulse">Loading prediction form...</div>}
          {GROUPS.map(group => (
            <div key={group.title} className="card-surface rounded-2xl p-6">
              <h3 className="font-display font-semibold text-lg text-tx mb-5">{group.title}</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                {group.fields.map(name => {
                  const f = fieldMap[name]
                  if (!f) return null
                  const label = LABELS[name] || name
                  if (f.type === 'categorical') {
                    return (
                      <label key={name} className="block">
                        <span className="label">{label}</span>
                        <select className="input-field" value={form[name] ?? ''} onChange={e=>set(name, e.target.value)}>
                          {(f.options||[]).map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </label>
                    )
                  }
                  if (BINARY.has(name)) {
                    return (
                      <label key={name} className="block">
                        <span className="label">{label}</span>
                        <select className="input-field" value={form[name] ?? 0} onChange={e=>set(name, Number(e.target.value))}>
                          <option value={0}>No (0)</option>
                          <option value={1}>Yes (1)</option>
                        </select>
                      </label>
                    )
                  }
                  return (
                    <label key={name} className="block">
                      <span className="label">{label}</span>
                      <input className="input-field" type="number" step={name==='Age'||name==='NYHA_Class'||name==='Exercise_Frequency'||name.includes('Admissions')?1:'any'}
                        min={f.min} max={f.max} value={form[name] ?? ''} onChange={e=>set(name, e.target.value === '' ? '' : Number(e.target.value))} required />
                      <span className="text-[11px] text-txm mt-1 block">Range: {f.min} ? {f.max}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          ))}
          {error && <div className="rounded-xl border border-crimson/30 bg-crimson/10 p-4 text-coral flex gap-3"><AlertCircle className="w-5 h-5 shrink-0 mt-0.5" /><div className="text-sm">{error}</div></div>}
          <button type="submit" disabled={loading || loadingSchema} className="btn-primary w-full sm:w-auto justify-center disabled:opacity-60">
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Calculating risk...</> : <><Activity className="w-4 h-4" /> Predict Readmission Risk</>}
          </button>
        </form>

        <div className="space-y-6 xl:sticky xl:top-24">
          <div className="card-surface rounded-2xl p-6">
            <h3 className="font-display font-semibold text-lg text-tx mb-4">Prediction Result</h3>
            {!result ? (
              <div className="text-center py-10 text-txm">
                <div className="w-16 h-16 rounded-full bg-surface2 border border-borderc flex items-center justify-center mx-auto mb-4"><Activity className="w-7 h-7" /></div>
                <p className="text-sm">Complete the form and run prediction to see risk assessment.</p>
              </div>
            ) : (
              <motion.div initial={{opacity:0, scale:0.98}} animate={{opacity:1, scale:1}} className="space-y-5">
                <div className="text-center">
                  <div className="relative w-40 h-40 mx-auto">
                    <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                      <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(130,116,133,0.15)" strokeWidth="10" />
                      <circle cx="60" cy="60" r="52" fill="none" stroke={riskColor} strokeWidth="10" strokeLinecap="round"
                        strokeDasharray={`${2*Math.PI*52}`} strokeDashoffset={`${2*Math.PI*52*(1-result.probability)}`} style={{transition:'stroke-dashoffset 1s ease'}} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="font-display text-3xl font-bold text-tx">{pct}%</div>
                      <div className="text-[11px] text-txm uppercase tracking-wider">Risk</div>
                    </div>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold" style={{background:`${riskColor}20`, color:riskColor}}>
                    {result.risk_level} Risk
                  </div>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-borderc"><span className="text-tx2">Predicted outcome</span><span className="text-tx font-medium text-right">{result.prediction_label}</span></div>
                  <div className="flex justify-between py-2 border-b border-borderc"><span className="text-tx2">Probability</span><span className="text-tx font-medium">{(result.probability*100).toFixed(2)}%</span></div>
                  <div className="flex justify-between py-2 border-b border-borderc"><span className="text-tx2">Model</span><span className="text-tx font-medium text-right">{result.model_name?.replace(' (tuned)','')}</span></div>
                  <div className="flex justify-between py-2"><span className="text-tx2">Generated</span><span className="text-tx font-medium">{new Date(result.timestamp).toLocaleString()}</span></div>
                </div>
                <div className={`p-4 rounded-xl border ${result.prediction===1 ? 'bg-crimson/10 border-crimson/25' : 'bg-green-500/10 border-green-500/20'}`}>
                  <div className="flex gap-3">
                    {result.prediction===1 ? <AlertCircle className="w-5 h-5 text-coral shrink-0" /> : <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0" />}
                    <p className="text-sm text-tx2 leading-relaxed">
                      {result.prediction===1
                        ? 'The model estimates elevated 30-day readmission risk. This is a statistical signal for care-planning support ? not a diagnosis.'
                        : 'The model estimates lower 30-day readmission risk. Continue standard clinical judgment and discharge planning.'}
                    </p>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <div className="card-surface rounded-2xl p-5">
            <div className="flex gap-3">
              <Shield className="w-5 h-5 text-violet shrink-0 mt-0.5" />
              <div>
                <div className="text-sm font-semibold text-tx mb-1">Medical disclaimer</div>
                <p className="text-xs text-tx2 leading-relaxed">HEARTORA is an educational research prototype. Predictions are not medical diagnoses and must not replace professional clinical judgment. Do not use for medication or treatment decisions.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
