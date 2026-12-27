import { useMemo } from 'react'

export default function Petals({ count = 16 }) {
  const reducedMotion = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const isCompact = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 640px)').matches
  const petalCount = isCompact ? Math.min(count, 8) : Math.min(count, 12)
  const petals = useMemo(() =>
    Array.from({ length: petalCount }).map((_, i) => ({
      id: i,
      left: Math.random() * 100,
      size: 6 + Math.random() * 16,
      dur: 9 + Math.random() * 10,
      delay: Math.random() * 10,
      gold: Math.random() > 0.75,
      blur: Math.random() > 0.7,
      round: Math.random() > 0.4, // true=petal, false=dot
    })),
  [petalCount])

  if (reducedMotion) return null

  return (
    <div className="fixed inset-0 pointer-events-none z-[5] overflow-hidden">
      {petals.map((p) => (
        <span
          key={p.id}
          className={p.blur ? 'petal-gold' : ''}
          style={{
            position: 'absolute',
            left: p.left + '%',
            top: -40,
            width: p.size,
            height: p.size,
            borderRadius: p.round ? '100% 0 100% 0' : '50%',
            background: p.gold
              ? 'var(--gold)'
              : p.blur
              ? 'radial-gradient(circle, var(--accent), transparent)'
              : 'var(--accent-soft)',
            opacity: p.blur ? 0.7 : 0.45,
            filter: p.blur ? 'blur(2px)' : 'none',
            animation: `fall ${p.dur}s linear infinite`,
            animationDelay: p.delay + 's',
            willChange: 'transform',
          }}
        />
      ))}
      <span className="ambient-butterfly butterfly-flight-one" aria-hidden="true"><i /></span>
      <span className="ambient-butterfly butterfly-flight-two" aria-hidden="true"><i /></span>
      <span className="ambient-butterfly butterfly-flight-three" aria-hidden="true"><i /></span>
      <style>{`@keyframes fall{to{transform:translateY(112vh) rotate(760deg)}}`}</style>
    </div>
  )
}
