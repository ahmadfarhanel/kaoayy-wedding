import { useEffect, useRef, useState } from 'react'

export default function Reveal({ direction = 'up', delay = 0, children, className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return undefined
    let done = false
    let observer
    const cleanup = () => {
      if (observer) observer.disconnect()
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
    const show = () => {
      if (done) return
      done = true
      setVisible(true)
      cleanup()
    }
    const check = () => {
      const rect = element.getBoundingClientRect()
      if (rect.top < window.innerHeight + 140 && rect.bottom > -140) show()
    }
    observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) show()
    }, { rootMargin: '200px 0px', threshold: 0 })
    observer.observe(element)
    const raf = window.requestAnimationFrame(check)
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.cancelAnimationFrame(raf)
      cleanup()
    }
  }, [])

  return <div ref={ref} className={`reveal-css reveal-${direction} ${visible ? 'is-visible' : ''} ${className}`} style={{ '--reveal-delay': `${delay}s` }}>{children}</div>
}
