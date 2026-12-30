import { initializeApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

function cleanEnv(value: string | undefined): string | undefined {
  if (!value) return undefined
  const trimmed = value.trim()
  if (!trimmed) return undefined
  if (
    trimmed.startsWith('#') ||
    trimmed.includes('YOUR_') ||
    trimmed.includes('your-') ||
    trimmed === 'placeholder'
  ) {
    return undefined
  }
  return trimmed
}

const firebaseConfig = {
  apiKey: cleanEnv(import.meta.env.VITE_FIREBASE_API_KEY as string | undefined),
  authDomain: cleanEnv(import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined),
  projectId: cleanEnv(import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined),
  storageBucket: cleanEnv(import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined),
  messagingSenderId: cleanEnv(
    import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  ),
  appId: cleanEnv(import.meta.env.VITE_FIREBASE_APP_ID as string | undefined),
}

const databaseId =
  cleanEnv(import.meta.env.VITE_FIREBASE_DATABASE_ID as string | undefined) ?? 'wedding'

/** True only when real Firebase web credentials are present and usable. */
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.authDomain &&
    firebaseConfig.projectId &&
    firebaseConfig.appId,
)

/** Local browser-storage demo mode used when Firebase is not configured. */
export const isDemoMode = !isFirebaseConfigured

export const firebaseApp: FirebaseApp | null = isFirebaseConfigured
  ? initializeApp({
      apiKey: firebaseConfig.apiKey,
      authDomain: firebaseConfig.authDomain,
      projectId: firebaseConfig.projectId,
      storageBucket: firebaseConfig.storageBucket,
      messagingSenderId: firebaseConfig.messagingSenderId,
      appId: firebaseConfig.appId,
    })
  : null

export const auth: Auth | null = firebaseApp ? getAuth(firebaseApp) : null

export const db: Firestore | null = firebaseApp
  ? getFirestore(firebaseApp, databaseId)
  : null

export function requireDb(): Firestore {
  if (!db) throw new Error('Firebase is not configured.')
  return db
}

export function requireAuth(): Auth {
  if (!auth) throw new Error('Firebase is not configured.')
  return auth
}
