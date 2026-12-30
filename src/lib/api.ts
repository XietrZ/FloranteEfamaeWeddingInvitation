import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import {
  demoCreateGuest,
  demoDeleteFaq,
  demoDeleteGuest,
  demoFetchAllFaqs,
  demoFetchGuests,
  demoFetchPublicEntourage,
  demoFetchSettings,
  demoGetInvitation,
  demoSubmitRsvp,
  demoUpdateGuest,
  demoUpdateSettings,
  demoUpsertFaq,
} from './demo'
import { isDemoMode, requireDb } from './firebase'
import type {
  EntourageMemberPublic,
  GuestPublic,
  GuestRow,
  GuestWritableFields,
  InvitationPayload,
  RsvpStatus,
  WeddingFaq,
  WeddingSettings,
} from './types'

const SETTINGS_DOC_ID = 'main'

function nowIso() {
  return new Date().toISOString()
}

function createToken() {
  const bytes = new Uint8Array(16)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function asString(value: unknown): string | null {
  return typeof value === 'string' ? value : null
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function asBoolean(value: unknown): boolean {
  return Boolean(value)
}

function dataWithGuestFallbacks(guest: GuestRow): GuestRow {
  return {
    ...guest,
    full_name: guest.full_name ?? null,
    guest_side: guest.guest_side ?? 'both',
    entourage: guest.entourage ?? null,
    category: guest.category ?? null,
    is_link_sent: Boolean(guest.is_link_sent),
    linked_guest_id: guest.linked_guest_id ?? null,
  }
}

function guestFromDoc(id: string, data: Record<string, unknown>): GuestRow {
  return dataWithGuestFallbacks({
    id,
    guest_name: String(data.guest_name ?? ''),
    full_name: asString(data.full_name),
    guest_side: (data.guest_side as GuestRow['guest_side']) ?? 'both',
    entourage: (data.entourage as GuestRow['entourage']) ?? null,
    category: asString(data.category),
    is_link_sent: asBoolean(data.is_link_sent),
    invitation_token: String(data.invitation_token ?? ''),
    rsvp_status: (data.rsvp_status as RsvpStatus) ?? 'pending',
    decline_reason: asString(data.decline_reason),
    personal_message: asString(data.personal_message),
    party_size: asNumber(data.party_size, 0),
    linked_guest_id: asString(data.linked_guest_id),
    admin_notes: asString(data.admin_notes),
    submitted_at: asString(data.submitted_at),
    created_at: asString(data.created_at) ?? nowIso(),
    updated_at: asString(data.updated_at) ?? nowIso(),
  })
}

function publicGuestFromData(token: string, data: Record<string, unknown>): GuestPublic {
  return {
    guest_name: String(data.guest_name ?? ''),
    invitation_token: String(data.invitation_token ?? token),
    rsvp_status: (data.rsvp_status as RsvpStatus) ?? 'pending',
    decline_reason: asString(data.decline_reason),
    personal_message: asString(data.personal_message),
    party_size: asNumber(data.party_size, 0),
    submitted_at: asString(data.submitted_at),
  }
}

function invitationFromGuest(guest: GuestRow): GuestPublic {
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

function settingsFromDoc(id: string, data: Record<string, unknown>): WeddingSettings {
  return {
    id,
    couple_names: String(data.couple_names ?? ''),
    wedding_date: String(data.wedding_date ?? ''),
    invitation_message: String(data.invitation_message ?? ''),
    ceremony_location: asString(data.ceremony_location),
    ceremony_address: asString(data.ceremony_address),
    ceremony_maps_url: asString(data.ceremony_maps_url),
    reception_location: asString(data.reception_location),
    reception_address: asString(data.reception_address),
    reception_maps_url: asString(data.reception_maps_url),
    schedule_info: asString(data.schedule_info),
    dress_code: asString(data.dress_code),
    colors_to_avoid: asString(data.colors_to_avoid),
    plus_one_policy: asString(data.plus_one_policy),
    children_policy: asString(data.children_policy),
    parking_info: asString(data.parking_info),
    contact_info: asString(data.contact_info),
    allow_rsvp_updates: data.allow_rsvp_updates !== false,
    created_at: asString(data.created_at) ?? undefined,
    updated_at: asString(data.updated_at) ?? undefined,
  }
}

function faqFromDoc(id: string, data: Record<string, unknown>): WeddingFaq {
  return {
    id,
    question: String(data.question ?? ''),
    answer: String(data.answer ?? ''),
    display_order: asNumber(data.display_order, 0),
    is_active: data.is_active !== false,
    created_at: asString(data.created_at) ?? undefined,
  }
}

function normalizeGuestFields(input: Partial<GuestWritableFields> & { guest_name?: string }) {
  const guestName = input.guest_name?.trim() ?? ''
  const status = input.rsvp_status ?? 'pending'
  const guestSide = input.guest_side ?? 'both'
  const partySize = Math.max(0, input.party_size ?? 0)
  const linkedGuestId = partySize === 0 ? input.linked_guest_id?.trim() || null : null
  return {
    guest_name: guestName,
    full_name: input.full_name?.trim() || null,
    guest_side: guestSide,
    entourage: input.entourage ?? null,
    category: input.category?.trim() || null,
    is_link_sent: Boolean(input.is_link_sent),
    party_size: partySize,
    linked_guest_id: linkedGuestId,
    rsvp_status: status,
    decline_reason:
      status === 'declined' ? input.decline_reason?.trim() || null : input.decline_reason?.trim() || null,
    personal_message: input.personal_message?.trim() || null,
    admin_notes: input.admin_notes?.trim() || null,
    submitted_at: status === 'pending' ? null : undefined,
  }
}

function assertLinkedGuestForZeroCount(
  fields: ReturnType<typeof normalizeGuestFields>,
  selfId?: string,
) {
  if (fields.party_size !== 0) return
  if (!fields.linked_guest_id) {
    throw new Error('Guests with count 0 must be linked to an existing guest.')
  }
  if (selfId && fields.linked_guest_id === selfId) {
    throw new Error('A guest cannot be linked to themselves.')
  }
}

async function readSettings(): Promise<WeddingSettings | null> {
  const snapshot = await getDoc(doc(requireDb(), 'wedding_settings', SETTINGS_DOC_ID))
  if (!snapshot.exists()) return null
  return settingsFromDoc(snapshot.id, snapshot.data() as Record<string, unknown>)
}

async function readActiveFaqs(): Promise<WeddingFaq[]> {
  const faqsQuery = query(
    collection(requireDb(), 'wedding_faqs'),
    where('is_active', '==', true),
    orderBy('display_order', 'asc'),
  )
  const snapshot = await getDocs(faqsQuery)
  return snapshot.docs.map((row) => faqFromDoc(row.id, row.data() as Record<string, unknown>))
}

function normalizeEntourageList(data: unknown): EntourageMemberPublic[] {
  if (!Array.isArray(data)) return []

  const result: EntourageMemberPublic[] = []
  for (const row of data) {
    const item = row as Partial<EntourageMemberPublic>
    if (!item.guest_name || !item.entourage) continue
    if (item.entourage === 'Bride' || item.entourage === 'Groom') continue

    result.push({
      full_name: item.full_name ?? null,
      guest_name: item.guest_name,
      guest_side: (item.guest_side ?? 'both') as EntourageMemberPublic['guest_side'],
      entourage: item.entourage,
    })
  }
  return result
}

export async function fetchPublicWedding(): Promise<{
  settings: WeddingSettings
  faqs: WeddingFaq[]
  entourage: EntourageMemberPublic[]
}> {
  if (isDemoMode) {
    return {
      settings: demoFetchSettings(),
      faqs: demoFetchAllFaqs().filter((faq) => faq.is_active !== false),
      entourage: demoFetchPublicEntourage(),
    }
  }

  const [settings, faqs] = await Promise.all([readSettings(), readActiveFaqs()])
  if (!settings) throw new Error('Wedding details are not ready yet.')

  return {
    settings,
    faqs,
    // Public pages use the curated Entourage list; guest records stay admin-only.
    entourage: [],
  }
}

export async function fetchPublicEntourage(): Promise<EntourageMemberPublic[]> {
  if (isDemoMode) return demoFetchPublicEntourage()
  return normalizeEntourageList([])
}

export async function fetchInvitation(token: string): Promise<InvitationPayload> {
  if (isDemoMode) return demoGetInvitation(token)

  const cleanToken = token.trim()
  if (cleanToken.length < 8) throw new Error('Invalid invitation token')

  const [inviteSnap, settings, faqs] = await Promise.all([
    getDoc(doc(requireDb(), 'invitations', cleanToken)),
    readSettings(),
    readActiveFaqs(),
  ])

  if (!inviteSnap.exists()) throw new Error('Invitation not found')

  return {
    guest: publicGuestFromData(cleanToken, inviteSnap.data() as Record<string, unknown>),
    settings,
    faqs,
  }
}

export async function submitRsvp(input: {
  token: string
  status: Exclude<RsvpStatus, 'pending'>
  declineReason?: string
  personalMessage?: string
  partySize?: number
}): Promise<InvitationPayload['guest']> {
  if (isDemoMode) return demoSubmitRsvp(input)

  const cleanToken = input.token.trim()
  if (cleanToken.length < 8) throw new Error('Invalid invitation token')

  const inviteRef = doc(requireDb(), 'invitations', cleanToken)
  const [inviteSnap, settings] = await Promise.all([getDoc(inviteRef), readSettings()])
  if (!inviteSnap.exists()) throw new Error('Invitation not found')

  const current = publicGuestFromData(cleanToken, inviteSnap.data() as Record<string, unknown>)
  if (current.rsvp_status !== 'pending' && settings?.allow_rsvp_updates === false) {
    throw new Error('RSVP can no longer be updated')
  }

  const cleanMessage = input.personalMessage?.trim().slice(0, 2000) || null
  const cleanReason = input.declineReason?.trim().slice(0, 1000) || null

  if (input.status === 'declined' && (!cleanReason || cleanReason.length < 2)) {
    throw new Error('Please share a brief reason for declining')
  }

  const nextGuest: GuestPublic = {
    ...current,
    rsvp_status: input.status,
    decline_reason: input.status === 'declined' ? cleanReason : null,
    personal_message: cleanMessage,
    party_size: Math.max(0, input.partySize ?? current.party_size ?? 0),
    submitted_at: nowIso(),
  }

  await updateDoc(inviteRef, {
    rsvp_status: nextGuest.rsvp_status,
    decline_reason: nextGuest.decline_reason,
    personal_message: nextGuest.personal_message,
    party_size: nextGuest.party_size,
    submitted_at: nextGuest.submitted_at,
  })

  return nextGuest
}

export async function fetchGuests(): Promise<GuestRow[]> {
  if (isDemoMode) return demoFetchGuests().map(dataWithGuestFallbacks)

  const [guestSnap, inviteSnap] = await Promise.all([
    getDocs(query(collection(requireDb(), 'guests'), orderBy('created_at', 'desc'))),
    getDocs(collection(requireDb(), 'invitations')),
  ])

  const invitesByToken = new Map(
    inviteSnap.docs.map((row) => [row.id, row.data() as Record<string, unknown>]),
  )

  return guestSnap.docs.map((row) => {
    const guest = guestFromDoc(row.id, row.data() as Record<string, unknown>)
    const invite = invitesByToken.get(guest.invitation_token)
    if (!invite) return guest
    return dataWithGuestFallbacks({
      ...guest,
      rsvp_status: (invite.rsvp_status as RsvpStatus) ?? guest.rsvp_status,
      decline_reason: asString(invite.decline_reason),
      personal_message: asString(invite.personal_message),
      party_size: asNumber(invite.party_size, guest.party_size),
      submitted_at: asString(invite.submitted_at),
    })
  })
}

export async function createGuest(
  input: Partial<GuestWritableFields> & { guest_name: string },
): Promise<GuestRow> {
  const fields = normalizeGuestFields(input)
  if (!fields.guest_name) throw new Error('Enter a guest or household name first.')
  assertLinkedGuestForZeroCount(fields)

  if (isDemoMode) return demoCreateGuest(fields)

  if (fields.party_size === 0 && fields.linked_guest_id) {
    const linked = await getDoc(doc(requireDb(), 'guests', fields.linked_guest_id))
    if (!linked.exists() || asNumber(linked.data()?.party_size, 0) <= 0) {
      throw new Error('Linked guest must be an existing guest with count greater than 0.')
    }
  }

  const created = nowIso()
  const guestRef = doc(collection(requireDb(), 'guests'))
  const guest: GuestRow = {
    id: guestRef.id,
    ...fields,
    invitation_token: createToken(),
    submitted_at: fields.rsvp_status === 'pending' ? null : created,
    created_at: created,
    updated_at: created,
  }

  const batch = writeBatch(requireDb())
  batch.set(guestRef, guest)
  batch.set(doc(requireDb(), 'invitations', guest.invitation_token), invitationFromGuest(guest))
  await batch.commit()
  return dataWithGuestFallbacks(guest)
}

export async function updateGuest(
  id: string,
  updates: Partial<GuestWritableFields>,
): Promise<GuestRow> {
  if (isDemoMode) return demoUpdateGuest(id, updates)

  const guestRef = doc(requireDb(), 'guests', id)
  const currentSnap = await getDoc(guestRef)
  if (!currentSnap.exists()) throw new Error('Guest not found')

  const current = guestFromDoc(currentSnap.id, currentSnap.data() as Record<string, unknown>)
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
    const linked = await getDoc(doc(requireDb(), 'guests', linkedGuestId))
    if (!linked.exists() || asNumber(linked.data()?.party_size, 0) <= 0) {
      throw new Error('Linked guest must be an existing guest with count greater than 0.')
    }
  }

  const updated: GuestRow = dataWithGuestFallbacks({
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
  })

  const batch = writeBatch(requireDb())
  batch.set(guestRef, updated)
  batch.set(doc(requireDb(), 'invitations', updated.invitation_token), invitationFromGuest(updated))
  await batch.commit()
  return updated
}

export async function deleteGuest(id: string): Promise<void> {
  if (isDemoMode) {
    demoDeleteGuest(id)
    return
  }

  const guestRef = doc(requireDb(), 'guests', id)
  const snapshot = await getDoc(guestRef)
  if (!snapshot.exists()) return

  const token = String(snapshot.data()?.invitation_token ?? '')
  const batch = writeBatch(requireDb())
  batch.delete(guestRef)
  if (token) batch.delete(doc(requireDb(), 'invitations', token))
  await batch.commit()
}

export async function fetchSettings(): Promise<WeddingSettings | null> {
  if (isDemoMode) return demoFetchSettings()
  return readSettings()
}

export async function updateSettings(
  id: string,
  updates: Partial<WeddingSettings>,
): Promise<WeddingSettings> {
  if (isDemoMode) return demoUpdateSettings(id, updates)

  const settingsRef = doc(requireDb(), 'wedding_settings', id || SETTINGS_DOC_ID)
  const current = await readSettings()
  if (!current) throw new Error('Settings not found')

  const next: WeddingSettings = {
    ...current,
    ...updates,
    id: current.id ?? SETTINGS_DOC_ID,
    updated_at: nowIso(),
  }
  await setDoc(settingsRef, next, { merge: true })
  return next
}

export async function fetchAllFaqs(): Promise<WeddingFaq[]> {
  if (isDemoMode) return demoFetchAllFaqs()

  const snapshot = await getDocs(
    query(collection(requireDb(), 'wedding_faqs'), orderBy('display_order', 'asc')),
  )
  return snapshot.docs.map((row) => faqFromDoc(row.id, row.data() as Record<string, unknown>))
}

export async function upsertFaq(
  faq: Partial<WeddingFaq> & { question: string; answer: string },
): Promise<WeddingFaq> {
  if (isDemoMode) return demoUpsertFaq(faq)

  if (faq.id) {
    const faqRef = doc(requireDb(), 'wedding_faqs', faq.id)
    const current = await getDoc(faqRef)
    if (!current.exists()) throw new Error('FAQ not found')
    const updated: WeddingFaq = {
      ...faqFromDoc(current.id, current.data() as Record<string, unknown>),
      question: faq.question,
      answer: faq.answer,
      display_order: faq.display_order ?? 0,
      is_active: faq.is_active ?? true,
    }
    await updateDoc(faqRef, {
      question: updated.question,
      answer: updated.answer,
      display_order: updated.display_order,
      is_active: updated.is_active ?? true,
    })
    return updated
  }

  const faqRef = doc(collection(requireDb(), 'wedding_faqs'))
  const created: WeddingFaq = {
    id: faqRef.id,
    question: faq.question,
    answer: faq.answer,
    display_order: faq.display_order ?? 0,
    is_active: faq.is_active ?? true,
    created_at: nowIso(),
  }
  await setDoc(faqRef, created)
  return created
}

export async function deleteFaq(id: string): Promise<void> {
  if (isDemoMode) {
    demoDeleteFaq(id)
    return
  }

  await deleteDoc(doc(requireDb(), 'wedding_faqs', id))
}

export function inviteUrl(token: string, origin = window.location.origin): string {
  return `${origin}/invite/${token}`
}

export function guestsToCsv(guests: GuestRow[]): string {
  const headers = [
    'Guest Name',
    'Full Name',
    'Bride/Groom',
    'Entourage',
    'Category',
    'Is Link Sent',
    'Invitation Token',
    'Invitation URL',
    'RSVP Status',
    'Party Size',
    'Linked Guest Id',
    'Decline Reason',
    'Personal Message',
    'Admin Notes',
    'Submitted At',
    'Created At',
  ]

  const escape = (value: string | number | null | undefined) => {
    const text = String(value ?? '')
    if (/[",\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`
    return text
  }

  const rows = guests.map((guest) =>
    [
      guest.guest_name,
      guest.full_name,
      guest.guest_side,
      guest.entourage,
      guest.category,
      guest.is_link_sent ? 'Yes' : 'No',
      guest.invitation_token,
      inviteUrl(guest.invitation_token),
      guest.rsvp_status,
      guest.party_size,
      guest.linked_guest_id,
      guest.decline_reason,
      guest.personal_message,
      guest.admin_notes,
      guest.submitted_at,
      guest.created_at,
    ]
      .map(escape)
      .join(','),
  )

  return [headers.join(','), ...rows].join('\n')
}

export async function ensureWeddingSeed(): Promise<void> {
  if (isDemoMode) return

  const settings = await readSettings()
  if (settings) return

  const created = nowIso()
  const defaults = demoFetchSettings()
  await setDoc(doc(requireDb(), 'wedding_settings', SETTINGS_DOC_ID), {
    ...defaults,
    id: SETTINGS_DOC_ID,
    created_at: created,
    updated_at: created,
  })

  const faqs = demoFetchAllFaqs()
  const batch = writeBatch(requireDb())
  for (const faq of faqs) {
    const faqRef = doc(collection(requireDb(), 'wedding_faqs'))
    batch.set(faqRef, {
      question: faq.question,
      answer: faq.answer,
      display_order: faq.display_order,
      is_active: faq.is_active !== false,
      created_at: created,
    })
  }
  await batch.commit()
}
