# Florante & Efamae Kaecy — Wedding Invitation

A premium digital wedding invitation built with React, TypeScript, Tailwind CSS, Framer Motion, Firebase, and Vercel.

The public site at `/` shares wedding details without personalized greetings or RSVP. Guests open a personalized `/invite/:token` link to RSVP. Administrators manage everything from `/admin`.

## Stack

- React + TypeScript (Vite)
- Tailwind CSS
- Framer Motion
- Firebase Authentication and Cloud Firestore
- Vercel hosting

## Quick start

```bash
npm install
cp .env.example .env.local
npm run dev
```

### Demo mode (no Firebase yet)

If `VITE_FIREBASE_*` env vars are missing, empty, or still set to placeholders, the app runs in **demo mode**:

- Amber **Demo mode** banner across the site
- Data saved in browser `localStorage`
- Dummy admin login:
  - Email: `admin@paulandyan.demo`
  - Password: `weddingdemo`
- Dummy invites (also listed in the admin overview):
  - `/invite/guest-token-001`
  - `/invite/guest-token-002`
  - `/invite/guest-token-003`

When real Firebase env vars are set, demo mode turns off and the banner disappears.

### Firebase env

```env
VITE_FIREBASE_API_KEY=YOUR_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_APP_ID
VITE_FIREBASE_DATABASE_ID=wedding
```

These web config values are safe to expose in the frontend. Access is enforced by Firestore security rules.

## Firebase setup

1. Create a Firebase project and add a Web app.
2. Enable **Authentication → Email/Password** and create your admin user.
3. Create a Firestore Enterprise database named `wedding`.
4. Deploy rules and indexes:

```bash
npx -y firebase-tools@latest deploy --only firestore,auth
```

5. In Firestore, create `admins/{YOUR_AUTH_UID}` with:

```text
email: "you@example.com"
created_at: "2026-12-30T00:00:00.000Z"
```

6. Copy the web app config into `.env.local`.
7. Sign in at `/admin` once. The dashboard seeds default wedding settings and FAQs if they are missing.

Guest invitation access is token-gated through `invitations/{token}`. Guests can open one invite and submit RSVP fields only. They cannot list the guest collection. Admin CRUD is limited to signed-in users whose UID exists in `admins`.

## Local routes

| Path | Purpose |
| --- | --- |
| `/` | Public wedding invitation (details only, no RSVP) |
| `/invite/:token` | Personalized guest invitation + RSVP |
| `/admin` | Administrator sign-in and dashboard |

## Admin capabilities

- Summary cards for invited / accepted / declined / pending / messages
- Add, edit, delete guests and copy invite URLs
- Search and filter by RSVP status
- View guest messages
- Manage FAQ content
- Update wedding information without code changes
- Enable or disable RSVP updates
- Export guest list + RSVP results as CSV

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import the repo in Vercel.
3. Add the production `VITE_FIREBASE_*` env vars.
4. In Firebase Authentication, add the Vercel domain under **Authorized domains**.
5. Deploy. `vercel.json` rewrites all routes to `index.html` so invitation links work on refresh.
6. Optionally attach a custom domain in the Vercel project settings.

## Design notes

- Palette: sage green, beige, white
- Display type: Cormorant Garamond
- Body type: Outfit
- Opening curtain animation with Framer Motion
- RSVP is the first content after the curtain opens
- Wedding details live in collapsed FAQ accordions below RSVP
