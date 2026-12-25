import { useEffect, useState } from 'react'
import { getModels, getAnalytics, reportUrl } from '../services/api'
import SectionHeader from '../components/SectionHeader'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, LineChart, Line } from 'recharts'
import { Award, AlertTriangle, CheckCircle2 } from 'lucide-react'

const TUNED = ['Logistic Regression (tuned)','KNN (tuned)','Decision Tree (tuned)']
const COLORS: any = { 'Logistic Regression':'#D92345', 'KNN':'#873DAD', 'Decision Tree':'#FF9B71' }

export default function Models() {
  const [data, setData] = useState<any>(null)
  const [analytics, setAnalytics] = useState<any>(null)
  const [err, setErr] = useState('')
  useEffect(() => { Promise.all([getModels(), getAnalytics()]).then(([m,a])=>{setData(m); setAnalytics(a)}).catch(e=>setErr(e?.message||'Failed to load')) }, [])
  if (err) return <div className="card-surface rounded-2xl p-8 text-coral">Failed to load model analytics. Ensure the API is running.<div className="text-xs text-txm mt-2">{err}</div></div>
  if (!data) return <div className="card-surface rounded-2xl p-10 animate-pulse text-txm">Loading model analytics...</div>

  const tuned = (data.models||[]).filter((m:any)=>TUNED.includes(m.name))
  const best = data.best_model
  const chartData = tuned.map((m:any)=>({
    name: m.name.replace(' (tuned)','').replace('Logistic Regression','LogReg'),
    Accuracy:+(m.test_accuracy*100).toFixed(2),
    Precision:+(m.precision*100).toFixed(2),
    Recall:+(m.recall*100).toFixed(2),
    'F1 Score':+(m.f1*100).toFixed(2),
    'ROC-AUC':+(m.roc_auc*100).toFixed(2),
  }))
  const gapData = tuned.map((m:any)=>({
    name: m.name.replace(' (tuned)','').replace('Logistic Regression','LogReg'),
    Train:+(m.train_accuracy*100).toFixed(2),
    Test:+(m.test_accuracy*100).toFixed(2),
    gap:+((m.train_accuracy-m.test_accuracy)*100).toFixed(2)
  }))

  // ROC curves from static report isn't interactive via API except /roc; we show image + metrics
  const cm = (m:any) => m.confusion_matrix || {}
  const diag = (m:any) => {
    const gap = m.train_accuracy - m.test_accuracy
    if (gap > 0.08) return { label:'Overfitting risk', color:'text-warm', icon:AlertTriangle, text:`Train-test accuracy gap is ${(gap*100).toFixed(1)}%. Model learns training data more specifically than it generalizes.` }
    if (m.train_accuracy < 0.75 && m.test_accuracy < 0.75) return { label:'Possible underfitting', color:'text-warm', icon:AlertTriangle, text:'Both train and test scores are relatively low, suggesting limited model capacity or missing signal.' }
    return { label:'Good generalization', color:'text-green-400', icon:CheckCircle2, text:`Train-test gap is ${(gap*100).toFixed(1)}%. Performance transfers reasonably to unseen data.` }
  }

  return (
    <div className="space-y-8">
      <SectionHeader kicker="Evaluation" title="Model Analytics & Comparison" desc="Evidence-based comparison of three classifiers trained on the same stratified split. Metrics reported on the held-out test set (2,400 patients). Best model selected by F1/ROC-AUC balance, not accuracy alone." />

      <div className="card-surface rounded-2xl p-6 border-l-4 border-l-crimson">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-crimson/15 flex items-center justify-center shrink-0"><Award className="w-5 h-5 text-coral" /></div>
          <div>
            <div className="text-sm text-coral font-semibold uppercase tracking-wider">Selected Model (Primary)</div>
            <div className="font-display text-2xl font-bold text-tx mt-1">{best?.replace(' (tuned)','')}</div>
            <p className="text-tx2 mt-2 text-sm leading-relaxed max-w-4xl">
              Selected for the best F1/ROC-AUC balance on the test set. In a readmission setting, recall matters because missing a high-risk patient (false negative) can delay follow-up care; this model achieves the strongest recall while maintaining solid precision and the highest ROC-AUC.
            </p>
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <div className="card-surface rounded-2xl p-6">
          <h3 className="font-display font-semibold text-xl text-tx mb-1">Test Metrics Comparison</h3>
          <p className="text-sm text-tx2 mb-6">All tuned models on the same held-out test set</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(130,116,133,0.2)" />
                <XAxis dataKey="name" tick={{fill:'#B8AAB8', fontSize:12}} />
                <YAxis domain={[0,100]} tick={{fill:'#B8AAB8', fontSize:12}} />
                <Tooltip contentStyle={{background:'#19101D', border:'1px solid rgba(217,35,69,0.25)', borderRadius:12, color:'#F8F3F5'}} formatter={(v:any)=>`${v}%`} />
                <Legend />
                <Bar dataKey="Accuracy" fill="#6D5A72" radius={[4,4,0,0]} />
                <Bar dataKey="Precision" fill="#873DAD" radius={[4,4,0,0]} />
                <Bar dataKey="Recall" fill="#D92345" radius={[4,4,0,0]} />
                <Bar dataKey="F1 Score" fill="#FF9B71" radius={[4,4,0,0]} />
                <Bar dataKey="ROC-AUC" fill="#FF526F" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card-surface rounded-2xl p-6">
          <h3 className="font-display font-semibold text-xl text-tx mb-1">Train vs Test Accuracy</h3>
          <p className="text-sm text-tx2 mb-6">Generalization gap diagnosis (overfitting/underfitting evidence)</p>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={gapData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(130,116,133,0.2)" />
                <XAxis dataKey="name" tick={{fill:'#B8AAB8', fontSize:12}} />
                <YAxis domain={[0,100]} tick={{fill:'#B8AAB8', fontSize:12}} />
                <Tooltip contentStyle={{background:'#19101D', border:'1px solid rgba(217,35,69,0.25)', borderRadius:12, color:'#F8F3F5'}} formatter={(v:any)=>`${v}%`} />
                <Legend />
                <Bar dataKey="Train" fill="#873DAD" radius={[4,4,0,0]} />
                <Bar dataKey="Test" fill="#D92345" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        {tuned.map((m:any) => {
          const d = diag(m)
          const Icon = d.icon
          const c = cm(m)
          return (
            <div key={m.name} className={`card-surface rounded-2xl p-6 ${m.is_best ? 'ring-1 ring-crimson/40' : ''}`}>
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h3 className="font-display font-semibold text-lg text-tx">{m.name.replace(' (tuned)','')}</h3>
                  {m.is_best && <span className="text-[11px] text-coral font-semibold uppercase tracking-wider">Best model</span>}
                </div>
                <div className={`text-xs flex items-center gap-1 ${d.color}`}><Icon className="w-4 h-4" />{d.label}</div>
              </div>
              <div className="grid grid-cols-2 gap-3 mb-5 text-sm">
                {[['Accuracy',m.test_accuracy],['Precision',m.precision],['Recall',m.recall],['F1',m.f1],['ROC-AUC',m.roc_auc],['CV F1',m.cv_best_f1]].map(([k,v]:any)=>(
                  <div key={k} className="bg-surface2 rounded-lg px-3 py-2 border border-borderc">
                    <div className="text-[11px] text-txm uppercase tracking-wider">{k}</div>
                    <div className="text-tx font-semibold">{v!=null ? `${(v*100).toFixed(2)}%` : '?'}</div>
                  </div>
                ))}
              </div>
              <div className="mb-4">
                <div className="text-xs text-txm uppercase tracking-wider mb-2">Confusion Matrix (test)</div>
                <div className="grid grid-cols-2 gap-2 text-center text-sm">
                  <div className="rounded-lg p-3 bg-violet/15 border border-violet/20"><div className="text-[10px] text-txm">TN</div><div className="font-bold text-tx">{c.tn}</div></div>
                  <div className="rounded-lg p-3 bg-crimson/10 border border-crimson/20"><div className="text-[10px] text-txm">FP</div><div className="font-bold text-tx">{c.fp}</div></div>
                  <div className="rounded-lg p-3 bg-crimson/20 border border-crimson/30"><div className="text-[10px] text-txm">FN</div><div className="font-bold text-tx">{c.fn}</div></div>
                  <div className="rounded-lg p-3 bg-green-500/10 border border-green-500/20"><div className="text-[10px] text-txm">TP</div><div className="font-bold text-tx">{c.tp}</div></div>
                </div>
              </div>
              <p className="text-xs text-tx2 leading-relaxed mb-3">{d.text}</p>
              {m.best_params && <div className="text-[11px] text-txm bg-base/40 rounded-lg p-3 border border-borderc"><span className="text-tx2">Best params: </span>{Object.entries(m.best_params).map(([k,v])=>`${k.replace('clf__','')}=${v}`).join(', ')}</div>}
            </div>
          )
        })}
      </div>

      <div className="grid xl:grid-cols-2 gap-6">
        <div className="card-surface rounded-2xl p-6">
          <h3 className="font-display font-semibold text-xl text-tx mb-1">ROC Curve Comparison</h3>
          <p className="text-sm text-tx2 mb-4">Actual ROC curves generated from tuned models on the test split.</p>
          <img src={reportUrl('roc_curves.png')} alt="ROC curve comparison" className="w-full rounded-xl border border-borderc" />
        </div>
        <div className="card-surface rounded-2xl p-6">
          <h3 className="font-display font-semibold text-xl text-tx mb-1">Confusion Matrices</h3>
          <p className="text-sm text-tx2 mb-4">Actual confusion matrices for the three tuned classifiers.</p>
          <img src={reportUrl('confusion_matrices.png')} alt="Confusion matrices" className="w-full rounded-xl border border-borderc" />
        </div>
      </div>

      <div className="card-surface rounded-2xl p-6">
        <h3 className="font-display font-semibold text-xl text-tx mb-4">Clinical Interpretation & Limitations</h3>
        <div className="grid md:grid-cols-2 gap-6 text-sm text-tx2 leading-relaxed">
          <div>
            <h4 className="text-tx font-semibold mb-2">What the errors mean</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li><span className="text-coral font-medium">False negatives (missed readmissions)</span> are the highest-risk error: a patient likely to return within 30 days is flagged as low risk, potentially missing follow-up.</li>
              <li><span className="text-warm font-medium">False positives</span> can increase care workload, but are generally safer than missed high-risk cases.</li>
              <li>Because of this, recall and F1 were weighted heavily alongside ROC-AUC when selecting the primary model.</li>
            </ul>
          </div>
          <div>
            <h4 className="text-tx font-semibold mb-2">Limitations</h4>
            <ul className="space-y-2 list-disc pl-5">
              <li>Trained on a single structured dataset; not clinically validated for real-world deployment.</li>
              <li>Potential leakage features (Length of Stay, ICU/Emergency admission) were excluded from the primary model; a sensitivity model including them performed higher, confirming leakage risk.</li>
              <li>Class imbalance (70/30) affects precision/recall trade-offs; SMOTE and class weighting were evaluated.</li>
              <li>Predictions are statistical estimates ? not diagnoses or treatment recommendations.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
