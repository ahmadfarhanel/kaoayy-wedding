export const DEFAULT_WA_TEMPLATE = `Assalamu'alaikum Warahmatullahi Wabarakatuh.

Kepada Yth. Bapak/Ibu/Saudara/i
*{nama}*,

Dengan penuh kebahagiaan, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk hadir di acara pernikahan kami.

Berikut tautan undangan digital kami:

💌 {link}

Kami mohon kesediaannya untuk melihat undangan tersebut dan berkenan mengonfirmasi kehadiran melalui tautan yang tersedia.

Mengingat acara diselenggarakan secara Intimate Wedding, konfirmasi tersebut akan sangat membantu kami dalam mempersiapkan acara.

Merupakan suatu kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.

Terima kasih atas perhatian dan kesediaannya. 🙏

Wassalamu'alaikum Warahmatullahi Wabarakatuh.`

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
