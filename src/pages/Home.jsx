import { lazy, Suspense, useEffect, useState } from 'react'
import Music from '../components/Music.jsx'
import { playWeddingMusic } from '../lib/musicController.js'
import { WEDDING } from '../lib/config.js'
import useGuest from '../lib/useGuest.js'
import closedInvitationCover from '../assets/cover/cover-opt.webp'

const loadInvitation = () => import('../components/InvitationContent.jsx')
const LazyInvitation = lazy(loadInvitation)

export default function Home() {
  const [open, setOpen] = useState(false)
  const { guest, token } = useGuest()
  const eventFinished = Date.now() > new Date(WEDDING.date).getTime() + (18 * 60 * 60 * 1000)
  const previewThanks = new URLSearchParams(window.location.search).get('after') === '1'

  useEffect(() => {
    document.body.classList.toggle('is-opened', open)
    return () => document.body.classList.remove('is-opened')
  }, [open])

  // Prefetch invitation chunk quietly while the guest reads the cover
  useEffect(() => {
    if (open || eventFinished || previewThanks) return undefined
    let cancelled = false
    const prefetch = () => { if (!cancelled) loadInvitation() }
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(prefetch, { timeout: 2500 })
      return () => { cancelled = true; window.cancelIdleCallback(id) }
    }
    const id = window.setTimeout(prefetch, 1500)
    return () => { cancelled = true; window.clearTimeout(id) }
  }, [open, eventFinished, previewThanks])

  if (eventFinished || previewThanks) return <ThankYou guest={guest} />

  return (
    <div className="min-h-screen bg-transparent text-[var(--ink)] relative">
      <Music hidden={!open} />
      {!open ? (
        <Splash onOpen={() => setOpen(true)} guest={guest} />
      ) : (
        <div className="page-enter">
          <Suspense fallback={<div className="min-h-[100svh] bg-[var(--bg)]" aria-busy="true" />}>
            <LazyInvitation guest={guest} token={token} />
          </Suspense>
        </div>
      )}
    </div>
  )
}

/* ================= SPLASH / COVER ================= */
function Splash({ onOpen, guest }) {
  const [opening, setOpening] = useState(false)
  const openEnvelope = () => {
    if (opening) return
    loadInvitation()
    playWeddingMusic()
    setOpening(true)
    window.setTimeout(onOpen, 850)
  }
  return (
    <div className={`closed-cover min-h-[100svh] ${opening ? 'is-opening' : ''}`}>
      <div className="closed-cover-stage" onClick={openEnvelope}>
        <img src={closedInvitationCover} alt="Amplop undangan pernikahan Rahayu dan Farhan" fetchPriority="high" />
        <div className="closed-cover-monogram" aria-hidden="true"><span>R</span><i>&amp;</i><span>F</span></div>
        <div className="closed-cover-title"><span>You&#39;re</span><strong>Invited</strong><small>An Intimate Wedding</small></div>
        <div className="closed-cover-actions">
          <div className="closed-cover-guest">
            <span>Dear,</span>
            <strong>{guest || 'Tamu Undangan'}</strong>
            <small>Mohon maaf apabila terdapat kesalahan penulisan nama atau gelar.</small>
          </div>
          <button
            type="button"
            onClick={(event) => { event.stopPropagation(); openEnvelope() }}
            disabled={opening}
            className="closed-cover-button"
          >
            Buka Undangan
          </button>
        </div>
      </div>
    </div>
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
      <div className="thank-you-content content-enter">
        <p className="eyebrow text-[#e4c98f]">Dengan hati penuh syukur</p>
        <h1 className="font-display text-5xl md:text-7xl mt-5">Terima Kasih</h1>
        <p className="font-esthetic text-gradient text-5xl md:text-7xl mt-3">{WEDDING.shortName}</p>
        <div className="ornament mt-5 text-[#d9bb80]">✦</div>
        <p className="mt-6 max-w-lg mx-auto leading-7 text-white/75">Kepada {guest || 'Bapak/Ibu/Saudara/i'}, terima kasih telah menjadi bagian dari hari bahagia kami. Kehadiran dan doa Anda adalah hadiah terindah bagi perjalanan baru kami.</p>
        <p className="font-display italic text-2xl mt-8 text-[#ead7b0]">Semoga kebahagiaan selalu menyertai kita semua.</p>
      </div>
    </main>
  )
}

