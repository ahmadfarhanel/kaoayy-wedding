import Papa from 'papaparse'
import { WEDDING } from './config.js'

// Parse CSV/Excel(.csv) file into a guest array.
// Flexible: recognizes many header-column variations, with fallback to
// header-less mode (each row = nama,no_wa).
export function parseGuestCsv(file) {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: false, // parse every row as array; manual header detection
      skipEmptyLines: true,
      complete: (res) => {
        const data = (res.data || []).map((r) => Object.values(r).map((v) => String(v ?? '').trim()))
        const rows = []

        // Detect header: does the first row contain the word "nama"/"name"?
        const isHeader = data.length > 0 && /nama|name/i.test(data[0].join(' '))
        const body = isHeader ? data.slice(1) : data

        for (const row of body) {
          if (!row.length) continue
          const nama = row[0]
          if (!nama) continue
          const wa = (row[1] || row[2] || '').replace(/[^0-9]/g, '')
          rows.push({ nama, wa })
        }

        resolve(rows)
      },
      error: reject,
    })
  })
}

export function downloadCsv(rows, filename = 'rsvp.csv') {
  const csv = Papa.unparse(rows)
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = filename
  a.click()
  URL.revokeObjectURL(a.href)
}

export function makeLink(token) {
  // Guest link always points to the root page, not the current path (e.g. /admin)
  const origin = WEDDING.publicUrl || window.location.origin
  const basePath = window.location.pathname.replace(/\/admin.*$/, '') || '/'
  return `${origin}${basePath}?to=${token}`
}

export function tokenFromQuery() {
  return new URLSearchParams(window.location.search).get('to') || ''
}
