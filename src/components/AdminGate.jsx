import { useState } from 'react'

// /kaoayy gate password. Edit the password here.
export const ADMIN_PASSWORD = 'kaoayy2027'

const STORAGE_KEY = 'adminGatePassed'

export default function AdminGate({ onPass }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')

  const submit = (e) => {
    e.preventDefault()
    if (pw === ADMIN_PASSWORD) {
      sessionStorage.setItem(STORAGE_KEY, '1')
      onPass()
    } else {
      setErr('Kata sandi salah. Akses ditolak.')
      setPw('')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-pink-100 to-pink-200 font-sans">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-xl p-8">
        <h1 className="text-xl font-serif text-center text-pink-700 mb-2">Panel Admin Terkunci</h1>
        <p className="text-center text-xs text-gray-500 mb-6">Masukkan kata sandi untuk melanjutkan</p>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <input
            type="password"
            placeholder="Kata sandi admin"
            value={pw}
            onChange={(e) => { setPw(e.target.value); setErr('') }}
            autoFocus
            className="w-full px-4 py-3 border border-pink-300 rounded-full text-center text-pink-900 focus:outline-none focus:ring-2 focus:ring-pink-400 bg-white"
          />
          {err && <p className="text-sm text-red-500 text-center">{err}</p>}
          <button type="submit" className="py-3 rounded-full bg-pink-600 text-white tracking-widest uppercase text-sm hover:bg-pink-700 transition-colors">
            Masuk
          </button>
        </form>
      </div>
    </div>
  )
}
