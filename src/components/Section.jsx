import { motion } from 'framer-motion'

export default function Section({ children, className = '', delay = 0 }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.8, delay }}
      className={`min-h-screen flex flex-col items-center justify-center text-center px-6 py-24 relative ${className}`}
    >
      {children}
    </motion.section>
  )
}

export function Label({ children }) {
  return (
    <p className="text-[11px] tracking-[0.4em] uppercase text-[var(--accent)] mb-4 font-sans font-medium">{children}</p>
  )
}

export function Title({ children }) {
  return <h2 className="font-serif text-3xl md:text-5xl mb-2 text-gradient">{children}</h2>
}

export function Divider() {
  return (
    <div className="my-5 ornament">
      <span className="text-[var(--gold)] text-sm">✦</span>
    </div>
  )
}
