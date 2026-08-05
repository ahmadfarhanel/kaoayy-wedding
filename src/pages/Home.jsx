import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { QRCodeSVG } from 'qrcode.react'
import Petals from '../components/Petals.jsx'
import Music from '../components/Music.jsx'
import Reveal from '../components/Reveal.jsx'
import { WEDDING } from '../lib/config.js'
import useGuest from '../lib/useGuest.js'
import { supabase } from '../supabaseClient.js'

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function Home() {
  const [open, setOpen] = useState(false)
  const { guest, token, loading } = useGuest()
  if (loading) return null
  const eventFinished = Date.now() > new Date(WEDDING.date).getTime() + (18 * 60 * 60 * 1000)
  const previewThanks = new URLSearchParams(window.location.search).get('after') === '1'
  if (eventFinished || previewThanks) return <ThankYou guest={guest} />
  return (
    <div className="min-h-screen bg-transparent text-[var(--ink)] relative">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.div key="splash" exit={{ opacity: 0, scale: 1.04 }} transition={{ duration: 0.7, ease: 'easeOut' }}>
            <Splash onOpen={() => setOpen(true)} guest={guest} />
          </motion.div>
        ) : (
          <motion.div key="inv" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7, ease: 'easeOut' }}>
            <Invitation guest={guest} token={token} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ================= SPLASH / COVER ================= */
function Splash({ onOpen, guest }) {
  const [opening, setOpening] = useState(false)
  const openEnvelope = () => {
    if (opening) return
    setOpening(true)
    window.setTimeout(onOpen, 2200)
  }
  return (
    <div className="cover-shell min-h-[100svh] flex flex-col items-center justify-center text-center px-6 relative overflow-hidden text-white">
      <img src={WEDDING.heroPhoto} alt="" className="cover-photo" />
      <div className="cover-overlay" /><div className="cover-grain" /><div className="cover-frame" />
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }} className="z-10 max-w-xl w-full">
        <p className="eyebrow text-[#ead8b5]">The Wedding Of</p>
        <h1 className="font-esthetic hero-name text-6xl sm:text-7xl md:text-8xl mt-4 text-gradient leading-[1.1]">
          {WEDDING.bride.split(' ')[0]} &amp; {WEDDING.groom.split(' ')[1]}
        </h1>
        <button onClick={openEnvelope} className={`envelope-wrap mt-8 ${opening ? 'is-open' : ''}`} aria-label="Buka amplop undangan">
          <span className="envelope-card">
            <span className="envelope-card-ornament">✦</span>
            <span className="envelope-card-label">The Wedding Of</span>
            <span className="envelope-card-names">Rahayu <i>&amp;</i> Farhan</span>
            <span className="envelope-card-line" />
            <span className="envelope-card-guest">Kepada Yth.<strong>{guest || 'Tamu Undangan'}</strong></span>
            <span className="envelope-card-date">{fmtDate(WEDDING.date)}</span>
          </span>
          <span className="envelope-back" />
          <span className="envelope-flap" />
          <span className="envelope-front" />
          <span className="envelope-seal">R <i>&amp;</i> F</span>
        </button>
        <button onClick={openEnvelope} disabled={opening} className="mt-8 text-[10px] uppercase tracking-[.28em] text-white/75 hover:text-white transition disabled:opacity-0">
          Sentuh seal untuk membuka
        </button>
      </motion.div>
    </div>
  )
}

/* ================= INVITATION LENGKAP ================= */
function Invitation({ guest, token }) {
  return (
    <>
      <Music />
      <Petals />
      <main className="invitation-main">
        {[
          <Hero key="h" guest={guest} />, <Opening key="o" />, <InvitationCard key="ic" guest={guest} />, <Couple key="c" />, <Ayah key="a" />,
          <Story key="s" />, <MemorySlideshow key="ms" />, <CountdownSection key="t" />, <Events key="e" />,
          <Gallery key="g" />, <MapsSection key="m" />, <Gift key="gf" />, <WishSection key="w" guest={guest} token={token} />, <Closing key="cl" />,
        ].map((el, i) => <Reveal key={i} delay={i * 0.05}>{el}</Reveal>)}
      </main>
      <Footer />
      <BottomNav />
    </>
  )
}

/* ================= HERO ================= */
function Hero({ guest }) {
  return (
    <section id="beranda" className="section-pad theme-ivory text-center">
      <div className="section-inner">
      <p className="section-kicker">Save the date</p>
      <h1 className="font-display text-5xl md:text-7xl mt-4 font-medium text-[var(--accent)]">A celebration of love</h1>
      <div className="portrait-frame w-48 h-48 md:w-56 md:h-56 mx-auto my-10">
        <img src={WEDDING.heroPhoto} alt="Rahayu dan Farhan" className="w-full h-full rounded-full object-cover shadow-2xl" />
      </div>
      <h2 className="font-esthetic text-5xl md:text-6xl text-[var(--accent)]">{WEDDING.shortName}</h2>
      <p className="mt-5 text-sm text-[var(--ink)]/60">Dengan bahagia mengundang</p>
      <p className="font-display text-2xl italic mt-1 text-[var(--accent)]">{guest || 'Tamu Undangan'}</p>
      <a href={WEDDING.saveDateUrl} target="_blank" rel="noreferrer"
        className="lux-button mt-7 border border-[var(--accent)] text-[var(--accent)] text-xs tracking-[.12em] uppercase">Simpan Tanggal</a>
      </div>
    </section>
  )
}

/* ================= OPENING ================= */
function Opening() {
  return (
    <section className="section-pad text-center bg-[var(--accent)] text-white">
      <div className="section-inner max-w-2xl">
      <div className="ornament text-[#d5b979]">✦</div>
      <p className="font-arabic text-4xl md:text-5xl mt-8 text-[#f3dfb5] leading-relaxed">{WEDDING.bismillah}</p>
      <h2 className="font-display text-3xl md:text-4xl mt-8 italic">{WEDDING.assalamualaikum}</h2>
      <p className="mt-5 text-sm leading-7 text-white/75">{WEDDING.opening}</p>
      </div>
    </section>
  )
}

/* ================= KARTU UNDANGAN ================= */
function InvitationCard({ guest }) {
  const date = new Date(WEDDING.date)
  const day = String(date.getDate()).padStart(2, '0')
  const month = date.toLocaleDateString('id-ID', { month: 'long' })
  const year = date.getFullYear()

  return (
    <section className="invitation-card-section section-pad" aria-label="Kartu undangan">
      <div className="section-inner">
        <div className="text-center mb-10">
          <p className="section-kicker">A special invitation</p>
          <h2 className="font-display text-4xl md:text-5xl mt-3 text-[var(--accent)]">Khusus untuk Anda</h2>
        </div>

        <motion.article
          className="paper-invitation mx-auto"
          initial={{ opacity: 0, y: 70, rotateX: 8 }}
          whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="card-corner card-corner-tl" aria-hidden="true" />
          <span className="card-corner card-corner-tr" aria-hidden="true" />
          <span className="card-corner card-corner-bl" aria-hidden="true" />
          <span className="card-corner card-corner-br" aria-hidden="true" />

          <div className="invitation-cameo">
            <img src={WEDDING.heroPhoto} alt="Rahayu dan Farhan" loading="lazy" decoding="async" />
            <span className="cameo-ring" aria-hidden="true" />
          </div>
          <div className="card-monogram" aria-hidden="true">
            <span>R</span><i>&amp;</i><span>F</span>
          </div>
          <p className="eyebrow mt-7 text-[var(--gold)]">Wedding Invitation</p>
          <p className="font-display text-lg italic mt-7 text-[var(--ink)]/65">Dengan memohon rahmat dan rida Allah SWT</p>
          <h3 className="font-esthetic text-5xl sm:text-6xl md:text-7xl mt-4 leading-tight text-[var(--accent)]">
            {WEDDING.bride.split(' ')[0]} <span className="text-[var(--gold)]">&amp;</span> {WEDDING.groom.split(' ')[1]}
          </h3>
          <div className="card-divider"><span>✦</span></div>
          <p className="max-w-lg mx-auto text-sm leading-7 text-[var(--ink)]/65">
            Kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami.
          </p>

          <div className="card-date mt-8" aria-label={`${day} ${month} ${year}`}>
            <span>{date.toLocaleDateString('id-ID', { weekday: 'long' })}</span>
            <strong>{day}</strong>
            <span>{month}<br />{year}</span>
          </div>

          <div className="mt-8">
            <p className="text-[10px] tracking-[.25em] uppercase text-[var(--gold)]">Tempat</p>
            <p className="font-display text-2xl mt-2 text-[var(--accent)]">{WEDDING.location}</p>
            <p className="max-w-md mx-auto mt-2 text-xs leading-5 text-[var(--ink)]/55">{WEDDING.address}</p>
          </div>

          <div className="guest-ribbon mt-9">
            <p className="text-[9px] tracking-[.2em] uppercase opacity-55">Kepada yang terhormat</p>
            <p className="font-display text-2xl italic mt-1 text-[var(--accent)]">{guest || 'Tamu Undangan'}</p>
          </div>
          <p className="font-esthetic text-2xl mt-7 text-[var(--gold)]">Merupakan kebahagiaan bagi kami</p>
        </motion.article>
        <div className="wax-seal" aria-hidden="true"><span>R</span><i>&amp;</i><span>F</span></div>
      </div>
    </section>
  )
}

/* ================= SLIDESHOW KENANGAN ================= */
function MemorySlideshow() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const memories = WEDDING.gallery.slice(0, 3)
  const captions = WEDDING.memoryCaptions || ['Awal dari cerita kami', 'Tumbuh dalam satu perjalanan', 'Menuju selamanya bersama']

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => setIndex((current) => (current + 1) % memories.length), 4500)
    return () => window.clearInterval(id)
  }, [paused, memories.length])

  const move = (step) => setIndex((current) => (current + step + memories.length) % memories.length)
  return (
    <section className="memory-section section-pad text-white">
      <div className="section-inner">
        <div className="text-center mb-10">
          <p className="section-kicker text-[#dfc28b]">A walk to remember</p>
          <h2 className="font-display text-5xl md:text-6xl mt-3">Kenangan Kami</h2>
        </div>
        <div className="memory-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
          <AnimatePresence mode="wait">
            <motion.figure key={index} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .8 }}>
              <img src={memories[index]} alt={captions[index]} loading="lazy" decoding="async" />
              <figcaption><span>{String(index + 1).padStart(2, '0')}</span><p>{captions[index]}</p></figcaption>
            </motion.figure>
          </AnimatePresence>
          <button onClick={() => move(-1)} className="memory-arrow left-4" aria-label="Kenangan sebelumnya">‹</button>
          <button onClick={() => move(1)} className="memory-arrow right-4" aria-label="Kenangan berikutnya">›</button>
        </div>
        <div className="memory-progress">
          {memories.map((_, i) => <button key={i} onClick={() => setIndex(i)} className={i === index ? 'active' : ''} aria-label={`Lihat kenangan ${i + 1}`} />)}
        </div>
      </div>
    </section>
  )
}

/* ================= HALAMAN TERIMA KASIH ================= */
function ThankYou({ guest }) {
  return (
    <main className="thank-you-page min-h-[100svh] text-center text-white">
      <img src={WEDDING.heroPhoto} alt="Rahayu dan Farhan" className="thank-you-photo" />
      <div className="thank-you-overlay" />
      <div className="cover-grain" />
      <div className="cover-frame" />
      <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }} className="thank-you-content">
        <p className="eyebrow text-[#e4c98f]">With grateful hearts</p>
        <h1 className="font-display text-5xl md:text-7xl mt-5">Terima Kasih</h1>
        <p className="font-esthetic text-gradient text-5xl md:text-7xl mt-3">{WEDDING.shortName}</p>
        <div className="ornament mt-5 text-[#d9bb80]">✦</div>
        <p className="mt-6 max-w-lg mx-auto leading-7 text-white/75">Kepada {guest || 'Bapak/Ibu/Saudara/i'}, terima kasih telah menjadi bagian dari hari bahagia kami. Kehadiran dan doa Anda adalah hadiah terindah bagi perjalanan baru kami.</p>
        <p className="font-display italic text-2xl mt-8 text-[#ead7b0]">Semoga kebahagiaan selalu menyertai kita semua.</p>
      </motion.div>
    </main>
  )
}

/* ================= MEMPELAI ================= */
function Couple() {
  return (
    <section id="mempelai" className="section-pad theme-mist text-center">
      <div className="section-inner">
      <p className="section-kicker">The bride &amp; groom</p>
      <h2 className="section-title mt-4">Dua hati, satu tujuan</h2>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-14 mt-10">
        <Reveal direction="left" delay={0.1}>
          <div className="max-w-xs">
            <div className="portrait-frame w-40 h-40 mx-auto"><img src={WEDDING.gallery[2]} alt={WEDDING.brideFull} className="w-full h-full rounded-full object-cover shadow-lg" /></div>
            <h3 className="font-display text-3xl mt-6 text-[var(--accent)]">{WEDDING.brideFull}</h3>
            <p className="mt-2 text-sm opacity-75">{WEDDING.brideDesc}</p>
          </div>
        </Reveal>
        <div className="font-esthetic text-6xl text-[var(--gold)]">&amp;</div>
        <Reveal direction="right" delay={0.2}>
          <div className="max-w-xs">
            <div className="portrait-frame w-40 h-40 mx-auto"><img src={WEDDING.gallery[0]} alt={WEDDING.groomFull} className="w-full h-full rounded-full object-cover shadow-lg" /></div>
            <h3 className="font-display text-3xl mt-6 text-[var(--accent)]">{WEDDING.groomFull}</h3>
            <p className="mt-2 text-sm opacity-75">{WEDDING.groomDesc}</p>
          </div>
        </Reveal>
      </div>
      </div>
    </section>
  )
}

/* ================= AYAT ================= */
function Ayah() {
  return (
    <section className="px-6 py-14 text-center">
      <div className="mx-auto max-w-2xl bg-white rounded-2xl p-8"
        style={{ border: '2px solid var(--gold)', background: 'linear-gradient(180deg,#fff,#fffdf5)', boxShadow: '0 12px 40px rgba(169,138,59,.12)' }}>
      <div className="font-arabic text-3xl mb-4" style={{ color: 'var(--accent)' }}>﴿ ﴾</div>
      <h3 className="font-display text-3xl font-medium" style={{ color: 'var(--accent)' }}>Allah Subhanahu Wa Ta&#39;ala berfirman</h3>
      <p className="mt-4 italic text-lg">{WEDDING.ayah.text}</p>
      <p className="mt-2 text-sm" style={{ color: 'var(--gold)' }}>{WEDDING.ayah.ref}</p>
      </div>
    </section>
  )
}

/* ================= KISAH CINTA / STORY ================= */
function Story() {
  const [show, setShow] = useState(false)
  return (
    <section className="section-pad text-center">
      <div className="section-box text-center max-w-xl">
        <p className="section-kicker">Our Story</p>
        <h2 className="section-title mt-4">{WEDDING.storyTitle}</h2>
        <p className="font-display text-lg italic mt-4 opacity-60">Setiap kisah cinta itu indah, tetapi kisah kami adalah favorit kami.</p>
        <button onClick={() => setShow(true)}
          className="lux-button mt-7 bg-[var(--accent)] text-white text-xs tracking-[.12em] uppercase">Baca Kisah Kami</button>
      </div>
      {show && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6" onClick={() => setShow(false)}>
          <div className="max-w-md bg-white rounded-2xl p-8 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-display text-4xl font-medium text-center" style={{ color: 'var(--accent)' }}>{WEDDING.storyTitle}</h3>
            {WEDDING.story.map((p, i) => <p key={i} className="mt-4 text-sm leading-relaxed opacity-80 text-justify">{p}</p>)}
            <button onClick={() => setShow(false)} className="mt-6 w-full py-2 rounded-full bg-black/80 text-white text-sm">Tutup</button>
          </div>
        </div>
      )}
    </section>
  )
}

/* ================= COUNTDOWN ================= */
function CountdownSection() {
  const [t, setT] = useState(diff())
  function diff() {
    const d = Math.max(0, new Date(WEDDING.date).getTime() - Date.now())
    return { hari: Math.floor(d / 86400000), jam: Math.floor(d / 3600000) % 24, menit: Math.floor(d / 60000) % 60, detik: Math.floor(d / 1000) % 60 }
  }
  useEffect(() => { const id = setInterval(() => setT(diff()), 1000); return () => clearInterval(id) }, [])
  const cells = [['Hari', t.hari], ['Jam', t.jam], ['Menit', t.menit], ['Detik', t.detik]]
  return (
    <section id="tanggal" className="section-pad text-center bg-[var(--accent)] relative overflow-hidden">
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `url(${WEDDING.heroPhoto})`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
      <div className="section-inner text-white">
      <p className="eyebrow text-[#e6cd9b]">Counting the days</p>
      <h2 className="font-display text-5xl md:text-6xl mt-4 text-white">Menuju Hari Bahagia</h2>
      <p className="mt-4 text-sm opacity-90 max-w-xl mx-auto">{WEDDING.openingFirst}</p>
      <div className="flex justify-center gap-4 mt-8 flex-wrap">
        {cells.map(([label, v], di) => (
          <Reveal key={label} delay={di * 0.1}>
            <div className="count-cell py-5 px-3 text-center">
              <div className="font-display text-4xl md:text-5xl leading-none text-white">{String(v).padStart(2, '0')}</div>
              <div className="mt-2 text-[11px] tracking-[0.2em] uppercase opacity-80">{label}</div>
            </div>
          </Reveal>
        ))}
      </div>
      <p className="mt-8 font-semibold text-white/90">{fmtDate(WEDDING.date)}</p>
      </div>
    </section>
  )
}

/* ================= ACARA ================= */
function Events() {
  return (
    <section className="section-pad">
      <div className="section-inner">
      <div className="text-center mb-10"><p className="section-kicker">Wedding agenda</p><h2 className="section-title mt-4">Detail Acara</h2></div>
      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {WEDDING.events.map((ev, i) => (
          <Reveal key={i} direction={i % 2 === 0 ? 'left' : 'right'} delay={i * 0.1}>
            <div className="event-card p-8 md:p-10 text-center" data-number={`0${i + 1}`}>
              <p className="text-xs tracking-[0.3em] uppercase font-semibold" style={{ color: 'var(--accent)' }}>{ev.label}</p>
              <p className="mt-3 text-xl">{ev.time}</p>
              <p className="text-sm opacity-70">{ev.title}</p>
              <p className="mt-2 text-[var(--gold)] text-sm">{ev.place}</p>
              <div className="mt-5 flex justify-center gap-3">
                <a href={ev.map} target="_blank" rel="noreferrer" className="px-5 py-2 rounded-full text-xs border-2" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>Lihat Google Maps</a>
                <a href={WEDDING.saveDateUrl} target="_blank" rel="noreferrer" className="px-5 py-2 rounded-full text-xs" style={{ background: 'var(--accent)', color: '#fff' }}>Save The Date</a>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      </div>
    </section>
  )
}

/* ================= MAPS ================= */
function MapsSection() {
  return (
    <section className="mt-8 px-6 py-16 text-center"
      style={{ background: 'linear-gradient(180deg, var(--bg), #fff 60%)', borderTop: '1px solid var(--accent-soft)' }}>
      <p className="italic opacity-75">{WEDDING.courtesy}</p>
      <div className="qr-location mx-auto mt-7">
        <QRCodeSVG value={WEDDING.mapsUrl} size={150} level="H" bgColor="#fffdf8" fgColor="#3f2628" marginSize={1} />
        <span className="qr-monogram">R&amp;F</span>
      </div>
      <p className="mt-3 text-[10px] uppercase tracking-[.2em] text-[var(--gold)]">Pindai untuk petunjuk arah</p>
      <a href={WEDDING.mapsUrl} target="_blank" rel="noreferrer"
        className="mt-6 inline-block px-8 py-3 rounded-full text-white text-sm shadow"
        style={{ background: 'var(--accent)' }}>Lihat Google Maps</a>
      <p className="mt-4 text-sm opacity-70 max-w-xl mx-auto">{WEDDING.address}</p>
    </section>
  )
}

/* ================= GALERI (2 CAROUSEL, seperti demo) ================= */
function Gallery() {
  const [big, setBig] = useState(null)
  return (
    <section id="galeri" className="section-pad theme-mist">
      <div className="section-inner">
      <p className="section-kicker text-center">Captured moments</p>
      <h2 className="section-title mt-4 text-center">Galeri Kisah Kami</h2>
      <div className="gallery-masonry mt-10">
        {WEDDING.gallery.map((src, i) => (
          <motion.button key={`${src}-${i}`} className={`masonry-item masonry-${i % 6}`} onClick={() => setBig(src)}
            initial={{ opacity: 0, y: 35 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .15 }} transition={{ duration: .65, delay: (i % 3) * .08 }}>
            <img src={src} alt={`Momen pernikahan ${i + 1}`} className="gallery-image" loading="lazy" />
            <span>{String(i + 1).padStart(2, '0')}</span>
          </motion.button>
        ))}
      </div>
      </div>
      {big && (
        <div className="modal-backdrop fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-6" onClick={() => setBig(null)}>
          <img src={big} alt="Galeri besar" className="max-h-[85vh] max-w-full rounded-xl" />
        </div>
      )}
    </section>
  )
}

/* ================= LOVE GIFT ================= */
function Gift() {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(null)
  const copyGift = async (value, index) => {
    await navigator.clipboard.writeText(value)
    setCopied(index)
    window.setTimeout(() => setCopied(null), 1800)
  }
  return (
    <section className="px-6 py-10 text-center">
      <div className="section-box">
      <h2 className="font-display text-4xl font-medium py-4 m-0" style={{ color: 'var(--accent)' }}>Love Gift</h2>
      <p className="mt-3 italic text-sm opacity-75">Dengan hormat, bagi Anda yang ingin memberikan tanda kasih kepada kami, dapat melalui:</p>
      <div className="max-w-md mx-auto mt-6 bg-white rounded-2xl p-6 shadow">
        <div className="flex justify-between items-center">
          <div className="text-left">
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--gold)]">Transfer</p>
            <p className="mt-1 font-semibold" style={{ color: 'var(--accent)' }}>{WEDDING.shortName}</p>
          </div>
          <button onClick={() => setOpen((v) => !v)} className="px-4 py-2 rounded-full text-white text-xs" style={{ background: 'var(--accent)' }}>Info</button>
        </div>
        {open && (
          <div className="mt-4 text-left space-y-2 border-t pt-4" style={{ borderColor: 'var(--accent-soft)' }}>
            {WEDDING.giftRegistry.map((g, i) => (
              <div key={i} className="gift-row">
                <div><p className="text-xs opacity-60">{g.title}</p><p className="text-sm font-medium mt-1">{g.value}</p></div>
                <button type="button" onClick={() => copyGift(g.value, i)} className="copy-button">{copied === i ? 'Tersalin ✓' : 'Salin'}</button>
              </div>
            ))}
          </div>
        )}
      </div>
      </div>
    </section>
  )
}

/* ================= UCAPAN & DOA ================= */
const MAX_WISH_PER_GUEST = 2
function WishSection({ guest, token }) {
  const [nama, setNama] = useState(guest || '')
  const [pesan, setPesan] = useState('')
  const [hadir, setHadir] = useState('')
  const [wishes, setWishes] = useState([])
  const [sending, setSending] = useState(false)
  const [wishMsg, setWishMsg] = useState(null) // {ok,text}

  useEffect(() => {
    if (!supabase) return
    supabase.from('ucapan').select('*').order('created_at', { ascending: false }).limit(50)
      .then(({ data, error }) => { if (!error && data) setWishes(data) })

    const channel = supabase.channel('ucapan-live')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ucapan' }, ({ new: wish }) => {
        setWishes((current) => current.some((item) => item.id === wish.id) ? current : [wish, ...current].slice(0, 50))
      })
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [])

  const send = async (e) => {
    e.preventDefault()
    const nm = nama.trim().slice(0, 60)
    const msg = pesan.trim().slice(0, 300)
    setWishMsg(null)
    if (!nm || !msg) return

    if (supabase) {
      setSending(true)
      try {
        // anti-spam: batasi jumlah ucapan per nama
        const { count, error: cntErr } = await supabase
          .from('ucapan').select('id', { count: 'exact', head: true }).eq('nama', nm)
        if (cntErr) throw cntErr
        if (count >= MAX_WISH_PER_GUEST) {
          setWishMsg({ ok: false, text: `Batas ${MAX_WISH_PER_GUEST} ucapan per nama. Terima kasih.` })
          setSending(false)
          return
        }
        const { error } = await supabase.from('ucapan').insert({ nama: nm, pesan: msg })
        if (error) throw error
        if (hadir && token) {
          const r = await supabase.from('rsvp').insert({ nama: nm, status: hadir, jumlah_orang: 1, ucapan: msg, guest_token: token })
          if (r.error) throw r.error
        }
        setWishMsg({ ok: true, text: 'Ucapan terkirim dan langsung tampil. Terima kasih 🙏' })
      } catch (err) {
        setWishMsg({ ok: false, text: 'Gagal mengirim: ' + err.message })
      }
      setSending(false)
    }
    if (!supabase) setWishes((w) => [{ nama: nm, pesan: msg, created_at: new Date().toISOString() }, ...w])
    setPesan('')
  }

  const input = 'guestbook-input w-full px-4 py-3.5 text-sm'
  return (
    <section id="ucapan" className="guestbook-section section-pad">
      <div className="section-inner">
        <div className="text-center max-w-2xl mx-auto">
          <p className="section-kicker">Wedding guestbook</p>
          <h2 className="section-title mt-4">Ucapan &amp; Doa</h2>
          <p className="font-display text-xl italic mt-5 text-[var(--ink)]/60">Tuliskan doa terbaik untuk mengiringi langkah baru kami.</p>
          <div className="guestbook-count mt-6"><span>♡</span> {wishes.length} ucapan penuh kasih</div>
        </div>

        <div className="guestbook-layout mt-12">
          <form onSubmit={send} className="guestbook-form">
            <div className="guestbook-form-heading">
              <span className="guestbook-feather">✦</span>
              <div><p className="font-display text-2xl text-[var(--accent)]">Tinggalkan Pesan</p><p className="text-xs mt-1 opacity-50">Kehadiran dan doa Anda sangat berarti bagi kami.</p></div>
            </div>
            <label className="guestbook-field">
              <span>Nama Anda</span>
              <input className={input} placeholder="Tuliskan nama lengkap" maxLength={60} value={nama} onChange={(e) => setNama(e.target.value)} required />
            </label>
            <fieldset className="guestbook-field">
              <legend>Konfirmasi Kehadiran</legend>
              <div className="attendance-options">
                <button type="button" onClick={() => setHadir('hadir')} className={hadir === 'hadir' ? 'selected' : ''}><span>✓</span> InsyaAllah Hadir</button>
                <button type="button" onClick={() => setHadir('tidak')} className={hadir === 'tidak' ? 'selected' : ''}><span>×</span> Berhalangan</button>
              </div>
            </fieldset>
            <label className="guestbook-field">
              <span>Ucapan dan Doa</span>
              <div className="relative">
                <textarea className={`${input} resize-none`} rows={5} maxLength={300} placeholder="Tuliskan pesan hangat untuk kedua mempelai…" value={pesan} onChange={(e) => setPesan(e.target.value)} required />
                <small className="character-count">{pesan.length}/300</small>
              </div>
            </label>
            <button disabled={sending} className="guestbook-submit disabled:opacity-60">
              <span>{sending ? 'Mengirim…' : 'Kirim Ucapan'}</span><i aria-hidden="true">→</i>
            </button>
            {wishMsg && <motion.p initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} className={`wish-alert ${wishMsg.ok ? 'success' : 'error'}`}>{wishMsg.text}</motion.p>}
          </form>

          <div className="guestbook-wishes">
            <div className="wishes-heading"><div><p className="font-display text-2xl text-[var(--accent)]">Doa dari Tamu</p><p className="text-xs opacity-45 mt-1">Diperbarui secara langsung</p></div><span className="live-badge"><i /> Live</span></div>
            <div className="wishes-scroll">
              {wishes.map((w, i) => (
                <motion.div key={w.id || i} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="wish-card p-5 text-left flex gap-3">
                  <span className="wish-avatar">{w.nama?.trim()?.[0]?.toUpperCase() || '?'}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3"><p className="font-semibold text-[var(--accent)]">{w.nama}</p>{w.created_at && <time className="text-[10px] opacity-40">{new Date(w.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</time>}</div>
                    <p className="mt-2 text-sm leading-6 opacity-75 break-words">“{w.pesan}”</p>
                  </div>
                </motion.div>
              ))}
              {wishes.length === 0 && <div className="empty-wishes"><span>♡</span><p>Belum ada ucapan.<br />Jadilah yang pertama memberikan doa.</p></div>}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ================= PENUTUP ================= */
function Closing() {
  return (
    <section className="px-6 py-16 text-center text-white"
      style={{ background: 'linear-gradient(135deg, var(--accent), #4a1c22)' }}>
      <div className="max-w-xl mx-auto">
      <p className="italic opacity-90 text-white">{WEDDING.thankText}</p>
      <h2 className="font-display text-3xl md:text-4xl mt-7 font-medium italic leading-snug tracking-[.01em] text-white">{WEDDING.closingAku}</h2>
      <p className="font-arabic text-3xl mt-4 text-white/90">{WEDDING.hamdalah}</p>
      </div>
    </section>
  )
}

/* ================= FOOTER ================= */
function Footer() {
  return (
    <footer className="pb-24 pt-6 text-center text-xs opacity-60 border-t" style={{ borderColor: 'var(--accent-soft)' }}>
      <p className="font-esthetic text-2xl" style={{ color: 'var(--accent)' }}>{WEDDING.shortName}</p>
      <p className="mt-1">Build with ❤ · {fmtDate(WEDDING.date)}</p>
    </footer>
  )
}

/* ================= BOTTOM NAV ================= */
const NAV_ICONS = {
  home: <path d="M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5" />,
  couple: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  gallery: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></>,
  wishes: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
}
const NAV_ITEMS = [['#beranda', 'home'], ['#mempelai', 'couple'], ['#tanggal', 'calendar'], ['#galeri', 'gallery'], ['#ucapan', 'wishes']]
function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      className="w-6 h-6">{NAV_ICONS[name]}</svg>
  )
}

function BottomNav() {
  const [active, setActive] = useState('#beranda')
  useEffect(() => {
    const sections = NAV_ITEMS.map(([hash]) => document.querySelector(hash)).filter(Boolean)
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActive(`#${visible.target.id}`)
    }, { rootMargin: '-30% 0px -55%', threshold: [0, .15, .5] })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  return (
    <nav className="nav-glass fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-full px-2 py-2">
      {NAV_ITEMS.map(([h, name], i) => (
        <a key={i} href={h} aria-current={active === h ? 'page' : undefined}
          className={`nav-item px-3 py-2 rounded-full text-[var(--accent)] transition ${active === h ? 'is-active' : 'opacity-55'}`} aria-label={name}>
          <Icon name={name} />
        </a>
      ))}
    </nav>
  )
}
