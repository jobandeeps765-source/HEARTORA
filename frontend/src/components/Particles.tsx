import { useMemo } from 'react'

export default function Particles({ count = 28 }: { count?: number }) {
  const dots = useMemo(() => Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    size: 2 + Math.random() * 4,
    dur: 6 + Math.random() * 10,
    delay: Math.random() * 6,
    opacity: 0.15 + Math.random() * 0.35,
    color: i % 3 === 0 ? '#873DAD' : i % 3 === 1 ? '#D92345' : '#FF526F'
  })), [count])
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
      {dots.map(d => (
        <span key={d.id} style={{
          position:'absolute', left:`${d.left}%`, top:`${d.top}%`, width:d.size, height:d.size,
          borderRadius:9999, background:d.color, opacity:d.opacity,
          boxShadow:`0 0 ${d.size*4}px ${d.color}`,
          animation:`floaty ${d.dur}s ease-in-out ${d.delay}s infinite`
        }} />
      ))}
    </div>
  )
}
