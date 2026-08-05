import { useEffect, useState } from 'react'
import { getSupabase } from './lazySupabase.js'
import { tokenFromQuery } from '../lib/csv.js'

// Resolve token + guest name from URL ?to=...
// name = from DB via token when found, otherwise fall back to raw ?to value.
// Returns: { guest, token, loading }
export default function useGuest() {
  const token = tokenFromQuery()
  const [guest, setGuest] = useState(token)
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
