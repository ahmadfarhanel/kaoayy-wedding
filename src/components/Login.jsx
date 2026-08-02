import { useState } from 'react'
import { supabase } from '../supabaseClient.js'

export default function Login({ onAuthed }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login') // login | signup
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setErr('')
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        setErr('✅ Akun dibuat. Cek email kamu untuk konfirmasi (kalau perlu), lalu login. Kalau akun pakai email ini sudah ada, login saja.')
        setMode('login')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        onAuthed()
      }
    } catch (e2) {
      setErr(e2.message || 'Login gagal.')
    } finally {
      setBusy(false)
    }
  }

  const input = 'w-full px-4 py-3 border border-pink-300 rounded-full font-serif text-pink-900 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white'

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-pink-100 to-pink-200 font-sans">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8">
        <h1 className="text-2xl font-serif text-center text-pink-700 mb-1">Panel Admin</h1>
        <p className="text-center text-xs text-gray-500 mb-6">Login untuk kelola undangan</p>

        <form onSubmit={submit} className="flex flex-col gap-4">
          <input className={input} type="email" placeholder="Email admin" value={email}
            onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          <input className={input} type="password" placeholder="Password" value={password}
            onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" minLength={6} />

          {err && <p className="text-sm text-red-500 leading-snug">{err}</p>}

          <button
            type="submit"
            disabled={busy}
            className="py-3 rounded-full bg-pink-600 text-white tracking-widest uppercase text-sm hover:bg-pink-700 transition-colors disabled:opacity-60"
          >
            {busy ? 'Memproses…' : mode === 'login' ? 'Login' : 'Buat Akun'}
          </button>
        </form>

        <div className="mt-5 text-center text-sm">
          <button
            type="button"
            onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setErr('') }}
            className="text-pink-600 underline"
          >
            {mode === 'login' ? 'Belum ada akun? Buat admin' : 'Sudah punya akun? Login'}
          </button>
        </div>
      </div>
    </div>
  )
}
