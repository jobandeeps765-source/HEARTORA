import { useEffect, useState } from 'react'
import { getDataset, getAnalytics } from '../services/api'
import SectionHeader from '../components/SectionHeader'
import { Search, Filter, Database } from 'lucide-react'

export default function Dataset() {
  const [rows, setRows] = useState<any[]>([])
  const [cols, setCols] = useState<string[]>([])
  const [total, setTotal] = useState(0)
  const [offset, setOffset] = useState(0)
  const [gender, setGender] = useState('')
  const [outcome, setOutcome] = useState('')
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<any>(null)
  const [search, setSearch] = useState('')
  const limit = 20

  const load = async () => {
    setLoading(true)
    try {
      const d = await getDataset({ limit, offset, gender: gender || undefined, outcome: outcome || undefined })
      setRows(d.rows || []); setCols(d.columns || []); setTotal(d.total || 0)
    } finally { setLoading(false) }
  }
  useEffect(() => { getAnalytics().then(a=>setProfile(a.profile)).catch(()=>{}) }, [])
  useEffect(() => { load() }, [offset, gender, outcome])

  const filtered = rows.filter(r => !search || Object.values(r).some(v => String(v).toLowerCase().includes(search.toLowerCase())))
  const shownCols = cols.slice(0, 10) // keep table readable

  return (
    <div className="space-y-8">
      <SectionHeader kicker="Data Explorer" title="Heart Failure Readmission Dataset" desc="Browse the actual 12,000-record dataset used to train HEARTORA models. Sensitive identifiers are limited to anonymized patient IDs." />

      <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-5">
        {[
          ['Total Records', profile?.rows?.toLocaleString() || '12,000'],
          ['Columns', profile?.cols || 36],
          ['Missing Values', '0'],
          ['Duplicate Rows', '0'],
        ].map(([l,v]) => (
          <div key={l as string} className="card-surface rounded-2xl p-5">
            <div className="text-sm text-tx2 mb-2">{l}</div>
            <div className="font-display text-3xl font-bold text-tx">{v}</div>
          </div>
        ))}
      </div>

      <div className="card-surface rounded-2xl p-6">
        <div className="flex flex-col lg:flex-row gap-4 lg:items-end justify-between mb-6">
          <div>
            <h3 className="font-display font-semibold text-xl text-tx flex items-center gap-2"><Database className="w-5 h-5 text-coral" /> Dataset Preview</h3>
            <p className="text-sm text-tx2 mt-1">Showing {Math.min(offset+1, total)}?{Math.min(offset+limit, total)} of {total.toLocaleString()} records (first 10 columns displayed).</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-txm absolute left-3 top-1/2 -translate-y-1/2" />
              <input className="input-field !pl-9 !py-2.5 w-56" placeholder="Search rows..." value={search} onChange={e=>setSearch(e.target.value)} />
            </div>
            <select className="input-field !py-2.5 w-40" value={gender} onChange={e=>{setOffset(0); setGender(e.target.value)}}>
              <option value="">All genders</option><option value="Male">Male</option><option value="Female">Female</option>
            </select>
            <select className="input-field !py-2.5 w-44" value={outcome} onChange={e=>{setOffset(0); setOutcome(e.target.value)}}>
              <option value="">All outcomes</option><option value="1">Readmitted (1)</option><option value="0">Not Readmitted (0)</option>
            </select>
          </div>
        </div>

        <div className="overflow-auto rounded-xl border border-borderc">
          <table className="w-full text-sm min-w-[900px]">
            <thead className="bg-surface2">
              <tr>{shownCols.map(c => <th key={c} className="text-left px-4 py-3 font-semibold text-tx2 whitespace-nowrap">{c}</th>)}</tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={shownCols.length} className="px-4 py-10 text-center text-txm">Loading dataset...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={shownCols.length} className="px-4 py-10 text-center text-txm">No rows match the current filters.</td></tr>
              ) : filtered.map((r, i) => (
                <tr key={i} className="border-t border-borderc hover:bg-surface2/60">
                  {shownCols.map(c => (
                    <td key={c} className="px-4 py-3 text-tx2 whitespace-nowrap">
                      {c === 'Readmitted_30_Days'
                        ? <span className={`px-2 py-1 rounded-full text-xs font-semibold ${r[c]==1?'bg-crimson/15 text-coral':'bg-green-500/10 text-green-400'}`}>{r[c]==1?'Yes':'No'}</span>
                        : String(r[c] ?? '')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between mt-4 gap-4">
          <div className="text-xs text-txm">Page {Math.floor(offset/limit)+1} of {Math.max(1, Math.ceil(total/limit))}</div>
          <div className="flex gap-2">
            <button className="btn-outline !px-4 !py-2 text-sm" disabled={offset===0} onClick={()=>setOffset(Math.max(0, offset-limit))}>Previous</button>
            <button className="btn-outline !px-4 !py-2 text-sm" disabled={offset+limit>=total} onClick={()=>setOffset(offset+limit)}>Next</button>
          </div>
        </div>
      </div>

      <div className="card-surface rounded-2xl p-6">
        <h3 className="font-display font-semibold text-xl text-tx mb-4">Column Overview</h3>
        <div className="overflow-auto rounded-xl border border-borderc">
          <table className="w-full text-sm">
            <thead className="bg-surface2"><tr><th className="text-left px-4 py-3 text-tx2">Column</th><th className="text-left px-4 py-3 text-tx2">Type</th><th className="text-left px-4 py-3 text-tx2">Missing</th><th className="text-left px-4 py-3 text-tx2">Unique</th></tr></thead>
            <tbody>
              {(profile?.columns || []).map((c:any) => (
                <tr key={c.name} className="border-t border-borderc">
                  <td className="px-4 py-2.5 text-tx font-medium">{c.name}{c.name==='Readmitted_30_Days' && <span className="ml-2 text-[10px] text-coral uppercase">target</span>}{c.name==='Patient_ID' && <span className="ml-2 text-[10px] text-txm uppercase">excluded</span>}</td>
                  <td className="px-4 py-2.5 text-tx2">{c.dtype}</td>
                  <td className="px-4 py-2.5 text-tx2">{c.missing}</td>
                  <td className="px-4 py-2.5 text-tx2">{c.nunique}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
