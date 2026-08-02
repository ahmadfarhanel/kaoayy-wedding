import { motion } from 'framer-motion'

// Geser halus saat elemen masuk viewport — tanpa fade/hilang (elemen selalu terlihat).
// direction: 'up' | 'down' | 'left' | 'right'; delay: seconds.
export default function Reveal({ direction = 'up', delay = 0, children, className }) {
  const offset = direction === 'up' ? 46
    : direction === 'down' ? -46
    : direction === 'left' ? 52
    : -52
  return (
    <motion.div
      className={className}
      initial={{ y: direction === 'left' || direction === 'right' ? 0 : offset, x: direction === 'left' ? offset : direction === 'right' ? -offset : 0 }}
      whileInView={{ y: 0, x: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 1, delay, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
