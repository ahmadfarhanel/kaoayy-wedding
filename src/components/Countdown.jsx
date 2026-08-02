import { useEffect, useState } from 'react'
import { WEDDING } from '../lib/config.js'

function diff(target) {
  const d = Math.max(0, target - Date.now())
  return {
    days: Math.floor(d / 86400000),
    hours: Math.floor(d / 3600000) % 24,
    mins: Math.floor(d / 60000) % 60,
    secs: Math.floor(d / 1000) % 60,
  }
}

export default function Countdown() {
  const [t, setT] = useState(() => diff(new Date(WEDDING.date).getTime()))
  useEffect(() => {
    const id = setInterval(() => setT(diff(new Date(WEDDING.date).getTime())), 1000)
    return () => clearInterval(id)
  }, [])

  const cells = [
    [t.days, 'Hari'], [t.hours, 'Jam'], [t.mins, 'Menit'], [t.secs, 'Detik'],
  ]

  return (
    <div className="flex gap-4 md:gap-6 justify-center flex-wrap">
      {cells.map(([v, label]) => (
        <div key={label} className="min-w-[86px] glow-card rounded-2xl px-4 py-5 bg-white text-center">
          <div className="text-4xl md:text-5xl font-semibold text-gradient leading-none">{String(v).padStart(2, '0')}</div>
          <div className="mt-2 text-[11px] tracking-[0.25em] uppercase text-[var(--gold)] font-sans">{label}</div>
        </div>
      ))}
    </div>
  )
}
