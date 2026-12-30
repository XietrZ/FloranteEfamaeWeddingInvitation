import { useEffect, useState } from 'react'
import {
  isWeddingMusicMuted,
  subscribeWeddingMusic,
  toggleWeddingMusicMute,
} from '../lib/weddingMusic'

export function MusicToggle() {
  const [muted, setMuted] = useState(isWeddingMusicMuted)

  useEffect(() => subscribeWeddingMusic(() => setMuted(isWeddingMusicMuted())), [])

  return (
    <button
      type="button"
      onClick={toggleWeddingMusicMute}
      aria-label={muted ? 'Unmute music' : 'Mute music'}
      className="invite-music-btn fixed z-40 flex h-11 w-11 items-center justify-center rounded-full border border-[#D6C9B6]/90 bg-[#FEFDF8]/92 text-[#8A7B68] shadow-[0_4px_16px_rgba(63,70,56,0.08)] backdrop-blur-sm transition hover:bg-white hover:text-[#3F4638] focus:outline-none focus-visible:ring-2 focus-visible:ring-sage-400"
    >
      {muted ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
          <path
            d="M11 5 6.5 9H3v6h3.5L11 19V5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="m16 10 5 5M21 10l-5 5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden>
          <path
            d="M11 5 6.5 9H3v6h3.5L11 19V5Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 9.5a4.5 4.5 0 0 1 0 5M18 7a8 8 0 0 1 0 10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      )}
    </button>
  )
}
