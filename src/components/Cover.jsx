import { motion, AnimatePresence } from 'framer-motion'
import { WEDDING } from '../lib/config.js'

export default function Cover({ open, onOpen, guest }) {
  return (
    <AnimatePresence>
      {!open && (
        <motion.div
          key="cover"
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.9, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center text-center px-6"
          style={{
            background: 'radial-gradient(circle at 50% 20%, #fff 0%, var(--accent-soft) 30%, var(--accent) 75%, #5d2a40 100%)',
            color: '#fff',
          }}
        >
          {/* light bokeh dots */}
          {[10, 30, 55, 75, 88].map((l, i) => (
            <span key={i} className="absolute w-24 h-24 rounded-full blur-2xl opacity-30"
              style={{ background: 'var(--gold)', left: l + '%', top: `${(i * 20 + 8) % 90}%` }} />
          ))}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15, duration: 0.7 }}
            className="relative z-10"
          >
            <p className="tracking-[0.6em] opacity-90 text-xs md:text-sm">✦ ✦ ✦</p>
            <p className="mt-4 text-xs md:text-sm tracking-[0.4em] uppercase opacity-90">The Wedding Of</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.85, ease: 'easeOut' }}
            className="relative z-10 my-6 frame px-6 md:px-12 py-5"
          >
            <div className="text-4xl md:text-6xl font-semibold leading-tight" style={{ textShadow: '0 4px 35px rgba(0,0,0,.25)' }}>
              {WEDDING.groom}
            </div>
            <div className="my-2 text-2xl md:text-3xl text-gradient font-bold">&amp;</div>
            <div className="text-4xl md:text-6xl font-semibold leading-tight" style={{ textShadow: '0 4px 35px rgba(0,0,0,.25)' }}>
              {WEDDING.bride}
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85, duration: 0.8 }}
            className="relative z-10 italic opacity-95 text-base md:text-lg tracking-wide"
          >
            {guest
              ? `Kepada Yth. Bapak/Ibu/Saudara/i`
              : 'Mohon doa restu dari Bapak/Ibu/Saudara/i'}
          </motion.p>

          {guest && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0, duration: 0.6 }}
              className="relative z-10 mt-1 text-xl md:text-2xl font-semibold text-gradient"
            >
              {guest}
            </motion.div>
          )}

          <motion.button
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onOpen}
            className="relative z-10 mt-10 px-10 py-3.5 border-[1.5px] border-white/80 bg-white/10 backdrop-blur text-white rounded-full tracking-[0.3em] uppercase text-xs md:text-sm transition-all duration-300 hover:bg-white hover:text-[var(--accent)] hover:shadow-[0_0_30px_rgba(255,255,255,.4)]"
          >
            Buka Undangan
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
