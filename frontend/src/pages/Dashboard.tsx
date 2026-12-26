import { useEffect, useState } from 'react'
import { getDashboard, getAnalytics } from '../services/api'
import StatCard from '../components/StatCard'
import SectionHeader from '../components/SectionHeader'
import { Users, AlertTriangle, Activity, Award, HeartPulse, TrendingUp } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, CartesianGrid, Legend } from 'recharts'

const COLORS = ['#D92345', '#873DAD', '#FF9B71', '#FF526F']

export default function Dashboard() {
  const [data, setData] = useState<any>(null)
  const [analytics, setAnalytics] = useState<any>(null)
  const [err, setErr] = useState('')

  useEffect(() => {
    Promise.all([getDashboard(), getAnalytics()]).then(([d, a]) => { setData(d); setAnalytics(a) }).catch(e => setErr(e?.message || 'Failed to load dashboard'))
  }, [])

  if (err) return <div className="card-surface rounded-2xl p-8 text-coral">Could not load dashboard data. Make sure the HEARTORA API is running. <div className="text-sm text-txm mt-2">{err}</div></div>
  if (!data) return <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">{[...Array(4)].map((_,i)=><div key={i} className="card-surface rounded-2xl p-5 h-32 animate-pulse" />)}</div>

  const p = data.profile || {}
  const best = data.best_model || {}
  const comp = (data.model_comparison || []).map((m:any) => ({
    name: m.model.replace(' (tuned)','').replace('Logistic Regression','LogReg'),
    Accuracy: +(m.test_accuracy*100).toFixed(1),
    Precision: +(m.precision*100).toFixed(1),
    Recall: +(m.recall*100).toFixed(1),
    F1: +(m.f1*100).toFixed(1),
    AUC: +(m.roc_auc*100).toFixed(1),
  }))
  const targetData = [
    { name: 'Not Readmitted', value: p.not_readmitted || 0 },
    { name: 'Readmitted (30 days)', value: p.readmitted || 0 },
  ]
  const genderData = Object.entries(p.gender || {}).map(([name, value]) => ({ name, value }))
  const hfData = Object.entries(p.heart_failure_type || {}).map(([name, value]) => ({ name, value }))

  return (
    <div className="space-y-8">
      <SectionHeader kicker="Overview" title="Clinical Intelligence Dashboard" desc="Real-time view of the HEARTORA dataset and model performance. All metrics are computed from the actual 12,000-record heart failure dataset." />

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard title="Total Patient Records" value={(p.rows||0).toLocaleString()} subtitle="Heart failure admissions" icon={Users} accent="#D92345" />
        <StatCard title="30-Day Readmission Rate" value={`${((p.readmission_rate||0)*100).toFixed(1)}%`} subtitle={`${(p.readmitted||0).toLocaleString()} readmitted patients`} icon={AlertTriangle} accent="#FF9B71" />
        <StatCard title="Best Model" value={(best.name||'').replace(' (tuned)','')} subtitle={`ROC-AUC ${(best.roc_auc*100||0).toFixed(1)}%`} icon={Award} accent="#873DAD" />
        <StatCard title="Best Model Recall" value={`${((best.recall||0)*100).toFixed(1)}%`} subtitle="Readmitted patients identified" icon={HeartPulse} accent="#FF526F" />
      </div>

      <div className="grid xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 card-surface rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-display font-semibold text-xl text-tx">Model Performance Comparison</h3>
              <p className="text-sm text-tx2 mt-1">Tuned models evaluated on the held-out test set (20%, stratified)</p>
            </div>
            <TrendingUp className="w-5 h-5 text-coral" />
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comp} barGap={6}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(130,116,133,0.2)" />
                <XAxis dataKey="name" tick={{fill:'#B8AAB8', fontSize:12}} axisLine={{stroke:'rgba(130,116,133,0.2)'}} />
                <YAxis tick={{fill:'#B8AAB8', fontSize:12}} axisLine={{stroke:'rgba(130,116,133,0.2)'}} domain={[0,100]} />
                <Tooltip contentStyle={{background:'#19101D', border:'1px solid rgba(217,35,69,0.25)', borderRadius:12, color:'#F8F3F5'}} itemStyle={{color:'#F8F3F5'}} labelStyle={{color:'#F8F3F5'}} />
                <Legend />
                <Bar dataKey="Accuracy" fill="#873DAD" radius={[4,4,0,0]} />
                <Bar dataKey="Recall" fill="#D92345" radius={[4,4,0,0]} />
                <Bar dataKey="F1" fill="#FF9B71" radius={[4,4,0,0]} />
                <Bar dataKey="AUC" fill="#FF526F" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card-surface rounded-2xl p-6">
          <h3 className="font-display font-semibold text-xl text-tx mb-1">Readmission Distribution</h3>
          <p className="text-sm text-tx2 mb-4">Target class balance (actual dataset)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={targetData} dataKey="value" nameKey="name" innerRadius={65} outerRadius={95} paddingAngle={4}>
                  {targetData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip contentStyle={{background:'#19101D', border:'1px solid rgba(217,35,69,0.25)', borderRadius:12, color:'#F8F3F5'}} itemStyle={{color:'#F8F3F5'}} labelStyle={{color:'#F8F3F5'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-2">
            {targetData.map((d,i)=>(
              <div key={d.name} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-tx2"><span className="w-2.5 h-2.5 rounded-full" style={{background:COLORS[i]}} />{d.name}</span>
                <span className="text-tx font-medium">{d.value.toLocaleString()} ({p.rows?((d.value/p.rows)*100).toFixed(1):0}%)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="card-surface rounded-2xl p-6">
          <h3 className="font-display font-semibold text-xl text-tx mb-1">Heart Failure Type</h3>
          <p className="text-sm text-tx2 mb-6">Patient distribution by diagnosis type</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hfData} layout="vertical" margin={{left:10}}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(130,116,133,0.15)" />
                <XAxis type="number" tick={{fill:'#B8AAB8', fontSize:12}} />
                <YAxis type="category" dataKey="name" tick={{fill:'#B8AAB8', fontSize:12}} width={60} />
                <Tooltip contentStyle={{background:'#19101D', border:'1px solid rgba(217,35,69,0.25)', borderRadius:12, color:'#F8F3F5'}} itemStyle={{color:'#F8F3F5'}} labelStyle={{color:'#F8F3F5'}} />
                <Bar dataKey="value" fill="#D92345" radius={[0,6,6,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card-surface rounded-2xl p-6">
          <h3 className="font-display font-semibold text-xl text-tx mb-1">Gender Distribution</h3>
          <p className="text-sm text-tx2 mb-6">Patient population breakdown</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={genderData} dataKey="value" nameKey="name" outerRadius={95} paddingAngle={3} label={({name, percent}) => `${name} ${(percent*100).toFixed(0)}%`}>
                  {genderData.map((_, i) => <Cell key={i} fill={['#873DAD','#FF9B71'][i]} />)}
                </Pie>
                <Tooltip contentStyle={{background:'#19101D', border:'1px solid rgba(217,35,69,0.25)', borderRadius:12, color:'#F8F3F5'}} itemStyle={{color:'#F8F3F5'}} labelStyle={{color:'#F8F3F5'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="card-surface rounded-2xl p-6">
        <h3 className="font-display font-semibold text-xl text-tx mb-2">Key Clinical Signals</h3>
        <p className="text-sm text-tx2 mb-5">Dataset-level indicators associated with readmission in this cohort (correlational, not causal).</p>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            ['Prior hospital admissions', 'Strongest positive signal', 'Higher previous admissions correlate with higher 30-day readmission rate.'],
            ['Chronic kidney disease', 'Major comorbidity signal', 'CKD presence shows a strong association with readmission outcome.'],
            ['Ejection fraction', 'Protective direction', 'Higher EF is associated with lower readmission risk in this dataset.'],
            ['Length of stay / ICU', 'Leakage-risk features', 'Excluded from primary model due to potential post-admission leakage.'],
          ].map(([t,s,d]) => (
            <div key={t} className="p-4 rounded-xl bg-surface2 border border-borderc">
              <div className="text-sm font-semibold text-tx">{t}</div>
              <div className="text-xs text-coral mt-1 mb-2">{s}</div>
              <div className="text-xs text-tx2 leading-relaxed">{d}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
