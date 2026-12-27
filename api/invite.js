function escapeHtml(value = '') {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function formatGuest(value = '') {
  return value
    .replace(/[-_+]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 40)
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toLocaleUpperCase('id-ID') + word.slice(1).toLocaleLowerCase('id-ID'))
    .join(' ')
}

export default async function handler(req, res) {
  const host = req.headers?.host || 'rahayufarhan.live'
  const url = new URL(req.url || '/', `https://${host}`)
  const guestRaw = (url.searchParams.get('to') || '').trim().slice(0, 40)
  const guest = formatGuest(guestRaw)
  const origin = url.origin

  let html = ''
  try {
    const page = await fetch(new URL('/app.html', origin))
    html = await page.text()
  } catch {
    html = ''
  }

  if (!html || !html.includes('og:image')) {
    res.writeHead(302, { Location: '/' })
    res.end()
    return
  }

  if (guestRaw) {
    const ogImage = `${origin}/og/${encodeURIComponent(guestRaw)}`
    html = html
      .replace(/<meta property="og:image" content="[^"]*"/, `<meta property="og:image" content="${ogImage}"`)
      .replace(/<meta property="og:image:width" content="[^"]*"/, '<meta property="og:image:width" content="1200"')
      .replace(/<meta property="og:image:height" content="[^"]*"/, '<meta property="og:image:height" content="630"')
      .replace(/<meta property="og:image:type" content="[^"]*"/, '<meta property="og:image:type" content="image/png"')
      .replace(/<meta property="og:url" content="[^"]*"/, `<meta property="og:url" content="${origin}/?to=${encodeURIComponent(guestRaw)}"`)
      .replace(
        /<meta property="og:image:alt" content="[^"]*"/,
        `<meta property="og:image:alt" content="Undangan Pernikahan Rahayu dan Farhan untuk ${escapeHtml(guest)}"`,
      )
      .replace(/<meta name="twitter:image" content="[^"]*"/, `<meta name="twitter:image" content="${ogImage}"`)
      .replace(
        /<meta property="og:title" content="[^"]*"/,
        `<meta property="og:title" content="Undangan Pernikahan Rahayu &amp; Farhan untuk ${escapeHtml(guest)}"`,
      )
      .replace(
        /<meta name="twitter:title" content="[^"]*"/,
        `<meta name="twitter:title" content="Undangan Pernikahan Rahayu &amp; Farhan untuk ${escapeHtml(guest)}"`,
      )
  }

  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=0, must-revalidate')
  res.status(200).send(html)
}
