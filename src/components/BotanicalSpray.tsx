interface BotanicalSprayProps {
  className?: string
  flip?: boolean
}

export function BotanicalSpray({ className = '', flip = false }: BotanicalSprayProps) {
  return (
    <span aria-hidden className={`inline-block ${className}`.trim()}>
      <img
        src="/botanical-spray.png"
        alt=""
        draggable={false}
        className="block h-auto w-full max-w-none object-contain"
        style={flip ? { transform: 'scaleX(-1)' } : undefined}
      />
    </span>
  )
}
