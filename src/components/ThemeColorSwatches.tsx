import { WEDDING_THEME_COLORS } from '../lib/themeColors'

function isLight(hex: string) {
  const value = hex.replace('#', '')
  const r = Number.parseInt(value.slice(0, 2), 16)
  const g = Number.parseInt(value.slice(2, 4), 16)
  const b = Number.parseInt(value.slice(4, 6), 16)
  return (r * 299 + g * 587 + b * 114) / 1000 > 186
}

export function ThemeColorSwatches() {
  return (
    <div className="mt-5">
      <p className="mb-3 text-xs font-medium uppercase tracking-[0.18em] text-sage-500">
        Suggested colors
      </p>
      <ul className="flex flex-wrap gap-4 sm:gap-5">
        {WEDDING_THEME_COLORS.map((color) => (
          <li key={color.hex} className="flex w-[4.5rem] flex-col items-center gap-2 text-center">
            <span
              className={`h-11 w-11 rounded-full shadow-sm shadow-sage-900/10 ${
                isLight(color.hex) ? 'ring-1 ring-sage-300/70' : 'ring-1 ring-black/5'
              }`}
              style={{ backgroundColor: color.hex }}
              title={color.name}
              aria-label={color.name}
            />
            <span className="text-[11px] leading-tight text-sage-600">{color.name}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
