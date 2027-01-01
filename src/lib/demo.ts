import {
  ensureThemeColorFaq,
  THEME_COLOR_FAQ_ANSWER,
  THEME_COLOR_FAQ_QUESTION,
} from './themeColors'
import type {
  EntourageMemberPublic,
  EntourageRole,
  GuestRow,
  GuestSide,
  GuestWritableFields,
  InvitationPayload,
  RsvpStatus,
  WeddingFaq,
  WeddingSettings,
} from './types'

export const DEMO_ADMIN_EMAIL = 'admin@paulandyan.demo'
export const DEMO_ADMIN_PASSWORD = 'weddingdemo'
export const DEMO_STORAGE_KEY = 'paul-yan-wedding-demo-v4'
export const DEMO_AUTH_KEY = 'paul-yan-wedding-demo-auth'

export const DEMO_INVITE_LINKS = [
  { token: 'guest-token-001', guestName: 'Mr. and Mrs. Santos' },
  { token: 'guest-token-002', guestName: 'John and Jane' },
  { token: 'guest-token-003', guestName: 'The Reyes Family' },
] as const

interface DemoStore {
  settings: WeddingSettings
  faqs: WeddingFaq[]
  guests: GuestRow[]
}

function nowIso() {
  return new Date().toISOString()
}

function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`
}

function createToken() {
  return `guest-token-${crypto.randomUUID().slice(0, 8)}`
}

function defaultSettings(): WeddingSettings {
  return {
    id: 'demo-settings',
    couple_names: 'Florante & Efamae Kaecy',
    wedding_date: '2027-01-07T13:00:00+08:00',
    invitation_message:
      'Humbly request the honor of your presence to rejoice with us, as we celebrate the Holy Sacrament of Matrimony.',
    ceremony_location: 'Our Lady of the Most Holy Rosary Parish',
    ceremony_address: 'Naval, Biliran',
    ceremony_maps_url:
      'https://maps.google.com/?q=Our+Lady+of+the+Most+Holy+Rosary+Parish+Naval+Biliran',
    reception_location: 'Provincial Civic Center',
    reception_address: 'Calumpang, Naval',
    reception_maps_url:
      'https://maps.google.com/?q=Provincial+Civic+Center+Calumpang+Naval+Biliran',
    schedule_info: 'Ceremony begins at 1:00 PM. Guests are kindly requested to arrive by 12:30 PM.',
    dress_code: 'Formal attire in sage green and beige tones is warmly encouraged.',
    colors_to_avoid:
      'Please avoid wearing white, ivory, or sage green reserved for the couple and entourage.',
    plus_one_policy:
      'Your invitation is reserved for the names listed. Plus-ones are welcome only when noted on your invitation.',
    children_policy:
      'We lovingly request an adults-only celebration so that everyone may enjoy the evening.',
    parking_info: 'Complimentary parking is available at the venue.',
    contact_info: 'For questions, please message the couple directly.',
    allow_rsvp_updates: true,
    created_at: nowIso(),
    updated_at: nowIso(),
  }
}

function defaultFaqs(): WeddingFaq[] {
  return [
    {
      id: 'demo-faq-1',
      question: 'Where will the wedding ceremony take place?',
      answer:
        'Our Lady of the Most Holy Rosary Parish\nNaval, Biliran\nDirections: https://maps.google.com/?q=Our+Lady+of+the+Most+Holy+Rosary+Parish+Naval+Biliran',
      display_order: 1,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-2',
      question: 'Where will the reception be held?',
      answer:
        'Provincial Civic Center\nCalumpang, Naval\nDirections: https://maps.google.com/?q=Provincial+Civic+Center+Calumpang+Naval+Biliran',
      display_order: 2,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-3',
      question: 'What time should we arrive?',
      answer: 'Ceremony begins at 1:00 PM. Guests are kindly requested to arrive by 12:30 PM.',
      display_order: 3,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-4',
      question: 'What is the dress code?',
      answer: 'Formal attire. Soft sage green, beige, and ivory tones are warmly encouraged.',
      display_order: 4,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-theme',
      question: THEME_COLOR_FAQ_QUESTION,
      answer: THEME_COLOR_FAQ_ANSWER,
      display_order: 5,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-5',
      question: 'Are there colors we should avoid?',
      answer:
        'Please avoid white, ivory reserved for the couple, and sage green reserved for the wedding entourage.',
      display_order: 6,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-6',
      question: 'Can I bring a plus-one?',
      answer:
        'Your invitation is reserved for the names listed. Plus-ones are welcome only when noted on your invitation.',
      display_order: 7,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-7',
      question: 'Are children allowed?',
      answer:
        'We lovingly request an adults-only celebration so that everyone may enjoy the evening.',
      display_order: 8,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-8',
      question: 'Is parking available?',
      answer: 'Complimentary parking is available at the venue.',
      display_order: 9,
      is_active: true,
      created_at: nowIso(),
    },
    {
      id: 'demo-faq-9',
      question: 'Who can I contact for questions?',
      answer: 'For questions about the celebration, please reach out to the couple directly.',
      display_order: 10,
      is_active: true,
      created_at: nowIso(),
    },
  ]
}

function defaultGuests(): GuestRow[] {
  const created = nowIso()
  const inviteGuests = DEMO_INVITE_LINKS.map((invite, index) => ({
    id: `demo-guest-${index + 1}`,
    guest_name: invite.guestName,
    full_name: invite.guestName,
    guest_side: (index % 2 === 0 ? 'groom' : 'bride') as GuestSide,
    entourage: null as EntourageRole | null,
    category: null as string | null,
    is_link_sent: false,
    invitation_token: invite.token,
    rsvp_status: 'pending' as RsvpStatus,
    decline_reason: null,
    personal_message: null,
    party_size: 2,
    linked_guest_id: null as string | null,
    admin_notes: null,
    submitted_at: null,
    created_at: created,
    updated_at: created,
  }))

  const entourageSeed: Array<{
    guest_name: string
    full_name: string
    guest_side: GuestSide
    entourage: EntourageRole
  }> = [
    {
      guest_name: 'Mr. & Mrs. Sacedor',
      full_name: 'Alvin & Grace Sacedor',
      guest_side: 'groom',
      entourage: 'Parent',
    },
    {
      guest_name: 'Mr. & Mrs. Yan',
      full_name: 'Roberto & Elena Yan',
      guest_side: 'bride',
      entourage: 'Parent',
    },
    {
      guest_name: 'Ninong Miguel',
      full_name: 'Miguel Santos',
      guest_side: 'both',
      entourage: 'Ninong',
    },
    {
      guest_name: 'Ninang Ana',
      full_name: 'Ana Reyes',
      guest_side: 'both',
      entourage: 'Ninang',
    },
    {
      guest_name: 'Best Man',
      full_name: 'Carlo Dela Cruz',
      guest_side: 'groom',
      entourage: 'Best Man',
    },
    {
      guest_name: 'Maid of Honor',
      full_name: 'Sofia Lim',
      guest_side: 'bride',
      entourage: 'Maid of Honor',
    },
    {
      guest_name: 'Candle Sponsor',
      full_name: 'James & Claire Ong',
      guest_side: 'both',
      entourage: 'Secondary Sponsor (Candle)',
    },
    {
      guest_name: 'Cord Sponsor',
      full_name: 'Mark & Irene Tan',
      guest_side: 'both',
      entourage: 'Secondary Sponsor (Cord)',
    },
    {
      guest_name: 'Veil Sponsor',
      full_name: 'David & Leah Cruz',
      guest_side: 'both',
      entourage: 'Secondary Sponsor (Veil)',
    },
    {
      guest_name: 'Ring Bearer',
      full_name: 'Lucas Mendoza',
      guest_side: 'groom',
      entourage: 'Ring Bearer',
    },
  ]

  const entourageGuests = entourageSeed.map((row, index) => ({
    id: `demo-entourage-${index + 1}`,
    guest_name: row.guest_name,
    full_name: row.full_name,
    guest_side: row.guest_side,
    entourage: row.entourage,
    category: null as string | null,
    is_link_sent: false,
    invitation_token: `entourage-token-${index + 1}`,
    rsvp_status: 'pending' as RsvpStatus,
    decline_reason: null,
    personal_message: null,
    party_size: 1,
    linked_guest_id: null as string | null,
    admin_notes: null,
    submitted_at: null,
    created_at: created,
    updated_at: created,
  }))

  return [...inviteGuests, ...entourageGuests]
}

function defaultStore(): DemoStore {
  return {
    settings: defaultSettings(),
    faqs: defaultFaqs(),
    guests: defaultGuests(),
  }
}

function migrateStore(store: DemoStore): DemoStore {
  const faqs = ensureThemeColorFaq(store.faqs ?? [])
  const guests = (store.guests ?? []).map((guest) => ({
    ...guest,
    full_name: guest.full_name ?? null,
    guest_side: guest.guest_side ?? ('both' as GuestSide),
    entourage: guest.entourage ?? null,
    category: guest.category ?? null,
    is_link_sent: Boolean(guest.is_link_sent),
    linked_guest_id: guest.linked_guest_id ?? null,
  }))
  const faqsChanged = faqs !== store.faqs
  const guestsChanged = guests.some((guest, index) => guest !== store.guests[index])
  if (!faqsChanged && !guestsChanged) return store
  return { ...store, faqs, guests }
}

function readStore(): DemoStore {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY)
    if (!raw) {
      const initial = defaultStore()
      localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial))
      return initial
    }
    const parsed = migrateStore(JSON.parse(raw) as DemoStore)
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(parsed))
    return parsed
  } catch {
    const initial = defaultStore()
    localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(initial))
    return initial
  }
}

function writeStore(store: DemoStore) {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(store))
}

function toPublicGuest(guest: GuestRow): InvitationPayload['guest'] {
  return {
    guest_name: guest.guest_name,
    invitation_token: guest.invitation_token,
    rsvp_status: guest.rsvp_status,
    decline_reason: guest.decline_reason,
    personal_message: guest.personal_message,
    party_size: guest.party_size,
    submitted_at: guest.submitted_at,
  }
}

export function demoGetInvitation(token: string): InvitationPayload {
  const store = readStore()
  const guest = store.guests.find((row) => row.invitation_token === token.trim())
  if (!guest) {
    throw new Error('Invitation not found')
  }

  return {
    guest: toPublicGuest(guest),
    settings: store.settings,
    faqs: store.faqs
      .filter((faq) => faq.is_active !== false)
      .sort((a, b) => a.display_order - b.display_order),
  }
}

export function demoSubmitRsvp(input: {
  token: string
  status: Exclude<RsvpStatus, 'pending'>
  declineReason?: string
  personalMessage?: string
  partySize?: number
}): InvitationPayload['guest'] {
  const store = readStore()
  const index = store.guests.findIndex((row) => row.invitation_token === input.token.trim())
  if (index < 0) throw new Error('Invitation not found')

  const guest = store.guests[index]
  if (guest.rsvp_status !== 'pending' && !store.settings.allow_rsvp_updates) {
    throw new Error('RSVP can no longer be updated')
  }

  const cleanMessage = input.personalMessage?.trim().slice(0, 2000) || null
  const cleanReason = input.declineReason?.trim().slice(0, 1000) || null

  if (input.status === 'declined' && (!cleanReason || cleanReason.length < 2)) {
    throw new Error('Please share a brief reason for declining')
  }

  const updated: GuestRow = {
    ...guest,
    rsvp_status: input.status,
    decline_reason: input.status === 'declined' ? cleanReason : null,
    personal_message: cleanMessage,
    party_size: Math.max(0, input.partySize ?? guest.party_size ?? 0),
    submitted_at: nowIso(),
    updated_at: nowIso(),
  }

  store.guests[index] = updated
  writeStore(store)
  return toPublicGuest(updated)
}

export function demoFetchGuests(): GuestRow[] {
  return [...readStore().guests].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  )
}

export function demoFetchPublicEntourage(): EntourageMemberPublic[] {
  return readStore()
    .guests.filter(
      (guest): guest is GuestRow & { entourage: EntourageRole } =>
        Boolean(guest.entourage) &&
        guest.entourage !== 'Bride' &&
        guest.entourage !== 'Groom',
    )
    .map((guest) => ({
      full_name: guest.full_name,
      guest_name: guest.guest_name,
      guest_side: guest.guest_side,
      entourage: guest.entourage,
    }))
    .sort((a, b) => a.guest_name.localeCompare(b.guest_name, undefined, { sensitivity: 'base' }))
}

export function demoCreateGuest(
  input: Partial<GuestWritableFields> & { guest_name: string },
): GuestRow {
  const store = readStore()
  const created = nowIso()
  const status = input.rsvp_status ?? 'pending'
  const partySize = Math.max(0, input.party_size ?? 0)
  const linkedGuestId = partySize === 0 ? input.linked_guest_id?.trim() || null : null
  if (partySize === 0) {
    if (!linkedGuestId) {
      throw new Error('Guests with count 0 must be linked to an existing guest.')
    }
    const linked = store.guests.find((guest) => guest.id === linkedGuestId)
    if (!linked || linked.party_size <= 0) {
      throw new Error('Linked guest must be an existing guest with count greater than 0.')
    }
  }
  const guest: GuestRow = {
    id: createId('demo-guest'),
    guest_name: input.guest_name.trim(),
    full_name: input.full_name?.trim() || null,
    guest_side: input.guest_side ?? 'both',
    entourage: input.entourage ?? null,
    category: input.category?.trim() || null,
    is_link_sent: Boolean(input.is_link_sent),
    invitation_token: createToken(),
    rsvp_status: status,
    decline_reason: input.decline_reason?.trim() || null,
    personal_message: input.personal_message?.trim() || null,
    party_size: partySize,
    linked_guest_id: linkedGuestId,
    admin_notes: input.admin_notes?.trim() || null,
    submitted_at: status === 'pending' ? null : created,
    created_at: created,
    updated_at: created,
  }
  store.guests.unshift(guest)
  writeStore(store)
  return guest
}

export function demoUpdateGuest(id: string, updates: Partial<GuestWritableFields>): GuestRow {
  const store = readStore()
  const index = store.guests.findIndex((guest) => guest.id === id)
  if (index < 0) throw new Error('Guest not found')

  const current = store.guests[index]
  const partySize =
    updates.party_size !== undefined ? Math.max(0, updates.party_size) : current.party_size
  const linkedGuestId =
    partySize === 0
      ? updates.linked_guest_id !== undefined
        ? updates.linked_guest_id?.trim() || null
        : current.linked_guest_id ?? null
      : null
  if (partySize === 0) {
    if (!linkedGuestId) {
      throw new Error('Guests with count 0 must be linked to an existing guest.')
    }
    if (linkedGuestId === id) {
      throw new Error('A guest cannot be linked to themselves.')
    }
    const linked = store.guests.find((guest) => guest.id === linkedGuestId)
    if (!linked || linked.party_size <= 0) {
      throw new Error('Linked guest must be an existing guest with count greater than 0.')
    }
  }
  const updated: GuestRow = {
    ...current,
    ...updates,
    guest_name: updates.guest_name?.trim() ?? current.guest_name,
    full_name:
      updates.full_name !== undefined ? updates.full_name?.trim() || null : current.full_name,
    guest_side: updates.guest_side ?? current.guest_side ?? 'both',
    entourage:
      updates.entourage !== undefined ? updates.entourage || null : current.entourage ?? null,
    category:
      updates.category !== undefined ? updates.category?.trim() || null : current.category ?? null,
    is_link_sent:
      typeof updates.is_link_sent === 'boolean' ? updates.is_link_sent : Boolean(current.is_link_sent),
    decline_reason:
      updates.decline_reason !== undefined
        ? updates.decline_reason?.trim() || null
        : current.decline_reason,
    personal_message:
      updates.personal_message !== undefined
        ? updates.personal_message?.trim() || null
        : current.personal_message,
    admin_notes:
      updates.admin_notes !== undefined
        ? updates.admin_notes?.trim() || null
        : current.admin_notes,
    party_size: partySize,
    linked_guest_id: linkedGuestId,
    updated_at: nowIso(),
  }
  store.guests[index] = updated
  writeStore(store)
  return updated
}

export function demoDeleteGuest(id: string): void {
  const store = readStore()
  store.guests = store.guests.filter((guest) => guest.id !== id)
  writeStore(store)
}

export function demoFetchSettings(): WeddingSettings {
  return readStore().settings
}

export function demoUpdateSettings(
  id: string,
  updates: Partial<WeddingSettings>,
): WeddingSettings {
  const store = readStore()
  if (store.settings.id !== id) throw new Error('Settings not found')
  store.settings = {
    ...store.settings,
    ...updates,
    id: store.settings.id,
    updated_at: nowIso(),
  }
  writeStore(store)
  return store.settings
}

export function demoFetchAllFaqs(): WeddingFaq[] {
  return [...readStore().faqs].sort((a, b) => a.display_order - b.display_order)
}

export function demoUpsertFaq(
  faq: Partial<WeddingFaq> & { question: string; answer: string },
): WeddingFaq {
  const store = readStore()

  if (faq.id) {
    const index = store.faqs.findIndex((row) => row.id === faq.id)
    if (index < 0) throw new Error('FAQ not found')
    const updated: WeddingFaq = {
      ...store.faqs[index],
      question: faq.question,
      answer: faq.answer,
      display_order: faq.display_order ?? store.faqs[index].display_order,
      is_active: faq.is_active ?? store.faqs[index].is_active,
    }
    store.faqs[index] = updated
    writeStore(store)
    return updated
  }

  const created: WeddingFaq = {
    id: createId('demo-faq'),
    question: faq.question,
    answer: faq.answer,
    display_order: faq.display_order ?? store.faqs.length + 1,
    is_active: faq.is_active ?? true,
    created_at: nowIso(),
  }
  store.faqs.push(created)
  writeStore(store)
  return created
}

export function demoDeleteFaq(id: string): void {
  const store = readStore()
  store.faqs = store.faqs.filter((faq) => faq.id !== id)
  writeStore(store)
}

export function demoIsAuthenticated(): boolean {
  return localStorage.getItem(DEMO_AUTH_KEY) === '1'
}

export function demoSignIn(email: string, password: string): boolean {
  const valid =
    email.trim().toLowerCase() === DEMO_ADMIN_EMAIL && password === DEMO_ADMIN_PASSWORD
  if (valid) localStorage.setItem(DEMO_AUTH_KEY, '1')
  return valid
}

export function demoSignOut(): void {
  localStorage.removeItem(DEMO_AUTH_KEY)
}

export function resetDemoStore(): void {
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(defaultStore()))
}

/** Ensures dummy guests/settings exist in localStorage for first visit. */
export function ensureDemoStore(): void {
  readStore()
}
