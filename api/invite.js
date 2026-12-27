export const config = { runtime: 'edge' }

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

export default async function handler(request) {
  const url = new URL(request.url)
  const guestRaw = (url.searchParams.get('to') || '').trim().slice(0, 40)
  const guest = formatGuest(guestRaw)
  const origin = url.origin

  let html = ''
  try {
    const page = await fetch(new URL('/index.html', origin), { headers: { 'x-skip-og-rewrite': '1' } })
    html = await page.text()
  } catch {
    html = ''
  }

  if (!html || !html.includes('og:image')) {
    return Response.redirect(new URL('/', origin), 302)
  }

  if (guestRaw) {
    const ogImage = `${origin}/api/og?to=${encodeURIComponent(guestRaw)}`
    html = html
      .replace(/<meta property="og:image" content="[^"]*"/, `<meta property="og:image" content="${ogImage}"`)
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

  return new Response(html, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=60',
    },
  })
}
