import { useEffect, useRef, useState } from 'react'
import { WEDDING } from '../lib/config.js'
import {
  isPlayPending,
  playWeddingMusic,
  sendYTCommand,
  setActiveAudio,
  setActiveYTFrame,
  setPlayPending,
  subscribePlayRequest,
} from '../lib/musicController.js'

function youtubeId(url = '') {
  return url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([^?&/]+)/)?.[1] || null
}

export default function Music({ hidden = false }) {
  const videoId = youtubeId(WEDDING.musicUrl)
  const [playing, setPlaying] = useState(false)
  const [mountYT, setMountYT] = useState(false)
  const audioRef = useRef(null)
  const frameRef = useRef(null)
  const ytSrcRef = useRef(null)

  // Register local <audio> element synchronously for iOS Safari tap-to-play
  useEffect(() => {
    if (!WEDDING.musicUrl || videoId) return undefined
    const audio = audioRef.current
    if (!audio) return undefined
    audio.volume = 0.55
    setActiveAudio(audio)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    audio.addEventListener('play', onPlay)
    audio.addEventListener('pause', onPause)
    return () => {
      audio.removeEventListener('play', onPlay)
      audio.removeEventListener('pause', onPause)
      setActiveAudio(null)
    }
  }, [videoId])

  // Track mounted YouTube iframe ref
  useEffect(() => {
    setActiveYTFrame(frameRef.current)
    return () => setActiveYTFrame(null)
  }, [mountYT])

  // Listen for direct playWeddingMusic() calls (e.g. if YouTube iframe isn't mounted yet)
  useEffect(() => {
    const unsubscribe = subscribePlayRequest(() => {
      if (videoId && !mountYT) setMountYT(true)
    })
    window.addEventListener('wedding:play-music', playWeddingMusic)
    return () => {
      unsubscribe()
      window.removeEventListener('wedding:play-music', playWeddingMusic)
    }
  }, [videoId, mountYT])

  // For YouTube embeds: keep initial page paint fast, then preload iframe on first touch or short idle
  useEffect(() => {
    if (!videoId || mountYT) return undefined
    const preload = () => setMountYT(true)
    window.addEventListener('pointerdown', preload, { once: true, passive: true })
    window.addEventListener('touchstart', preload, { once: true, passive: true })
    const timer = window.setTimeout(preload, 3500)
    return () => {
      window.removeEventListener('pointerdown', preload)
      window.removeEventListener('touchstart', preload)
      window.clearTimeout(timer)
    }
  }, [videoId, mountYT])

  // Listen to real YouTube player state so the button stays accurate if iOS blocks autoplay
  useEffect(() => {
    if (!videoId) return undefined
    const onMessage = (event) => {
      if (typeof event.origin === 'string' && !event.origin.includes('youtube')) return
      let data = event.data
      if (typeof data === 'string') {
        try { data = JSON.parse(data) } catch { return }
      }
      if (data?.event === 'onStateChange') {
        if (data.info === 1) setPlaying(true)
        else if (data.info === 2 || data.info === 0) setPlaying(false)
      }
      if (data?.event === 'infoDelivery' && typeof data.info?.playerState === 'number') {
        if (data.info.playerState === 1) setPlaying(true)
        else if (data.info.playerState === 2 || data.info.playerState === 0) setPlaying(false)
      }
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [videoId])

  if (!WEDDING.musicUrl) return null

  const handleFrameLoad = () => {
    frameRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening' }), '*')
    if (isPlayPending()) {
      sendYTCommand(frameRef.current, 'unMute')
      sendYTCommand(frameRef.current, 'playVideo')
    }
  }

  const toggle = () => {
    if (videoId) {
      if (!mountYT) {
        setPlayPending(true)
        setMountYT(true)
        return
      }
      if (playing) {
        setPlayPending(false)
        sendYTCommand(frameRef.current, 'pauseVideo')
        setPlaying(false)
      } else {
        setPlayPending(true)
        sendYTCommand(frameRef.current, 'unMute')
        sendYTCommand(frameRef.current, 'playVideo')
      }
      return
    }
    const audio = audioRef.current
    if (!audio) return
    if (audio.paused) {
      setPlayPending(true)
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false))
    } else {
      setPlayPending(false)
      audio.pause()
      setPlaying(false)
    }
  }

  if (videoId && mountYT && !ytSrcRef.current) {
    const origin = typeof window !== 'undefined' ? encodeURIComponent(window.location.origin) : ''
    ytSrcRef.current = `https://www.youtube.com/embed/${videoId}?autoplay=${isPlayPending() ? 1 : 0}&loop=1&playlist=${videoId}&controls=0&enablejsapi=1&playsinline=1&rel=0&origin=${origin}`
  }

  return (
    <>
      {!videoId && (
        <audio
          ref={audioRef}
          src={WEDDING.musicUrl}
          preload="auto"
          loop
          playsInline
        />
      )}
      {videoId && mountYT && (
        <iframe
          ref={frameRef}
          onLoad={handleFrameLoad}
          title={WEDDING.musicTitle || 'Musik Undangan'}
          src={ytSrcRef.current}
          allow="autoplay; encrypted-media"
          className="fixed w-8 h-8 -left-16 bottom-0 opacity-0 pointer-events-none"
        />
      )}
      <div className={`music-control fixed bottom-24 right-5 z-40 flex items-center gap-2 ${hidden ? 'is-hidden' : ''}`} aria-hidden={hidden || undefined}>
        <span className="music-label hidden sm:block">
          <small>{playing ? 'Sedang diputar' : 'Musik latar'}</small>
          <strong>{WEDDING.musicTitle || 'A Thousand Years'}</strong>
        </span>
        <button
          type="button"
          onClick={toggle}
          tabIndex={hidden ? -1 : 0}
          aria-label={playing ? 'Jeda musik' : 'Putar musik'}
          aria-pressed={playing}
          className={`w-[52px] h-[52px] rounded-full bg-[var(--accent)] text-white text-xl shadow-lg transition-opacity border border-white/20 ${playing ? 'music-playing' : 'opacity-75'}`}
        >
          {playing ? '♫' : '♪'}
        </button>
      </div>
    </>
  )
}
