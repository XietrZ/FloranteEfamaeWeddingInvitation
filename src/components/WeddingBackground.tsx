/**
 * Fixed atmospheric wedding backdrop: soft paper wash + floral corner motifs.
 * Sits behind page content; does not capture pointer events.
 */
export function WeddingBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden>
      <div className="absolute inset-0 bg-beige-50" />

      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.55]"
        style={{ backgroundImage: 'url(/wedding-bg.jpg)' }}
      />

      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse 90% 60% at 50% 8%, rgba(228, 235, 228, 0.55) 0%, transparent 58%),
            radial-gradient(ellipse 70% 50% at 0% 100%, rgba(232, 223, 210, 0.45) 0%, transparent 50%),
            radial-gradient(ellipse 70% 50% at 100% 100%, rgba(200, 213, 200, 0.35) 0%, transparent 50%),
            linear-gradient(180deg, rgba(251, 249, 245, 0.35) 0%, rgba(243, 238, 230, 0.55) 100%)
          `,
        }}
      />

      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />

      <FloralCorner className="absolute -left-6 -top-4 h-44 w-44 text-sage-400/45 sm:h-56 sm:w-56" />
      <FloralCorner className="absolute -right-6 -top-4 h-44 w-44 scale-x-[-1] text-sage-400/45 sm:h-56 sm:w-56" />
      <FloralCorner className="absolute -bottom-8 -left-4 h-40 w-40 rotate-180 scale-x-[-1] text-sage-500/35 sm:h-52 sm:w-52" />
      <FloralCorner className="absolute -bottom-8 -right-4 h-40 w-40 rotate-180 text-sage-500/35 sm:h-52 sm:w-52" />

      <svg
        className="absolute left-1/2 top-[12%] h-16 w-16 -translate-x-1/2 text-sage-300/30 sm:h-20 sm:w-20"
        viewBox="0 0 64 64"
        fill="none"
      >
        <path
          d="M32 52C32 52 14 38 8 28C16 22 24 14 32 8C40 14 48 22 56 28C50 38 32 52 32 52Z"
          stroke="currentColor"
          strokeWidth="1.2"
        />
        <circle cx="32" cy="28" r="2.5" fill="currentColor" opacity="0.7" />
      </svg>
    </div>
  )
}

function FloralCorner({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" fill="none">
      <path
        d="M18 160C28 120 48 88 78 62"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M32 148C52 118 82 92 118 74"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M78 62C70 48 62 34 58 18"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M78 62C92 50 108 42 128 38"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <ellipse
        cx="54"
        cy="34"
        rx="14"
        ry="7"
        transform="rotate(-35 54 34)"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.12"
      />
      <ellipse
        cx="120"
        cy="48"
        rx="16"
        ry="8"
        transform="rotate(20 120 48)"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <ellipse
        cx="96"
        cy="86"
        rx="18"
        ry="8"
        transform="rotate(-55 96 86)"
        stroke="currentColor"
        strokeWidth="1.1"
        fill="currentColor"
        fillOpacity="0.08"
      />
      <ellipse
        cx="48"
        cy="108"
        rx="15"
        ry="7"
        transform="rotate(-70 48 108)"
        stroke="currentColor"
        strokeWidth="1"
        fill="currentColor"
        fillOpacity="0.1"
      />
      <circle cx="78" cy="62" r="3" fill="currentColor" fillOpacity="0.35" />
    </svg>
  )
}
