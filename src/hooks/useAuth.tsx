import type { User } from 'firebase/auth'
import { onAuthStateChanged, signInWithEmailAndPassword, signOut as firebaseSignOut } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { demoIsAuthenticated, demoSignIn, demoSignOut } from '../lib/demo'
import { db, isDemoMode, requireAuth, requireDb } from '../lib/firebase'

const DEMO_USER = {
  uid: 'demo-admin',
  email: 'admin@paulandyan.demo',
} as User

interface AuthContextValue {
  user: User | null
  isAdmin: boolean
  loading: boolean
  signIn: (email: string, password: string) => Promise<boolean>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

async function checkIsAdmin(nextUser: User | null): Promise<boolean> {
  if (!nextUser || !db) return false
  const snapshot = await getDoc(doc(requireDb(), 'admins', nextUser.uid))
  return snapshot.exists()
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isDemoMode) {
      const signedIn = demoIsAuthenticated()
      if (signedIn) {
        setUser(DEMO_USER)
        setIsAdmin(true)
      }
      setLoading(false)
      return
    }

    const unsubscribe = onAuthStateChanged(requireAuth(), (nextUser) => {
      setUser(nextUser)
      void checkIsAdmin(nextUser)
        .then((allowed) => setIsAdmin(allowed))
        .catch(() => setIsAdmin(false))
        .finally(() => setLoading(false))
    })

    return unsubscribe
  }, [])

  const signIn = useCallback(async (email: string, password: string) => {
    if (isDemoMode) {
      const allowed = demoSignIn(email, password)
      if (allowed) {
        setUser(DEMO_USER)
        setIsAdmin(true)
      } else {
        setUser(null)
        setIsAdmin(false)
      }
      return allowed
    }

    const credential = await signInWithEmailAndPassword(requireAuth(), email, password)
    const nextUser = credential.user
    setUser(nextUser)

    const allowed = await checkIsAdmin(nextUser)
    setIsAdmin(allowed)
    return allowed
  }, [])

  const signOut = useCallback(async () => {
    if (isDemoMode) {
      demoSignOut()
      setUser(null)
      setIsAdmin(false)
      return
    }

    await firebaseSignOut(requireAuth())
    setUser(null)
    setIsAdmin(false)
  }, [])

  const value = useMemo(
    () => ({ user, isAdmin, loading, signIn, signOut }),
    [user, isAdmin, loading, signIn, signOut],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
