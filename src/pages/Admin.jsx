import { useCallback, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../supabaseClient.js'
import { parseGuestCsv, downloadCsv, makeLink } from '../lib/csv.js'
import { WEDDING } from '../lib/config.js'
import Login from '../components/Login.jsx'
import AdminGate, { ADMIN_PASSWORD } from '../components/AdminGate.jsx'
import './Admin.css'

// ===== COMMITTEE PANEL =====
// 1) Upload guest CSV (nama,no_wa) -> save into `tamu` table, then generate
//    a unique `token` column per guest + `link` (contains ?to=TOKEN).
// 2) View guest list + RSVP status.
// 3) Export links & status to CSV.

// Convert a guest name into a URL slug: "Budi Santoso" -> "budi-santoso"
function normalizePhone(value) {
  const digits = String(value || '').replace(/[^0-9]/g, '')
  if (digits.startsWith('0')) return `62${digits.slice(1)}`
  if (digits.startsWith('8')) return `62${digits}`
  return digits
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '') // buang simbol, angka tetap
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'tamu'
}

const DEFAULT_WA_TEMPLATE = `Assalamu’alaikum Warahmatullahi Wabarakatuh.

Kepada Yth. Bapak/Ibu/Saudara/i {nama},

Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami:

Rahayu & Farhan
Sabtu, 30 Januari 2027
Leuwi Asri, Garut

Detail acara dan undangan digital dapat dibuka melalui tautan berikut: {link}

Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Atas kehadiran dan doa restunya, kami ucapkan terima kasih.

Wassalamu’alaikum Warahmatullahi Wabarakatuh.`

export default function Admin() {
  const [tamu, setTamu] = useState([])
  const [allUcapan, setAllUcapan] = useState([])
  const [allRsvp, setAllRsvp] = useState([])
  const [loading, setLoading] = useState(false)
  const [manualName, setManualName] = useState('')
  const [manualPhone, setManualPhone] = useState('')
  const [waTemplate, setWaTemplate] = useState(DEFAULT_WA_TEMPLATE)
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [msg, setMsg] = useState('')
  const [session, setSession] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [gatePassed, setGatePassed] = useState(() => sessionStorage.getItem('adminGatePassed') === '1')
  const [activeTab, setActiveTab] = useState('rsvp')
  const [guestSearch, setGuestSearch] = useState('')
  const [guestStatus, setGuestStatus] = useState('semua')
  const [guestSort, setGuestSort] = useState('terbaru')
  const [waPreview, setWaPreview] = useState(null)
  const [editGuest, setEditGuest] = useState(null)
  const [editNama, setEditNama] = useState('')
  const [editWa, setEditWa] = useState('')
  const [savingEdit, setSavingEdit] = useState(false)

  // Check admin session from Supabase Auth
  useEffect(() => {
    if (!supabase) return setAuthChecked(true)
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setAuthChecked(true)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => sub?.subscription.unsubscribe()
  }, [])

  const logout = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setTamu([])
  }

  // Load all guests + rsvp (separate queries). Show guests even if the rsvp
  // query fails (e.g. missing rsvp RLS policy) — do not block the list.
  const load = useCallback(async () => {
    if (!supabase) return setMsg('⚠️ Supabase belum dikonfigurasi. Baca langkah setup di README.')
    if (!session) return // not logged in
    const { data: settings } = await supabase.from('pengaturan').select('value').eq('key', 'wa_template').maybeSingle()
    if (settings?.value) setWaTemplate(settings.value)
    const { data: tamuData, error: e1 } = await supabase.from('tamu').select('*').order('created_at', { ascending: false })
    if (e1) { setMsg('Error tamu: ' + e1.message); return }
    // rsvp is optional — if it fails, still show guests without status joins
    const { data: rsvpData, error: e2 } = await supabase.from('rsvp').select('*').order('created_at', { ascending: false })
    if (e2) { setMsg('Catatan: Relasi RSVP tidak bisa dimuat (' + e2.message + '). Daftar tamu tetap ditampilkan.') }
    else setAllRsvp(rsvpData || [])
    const { data: ucapanData, error: e3 } = await supabase.from('ucapan').select('*').order('created_at', { ascending: false })
    if (e3) setMsg('Catatan: Ucapan tidak bisa dimuat (' + e3.message + ').')
    else setAllUcapan(ucapanData || [])
    const joined = (tamuData || []).map((t) => ({
      ...t,
      rsvp: rsvpData?.filter((r) => r.guest_token === t.token || (r.nama && t.nama && r.nama.trim().toLowerCase() === t.nama.trim().toLowerCase())) || [],
      ucapan: ucapanData?.filter((w) => w.nama?.trim().toLowerCase() === t.nama?.trim().toLowerCase()) || [],
    }))

    setTamu(joined)
  }, [session])
  useEffect(() => { load() }, [load])

  // Upload CSV -> bulk insert with token & link
  const onUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    setMsg('')
    const rows = await parseGuestCsv(file) // [{nama, wa}]
    if (!rows.length) return setMsg('⚠️ File kosong atau format salah. Minimal ada kolom nama.')
    setLoading(true)

    // Fetch existing tokens/slugs so duplicate names do not collide.
    const { data: existing } = await supabase.from('tamu').select('token')
    const used = new Set((existing || []).map((x) => x.token))

    const withToken = rows.map((r) => {
      let slug = slugify(r.nama)
      let base = slug
      let n = 2
      while (used.has(slug)) slug = `${base}-${n++}`
      used.add(slug)
      return { ...r, token: slug }
    })

    const { error } = await supabase.from('tamu').insert(withToken)
    setLoading(false)
    if (error) return setMsg('Error: ' + error.message)
    setMsg(`✅ ${rows.length} tamu ditambahkan. Link undangan pribadi siap dibagikan.`)
    e.target.value = ''
    load()
  }

  const addManualGuest = async (event) => {
    event.preventDefault()
    const nama = manualName.trim()
    if (!nama) return setMsg('Nama tamu wajib diisi.')
    let token = slugify(nama)
    const { data: existing } = await supabase.from('tamu').select('token')
    const used = new Set((existing || []).map((item) => item.token))
    const base = token
    let suffix = 2
    while (used.has(token)) token = `${base}-${suffix++}`
    const { error } = await supabase.from('tamu').insert({ nama, wa: normalizePhone(manualPhone), token })
    if (error) return setMsg('Error menambah tamu: ' + error.message)
    setManualName('')
    setManualPhone('')
    setMsg(`Tamu ${nama} berhasil ditambahkan.`)
    load()
  }

  const shareGuest = async (guest) => {
    const phone = normalizePhone(guest.wa)
    const link = makeLink(guest.token)
    const message = waTemplate.replaceAll('{nama}', guest.nama).replaceAll('{link}', link)
    setWaPreview({ guest, phone, link, message })
  }

  const confirmWaShare = () => {
    if (!waPreview) return
    const url = waPreview.phone
      ? `https://wa.me/${waPreview.phone}?text=${encodeURIComponent(waPreview.message)}`
      : `https://wa.me/?text=${encodeURIComponent(waPreview.message)}`
    const opened = window.open(url, '_blank', 'noopener,noreferrer')
    if (!opened) window.location.href = url
    setMsg(`Membuka WhatsApp untuk ${waPreview.guest.nama}.`)
    setWaPreview(null)
  }

  const copyText = async (text) => {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  }

  const copyWaLink = async () => {
    if (!waPreview) return
    try {
      const ok = await copyText(waPreview.link)
      setMsg(ok ? 'Link undangan berhasil disalin.' : 'Gagal menyalin link. Salin manual dari kotak link di atas.')
    } catch {
      setMsg('Gagal menyalin link. Salin manual dari kotak link di atas.')
    }
  }

  const shareGuestLink = async (guest) => {
    const link = makeLink(guest.token)
    const message = waTemplate.replaceAll('{nama}', guest.nama).replaceAll('{link}', link)
    try {
      const ok = await copyText(message)
      setMsg(ok ? `Pesan undangan untuk ${guest.nama} disalin — tempel di WhatsApp/chat.` : 'Gagal menyalin pesan undangan.')
    } catch {
      setMsg('Gagal menyalin pesan. Salin link manual dari menu Edit.')
    }
  }

  const openEditGuest = (guest) => {
    setEditGuest(guest)
    setEditNama(guest.nama || '')
    setEditWa(guest.wa || '')
  }

  const saveGuestEdit = async (event) => {
    event.preventDefault()
    if (!editGuest) return
    const nama = editNama.trim()
    if (!nama) return setMsg('Nama tamu wajib diisi.')
    const wa = editWa.trim() ? normalizePhone(editWa) : ''
    setSavingEdit(true)
    const { data: updated, error } = await supabase.from('tamu').update({ nama, wa }).eq('token', editGuest.token).select('id')
    setSavingEdit(false)
    if (error) return setMsg('Gagal menyimpan perubahan: ' + error.message)
    if (!updated?.length) return setMsg('⚠️ Perubahan tidak masuk ke database. Pastikan policy RLS "auth update tamu" sudah dibuat di Supabase (lihat README "Setup Database").')
    setTamu((current) => current.map((item) => (item.token === editGuest.token ? { ...item, nama, wa } : item)))
    setMsg(`Data tamu "${nama}" berhasil diperbarui.`)
    setEditGuest(null)
  }

  const saveTemplate = async () => {
    setSavingTemplate(true)
    const { error } = await supabase.from('pengaturan').upsert({ key: 'wa_template', value: waTemplate }, { onConflict: 'key' })
    setSavingTemplate(false)
    setMsg(error ? 'Gagal menyimpan template: ' + error.message : 'Template WhatsApp tersimpan permanen.')
  }

  const exportLinks = () => {
    if (!tamu.length) return setMsg('⚠️ Belum ada tamu untuk diexport. Import CSV dulu.')
    const out = tamu.map((t) => ({
      nama: t.nama,
      no_wa: t.wa,
      link: makeLink(t.token),
    }))
    downloadCsv(out, 'link-undangan.csv')
  }

  const exportRsvp = () => {
    if (!tamu.length) return setMsg('⚠️ Belum ada tamu untuk diexport.')
    const out = tamu.map((t) => ({
      nama: t.nama,
      no_wa: t.wa,
      status: t.rsvp?.[0]?.status || 'belum',
      jumlah_orang: t.rsvp?.[0]?.jumlah_orang ?? '',
      ucapan: t.rsvp?.[0]?.ucapan || '',
      sudah_klik: t.rsvp?.length ? 'ya' : 'belum',
    }))
    downloadCsv(out, `rsvp-${WEDDING.shortName}.csv`)
  }

  // Delete a single guest + its related rsvp (so no orphaned data remains)
  const deleteUcapan = async (wish) => {
    if (!window.confirm(`Hapus ucapan dari ${wish.nama || 'tamu'}?`)) return
    const { error } = await supabase.from('ucapan').delete().eq('id', wish.id)
    if (error) return setMsg('Error menghapus ucapan: ' + error.message)
    setAllUcapan((current) => current.filter((item) => item.id !== wish.id))
    setTamu((current) => current.map((t) => ({ ...t, ucapan: t.ucapan?.filter((item) => item.id !== wish.id) || [] })))
  }

  const deleteRsvp = async (t) => {
    const row = t.rsvp?.[0]
    if (!row || !window.confirm(`Hapus RSVP dan ucapan dari ${t.nama}?`)) return
    const { error } = await supabase.from('rsvp').delete().eq('id', row.id)
    if (error) return setMsg('Error menghapus RSVP: ' + error.message)
    const { error: wishError } = await supabase.from('ucapan').delete().eq('nama', t.nama)
    if (wishError) return setMsg('RSVP terhapus, tetapi ucapan gagal dihapus: ' + wishError.message)
    setMsg(`Ucapan dan RSVP ${t.nama} dihapus.`)
    load()
  }

  const deleteTamu = async (t) => {
    if (!window.confirm(`Hapus undangan "${t.nama}"? RSVP terkait ikut dihapus.`)) return
    setMsg('')
    const { data, error } = await supabase.from('tamu').delete().eq('token', t.token).select('id')
    if (error) return setMsg('Error: ' + error.message)
    if (!data?.length) return setMsg('⚠️ Tidak ada baris terhapus. Pastikan policy RLS delete sudah diaktifkan (lihat README "Setup Database").')
    await supabase.from('rsvp').delete().eq('guest_token', t.token)
    setMsg(`🗑 Undangan "${t.nama}" dihapus.`)
    load()
  }

  // Delete all guests + all RSVP data
  const deleteAll = async () => {
    if (!tamu.length) return
    const password = window.prompt('Masukkan kata sandi admin untuk menghapus SEMUA data:')
    if (password === null) return
    if (password !== ADMIN_PASSWORD) {
      setMsg('❌ Kata sandi salah. Penghapusan semua data dibatalkan.')
      return
    }
    if (!window.confirm(`Hapus SEMUA ${tamu.length} undangan + data RSVP? Tindakan ini tidak bisa dibatalkan.`)) return
    setMsg('')
    const { data, error: e1 } = await supabase.from('tamu').delete().neq('id', 0).select('id')
    if (e1) return setMsg('Error: ' + e1.message)
    if (!data?.length) return setMsg('⚠️ Tidak ada baris terhapus. Pastikan policy RLS delete sudah diaktifkan (lihat README "Setup Database").')
    await supabase.from('rsvp').delete().neq('id', 0)
    setMsg('🗑 Semua undangan dihapus.')
    setTamu([])
  }

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-pink-50 font-serif text-center">
        <div className="max-w-md bg-white rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl mb-3 text-pink-600">Setup Supabase dulu</h1>
          <p className="text-sm leading-relaxed text-gray-600 mb-4">
            Panel admin butuh database & login. Baca bagian "Setup Database" & "Setup Admin Login" di README.md — buat tabel <code className="bg-pink-100 px-1 rounded">tamu</code> & <code className="bg-pink-100 px-1 rounded">rsvp</code>, aktifkan Email auth, lalu isi <code className="bg-pink-100 px-1 rounded">.env</code> dengan URL & key Supabase kamu.
          </p>
          <p className="text-xs text-gray-400">Buat tabel lewat Supabase SQL editor (script ada di README).</p>
        </div>
      </div>
    )
  }

  // Gerbang password admin — cek paling awal supaya non-admin tidak melihat apa pun.
  if (!gatePassed) {
    return <AdminGate onPass={() => setGatePassed(true)} />
  }

  // Tampilkan spinner saat cek session
  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-pink-50 font-sans">
        <p className="text-pink-500">Memeriksa sesi…</p>
      </div>
    )
  }

  // Belum login → tampilkan halaman login admin
  if (!session) {
    return <Login onAuthed={() => { supabase.auth.getSession().then(({ data }) => setSession(data.session)) }} />
  }

  const normalizeStatus = (value) => {
    const status = String(value || '').toLowerCase()
    if (status.includes('tidak') || status.includes('berhalangan')) return 'tidak'
    if (status.includes('hadir')) return 'hadir'
    return ''
  }
  const attendanceList = [...allRsvp, ...allUcapan]
    .map((item) => ({ nama: item.nama?.trim() || 'Tamu', status: normalizeStatus(item.status), jumlah_orang: item.jumlah_orang || 1 }))
    .filter((item) => item.status)
  const hadirList = attendanceList.filter((item) => item.status === 'hadir')
  const tidakList = attendanceList.filter((item) => item.status === 'tidak')
  const confirmedNames = new Set(attendanceList.map((item) => item.nama.toLowerCase()))
  const belumList = tamu.filter((t) => !confirmedNames.has(t.nama?.trim().toLowerCase()))
  const guestStatusOf = (t) => normalizeStatus(t.rsvp?.[0]?.status || t.ucapan?.[0]?.status) || 'belum'
  const compareName = (a, b) => (a.nama || '').localeCompare(b.nama || '', 'id', { sensitivity: 'base' })
  const filteredTamu = tamu
    .filter((t) => {
      const haystack = `${t.nama} ${t.wa || ''} ${t.rsvp?.[0]?.status || ''} ${t.ucapan?.map((wish) => wish.pesan).join(' ') || ''}`.toLowerCase()
      const matchesSearch = haystack.includes(guestSearch.toLowerCase().trim())
      const matchesStatus = guestStatus === 'semua' || guestStatusOf(t) === guestStatus
      return matchesSearch && matchesStatus
    })
    .sort((a, b) => {
      if (guestSort === 'az') return compareName(a, b)
      if (guestSort === 'za') return compareName(b, a)
      if (guestSort === 'status') {
        const order = { hadir: 0, tidak: 1, belum: 2 }
        return (order[guestStatusOf(a)] - order[guestStatusOf(b)]) || compareName(a, b)
      }
      return 0
    })

  const confirmedCount = tamu.filter((t) => confirmedNames.has(t.nama?.trim().toLowerCase())).length
  const hadirSeats = hadirList.reduce((sum, item) => sum + (Number(item.jumlah_orang) || 1), 0)
  const rsvpProgress = tamu.length ? Math.min(100, Math.round((confirmedCount / tamu.length) * 100)) : 0

  return (
    <div className="admin-page">
      <div className="admin-shell">
        <div className="admin-header">
          <div>
            <h1 className="admin-title">Panel Admin — {WEDDING.shortName}</h1>
            <p className="admin-desc">Upload daftar tamu (CSV) → link undangan pribadi otomatis dibuat per tamu → pantau & export status RSVP.</p>
          </div>
          <div className="admin-user">
            <span className="admin-email">{session.user?.email}</span>
            <button onClick={logout} className="admin-logout">Logout</button>
          </div>
        </div>

        <div className="admin-tabs" role="tablist">
          <button role="tab" aria-selected={activeTab === 'rsvp'} onClick={() => setActiveTab('rsvp')} className={`admin-tab ${activeTab === 'rsvp' ? 'is-active' : ''}`}>Konfirmasi Kehadiran</button>
          <button role="tab" aria-selected={activeTab === 'admin'} onClick={() => setActiveTab('admin')} className={`admin-tab ${activeTab === 'admin' ? 'is-active' : ''}`}>Data Admin</button>
        </div>

        <div className="admin-stats admin-stats-rsvp" style={{ display: activeTab === 'rsvp' ? 'grid' : 'none' }}>
          <div className="admin-stat is-neutral"><p className="admin-stat-label">Total Tamu</p><strong className="admin-stat-value">{tamu.length}</strong><p className="admin-stat-hint">tamu diundang</p></div>
          <div className="admin-stat is-green"><p className="admin-stat-label">Akan hadir</p><strong className="admin-stat-value">{hadirList.length}</strong><p className="admin-stat-hint">{hadirSeats} orang hadir</p></div>
          <div className="admin-stat is-red"><p className="admin-stat-label">Berhalangan</p><strong className="admin-stat-value">{tidakList.length}</strong><p className="admin-stat-hint">tidak hadir</p></div>
          <div className="admin-stat is-warm"><p className="admin-stat-label">Belum RSVP</p><strong className="admin-stat-value">{belumList.length}</strong><p className="admin-stat-hint">menunggu konfirmasi</p></div>
        </div>

        <div className="admin-card admin-progress-card" style={{ display: activeTab === 'rsvp' ? 'block' : 'none' }}>
          <div className="admin-progress-head">
            <span>Progres konfirmasi kehadiran</span>
            <strong>{confirmedCount}/{tamu.length} tamu · {rsvpProgress}%</strong>
          </div>
          <div className="admin-progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={rsvpProgress} aria-label="Progres konfirmasi kehadiran">
            <i style={{ width: `${rsvpProgress}%` }} />
          </div>
          <p className="admin-progress-hint">
            <span className="is-green">{hadirList.length} hadir</span>
            <span className="is-red">{tidakList.length} berhalangan</span>
            <span>{belumList.length} belum konfirmasi</span>
          </p>
        </div>

        <div className="admin-lists" style={{ display: activeTab === 'rsvp' ? 'grid' : 'none' }}>
          {[['Akan hadir', hadirList, 'green', '✓'], ['Berhalangan hadir', tidakList, 'red', '×']].map(([title, list, color, icon]) => (
            <div key={title} className={`admin-card admin-attend-card is-${color}`}>
              <h2 className={`admin-list-title is-${color}`}>
                <span className="admin-attend-icon" aria-hidden="true">{icon}</span>
                {title}
                <span className="admin-count-pill">{list.length}</span>
              </h2>
              <div className="admin-list">
                {list.length ? list.map((t, index) => (
                  <div key={t.id || `${t.nama}-${index}`} className="admin-list-item">
                    <span className="admin-list-avatar" aria-hidden="true">{(t.nama || '?').trim().charAt(0).toUpperCase()}</span>
                    <span className="admin-list-name">{t.nama}</span>
                    <span className="admin-list-meta">{t.jumlah_orang || 1} orang</span>
                  </div>
                )) : <p className="admin-empty">Belum ada data.</p>}
              </div>
            </div>
          ))}
        </div>

        {activeTab === 'admin' && (
          <>
            <div className="admin-card admin-section">
              <h2 className="admin-section-title">Template WhatsApp</h2>
              <p className="admin-hint">Gunakan <code>{'{nama}'}</code> untuk nama tamu dan <code>{'{link}'}</code> untuk link undangan personal.</p>
              <textarea value={waTemplate} onChange={(event) => setWaTemplate(event.target.value)} rows={14} className="admin-textarea" />
              <div className="admin-template-actions">
                <button type="button" onClick={saveTemplate} disabled={savingTemplate} className="admin-btn is-primary">{savingTemplate ? 'Menyimpan…' : 'Simpan Template'}</button>
                <button
                  type="button"
                  onClick={() => {
                    setWaTemplate(DEFAULT_WA_TEMPLATE)
                    setMsg('Template dikembalikan ke format rapi. Klik "Simpan Template" untuk menyimpan permanen.')
                  }}
                  className="admin-btn admin-btn-ghost"
                >Reset ke Template Rapi</button>
              </div>
            </div>

            <div className="admin-card admin-section">
              <h2 className="admin-section-title">Tambah Tamu</h2>
              <p className="admin-hint">Tambahkan satu tamu manual untuk dibuatkan link undangan personal.</p>
              <form onSubmit={addManualGuest} className="admin-add-form">
                <input value={manualName} onChange={(event) => setManualName(event.target.value)} placeholder="Nama tamu" className="admin-input" autoComplete="off" />
                <input value={manualPhone} onChange={(event) => setManualPhone(event.target.value)} placeholder="Nomor WhatsApp (opsional)" className="admin-input" inputMode="tel" autoComplete="off" />
                <button className="admin-btn is-primary">Tambah Tamu</button>
              </form>
            </div>

            <div className="admin-card admin-section">
              <h2 className="admin-section-title">Import CSV</h2>
              <p className="admin-hint">
                Format CSV/Excel: wajib kolom <b>nama</b>; kolom <b>no_wa</b> opsional (contoh: <code>Budi,08123456789</code> atau cukup <code>Budi</code>). Tiap baris = satu tamu.
              </p>
              <div className="admin-import-row">
                <label className="admin-btn is-primary admin-file-btn">
                  {loading ? 'Memproses…' : '⬆ Pilih file CSV / Excel'}
                  <input type="file" accept=".csv,.txt,.xlsx,.xls" className="hidden" onChange={onUpload} disabled={loading} />
                </label>
                <button
                  type="button"
                  onClick={() => downloadCsv([{ nama: 'Contoh Budi', no_wa: '08123456789' }], 'contoh-tamu.csv')}
                  className="admin-download-link"
                >Download contoh CSV</button>
              </div>
            </div>
          </>
        )}

        {activeTab === 'rsvp' && <div className="admin-card admin-section admin-wishes-card">
          <div className="admin-wishes-head">
            <h2 className="admin-section-title">Doa &amp; Ucapan <span>({allUcapan.length})</span></h2>
            <p className="admin-hint">Pesan dari tamu yang tampil di buku tamu undangan.</p>
          </div>
          <div className="admin-wish-list">
            {allUcapan.length ? allUcapan.map((w) => (
              <div key={w.id} className="admin-wish">
                <div className="admin-wish-head">
                  <div className="admin-wish-author">
                    <span className="admin-list-avatar" aria-hidden="true">{(w.nama || '?').trim().charAt(0).toUpperCase()}</span>
                    <strong>{w.nama || 'Tamu'}</strong>
                  </div>
                  <span className={`admin-status-tag ${w.status === 'hadir' ? 'is-hadir' : w.status === 'tidak' ? 'is-tidak' : 'is-belum'}`}>
                    {w.status === 'hadir' ? '✓ Hadir' : w.status === 'tidak' ? '× Berhalangan' : 'Tanpa status'}
                  </span>
                </div>
                <p className="admin-wish-text">“{w.pesan}”</p>
                <div className="admin-wish-actions">
                  <button type="button" onClick={() => deleteUcapan(w)} className="admin-action-btn is-danger">Hapus ucapan</button>
                </div>
              </div>
            )) : <p className="admin-empty">Belum ada ucapan dari tamu.</p>}
          </div>
        </div>}

        {msg && <div className="admin-msg" role="status" aria-live="polite">{msg}</div>}

        {activeTab === 'admin' && (
          <>
            <div className="admin-card admin-section admin-guests-card">
              <h2 className="admin-section-title">Daftar Tamu <span>({filteredTamu.length} dari {tamu.length})</span></h2>
              <p className="admin-hint">Cari nama, nomor WhatsApp, status kehadiran, atau ucapan.</p>
              <input value={guestSearch} onChange={(event) => setGuestSearch(event.target.value)} placeholder="Cari tamu…" className="admin-search" />
              <div className="admin-filters">
                <div className="admin-filter-chips" role="group" aria-label="Filter status tamu">
                  {[['semua', 'Semua'], ['hadir', 'Hadir'], ['tidak', 'Berhalangan'], ['belum', 'Belum']].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`admin-chip ${guestStatus === key ? 'is-active' : ''}`}
                      aria-pressed={guestStatus === key}
                      onClick={() => setGuestStatus(key)}
                    >{label}</button>
                  ))}
                </div>
                <label className="admin-sort-wrap">
                  <span>Urutkan</span>
                  <select value={guestSort} onChange={(event) => setGuestSort(event.target.value)} className="admin-select">
                    <option value="terbaru">Terbaru</option>
                    <option value="az">Nama A–Z</option>
                    <option value="za">Nama Z–A</option>
                    <option value="status">Status</option>
                  </select>
                </label>
              </div>
              <div className={`admin-table-wrap ${filteredTamu.length > 20 ? 'admin-table-scroll' : ''}`}>
                <table className="admin-rsvp-table">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>No WA</th>
                      <th>Status</th>
                      <th>Ucapan</th>
                      <th className="admin-th-action">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTamu.map((t, i) => {
                      const status = guestStatusOf(t)
                      const wishText = t.ucapan?.[0]?.pesan || t.rsvp?.[0]?.ucapan || ''
                      return (
                        <tr key={t.id || i}>
                          <td data-label="Nama" className="admin-td-name">
                            <div className="admin-guest-row">
                              <span className="admin-avatar" aria-hidden="true">{(t.nama || '?').trim().charAt(0).toUpperCase()}</span>
                              <div className="admin-guest-info">
                                <span className="admin-guest-name">{t.nama}</span>
                                <small className="admin-guest-wa">{t.wa || 'Nomor WhatsApp belum diisi'}</small>
                              </div>
                            </div>
                          </td>
                          <td data-label="No WA" className="admin-td-muted">{t.wa || '-'}</td>
                          <td data-label="Status">
                            {status === 'hadir'
                              ? <span className="admin-status-tag is-hadir">✓ Hadir</span>
                              : status === 'tidak'
                              ? <span className="admin-status-tag is-tidak">× Berhalangan</span>
                              : <span className="admin-status-tag is-belum">Belum konfirmasi</span>}
                          </td>
                          <td data-label="Ucapan" className="admin-td-wish">
                            {wishText ? <span className="admin-wish-quote">“{wishText}”</span> : <span className="admin-muted">Belum ada ucapan</span>}
                          </td>
                          <td data-label="Aksi" className="admin-td-actions">
                            <div className="admin-row-actions">
                              {normalizePhone(t.wa) && (
                                <button type="button" onClick={() => shareGuest(t)} className="admin-action-btn is-wa">
                                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.42 15.13L2 22l4.99-1.56A9.9 9.9 0 1 0 12.04 2Zm5.75 14.06c-.24.68-1.4 1.3-1.93 1.34-.5.05-1.12.2-3.6-.82-3.02-1.24-4.9-4.34-5.05-4.54-.15-.2-1.2-1.62-1.2-3.1 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .58.01.19.01.44-.07.68.52.25.6.85 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.75 1.24 1.62 2.01 1.11 1 2.05 1.3 2.34 1.45.29.15.46.13.63-.08.17-.2.73-.85.93-1.14.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.07.13.07.75-.17 1.43Z" /></svg>
                                  WA
                                </button>
                              )}
                              <button type="button" onClick={() => shareGuestLink(t)} className="admin-action-btn is-share">Copy</button>
                              <button type="button" onClick={() => openEditGuest(t)} className="admin-action-btn is-edit">Edit</button>
                              {t.rsvp?.[0] && <button type="button" onClick={() => deleteRsvp(t)} className="admin-action-btn is-orange" title="Hapus RSVP dan ucapan">Hapus RSVP</button>}
                              <button type="button" onClick={() => deleteTamu(t)} className="admin-action-btn is-danger" title="Hapus undangan ini">Hapus</button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                    {!tamu.length && (
                      <tr><td colSpan={5} className="admin-empty-cell">Belum ada tamu. Import CSV dulu.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="admin-card admin-section admin-export-card">
              <h2 className="admin-section-title">Export Data</h2>
              <p className="admin-hint">Unduh daftar link undangan atau rekap RSVP tamu.</p>
              <div className="admin-export-actions">
                <button onClick={exportLinks} className="admin-btn is-primary">Export Link</button>
                <button onClick={exportRsvp} className="admin-btn is-green">Export RSVP</button>
              </div>
            </div>

            {tamu.length > 0 && (
              <div className="admin-card admin-section admin-danger-card">
                <h2 className="admin-section-title">Hapus Data</h2>
                <p className="admin-hint">Menghapus seluruh daftar undangan dan data RSVP. Perlu kata sandi admin.</p>
                <div className="admin-export-actions">
                  <button onClick={deleteAll} className="admin-btn is-red">Hapus Semua</button>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'admin' && <p className="admin-note admin-note-card">
          🔗 Cara share link pribadi: buka "Export Link" (CSV), lalu kirim tiap baris: <code>nama</code> → <code>{makeLink('TOKEN')}</code>. Atau share URL website + <code>?to=TOKEN</code>.
        </p>}
      </div>

      {editGuest && (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setEditGuest(null)}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="edit-guest-title" onClick={(event) => event.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <p className="admin-modal-kicker">Edit Data Tamu</p>
                <h2 id="edit-guest-title" className="admin-modal-title">{editGuest.nama}</h2>
              </div>
              <button type="button" className="admin-modal-close" onClick={() => setEditGuest(null)} aria-label="Tutup edit tamu">×</button>
            </div>
            <form onSubmit={saveGuestEdit} className="admin-edit-form">
              <label className="admin-edit-field">
                <span>Nama Tamu</span>
                <input value={editNama} onChange={(event) => setEditNama(event.target.value)} className="admin-input" maxLength={80} autoComplete="off" />
              </label>
              <label className="admin-edit-field">
                <span>Nomor WhatsApp (opsional)</span>
                <input value={editWa} onChange={(event) => setEditWa(event.target.value)} className="admin-input" placeholder="08123456789" inputMode="tel" autoComplete="off" />
              </label>
              <div className="admin-edit-link">
                <span>Link undangan personal</span>
                <a href={makeLink(editGuest.token)} target="_blank" rel="noreferrer">{makeLink(editGuest.token)}</a>
              </div>
              <div className="admin-modal-actions">
                <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setEditGuest(null)}>Batal</button>
                <button type="submit" className="admin-btn is-primary" disabled={savingEdit}>{savingEdit ? 'Menyimpan…' : 'Simpan Perubahan'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {waPreview && (
        <div className="admin-modal-backdrop" role="presentation" onClick={() => setWaPreview(null)}>
          <div className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="wa-preview-title" onClick={(event) => event.stopPropagation()}>
            <div className="admin-modal-head">
              <div>
                <p className="admin-modal-kicker">Preview Pesan WhatsApp</p>
                <h2 id="wa-preview-title" className="admin-modal-title">{waPreview.guest.nama}</h2>
              </div>
              <button type="button" className="admin-modal-close" onClick={() => setWaPreview(null)} aria-label="Tutup preview">×</button>
            </div>
            <div className="admin-modal-meta">
              <span>Nomor: <b>{waPreview.phone || 'Belum diisi — bisa pilih kontak di WhatsApp'}</b></span>
              <span>Link: <a href={waPreview.link} target="_blank" rel="noreferrer">{waPreview.link}</a></span>
            </div>
            <div className="admin-wa-bubble" aria-label="Isi pesan WhatsApp">
              <p>{waPreview.message}</p>
            </div>
            <div className="admin-modal-actions admin-modal-actions-3">
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setWaPreview(null)}>Batal</button>
              <button type="button" className="admin-btn admin-btn-ghost" onClick={copyWaLink}>Salin Link</button>
              <button type="button" className="admin-btn is-green" onClick={confirmWaShare}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2a9.9 9.9 0 0 0-8.42 15.13L2 22l4.99-1.56A9.9 9.9 0 1 0 12.04 2Zm5.75 14.06c-.24.68-1.4 1.3-1.93 1.34-.5.05-1.12.2-3.6-.82-3.02-1.24-4.9-4.34-5.05-4.54-.15-.2-1.2-1.62-1.2-3.1 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .58.01.19.01.44-.07.68.52.25.6.85 2.07.92 2.22.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.3.75 1.24 1.62 2.01 1.11 1 2.05 1.3 2.34 1.45.29.15.46.13.63-.08.17-.2.73-.85.93-1.14.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.07.13.07.75-.17 1.43Z" /></svg>
                Kirim via WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
