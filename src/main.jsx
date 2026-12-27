import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'
import Home from './pages/Home.jsx'
import Share from './pages/Share.jsx'
import LazyAdmin from './components/LazyAdmin.jsx'
import { WEDDING, THEMES } from './lib/config.js'

const t = THEMES[WEDDING.theme] || THEMES.pink
document.documentElement.style.setProperty('--accent', t.accent)
document.documentElement.style.setProperty('--accent-soft', t.accentSoft)
document.documentElement.style.setProperty('--gold', t.gold)
document.documentElement.style.setProperty('--ink', t.ink)
document.documentElement.style.setProperty('--bg', t.bg)
document.documentElement.style.setProperty('--surface', t.surface || '#fff')
document.documentElement.style.setProperty('--surface-alt', t.surfaceAlt || t.accentSoft)
document.documentElement.style.setProperty('--deep', t.deep || t.accent)
document.documentElement.style.setProperty('--rose', t.rose || t.accentSoft)
document.title = `Undangan Pernikahan ${WEDDING.shortName}`

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/to*" element={<Home />} />
        <Route path="/share" element={<Share />} />
        <Route path="/kaoayy" element={<LazyAdmin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
