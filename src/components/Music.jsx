import { useEffect, useRef, useState } from 'react'
import { WEDDING } from '../lib/config.js'

export default function Music() {
  const [playing, setPlaying] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (WEDDING.musicUrl) {
      ref.current = new Audio(WEDDING.musicUrl)
      ref.current.loop = true
      ref.current.volume = 0.6
      // Autoplay saat cover terbuka (komponen ini baru di-mount setelah open).
      ref.current.play().then(() => setPlaying(true)).catch(() => {})
    }
    return () => { if (ref.current) ref.current.pause() }
  }, [])

  if (!WEDDING.musicUrl) return null

  const toggle = () => {
    if (ref.current.paused) { ref.current.play(); setPlaying(true) }
    else { ref.current.pause(); setPlaying(false) }
  }

  return (
    <button
      onClick={toggle}
      aria-label="Musik"
      className={`fixed bottom-6 right-6 z-40 w-13 h-13 rounded-full bg-[var(--accent)] text-white text-xl shadow-lg transition-opacity ${playing ? '' : 'opacity-70'}`}
      style={{ width: 52, height: 52 }}
    >
      {playing ? '♫' : '♪'}
    </button>
  )
}
