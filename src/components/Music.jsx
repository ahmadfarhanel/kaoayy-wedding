import { useEffect, useRef, useState } from 'react'
import { WEDDING } from '../lib/config.js'

function youtubeId(url = '') {
  return url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([^?&/]+)/)?.[1] || null
}

export default function Music() {
  const [playing, setPlaying] = useState(false)
  const [youtubeActive, setYoutubeActive] = useState(false)
  const audioRef = useRef(null)
  const frameRef = useRef(null)
  const videoId = youtubeId(WEDDING.musicUrl)

  const youtubeCommand = (func) => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*')
  }

  useEffect(() => {
    if (!WEDDING.musicUrl || videoId) return
    audioRef.current = new Audio(WEDDING.musicUrl)
    audioRef.current.loop = true
    audioRef.current.volume = 0.55
    audioRef.current.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    return () => audioRef.current?.pause()
  }, [videoId])

  useEffect(() => {
    const startMusic = () => {
      if (videoId) setYoutubeActive(true)
      else audioRef.current?.play().catch(() => setPlaying(false))
      setPlaying(true)
    }
    window.addEventListener('wedding:play-music', startMusic)
    return () => window.removeEventListener('wedding:play-music', startMusic)
  }, [videoId])

  if (!WEDDING.musicUrl) return null

  const toggle = () => {
    if (videoId) {
      if (!youtubeActive) {
        setYoutubeActive(true)
        setPlaying(true)
        return
      }
      youtubeCommand(playing ? 'pauseVideo' : 'playVideo')
      setPlaying((value) => !value)
      return
    }
    if (audioRef.current?.paused) {
      audioRef.current.play()
      setPlaying(true)
    } else {
      audioRef.current?.pause()
      setPlaying(false)
    }
  }

  return (
    <>
      {videoId && youtubeActive && (
        <iframe
          ref={frameRef}
          title="A Thousand Years — Christina Perri"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&controls=0&enablejsapi=1&playsinline=1`}
          allow="autoplay; encrypted-media"
          loading="lazy"
          onLoad={() => youtubeCommand('playVideo')}
          className="fixed w-px h-px -left-10 bottom-0 opacity-0 pointer-events-none"
        />
      )}
      <div className="music-control fixed bottom-24 right-5 z-40 flex items-center gap-2">
        <span className="music-label hidden sm:block">
          <small>Sedang diputar</small>
          <strong>{WEDDING.musicTitle || 'A Thousand Years'}</strong>
        </span>
        <button
          onClick={toggle}
          aria-label={playing ? 'Jeda musik' : 'Putar musik'}
          aria-pressed={playing}
          className={`w-[52px] h-[52px] rounded-full bg-[var(--accent)] text-white text-xl shadow-lg transition-opacity border border-white/20 ${playing ? 'music-playing' : 'opacity-70'}`}
        >
          {playing ? '♫' : '♪'}
        </button>
      </div>
    </>
  )
}
