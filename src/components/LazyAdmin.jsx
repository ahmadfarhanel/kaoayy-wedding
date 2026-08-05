import { lazy, Suspense } from 'react'

const Admin = lazy(() => import('../pages/Admin.jsx'))

export default function LazyAdmin() {
  return (
    <Suspense fallback={<div className="min-h-screen grid place-items-center">Memuat dashboard…</div>}>
      <Admin />
    </Suspense>
  )
}
