import { useCallback, useEffect, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../supabaseClient.js'
import { parseGuestCsv, downloadCsv, makeLink } from '../lib/csv.js'
import { WEDDING } from '../lib/config.js'
import Login from '../components/Login.jsx'
import AdminGate from '../components/AdminGate.jsx'

// ===== COMMITTEE PANEL =====
// 1) Upload guest CSV (nama,no_wa) -> save into `tamu` table, then generate
//    a unique `token` column per guest + `link` (contains ?to=TOKEN).
// 2) View guest list + RSVP status.
// 3) Export links & status to CSV.

const btnCls = 'px-4 py-2 rounded-lg text-white font-medium text-sm transition-colors'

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

export default function Admin() {
  const [tamu, setTamu] = useState([])
  const [allUcapan, setAllUcapan] = useState([])
  const [allRsvp, setAllRsvp] = useState([])
  const [loading, setLoading] = useState(false)
  const [manualName, setManualName] = useState('')
  const [manualPhone, setManualPhone] = useState('')
  const [waTemplate, setWaTemplate] = useState('Assalamu’alaikum Warahmatullahi Wabarakatuh.\n\nKepada Yth.\n{nama},\n\nDengan memohon Rahmat dan Ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i dalam acara pernikahan kami.\n\nUndangan Digital:\n{link}\n\nAtas kehadiran dan doa restunya kami ucapkan terima kasih.\n\nWassalamu’alaikum Warahmatullahi Wabarakatuh.')
  const [savingTemplate, setSavingTemplate] = useState(false)
  const [msg, setMsg] = useState('')
  const [session, setSession] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [gatePassed, setGatePassed] = useState(() => sessionStorage.getItem('adminGatePassed') === '1')
  const [activeTab, setActiveTab] = useState('rsvp')
  const [guestSearch, setGuestSearch] = useState('')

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
    if (!rows.length) return setMsg('⚠️ CSV kosong atau format salah. Kolom: nama, no_wa')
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

  const shareGuest = (guest) => {
    const link = makeLink(guest.token)
    const message = waTemplate.replaceAll('{nama}', guest.nama).replaceAll('{link}', link)
    const phone = normalizePhone(guest.wa)
    if (!phone) return setMsg(`Nomor WhatsApp ${guest.nama} belum diisi.`)
    window.location.assign(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`)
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
  const filteredTamu = tamu.filter((t) => `${t.nama} ${t.wa || ''} ${t.rsvp?.[0]?.status || ''} ${t.ucapan?.map((wish) => wish.pesan).join(' ') || ''}`.toLowerCase().includes(guestSearch.toLowerCase().trim()))

  return (
    <div className="min-h-screen bg-pink-50 p-6 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-2">
          <h1 className="font-serif text-3xl text-pink-700">Panel Admin — {WEDDING.shortName}</h1>
          <div className="flex items-center gap-3">
            <span className="text-xs text-gray-500">{session.user?.email}</span>
            <button onClick={logout} className="text-xs px-3 py-1.5 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100 transition-colors">Logout</button>
          </div>
        </div>
        <p className="text-sm text-gray-500 mb-6">Upload daftar tamu (CSV) → link undangan pribadi otomatis dibuat per tamu → pantau & export status RSVP.</p>

        <div className="flex gap-2 rounded-2xl bg-white p-2 shadow-sm mb-6">
          <button onClick={() => setActiveTab('rsvp')} className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold ${activeTab === 'rsvp' ? 'bg-pink-600 text-white' : 'text-gray-500 hover:bg-pink-50'}`}>Konfirmasi Kehadiran</button>
          <button onClick={() => setActiveTab('admin')} className={`flex-1 rounded-xl px-4 py-3 text-sm font-semibold ${activeTab === 'admin' ? 'bg-pink-600 text-white' : 'text-gray-500 hover:bg-pink-50'}`}>Data Admin</button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6" style={{ display: activeTab === 'rsvp' ? 'grid' : 'none' }}>
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-green-100"><p className="text-xs uppercase tracking-wider text-green-600">Akan hadir</p><strong className="mt-1 block text-3xl text-green-700">{hadirList.length}</strong><p className="text-xs text-gray-400 mt-1">tamu terkonfirmasi</p></div>
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-red-100"><p className="text-xs uppercase tracking-wider text-red-500">Berhalangan</p><strong className="mt-1 block text-3xl text-red-600">{tidakList.length}</strong><p className="text-xs text-gray-400 mt-1">tamu tidak hadir</p></div>
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100"><p className="text-xs uppercase tracking-wider text-gray-500">Belum konfirmasi</p><strong className="mt-1 block text-3xl text-gray-700">{belumList.length}</strong><p className="text-xs text-gray-400 mt-1">menunggu RSVP</p></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6" style={{ display: activeTab === 'rsvp' ? 'grid' : 'none' }}>
          {[['Akan hadir', hadirList, 'green'], ['Berhalangan hadir', tidakList, 'red']].map(([title, list, color]) => (
            <div key={title} className="rounded-2xl bg-white p-5 shadow-sm border border-gray-100">
              <h2 className={`font-semibold ${color === 'green' ? 'text-green-700' : 'text-red-700'} mb-3`}>{title} <span className="text-sm font-normal text-gray-400">({list.length})</span></h2>
              <div className="max-h-52 overflow-y-auto space-y-2">
                {list.length ? list.map((t) => <div key={t.id} className="flex justify-between gap-3 rounded-xl bg-gray-50 px-3 py-2 text-sm"><span className="font-medium text-gray-700">{t.nama}</span><span className="text-xs text-gray-400">{t.jumlah_orang || 1} orang</span></div>) : <p className="text-sm text-gray-400">Belum ada data.</p>}
              </div>
            </div>
          ))}
        </div>


        {activeTab === 'admin' && <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="font-semibold mb-3">Template WhatsApp</h2>
          <p className="mb-2 text-xs text-gray-500">Gunakan <code>{'{nama}'}</code> untuk nama tamu dan <code>{'{link}'}</code> untuk link undangan personal.</p>
          <textarea value={waTemplate} onChange={(event) => setWaTemplate(event.target.value)} rows={10} className="mb-2 w-full rounded-lg border p-3 text-sm leading-relaxed" />
          <button type="button" onClick={saveTemplate} disabled={savingTemplate} className="mb-6 rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60">{savingTemplate ? 'Menyimpan…' : 'Simpan Template'}</button>
          <h2 className="font-semibold mb-3">Tambah Tamu & Import CSV</h2>
          <form onSubmit={addManualGuest} className="mb-4 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
            <input value={manualName} onChange={(event) => setManualName(event.target.value)} placeholder="Nama tamu" className="rounded-lg border px-3 py-2 text-sm" />
            <input value={manualPhone} onChange={(event) => setManualPhone(event.target.value)} placeholder="Nomor WhatsApp" className="rounded-lg border px-3 py-2 text-sm" />
            <button className="rounded-lg bg-pink-600 px-4 py-2 text-sm font-medium text-white">Tambah Tamu</button>
          </form>
          <p className="text-xs text-gray-500 mb-3">
             Format CSV: kolom <b>nama</b> dan <b>no_wa</b> (contoh: <code>Budi,08123456789</code>). Tiap baris = satu tamu.
           </p>

          <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-pink-600 text-white text-sm cursor-pointer hover:bg-pink-700 transition-colors">
            {loading ? 'Memproses…' : '⬆ Pilih file CSV'}
            <input type="file" accept=".csv,.txt" className="hidden" onChange={onUpload} disabled={loading} />
          </label>
          <button
            onClick={() => downloadCsv([{ nama: 'Contoh Budi', no_wa: '08123456789' }], 'contoh-tamu.csv')}
            className="ml-3 text-pink-600 text-xs underline"
          >download contoh CSV</button>
        </div>}

        {activeTab === 'rsvp' && <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="font-semibold mb-3">Semua Ucapan ({allUcapan.length})</h2>
          <div className="max-h-80 overflow-y-auto space-y-2">
            {allUcapan.length ? allUcapan.map((w) => <div key={w.id} className="rounded-xl bg-gray-50 p-3"><div className="flex justify-between gap-2"><strong className="text-sm text-pink-700">{w.nama || 'Tamu'}</strong><span className="text-xs text-gray-400">{w.status === 'hadir' ? '✓ Hadir' : w.status === 'tidak' ? '× Berhalangan' : ''}</span></div><p className="mt-1 text-sm text-gray-600 break-words">{w.pesan}</p><button type="button" onClick={() => deleteUcapan(w)} className="mt-2 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">Hapus ucapan</button></div>) : <p className="text-sm text-gray-400">Belum ada ucapan.</p>}
          </div>
        </div>}

        {msg && <div className="bg-pink-100 border border-pink-300 text-pink-800 rounded-lg p-3 text-sm mb-6">{msg}</div>}

        {activeTab === 'admin' && <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
             <div className="w-full sm:w-auto"><h2 className="font-semibold">Daftar Tamu ({filteredTamu.length} dari {tamu.length})</h2><p className="mt-1 text-xs text-gray-500">Cari nama, nomor WhatsApp, status kehadiran, atau ucapan.</p><input value={guestSearch} onChange={(event) => setGuestSearch(event.target.value)} placeholder="Cari tamu…" className="mt-2 w-full rounded-lg border border-pink-100 bg-pink-50/50 px-3 py-2.5 text-sm outline-none focus:border-pink-400 sm:w-72" /></div>
             <div className="flex gap-2">

              <button onClick={exportLinks} className={`${btnCls} bg-pink-600 hover:bg-pink-700`}>Export Link</button>
              <button onClick={exportRsvp} className={`${btnCls} bg-green-600 hover:bg-green-700`}>Export RSVP</button>
              {tamu.length > 0 && (
                <button onClick={deleteAll} className={`${btnCls} bg-red-600 hover:bg-red-700`}>Hapus Semua</button>
              )}
            </div>
          </div>
           <div className={`${filteredTamu.length > 20 ? 'admin-table-scroll' : ''} overflow-x-auto`}>
             <table className="admin-rsvp-table w-full text-sm">

              <thead>
                <tr className="text-left text-gray-400 border-b">
                  <th className="py-2 pr-4">Nama</th>
                  <th className="py-2 pr-4">No WA</th>
                  <th className="py-2 pr-4">Status</th>

                  <th className="py-2 pr-4">Ucapan</th>
                  <th className="py-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                 {filteredTamu.map((t, i) => (

                  <tr key={t.id || i} className="border-b border-gray-100 align-top">
                     <td className="py-2 pr-4 font-medium"><span className="block">{t.nama}</span><small className="mt-1 block text-xs font-normal text-gray-400">WhatsApp: {t.wa || 'Nomor belum diisi'}</small></td>

                    <td className="py-2 pr-4 text-gray-500">{t.wa || '-'}</td>
                    <td className="py-2 pr-4">
                      {t.rsvp?.[0]?.status === 'hadir'
                         ? <span className="admin-status-tag is-hadir">Hadir</span>
                         : t.rsvp?.[0]?.status === 'tidak'
                         ? <span className="admin-status-tag is-tidak">Berhalangan</span>
                         : <span className="admin-status-tag is-belum">Belum konfirmasi</span>}

                    </td>

                       <td className="py-2 pr-4 text-gray-500 max-w-[240px]">{t.ucapan?.[0]?.pesan || t.rsvp?.[0]?.ucapan || '-'}</td>

                    <td className="py-2 text-right">
                      <button
                        type="button"
                        onClick={() => deleteTamu(t)}
                        className="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1"
                        title="Hapus undangan ini"
                       >🗑 Hapus</button>
                       <button type="button" onClick={() => shareGuest(t)} className="ml-2 text-green-600 hover:text-green-800 text-xs font-medium px-2 py-1">WhatsApp</button>
                       {t.rsvp?.[0] && <button type="button" onClick={() => deleteRsvp(t)} className="ml-2 text-orange-600 hover:text-orange-800 text-xs font-medium px-2 py-1" title="Hapus RSVP dan ucapan">Hapus RSVP</button>}

                    </td>
                  </tr>
                ))}
                {!tamu.length && (
                  <tr><td colSpan={5} className="py-8 text-center text-gray-400">Belum ada tamu. Import CSV dulu.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>}

        {activeTab === 'rsvp' && <p className="text-xs text-gray-400">
          🔗 Cara share link pribadi: buka "Export Link" (CSV), lalu kirim tiap baris: <code>nama</code> → <code>{makeLink('TOKEN')}</code>. Atau share URL website + <code>?to=TOKEN</code>.
        </p>}
      </div>
    </div>
  )
}
