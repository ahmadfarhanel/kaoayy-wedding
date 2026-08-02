import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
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
  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-center px-6 relative overflow-hidden"
      style={{ background: 'linear-gradient(180deg, var(--accent-soft), var(--bg) 150%)' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="z-10">
        <p className="text-sm tracking-[0.4em] uppercase" style={{ color: 'var(--accent)' }}>The Wedding Of</p>
        <h1 className="font-esthetic text-6xl md:text-7xl mt-3" style={{ color: 'var(--accent)' }}>
          {WEDDING.groom.split(' ')[0]} &amp; {WEDDING.bride.split(' ')[0]}
        </h1>
        <p className="mt-4 text-sm opacity-70">{fmtDate(WEDDING.date)}</p>
        <p className="mt-6 text-sm italic opacity-80">Kepada Yth. <span className="font-semibold not-italic" style={{ color: 'var(--accent)' }}>{guest || 'Tamu Undangan'}</span></p>
        <button onClick={onOpen}
          className="mt-10 px-8 py-3 rounded-full text-white tracking-[0.2em] uppercase text-sm hover:opacity-90 transition"
          style={{ background: 'var(--accent)' }}>
          Open Invitation
        </button>
      </motion.div>
      <div className="absolute inset-0 z-0 opacity-40"
        style={{ background: 'radial-gradient(circle, #fff 1px, transparent 1.6px)', backgroundSize: '30px 30px' }} />
    </div>
  )
}

/* ================= INVITATION LENGKAP ================= */
function Invitation({ guest, token }) {
  return (
    <>
      <Music />
      <Petals />
      <main>
        {[
          <Hero key="h" guest={guest} />, <Opening key="o" />, <Couple key="c" />, <Ayah key="a" />,
          <Story key="s" />, <CountdownSection key="t" />, <Events key="e" />,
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
    <section id="beranda" className="relative text-center pt-24 pb-10"
      style={{ background: 'radial-gradient(circle at 50% 20%, var(--accent-soft), var(--bg) 70%)' }}>
      <h1 className="font-esthetic pt-5 pb-4 font-medium" style={{ fontSize: '2.25rem', color: 'var(--accent)' }}>Undangan Pernikahan</h1>
      <h2 className="font-esthetic text-4xl my-4" style={{ color: 'var(--accent)' }}>{WEDDING.shortName}</h2>
      <img src={WEDDING.heroPhoto} alt="Pasangan" className="w-44 h-44 rounded-full object-cover shadow-xl mx-auto my-6" style={{ border: '4px solid var(--accent-soft)' }} />
      <p className="text-sm opacity-70">Kepada Yth. Bapak/Ibu/Saudara/i</p>
      <p className="font-esthetic text-3xl mt-1" style={{ color: 'var(--accent)' }}>{guest || 'Tamu Undangan'}</p>
      <a href={WEDDING.saveDateUrl} target="_blank" rel="noreferrer"
        className="mt-6 inline-block px-6 py-2 rounded-full text-sm border-2"
        style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>Save Google Calendar</a>
    </section>
  )
}

/* ================= OPENING ================= */
function Opening() {
  return (
    <section className="px-6 py-14 text-center"
      style={{ background: 'radial-gradient(circle at 50% 0%, var(--accent-soft) 0%, var(--bg) 75%)' }}>
      <p className="font-arabic text-3xl" style={{ color: 'var(--accent)' }}>{WEDDING.bismillah}</p>
      <h2 className="font-esthetic text-4xl mt-4 font-semibold" style={{ color: 'var(--accent)' }}>{WEDDING.assalamualaikum}</h2>
      <p className="mt-3 italic opacity-75 max-w-xl mx-auto">{WEDDING.opening}</p>
    </section>
  )
}

/* ================= MEMPELAI ================= */
function Couple() {
  return (
    <section id="mempelai" className="px-6 py-14 text-center" style={{ background: 'var(--accent-soft)' }}>
      <div className="max-w-3xl mx-auto">
      <p className="text-xs tracking-[0.4em] uppercase" style={{ color: 'var(--accent)' }}>Bismillah</p>
      <h2 className="font-esthetic text-4xl py-4 m-0" style={{ color: 'var(--accent)' }}>Calon Mempelai</h2>
      <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-14 mt-10">
        <Reveal direction="left" delay={0.1}>
          <div className="max-w-xs">
            <img src={WEDDING.heroPhoto} alt="Mempelai" className="w-36 h-36 rounded-full object-cover mx-auto shadow-lg" style={{ filter: 'saturate(1.1)' }} />
            <h3 className="font-esthetic text-4xl mt-4" style={{ color: 'var(--accent)' }}>{WEDDING.brideFull}</h3>
            <p className="mt-2 text-sm opacity-75">{WEDDING.brideDesc}</p>
          </div>
        </Reveal>
        <div className="font-esthetic text-5xl" style={{ color: 'var(--accent)' }}>&amp;</div>
        <Reveal direction="right" delay={0.2}>
          <div className="max-w-xs">
            <img src={WEDDING.heroPhoto} alt="Mempelai" className="w-36 h-36 rounded-full object-cover mx-auto shadow-lg" />
            <h3 className="font-esthetic text-4xl mt-4" style={{ color: 'var(--accent)' }}>{WEDDING.groomFull}</h3>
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
      <h3 className="font-esthetic text-3xl" style={{ color: 'var(--accent)' }}>Allah Subhanahu Wa Ta&#39;ala berfirman</h3>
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
    <section className="px-6 py-10 text-center">
      <div className="section-box text-center max-w-xl">
        <p className="text-xs tracking-[0.4em] uppercase" style={{ color: 'var(--accent)' }}>Our Story</p>
        <h2 className="font-esthetic text-4xl py-4 m-0" style={{ color: 'var(--accent)' }}>{WEDDING.storyTitle}</h2>
        <button onClick={() => setShow(true)}
          className="mt-6 px-6 py-2 rounded-full text-white text-sm"
          style={{ background: 'var(--accent)' }}>Lihat Story</button>
      </div>
      {show && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6" onClick={() => setShow(false)}>
          <div className="max-w-md bg-white rounded-2xl p-8 max-h-[85vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <h3 className="font-esthetic text-4xl text-center" style={{ color: 'var(--accent)' }}>{WEDDING.storyTitle}</h3>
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
    <section id="tanggal" className="px-6 py-16 text-center"
      style={{ background: 'linear-gradient(135deg, var(--accent), #8a4450 60%, var(--accent))' }}>
      <div className="text-white">
      <h2 className="font-esthetic text-4xl py-4 m-0 text-white">Moment Bahagia</h2>
      <p className="mt-4 text-sm opacity-90 max-w-xl mx-auto">{WEDDING.openingFirst}</p>
      <div className="flex justify-center gap-4 mt-8 flex-wrap">
        {cells.map(([label, v], di) => (
          <Reveal key={label} delay={di * 0.1}>
            <div className="min-w-[84px] bg-white/15 backdrop-blur rounded-2xl py-5 px-3 text-center" style={{ border: '1px solid rgba(255,255,255,.25)' }}>
              <div className="text-4xl font-semibold leading-none text-white">{String(v).padStart(2, '0')}</div>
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
    <section className="px-6 py-10">
      <div className="section-box">
      <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
        {WEDDING.events.map((ev, i) => (
          <Reveal key={i} direction={i % 2 === 0 ? 'left' : 'right'} delay={i * 0.1}>
            <div className="bg-white rounded-2xl p-8 text-center shadow" style={{ borderTop: '4px solid var(--accent)' }}>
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
      <a href={WEDDING.mapsUrl} target="_blank" rel="noreferrer"
        className="mt-6 inline-block px-8 py-3 rounded-full text-white text-sm shadow"
        style={{ background: 'var(--accent)' }}>Lihat Google Maps</a>
      <p className="mt-4 text-sm opacity-70 max-w-xl mx-auto">{WEDDING.address}</p>
    </section>
  )
}

/* ================= GALERI (2 CAROUSEL, seperti demo) ================= */
function Gallery() {
  const [idxs, setIdxs] = useState([0, 0])
  const [big, setBig] = useState(null)
  const setIdx = (c, i, n) => setIdxs((prev) => { const p = [...prev]; p[c] = (i + n) % n; return p })
  return (
    <section id="galeri" className="px-6 py-14" style={{ background: 'var(--accent-soft)' }}>
      <div className="max-w-4xl mx-auto">
      <h2 className="font-esthetic text-4xl py-4 m-0 text-center" style={{ color: 'var(--accent)' }}>Galeri</h2>
      <div className="flex flex-col md:flex-row gap-8 max-w-4xl mx-auto mt-8">
        {[0, 1].map((c) => {
          const slice = WEDDING.gallery.slice(c * 3, c * 3 + 3)
          const n = slice.length
          const i = idxs[c] % n
          return (
            <Reveal key={c} direction={c === 0 ? 'left' : 'right'} className="w-full md:w-1/2">
              <div className="relative">
                <motion.img
                  key={i}
                  src={slice[i]}
                  alt={`Galeri ${c + 1} slide ${i + 1}`}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                  onClick={() => setBig(slice[i])}
                  className="w-full aspect-square object-cover rounded-2xl shadow-lg cursor-pointer"
                />
                <button onClick={() => setIdx(c, idxs[c] - 1, n)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 backdrop-blur shadow flex items-center justify-center text-2xl hover:bg-white transition" aria-label={`carousel ${c + 1} prev`}>‹</button>
                <button onClick={() => setIdx(c, idxs[c] + 1, n)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/85 backdrop-blur shadow flex items-center justify-center text-2xl hover:bg-white transition" aria-label={`carousel ${c + 1} next`}>›</button>
              </div>
              <div className="flex justify-center gap-2 mt-3">
                {slice.map((_, d) => (
                  <span key={d} className={`h-2 rounded-full transition-all ${d === i ? 'w-5' : 'w-2'}`} style={{ background: d === i ? 'var(--accent)' : 'var(--accent-soft)' }} />
                ))}
              </div>
            </Reveal>
          )
        })}
      </div>
      </div>
      {big && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-6" onClick={() => setBig(null)}>
          <img src={big} alt="Galeri besar" className="max-h-[85vh] max-w-full rounded-xl" />
        </div>
      )}
    </section>
  )
}

/* ================= LOVE GIFT ================= */
function Gift() {
  const [open, setOpen] = useState(false)
  return (
    <section className="px-6 py-10 text-center">
      <div className="section-box">
      <h2 className="font-esthetic text-4xl py-4 m-0" style={{ color: 'var(--accent)' }}>Love Gift</h2>
      <p className="mt-3 italic text-sm opacity-75">Dengan hormat, bagi Anda yang ingin memberikan tanda kasih kepada kami, dapat melalui:</p>
      <div className="max-w-md mx-auto mt-6 bg-white rounded-2xl p-6 shadow">
        <div className="flex justify-between items-center">
          <div className="text-left">
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--gold)]">Transfer</p>
            <p className="mt-1 font-semibold" style={{ color: 'var(--accent)' }}>Ahmad &amp; Rahayu</p>
          </div>
          <button onClick={() => setOpen((v) => !v)} className="px-4 py-2 rounded-full text-white text-xs" style={{ background: 'var(--accent)' }}>Info</button>
        </div>
        {open && (
          <div className="mt-4 text-left space-y-2 border-t pt-4" style={{ borderColor: 'var(--accent-soft)' }}>
            {WEDDING.giftRegistry.map((g, i) => (
              <p key={i} className="text-sm"><span className="opacity-70">{g.title}:</span> <span className="font-medium">{g.value}</span></p>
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
        setWishMsg({ ok: true, text: 'Ucapan terkirim. Terima kasih 🙏' })
      } catch (err) {
        setWishMsg({ ok: false, text: 'Gagal mengirim: ' + err.message })
      }
      setSending(false)
    }
    setWishes((w) => [{ nama: nm, pesan: msg }, ...w])
    setPesan('')
  }

  const input = 'w-full px-4 py-3 border rounded-lg text-sm bg-transparent'
  return (
    <section id="ucapan" className="px-6 py-14"
      style={{ background: 'linear-gradient(180deg, var(--bg) 0%, var(--accent-soft) 100%)' }}>
      <h2 className="font-esthetic text-4xl py-4 m-0 text-center" style={{ color: 'var(--accent)' }}>Ucapan &amp; Doa</h2>
      <form onSubmit={send} className="max-w-md mx-auto bg-white rounded-2xl p-6 shadow flex flex-col gap-3 mt-8">
        <input className={input} placeholder="Nama" maxLength={60} style={{ borderColor: 'var(--accent-soft)' }} value={nama} onChange={(e) => setNama(e.target.value)} required />
        <select className={input} value={hadir} onChange={(e) => setHadir(e.target.value)} style={{ borderColor: 'var(--accent-soft)' }}>
          <option value="" disabled>Konfirmasi Presensi</option>
          <option value="hadir">✅ Datang</option>
          <option value="tidak">❌ Berhalangan</option>
        </select>
        <textarea className={input} rows={3} maxLength={300} placeholder="Ucapan & Doa" style={{ borderColor: 'var(--accent-soft)' }} value={pesan} onChange={(e) => setPesan(e.target.value)} required />
        <button disabled={sending} className="py-3 rounded-lg text-white text-sm font-semibold disabled:opacity-60" style={{ background: 'var(--accent)' }}>
          {sending ? 'Mengirim…' : 'Send'}
        </button>
      </form>
      {wishMsg && (
        <p className="max-w-md mx-auto mt-4 text-sm text-center"
          style={{ color: wishMsg.ok ? 'var(--accent)' : '#b3261e' }}>{wishMsg.text}</p>
      )}
      <div className="max-w-md mx-auto flex flex-col gap-3 mt-6 max-h-[300px] overflow-y-auto pr-1">
        {wishes.map((w, i) => (
          <div key={i} className="bg-white rounded-2xl p-5 shadow text-left">
            <p className="font-semibold" style={{ color: 'var(--accent)' }}>{w.nama}</p>
            <p className="mt-1 text-sm opacity-80">{w.pesan}</p>
          </div>
        ))}
        {wishes.length === 0 && <p className="text-center text-sm italic opacity-50">Belum ada ucapan. Jadilah yang pertama.</p>}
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
      <h2 className="font-esthetic text-4xl mt-6 font-semibold text-white">{WEDDING.closingAku}</h2>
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
function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
      className="w-6 h-6">{NAV_ICONS[name]}</svg>
  )
}

function BottomNav() {
  const items = [['#beranda', 'home'], ['#mempelai', 'couple'], ['#tanggal', 'calendar'], ['#galeri', 'gallery'], ['#ucapan', 'wishes']]
  return (
    <nav className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 bg-white/90 backdrop-blur rounded-full shadow-lg px-2 py-2"
      style={{ border: '1px solid var(--accent-soft)', boxShadow: '0 10px 30px rgba(0,0,0,.12)' }}>
      {items.map(([h, name], i) => (
        <a key={i} href={h}
          className="px-3 py-2 rounded-full text-[var(--accent)] opacity-70 hover:opacity-100 hover:bg-[var(--accent-soft)] transition" aria-label={name}>
          <Icon name={name} />
        </a>
      ))}
    </nav>
  )
}
