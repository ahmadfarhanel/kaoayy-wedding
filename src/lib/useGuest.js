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
// name = from DB via token when found, otherwise use a readable title-cased slug.
// Returns: { guest, token, loading }
export default function useGuest() {
  const token = new URLSearchParams(window.location.search).get('to') || ''
  const [guest, setGuest] = useState(() => formatGuestName(token))
  const [loading, setLoading] = useState(Boolean(token))

  useEffect(() => {
    if (!token) return setLoading(false)
    ;(async () => {
      const supabase = await getSupabase()
      if (!supabase) return setLoading(false)
      const { data } = await supabase.from('tamu').select('nama').eq('token', token).maybeSingle()
      if (data?.nama) setGuest(data.nama)
      setLoading(false)
    })()
  }, [token])

  return { guest, token, loading }
}
