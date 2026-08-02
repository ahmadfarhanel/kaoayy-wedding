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
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')
  const [session, setSession] = useState(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [gatePassed, setGatePassed] = useState(() => sessionStorage.getItem('adminGatePassed') === '1')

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
    const { data: tamuData, error: e1 } = await supabase.from('tamu').select('*').order('created_at', { ascending: false })
    if (e1) { setMsg('Error tamu: ' + e1.message); return }
    // rsvp is optional — if it fails, still show guests without status joins
    const { data: rsvpData, error: e2 } = await supabase.from('rsvp').select('*')
    if (e2) { setMsg('Catatan: Relasi RSVP tidak bisa dimuat (' + e2.message + '). Daftar tamu tetap ditampilkan.') }
    const joined = (tamuData || []).map((t) => ({
      ...t,
      rsvp: rsvpData?.filter((r) => r.guest_token === t.token) || [],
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

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <h2 className="font-semibold mb-3">1. Import Daftar Tamu (Bulk)</h2>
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
        </div>

        {msg && <div className="bg-pink-100 border border-pink-300 text-pink-800 rounded-lg p-3 text-sm mb-6">{msg}</div>}

        <div className="bg-white rounded-2xl shadow p-6 mb-6">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-3">
            <h2 className="font-semibold">2. Daftar Tamu & RSVP ({tamu.length})</h2>
            <div className="flex gap-2">
              <button onClick={exportLinks} className={`${btnCls} bg-pink-600 hover:bg-pink-700`}>Export Link</button>
              <button onClick={exportRsvp} className={`${btnCls} bg-green-600 hover:bg-green-700`}>Export RSVP</button>
              {tamu.length > 0 && (
                <button onClick={deleteAll} className={`${btnCls} bg-red-600 hover:bg-red-700`}>Hapus Semua</button>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-400 border-b">
                  <th className="py-2 pr-4">Nama</th>
                  <th className="py-2 pr-4">No WA</th>
                  <th className="py-2 pr-4">Status</th>
                  <th className="py-2 pr-4">Jumlah</th>
                  <th className="py-2 pr-4">Ucapan</th>
                  <th className="py-2 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {tamu.map((t, i) => (
                  <tr key={t.id || i} className="border-b border-gray-100 align-top">
                    <td className="py-2 pr-4 font-medium">{t.nama}</td>
                    <td className="py-2 pr-4 text-gray-500">{t.wa || '-'}</td>
                    <td className="py-2 pr-4">
                      {t.rsvp?.[0]?.status === 'hadir'
                        ? <span className="text-green-600">✅ Hadir</span>
                        : t.rsvp?.[0]?.status === 'tidak'
                        ? <span className="text-red-500">✖ Berhalangan</span>
                        : <span className="text-gray-400">Belum</span>}
                    </td>
                    <td className="py-2 pr-4">{t.rsvp?.[0]?.jumlah_orang || '-'}</td>
                    <td className="py-2 pr-4 text-gray-500 max-w-[200px] truncate">{t.rsvp?.[0]?.ucapan || '-'}</td>
                    <td className="py-2 text-right">
                      <button
                        onClick={() => deleteTamu(t)}
                        className="text-red-500 hover:text-red-700 text-xs font-medium px-2 py-1"
                        title="Hapus undangan ini"
                      >🗑 Hapus</button>
                    </td>
                  </tr>
                ))}
                {!tamu.length && (
                  <tr><td colSpan={6} className="py-8 text-center text-gray-400">Belum ada tamu. Import CSV dulu.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <p className="text-xs text-gray-400">
          🔗 Cara share link pribadi: buka "Export Link" (CSV), lalu kirim tiap baris: <code>nama</code> → <code>{makeLink('TOKEN')}</code>. Atau share URL website + <code>?to=TOKEN</code>.
        </p>
      </div>
    </div>
  )
}
