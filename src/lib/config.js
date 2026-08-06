// ===== Wedding data: EDIT HERE =====
import imgA from '../assets/galeri1-optimized.jpg'
import imgB from '../assets/galeri2-optimized.jpg'
import imgC from '../assets/galeri3-optimized.jpg'

export const WEDDING = {
  shortName: 'Rahayu & Farhan',
  date: '2027-01-30T08:00:00+07:00',
  location: 'Leuwi Asri Resto',
  address: 'Jalan Raya Bayongbong KM 10 Kp Batudatar, Karyajaya, Bayongbong, Garut, Jawa Barat 44162',
  mapsUrl: 'https://www.google.com/maps/dir/?api=1&destination=Leuwi%20Asri%20Resto%2C%20Jalan%20Raya%20Bayongbong%20KM%2010%2C%20Karyajaya%2C%20Bayongbong%2C%20Garut%2C%20Jawa%20Barat%2044162',
  theme: 'burgundy', // pink | gold | navy | sage | blue | burgundy
  musicUrl: 'https://www.youtube.com/watch?v=rtOvBOTyX00',
  musicTitle: 'A Thousand Years · Christina Perri',
  coverQuote: 'Assalamu\u0027alaikum Wr. Wb',
  gallery: [
    imgA, imgB, imgC,
    imgC, imgB, imgA,
  ], // 6 foto: carousel 1 = A,B,C · carousel 2 = C,B,A
  heroPhoto: imgC, // portrait photo used in hero/couple section
  quote: 'The best love is the kind that awakens the soul and makes us reach for more, that plants a fire in our hearts and brings peace to our minds.',
  bismillah: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
  assalamualaikum: 'Assalamualaikum Warahmatullahi Wabarakatuh',
  opening: 'Dalam suasana hangat dan intim, kami mengundang Anda untuk menjadi bagian dari perayaan pernikahan kami:',
  openingFirst: 'Dengan memohon rahmat dan ridho Allah Subhanahu Wa Ta\u0027ala, insyaAllah kami akan menyelenggarakan acara:',
  ayah: { text: 'Dan segala sesuatu Kami ciptakan berpasang-pasangan agar kamu mengingat (kebesaran Allah).', ref: 'QS. Adh-Dhariyat: 49' },
  groomFull: 'Ahmad Farhan El Ramdhani S.Kom',
  brideFull: 'Rahayu Siti Karmila S.M',
  groomDesc: 'Putra terakhir dari Alm. Bapak Mustopa Romdon dan Almh. Ibu Luli Patlia',
  brideDesc: 'Putri pertama dari Bapak Ahmad Sobar dan Ibu Aras Karwiani',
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
  thankText: 'Terima kasih telah menjadi bagian dari perayaan kecil dan hangat kami. Kehadiran serta doa restu Anda menjadi kebahagiaan yang sangat berarti bagi kami.',
  closingAku: 'Wassalamualaikum Warahmatullahi Wabarakatuh',
  hamdalah: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعٰلَمِيْنَۙ',
  // Google Calendar "Save The Date" link.
  saveDateUrl: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=Wedding%20Rahayu%20%26%20Farhan&dates=20270130T010000Z/20270130T160000Z&details=Leuwi%20Asri%20Resto%2C%20Garut',
  giftRegistry: [
    { title: 'Rekening Mandiri', value: '1770025165298 a.n. Rahayu Siti Karmila' },
    { title: 'Rekening Mandiri', value: '1030007879030 a.n. Ahmad Farhan El Ramdhani' },
  ],
  // Public domain for guest links. Leave '' = use auto domain
  // (correct when deployed). Example 'https://ahmad-rahayu.vercel.app' to
  // lock links so they don't change even when opened from localhost/admin.
  publicUrl: '',
  schedule: [
    { time: '07.00', title: 'Penyambutan Tamu Calon Pengantin Pria' },
    { time: '08.00', title: 'Prosesi Akad Nikah' },
    { time: '10.00', title: 'Kirab Pengantin' },
    { time: '11.00', title: 'Sesi Foto Bersama' },
  ],
}

export const THEMES = {
  pink:  { bg: '#FFF8F5', accent: '#E0557A', accentSoft: '#FAD1DE', gold: '#C9962E', ink: '#4A2540' },
  gold:  { bg: '#FFFBF0', accent: '#C9A55C', accentSoft: '#F1E3C3', gold: '#A8894A', ink: '#5C4A2E' },
  navy:  { bg: '#F4F6FA', accent: '#3D5A80', accentSoft: '#B9C6DB', gold: '#B78B4A', ink: '#2C3E50' },
  sage:  { bg: '#F6FAF5', accent: '#7D9D7A', accentSoft: '#CDE0CB', gold: '#B78B4A', ink: '#3F5238' },
  blue:  { bg: '#F5F8FF', accent: '#3E63DD', accentSoft: '#D6E4FF', gold: '#2F8F9B', ink: '#24305E' },
  burgundy: { bg: '#FFF9FA', accent: '#671A31', accentSoft: '#EED8DE', gold: '#AD7D78', ink: '#422832', surface: '#FFFCFC', surfaceAlt: '#F8E9ED', deep: '#4A1024', rose: '#D49AAA' },
}
