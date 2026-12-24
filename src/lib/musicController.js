// Module-level refs so Splash's onClick handler can start audio 100% synchronously
// inside the exact iOS Safari user-gesture call stack.
let activeAudio = null
let activeYTFrame = null
let pendingPlay = false
const playListeners = new Set()

export function sendYTCommand(iframe, func, args = []) {
  iframe?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), '*')
}

export function setActiveAudio(audio) {
  activeAudio = audio
}

export function setActiveYTFrame(frame) {
  activeYTFrame = frame
}

export function isPlayPending() {
  return pendingPlay
}

export function setPlayPending(value) {
  pendingPlay = value
}

export function subscribePlayRequest(fn) {
  playListeners.add(fn)
  return () => playListeners.delete(fn)
}

export function playWeddingMusic() {
  pendingPlay = true
  if (activeAudio) {
    activeAudio.play().catch(() => {})
  } else if (activeYTFrame) {
    sendYTCommand(activeYTFrame, 'unMute')
    sendYTCommand(activeYTFrame, 'playVideo')
  }
  playListeners.forEach((fn) => fn())
}

