import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'

export default function StatCard({ title, value, subtitle, icon: Icon, accent = '#D92345' }: { title:string; value:string|number; subtitle?:string; icon:LucideIcon; accent?:string }) {
  return (
    <motion.div initial={{opacity:0, y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true}} transition={{duration:0.4}}
      className="card-surface rounded-2xl p-5 relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-28 h-28 rounded-full blur-2xl opacity-20 group-hover:opacity-35 transition" style={{background: accent}} />
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-tx2 mb-2">{title}</p>
          <p className="text-3xl font-display font-bold text-tx">{value}</p>
          {subtitle && <p className="text-xs text-txm mt-2">{subtitle}</p>}
        </div>
        <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{background: `${accent}20`, color: accent}}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </motion.div>
  )
}
