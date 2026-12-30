import { useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from '../../lib/demo'
import { isDemoMode } from '../../lib/firebase'

interface AdminLoginFormProps {
  onSuccess?: () => void
}

export function AdminLoginForm({ onSuccess }: AdminLoginFormProps) {
  const { signIn, signOut } = useAuth()
  const [email, setEmail] = useState(isDemoMode ? DEMO_ADMIN_EMAIL : '')
  const [password, setPassword] = useState(isDemoMode ? DEMO_ADMIN_PASSWORD : '')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const allowed = await signIn(email.trim(), password)
      if (!allowed) {
        await signOut()
        throw new Error(
          isDemoMode
            ? 'Invalid demo credentials.'
            : 'This account is not authorized as an administrator.',
        )
      }
      onSuccess?.()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-[100dvh] items-center justify-center px-6 py-12">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="w-full max-w-md rounded-3xl border border-sage-200/80 bg-white/70 p-8 shadow-sm shadow-sage-900/5 backdrop-blur"
      >
        <p className="text-xs font-medium uppercase tracking-[0.28em] text-sage-500">Admin</p>
        <h1 className="mt-2 font-display text-3xl text-sage-900">Sign in</h1>
        <p className="mt-2 text-sm text-sage-600">
          Only authorized administrators can manage invitations and RSVPs.
        </p>

        {isDemoMode && (
          <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <p className="font-medium">Demo credentials</p>
            <p className="mt-1">
              Email: <code className="text-xs">{DEMO_ADMIN_EMAIL}</code>
            </p>
            <p>
              Password: <code className="text-xs">{DEMO_ADMIN_PASSWORD}</code>
            </p>
          </div>
        )}

        <label className="mt-8 block text-sm text-sage-700">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
          />
        </label>

        <label className="mt-4 block text-sm text-sage-700">
          Password
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
          />
        </label>

        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-full bg-sage-700 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-beige-50 transition hover:bg-sage-800 disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>

        <Link to="/" className="mt-6 block text-center text-xs uppercase tracking-[0.18em] text-sage-500">
          Back to invitation home
        </Link>
      </form>
    </main>
  )
}

/** Legacy path — always use `/admin`. */
export function AdminLoginPage() {
  return <Navigate to="/admin" replace />
}
