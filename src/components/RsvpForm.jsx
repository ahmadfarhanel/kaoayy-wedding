import { useState } from 'react'
import { WEDDING } from '../lib/config.js'
import { supabase } from '../supabaseClient.js'

// RSVP handler. If Supabase is configured -> persist to server (guest/token).
// Otherwise -> fall back to sending via WhatsApp.
export default function RsvpForm({ token }) {
  const [nama, setNama] = useState('')
  const [hadir, setHadir] = useState('')
  const [jumlah, setJumlah] = useState(1)
  const [ucapan, setUcapan] = useState('')
  const [done, setDone] = useState(false)
  const [err, setErr] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    const txt = `Halo, saya *${nama}*. Konfirmasi *${hadir === 'hadir' ? 'HADIR' : 'BERHALANGAN'}*${hadir === 'hadir' ? ` (${jumlah} orang)` : ''} untuk pernikahan ${WEDDING.shortName}.${ucapan ? `\nUcapan: ${ucapan}` : ''}`

    if (supabase) {
      try {
        await supabase.from('rsvp').insert({
          nama,
          status: hadir,
          jumlah_orang: hadir === 'hadir' ? jumlah : 0,
          ucapan,
          guest_token: token || null,
        })
        setDone(true)
      } catch {
        setErr('Gagal simpan. Kirim via WhatsApp dulu.')
        window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank')
      }
    } else {
      window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank')
      setDone(true)
    }
  }

  if (done) {
    return (
      <div className="text-center py-8">
        <div className="text-5xl mb-4">🌸</div>
        <p className="text-xl italic text-[var(--ink)]">Terima kasih, konfirmasi Anda tersimpan.</p>
        <p className="mt-2 text-sm opacity-70">Doa restu Anda sangat berarti bagi kami.</p>
      </div>
    )
  }

  const input = 'w-full px-4 py-3 border border-[var(--accent-soft)] rounded-full font-serif text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] transition-colors bg-white'
  return (
    <form onSubmit={submit} className="flex flex-col gap-4 max-w-md w-full">
      <input className={input} placeholder="Nama Anda" value={nama} onChange={(e) => setNama(e.target.value)} required />
      <select className={input} value={hadir} onChange={(e) => setHadir(e.target.value)} required>
        <option value="" disabled>Kehadiran Anda</option>
        <option value="hadir">Hadir</option>
        <option value="tidak">Berhalangan</option>
      </select>
      {hadir === 'hadir' && (
        <input className={input} type="number" min="1" value={jumlah} onChange={(e) => setJumlah(Number(e.target.value))} placeholder="Jumlah orang" />
      )}
      <textarea
        className="w-full px-4 py-3 border border-[var(--accent-soft)] rounded-2xl font-serif text-[var(--ink)] focus:outline-none focus:border-[var(--accent)] transition-colors bg-white resize-none"
        placeholder="Ucapan & doa untuk kedua mempelai"
        rows={3}
        value={ucapan}
        onChange={(e) => setUcapan(e.target.value)}
      />
      {err && <p className="text-sm text-red-500">{err}</p>}
      <button className="py-3 rounded-full bg-[var(--accent)] text-white tracking-[0.2em] uppercase text-sm hover:bg-[var(--gold)] transition-colors duration-300">
        Kirim Konfirmasi
      </button>
    </form>
  )
}
