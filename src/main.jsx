import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import Home from './pages/Home.jsx'
import Admin from './pages/Admin.jsx'
import { WEDDING, THEMES } from './lib/config.js'

const t = THEMES[WEDDING.theme] || THEMES.pink
document.documentElement.style.setProperty('--accent', t.accent)
document.documentElement.style.setProperty('--accent-soft', t.accentSoft)
document.documentElement.style.setProperty('--gold', t.gold)
document.documentElement.style.setProperty('--ink', t.ink)
document.documentElement.style.setProperty('--bg', t.bg)
document.title = `Undangan Pernikahan ${WEDDING.shortName}`

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
