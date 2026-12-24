import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

import Petals from './Petals.jsx'
import Reveal from './Reveal.jsx'
import SectionIllustration from './SectionIllustration.jsx'
import { WEDDING } from '../lib/config.js'
import { GALLERY_PHOTOS, GALLERY_THUMBS } from '../lib/gallery.js'
import { getSupabase } from '../lib/lazySupabase.js'
import timelineDrapery from '../assets/wedding-timeline-drapery-opt.webp'
import openedInvitationCover from '../assets/invitation-composition-opt.webp'
import bridePhoto from '../assets/bride-photo-opt.webp'
import groomPhoto from '../assets/groom-photo-opt.webp'


const LazyQRCode = lazy(() => import('qrcode.react').then(({ QRCodeSVG }) => ({ default: QRCodeSVG })))

const fmtDate = (iso) =>
  new Date(iso).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

/* ================= INVITATION LENGKAP ================= */
export default function Invitation({ guest, token }) {
  return (
    <>
      <Petals />
      <main className="invitation-main">
        {[
          <Hero key="h" guest={guest} />, <Couple key="c" />, <Ayah key="a" />,
          <MemorySlideshow key="ms" />, <CountdownSection key="t" />, <Events key="e" />,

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
  const weddingDate = new Date(WEDDING.date)
  return (
    <section id="beranda" className="opened-invitation-hero">
      <div className="opened-invitation-stage">
        <img src={openedInvitationCover} alt="Amplop terbuka pernikahan Rahayu dan Farhan" fetchPriority="high" />
        <div className="composition-card-copy">
          <small>An Intimate Wedding</small>
          <h1>Ayu</h1><i>&amp;</i><h1>Farhan</h1>
        </div>
        <div className="composition-date-medallion">
          <strong>{String(weddingDate.getDate()).padStart(2, '0')}</strong>
          <span>{weddingDate.toLocaleDateString('id-ID', { month: 'long' })}</span>
          <strong>{weddingDate.getFullYear()}</strong>
        </div>
        <div className="composition-monogram"><span>R</span><i>&amp;</i><span>F</span></div>
        <div className="opened-hero-guest"><span>Dengan penuh sukacita mengundang</span><strong>{guest || 'Tamu Undangan'}</strong></div>
      </div>
      <a href="#mempelai" className="opened-scroll-cue">Lihat undangan <span>↓</span></a>
      <SectionIllustration variant="welcome" className="hero-section-illustration" />
    </section>
  )
}

/* ================= SLIDESHOW KENANGAN ================= */
function MemorySlideshow() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const memories = GALLERY_PHOTOS.slice(0, 4)


  const captions = WEDDING.memoryCaptions || ['Awal dari cerita kami', 'Tumbuh dalam satu perjalanan', 'Menuju selamanya bersama']

  useEffect(() => {
    if (paused) return
    const id = window.setInterval(() => setIndex((current) => (current + 1) % memories.length), 7000)
    return () => window.clearInterval(id)
  }, [paused, memories.length])

  const move = (step) => setIndex((current) => (current + step + memories.length) % memories.length)
  return (
    <section className="memory-section section-pad text-white">
      <div className="section-inner">
        <div className="text-center mb-10">
          <p className="section-kicker text-[#dfc28b]">Jejak kenangan</p>
          <h2 className="font-display text-5xl md:text-6xl mt-3">Kisah Cinta Kami</h2>

        </div>
        <div className="memory-stage" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
            <figure key={index} className="slide-enter">
              <img src={memories[index]} alt={captions[index]} loading="lazy" decoding="async" />
              <figcaption><p>{captions[index]}</p></figcaption>
            </figure>
          <button type="button" onClick={() => { setPaused(true); move(-1) }} className="memory-arrow is-prev" aria-label="Kenangan sebelumnya">‹</button>
          <button type="button" onClick={() => { setPaused(true); move(1) }} className="memory-arrow is-next" aria-label="Kenangan berikutnya">›</button>

        </div>
        <div className="memory-progress">
          {memories.map((_, i) => <button key={i} onClick={() => setIndex(i)} className={i === index ? 'active' : ''} aria-label={`Lihat kenangan ${i + 1}`} />)}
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
            <span>Dalam perayaan yang hangat dan intim bersama orang-orang terkasih, kami mengundang Anda untuk hadir dan memberikan doa restu.</span>
          </div>
          <div className="plaque-people">
            <div className="plaque-person">
              <img className="plaque-person-photo" src={bridePhoto} alt="Rahayu, The Bride" width="1100" height="1650" loading="lazy" decoding="async" />
              <small>The Bride · Mempelai Wanita</small>
              <h3>{WEDDING.brideFull}</h3>
              <p>{WEDDING.brideDesc}</p>
            </div>
            <div className="plaque-ampersand">&amp;</div>
            <div className="plaque-person">
              <img className="plaque-person-photo" src={groomPhoto} alt="Farhan, The Groom" width="1100" height="1650" loading="lazy" decoding="async" />
              <small>The Groom · Mempelai Pria</small>
              <h3>{WEDDING.groomFull}</h3>
              <p>{WEDDING.groomDesc}</p>
            </div>
          </div>

          <div className="plaque-date">
            <span>Sabtu</span><strong>30</strong><span>Januari 2027</span>
          </div>
        </article>

        <p className="couple-plaque-note">Merupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir.</p>
        <SectionIllustration variant="couple" />
      </div>
    </section>
  )
}

/* ================= AYAT ================= */
function Ayah() {
  return (
    <section className="editorial-ayah">
      <span className="ayah-mark">“</span>
      <div><p className="section-kicker">Janji yang suci</p><blockquote>{WEDDING.ayah.text}</blockquote><cite>{WEDDING.ayah.ref}</cite></div>
      <div className="ayah-arabic-wrap">
        <span aria-hidden="true">❦</span>
        <p className="ayah-arabic">وَمِنْ كُلِّ شَيْءٍ خَلَقْنَا زَوْجَيْنِ</p>
        <span aria-hidden="true">❦</span>
      </div>
      <SectionIllustration variant="vow" />
    </section>
  )
}

/* ================= KISAH CINTA / STORY ================= */
function Story() {
  const [show] = useState(false)

  return (
    <section className="editorial-story story-text-only section-pad">
      <div className="story-copy">
        <p className="section-kicker">Kisah kami</p>
        <h2>{WEDDING.storyTitle}</h2>

      </div>
      <SectionIllustration variant="story" />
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
  const [eventYear, eventMonth, eventDay] = WEDDING.date.slice(0, 10).split('-').map(Number)
  const firstWeekday = new Date(eventYear, eventMonth - 1, 1).getDay()
  const daysInMonth = new Date(eventYear, eventMonth, 0).getDate()
  const calendarDays = [...Array(firstWeekday).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)]
  const monthName = new Date(eventYear, eventMonth - 1, 1).toLocaleDateString('id-ID', { month: 'long' })
  function diff() {
    const d = Math.max(0, new Date(WEDDING.date).getTime() - Date.now())
    return { hari: Math.floor(d / 86400000), jam: Math.floor(d / 3600000) % 24, menit: Math.floor(d / 60000) % 60, detik: Math.floor(d / 1000) % 60 }
  }
  useEffect(() => { const id = setInterval(() => setT(diff()), 1000); return () => clearInterval(id) }, [])
  const cells = [['Hari', t.hari], ['Jam', t.jam], ['Menit', t.menit], ['Detik', t.detik]]
  return (
    <section id="tanggal" className="editorial-countdown stationery-date-section section-pad text-center relative overflow-hidden">
      <div className="section-inner">
        <header className="date-card-heading">
          <h2><span>Counting</span><strong>Days</strong></h2>
          <p>Menuju hari bahagia Rahayu &amp; Farhan</p>
        </header>

        <div className="countdown-ornate-frame">
          <i className="ornate-corner ornate-tl" aria-hidden="true">❦</i>
          <i className="ornate-corner ornate-tr" aria-hidden="true">❦</i>
          <i className="ornate-corner ornate-bl" aria-hidden="true">❦</i>
          <i className="ornate-corner ornate-br" aria-hidden="true">❦</i>
          <div className="countdown-line" aria-label="Hitung mundur menuju hari pernikahan">
            {cells.map(([label, value]) => (
              <div className="countdown-unit" key={label}>
                <strong>{String(value).padStart(2, '0')}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
          <a href={WEDDING.saveDateUrl} target="_blank" rel="noreferrer" className="calendar-save-button">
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
          <p className="calendar-full-date">{fmtDate(WEDDING.date)}</p>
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
        <h2><span>Wedding</span><strong>Timeline</strong></h2>
        <p>Sabtu, 30 Januari 2027</p>
      </div>
      <img className="timeline-drapery" src={timelineDrapery} alt="" aria-hidden="true" decoding="async" />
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
              <div className="timeline-icon-wrap"><TimelineIcon index={index} /></div>
              <div className="timeline-entry-copy">
                <time>{item.time} WIB</time>
                <h3>{item.title}</h3>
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

function TimelineIcon({ index }) {
  const drawings = [
    <><path key="a" d="M13 48V23h28v25M18 23l9-9 9 9M27 30v18M19 34h5M31 34h5" /><path key="b" d="M43 19c4-4 8 0 4 4-4 4-8-1-4-4ZM46 24v13M40 31h12M44 37l-5 11M48 37l5 11" /></>,
    <><circle key="a" cx="23" cy="31" r="11" /><circle key="b" cx="39" cy="31" r="11" /><path key="c" d="m18 19 5-7 5 7M34 19l5-7 5 7M16 45c8 5 24 5 32 0" /></>,
    <><circle key="a" cx="23" cy="18" r="6" /><circle key="b" cx="40" cy="18" r="6" /><path key="c" d="M14 49c1-15 3-23 9-23s8 8 9 23M31 49c1-15 3-23 9-23s8 8 10 23M24 32l7 6 8-6" /></>,
    <><rect key="a" x="11" y="20" width="42" height="29" rx="4" /><circle key="b" cx="32" cy="35" r="9" /><path key="c" d="M19 20l4-7h18l4 7M16 27h5M32 31v8M28 35h8" /></>,
  ]
  return <svg viewBox="0 0 64 64" aria-hidden="true">{drawings[index % drawings.length]}</svg>
}

/* ================= MAPS ================= */
function MapsSection() {
  return (
    <section className="editorial-location section-pad">
      <div className="location-copy"><p className="section-kicker">Lokasi acara</p><h2>{WEDDING.location}</h2><p>{WEDDING.courtesy}</p><address>{WEDDING.address}</address>
      <a href={WEDDING.mapsUrl} target="_blank" rel="noreferrer" className="editorial-link">Buka Google Maps <span>→</span></a></div>
      <div className="location-qr"><div className="qr-location mx-auto">
        <Suspense fallback={<span className="qr-loading" aria-hidden="true" />}>
          <LazyQRCode value={WEDDING.mapsUrl} size={150} level="H" bgColor="#fffdf8" fgColor="#3f2628" marginSize={1} />
        </Suspense>
        <span className="qr-monogram">R&amp;F</span>
      </div>
      <p className="mt-3 text-[10px] uppercase tracking-[.2em] text-[var(--gold)]">Pindai untuk petunjuk arah</p>
      </div>
      <SectionIllustration variant="location" />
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
  const [paused, setPaused] = useState(false)
  const thumbStripRef = useRef(null)
  const touchStartX = useRef(null)

  const total = photos.length
  const show = (index) => setActive((index + total) % total)
  const moveLightbox = (step) => setLightboxIndex((current) => (current === null ? null : (current + step + total) % total))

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
    if (lightboxIndex === null && !showAll) return undefined
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (lightboxIndex !== null) setLightboxIndex(null)
        else setShowAll(false)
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
    <section id="galeri" className="section-pad theme-mist">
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
              const shouldMount = i === active || i === prevIndex || i === nextIndex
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
                      loading={i === active ? 'eager' : 'lazy'}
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
                <img src={src} alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>

          <div className="gallery-actions">
            <button type="button" className="gallery-view-all" onClick={() => setShowAll(true)}>
              Lihat Semua Foto ({total})
            </button>
          </div>
        </div>
        <SectionIllustration variant="gallery" />
      </div>

      {showAll && (
        <div className="modal-backdrop gallery-grid-backdrop" onClick={() => setShowAll(false)}>
          <div className="gallery-grid-modal" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="Semua foto galeri">
            <div className="gallery-grid-header">
              <div>
                <p className="section-kicker">Koleksi lengkap</p>
                <h3>{total} Momen Prewedding</h3>
              </div>
              <button type="button" className="gallery-modal-close" onClick={() => setShowAll(false)} aria-label="Tutup galeri">&times;</button>
            </div>
            <div className="gallery-grid-body">
              {thumbs.map((src, i) => (
                <button
                  type="button"
                  key={`grid-${src}-${i}`}
                  className={`gallery-grid-tile ${i === active ? 'is-active' : ''}`}
                  onClick={() => {
                    setActive(i)
                    setLightboxIndex(i)
                  }}
                  aria-label={`Buka foto ${i + 1}`}
                >
                  <img src={src} alt={`Momen prewedding ${i + 1}`} loading="lazy" decoding="async" />
                  <span>{String(i + 1).padStart(2, '0')}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {lightboxIndex !== null && (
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
        </div>
      )}
    </section>
  )
}

/* ================= LOVE GIFT ================= */
function Gift() {

  const [copied, setCopied] = useState(null)
  const copyGift = async (value, index) => {
    await navigator.clipboard.writeText(value)
    setCopied(index)
    window.setTimeout(() => setCopied(null), 1800)
  }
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
                <button type="button" onClick={() => copyGift(accountNumber, i)} className="copy-button">{copied === i ? 'Tersalin ✓' : 'Salin nomor'}</button>
              </div>
            )
          })}
        </div>

      </div>
      <SectionIllustration variant="gift" />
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
  const [hasMoreWishes, setHasMoreWishes] = useState(true)
  const [loadingMoreWishes, setLoadingMoreWishes] = useState(false)
  const [attendance, setAttendance] = useState({})
  const [sending, setSending] = useState(false)
  const sendingRef = useRef(false)
  const [wishMsg, setWishMsg] = useState(null) // {ok,text}

  const wishesScrollRef = useRef(null)

  useEffect(() => {
    let supabase
    let channel
    let cancelled = false
    getSupabase().then((client) => {
      if (!client || cancelled) return
      supabase = client
      supabase.from('ucapan').select('*').order('created_at', { ascending: false }).range(0, 9)
        .then(({ data, error }) => {
          if (cancelled || error || !data) return
          setWishes(data)
          setHasMoreWishes(data.length === 10)
        })

      channel = supabase.channel('ucapan-live')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ucapan' }, ({ new: wish }) => {
          setWishes((current) => current.some((item) => item.id === wish.id) ? current : [wish, ...current].slice(0, 50))
        })
        .subscribe()
    })
    return () => { cancelled = true; if (supabase && channel) supabase.removeChannel(channel) }
  }, [])

  const loadMoreWishes = async () => {
    if (loadingMoreWishes || !hasMoreWishes) return
    setLoadingMoreWishes(true)
    const supabase = await getSupabase()
    const { data, error } = await supabase.from('ucapan').select('*').order('created_at', { ascending: false }).range(wishes.length, wishes.length + 9)
    if (!error && data) {
      setWishes((current) => [...current, ...data.filter((item) => !current.some((existing) => existing.id === item.id))])
      setHasMoreWishes(data.length === 10)
    }
    setLoadingMoreWishes(false)
  }

  const send = async (e) => {

    e.preventDefault()
    const nm = nama.trim().slice(0, 60)
    const msg = pesan.trim().slice(0, 300)
    setWishMsg(null)
    if (!nm || !msg) return

    if (sendingRef.current) return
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
          : [insertedWish, ...current].slice(0, 50))
        window.requestAnimationFrame(() => wishesScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' }))

        if (hadir) {
          setAttendance((current) => {
            const next = { ...current, [nm.toLowerCase()]: hadir }
            window.localStorage.setItem('wedding-attendance', JSON.stringify(next))
            return next
          })
          if (token) {
            const r = await supabase.from('rsvp').insert({ nama: nm, status: hadir, jumlah_orang: 1, ucapan: msg, guest_token: token })
            if (r.error) throw r.error
          }
        }

        setWishMsg({ ok: true, text: 'Ucapan terkirim dan langsung tampil. Terima kasih 🙏' })
      } catch (err) {
        setWishMsg({ ok: false, text: 'Gagal mengirim: ' + err.message })

      }
      setSending(false)
    }
    window.setTimeout(() => { sendingRef.current = false }, 1000)
    if (!supabase) {

      setWishes((w) => [{ nama: nm, pesan: msg, created_at: new Date().toISOString() }, ...w])
      window.requestAnimationFrame(() => wishesScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' }))
    }
    setPesan('')
  }

  const input = 'guestbook-input w-full px-4 py-3.5 text-sm'
  return (
    <section id="ucapan" className="guestbook-section section-pad">
      <div className="section-inner">
        <div className="text-center max-w-2xl mx-auto">
          <p className="section-kicker">Buku tamu</p>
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
            {wishMsg && <p className={`wish-alert alert-enter ${wishMsg.ok ? 'success' : 'error'}`}>{wishMsg.text}</p>}
          </form>

           <div className="guestbook-wishes">
             <div className="wishes-heading"><div><p className="font-display text-2xl text-[var(--accent)]">Doa dari Tamu</p><p className="text-xs opacity-45 mt-1">Diperbarui secara langsung</p></div><span className="live-badge"><i /> Live</span></div>

            <div ref={wishesScrollRef} className="wishes-scroll">
              {wishes.map((w, i) => (
                <div key={w.id || i} className="wish-card wish-enter p-5 text-left flex gap-3">
                  <span className="wish-avatar">{w.nama?.trim()?.[0]?.toUpperCase() || '?'}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-3"><p className="font-semibold text-[var(--accent)]">{w.nama}</p>{w.created_at && <time className="text-[10px] opacity-40">{new Date(w.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</time>}</div>
                    {(w.status || attendance[w.nama?.trim().toLowerCase()]) && <span className="mt-1 inline-block text-[10px] font-semibold uppercase tracking-wider text-[var(--gold)]">{(w.status || attendance[w.nama.trim().toLowerCase()]) === 'hadir' ? 'InsyaAllah hadir' : 'Berhalangan hadir'}</span>}
                    <p className="mt-2 text-sm leading-6 opacity-75 break-words">“{w.pesan}”</p>

                  </div>
                </div>
              ))}
               {wishes.length === 0 && <div className="empty-wishes"><span>♡</span><p>Belum ada ucapan.<br />Jadilah yang pertama memberikan doa.</p></div>}
               {hasMoreWishes && wishes.length > 0 && <button type="button" onClick={loadMoreWishes} className="load-more-wishes">{loadingMoreWishes ? 'Memuat…' : 'Lihat ucapan sebelumnya'}</button>}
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
      <img src={WEDDING.heroPhoto} alt="Rahayu dan Farhan" loading="lazy" />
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
    <footer className="pb-24 pt-6 text-center text-xs opacity-60">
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
  const nav = (
    <nav className="nav-glass fixed bottom-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-full px-2 py-2">
      {NAV_ITEMS.map(([h, name], i) => (
        <a key={i} href={h} aria-current={active === h ? 'page' : undefined}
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
