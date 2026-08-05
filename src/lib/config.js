// ===== Wedding data: EDIT HERE =====
import imgA from '../assets/galeri1.jpeg'
import imgB from '../assets/galeri2.jpeg'
import imgC from '../assets/galeri3.jpeg'

export const WEDDING = {
  groom: 'Ahmad Farhan El Ramdhani',
  bride: 'Rahayu Siti Karmila',
  shortName: 'Rahayu & Farhan',
  date: '2027-01-30T08:00:00+07:00',
  groomParents: 'Bpk. [Ayah Groom] & Ibu [Ibu Groom]',
  brideParents: 'Bpk. [Ayah Bride] & Ibu [Ibu Bride]',
  location: 'Leuwi Asri Resto',
  address: 'Jalan Raya Bayongbong KM 10 Kp Batudatar, Karyajaya, Bayongbong, Garut, Jawa Barat 44162',
  mapsUrl: 'https://maps.google.com/?q=Leuwi+Asri+Resto+Jalan+Raya+Bayongbong+KM+10+Batudatar+Garut',
  theme: 'royal', // pink | gold | navy | sage | blue | burgundy | royal
  musicUrl: 'https://www.youtube.com/watch?v=rtOvBOTyX00',
  musicTitle: 'A Thousand Years · Christina Perri',
  coverQuote: 'Assalamu\u0027alaikum Wr. Wb',
  rsvpDeadline: '2027-01-20',
  gallery: [
    imgA, imgB, imgC,
    imgC, imgB, imgA,
  ], // 6 foto: carousel 1 = A,B,C · carousel 2 = C,B,A
  heroPhoto: imgC, // portrait photo used in hero/couple section
  quote: 'The best love is the kind that awakens the soul and makes us reach for more, that plants a fire in our hearts and brings peace to our minds.',
  quoteAuthor: 'Nicholas Sparks, "The Notebook"',
  bismillah: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
  assalamualaikum: 'Assalamualaikum Warahmatullahi Wabarakatuh',
  opening: 'Tanpa mengurangi rasa hormat, kami mengundang Anda untuk berkenan menghadiri acara pernikahan kami:',
  openingFirst: 'Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta\u0027ala, insyaAllah kami akan menyelenggarakan acara:',
  ayah: { text: 'Dan segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat (kebesaran Allah).', ref: 'QS. Adh-Dhariyat: 49' },
  coupleFirst: 'Wahyu & Riski',
  groomFull: 'Ahmad Farhan El Ramdhani',
  brideFull: 'Rahayu Siti Karmila',
  groomDesc: 'Putra pertama dari Bapak [Ayah Groom] dan Ibu [Ibu Groom]',
  brideDesc: 'Putri pertama dari Bapak [Ayah Bride] dan Ibu [Ibu Bride]',
  storyTitle: 'Kisah Cinta Kami',
  story: [
    'Perkenalan kami dimulai dari sebuah proyek bersama yang membawa kami semakin dekat. Kesamaan visi dan nilai membuat kami saling menghargai, hingga tumbuh perasaan yang ingin dijaga dalam bingkai syariat.',
    'Setelah istikharah dan mendapat restu keluarga, kami memantapkan langkah menuju pernikahan, berharap membangun keluarga yang sakinah, mawaddah, warahmah.',
  ],
  memoryCaptions: [
    'Awal dari cerita kami',
    'Tumbuh dalam satu perjalanan',
    'Menuju selamanya bersama',
  ],
  courtesy: 'Demi kelancaran acara, mohon konfirmasi kehadiran dan menuju lokasi acara kami di bawah ini.',
  thankText: 'Terima kasih atas perhatian dan doa restu Anda, yang menjadi kebahagiaan serta kehormatan besar bagi kami.',
  closingAku: 'Wassalamualaikum Warahmatullahi Wabarakatuh',
  hamdalah: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَۙ',
  // Google Calendar "Save The Date" link.
  saveDateUrl: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Wedding%20Rahayu%20%26%20Farhan&dates=20270130T010000Z/20270130T160000Z&details=Leuwi%20Asri%20Resto%2C%20Garut',
  giftRegistry: [
    { title: 'Rekening BRI', value: '0987654321 a.n. Rahayu Siti Karmila' },
    { title: 'Rekening BNI', value: '1234567890 a.n. Ahmad Farhan' },
  ],
  liveStreamUrl: '#', // put YouTube/streaming URL here
  // Public domain for guest links. Leave '' = use auto domain
  // (correct when deployed). Example 'https://ahmad-rahayu.vercel.app' to
  // lock links so they don't change even when opened from localhost/admin.
  publicUrl: '',
  // Event schedule (card grid). map/save: optional action buttons.
  events: [
    { label: 'Akad Nikah', time: '08.00 - selesai', title: 'Sabtu, 30 Januari 2027', place: 'Leuwi Asri Resto', map: 'https://maps.google.com/?q=Leuwi+Asri+Resto+Jalan+Raya+Bayongbong+KM+10+Batudatar+Garut', save: true, rsvp: true },
    { label: 'Resepsi', time: '10.00 - selesai', title: 'Sabtu, 30 Januari 2027', place: 'Leuwi Asri Resto', map: 'https://maps.google.com/?q=Leuwi+Asri+Resto+Jalan+Raya+Bayongbong+KM+10+Batudatar+Garut', save: true },
  ],
}

export const THEMES = {
  pink:  { bg: '#FFF8F5', accent: '#E0557A', accentSoft: '#FAD1DE', gold: '#C9962E', ink: '#4A2540' },
  gold:  { bg: '#FFFBF0', accent: '#C9A55C', accentSoft: '#F1E3C3', gold: '#A8894A', ink: '#5C4A2E' },
  navy:  { bg: '#F4F6FA', accent: '#3D5A80', accentSoft: '#B9C6DB', gold: '#B78B4A', ink: '#2C3E50' },
  sage:  { bg: '#F6FAF5', accent: '#7D9D7A', accentSoft: '#CDE0CB', gold: '#B78B4A', ink: '#3F5238' },
  blue:  { bg: '#F5F8FF', accent: '#3E63DD', accentSoft: '#D6E4FF', gold: '#2F8F9B', ink: '#24305E' },
  burgundy: { bg: '#FFFFFF', accent: '#722F37', accentSoft: '#E9D5D8', gold: '#A98A3B', ink: '#3F2628' },
  royal: { bg: '#FAF6EF', accent: '#5D2432', accentSoft: '#E9DCD4', gold: '#B28A4A', ink: '#30272A', surface: '#FFFCF6', surfaceAlt: '#F1E8DF', deep: '#261117' },
}
