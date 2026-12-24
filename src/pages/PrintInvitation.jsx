import { QRCodeSVG } from 'qrcode.react'
import { WEDDING } from '../lib/config.js'
import coverArt from '../assets/invitation-closed-cover-balanced-v4.webp'
import './print-invitation.css'

const eventDate = new Date(WEDDING.date)
const day    = String(eventDate.getDate()).padStart(2, '0')
const month  = eventDate.toLocaleDateString('id-ID', { month: 'long' })
const year   = eventDate.getFullYear()
const dayName = eventDate.toLocaleDateString('id-ID', { weekday: 'long' })

function Ornament() {
  return <div className="print-ornament" aria-hidden="true"><i /><span>R <b>&amp;</b> F</span><i /></div>
}
function Divider() {
  return <div className="print-divider" aria-hidden="true"><i /><span>✦</span><i /></div>
}

function DetailedMap() {
  return (
    <svg viewBox="0 0 640 420" className="print-map-full"
         role="img" aria-label="Denah lokasi Leuwi Asri Resto">

      {/* ── BACKGROUND MAP TERRAIN ── */}
      <rect x="0" y="0" width="640" height="420" fill="#fcf9f5" rx="6" />

      {/* ── AREA BLOCKS (SOFT GREEN & BEIGE ZONES) ── */}
      {/* North area block */}
      <rect x="12" y="32" width="616" height="150" fill="#f2f5ed" rx="8" stroke="#d5dec8" strokeWidth="1" />
      {/* South area block */}
      <rect x="12" y="218" width="616" height="190" fill="#f9f2ed" rx="8" stroke="#ebd9ce" strokeWidth="1" />

      {/* ── SUNGAI CIMANUK (UTARA) ── */}
      <path d="M12,28 Q100,18 200,28 Q300,38 400,28 Q500,18 628,28"
            fill="none" stroke="#6BA4B8" strokeWidth="9" strokeLinecap="round" opacity="0.8" />
      <path d="M12,28 Q100,18 200,28 Q300,38 400,28 Q500,18 628,28"
            fill="none" stroke="#89C4D7" strokeWidth="5" strokeLinecap="round" />
      {/* River Badge Label */}
      <g transform="translate(130,12)">
        <rect x="-5" y="0" width="115" height="18" rx="9" fill="#e3f2f7" stroke="#6BA4B8" strokeWidth="1" />
        <text x="52" y="13" textAnchor="middle" fill="#2C5E6E" fontSize="10" fontWeight="700" fontFamily="'DM Sans',sans-serif">
          🌊 Sungai Cimanuk
        </text>
      </g>

      {/* ── ROADS (VECTOR STYLING) ── */}
      {/* Small Roads Outer Casing (Border) */}
      <path d="M320,50 V125 M140,125 H500 M140,125 V190 M500,125 V190 M320,210 V300 M120,300 H520 M120,300 V375 M220,300 V365 M420,300 V365 M520,300 V375"
            fill="none" stroke="#8C4B5A" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      {/* Small Roads Inner Fill */}
      <path d="M320,50 V125 M140,125 H500 M140,125 V190 M500,125 V190 M320,210 V300 M120,300 H520 M120,300 V375 M220,300 V365 M420,300 V365 M520,300 V375"
            fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />

      {/* MAIN ROAD (JL. RAYA BAYONGBONG) Outer Casing */}
      <path d="M0,200 H640" fill="none" stroke="#4A1020" strokeWidth="26" />
      {/* Main Road Inner Fill */}
      <path d="M0,200 H640" fill="none" stroke="#671A31" strokeWidth="20" />
      {/* Main Road Dashed Centerline */}
      <path d="M0,200 H640" fill="none" stroke="#FFDCE5" strokeWidth="2" strokeDasharray="10 8" />

      {/* MAIN ROAD LABEL BADGE */}
      <g transform="translate(470,200)">
        <rect x="-85" y="-10" width="170" height="20" rx="4" fill="#4A1020" stroke="#FFDCE5" strokeWidth="1.5" />
        <text x="0" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="800" letterSpacing="0.05em" fontFamily="'DM Sans',sans-serif">
          JL. RAYA BAYONGBONG
        </text>
      </g>

      {/* ── DIRECTION BADGES ── */}
      {/* Garut Kota Direction */}
      <g transform="translate(15,172)">
        <rect x="0" y="0" width="115" height="22" rx="11" fill="#FFFFFF" stroke="#4A1020" strokeWidth="1.5" />
        <text x="57" y="15" textAnchor="middle" fill="#4A1020" fontSize="10" fontWeight="800" fontFamily="'DM Sans',sans-serif">
          ⬅ GARUT KOTA
        </text>
      </g>
      {/* Bayongbong / Cikajang Direction */}
      <g transform="translate(500,172)">
        <rect x="0" y="0" width="125" height="22" rx="11" fill="#FFFFFF" stroke="#4A1020" strokeWidth="1.5" />
        <text x="62" y="15" textAnchor="middle" fill="#4A1020" fontSize="10" fontWeight="800" fontFamily="'DM Sans',sans-serif">
          BAYONGBONG ➡
        </text>
      </g>
      {/* South Direction */}
      <g transform="translate(260,390)">
        <rect x="0" y="0" width="120" height="22" rx="11" fill="#FFFFFF" stroke="#4A1020" strokeWidth="1.5" />
        <text x="60" y="15" textAnchor="middle" fill="#4A1020" fontSize="10" fontWeight="800" fontFamily="'DM Sans',sans-serif">
          ⬇ Kec. Bayongbong
        </text>
      </g>

      {/* ── AREA NAME BADGES ── */}
      <g transform="translate(260,42)">
        <rect x="0" y="0" width="130" height="20" rx="10" fill="#E2EAD4" stroke="#8EA372" strokeWidth="1" />
        <text x="65" y="14" textAnchor="middle" fill="#3D5223" fontSize="10" fontWeight="700" fontFamily="'DM Sans',sans-serif">
          Kp. Pasir Kiara
        </text>
      </g>
      <g transform="translate(380,230)">
        <rect x="0" y="0" width="180" height="22" rx="11" fill="#F0DFD5" stroke="#C9A390" strokeWidth="1" />
        <text x="90" y="15" textAnchor="middle" fill="#5E311B" fontSize="10" fontWeight="700" fontFamily="'DM Sans',sans-serif">
          Kp. Batudatar · Karyajaya
        </text>
      </g>

      {/* ── LANDMARK 1: KANTOR DESA KARYAJAYA ── */}
      <g transform="translate(100,70)">
        <rect x="-55" y="-18" width="110" height="44" rx="6" fill="#FFFFFF" stroke="#671A31" strokeWidth="1.5" filter="drop-shadow(0px 2px 3px rgba(0,0,0,0.08))" />
        <text x="0" y="-2" textAnchor="middle" fill="#671A31" fontSize="13">🏛️</text>
        <text x="0" y="11" textAnchor="middle" fill="#4A1020" fontSize="9" fontWeight="800" fontFamily="'DM Sans',sans-serif">KANTOR DESA</text>
        <text x="0" y="21" textAnchor="middle" fill="#4A1020" fontSize="8" fontWeight="700" fontFamily="'DM Sans',sans-serif">KARYAJAYA</text>
      </g>

      {/* ── LANDMARK 2: MASJID AL-IKHLAS ── */}
      <g transform="translate(535,68)">
        <rect x="-50" y="-18" width="100" height="44" rx="6" fill="#FFFFFF" stroke="#671A31" strokeWidth="1.5" filter="drop-shadow(0px 2px 3px rgba(0,0,0,0.08))" />
        <text x="0" y="-2" textAnchor="middle" fill="#671A31" fontSize="13">🕌</text>
        <text x="0" y="11" textAnchor="middle" fill="#4A1020" fontSize="9" fontWeight="800" fontFamily="'DM Sans',sans-serif">MASJID AL-IKHLAS</text>
        <text x="0" y="21" textAnchor="middle" fill="#75525E" fontSize="8" fontWeight="600" fontFamily="'DM Sans',sans-serif">Kp. Pasir Kiara</text>
      </g>

      {/* ── LANDMARK 3: KB / TK MUTHMAINNAH ── */}
      <g transform="translate(460,335)">
        <rect x="-55" y="-18" width="110" height="42" rx="6" fill="#FFFFFF" stroke="#671A31" strokeWidth="1.5" filter="drop-shadow(0px 2px 3px rgba(0,0,0,0.08))" />
        <text x="0" y="-2" textAnchor="middle" fill="#671A31" fontSize="12">🏫</text>
        <text x="0" y="11" textAnchor="middle" fill="#4A1020" fontSize="9" fontWeight="800" fontFamily="'DM Sans',sans-serif">KB / TK</text>
        <text x="0" y="20" textAnchor="middle" fill="#4A1020" fontSize="8" fontWeight="700" fontFamily="'DM Sans',sans-serif">MUTHMAINNAH</text>
      </g>

      {/* ── LANDMARK 4: Kp. Batudatar Village Icon ── */}
      <g transform="translate(175,335)">
        <rect x="-45" y="-16" width="90" height="38" rx="6" fill="#FFFFFF" stroke="#8C4B5A" strokeWidth="1.2" />
        <text x="0" y="-2" textAnchor="middle" fill="#671A31" fontSize="12">🏡</text>
        <text x="0" y="12" textAnchor="middle" fill="#4A1020" fontSize="9" fontWeight="700" fontFamily="'DM Sans',sans-serif">Kp. Batudatar</text>
      </g>

      {/* ── VENUE MARKER PIN & CALLOUT CARD (HIGH VISIBILITY) ── */}
      {/* Pin Line to Road */}
      <line x1="320" y1="200" x2="320" y2="140" stroke="#E02853" strokeWidth="3" strokeDasharray="3 3" />

      {/* Location Pin */}
      <g transform="translate(320,135)">
        <circle cx="0" cy="0" r="18" fill="#E02853" stroke="#FFFFFF" strokeWidth="3" />
        <circle cx="0" cy="0" r="7" fill="#FFFFFF" />
        <text x="0" y="4" textAnchor="middle" fill="#E02853" fontSize="10" fontWeight="900">★</text>
      </g>

      {/* LEUWI ASRI RESTO HIGH CONTRAST CALLOUT CARD */}
      <g transform="translate(350,110)">
        {/* Card Shadow/Outline */}
        <rect x="0" y="0" width="205" height="52" rx="8" fill="#671A31" stroke="#FFFFFF" strokeWidth="2" filter="drop-shadow(0px 4px 6px rgba(0,0,0,0.25))" />
        {/* Tag Header */}
        <rect x="10" y="8" width="85" height="16" rx="4" fill="#FFD7E0" />
        <text x="52" y="19" textAnchor="middle" fill="#671A31" fontSize="9" fontWeight="900" fontFamily="'DM Sans',sans-serif">
          📍 LOKASI UTAMA
        </text>
        {/* Venue Title */}
        <text x="12" y="38" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="'DM Sans',sans-serif">
          Leuwi Asri Resto
        </text>
        {/* KM Subtitle */}
        <text x="135" y="37" fill="#FFDCE5" fontSize="10" fontWeight="700" fontFamily="'DM Sans',sans-serif">
          (KM 10)
        </text>
      </g>

      {/* ── COMPASS (CLEAN VECTOR DIAL) ── */}
      <g transform="translate(55,345)">
        <circle cx="0" cy="0" r="26" fill="#FFFFFF" stroke="#4A1020" strokeWidth="2" />
        <circle cx="0" cy="0" r="22" fill="none" stroke="#F0DFD5" strokeWidth="1" />
        {/* North Needle */}
        <path d="M0,0 L-5,-4 L0,-18 L5,-4 Z" fill="#E02853" />
        {/* South Needle */}
        <path d="M0,0 L-5,4 L0,18 L5,4 Z" fill="#75525E" />
        {/* Compass Letters */}
        <text x="0" y="-20" textAnchor="middle" fill="#E02853" fontSize="10" fontWeight="900" fontFamily="'DM Sans',sans-serif">U</text>
        <text x="18" y="4" textAnchor="middle" fill="#4A1020" fontSize="9" fontWeight="800" fontFamily="'DM Sans',sans-serif">T</text>
        <text x="0" y="24" textAnchor="middle" fill="#75525E" fontSize="9" fontWeight="800" fontFamily="'DM Sans',sans-serif">S</text>
        <text x="-18" y="4" textAnchor="middle" fill="#4A1020" fontSize="9" fontWeight="800" fontFamily="'DM Sans',sans-serif">B</text>
      </g>

    </svg>
  )
}


export default function PrintInvitation() {
  return (
    <main className="print-document">

      {/* ══ SECTION 1: COVER ══ */}
      <section className="print-sheet print-cover">
        <img className="print-cover-art" src={coverArt} alt="" />
        <div className="print-cover-copy">
          <small>An Intimate Wedding</small>
          <p>The Wedding of</p>
          <h1><span>Rahayu</span><i>&amp;</i><span>Farhan</span></h1>
          <div className="print-cover-date"><strong>{day}</strong><span>{month}<br />{year}</span></div>
        </div>
      </section>

      {/* ══ SECTION 2: TEKS UNDANGAN ══ */}
      <section className="print-sheet print-details">
        <p className="print-bismillah">{WEDDING.bismillah}</p>
        <Ornament />
        <p className="print-greeting">{WEDDING.assalamualaikum}</p>
        <p className="print-intro">
          Dengan memohon rahmat dan ridha Allah Subhanahu Wa Ta'ala serta dengan
          penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri
          walimatul ursy putra-putri kami:
        </p>
        <div className="print-couple">
          <article><h2>{WEDDING.brideFull}</h2><p>{WEDDING.brideDesc}</p></article>
          <span>&amp;</span>
          <article><h2>{WEDDING.groomFull}</h2><p>{WEDDING.groomDesc}</p></article>
        </div>
        <Divider />
        <p className="print-event-title">Insya Allah akan diselenggarakan pada:</p>
        <div className="print-event-detail">
          <div className="print-event-row">
            <div className="print-event-label">Hari / Tanggal</div>
            <div className="print-event-val"><b>{dayName}, {day} {month} {year}</b></div>
          </div>
          <div className="print-event-row">
            <div className="print-event-label">Akad Nikah</div>
            <div className="print-event-val"><b>08.00 WIB</b><small>s/d selesai</small></div>
          </div>
          <div className="print-event-row">
            <div className="print-event-label">Walimah</div>
            <div className="print-event-val"><b>10.00 WIB</b><small>s/d selesai</small></div>
          </div>
          <div className="print-event-row">
            <div className="print-event-label">Tempat</div>
            <div className="print-event-val"><b>{WEDDING.location}</b><small>{WEDDING.address}</small></div>
          </div>
        </div>
        <Divider />
        <p className="print-closing">
          Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila
          Bapak/Ibu/Saudara/i berkenan hadir serta memberikan doa restu kepada
          kedua mempelai.
        </p>
        <p className="print-hamdallah">{WEDDING.hamdalah}</p>
        <p className="print-wassalam">{WEDDING.closingAku}</p>
        <p className="print-ttd">Hormat kami,</p>
        <p className="print-ttd-names"><em>Rahayu</em> &amp; <em>Farhan</em></p>
        <p className="print-ttd-names" style={{fontSize:'5.5pt', color:'#9b6676', marginTop:'0'}}>beserta keluarga</p>
      </section>

      {/* ══ SECTION 3: DENAH LOKASI ══ */}
      <section className="print-sheet print-map-sheet">
        <Ornament />
        <p className="print-map-title">Denah Menuju Lokasi</p>
        <p className="print-map-venue">{WEDDING.location}</p>
        <p className="print-map-address">{WEDDING.address}</p>
        <DetailedMap />
        <div className="print-map-footer">
          <div className="print-qr-block">
            <QRCodeSVG value={WEDDING.mapsUrl} size={72} level="H"
                       bgColor="#fffafa" fgColor="#671a31" marginSize={1} />
            <div>
              <strong>Pindai untuk navigasi</strong>
              <span>Google Maps</span>
            </div>
          </div>
          <p className="print-map-tip">
            Dari Garut Kota ikuti Jl. Raya Bayongbong ±10 km.
            Lokasi di kiri jalan tepat di KM 10, Kp. Batudatar.
          </p>
        </div>
      </section>

    </main>
  )
}
