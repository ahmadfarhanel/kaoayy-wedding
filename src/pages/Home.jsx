import { forwardRef, useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import Petals from '../components/Petals.jsx'
import Music from '../components/Music.jsx'
import Countdown from '../components/Countdown.jsx'
import RsvpForm from '../components/RsvpForm.jsx'
import Reveal from '../components/Reveal.jsx'
import { WEDDING } from '../lib/config.js'
import useGuest from '../lib/useGuest.js'
import { supabase } from '../supabaseClient.js'

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function Home() {
  const [open, setOpen] = useState(false)
  const [letterDone, setLetterDone] = useState(false)
  const { guest, token, loading } = useGuest()

  if (loading) return null

  return (
    <div className="min-h-screen bg-transparent text-[var(--ink)] relative">
      {open && <Music />}
      {open && <Petals />}
      {!open && <Cover onOpen={() => setOpen(true)} guest={guest} />}
      {open && letterDone && <Body token={token} guest={guest} />}
      {open && !letterDone && (
        <LetterIntro key="letter" onDone={() => setLetterDone(true)} />
      )}
    </div>
  )
}

/* ================= AMPLOP PEMBUKA ================= */
// Amplop muncul, flap terbuka (rotateX 3D), lalu surat naik, semua fade.
function LetterIntro({ onDone }) {
  const [phase, setPhase] = useState('closed') // closed -> open -> done
  useEffect(() => {
    const t1 = setTimeout(() => setPhase('open'), 900) // flap mulai buka
    const t2 = setTimeout(() => setPhase('done'), 2200) // fade keluar
    const t3 = setTimeout(onDone, 3000)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const overlayGone = phase === 'done'
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: 'radial-gradient(circle at 50% 30%, #fff, var(--accent-soft) 80%)' }}
        initial={{ opacity: 1 }}
        animate={{ opacity: overlayGone ? 0 : 1, transition: { duration: .7 } }}
      >
        {/* Amplop */}
        <motion.div
          className="relative w-[min(92vw,440px)] h-72 overflow-hidden rounded-lg"
          initial={{ y: 80, opacity: 0, scale: .9 }}
          animate={{ y: 0, opacity: 1, scale: 1, transition: { duration: .55 } }}
        >
          {/* tubuh amplop + dekorasi (hilang saat terbuka, sisa surat) */}
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 1 }}
            animate={{ opacity: phase === 'open' ? 0 : 1 }}
            transition={{ duration: .45 }}
          >
          {/* tubuh amplop */}
          <div className="absolute inset-0 bg-[coral] rounded-lg shadow-2xl"
            style={{ background: 'linear-gradient(180deg, var(--accent), color-mix(in srgb, var(--accent) 70%, #fff))' }} />
          {/* segitiga samping bawah (bukaan) */}
          <div className="absolute bottom-0 left-0 right-0 h-1/2"
            style={{ background: 'radial-gradient(circle at 50% 0%, rgba(0,0,0,.18), transparent 70%)' }} />
          </motion.div>
          {/* surat (kertas elegan) — tersembunyi dulu, naik keluar saat flap buka */}
          <motion.div
            className="absolute left-4 right-4 top-4 rounded-md shadow-xl overflow-hidden"
            style={{ height: '76%', background: 'linear-gradient(180deg, #fffdf9, #fdf4e8)' }}
            initial={{ y: 260, opacity: 0, scale: .95 }}
            animate={phase === 'open' ? { y: 0, opacity: 1, scale: 1.05 } : { y: 260, opacity: 0, scale: .95 }}
            transition={{ duration: .6, ease: 'easeOut' }}
          >
            {/* border ganda gold */}
            <div className="absolute inset-2 rounded" style={{ border: '1px solid color-mix(in srgb, var(--gold) 55%, transparent)' }} />
            <div className="absolute inset-3.5 rounded" style={{ border: '1px solid color-mix(in srgb, var(--gold) 30%, transparent)' }} />
            {/* isi doa */}
            <div className="relative px-6 pt-16 pb-8 text-center" style={{ color: 'var(--ink)' }}>
              <div className="mx-auto flex items-center gap-3 text-[var(--gold)] text-sm">
                <span className="h-px w-8 bg-current opacity-60" />❧<span className="h-px w-8 bg-current opacity-60" />
              </div>
              <p className="font-serif text-lg mt-4 italic" style={{ color: 'var(--gold)' }}>Doa Restu &amp; Kehadiran</p>
              <div className="mt-4 flex justify-center gap-2 text-[var(--gold)] text-xs">
                <span>✦</span>
                <div className="h-1 w-16 self-center rounded-full opacity-50" style={{ background: 'var(--gold)' }} />
                <span>✦</span>
              </div>
            </div>
          </motion.div>
          {/* flap atas (buka rotateX, lalu hilang bersama amplop) */}
          <motion.div
            className="absolute top-0 left-0 right-0 h-1/2 origin-top [transform-style:preserve-3d]"
            style={{ background: 'linear-gradient(180deg, var(--accent), color-mix(in srgb, var(--accent) 80%, #fff))', borderBottomLeftRadius: '100% 50%', borderBottomRightRadius: '100% 50%', boxShadow: '0 2px 6px rgba(0,0,0,.18)' }}
            initial={{ rotateX: 0 }}
            animate={phase === 'open' ? { rotateX: -165, opacity: 0 } : { rotateX: 0, opacity: 1 }}
            transition={{ duration: .7 }}
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

/* ================= COVER ================= */
function Cover({ onOpen, guest }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 relative overflow-hidden"
      style={{ background: 'radial-gradient(circle at 50% 28%, #fff 0%, var(--accent-soft) 34%, color-mix(in srgb, var(--accent-soft) 40%, #fff) 72%, #fcecf1 100%)' }}>
      <img src={WEDDING.heroPhoto} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-multiply" />
      <div className="absolute inset-0 opacity-30" style={{ background: 'radial-gradient(circle, #fff 1px, transparent 1.6px)', backgroundSize: '28px 28px' }} />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(circle at 50% 30%, rgba(255,255,255,.30), rgba(255,255,255,.75))' }} />
      <div className="relative z-10 text-white" style={{ textShadow: '0 2px 14px rgba(74,20,40,.45)' }}>
        <p className="tracking-[0.4em] uppercase text-sm opacity-90">Undangan Pernikahan</p>
        <h1 className="font-serif text-5xl md:text-6xl mt-4 leading-tight">
          {WEDDING.groom}
          <span className="block text-2xl md:text-3xl my-2 italic opacity-80">&</span>
          {WEDDING.bride}
        </h1>
        <p className="mt-4 tracking-[0.3em] uppercase text-sm">{fmtDate(WEDDING.date)}</p>
        <p className="mt-10 text-sm opacity-90">
          Kepada Yth. Bapak/Ibu/Saudara/i<br /><span className="text-lg font-semibold">{guest}</span>
        </p>
        <button onClick={onOpen}
          className="mt-8 px-10 py-3.5 rounded-full bg-white text-[var(--accent)] font-semibold tracking-widest uppercase text-sm hover:scale-105 transition-transform shadow-xl">
          Buka Undangan
        </button>
      </div>
    </div>
  )
}

/* ================= BODY ================= */
function Body({ token, guest }) {
  return (
    <>
      <Hero />

      <SectionPk>
        <p className="italic leading-relaxed text-center text-lg max-w-xl mx-auto">
          Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami.
        </p>
      </SectionPk>

      <div className="flex items-center justify-center gap-4 my-2 text-[var(--gold)]">
        <span className="h-px w-16 bg-current opacity-50" />
        <span className="text-xl">✦</span>
        <span className="h-px w-16 bg-current opacity-50" />
      </div>

      <SectionPk id="couple">
        <Title>Mempelai</Title>
        <div className="flex flex-wrap gap-10 justify-center items-center mt-6 max-w-4xl">
          <Person name={WEDDING.groom} role="Mempelai Pria" parents={WEDDING.groomParents} icon="🤵" />
          <div className="text-5xl italic text-[var(--accent)] font-serif">&</div>
          <Person name={WEDDING.bride} role="Mempelai Wanita" parents={WEDDING.brideParents} icon="👰" photo={WEDDING.heroPhoto} />
        </div>
      </SectionPk>

      <div className="flex items-center justify-center gap-4 my-2 text-[var(--gold)]">
        <span className="h-px w-16 bg-current opacity-50" />
        <span className="text-xl">✦</span>
        <span className="h-px w-16 bg-current opacity-50" />
      </div>

      <SectionPk id="event">
        <Title>Acara</Title>
        <div className="grid gap-6 md:grid-cols-2 w-full max-w-3xl mx-auto mt-6">
          {WEDDING.events.map((ev, i) => (
            <Reveal key={ev.label} delay={i * 0.12} className="w-full">
              <EventCard ev={ev} guest={guest} />
            </Reveal>
          ))}
        </div>
      </SectionPk>

      <section id="rsvp" className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 py-24"
        style={{ background: 'radial-gradient(circle at 50%, var(--accent-soft), var(--bg))' }}>
        <Reveal>
          <Title>Konfirmasi Kehadiran</Title>
          {guest && <p className="mb-2 text-lg font-semibold" style={{ color: 'var(--accent)' }}>Yth. {guest}</p>}
          <p className="max-w-md italic leading-relaxed mb-8">
            Mohon konfirmasi kehadiran Anda sebelum <b>{fmtDate(WEDDING.rsvpDeadline)}</b>.
          </p>
          <RsvpForm token={token} />
        </Reveal>
      </section>

      <GallerySection />
      <div className="flex items-center justify-center gap-4 my-2 text-[var(--gold)]">
        <span className="h-px w-16 bg-current opacity-50" />
        <span className="text-xl">✦</span>
        <span className="h-px w-16 bg-current opacity-50" />
      </div>
      <WishSection guest={guest} />
      <div className="flex items-center justify-center gap-4 my-2 text-[var(--gold)]">
        <span className="h-px w-16 bg-current opacity-50" />
        <span className="text-xl">✦</span>
        <span className="h-px w-16 bg-current opacity-50" />
      </div>
      <ProtocolSection />
      <ClosingSection />
      <NavDock />
    </>
  )
}

/* ================= SUBSECTIONS ================= */
const SectionPk = forwardRef(function SectionPk({ id, children }, ref) {
  return (
    <section ref={ref} id={id} className="flex flex-col items-center justify-center text-center px-6 py-20 max-w-5xl mx-auto">
      <Reveal className="w-full flex flex-col items-center">{children}</Reveal>
    </section>
  )
})

function Title({ children }) {
  return (
    <h2 className="font-serif text-3xl md:text-4xl font-semibold text-gradient">{children}</h2>
  )
}

function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, -60])
  return (
    <SectionPk id="top" ref={ref}>
      <motion.div style={{ y, border: '4px solid var(--accent-soft)' }} className="w-40 h-40 md:w-44 md:h-44 rounded-full overflow-hidden shadow-2xl mb-8 will-change-transform">
        <img src={WEDDING.heroPhoto} alt="Pasangan" className="w-full h-full object-cover" />
      </motion.div>
      <p className="text-sm tracking-[0.35em] uppercase text-[var(--gold)]">Assalamu&apos;alaikum Wr. Wb</p>
      <p className="italic leading-relaxed text-center text-lg mt-4 max-w-xl">
        Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami.
      </p>
      <div className="w-14 h-px bg-[var(--gold)] my-8" />
      <h1 className="font-serif text-4xl md:text-6xl font-semibold text-gradient">{WEDDING.groom}</h1>
      <div className="my-3 text-[var(--gold)] text-2xl italic">&</div>
      <h1 className="font-serif text-4xl md:text-6xl font-semibold text-gradient">{WEDDING.bride}</h1>
      <p className="mt-6 text-[var(--gold)] tracking-wider">{fmtDate(WEDDING.date)}</p>
      <Countdown />
    </SectionPk>
  )
}

function Person({ name, role, parents, icon, photo }) {
  return (
    <div className="max-w-xs text-center">
      <div className="w-36 h-36 rounded-full mx-auto overflow-hidden flex items-center justify-center text-5xl"
        style={photo ? {} : { background: 'linear-gradient(145deg, var(--accent-soft), var(--accent))', boxShadow: '0 10px 30px rgba(0,0,0,.15)' }}>
        {photo ? <img src={photo} alt={name} className="w-full h-full object-cover" /> : icon}
      </div>
      <h3 className="font-serif text-2xl mt-5">{name}</h3>
      <p className="text-xs tracking-[0.3em] uppercase mt-2 mb-3" style={{ color: 'var(--gold)' }}>{role}</p>
      <p className="italic text-sm leading-relaxed opacity-80">{parents}</p>
    </div>
  )
}

function EventCard({ ev, guest }) {
  const href = ev.link === 'rsvp' ? (guest ? '#rsvp' : null) : ev.link === 'maps' ? WEDDING.mapsUrl : null
  return (
    <div className="bg-white glow-card rounded-2xl px-6 py-7">
      <p className="text-xs tracking-[0.35em] uppercase font-semibold" style={{ color: 'var(--gold)' }}>{ev.label}</p>
      <div className="w-10 h-px bg-current opacity-40 my-3" style={{ color: 'var(--gold)' }} />
      <p className="text-sm">{fmtDate(WEDDING.date)}</p>
      <p className="text-sm opacity-70 my-1">{ev.time}</p>
      <p className="mt-3 font-medium" style={{ color: 'var(--accent)' }}>{ev.place}</p>
      {href && (
        <a href={href} {...(ev.link === 'maps' ? { target: '_blank', rel: 'noreferrer' } : {})}
          className="mt-4 inline-block px-6 py-2 rounded-full text-sm font-semibold border-2"
          style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          {ev.linkText}
        </a>
      )}
    </div>
  )
}

/* ================= GALERI ================= */
const PLACEHOLDER_PHOTOS = [
  { label: 'P1', tone: '#E0557A' },
  { label: 'P2', tone: '#C9962E' },
  { label: 'P3', tone: '#B78B4A' },
  { label: 'P4', tone: '#E87BA0' },
]

function GallerySection() {
  const photos = WEDDING.gallery.length ? WEDDING.gallery : PLACEHOLDER_PHOTOS
  const [openIdx, setOpenIdx] = useState(null)
  return (
    <SectionPk>
      <Title>Galeri</Title>
      <p className="italic text-sm opacity-60 mt-2 mb-8">Momen bahagia perjalanan kami</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 w-full max-w-3xl">
        {photos.map((p, i) => (
          <Reveal key={i} delay={i * 0.1} className="w-full">
            <button onClick={() => setOpenIdx(i)}
              className="aspect-square rounded-2xl flex items-center justify-center text-white font-serif text-2xl overflow-hidden bg-[var(--accent-soft)] w-full">
              {typeof p === 'string'
                ? <img src={p} alt={`Galeri ${i + 1}`} className="w-full h-full object-cover" />
                : `❤ ${p.label}`}
            </button>
          </Reveal>
        ))}
      </div>
      {openIdx !== null && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6" onClick={() => setOpenIdx(null)}>
          <img src={photos[openIdx]} alt="Galeri besar" className="max-h-[85vh] max-w-full rounded-xl" />
        </div>
      )}
    </SectionPk>
  )
}

/* ================= UCAPAN & DOA ================= */
function WishSection({ guest }) {
  const [nama, setNama] = useState(guest || '')
  const [pesan, setPesan] = useState('')
  const [wishes, setWishes] = useState([])
  const [sending, setSending] = useState(false)

  // Load ucapan tersimpan dari DB.
  useEffect(() => {
    if (!supabase) return
    supabase.from('ucapan').select('*').order('created_at', { ascending: false }).limit(50)
      .then(({ data, error }) => { if (!error && data) setWishes(data) })
  }, [])

  const send = async (e) => {
    e.preventDefault()
    if (!nama.trim() || !pesan.trim()) return
    const row = { nama: nama.trim(), pesan: pesan.trim() }
    if (supabase) {
      setSending(true)
      const { error } = await supabase.from('ucapan').insert(row)
      setSending(false)
      if (error) return
    }
    setWishes((w) => [{ ...row }, ...w])
    setPesan('')
  }

  return (
    <SectionPk>
      <Title>Ucapan & Doa</Title>
      <p className="italic text-sm opacity-60 mt-2 mb-6">Kirimkan doa & ucapan untuk kedua mempelai</p>
      <form onSubmit={send} className="w-full max-w-md bg-white glow-card rounded-2xl p-6 flex flex-col gap-3">
        <input value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Nama Anda" required
          className="w-full px-4 py-3 border rounded-full text-sm" style={{ borderColor: 'var(--accent-soft)' }} />
        <textarea value={pesan} onChange={(e) => setPesan(e.target.value)} placeholder="Tulis ucapan & doa" required rows={3}
          className="w-full px-4 py-3 border rounded-2xl text-sm resize-none" style={{ borderColor: 'var(--accent-soft)' }} />
        <button disabled={sending} className="py-3 rounded-full text-white font-semibold text-sm tracking-wider disabled:opacity-60" style={{ background: 'var(--accent)' }}>
          {sending ? 'Mengirim…' : 'Kirim Ucapan'}
        </button>
      </form>
      <div className="w-full max-w-md flex flex-col gap-3 mt-6">
        {wishes.map((w, i) => (
          <div key={i} className="bg-white glow-card rounded-2xl p-4 text-left">
            <p className="font-semibold text-sm">{w.nama}</p>
            <p className="text-sm opacity-70 mt-1">"{w.pesan}"</p>
          </div>
        ))}
      </div>
    </SectionPk>
  )
}

/* ================= PROTOKOL ================= */
const PROTOCOLS = [
  { icon: '😷', text: 'Datang dengan Badan Sehat' },
  { icon: '🧼', text: 'Menjaga Kebersihan Area' },
  { icon: '🤧', text: 'Terapkan Etika Batuk/Bersin' },
  { icon: '🤝', text: 'Saling Menghormati & Peduli' },
]

function ProtocolSection() {
  return (
    <SectionPk>
      <Title>Protokol Kesehatan</Title>
      <p className="italic text-sm opacity-60 mt-2 mb-6">Acara ini diselenggarakan dengan mematuhi protokol kesehatan.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
        {PROTOCOLS.map((p, i) => (
          <Reveal key={i} delay={i * 0.1} className="w-full">
            <div className="bg-white glow-card rounded-2xl p-5 flex flex-col items-center gap-2 text-center">
              <span className="text-3xl">{p.icon}</span>
              <span className="text-xs font-medium">{p.text}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </SectionPk>
  )
}

/* ================= PENUTUP ================= */
function ClosingSection() {
  return (
    <footer className="py-16 text-center text-white px-6"
      style={{ background: 'radial-gradient(circle at 50%, var(--accent), #5d2a40)' }}>
      <p className="italic max-w-md mx-auto leading-relaxed">
        Atas kehadiran saudara/i & doa restunya, kami ucapkan terima kasih.
      </p>
      <div className="w-14 h-px bg-white/50 mx-auto my-6" />
      <h3 className="font-serif text-3xl">{WEDDING.shortName}</h3>
      <p className="mt-3 text-xs uppercase tracking-[0.3em] opacity-80">E-Invitation</p>
      <p className="mt-6 text-xs opacity-70">Wassalamu&apos;alaikum Wr. Wb</p>
    </footer>
  )
}

/* ================= NAV DOCK ================= */
const NAV = [
  { id: 'top', icon: '🏠', label: 'Home' },
  { id: 'couple', icon: '💑', label: 'Mempelai' },
  { id: 'event', icon: '📅', label: 'Acara' },
  { id: 'rsvp', icon: '✉️', label: 'RSVP' },
]

function NavDock() {
  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex gap-1 bg-white/90 backdrop-blur rounded-full shadow-xl px-2 py-1.5">
      {NAV.map((n) => (
        <a key={n.id} href={`#${n.id}`} title={n.label}
          className="px-4 py-2 rounded-full text-sm hover:opacity-70 transition-opacity flex flex-col items-center leading-none"
          style={{ color: 'var(--accent)' }}>
          <span className="text-lg">{n.icon}</span>
        </a>
      ))}
    </nav>
  )
}
