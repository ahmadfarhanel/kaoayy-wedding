import { useEffect, useState } from 'react'
import { getSupabase } from './lazySupabase.js'

function formatGuestName(value = '') {
  return value
    .replace(/[-_+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toLocaleUpperCase('id-ID') + word.slice(1).toLocaleLowerCase('id-ID'))
    .join(' ')
}

// Resolve token + guest name from URL ?to=...
// Render immediately with the formatted slug; silently refine from DB in background.
export default function useGuest() {
  const token = new URLSearchParams(window.location.search).get('to') || ''
  const [guest, setGuest] = useState(() => formatGuestName(token))

  useEffect(() => {
    if (!token) return undefined
    let cancelled = false
    const timer = window.setTimeout(async () => {
      try {
        const supabase = await getSupabase()
        if (!supabase || cancelled) return
        const { data } = await supabase.from('tamu').select('nama').eq('token', token).maybeSingle()
        if (!cancelled && data?.nama) setGuest(data.nama)
      } catch {
        // Keep formatted guest slug if DB lookup fails offline/slow
      }
    }, 300)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [token])

  return { guest, token, loading: false }
}
