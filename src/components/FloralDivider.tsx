export function FloralDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-sage-400 ${className}`} aria-hidden>
      <span className="h-px w-10 bg-gradient-to-r from-transparent to-sage-300 sm:w-16" />
      <svg width="28" height="16" viewBox="0 0 28 16" fill="none" className="opacity-80">
        <path
          d="M14 14C14 14 8 10 4 8C8 6 11 4 14 2C17 4 20 6 24 8C20 10 14 14 14 14Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="none"
        />
        <circle cx="14" cy="8" r="1.4" fill="currentColor" />
      </svg>
      <span className="h-px w-10 bg-gradient-to-l from-transparent to-sage-300 sm:w-16" />
    </div>
  )
}
