import { useState } from 'react'
import { WEDDING } from '../lib/config.js'
import { makeLink } from '../lib/csv.js'
import { DEFAULT_WA_TEMPLATE, fillWaTemplate, slugifyGuestName, formatGuestName } from '../lib/waTemplate.js'
import './Share.css'

export default function Share() {
  const [name, setName] = useState('')
  const [copied, setCopied] = useState('')
  const [error, setError] = useState('')

  const DUMMY_NAME = 'Tamu Undangan'
  const displayName = formatGuestName(name) || DUMMY_NAME
  const slug = slugifyGuestName(displayName)
  const link = makeLink(slug)
  const message = fillWaTemplate(DEFAULT_WA_TEMPLATE, displayName, link)

  const copyText = async (text, key) => {
    setError('')
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text)
      } else {
        const area = document.createElement('textarea')
        area.value = text
        area.setAttribute('readonly', '')
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        document.body.removeChild(area)
      }
      setCopied(key)
      window.setTimeout(() => setCopied((current) => (current === key ? '' : current)), 1800)
    } catch {
      setError('Gagal menyalin. Silakan salin manual.')
    }
  }

  const shareWhatsApp = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <main className="share-page">
      <div className="share-shell">
        <header className="share-header">
          <p className="share-kicker">Undangan Pernikahan</p>
          <h1 className="share-title">{WEDDING.shortName}</h1>
          <span className="share-divider" aria-hidden="true"><i />❦<i /></span>
          <p className="share-desc">Masukkan nama tamu untuk membuat link undangan personal dan pesan WhatsApp siap kirim.</p>
        </header>

        <section className="share-card">
          <label className="share-field">
            <span>Nama Tamu</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Contoh: Budi Santoso"
              className="share-input"
              autoComplete="off"
              maxLength={60}
            />
          </label>

          <div className="share-result">
            <p className="share-label">Link Undangan Personal</p>
            <div className="share-link-row">
              <code className="share-link">{link}</code>
              <button type="button" onClick={() => copyText(link, 'link')} className="share-btn is-primary">
                {copied === 'link' ? 'Tersalin ✓' : 'Salin Link'}
              </button>
            </div>
            <a href={link} target="_blank" rel="noreferrer" className="share-open-link">Buka undangan ini ↗</a>
          </div>

          <div className="share-result">
            <p className="share-label">Format Pesan WhatsApp</p>
            <pre className="share-message">{message}</pre>
            <div className="share-actions">
              <button type="button" onClick={() => copyText(message, 'message')} className="share-btn is-ghost">
                {copied === 'message' ? 'Tersalin ✓' : 'Salin Pesan'}
              </button>
              <button type="button" onClick={shareWhatsApp} className="share-btn is-wa">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.42 15.13L2 22l4.99-1.56A9.9 9.9 0 1 0 12.04 2Zm5.75 14.06c-.24.68-1.4 1.3-1.93 1.34-.5.05-1.12.2-3.6-.82-3.02-1.24-4.9-4.34-5.05-4.54-.15-.2-1.2-1.62-1.2-3.1 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .58.01.19.01.44-.07.68.52.25.6.85 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.75 1.24 1.62 2.01 1.11 1 2.05 1.3 2.34 1.45.29.15.46.13.63-.08.17-.2.73-.85.93-1.14.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.07.13.07.75-.17 1.43Z" /></svg>
                Share ke WhatsApp
              </button>
            </div>
          </div>

          {error && <p className="share-error" role="alert">{error}</p>}
        </section>
      </div>
    </main>
  )
}
