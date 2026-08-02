import { motion } from 'framer-motion'

// Fade + slide-in reveal saat elemen masuk viewport.
// direction: 'up' | 'down' | 'left' | 'right'; delay: seconds.
export default function Reveal({ direction = 'up', delay = 0, children, className }) {
  const offset = direction === 'up' ? 48
    : direction === 'down' ? -48
    : direction === 'left' ? 56
    : -56
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: direction === 'left' || direction === 'right' ? 0 : offset, x: direction === 'left' ? offset : direction === 'right' ? -offset : 0 }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  )
}
