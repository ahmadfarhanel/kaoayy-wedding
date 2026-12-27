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

function getTokenFromUrl() {
  const query = new URLSearchParams(window.location.search).get('to')
  if (query) return query
  const match = window.location.pathname.match(/^\/to[=/]([^/?#]+)/)
  return match ? decodeURIComponent(match[1]) : ''
}

// Resolve token + guest name from URL (?to=... or /to=TOKEN or /to/TOKEN)
// Render immediately with the formatted slug; silently refine from DB in background.
export default function useGuest() {
  const token = getTokenFromUrl()
  const [guest, setGuest] = useState(() => formatGuestName(token))

  useEffect(() => {
    if (!token) return undefined
    let cancelled = false
    let timer
    let idleId
    const run = async () => {
      try {
        const supabase = await getSupabase()
        if (!supabase || cancelled) return
        const { data } = await supabase.from('tamu').select('nama').eq('token', token).maybeSingle()
        if (!cancelled && data?.nama) setGuest(data.nama)
      } catch {
        // Keep formatted guest slug if DB lookup fails offline/slow
      }
    }
    if ('requestIdleCallback' in window) {
      idleId = window.requestIdleCallback(run, { timeout: 2500 })
    } else {
      timer = window.setTimeout(run, 1200)
    }
    return () => {
      cancelled = true
      if (idleId !== undefined) window.cancelIdleCallback(idleId)
      if (timer) window.clearTimeout(timer)
    }
  }, [token])

  return { guest, token, loading: false }
}
