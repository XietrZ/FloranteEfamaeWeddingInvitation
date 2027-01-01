const PLAYLIST = [
  encodeURI("/That's What Love Is.mp3"),
  encodeURI('/Its Always Been You.mp3'),
] as const

let audio: HTMLAudioElement | null = null
let trackIndex = 0
let started = false
const listeners = new Set<() => void>()

function getAudio() {
  if (!audio) {
    audio = new Audio(PLAYLIST[trackIndex])
    audio.loop = false
    audio.preload = 'auto'
    audio.volume = 0.55
    audio.addEventListener('volumechange', notify)
    audio.addEventListener('ended', playNextTrack)
  }
  return audio
}

function playNextTrack() {
  if (!audio) return
  trackIndex = (trackIndex + 1) % PLAYLIST.length
  audio.src = PLAYLIST[trackIndex]
  audio.load()
  void audio.play().catch(() => undefined)
  notify()
}

function notify() {
  listeners.forEach((listener) => listener())
}

/** Start music when the guest opens the invitation (browser requires a user gesture). */
export function startWeddingMusic() {
  const el = getAudio()
  if (started && !el.paused) return
  started = true
  el.muted = false
  void el.play().catch(() => {
    // Autoplay can still fail on some browsers; mute toggle can retry.
  })
  notify()
}

export function toggleWeddingMusicMute() {
  const el = getAudio()
  if (!started) {
    startWeddingMusic()
    return
  }
  el.muted = !el.muted
  if (!el.muted && el.paused) {
    void el.play().catch(() => undefined)
  }
  notify()
}

export function isWeddingMusicMuted() {
  return getAudio().muted
}

export function hasWeddingMusicStarted() {
  return started
}

export function subscribeWeddingMusic(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
