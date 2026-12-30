export type RsvpStatus = 'pending' | 'accepted' | 'declined'

/** Whose side the guest belongs to (admin records) */
export type GuestSide = 'groom' | 'bride' | 'both'

export const ENTOURAGE_ROLES = [
  'Parent',
  'Best Man',
  'Groomsmen',
  'Bridesmaid',
  'Flower Girl',
  'Bearer',
  'Ninang',
  'Ninong',
  'Secondary Sponsor (Candle)',
  'Bride',
  'Groom',
  'Secondary Sponsor (Cord)',
  'Secondary Sponsor (Veil)',
  'Maid of Honor',
  'Matron of Honor',
  'Little Bride',
  'Ring Bearer',
  'Bible Bearer',
  'Coin Bearer',
  'Secondary Sponsor',
] as const

export type EntourageRole = (typeof ENTOURAGE_ROLES)[number]

export const GUEST_CATEGORIES = [
  'Family',
  'Friend',
  'Workmate',
  'BSD',
  'Neighbor',
  'VIP',
  'Staff'
] as const

export type GuestCategory = (typeof GUEST_CATEGORIES)[number]

/** Public invitation view of an entourage member (no tokens / RSVP / notes). */
export interface EntourageMemberPublic {
  full_name: string | null
  guest_name: string
  guest_side: GuestSide
  entourage: EntourageRole
}

export interface GuestPublic {
  guest_name: string
  invitation_token: string
  rsvp_status: RsvpStatus
  decline_reason: string | null
  personal_message: string | null
  party_size: number
  submitted_at: string | null
}

export interface GuestRow extends GuestPublic {
  id: string
  /** Legal / full name for admin records — separate from invitation display name */
  full_name: string | null
  /** Bride / Groom / Both */
  guest_side: GuestSide
  /** Wedding party / entourage role, if any */
  entourage: EntourageRole | null
  /** Admin grouping label (e.g. Family, Friends, Work) */
  category: string | null
  /** Whether the invitation link has been sent */
  is_link_sent: boolean
  /**
   * When party_size is 0, this guest must be linked to another existing guest
   * (the invitation/household they belong with).
   */
  linked_guest_id: string | null
  admin_notes: string | null
  created_at: string
  updated_at: string
}

export type GuestWritableFields = Pick<
  GuestRow,
  | 'guest_name'
  | 'full_name'
  | 'guest_side'
  | 'entourage'
  | 'category'
  | 'is_link_sent'
  | 'party_size'
  | 'linked_guest_id'
  | 'rsvp_status'
  | 'decline_reason'
  | 'personal_message'
  | 'admin_notes'
>

export interface WeddingSettings {
  id?: string
  couple_names: string
  wedding_date: string
  invitation_message: string
  ceremony_location: string | null
  ceremony_address: string | null
  ceremony_maps_url: string | null
  reception_location: string | null
  reception_address: string | null
  reception_maps_url: string | null
  schedule_info: string | null
  dress_code: string | null
  colors_to_avoid: string | null
  plus_one_policy: string | null
  children_policy: string | null
  parking_info: string | null
  contact_info: string | null
  allow_rsvp_updates: boolean
  created_at?: string
  updated_at?: string
}

export interface WeddingFaq {
  id: string
  question: string
  answer: string
  display_order: number
  is_active?: boolean
  created_at?: string
}

export interface InvitationPayload {
  guest: GuestPublic
  settings: WeddingSettings | null
  faqs: WeddingFaq[]
}

export interface AdminStats {
  total: number
  accepted: number
  declined: number
  pending: number
  messages: number
}
