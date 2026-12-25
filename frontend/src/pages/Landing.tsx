import { Suspense, lazy } from 'react'
import { motion } from 'framer-motion'
import { NavLink } from 'react-router-dom'
import { ArrowRight, Activity, ShieldCheck, BrainCircuit, LineChart, HeartPulse, Sparkles, ChevronRight } from 'lucide-react'

const HeartScene = lazy(() => import('../3d/HeartScene'))
import Particles from '../components/Particles'

const features = [
  { icon: BrainCircuit, title: 'Three-Model ML Engine', desc: 'Logistic Regression, KNN, and Decision Tree trained on real patient records with cross-validated tuning.' },
  { icon: LineChart, title: 'Clinical Analytics', desc: 'Interactive dashboards and model diagnostics built from actual dataset and evaluation metrics.' },
  { icon: Activity, title: 'Risk Prediction', desc: 'Estimate 30-day readmission probability from clinical inputs using the best-performing trained model.' },
  { icon: ShieldCheck, title: 'Responsible by Design', desc: 'Transparent metrics, leakage checks, and clear limitations ? predictions are not medical diagnoses.' },
]

export default function Landing() {
  return (
    <div className="bg-base text-tx min-h-screen overflow-x-hidden">
      <header className="fixed top-0 inset-x-0 z-50 bg-base/70 backdrop-blur-xl border-b border-borderc">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 py-4 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-crimson to-deepviolet flex items-center justify-center shadow-glow">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl tracking-wide">HEARTORA</span>
          </a>
          <nav className="hidden md:flex items-center gap-8 text-sm text-tx2">
            <a href="#about" className="hover:text-coral transition">About</a>
            <a href="#features" className="hover:text-coral transition">Features</a>
            <a href="#workflow" className="hover:text-coral transition">Workflow</a>
            <NavLink to="/dashboard" className="hover:text-coral transition">Dashboard</NavLink>
          </nav>
          <NavLink to="/dashboard" className="btn-primary !py-2.5 !px-5 text-sm">Explore Dashboard <ArrowRight className="w-4 h-4" /></NavLink>
        </div>
      </header>

      <section id="top" className="relative min-h-screen pt-28 flex items-center">
        <div className="absolute inset-0 bg-hero-radial" />
        <div className="absolute inset-0 grid-bg opacity-40" />
        <Particles count={34} />
        <div className="absolute top-20 right-[10%] w-96 h-96 bg-crimson/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-10 left-[10%] w-80 h-80 bg-violet/20 rounded-full blur-[120px]" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-10 items-center w-full">
          <motion.div initial={{opacity:0, y:24}} animate={{opacity:1, y:0}} transition={{duration:0.7}}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass text-xs tracking-[0.2em] uppercase text-tx2 mb-6">
              <Sparkles className="w-3.5 h-3.5 text-coral" /> Healthcare Intelligence Platform
            </div>
            <h1 className="font-display text-5xl sm:text-6xl xl:text-7xl font-bold leading-[1.02] tracking-tight">
              Understanding <span className="gradient-text">Heart Health.</span><br />
              Predicting What Comes Next.
            </h1>
            <p className="mt-6 text-lg text-tx2 max-w-xl leading-relaxed">
              An intelligent healthcare analytics platform designed to explore heart failure readmission patterns through machine learning. HEARTORA turns clinical data into clear, actionable risk insight.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <NavLink to="/predict" className="btn-primary">Run Risk Prediction <ArrowRight className="w-4 h-4" /></NavLink>
              <NavLink to="/models" className="btn-outline">View Model Analytics</NavLink>
            </div>
            <div className="mt-12 grid grid-cols-3 gap-6 max-w-lg">
              {[['12,000','Patient records'],['3','ML models'],['30-day','Readmission target']].map(([v,l]) => (
                <div key={l}>
                  <div className="font-display text-2xl font-bold text-tx">{v}</div>
                  <div className="text-sm text-txm mt-1">{l}</div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{opacity:0, scale:0.96}} animate={{opacity:1, scale:1}} transition={{duration:0.9, delay:0.15}} className="relative h-[520px] sm:h-[620px]">
            <div className="absolute inset-0 rounded-[2rem] border border-borderc bg-gradient-to-b from-surface/40 to-transparent backdrop-blur-sm overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(217,35,69,0.28),transparent_45%),radial-gradient(circle_at_60%_60%,rgba(135,61,173,0.25),transparent_45%)]" />
              <svg className="absolute bottom-0 left-0 w-full h-32 opacity-60" viewBox="0 0 1200 120" preserveAspectRatio="none">
                <path className="ecg-line" d="M0,60 L200,60 L230,60 L250,20 L270,100 L290,40 L310,60 L500,60 L530,60 L550,20 L570,100 L590,40 L610,60 L800,60 L830,60 L850,20 L870,100 L890,40 L910,60 L1200,60" fill="none" stroke="#D92345" strokeWidth="2.5" />
                <path d="M0,60 L200,60 L230,60 L250,20 L270,100 L290,40 L310,60 L500,60 L530,60 L550,20 L570,100 L590,40 L610,60 L800,60 L830,60 L850,20 L870,100 L890,40 L910,60 L1200,60" fill="none" stroke="#FF526F" strokeWidth="1" opacity="0.3" />
              </svg>
              <div className="absolute top-5 left-5 glass rounded-xl px-4 py-3">
                <div className="text-[10px] uppercase tracking-wider text-txm">Live Signal</div>
                <div className="text-sm font-semibold text-coral flex items-center gap-2 mt-1"><span className="w-2 h-2 rounded-full bg-crimson animate-pulse" /> Cardiac Rhythm Active</div>
              </div>
              <div className="absolute top-5 right-5 glass rounded-xl px-4 py-3 text-right">
                <div className="text-[10px] uppercase tracking-wider text-txm">Prediction Target</div>
                <div className="text-sm font-semibold text-tx mt-1">30-Day Readmission</div>
              </div>
              <Suspense fallback={<div className="w-full h-full flex items-center justify-center"><div className="w-32 h-32 rounded-full bg-crimson/20 blur-2xl animate-pulse" /></div>}>
                <HeartScene />
              </Suspense>
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 pointer-events-none">
                <div className="glass rounded-xl px-4 py-3">
                  <div className="text-[10px] uppercase tracking-wider text-txm">Model</div>
                  <div className="text-sm font-medium text-tx mt-1">Real anatomical 3D heart</div>
                </div>
                <div className="text-xs text-txm hidden sm:block">Drag to rotate</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="about" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <div className="section-kicker mb-4">About HEARTORA</div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold leading-tight">Healthcare analytics, <span className="gradient-text">made meaningful.</span></h2>
            <p className="mt-6 text-tx2 leading-relaxed text-lg">
              HEARTORA is a full-stack machine learning platform built to analyze heart failure patient data and predict 30-day readmission risk. It combines rigorous data science with a cinematic, human-centered interface ? so insights feel clear, not clinical noise.
            </p>
            <p className="mt-4 text-tx2 leading-relaxed">
              Every metric, chart, and prediction in this platform is generated from the real dataset and trained models. No fabricated statistics, no placeholder analytics.
            </p>
            <div className="mt-8 flex gap-4">
              <NavLink to="/about" className="btn-outline">Learn more <ChevronRight className="w-4 h-4" /></NavLink>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              {k:'Dataset', v:'12,000 records', d:'Heart failure patient admissions with 36 clinical variables.'},
              {k:'Target', v:'30-day readmission', d:'Binary outcome: readmitted vs. not readmitted within 30 days.'},
              {k:'Validation', v:'Stratified split', d:'80/20 train-test split with cross-validated hyperparameter tuning.'},
              {k:'Focus', v:'Clinical transparency', d:'Confusion matrices, ROC-AUC, and overfitting diagnosis included.'},
            ].map((c, i) => (
              <motion.div key={c.k} initial={{opacity:0, y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.08}}
                className="card-surface rounded-2xl p-5">
                <div className="text-xs uppercase tracking-wider text-coral mb-2">{c.k}</div>
                <div className="font-display font-semibold text-lg text-tx">{c.v}</div>
                <p className="text-sm text-tx2 mt-2 leading-relaxed">{c.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section id="features" className="py-24 bg-surface/40 border-y border-borderc">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <div className="section-kicker mb-4">Platform Features</div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold">Built for insight. <span className="gradient-text">Designed for trust.</span></h2>
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon
              return (
                <motion.div key={f.title} initial={{opacity:0, y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.08}}
                  className="card-surface rounded-2xl p-6 hover:-translate-y-1 transition-transform duration-300">
                  <div className="w-12 h-12 rounded-xl bg-crimson/12 border border-crimson/20 flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5 text-coral" />
                  </div>
                  <h3 className="font-display font-semibold text-xl text-tx mb-3">{f.title}</h3>
                  <p className="text-tx2 leading-relaxed text-sm">{f.desc}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      <section id="workflow" className="py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <div className="section-kicker mb-4">ML Workflow</div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold">From raw data to <span className="gradient-text">real predictions.</span></h2>
          </div>
          <div className="grid md:grid-cols-4 gap-6">
            {[
              ['01','Data Inspection','Audit 12,000 records, check quality, identify leakage risks and target balance.'],
              ['02','Preprocessing','Encode categoricals, scale numerics, stratified split ? fit on training data only.'],
              ['03','Model Training','Train & tune Logistic Regression, KNN, and Decision Tree with cross-validation.'],
              ['04','Evaluation & Deploy','Compare by F1/ROC-AUC/recall, diagnose fit, serve predictions via FastAPI.'],
            ].map((s, i) => (
              <motion.div key={s[0]} initial={{opacity:0, y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{delay:i*0.08}} className="relative card-surface rounded-2xl p-6">
                <div className="text-4xl font-display font-bold text-crimson/25 mb-4">{s[0]}</div>
                <h3 className="font-display font-semibold text-lg text-tx mb-2">{s[1]}</h3>
                <p className="text-sm text-tx2 leading-relaxed">{s[2]}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="card-surface rounded-3xl p-10 sm:p-14 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,35,69,0.18),transparent_65%)]" />
            <div className="relative">
              <div className="section-kicker mb-4">Ready to explore</div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold mb-5">See the intelligence behind <span className="gradient-text">HEARTORA.</span></h2>
              <p className="text-tx2 max-w-2xl mx-auto mb-8">Explore real model performance, inspect the dataset, and run a live readmission risk prediction.</p>
              <div className="flex flex-wrap justify-center gap-4">
                <NavLink to="/dashboard" className="btn-primary">Open Dashboard <ArrowRight className="w-4 h-4" /></NavLink>
                <NavLink to="/predict" className="btn-outline">Try Prediction</NavLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-borderc py-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-crimson to-deepviolet flex items-center justify-center"><HeartPulse className="w-4 h-4 text-white" /></div>
              <span className="font-display font-bold text-lg">HEARTORA</span>
            </div>
            <p className="text-sm text-txm">Intelligence That Understands Life.</p>
          </div>
          <p className="text-xs text-txm max-w-xl leading-relaxed">
            Educational research prototype. Predictions are not medical diagnoses and must not replace professional clinical judgment.
          </p>
          <div className="text-sm text-txm">? 2026 HEARTORA</div>
        </div>
      </footer>
    </div>
  )
}
