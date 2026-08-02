// ===== Wedding data: EDIT HERE =====
import imgA from '../assets/WhatsApp Image 2026-07-13 at 20.30.09.jpeg'
import imgB from '../assets/WhatsApp Image 2026-07-13 at 20.30.10.jpeg'
import imgC from '../assets/WhatsApp Image 2026-07-13 at 20.30.13.jpeg'

export const WEDDING = {
  groom: 'Ahmad Farhan El Ramdhani',
  bride: 'Rahayu Siti Karmila',
  shortName: 'Ahmad & Rahayu',
  date: '2027-01-30T08:00:00+07:00',
  groomParents: 'Bpk. [Ayah Groom] & Ibu [Ibu Groom]',
  brideParents: 'Bpk. [Ayah Bride] & Ibu [Ibu Bride]',
  location: 'Leuwi Asri Resto',
  address: 'Jalan Raya Bayongbong KM 10 Kp Batudatar, Karyajaya, Bayongbong, Garut, Jawa Barat 44162',
  mapsUrl: 'https://maps.google.com/?q=Leuwi+Asri+Resto+Jalan+Raya+Bayongbong+KM+10+Batudatar+Garut',
  theme: 'pink', // pink | gold | navy | sage
  musicUrl: 'https://www.reverbnation.com/marindalcrew4/song/21570198-thousand-years-cristina-perrimp3', // put mp3 URL here
  coverQuote: 'Assalamu\u0027alaikum Wr. Wb',
  rsvpDeadline: '2027-01-20',
  gallery: [imgA, imgB, imgC], // array of photo URLs
  heroPhoto: imgC, // portrait photo used in hero/couple section
  // Public domain for guest links. Leave '' = use auto domain
  // (correct when deployed). Example 'https://ahmad-rahayu.vercel.app' to
  // lock links so they don't change even when opened from localhost/admin.
  publicUrl: '',
  // Event schedule (card grid). link: optional action button ('' = none).
  events: [
    { label: 'Akad Nikah', time: '08.00 - selesai', title: 'Sabtu, 30 Januari 2027', place: 'Leuwi Asri Resto', link: 'rsvp', linkText: 'Saya Hadir' },
    { label: 'Resepsi', time: '10.00 - selesai', title: 'Sabtu, 30 Januari 2027', place: 'Leuwi Asri Resto', link: 'maps', linkText: 'Lihat Lokasi' },
    { label: 'Photo Session', time: '11.30 - 12.30', title: 'Sabtu, 30 Januari 2027', place: 'Taman Leuwi Asri', link: '', linkText: '' },
    { label: 'Doa Bersama', time: '12.30 - selesai', title: 'Sabtu, 30 Januari 2027', place: 'Leuwi Asri Resto', link: '', linkText: '' },
  ],
}

export const THEMES = {
  pink:  { bg: '#FFF8F5', accent: '#E0557A', accentSoft: '#FAD1DE', gold: '#C9962E', ink: '#4A2540' },
  gold:  { bg: '#FFFBF0', accent: '#C9A55C', accentSoft: '#F1E3C3', gold: '#A8894A', ink: '#5C4A2E' },
  navy:  { bg: '#F4F6FA', accent: '#3D5A80', accentSoft: '#B9C6DB', gold: '#B78B4A', ink: '#2C3E50' },
  sage:  { bg: '#F6FAF5', accent: '#7D9D7A', accentSoft: '#CDE0CB', gold: '#B78B4A', ink: '#3F5238' },
}
