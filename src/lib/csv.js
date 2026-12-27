import Papa from 'papaparse'
import { WEDDING } from './config.js'

function rowsToGuests(data) {
  const rows = []
  const firstRow = data[0] || []
  const isHeader = data.length > 0 && /nama|name/i.test(firstRow.join(' '))
  const body = isHeader ? data.slice(1) : data
  let nameIndex = 0
  let phoneIndex = 1
  if (isHeader) {
    const nameCol = firstRow.findIndex((cell) => /nama|name/i.test(cell))
    const phoneCol = firstRow.findIndex((cell) => /wa|phone|telp|hp|whatsapp/i.test(cell))
    if (nameCol >= 0) nameIndex = nameCol
    if (phoneCol >= 0) phoneIndex = phoneCol
  }
  for (const row of body) {
    if (!row.length) continue
    const nama = String(row[nameIndex] ?? '').trim()
    if (!nama) continue
    const wa = String(row[phoneIndex] ?? '').replace(/[^0-9]/g, '')
    rows.push({ nama, wa })
  }
  return rows
}

// Parse CSV/Excel file into a guest array. Phone number is optional (name only is fine).
export function parseGuestCsv(file) {
  const isExcel = /\.(xlsx|xls)$/i.test(file.name || '')
  if (isExcel) {
    return import('xlsx').then(async ({ read, utils }) => {
      const buffer = await file.arrayBuffer()
      const workbook = read(buffer, { type: 'array' })
      const sheet = workbook.Sheets[workbook.SheetNames[0]]
      if (!sheet) return []
      const data = utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' })
        .map((row) => row.map((cell) => String(cell ?? '').trim()))
      return rowsToGuests(data)
    })
  }
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: false,
      skipEmptyLines: true,
      complete: (res) => {
        const data = (res.data || []).map((r) => Object.values(r).map((v) => String(v ?? '').trim()))
        resolve(rowsToGuests(data))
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
  // Guest link always points to the root page, not the current path (e.g. /kaoayy)
  const origin = WEDDING.publicUrl || window.location.origin
  const basePath = window.location.pathname.replace(/^\/(?:admin|kaoayy|share|to)(?:[=/].*)?$/, '') || '/'
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`
  return `${origin}${normalizedBase}to=${encodeURIComponent(token)}`
}
