import { Fragment, lazy, memo, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import Petals from './Petals.jsx'
import Reveal from './Reveal.jsx'
import SectionIllustration from './SectionIllustration.jsx'
import { WEDDING } from '../lib/config.js'
import { GALLERY_PHOTOS, GALLERY_THUMBS } from '../lib/gallery.js'
import { getSupabase } from '../lib/lazySupabase.js'
import timelineDrapery from '../assets/wedding-timeline-drapery-opt.webp'
import bridePhoto from '../assets/bride-photo-opt.webp'
import groomPhoto from '../assets/groom-photo-opt.webp'


const LazyQRCode = lazy(() => import('qrcode.react').then(({ QRCodeSVG }) => ({ default: QRCodeSVG })))

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

const diffToWedding = () => {
  const d = Math.max(0, new Date(WEDDING.date).getTime() - Date.now())
  return { hari: Math.floor(d / 86400000), jam: Math.floor(d / 3600000) % 24, menit: Math.floor(d / 60000) % 60, detik: Math.floor(d / 1000) % 60 }
}

/* ================= INVITATION LENGKAP ================= */
function Sparkles() {
  const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const compact = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 640px)').matches
  const count = compact ? 8 : 12
  const dots = useMemo(() => Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: 3 + Math.random() * 5,
    dur: 11 + Math.random() * 12,
    delay: Math.random() * 12,
    drift: (Math.random() - .5) * 70,
    gold: Math.random() > .45,
  })), [count])
  if (reduced) return null
  return (
    <div className="gold-dust" aria-hidden="true">
      {dots.map((dot) => (
        <span
          key={dot.id}
          style={{
            left: `${dot.left}%`,
            width: dot.size,
            height: dot.size,
            '--drift': `${dot.drift}px`,
            animationDuration: `${dot.dur}s`,
            animationDelay: `${dot.delay}s`,
            background: dot.gold ? '#d8b673' : 'rgba(255,255,255,.88)',
          }}
        />
      ))}
    </div>
  )
}

function ScrollProgress() {
  const barRef = useRef(null)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (barRef.current) barRef.current.style.transform = `scaleX(${pct})`
    }
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />
}

export default function Invitation({ guest, token }) {
  return (
    <>
      <ScrollProgress />
      <Petals />
      <Sparkles />
      <main className="invitation-main">
        {[
          <Hero key="h" guest={guest} />, <Ayah key="a" />, <Couple key="c" />,
          <MemorySlideshow key="ms" />, <Events key="e" />, <MapsSection key="m" />, <QrSection key="q" />, <CountdownSection key="t" />,
          <Gallery key="g" />, <Gift key="gf" />, <WishSection key="w" guest={guest} token={token} />, <Closing key="cl" />,
        ].map((el, i) => <Reveal key={i}>{el}</Reveal>)}
      </main>
      <Footer />
      <BottomNav />
    </>
  )
}

/* ================= HERO ================= */
function Hero({ guest }) {
  return (
    <section id="beranda" className="opened-invitation-hero">
      <div className="opened-invitation-stage">
        <img src={GALLERY_PHOTOS[7]} alt="Rahayu dan Farhan" fetchPriority="high" />
        <span className="hero-shimmer" aria-hidden="true" />
        <span className="hero-frame" aria-hidden="true" />
        <div className="hero-overlay" aria-hidden="true" />
        <div className="hero-content">
          <p className="hero-kicker">The Wedding Of</p>
          <h1 className="hero-names"><span>Rahayu</span><i>&amp;</i><span>Farhan</span></h1>
          <span className="hero-ornament" aria-hidden="true"><i />❦<i /></span>
          <p className="hero-date"><time dateTime={WEDDING.date.slice(0, 10)}>{fmtDate(WEDDING.date)}</time></p>
          <p className="hero-venue">{WEDDING.location}</p>
          {guest && (
            <div className="opened-hero-guest">
              <span>Kepada Yth. Bapak/Ibu/Saudara/i</span>
              <strong>{guest}</strong>
            </div>
          )}
        </div>
      </div>
      <a href="#ayat" className="opened-scroll-cue">Lihat undangan <span>↓</span></a>
      <SectionIllustration variant="welcome" className="hero-section-illustration" />
    </section>
  )
}

/* ================= SLIDESHOW KENANGAN ================= */
function MemorySlideshow() {
  const [index, setIndex] = useState(0)
  const [nearViewport, setNearViewport] = useState(false)
  const sectionRef = useRef(null)
  const memories = useMemo(() => GALLERY_PHOTOS.slice(0, 4), [])
  const touchStartX = useRef(null)
  const captions = WEDDING.memoryCaptions || ['Awal dari cerita kami', 'Tumbuh dalam satu perjalanan', 'Menuju selamanya bersama']

  const move = (step) => setIndex((current) => (current + step + memories.length) % memories.length)

  useEffect(() => {
    const element = sectionRef.current
    if (!element) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearViewport(true)
        observer.disconnect()
      }
    }, { rootMargin: '500px 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!nearViewport) return undefined
    let cancelled = false
    const timers = memories.slice(1).map((src, i) => window.setTimeout(() => {
      if (cancelled) return
      const preload = new Image()
      preload.decoding = 'async'
      preload.src = src
    }, (i + 1) * 260))
    return () => {
      cancelled = true
      timers.forEach((timer) => window.clearTimeout(timer))
    }
  }, [memories, nearViewport])

  const onTouchStart = (event) => {
    touchStartX.current = event.touches[0].clientX
  }
  const onTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const delta = event.changedTouches[0].clientX - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) > 42) move(delta < 0 ? 1 : -1)
  }

  return (
    <section ref={sectionRef} className="memory-section section-pad text-white">
      <div className="section-inner">
        <div className="text-center mb-10">
          <p className="section-kicker text-[#dfc28b]">Jejak kenangan</p>
          <h2 className="font-display text-5xl md:text-6xl mt-3">Kisah Cinta Kami</h2>
        </div>
        <div className="memory-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          {memories.map((src, i) => (
            <figure key={src} className={i === index ? 'is-active' : ''} aria-hidden={i === index ? undefined : true}>
              <img src={src} alt={captions[i] || `Kenangan ${i + 1}`} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
              <figcaption>
                <p>{captions[i] || `Kenangan ${i + 1}`}</p>
              </figcaption>
            </figure>
          ))}
          <button type="button" onClick={() => move(-1)} className="memory-arrow is-prev" aria-label="Kenangan sebelumnya">‹</button>
          <button type="button" onClick={() => move(1)} className="memory-arrow is-next" aria-label="Kenangan berikutnya">›</button>
        </div>
        <div className="memory-progress" role="tablist" aria-label="Pilih kenangan">
          {memories.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={i === index ? 'active' : ''}
              aria-label={`Lihat kenangan ${i + 1}: ${captions[i] || ''}`}
            />
          ))}
        </div>
        {WEDDING.memoryDescription?.[index] && (
          <div className="memory-description">
            {WEDDING.memoryDescription[index].text.split('\n\n').map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        )}
        <SectionIllustration variant="memory" />
      </div>
    </section>
  )
}

/* ================= MEMPELAI ================= */
function Couple() {
  const people = [
    {
      photo: bridePhoto,
      alt: 'Rahayu, mempelai wanita',
      role: 'Mempelai Wanita',
      nick: WEDDING.brideNick || 'Rahayu',
      full: WEDDING.brideFull,
      desc: WEDDING.brideDesc,
      instagram: WEDDING.brideInstagram,
    },
    {
      photo: groomPhoto,
      alt: 'Farhan, mempelai pria',
      role: 'Mempelai Pria',
      nick: WEDDING.groomNick || 'Farhan',
      full: WEDDING.groomFull,
      desc: WEDDING.groomDesc,
      instagram: WEDDING.groomInstagram,
    },
  ]
  const brideInitial = (WEDDING.brideNick || 'R').charAt(0).toUpperCase()
  const groomInitial = (WEDDING.groomNick || 'F').charAt(0).toUpperCase()
  return (
    <section id="mempelai" className="couple-plaque-section section-pad">
      <div className="section-inner">
        <header className="couple-plaque-heading">
          <p className="section-kicker">Kedua Mempelai</p>
          <h2><span>The Bride</span><i>&amp;</i><span>The Groom</span></h2>
          <p>Dipertemukan dalam cinta, disatukan dalam ikatan suci.</p>
        </header>

        <article className="couple-ornate-plaque">
          <span className="plaque-flourish plaque-flourish-left" aria-hidden="true">❦</span>
          <span className="plaque-flourish plaque-flourish-right" aria-hidden="true">❦</span>
          <div className="plaque-greeting">
            <p>{WEDDING.coverQuote}</p>
          </div>
          <div className="plaque-people">
            {people.map((person, index) => (
              <Fragment key={person.role}>
                {index === 1 && (
                  <div className="plaque-ampersand plaque-monogram" aria-hidden="true">
                    <span>{brideInitial}</span><i>&amp;</i><span>{groomInitial}</span>
                  </div>
                )}
                <div className="plaque-person">
                  <div className="plaque-photo-frame">
                    <img className="plaque-person-photo" src={person.photo} alt={person.alt} width="1100" height="1650" loading="lazy" decoding="async" />
                    <span className="plaque-photo-ornament" aria-hidden="true">❦</span>
                  </div>
                  <small>{person.role}</small>
                  <h3 className="plaque-groom-name">{person.full}</h3>
                  <p className="plaque-parents">{person.desc}</p>
                  {person.instagram && (
                    <a href={person.instagram} target="_blank" rel="noreferrer" className="plaque-social">Instagram ↗</a>
                  )}
                </div>
              </Fragment>
            ))}
          </div>

        </article>

        <SectionIllustration variant="couple" />
      </div>
    </section>
  )
}

/* ================= AYAT ================= */
function Ayah() {
  return (
    <section id="ayat" className="editorial-ayah">
      <header className="ayah-intro">
        <p className="section-kicker">QS. Ar-Rum · Ayat 21</p>
        <h2>Tentang Cinta dan Ketenangan</h2>
        <p className="ayah-lead">Di antara sekian banyak tanda kebesaran-Nya, Allah mempertemukan dua hati untuk saling menenangkan dan menyayangi:</p>
      </header>
      <p className="ayah-arabic" lang="ar" dir="rtl">{WEDDING.ayah.arabic}</p>
      <span className="ayah-divider" aria-hidden="true" />
      <div className="ayah-translation">
        <blockquote>{WEDDING.ayah.text}</blockquote>
        <cite>{WEDDING.ayah.ref}</cite>
      </div>
    </section>
  )
}


/* ================= COUNTDOWN ================= */
function CountdownDisplay() {
  const [t, setT] = useState(diffToWedding)
  useEffect(() => {
    const id = window.setInterval(() => setT(diffToWedding()), 1000)
    return () => window.clearInterval(id)
  }, [])
  const cells = [['Hari', t.hari], ['Jam', t.jam], ['Menit', t.menit], ['Detik', t.detik]]
  const isWeddingDay = t.hari === 0 && t.jam === 0 && t.menit === 0 && t.detik === 0
  if (isWeddingDay) return <p className="countdown-celebrate">Hari ini hari bahagia kami</p>
  return (
    <>
      <div className="countdown-line" aria-hidden="true">
        {cells.map(([label, value]) => (
          <div className="countdown-unit" key={label}>
            <strong key={value}>{String(value).padStart(2, '0')}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <p className="sr-only">Hari bahagia dimulai dalam {t.hari} hari {t.jam} jam {t.menit} menit.</p>
    </>
  )
}

function CountdownSection() {
  const [eventYear, eventMonth, eventDay] = WEDDING.date.slice(0, 10).split('-').map(Number)
  const firstWeekday = new Date(eventYear, eventMonth - 1, 1).getDay()
  const daysInMonth = new Date(eventYear, eventMonth, 0).getDate()
  const calendarDays = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  const monthName = new Date(eventYear, eventMonth - 1, 1).toLocaleDateString('id-ID', { month: 'long' })
  return (
    <section id="tanggal" className="editorial-countdown stationery-date-section section-pad text-center relative overflow-hidden">
      <div className="section-inner">
        <header className="date-card-heading">
          <h2><span>Hitung</span><strong>Mundur</strong></h2>
          <p>Menuju hari bahagia Rahayu &amp; Farhan</p>
        </header>

        <div className="countdown-ornate-frame">
          <i className="ornate-corner ornate-tl" aria-hidden="true">❦</i>
          <i className="ornate-corner ornate-tr" aria-hidden="true">❦</i>
          <i className="ornate-corner ornate-bl" aria-hidden="true">❦</i>
          <i className="ornate-corner ornate-br" aria-hidden="true">❦</i>
          <CountdownDisplay />
          <a href={WEDDING.saveDateUrl} target="_blank" rel="noreferrer" className="calendar-save-button" aria-label="Tambahkan tanggal pernikahan ke Google Calendar">
            <span aria-hidden="true">▣</span> Tambahkan ke Kalender
          </a>
        </div>

        <div className="calendar-stationery" aria-label={`Kalender ${monthName} ${eventYear}`}>
          <h3>{monthName}</h3>
          <span className="calendar-year" aria-hidden="true">{eventYear}</span>
          <div className="calendar-weekdays" aria-hidden="true">
            {['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="calendar-days">
            {calendarDays.map((day, index) => (
              <span key={`${day || 'blank'}-${index}`} className={day === eventDay ? 'is-wedding-day' : day ? '' : 'is-empty'}>
                {day || ''}
              </span>
            ))}
          </div>
        </div>
        <SectionIllustration variant="countdown" />
      </div>
    </section>
  )
}
/* ================= ACARA ================= */
function Events() {
  return (
    <section className="wedding-timeline-section section-pad">
      <div className="timeline-heading">
        <h2><span>Rangkaian</span><strong>Acara</strong></h2>
        <div className="timeline-date-divider">
          <i aria-hidden="true" />
          <time className="timeline-date" dateTime={WEDDING.date.slice(0, 10)}>{fmtDate(WEDDING.date)}</time>
          <i aria-hidden="true" />
        </div>
      </div>
      <img className="timeline-drapery" src={timelineDrapery} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <div className="timeline-flowers" aria-hidden="true">
        {['left', 'right'].map((side) => (
          <span key={side} className={`motion-flower motion-flower-${side}`}>
            {Array.from({ length: 6 }, (_, index) => <i key={index} style={{ '--petal-index': index }} />)}
          </span>
        ))}
      </div>
      <div className="timeline-paper">
        <div className="timeline-list">
          {WEDDING.schedule.map((item, index) => (
            <Reveal key={item.time} direction={index % 2 === 0 ? 'left' : 'right'} delay={index * .08} className="timeline-entry">
              <div className="timeline-icon-wrap"><TimelineIcon index={index} icon={item.icon} /></div>
              <div className="timeline-entry-copy">
                <time dateTime={item.time.match(/^\d{2}\.\d{2}$/) ? `${WEDDING.date.slice(0, 10)}T${item.time.replace('.', ':')}:00+07:00` : undefined}>{item.time} WIB</time>
                <h3>{item.title}</h3>
                {item.note && <small className="timeline-entry-meta">{item.note}</small>}
              </div>
            </Reveal>
          ))}
        </div>
        <div className="timeline-venue">
          <svg viewBox="0 0 360 92" aria-hidden="true">
            <path d="M8 75h344M22 75V58l24-13 24 13v17M34 75V61h24v14M82 75V42l32-22 32 22v33M96 75V48h36v27M104 48V36h20v12M160 75V55h40v20M166 55l14-13 14 13M216 75V47h52v28M222 47l20-18 20 18M232 75V57h20v18M280 75V60l25-15 25 15v15M289 75V62h32v13" />
            <path d="M4 82c45-7 82 8 124 0s77 7 118 0 72 5 110 0" />
          </svg>
        </div>
      </div>
    </section>
  )
}

function TimelineIcon({ index, icon }) {
  const drawings = [
    <><path key="a" d="M13 48V23h28v25M18 23l9-9 9 9M27 30v18M19 34h5M31 34h5" /><path key="b" d="M43 19c4-4 8 0 4 4-4 4-8-1-4-4ZM46 24v13M40 31h12M44 37l-5 11M48 37l5 11" /></>,
    <><circle key="a" cx="23" cy="31" r="11" /><circle key="b" cx="39" cy="31" r="11" /><path key="c" d="m18 19 5-7 5 7M34 19l5-7 5 7M16 45c8 5 24 5 32 0" /></>,
    <><circle key="a" cx="23" cy="18" r="6" /><circle key="b" cx="40" cy="18" r="6" /><path key="c" d="M14 49c1-15 3-23 9-23s8 8 9 23M31 49c1-15 3-23 9-23s8 8 10 23M24 32l7 6 8-6" /></>,
    <><rect key="a" x="11" y="20" width="42" height="29" rx="4" /><circle key="b" cx="32" cy="35" r="9" /><path key="c" d="M19 20l4-7h18l4 7M16 27h5M32 31v8M28 35h8" /></>,
  ]
  const iconIndex = { akad: 1, 'ramah-tamah': 2 }[icon] ?? index
  return <svg viewBox="0 0 64 64" aria-hidden="true">{drawings[iconIndex % drawings.length]}</svg>
}

/* ================= MAPS ================= */
function MapsSection() {
  return (
    <section id="lokasi" className="location-exclusive section-pad">
      <div className="location-exclusive-inner">
        <article className="location-map-card">
          <span className="location-map-pin" aria-hidden="true">
            <svg viewBox="0 0 24 24">
              <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
              <circle cx="12" cy="10" r="2.6" />
            </svg>
          </span>
          <p className="section-kicker">Lokasi Acara</p>
          <h2>{WEDDING.location}</h2>
          <i className="location-heading-ornament" aria-hidden="true">❦</i>
          <div className="location-route" aria-hidden="true"><i /><span>✦</span><i /></div>
          <p className="location-plaque-label">Alamat</p>
          <address className="location-plaque-address">{WEDDING.address}</address>
          <a href={WEDDING.mapsUrl} target="_blank" rel="noreferrer" className="location-map-button">
            Buka Google Maps <span aria-hidden="true">→</span>
          </a>
          <div className="location-map-scene">
            <SectionIllustration variant="location" />
          </div>
        </article>
      </div>
    </section>
  )
}

function QrSection() {
  return (
    <section className="location-qr-section section-pad">
      <div className="location-qr-inner">
        <header className="qr-section-heading">
          <p className="section-kicker">Petunjuk Arah</p>
          <h2>Pindai Lokasi</h2>
        </header>
        <div className="qr-location">
          <Suspense fallback={<span className="qr-loading" aria-hidden="true" />}>
            <LazyQRCode value={WEDDING.mapsUrl} size={180} level="H" bgColor="#fffdf8" fgColor="#3f2628" marginSize={2} />
          </Suspense>
        </div>
      </div>
    </section>
  )
}

/* ================= GALERI SLIDER ================= */
function Gallery() {
  const photos = GALLERY_PHOTOS
  const thumbs = GALLERY_THUMBS?.length === photos.length ? GALLERY_THUMBS : photos
  const [active, setActive] = useState(0)
  const [lightboxIndex, setLightboxIndex] = useState(null)
  const [showAll, setShowAll] = useState(false)
  const [nearGallery, setNearGallery] = useState(false)
  const [paused, setPaused] = useState(false)
  const thumbStripRef = useRef(null)
  const touchStartX = useRef(null)
  const viewAllRef = useRef(null)
  const closeGridRef = useRef(null)
  const sectionRef = useRef(null)

  const total = photos.length
  const show = (index) => setActive((index + total) % total)
  const moveLightbox = (step) => setLightboxIndex((current) => (current === null ? null : (current + step + total) % total))

  useEffect(() => {
    const element = sectionRef.current
    if (!element) return undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNearGallery(true)
        observer.disconnect()
      }
    }, { rootMargin: '700px 0px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (paused || lightboxIndex !== null || showAll || total < 2) return undefined
    const timer = window.setInterval(() => setActive((current) => (current + 1) % total), 4500)
    return () => window.clearInterval(timer)
  }, [paused, lightboxIndex, showAll, total])

  useEffect(() => {
    const strip = thumbStripRef.current
    const activeThumb = strip?.children?.[active]
    if (!strip || !activeThumb) return
    const targetLeft = activeThumb.offsetLeft - (strip.clientWidth - activeThumb.offsetWidth) / 2
    strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' })
  }, [active])

  useEffect(() => {
    if (!showAll) return
    closeGridRef.current?.focus()
  }, [showAll])

  useEffect(() => {
    if (lightboxIndex === null && !showAll) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (lightboxIndex !== null) setLightboxIndex(null)
        else { setShowAll(false); viewAllRef.current?.focus() }
      } else if (lightboxIndex !== null && event.key === 'ArrowRight') {
        setLightboxIndex((current) => (current === null ? null : (current + 1) % total))
      } else if (lightboxIndex !== null && event.key === 'ArrowLeft') {
        setLightboxIndex((current) => (current === null ? null : (current - 1 + total) % total))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [lightboxIndex, showAll, total])

  const handleTouchStart = (event) => { touchStartX.current = event.touches[0]?.clientX ?? null }
  const handleTouchEnd = (event) => {
    if (touchStartX.current === null) return
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current
    touchStartX.current = null
    if (Math.abs(delta) > 40) show(active + (delta < 0 ? 1 : -1))
  }

  const prevIndex = (active - 1 + total) % total
  const nextIndex = (active + 1) % total
  const progressPct = total > 0 ? ((active + 1) / total) * 100 : 0

  return (
    <section id="galeri" ref={sectionRef} className="section-pad theme-mist">
      <div className="section-inner">
        <p className="section-kicker text-center">Momen yang terabadikan</p>
        <h2 className="section-title mt-4 text-center">Galeri Kisah Kami</h2>
        <div
          className="gallery-slider mt-10"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div
            className="gallery-slider-frame"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {photos.map((src, i) => {
              const shouldMount = nearGallery || i === active || i === prevIndex || i === nextIndex
              return (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  className={`gallery-slide ${i === active ? 'is-active' : ''}`}
                  onClick={() => setLightboxIndex(i)}
                  aria-label={`Perbesar momen ${i + 1}`}
                  tabIndex={i === active ? 0 : -1}
                >
                  {shouldMount && (
                    <img
                      src={src}
                      alt={`Momen prewedding ${i + 1}`}
                      loading={nearGallery ? 'eager' : i === active ? 'eager' : 'lazy'}
                      decoding="async"
                    />
                  )}
                </button>
              )
            })}
            <div className="gallery-slider-shade" aria-hidden="true" />
            <div className="gallery-slider-caption">
              <span>Momen</span>
              <strong>{String(active + 1).padStart(2, '0')}</strong>
              <i>/ {String(total).padStart(2, '0')}</i>
            </div>
            <button type="button" className="gallery-slider-arrow is-prev" onClick={() => show(active - 1)} aria-label="Foto sebelumnya">&#8249;</button>
            <button type="button" className="gallery-slider-arrow is-next" onClick={() => show(active + 1)} aria-label="Foto berikutnya">&#8250;</button>
          </div>

          <div className="gallery-progress" aria-hidden="true">
            <span style={{ width: `${progressPct}%` }} />
          </div>

          <div className="gallery-thumbnails" ref={thumbStripRef} role="tablist" aria-label="Daftar foto galeri">
            {thumbs.map((src, i) => (
              <button
                type="button"
                key={`${src}-thumb-${i}`}
                role="tab"
                aria-selected={i === active}
                className={i === active ? 'is-active' : ''}
                onClick={() => show(i)}
                aria-label={`Pilih momen ${i + 1}`}
              >
                <img src={src} alt="" loading="eager" decoding="async" />
              </button>
            ))}
          </div>

          <div className="gallery-actions">
            <button ref={viewAllRef} type="button" className="gallery-view-all" onClick={() => setShowAll(true)}>
              Lihat Semua Foto ({total})
            </button>
          </div>
        </div>
        <SectionIllustration variant="gallery" />
      </div>

      {showAll && createPortal(
        <div className="modal-backdrop gallery-grid-backdrop" onClick={() => setShowAll(false)}>
          <div className="gallery-grid-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Semua foto galeri">
            <div className="gallery-grid-header">
              <div>
                <p className="section-kicker">Koleksi lengkap</p>
                <h3>{total} Momen Prewedding</h3>
              </div>
              <button ref={closeGridRef} type="button" className="gallery-modal-close" onClick={() => { setShowAll(false); viewAllRef.current?.focus() }} aria-label="Tutup galeri">&times;</button>
            </div>
            <div className="gallery-grid-body">
              {thumbs.map((src, i) => (
                <button
                  type="button"
                  key={`grid-${src}-${i}`}
                  className={`gallery-grid-tile ${i === active ? 'is-active' : ''}`}
                   onClick={() => {
                     setActive(i)
                     setShowAll(false)
                     setLightboxIndex(i)
                   }}

                  aria-label={`Buka foto ${i + 1}`}
                >
                  <img src={src} alt={`Momen prewedding ${i + 1}`} loading="eager" decoding="async" />
                  <span>{String(i + 1).padStart(2, '0')}</span>
                </button>
              ))}
            </div>
          </div>
        </div>, document.body)}

      {lightboxIndex !== null && createPortal(

        <div
          className="modal-backdrop gallery-lightbox"
          onClick={() => setLightboxIndex(null)}
          onTouchStart={(event) => { touchStartX.current = event.touches[0]?.clientX ?? null }}
          onTouchEnd={(event) => {
            if (touchStartX.current === null) return
            const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current
            touchStartX.current = null
            if (Math.abs(delta) > 40) moveLightbox(delta < 0 ? 1 : -1)
          }}
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ${lightboxIndex + 1} dari ${total}`}
        >
          <button type="button" className="gallery-lightbox-close" onClick={() => setLightboxIndex(null)} aria-label="Tutup pratinjau">&times;</button>
          <button
            type="button"
            className="gallery-lightbox-arrow is-prev"
            onClick={(event) => { event.stopPropagation(); moveLightbox(-1) }}
            aria-label="Foto sebelumnya"
          >&#8249;</button>
          <img
            src={photos[lightboxIndex]}
            alt={`Momen prewedding ${lightboxIndex + 1}`}
            className="gallery-lightbox-image"
            onClick={(event) => event.stopPropagation()}
          />
          <button
            type="button"
            className="gallery-lightbox-arrow is-next"
            onClick={(event) => { event.stopPropagation(); moveLightbox(1) }}
            aria-label="Foto berikutnya"
          >&#8250;</button>
          <div className="gallery-lightbox-counter" onClick={(event) => event.stopPropagation()}>
            {String(lightboxIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </div>
         </div>, document.body)}
     </section>

  )
}

/* ================= LOVE GIFT ================= */
function Gift() {
  const [copied, setCopied] = useState(null)
  const [copyError, setCopyError] = useState(null)
  const [showQris, setShowQris] = useState(false)
  const copyGift = async (value, key) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value)
      } else {
        const area = document.createElement('textarea')
        area.value = value
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        const ok = document.execCommand('copy')
        document.body.removeChild(area)
        if (!ok) throw new Error('copy failed')
      }
      setCopyError(null)
      setCopied(key)
      window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 1800)
    } catch {
      setCopied(null)
      setCopyError(key)
      window.setTimeout(() => setCopyError((current) => (current === key ? null : current)), 2200)
    }
  }
  const copyLabel = (key, defaultLabel = 'Salin nomor') => (
    copied === key ? 'Tersalin ✓' : copyError === key ? 'Gagal menyalin' : defaultLabel
  )
  const ewallets = WEDDING.giftEwallets || []
  const qris = WEDDING.giftQris
  return (
    <section className="editorial-gift section-pad text-center">
      <div className="section-inner">
      <p className="section-kicker text-[#dfc28b]">Tanda kasih</p>
      <h2 className="font-display text-5xl md:text-6xl mt-3 text-white">Hadiah Pernikahan</h2>
      <p className="mt-4 text-sm text-white/55 max-w-lg mx-auto">Doa dan kehadiran Anda adalah hadiah terindah. Namun, bila ingin memberikan tanda kasih, dapat melalui:</p>
      <div className="gift-editorial-card max-w-lg mx-auto mt-8">
        <div className="flex justify-between items-center">
          <div className="text-left">
            <p className="text-xs tracking-[0.2em] uppercase text-[var(--gold)]">Transfer</p>
            <p className="mt-1 font-semibold" style={{ color: 'var(--accent)' }}>{WEDDING.shortName}</p>
          </div>

        </div>
        <div className="mt-4 text-left space-y-2 border-t pt-4" style={{ borderColor: 'var(--accent-soft)' }}>
          {WEDDING.giftRegistry.map((g, i) => {
            const accountNumber = g.value.split(' ')[0]
            return (
              <div key={i} className="gift-row">
                <div><p className="text-xs opacity-60">{g.title}</p><p className="text-sm font-medium mt-1">{g.value}</p></div>
                <button type="button" onClick={() => copyGift(accountNumber, `bank-${i}`)} className={`copy-button${copied === `bank-${i}` ? ' is-copied' : copyError === `bank-${i}` ? ' is-error' : ''}`} aria-live="polite">{copyLabel(`bank-${i}`)}</button>
              </div>
            )
          })}
        </div>

        {ewallets.length > 0 && (
          <div className="gift-ewallets">
            <p className="gift-subhead">E-Wallet</p>
            {ewallets.map((w, i) => {
              const key = `ewallet-${i}`
              const number = String(w.number || '').replace(/\s+/g, '')
              return (
                <div key={key} className="gift-row">
                  <div><p className="text-xs opacity-60">{w.name}</p><p className="text-sm font-medium mt-1">{w.number}</p></div>
                  <div className="gift-row-actions">
                    {number && <button type="button" onClick={() => copyGift(number, key)} className={`copy-button${copied === key ? ' is-copied' : copyError === key ? ' is-error' : ''}`} aria-live="polite">{copyLabel(key, 'Salin')}</button>}
                    {w.url && <a href={w.url} target="_blank" rel="noreferrer" className="gift-open">Buka E-Wallet</a>}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {qris && (
          <div className="gift-qris">
            <button type="button" className="gift-open" onClick={() => setShowQris((value) => !value)} aria-expanded={showQris}>
              {showQris ? 'Tutup QRIS' : 'Buka QRIS'}
            </button>
            {showQris && (
              <div className="gift-qris-panel">
                {qris.image
                  ? <img src={qris.image} alt={`QRIS ${qris.merchant || WEDDING.shortName}`} loading="lazy" decoding="async" />
                  : qris.payload && (
                    <Suspense fallback={<span className="qr-loading" aria-hidden="true" />}>
                      <LazyQRCode value={qris.payload} size={200} level="M" bgColor="#fffdf8" fgColor="#3f2628" marginSize={2} />
                    </Suspense>
                  )}
                {qris.merchant && <p>{qris.merchant}</p>}
              </div>
            )}
          </div>
        )}

      </div>
      <SectionIllustration variant="gift" />
      </div>
    </section>
  )
}

/* ================= UCAPAN & DOA ================= */
const MAX_WISH_PER_GUEST = 2
const WISH_COOLDOWN_SECONDS = 30
const WISH_PAGE_SIZE = 10

const WishCard = memo(function WishCard({ wish, status, isNew }) {
  const [expanded, setExpanded] = useState(false)
  const [isLong, setIsLong] = useState(false)
  const messageRef = useRef(null)
  const createdAt = wish.created_at
    ? new Date(wish.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })
    : null

  useEffect(() => {
    if (expanded) return undefined
    const el = messageRef.current
    if (!el) return undefined
    const check = () => setIsLong(el.scrollHeight > el.clientHeight + 2 || (wish.pesan?.length ?? 0) > 150)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [wish.pesan, expanded])

  return (
    <div className={`wish-card wish-enter${isNew ? ' is-new' : ''}`}>
      <span className="wish-avatar" aria-hidden="true">{wish.nama?.trim()?.[0]?.toUpperCase() || '?'}</span>
      <div className="wish-body">
        <div className="wish-top">
          <p className="wish-name">{wish.nama}</p>
          {createdAt && <time className="wish-date" dateTime={wish.created_at}>{createdAt}</time>}
        </div>
        {status && (
          <span className={`wish-status ${status === 'hadir' ? 'is-present' : 'is-absent'}`}>
            {status === 'hadir' ? 'InsyaAllah hadir' : 'Berhalangan hadir'}
          </span>
        )}
        <p ref={messageRef} className={`wish-message${!expanded && isLong ? ' is-clamped' : ''}`}>“{wish.pesan}”</p>
        {isLong && (
          <button type="button" className="wish-toggle" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded}>
            {expanded ? 'Tutup' : 'Baca selengkapnya'}
          </button>
        )}
      </div>
    </div>
  )
})

function WishSection({ guest, token }) {
  const [nama, setNama] = useState(guest || '')
  const [pesan, setPesan] = useState('')
  const [hadir, setHadir] = useState('')
  const [wishes, setWishes] = useState([])
  const [totalWishes, setTotalWishes] = useState(null)
  const [page, setPage] = useState(0)
  const [loadingMoreWishes, setLoadingMoreWishes] = useState(false)
  const [wishFilter, setWishFilter] = useState('semua')
  const [wishOrder, setWishOrder] = useState('baru')
  const [attendance, setAttendance] = useState({})
  const [sending, setSending] = useState(false)
  const sendingRef = useRef(false)
  const [wishMsg, setWishMsg] = useState(null) // {ok,text}
  const [fieldErrors, setFieldErrors] = useState({})
  const [cooldown, setCooldown] = useState(0)
  const [newWishId, setNewWishId] = useState(null)
  const newWishTimerRef = useRef(null)
  const wishIdsRef = useRef(new Set())
  const pageRef = useRef(0)

  const wishesScrollRef = useRef(null)

  useEffect(() => {
    pageRef.current = page
    wishIdsRef.current = new Set(wishes.map((item) => item.id))
  }, [wishes, page])

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const id = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000)
    return () => window.clearTimeout(id)
  }, [cooldown])

  useEffect(() => () => window.clearTimeout(newWishTimerRef.current), [])

  const clearError = (key) => {
    setFieldErrors((current) => {
      if (!current[key]) return current
      const next = { ...current }
      delete next[key]
      return next
    })
  }

  const highlightWish = (id) => {
    setNewWishId(id)
    window.clearTimeout(newWishTimerRef.current)
    newWishTimerRef.current = window.setTimeout(() => setNewWishId(null), 5000)
  }

  const scrollToWishes = () => {
    window.requestAnimationFrame(() => wishesScrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  useEffect(() => {
    let supabase
    let channel
    let cancelled = false
    getSupabase().then((client) => {
      if (!client || cancelled) return
      supabase = client
      supabase.from('ucapan').select('*').order('created_at', { ascending: false }).limit(WISH_PAGE_SIZE)
        .then(({ data, error }) => {
          if (cancelled || error || !data) return
          setWishes(data)
        })
      supabase.from('ucapan').select('id', { count: 'exact', head: true })
        .then(({ count }) => {
          if (!cancelled && typeof count === 'number') setTotalWishes(count)
        })

      channel = supabase.channel('ucapan-live')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ucapan' }, ({ new: wish }) => {
          if (wishIdsRef.current.has(wish.id)) return
          wishIdsRef.current.add(wish.id)
          setTotalWishes((current) => (current === null ? current : current + 1))
          if (pageRef.current !== 0) return
          setWishes((current) => (current.some((item) => item.id === wish.id) ? current : [wish, ...current].slice(0, WISH_PAGE_SIZE)))
        })
        .subscribe()
    })
    return () => { cancelled = true; if (supabase && channel) supabase.removeChannel(channel) }
  }, [])

  const goToPage = async (nextPage) => {
    if (nextPage < 0 || loadingMoreWishes || nextPage === page) return
    setLoadingMoreWishes(true)
    const supabase = await getSupabase()
    if (supabase) {
      const from = nextPage * WISH_PAGE_SIZE
      const { data, error } = await supabase
        .from('ucapan')
        .select('*')
        .order('created_at', { ascending: false })
        .range(from, from + WISH_PAGE_SIZE - 1)
      if (!error && data && data.length > 0) {
        setWishes(data)
        setPage(nextPage)
        scrollToWishes()
      }
    }
    setLoadingMoreWishes(false)
  }

  const send = async (e) => {
    e.preventDefault()
    const nm = nama.trim().slice(0, 60)
    const msg = pesan.trim().slice(0, 300)
    const errors = {}
    if (!nm) errors.nama = 'Nama wajib diisi.'
    if (!hadir) errors.hadir = 'Pilih salah satu konfirmasi kehadiran.'
    if (!msg) errors.pesan = 'Ucapan dan doa wajib diisi.'
    else if (pesan.trim().length > 300) errors.pesan = 'Ucapan maksimal 300 karakter.'
    setFieldErrors(errors)
    setWishMsg(null)
    if (Object.keys(errors).length > 0) return

    if (sendingRef.current || cooldown > 0) return
    sendingRef.current = true
    const supabase = await getSupabase()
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
        let insertWish = await supabase.from('ucapan').insert({ nama: nm, pesan: msg, status: hadir || null }).select('*').single()
        if (insertWish.error?.code === '42703') insertWish = await supabase.from('ucapan').insert({ nama: nm, pesan: msg }).select('*').single()
        const { data: insertedWish, error } = insertWish
        if (error) throw error
        setWishes((current) => current.some((item) => item.id === insertedWish.id)
          ? current
          : [insertedWish, ...current].slice(0, WISH_PAGE_SIZE))
        setPage(0)
        if (!wishIdsRef.current.has(insertedWish.id)) {
          wishIdsRef.current.add(insertedWish.id)
          setTotalWishes((current) => (current === null ? current : current + 1))
        }
        highlightWish(insertedWish.id)
        scrollToWishes()

        if (hadir) setAttendance((current) => ({ ...current, [nm.toLowerCase()]: hadir }))

        setWishMsg({ ok: true, text: 'Ucapan terkirim dan langsung tampil. Terima kasih.' })
        setCooldown(WISH_COOLDOWN_SECONDS)
        setNama('')
        setPesan('')
        setHadir('')
      } catch (err) {
        setWishMsg({ ok: false, text: 'Gagal mengirim: ' + err.message })
      }
      setSending(false)
    }
    window.setTimeout(() => { sendingRef.current = false }, 1000)
    if (!supabase) {
      const localWish = { id: `local-${Date.now()}`, nama: nm, pesan: msg, status: hadir || null, created_at: new Date().toISOString() }
      setWishes((w) => [localWish, ...w].slice(0, WISH_PAGE_SIZE))
      setPage(0)
      setTotalWishes((current) => (current === null ? current : current + 1))
      highlightWish(localWish.id)
      scrollToWishes()
      setPesan('')
      setHadir('')
      setCooldown(WISH_COOLDOWN_SECONDS)
      setWishMsg({ ok: true, text: 'Ucapan terkirim dan langsung tampil. Terima kasih.' })
    }
  }

  const input = 'guestbook-input w-full'
  const charCount = pesan.length
  const counterClass = charCount >= 300 ? 'is-max' : charCount >= 240 ? 'is-warn' : ''
  const submitLabel = sending ? 'Mengirim…' : cooldown > 0 ? `Tunggu ${cooldown} detik` : 'Kirim Ucapan'
  const pagePool = wishes
  const wishesWithStatus = pagePool.map((wish) => ({
    wish,
    status: wish.status || attendance[wish.nama?.trim().toLowerCase()],
  }))
  const visibleWishes = wishesWithStatus.filter((item) => wishFilter === 'semua' || item.status === wishFilter)
  const sortedWishes = wishOrder === 'baru' ? visibleWishes : [...visibleWishes].reverse()
  const totalPages = totalWishes !== null ? Math.max(1, Math.ceil(totalWishes / WISH_PAGE_SIZE)) : null
  const hasNextPage = totalPages !== null ? page + 1 < totalPages : wishes.length === WISH_PAGE_SIZE
  const countLabel = totalWishes ?? wishes.length
  return (
    <section id="ucapan" className="guestbook-section section-pad">
      <div className="section-inner">
        <div className="text-center guestbook-intro">
          <p className="section-kicker">Buku tamu</p>
          <h2 className="section-title mt-4">Ucapan &amp; Doa</h2>
          <span className="guestbook-ornament" aria-hidden="true"><i />❦<i /></span>
          <p className="guestbook-intro-lead">Tuliskan doa terbaik untuk mengiringi langkah baru kami.</p>
          <p className="guestbook-intro-note">Konfirmasi kehadiranmu di bawah ya</p>
          <div className="guestbook-count mt-6"><span>♡</span> {countLabel} ucapan penuh kasih</div>
        </div>

        <div className="guestbook-layout">
          <form onSubmit={send} className="guestbook-form" noValidate>
            <div className="guestbook-form-heading">
              <span className="guestbook-feather" aria-hidden="true">✦</span>
              <div>
                <p className="guestbook-form-title">Tinggalkan Ucapan</p>
                <p className="guestbook-form-desc">Kehadiran dan doa Anda sangat berarti bagi kami.</p>
              </div>
            </div>
            <label className="guestbook-field">
              <span>Nama Anda</span>
              <input
                className={`${input}${fieldErrors.nama ? ' has-error' : ''}`}
                placeholder="Tuliskan nama lengkap"
                maxLength={60}
                value={nama}
                onChange={(e) => { setNama(e.target.value); clearError('nama') }}
                autoComplete="name"
                autoCapitalize="words"
                inputMode="text"
                aria-required="true"
                aria-invalid={Boolean(fieldErrors.nama)}
                aria-describedby={fieldErrors.nama ? 'wish-nama-error' : undefined}
              />
              {fieldErrors.nama && <p id="wish-nama-error" className="field-error">{fieldErrors.nama}</p>}
            </label>
            <fieldset className={`guestbook-field${fieldErrors.hadir ? ' has-error' : ''}`} aria-required="true">
              <legend>Konfirmasi Kehadiran <small>(Wajib)</small></legend>
              <div className="attendance-options">
                <button type="button" aria-pressed={hadir === 'hadir'} onClick={() => { setHadir('hadir'); clearError('hadir') }} className={hadir === 'hadir' ? 'selected' : ''}><span>✓</span> InsyaAllah Hadir</button>
                <button type="button" aria-pressed={hadir === 'tidak'} onClick={() => { setHadir('tidak'); clearError('hadir') }} className={hadir === 'tidak' ? 'selected' : ''}><span>×</span> Berhalangan</button>
              </div>
              {fieldErrors.hadir && <p id="wish-hadir-error" className="field-error" role="alert">{fieldErrors.hadir}</p>}
            </fieldset>
            <label className="guestbook-field">
              <span>Ucapan dan Doa</span>
              <div className="relative">
                <textarea
                  className={`${input} resize-none${fieldErrors.pesan ? ' has-error' : ''}`}
                  rows={5}
                  maxLength={300}
                  placeholder="Tuliskan pesan hangat untuk kedua mempelai…"
                  value={pesan}
                  onChange={(e) => { setPesan(e.target.value); clearError('pesan') }}
                  inputMode="text"
                  aria-required="true"
                  aria-invalid={Boolean(fieldErrors.pesan)}
                  aria-describedby={`wish-char-count${fieldErrors.pesan ? ' wish-pesan-error' : ''}`}
                />
                <small id="wish-char-count" className={`character-count ${counterClass}`}>{charCount}/300</small>
              </div>
              {fieldErrors.pesan && <p id="wish-pesan-error" className="field-error">{fieldErrors.pesan}</p>}
            </label>
            <button disabled={sending || cooldown > 0} className="guestbook-submit disabled:opacity-60">
              <span>{submitLabel}</span><i aria-hidden="true">→</i>
            </button>
            {wishMsg && <p role="status" aria-live="polite" className={`wish-alert alert-enter ${wishMsg.ok ? 'success' : 'error'}`}>{wishMsg.text}</p>}
          </form>

          <div className="guestbook-wishes">
            <div className="wishes-heading">
              <div>
                <p className="wishes-title">Doa dari Tamu</p>
                <p className="wishes-subtitle">Diperbarui secara langsung</p>
              </div>
              <span className="live-badge"><i /> Live</span>
            </div>

            <div className="wishes-toolbar">
              <div className="wish-filters" role="group" aria-label="Saring ucapan">
                {[['semua', 'Semua'], ['hadir', 'Hadir'], ['tidak', 'Berhalangan']].map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    className={`wish-filter${wishFilter === key ? ' is-active' : ''}`}
                    aria-pressed={wishFilter === key}
                    onClick={() => setWishFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="wish-sort"
                onClick={() => setWishOrder((order) => (order === 'baru' ? 'lama' : 'baru'))}
                aria-label="Ubah urutan ucapan"
              >
                {wishOrder === 'baru' ? 'Terbaru' : 'Terlama'} <span aria-hidden="true">{wishOrder === 'baru' ? '↓' : '↑'}</span>
              </button>
            </div>

            <div ref={wishesScrollRef} className="wishes-scroll">
              {pagePool.length === 0 && <div className="empty-wishes"><span>♡</span><p>Belum ada ucapan.<br />Jadilah yang pertama memberikan doa.</p></div>}
              {pagePool.length > 0 && sortedWishes.length === 0 && <div className="empty-wishes empty-wishes-compact"><span>♡</span><p>Belum ada ucapan dengan status ini di halaman ini.</p></div>}
              {sortedWishes.map(({ wish, status }, i) => (
                <WishCard key={wish.id || i} wish={wish} status={status} isNew={wish.id === newWishId} />
              ))}
              {(page > 0 || hasNextPage) && (
                <div className="wishes-pager">
                  <button type="button" className="wishes-pager-btn" disabled={page === 0 || loadingMoreWishes} onClick={() => goToPage(page - 1)}>← Lebih baru</button>
                  <span className="wishes-pager-info" aria-live="polite">Hal {page + 1}{totalPages ? ` dari ${totalPages}` : ''}</span>
                  <button type="button" className="wishes-pager-btn" disabled={!hasNextPage || loadingMoreWishes} onClick={() => goToPage(page + 1)}>{loadingMoreWishes ? 'Memuat…' : 'Lebih lama →'}</button>
                </div>
              )}
              {pagePool.length > 2 && <button type="button" className="wishes-back-top" onClick={scrollToWishes}>Kembali ke atas</button>}
            </div>
          </div>
        </div>
        <SectionIllustration variant="wishes" />
      </div>
    </section>
  )
}

/* ================= PENUTUP ================= */
function Closing() {
  return (
    <section className="editorial-closing text-white">
      <img src={WEDDING.heroPhoto} alt="Rahayu dan Farhan" loading="lazy" decoding="async" />
      <div className="closing-overlay" />
      <div className="closing-content">
      <p className="section-kicker text-[#dfc28b]">Dengan cinta dan syukur</p>
      <h2>Rahayu <i>&amp;</i> Farhan</h2>
      <p className="closing-thanks">{WEDDING.thankText}</p>
      <p className="font-display text-2xl md:text-3xl mt-7 italic leading-snug text-white">{WEDDING.closingAku}</p>
      <p className="font-arabic text-3xl mt-5 text-[#e5cd9f]">{WEDDING.hamdalah}</p>
      <SectionIllustration variant="closing" />
      </div>
    </section>
  )
}

/* ================= FOOTER ================= */
function Footer() {
  return (
    <footer className="footer-section">
      <span className="footer-divider" aria-hidden="true"><i />❦<i /></span>
      <p className="footer-thanks">Terima kasih telah menjadi bagian dari cerita kami.</p>
      <p className="footer-names">{WEDDING.shortName}</p>
      <p className="footer-date">{fmtDate(WEDDING.date)}</p>
      {WEDDING.credit && <p className="footer-credit">{WEDDING.credit}</p>}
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
  const [hidden, setHidden] = useState(true)

  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const hero = document.getElementById('beranda')
      if (!hero) {
        setHidden(false)
        return
      }
      const rect = hero.getBoundingClientRect()
      setHidden(rect.bottom > window.innerHeight * 0.4)
    }
    const onScroll = () => { if (!raf) raf = window.requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const sections = NAV_ITEMS.map(([hash]) => document.querySelector(hash)).filter(Boolean)

    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
      if (visible) setActive(`#${visible.target.id}`)
    }, { rootMargin: '-30% 0px -55%', threshold: [0, .15, .5] })
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])
  const nav = (
    <nav className={`nav-glass fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-full px-2 py-2 ${hidden ? 'is-hidden' : ''}`} aria-hidden={hidden || undefined}>
      {NAV_ITEMS.map(([h, name], i) => (
        <a key={i} href={h} aria-current={active === h ? 'page' : undefined}
          tabIndex={hidden ? -1 : 0}
          onClick={(event) => {
            event.preventDefault()
            setActive(h)
            const target = document.querySelector(h)
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
          className={`nav-item px-3 py-2 rounded-full text-[var(--accent)] transition ${active === h ? 'is-active' : 'opacity-55'}`} aria-label={name}>
          <Icon name={name} />
        </a>
      ))}
    </nav>
  )
  return typeof document === 'undefined' ? nav : createPortal(nav, document.body)

}
