export const DEFAULT_WA_TEMPLATE = `Assalamu’alaikum Warahmatullahi Wabarakatuh.

Kepada Yth. Bapak/Ibu/Saudara/i
*{nama}*,

Dengan memohon Rahmat dan Ridho Allah SWT, kami bermaksud mengundang Bapak/Ibu/Saudara/i dalam acara pernikahan kami.

Undangan Digital:
{link}

Atas kehadiran dan doa restunya kami ucapkan terima kasih.

Wassalamu’alaikum Warahmatullahi Wabarakatuh.`

export function slugifyGuestName(value = '') {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'tamu'
}

export function formatGuestName(value = '') {
  return String(value)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toLocaleUpperCase('id-ID') + word.slice(1).toLocaleLowerCase('id-ID'))
    .join(' ')
}

export function fillWaTemplate(template, nama, link) {
  return template.replaceAll('{nama}', nama).replaceAll('{link}', link)
}
