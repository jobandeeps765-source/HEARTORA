export default function SectionHeader({ kicker, title, desc }: { kicker?:string; title:string; desc?:string }) {
  return (
    <div className="mb-8">
      {kicker && <div className="section-kicker mb-3">{kicker}</div>}
      <h2 className="font-display text-3xl sm:text-4xl font-bold text-tx tracking-tight">{title}</h2>
      {desc && <p className="text-tx2 mt-3 max-w-3xl leading-relaxed">{desc}</p>}
    </div>
  )
}
