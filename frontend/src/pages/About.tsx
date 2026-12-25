import SectionHeader from '../components/SectionHeader'
import { HeartPulse, Shield, Cpu, Layers, AlertTriangle } from 'lucide-react'

export default function About() {
  return (
    <div className="space-y-8">
      <SectionHeader kicker="About" title="About HEARTORA" desc="A full-stack heart failure readmission analytics and prediction platform ? built as an educational research prototype with real machine learning." />

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface rounded-2xl p-7">
          <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl bg-crimson/15 flex items-center justify-center"><HeartPulse className="w-5 h-5 text-coral" /></div><h3 className="font-display font-semibold text-xl">Project Overview</h3></div>
          <p className="text-tx2 leading-relaxed mb-4">
            HEARTORA (Intelligence That Understands Life) predicts the probability of heart failure patient readmission within 30 days. It combines a real 12,000-record clinical dataset, three trained machine-learning classifiers, and an interactive analytics interface.
          </p>
          <p className="text-tx2 leading-relaxed">
            The platform is designed to support healthcare analytics exploration ? helping identify patterns associated with readmission risk while being transparent about model performance and limitations.
          </p>
        </div>
        <div className="card-surface rounded-2xl p-7">
          <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl bg-violet/15 flex items-center justify-center"><Cpu className="w-5 h-5 text-violet" /></div><h3 className="font-display font-semibold text-xl">Machine Learning Workflow</h3></div>
          <ol className="space-y-3 text-tx2 text-sm">
            {['Inspect dataset (12,000 rows, 36 columns), validate quality and check leakage.','Preprocess: encode categoricals, scale numerics, stratified 80/20 split (fit on train only).','Train Logistic Regression, KNN, and Decision Tree with 5-fold cross-validated tuning.','Evaluate with Accuracy, Precision, Recall, F1, ROC-AUC + confusion matrices.','Diagnose over/underfitting via train-test gaps; select best model by F1/ROC-AUC/recall.','Serve predictions through FastAPI with validated inputs.'].map((s,i)=>(
              <li key={i} className="flex gap-3"><span className="w-6 h-6 rounded-full bg-crimson/15 text-coral text-xs flex items-center justify-center shrink-0 mt-0.5">{i+1}</span><span className="leading-relaxed">{s}</span></li>
            ))}
          </ol>
        </div>
      </div>

      <div className="card-surface rounded-2xl p-7">
        <div className="flex items-center gap-3 mb-5"><div className="w-10 h-10 rounded-xl bg-warm/15 flex items-center justify-center"><Layers className="w-5 h-5 text-warm" /></div><h3 className="font-display font-semibold text-xl">Technology Stack</h3></div>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 text-sm">
          {[
            ['Frontend','React, TypeScript, Vite, Tailwind CSS, Framer Motion, Recharts'],
            ['3D Visualization','Three.js, React Three Fiber, Drei (GLB anatomical heart)'],
            ['Backend','Python, FastAPI, Pydantic, Uvicorn'],
            ['Machine Learning','Pandas, NumPy, Scikit-learn, imbalanced-learn, Joblib'],
          ].map(([t,d])=>(
            <div key={t} className="p-4 rounded-xl bg-surface2 border border-borderc">
              <div className="font-semibold text-tx mb-1">{t}</div>
              <div className="text-tx2 leading-relaxed">{d}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card-surface rounded-2xl p-7">
          <h3 className="font-display font-semibold text-xl mb-4">Model Notes</h3>
          <div className="space-y-4 text-sm text-tx2 leading-relaxed">
            <p><span className="text-tx font-medium">Logistic Regression (tuned, primary):</span> Best F1/ROC-AUC balance and highest recall; strong generalization (tiny train-test gap). Uses scaling + class weighting.</p>
            <p><span className="text-tx font-medium">KNN (tuned):</span> Good accuracy/AUC but lower recall and a large train-test gap with distance weighting ? indicates overfitting tendency.</p>
            <p><span className="text-tx font-medium">Decision Tree (tuned):</span> Interpretable but moderate performance; depth/leaf constraints used to control overfitting.</p>
            <p><span className="text-tx font-medium">Leakage check:</span> Length of Stay, ICU Admission, and Emergency Admission were excluded from the primary model as potential post-admission leakage; a sensitivity model including them scored unrealistically higher.</p>
          </div>
        </div>
        <div className="card-surface rounded-2xl p-7 border-crimson/20">
          <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 rounded-xl bg-crimson/15 flex items-center justify-center"><AlertTriangle className="w-5 h-5 text-coral" /></div><h3 className="font-display font-semibold text-xl">Limitations & Disclaimer</h3></div>
          <ul className="space-y-3 text-sm text-tx2 leading-relaxed list-disc pl-5">
            <li>Educational/research prototype ? <span className="text-tx font-medium">not a medical device</span>.</li>
            <li>Predictions are statistical estimates and are <span className="text-tx font-medium">not medical diagnoses</span>.</li>
            <li>No clinical validation, regulatory clearance, or real-world deployment testing.</li>
            <li>Do not use outputs for treatment, medication, or discharge decisions.</li>
            <li>Model performance depends on data quality and may not generalize to other populations.</li>
          </ul>
          <div className="mt-5 p-4 rounded-xl bg-crimson/10 border border-crimson/20 text-sm text-tx2">
            <Shield className="w-4 h-4 text-coral inline mr-2" />
            HEARTORA predictions must not replace professional clinical judgment.
          </div>
        </div>
      </div>
    </div>
  )
}
