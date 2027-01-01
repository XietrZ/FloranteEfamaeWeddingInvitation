interface BotanicalSprayProps {
  className?: string
  flip?: boolean
}

export function BotanicalSpray({ className = '', flip = false }: BotanicalSprayProps) {
  return (
    <svg
      viewBox="0 0 220 220"
      className={className}
      aria-hidden
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <g fill="none" stroke="#6f8b6d" strokeWidth="1.4" strokeLinecap="round">
        <path d="M28 188C62 150 78 112 92 62" />
        <path d="M92 62C118 78 148 86 188 78" />
        <path d="M70 128C98 118 128 128 158 154" />
      </g>
      <g fill="#7d9778">
        <ellipse cx="54" cy="150" rx="16" ry="28" transform="rotate(-28 54 150)" />
        <ellipse cx="78" cy="108" rx="14" ry="26" transform="rotate(-18 78 108)" />
        <ellipse cx="96" cy="70" rx="13" ry="24" transform="rotate(8 96 70)" />
        <ellipse cx="128" cy="78" rx="18" ry="11" transform="rotate(18 128 78)" />
        <ellipse cx="162" cy="82" rx="16" ry="10" transform="rotate(8 162 82)" />
        <ellipse cx="118" cy="132" rx="17" ry="10" transform="rotate(28 118 132)" />
        <ellipse cx="148" cy="150" rx="15" ry="9" transform="rotate(32 148 150)" />
      </g>
      <g fill="#dfe8d8" opacity="0.95">
        <ellipse cx="46" cy="168" rx="11" ry="20" transform="rotate(-34 46 168)" />
        <ellipse cx="108" cy="92" rx="12" ry="20" transform="rotate(22 108 92)" />
        <ellipse cx="176" cy="74" rx="10" ry="18" transform="rotate(24 176 74)" />
      </g>
      <g>
        <circle cx="86" cy="86" r="16" fill="#f7f4ee" />
        <circle cx="86" cy="86" r="6" fill="#e7d7a4" />
        <circle cx="150" cy="118" r="13" fill="#f4f1ea" />
        <circle cx="150" cy="118" r="5" fill="#e4d3a0" />
      </g>
    </svg>
  )
}
