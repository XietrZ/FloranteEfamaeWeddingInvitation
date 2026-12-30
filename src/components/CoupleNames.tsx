import { useLayoutEffect, useRef, type CSSProperties, type ElementType } from 'react'

interface CoupleNamesProps {
  names: string
  className?: string
  style?: CSSProperties
  as?: 'h1' | 'h2' | 'p' | 'span'
  /** Intro card uses Italianno; everywhere else keeps Great Vibes. */
  script?: 'great-vibes' | 'italianno'
  /** Stacked (default) or a single shrinking line. */
  layout?: 'stacked' | 'inline'
}

function splitCoupleNames(names: string): { groom: string; bride: string } | null {
  const match = names.match(/^(.*?)\s*(?:&|and)\s*(.*)$/i)
  if (!match) return null
  const groom = match[1].trim()
  const bride = match[2].trim()
  if (!groom || !bride) return null
  return { groom, bride }
}

/**
 * Stacked couple names:
 *   Paul Alvin
 *   &
 *   Dianne Joy
 * Or inline: Paul Alvin & Dianne Joy (shrinks to stay one line).
 * Default script is Great Vibes; intro cards pass Italianno.
 * Ampersand uses Cormorant Garamond, with short hairline rules on intros.
 */
export function CoupleNames({
  names,
  className = '',
  style,
  as: Tag = 'span',
  script = 'great-vibes',
  layout = 'stacked',
}: CoupleNamesProps) {
  const rootRef = useRef<HTMLElement>(null)
  const parts = splitCoupleNames(names)
  const useItalianno = script === 'italianno'
  const inline = layout === 'inline'
  const nameFontClass = useItalianno ? '' : 'font-couple'
  const nameFontStyle: CSSProperties | undefined = useItalianno
    ? { fontFamily: "'Italianno', cursive", fontWeight: 400 }
    : undefined

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return

    const fit = () => {
      root.style.fontSize = ''
      const base = Number.parseFloat(getComputedStyle(root).fontSize)
      if (!Number.isFinite(base) || base <= 0) return

      let size = base
      const min = inline ? Math.min(12, base) : Math.min(18, base)
      root.style.fontSize = `${size}px`

      const measureOverflow = () => {
        if (inline) {
          const line = root.querySelector<HTMLElement>('[data-couple-line]')
          const width = line?.scrollWidth ?? root.scrollWidth
          return width > root.clientWidth + 0.5
        }
        const nameNodes = root.querySelectorAll<HTMLElement>('[data-couple-name]')
        if (nameNodes.length === 0) return false
        return Array.from(nameNodes).some(
          (node) => node.scrollWidth > root.clientWidth + 0.5,
        )
      }

      while (size > min && measureOverflow()) {
        size -= 0.5
        root.style.fontSize = `${size}px`
      }
    }

    fit()
    void document.fonts?.ready.then(() => fit())
    const observer = new ResizeObserver(() => fit())
    observer.observe(root)
    return () => observer.disconnect()
  }, [names, className, script, layout, inline])

  if (!parts) {
    return (
      <Tag
        ref={rootRef as never}
        className={`${nameFontClass} max-w-full whitespace-nowrap ${className}`.trim()}
        style={{ ...nameFontStyle, ...style }}
        data-couple-name
      >
        {names}
      </Tag>
    )
  }

  const Component = Tag as ElementType

  if (inline) {
    return (
      <Component
        ref={rootRef}
        className={`flex w-full max-w-full items-center justify-center leading-none ${nameFontClass} ${className}`.trim()}
        style={{ ...nameFontStyle, ...style }}
      >
        <span
          data-couple-line
          className="inline-flex max-w-none items-baseline gap-[0.28em] whitespace-nowrap"
        >
          <span>{parts.groom}</span>
          <span className="font-display text-[0.42em] font-medium not-italic leading-none tracking-normal text-sage-600">
            &
          </span>
          <span>{parts.bride}</span>
        </span>
      </Component>
    )
  }

  return (
    <Component
      ref={rootRef}
      className={`flex w-full max-w-full flex-col items-center leading-[0.95] ${nameFontClass} ${className}`.trim()}
      style={{ ...nameFontStyle, ...style }}
    >
      <span data-couple-name className="max-w-full whitespace-nowrap">
        {parts.groom}
      </span>
      <span
        className="my-[0.02em] flex items-center justify-center gap-1.5 text-sage-600"
        aria-hidden
      >
        {useItalianno ? <span className="h-px w-3.5 bg-sage-400/90 sm:w-4" /> : null}
        <span className="font-display text-[0.28em] font-medium not-italic leading-none tracking-normal">
          &
        </span>
        {useItalianno ? <span className="h-px w-3.5 bg-sage-400/90 sm:w-4" /> : null}
      </span>
      <span data-couple-name className="max-w-full whitespace-nowrap">
        {parts.bride}
      </span>
    </Component>
  )
}
