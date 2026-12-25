import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { HeartPulse, LayoutDashboard, Activity, BrainCircuit, Database, Info, Menu, X, Sun, Moon } from 'lucide-react'
import { useState } from 'react'
import { useTheme } from '../context/ThemeContext'
import { AnimatePresence, motion } from 'framer-motion'

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/predict', label: 'Prediction', icon: Activity },
  { to: '/models', label: 'Model Analytics', icon: BrainCircuit },
  { to: '/dataset', label: 'Dataset', icon: Database },
  { to: '/about', label: 'About', icon: Info },
]

export default function Layout() {
  const [open, setOpen] = useState(false)
  const { theme, toggle } = useTheme()
  const loc = useLocation()
  return (
    <div className="min-h-screen bg-base text-tx flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-72 bg-surface border-r border-borderc transform transition-transform duration-300 ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-full flex flex-col p-5">
          <NavLink to="/" className="flex items-center gap-3 px-2 py-3 mb-8 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-crimson to-deepviolet flex items-center justify-center shadow-glow">
              <HeartPulse className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-display font-bold text-lg tracking-wide text-tx">HEARTORA</div>
              <div className="text-[10px] tracking-[0.2em] uppercase text-txm">Intelligence That Understands Life</div>
            </div>
          </NavLink>
          <nav className="flex-1 space-y-1">
            {nav.map(item => {
              const Icon = item.icon
              return (
                <NavLink key={item.to} to={item.to} onClick={() => setOpen(false)}
                  className={({isActive}) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${isActive ? 'bg-crimson/15 text-coral border border-crimson/25' : 'text-tx2 hover:bg-surface2 hover:text-tx'}`}>
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              )
            })}
          </nav>
          <div className="mt-6 space-y-3">
            <button onClick={toggle} className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-surface2 border border-borderc text-tx2 hover:text-tx transition">
              <span className="flex items-center gap-3">{theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}<span className="text-sm font-medium">{theme === 'dark' ? 'Dark mode' : 'Light mode'}</span></span>
              <span className={`w-10 h-5 rounded-full p-0.5 transition ${theme==='dark'?'bg-crimson':'bg-violet/40'}`}><span className={`block w-4 h-4 rounded-full bg-white transition-transform ${theme==='dark'?'translate-x-5':'translate-x-0'}`} /></span>
            </button>
            <div className="px-4 py-4 rounded-xl bg-gradient-to-br from-burgundy/80 to-surface2 border border-borderc">
              <div className="text-xs text-txm uppercase tracking-wider mb-1">Workspace</div>
              <div className="text-sm font-semibold text-tx">Clinical Analytics Console</div>
              <div className="text-xs text-tx2 mt-1">Research prototype</div>
            </div>
          </div>
        </div>
      </aside>
      {open && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setOpen(false)} />}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-20 bg-base/80 backdrop-blur-xl border-b border-borderc px-4 sm:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button className="lg:hidden p-2 rounded-lg bg-surface2 border border-borderc" onClick={() => setOpen(!open)}>{open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}</button>
            <div>
              <div className="text-xs text-txm uppercase tracking-[0.2em]">HEARTORA Platform</div>
              <div className="font-display font-semibold text-tx">{nav.find(n => n.to === loc.pathname)?.label || 'Overview'}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/" className="hidden sm:inline-flex text-sm text-tx2 hover:text-coral transition">Home</a>
            <div className="px-3 py-1.5 rounded-full bg-crimson/10 border border-crimson/20 text-coral text-xs font-semibold">Live Prototype</div>
          </div>
        </header>
        <AnimatePresence mode="wait">
          <motion.main key={loc.pathname} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-6}} transition={{duration:0.28}} className="p-4 sm:p-8">
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  )
}
