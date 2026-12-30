import { isDemoMode } from '../lib/firebase'

export function DemoModeBanner() {
  if (!isDemoMode) return null

  return (
    <div
      role="status"
      className="sticky top-0 z-[60] border-b border-amber-300/60 bg-amber-50 px-4 py-2 text-center text-xs text-amber-950 sm:text-sm"
    >
      <strong className="font-medium">Demo mode</strong>
      <span className="mx-1.5 text-amber-800/70">·</span>
      Using dummy data and browser storage. Connect Firebase env vars to remove this label.
    </div>
  )
}
