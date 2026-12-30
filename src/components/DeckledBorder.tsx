/**
 * Burnt/deckled frame overlay.
 * Sits on the capped, centered invitation frame — not the full wide viewport —
 * so the scorched edge keeps the same visual weight on large screens.
 */
export function DeckledBorder() {
  return (
    <div className="deckled-border pointer-events-none z-20 overflow-hidden" aria-hidden>
      <img
        src="/burnt-border-sage.png"
        alt=""
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-fill"
      />
    </div>
  )
}
