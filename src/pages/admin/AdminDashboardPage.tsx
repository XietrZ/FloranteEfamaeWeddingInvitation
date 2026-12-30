import {
  ArrowDown,
  ArrowUp,
  Check,
  Copy,
  Download,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { DEMO_INVITE_LINKS } from '../../lib/demo'
import { isDemoMode } from '../../lib/firebase'
import { AdminLoginForm } from './AdminLoginPage'
import {
  createGuest,
  deleteFaq,
  deleteGuest,
  ensureWeddingSeed,
  fetchAllFaqs,
  fetchGuests,
  fetchSettings,
  guestsToCsv,
  inviteUrl,
  updateGuest,
  updateSettings,
  upsertFaq,
} from '../../lib/api'
import { formatDateTime, guestSideLabel, statusLabel } from '../../lib/format'
import {
  ENTOURAGE_ROLES,
  GUEST_CATEGORIES,
  type EntourageRole,
  type GuestCategory,
  type GuestRow,
  type GuestSide,
  type RsvpStatus,
  type WeddingFaq,
  type WeddingSettings,
} from '../../lib/types'

function guestSearchText(guest: GuestRow, guestsById: Map<string, GuestRow>): string {
  const linked = guest.linked_guest_id ? guestsById.get(guest.linked_guest_id) : undefined

  return [
    guest.guest_name,
    guest.full_name,
    guest.guest_side,
    guestSideLabel(guest.guest_side),
    guest.entourage,
    guest.category,
    guest.is_link_sent ? 'yes' : 'no',
    guest.is_link_sent ? 'link sent' : 'link not sent',
    guest.invitation_token,
    inviteUrl(guest.invitation_token),
    guest.rsvp_status,
    statusLabel(guest.rsvp_status),
    String(guest.party_size),
    guest.linked_guest_id,
    linked?.guest_name,
    linked?.full_name,
    guest.party_size === 0 ? (linked ? 'linked' : 'not linked') : '',
    guest.personal_message,
    guest.decline_reason,
    guest.admin_notes,
    guest.submitted_at,
    formatDateTime(guest.submitted_at),
    guest.created_at,
    formatDateTime(guest.created_at),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}

type Tab = 'overview' | 'guests' | 'messages' | 'faqs' | 'settings'
type PageSize = 5 | 10 | 'all'
type GuestSortKey =
  | 'guest_name'
  | 'full_name'
  | 'guest_side'
  | 'entourage'
  | 'category'
  | 'is_link_sent'
  | 'invitation_token'
  | 'rsvp_status'
  | 'party_size'
  | 'linked_guest'
  | 'personal_message'
  | 'decline_reason'
  | 'submitted_at'
  | 'created_at'

const RSVP_SORT_ORDER: Record<string, number> = {
  pending: 0,
  accepted: 1,
  declined: 2,
}

function guestLabel(guest: GuestRow): string {
  const full = guest.full_name?.trim()
  return full ? `${guest.guest_name} (${full})` : guest.guest_name
}

function getGuestSortValue(
  guest: GuestRow,
  key: GuestSortKey,
  guestsById: Map<string, GuestRow>,
): string | number | null {
  switch (key) {
    case 'guest_name':
      return guest.guest_name.trim().toLowerCase()
    case 'full_name':
      return guest.full_name?.trim().toLowerCase() || null
    case 'guest_side':
      return guestSideLabel(guest.guest_side).toLowerCase()
    case 'entourage':
      return guest.entourage?.toLowerCase() || null
    case 'category':
      return guest.category?.trim().toLowerCase() || null
    case 'is_link_sent':
      return guest.is_link_sent ? 1 : 0
    case 'invitation_token':
      return guest.invitation_token.toLowerCase()
    case 'rsvp_status':
      return RSVP_SORT_ORDER[guest.rsvp_status] ?? 99
    case 'party_size':
      return guest.party_size
    case 'linked_guest': {
      if (!guest.linked_guest_id) return null
      const linked = guestsById.get(guest.linked_guest_id)
      return linked ? guestLabel(linked).toLowerCase() : guest.linked_guest_id.toLowerCase()
    }
    case 'personal_message':
      return guest.personal_message?.trim().toLowerCase() || null
    case 'decline_reason':
      return guest.decline_reason?.trim().toLowerCase() || null
    case 'submitted_at':
      return guest.submitted_at
    case 'created_at':
      return guest.created_at
    default:
      return null
  }
}

function compareGuestSortValues(
  left: string | number | null,
  right: string | number | null,
  direction: 1 | -1,
): number {
  if (left == null && right == null) return 0
  if (left == null) return 1
  if (right == null) return -1
  if (typeof left === 'number' && typeof right === 'number') {
    return (left - right) * direction
  }
  return (
    String(left).localeCompare(String(right), undefined, {
      sensitivity: 'base',
      numeric: true,
    }) * direction
  )
}

function paginateItems<T>(items: T[], pageSize: PageSize, page: number) {
  const total = items.length
  if (pageSize === 'all' || total === 0) {
    return {
      pageItems: items,
      total,
      totalPages: 1,
      page: 1,
      from: total === 0 ? 0 : 1,
      to: total,
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * pageSize
  const pageItems = items.slice(start, start + pageSize)

  return {
    pageItems,
    total,
    totalPages,
    page: safePage,
    from: start + 1,
    to: start + pageItems.length,
  }
}

function TablePagination({
  total,
  from,
  to,
  page,
  totalPages,
  pageSize,
  onPageSize,
  onPrev,
  onNext,
}: {
  total: number
  from: number
  to: number
  page: number
  totalPages: number
  pageSize: PageSize
  onPageSize: (size: PageSize) => void
  onPrev: () => void
  onNext: () => void
}) {
  if (total === 0) return null

  const sizeBtn = (size: PageSize, label: string) => (
    <button
      key={label}
      type="button"
      onClick={() => onPageSize(size)}
      aria-pressed={pageSize === size}
      className={`rounded-full border px-3 py-1.5 text-xs uppercase tracking-[0.12em] transition ${
        pageSize === size
          ? 'border-sage-700 bg-sage-700 text-beige-50'
          : 'border-sage-200 bg-white text-sage-700 hover:bg-beige-50'
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="flex flex-col gap-3 border-t border-sage-100 px-4 py-3 text-sm text-sage-600 sm:flex-row sm:items-center sm:justify-between">
      <p>
        Showing{' '}
        <span className="font-medium text-sage-900">
          {from}–{to}
        </span>{' '}
        of <span className="font-medium text-sage-900">{total}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {sizeBtn(5, '5')}
        {sizeBtn(10, '10')}
        {sizeBtn('all', 'All')}
        <button
          type="button"
          onClick={onPrev}
          disabled={pageSize === 'all' || page <= 1}
          className="rounded-full border border-sage-200 bg-white px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-sage-700 transition hover:bg-beige-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Prev
        </button>
        <span className="min-w-[4.5rem] text-center text-xs text-sage-500">
          {pageSize === 'all' ? 'All' : `${page} / ${totalPages}`}
        </span>
        <button
          type="button"
          onClick={onNext}
          disabled={pageSize === 'all' || page >= totalPages}
          className="rounded-full border border-sage-200 bg-white px-3 py-1.5 text-xs uppercase tracking-[0.12em] text-sage-700 transition hover:bg-beige-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  )
}

type GuestFormState = {
  guest_name: string
  full_name: string
  guest_side: GuestSide
  entourage: EntourageRole | ''
  category: GuestCategory | ''
  is_link_sent: boolean
  party_size: number
  linked_guest_id: string
  rsvp_status: RsvpStatus
  decline_reason: string
  personal_message: string
  admin_notes: string
}

const emptyGuestForm = (): GuestFormState => ({
  guest_name: '',
  full_name: '',
  guest_side: 'both',
  entourage: '',
  category: '',
  is_link_sent: false,
  party_size: 1,
  linked_guest_id: '',
  rsvp_status: 'pending',
  decline_reason: '',
  personal_message: '',
  admin_notes: '',
})

function guestToForm(guest: GuestRow): GuestFormState {
  const category =
    guest.category && (GUEST_CATEGORIES as readonly string[]).includes(guest.category)
      ? (guest.category as GuestCategory)
      : ''
  return {
    guest_name: guest.guest_name,
    full_name: guest.full_name ?? '',
    guest_side: guest.guest_side ?? 'both',
    entourage: guest.entourage ?? '',
    category,
    is_link_sent: Boolean(guest.is_link_sent),
    party_size: typeof guest.party_size === 'number' ? guest.party_size : 1,
    linked_guest_id: guest.linked_guest_id ?? '',
    rsvp_status: guest.rsvp_status,
    decline_reason: guest.decline_reason ?? '',
    personal_message: guest.personal_message ?? '',
    admin_notes: guest.admin_notes ?? '',
  }
}

export function AdminDashboardPage() {
  const { user, isAdmin, loading, signOut } = useAuth()
  const [tab, setTab] = useState<Tab>('overview')
  const [guests, setGuests] = useState<GuestRow[]>([])
  const [settings, setSettings] = useState<WeddingSettings | null>(null)
  const [faqs, setFaqs] = useState<WeddingFaq[]>([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | RsvpStatus>('all')
  const [sideFilter, setSideFilter] = useState<'all' | GuestSide>('all')
  const [categoryFilter, setCategoryFilter] = useState<'all' | GuestCategory | 'uncategorized'>(
    'all',
  )
  const [linkSentFilter, setLinkSentFilter] = useState<'all' | 'yes' | 'no'>('all')
  const [entourageOnly, setEntourageOnly] = useState(false)
  const [sortKey, setSortKey] = useState<GuestSortKey>('created_at')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [guestForm, setGuestForm] = useState<GuestFormState>(emptyGuestForm)
  const [editingGuestId, setEditingGuestId] = useState<string | null>(null)
  const [showGuestForm, setShowGuestForm] = useState(false)
  const [savingGuest, setSavingGuest] = useState(false)
  const [copiedToken, setCopiedToken] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [guestsPageSize, setGuestsPageSize] = useState<PageSize>(5)
  const [guestsPage, setGuestsPage] = useState(1)
  const [messagesPageSize, setMessagesPageSize] = useState<PageSize>(5)
  const [messagesPage, setMessagesPage] = useState(1)
  const [messageSortKey, setMessageSortKey] = useState<'name' | 'date'>('date')
  const [messageSortDir, setMessageSortDir] = useState<'asc' | 'desc'>('desc')
  const [refreshingGuests, setRefreshingGuests] = useState(false)
  const guestFormRef = useRef<HTMLFormElement>(null)

  const load = async () => {
    setBusy(true)
    setError(null)
    try {
      await ensureWeddingSeed()
      const [guestRows, settingRow, faqRows] = await Promise.all([
        fetchGuests(),
        fetchSettings(),
        fetchAllFaqs(),
      ])
      setGuests(guestRows)
      setSettings(settingRow)
      setFaqs(faqRows)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard')
    } finally {
      setBusy(false)
    }
  }

  const refreshGuests = async () => {
    setRefreshingGuests(true)
    setError(null)
    setNotice(null)
    try {
      const guestRows = await fetchGuests()
      setGuests(guestRows)
      setNotice('Guest list updated.')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to refresh guests')
    } finally {
      setRefreshingGuests(false)
    }
  }

  useEffect(() => {
    if (isAdmin) void load()
  }, [isAdmin])

  const stats = useMemo(() => {
    const partyTotal = (rows: typeof guests) =>
      rows.reduce((sum, guest) => sum + Math.max(0, guest.party_size ?? 0), 0)

    const acceptedGuests = guests.filter((g) => g.rsvp_status === 'accepted')
    const declinedGuests = guests.filter((g) => g.rsvp_status === 'declined')
    const pendingGuests = guests.filter((g) => g.rsvp_status === 'pending')
    const messages = guests.filter((g) => Boolean(g.personal_message?.trim())).length

    return {
      /** Sum of guest counts (party_size) across all invitations */
      total: partyTotal(guests),
      /** Sum of guest counts for accepted RSVPs */
      accepted: partyTotal(acceptedGuests),
      declined: partyTotal(declinedGuests),
      pending: partyTotal(pendingGuests),
      messages,
    }
  }, [guests])

  const guestsById = useMemo(() => {
    const map = new Map<string, GuestRow>()
    for (const guest of guests) map.set(guest.id, guest)
    return map
  }, [guests])

  const filteredGuests = useMemo(() => {
    const query = search.trim().toLowerCase()
    const filtered = guests.filter((guest) => {
      const matchesSearch = !query || guestSearchText(guest, guestsById).includes(query)
      const matchesStatus = statusFilter === 'all' || guest.rsvp_status === statusFilter
      const matchesSide = sideFilter === 'all' || guest.guest_side === sideFilter
      const matchesCategory =
        categoryFilter === 'all' ||
        (categoryFilter === 'uncategorized'
          ? !guest.category
          : guest.category === categoryFilter)
      const matchesLinkSent =
        linkSentFilter === 'all' ||
        (linkSentFilter === 'yes' ? Boolean(guest.is_link_sent) : !guest.is_link_sent)
      const matchesEntourage = !entourageOnly || Boolean(guest.entourage)
      return (
        matchesSearch &&
        matchesStatus &&
        matchesSide &&
        matchesCategory &&
        matchesLinkSent &&
        matchesEntourage
      )
    })

    const direction: 1 | -1 = sortDir === 'asc' ? 1 : -1
    return [...filtered].sort((a, b) => {
      const primary = compareGuestSortValues(
        getGuestSortValue(a, sortKey, guestsById),
        getGuestSortValue(b, sortKey, guestsById),
        direction,
      )
      if (primary !== 0) return primary
      const byName = a.guest_name.localeCompare(b.guest_name, undefined, {
        sensitivity: 'base',
      })
      if (byName !== 0) return byName
      return a.id.localeCompare(b.id)
    })
  }, [
    guests,
    guestsById,
    search,
    statusFilter,
    sideFilter,
    categoryFilter,
    linkSentFilter,
    entourageOnly,
    sortKey,
    sortDir,
  ])

  const messageGuests = useMemo(() => {
    const rows = guests.filter((guest) => Boolean(guest.personal_message?.trim()))
    const direction = messageSortDir === 'asc' ? 1 : -1
    return [...rows].sort((a, b) => {
      if (messageSortKey === 'name') {
        const byName = a.guest_name.localeCompare(b.guest_name, undefined, {
          sensitivity: 'base',
        })
        if (byName !== 0) return byName * direction
      } else {
        const left = a.submitted_at ?? a.created_at ?? ''
        const right = b.submitted_at ?? b.created_at ?? ''
        if (left !== right) {
          if (!left) return 1
          if (!right) return -1
          return left.localeCompare(right) * direction
        }
      }
      return a.id.localeCompare(b.id)
    })
  }, [guests, messageSortKey, messageSortDir])

  const guestsPager = useMemo(
    () => paginateItems(filteredGuests, guestsPageSize, guestsPage),
    [filteredGuests, guestsPageSize, guestsPage],
  )

  const messagesPager = useMemo(
    () => paginateItems(messageGuests, messagesPageSize, messagesPage),
    [messageGuests, messagesPageSize, messagesPage],
  )

  useEffect(() => {
    setGuestsPage(1)
  }, [
    search,
    statusFilter,
    sideFilter,
    categoryFilter,
    linkSentFilter,
    entourageOnly,
    sortKey,
    sortDir,
    guestsPageSize,
  ])

  useEffect(() => {
    setMessagesPage(1)
  }, [messagesPageSize, messageGuests.length, messageSortKey, messageSortDir])

  const toggleSort = (key: GuestSortKey) => {
    if (sortKey === key) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
      return
    }
    setSortKey(key)
    setSortDir(key === 'created_at' || key === 'submitted_at' ? 'desc' : 'asc')
  }

  const toggleMessageSort = (key: 'name' | 'date') => {
    if (messageSortKey === key) {
      setMessageSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
      return
    }
    setMessageSortKey(key)
    setMessageSortDir(key === 'date' ? 'desc' : 'asc')
  }

  useEffect(() => {
    if (!showGuestForm || !editingGuestId) return
    guestFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [showGuestForm, editingGuestId])

  const linkableGuests = useMemo(() => {
    return guests
      .filter(
        (guest) =>
          guest.party_size > 0 && (!editingGuestId || guest.id !== editingGuestId),
      )
      .slice()
      .sort((a, b) =>
        a.guest_name.localeCompare(b.guest_name, undefined, { sensitivity: 'base' }),
      )
  }, [guests, editingGuestId])

  const guestNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const guest of guests) map.set(guest.id, guestLabel(guest))
    return map
  }, [guests])

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center text-sm uppercase tracking-[0.2em] text-sage-500">
        Loading
      </div>
    )
  }

  if (!user || !isAdmin) {
    return <AdminLoginForm />
  }

  const copyInvite = async (token: string) => {
    await navigator.clipboard.writeText(inviteUrl(token))
    setCopiedToken(token)
    window.setTimeout(() => setCopiedToken(null), 1600)
  }

  const openCreateGuest = () => {
    setEditingGuestId(null)
    setGuestForm(emptyGuestForm())
    setShowGuestForm(true)
    setError(null)
  }

  const openEditGuest = (guest: GuestRow) => {
    setEditingGuestId(guest.id)
    setGuestForm(guestToForm(guest))
    setShowGuestForm(true)
    setError(null)
  }

  const closeGuestForm = () => {
    setShowGuestForm(false)
    setEditingGuestId(null)
    setGuestForm(emptyGuestForm())
  }

  const handleSaveGuest = async (event: FormEvent) => {
    event.preventDefault()
    const name = guestForm.guest_name.trim()
    if (!name) {
      setNotice(null)
      setError('Enter a guest name (shown on the invitation) first.')
      return
    }

    const partySize = Math.max(0, guestForm.party_size ?? 0)
    const linkedGuestId = partySize === 0 ? guestForm.linked_guest_id.trim() : ''
    if (partySize === 0) {
      if (!linkedGuestId) {
        setNotice(null)
        setError('Guests with count 0 must be linked to an existing guest.')
        return
      }
      const linked = guests.find((guest) => guest.id === linkedGuestId)
      if (!linked || linked.party_size <= 0 || linked.id === editingGuestId) {
        setNotice(null)
        setError('Choose an existing guest with count greater than 0.')
        return
      }
    }

    setSavingGuest(true)
    setError(null)
    setNotice(null)
    const payload = {
      guest_name: name,
      full_name: guestForm.full_name.trim() || null,
      guest_side: guestForm.guest_side,
      entourage: guestForm.entourage || null,
      category: guestForm.category || null,
      is_link_sent: guestForm.is_link_sent,
      party_size: partySize,
      linked_guest_id: partySize === 0 ? linkedGuestId : null,
      rsvp_status: guestForm.rsvp_status,
      decline_reason: guestForm.decline_reason.trim() || null,
      personal_message: guestForm.personal_message.trim() || null,
      admin_notes: guestForm.admin_notes.trim() || null,
    }

    try {
      if (editingGuestId) {
        const updated = await updateGuest(editingGuestId, payload)
        setGuests((current) => current.map((row) => (row.id === updated.id ? updated : row)))
        setNotice(`Updated ${updated.guest_name}.`)
      } else {
        const guest = await createGuest(payload)
        setGuests((current) => [guest, ...current])
        setNotice(`Invitation created for ${guest.guest_name}. Use Copy URL to share it.`)
      }
      closeGuestForm()
      setTab('guests')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save guest')
    } finally {
      setSavingGuest(false)
    }
  }

  const handleDeleteGuest = async (id: string) => {
    if (!window.confirm('Delete this invitation permanently?')) return
    try {
      await deleteGuest(id)
      setGuests((current) => current.filter((guest) => guest.id !== id))
      if (editingGuestId === id) closeGuestForm()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete guest')
    }
  }

  const handleToggleLinkSent = async (guest: GuestRow) => {
    const next = !guest.is_link_sent
    setError(null)
    setNotice(null)
    setGuests((current) =>
      current.map((row) => (row.id === guest.id ? { ...row, is_link_sent: next } : row)),
    )
    if (editingGuestId === guest.id) {
      setGuestForm((current) => ({ ...current, is_link_sent: next }))
    }
    try {
      const updated = await updateGuest(guest.id, { is_link_sent: next })
      setGuests((current) => current.map((row) => (row.id === updated.id ? updated : row)))
      setNotice(
        next
          ? `Marked link sent for ${updated.guest_name}.`
          : `Marked link not sent for ${updated.guest_name}.`,
      )
    } catch (err) {
      setGuests((current) =>
        current.map((row) =>
          row.id === guest.id ? { ...row, is_link_sent: guest.is_link_sent } : row,
        ),
      )
      if (editingGuestId === guest.id) {
        setGuestForm((current) => ({ ...current, is_link_sent: guest.is_link_sent }))
      }
      setError(err instanceof Error ? err.message : 'Unable to update link sent status')
    }
  }

  const exportCsv = () => {
    const csv = guestsToCsv(guests)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'wedding-rsvp-export.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: 'overview', label: 'Overview' },
    { id: 'guests', label: 'Guests' },
    { id: 'messages', label: 'Messages' },
    { id: 'faqs', label: 'FAQs' },
    { id: 'settings', label: 'Settings' },
  ]

  return (
    <div className="relative min-h-[100dvh] bg-beige-50/92 backdrop-blur-[2px]">
      <header className="border-b border-sage-200/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-sage-500">Wedding admin</p>
            <h1 className="font-display text-2xl text-sage-900">
              {settings?.couple_names ?? 'Dashboard'}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void signOut()}
            className="inline-flex items-center gap-2 rounded-full border border-sage-200 px-4 py-2 text-xs uppercase tracking-[0.16em] text-sage-700"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-3">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rounded-full px-4 py-2 text-xs uppercase tracking-[0.14em] transition ${
                tab === item.id
                  ? 'bg-sage-700 text-beige-50'
                  : 'text-sage-600 hover:bg-sage-100'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {(error || notice) && (
          <div
            className={`mb-6 rounded-2xl border px-4 py-3 text-sm ${
              error
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-sage-200 bg-white text-sage-800'
            }`}
          >
            {error ?? notice}
          </div>
        )}

        {busy ? (
          <p className="text-sm text-sage-600">Loading dashboard data...</p>
        ) : (
          <>
            {tab === 'overview' && (
              <section className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                  {[
                    { label: 'Invited', value: stats.total },
                    { label: 'Accepted', value: stats.accepted },
                    { label: 'Declined', value: stats.declined },
                    { label: 'Pending', value: stats.pending },
                    { label: 'Messages', value: stats.messages },
                  ].map((card) => (
                    <div
                      key={card.label}
                      className="rounded-3xl border border-sage-200/80 bg-white p-5 shadow-sm shadow-sage-900/5"
                    >
                      <p className="text-xs uppercase tracking-[0.18em] text-sage-500">{card.label}</p>
                      <p className="mt-3 font-display text-4xl text-sage-900">{card.value}</p>
                    </div>
                  ))}
                </div>

                {isDemoMode && (
                  <div className="rounded-3xl border border-amber-200 bg-amber-50/80 p-5">
                    <p className="text-xs font-medium uppercase tracking-[0.18em] text-amber-900">
                      Demo invite links
                    </p>
                    <ul className="mt-3 space-y-2">
                      {DEMO_INVITE_LINKS.map((invite) => (
                        <li key={invite.token}>
                          <Link
                            to={`/invite/${invite.token}`}
                            className="text-sm text-amber-950 underline-offset-2 hover:underline"
                          >
                            {invite.guestName} — /invite/{invite.token}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {tab === 'guests' && (
              <section className="space-y-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={openCreateGuest}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-sage-700 px-5 py-3 text-xs uppercase tracking-[0.16em] text-beige-50"
                    >
                      <Plus className="h-4 w-4" />
                      Add guest
                    </button>
                    <button
                      type="button"
                      onClick={exportCsv}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-sage-300 px-5 py-3 text-xs uppercase tracking-[0.16em] text-sage-700"
                    >
                      <Download className="h-4 w-4" />
                      Export CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => void refreshGuests()}
                      disabled={refreshingGuests}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-sage-300 px-5 py-3 text-xs uppercase tracking-[0.16em] text-sage-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`h-4 w-4 ${refreshingGuests ? 'animate-spin' : ''}`}
                      />
                      {refreshingGuests ? 'Refreshing' : 'Refresh'}
                    </button>
                  </div>
                </div>

                {showGuestForm && (
                  <form
                    ref={guestFormRef}
                    onSubmit={(e) => void handleSaveGuest(e)}
                    className="scroll-mt-6 space-y-4 rounded-3xl border border-sage-200 bg-white p-5 shadow-sm shadow-sage-900/5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl text-sage-900">
                          {editingGuestId ? 'Edit guest' : 'Add guest'}
                        </h2>
                        <p className="mt-1 text-sm text-sage-600">
                          Guest name appears on the invitation. Full name is for your records.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={closeGuestForm}
                        className="rounded-full border border-sage-200 p-2 text-sage-600"
                        aria-label="Close guest form"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                      <label className="block text-sm text-sage-700">
                        Guest name (on invitation)
                        <input
                          value={guestForm.guest_name}
                          onChange={(e) => {
                            setGuestForm((current) => ({ ...current, guest_name: e.target.value }))
                            if (error) setError(null)
                          }}
                          required
                          placeholder="e.g. The Santos Family"
                          className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        />
                      </label>
                      <label className="block text-sm text-sage-700">
                        Full name
                        <input
                          value={guestForm.full_name}
                          onChange={(e) =>
                            setGuestForm((current) => ({ ...current, full_name: e.target.value }))
                          }
                          placeholder="e.g. Juan & Maria Santos"
                          className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        />
                      </label>
                      <label className="block text-sm text-sage-700">
                        Bride / Groom
                        <select
                          value={guestForm.guest_side}
                          onChange={(e) =>
                            setGuestForm((current) => ({
                              ...current,
                              guest_side: e.target.value as GuestSide,
                            }))
                          }
                          className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        >
                          <option value="groom">Groom</option>
                          <option value="bride">Bride</option>
                          <option value="both">Both</option>
                        </select>
                      </label>
                      <label className="block text-sm text-sage-700">
                        Entourage
                        <select
                          value={guestForm.entourage}
                          onChange={(e) =>
                            setGuestForm((current) => ({
                              ...current,
                              entourage: e.target.value as EntourageRole | '',
                            }))
                          }
                          className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        >
                          <option value="">None</option>
                          {ENTOURAGE_ROLES.map((role) => (
                            <option key={role} value={role}>
                              {role}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block text-sm text-sage-700">
                        Category
                        <select
                          value={guestForm.category}
                          onChange={(e) =>
                            setGuestForm((current) => ({
                              ...current,
                              category: e.target.value as GuestCategory | '',
                            }))
                          }
                          className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        >
                          <option value="">None</option>
                          {GUEST_CATEGORIES.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="block text-sm text-sage-700">
                        Is Link Sent
                        <select
                          value={guestForm.is_link_sent ? 'yes' : 'no'}
                          onChange={(e) =>
                            setGuestForm((current) => ({
                              ...current,
                              is_link_sent: e.target.value === 'yes',
                            }))
                          }
                          className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        >
                          <option value="no">No</option>
                          <option value="yes">Yes</option>
                        </select>
                      </label>
                      <label className="block text-sm text-sage-700">
                        Party size
                        <input
                          type="number"
                          min={0}
                          max={50}
                          value={guestForm.party_size}
                          onChange={(e) => {
                            const next = Number(e.target.value)
                            const partySize = Number.isFinite(next) ? Math.max(0, next) : 0
                            setGuestForm((current) => ({
                              ...current,
                              party_size: partySize,
                              linked_guest_id: partySize === 0 ? current.linked_guest_id : '',
                            }))
                          }}
                          className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        />
                      </label>
                      {guestForm.party_size === 0 ? (
                        <label className="block text-sm text-sage-700 md:col-span-2">
                          Linked guest
                          <select
                            required
                            value={guestForm.linked_guest_id}
                            onChange={(e) =>
                              setGuestForm((current) => ({
                                ...current,
                                linked_guest_id: e.target.value,
                              }))
                            }
                            className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                          >
                            <option value="">Select an existing guest</option>
                            {linkableGuests.map((guest) => (
                              <option key={guest.id} value={guest.id}>
                                {guestLabel(guest)}
                              </option>
                            ))}
                          </select>
                          {linkableGuests.length === 0 ? (
                            <span className="mt-2 block text-xs text-red-700">
                              Add a guest with count greater than 0 before linking.
                            </span>
                          ) : (
                            <span className="mt-2 block text-xs text-sage-500">
                              Required when guest count is 0.
                            </span>
                          )}
                        </label>
                      ) : null}
                      <label className="block text-sm text-sage-700">
                        RSVP status
                        <select
                          value={guestForm.rsvp_status}
                          onChange={(e) =>
                            setGuestForm((current) => ({
                              ...current,
                              rsvp_status: e.target.value as RsvpStatus,
                            }))
                          }
                          className="mt-2 w-full rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        >
                          <option value="pending">Pending</option>
                          <option value="accepted">Accepted</option>
                          <option value="declined">Declined</option>
                        </select>
                      </label>
                      <label className="block text-sm text-sage-700 md:col-span-2">
                        Message
                        <textarea
                          rows={3}
                          value={guestForm.personal_message}
                          onChange={(e) =>
                            setGuestForm((current) => ({
                              ...current,
                              personal_message: e.target.value,
                            }))
                          }
                          placeholder="Guest message"
                          className="mt-2 w-full resize-y rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        />
                      </label>
                      <label className="block text-sm text-sage-700 md:col-span-2">
                        Decline reason
                        <textarea
                          rows={2}
                          value={guestForm.decline_reason}
                          onChange={(e) =>
                            setGuestForm((current) => ({
                              ...current,
                              decline_reason: e.target.value,
                            }))
                          }
                          placeholder="Optional"
                          className="mt-2 w-full resize-y rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        />
                      </label>
                      <label className="block text-sm text-sage-700 md:col-span-2">
                        Admin notes
                        <textarea
                          rows={2}
                          value={guestForm.admin_notes}
                          onChange={(e) =>
                            setGuestForm((current) => ({
                              ...current,
                              admin_notes: e.target.value,
                            }))
                          }
                          placeholder="Internal notes"
                          className="mt-2 w-full resize-y rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none focus:border-sage-400"
                        />
                      </label>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        disabled={savingGuest}
                        className="inline-flex items-center justify-center gap-2 rounded-full bg-sage-700 px-5 py-3 text-xs uppercase tracking-[0.16em] text-beige-50 disabled:opacity-60"
                      >
                        {savingGuest
                          ? 'Saving...'
                          : editingGuestId
                            ? 'Save changes'
                            : 'Create invitation'}
                      </button>
                      <button
                        type="button"
                        onClick={closeGuestForm}
                        className="rounded-full border border-sage-300 px-5 py-3 text-xs uppercase tracking-[0.16em] text-sage-700"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex flex-col gap-3 lg:flex-row">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-sage-400" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search all columns"
                      className="w-full rounded-xl border border-sage-200 bg-white py-3 pl-10 pr-4 outline-none focus:border-sage-400"
                    />
                  </div>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as 'all' | RsvpStatus)}
                    className="rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none"
                  >
                    <option value="all">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="accepted">Accepted</option>
                    <option value="declined">Declined</option>
                  </select>
                  <select
                    value={sideFilter}
                    onChange={(e) => setSideFilter(e.target.value as 'all' | GuestSide)}
                    className="rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none"
                  >
                    <option value="all">All sides</option>
                    <option value="groom">Groom</option>
                    <option value="bride">Bride</option>
                    <option value="both">Both</option>
                  </select>
                  <select
                    value={categoryFilter}
                    onChange={(e) =>
                      setCategoryFilter(
                        e.target.value as 'all' | GuestCategory | 'uncategorized',
                      )
                    }
                    className="rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none"
                  >
                    <option value="all">All categories</option>
                    {GUEST_CATEGORIES.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                    <option value="uncategorized">Uncategorized</option>
                  </select>
                  <select
                    value={linkSentFilter}
                    onChange={(e) => setLinkSentFilter(e.target.value as 'all' | 'yes' | 'no')}
                    className="rounded-xl border border-sage-200 bg-white px-4 py-3 outline-none"
                  >
                    <option value="all">All link sent</option>
                    <option value="yes">Link sent: Yes</option>
                    <option value="no">Link sent: No</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setEntourageOnly((current) => !current)}
                    aria-pressed={entourageOnly}
                    className={`rounded-xl border px-4 py-3 text-sm outline-none transition ${
                      entourageOnly
                        ? 'border-sage-700 bg-sage-700 text-beige-50'
                        : 'border-sage-200 bg-white text-sage-700'
                    }`}
                  >
                    Entourage
                  </button>
                </div>

                <div className="overflow-x-auto rounded-3xl border border-sage-200 bg-white">
                  <div className="flex items-center justify-between gap-3 border-b border-sage-100 px-4 py-3 text-sm text-sage-600">
                    <p>
                      {filteredGuests.length === 0 ? (
                        <>No results</>
                      ) : (
                        <>
                          Showing{' '}
                          <span className="font-medium text-sage-900">
                            {guestsPager.from}–{guestsPager.to}
                          </span>{' '}
                          of{' '}
                          <span className="font-medium text-sage-900">{filteredGuests.length}</span>
                          {filteredGuests.length !== guests.length ? (
                            <span className="text-sage-500"> (filtered from {guests.length})</span>
                          ) : null}
                        </>
                      )}
                    </p>
                  </div>
                  <table className="min-w-full text-left text-sm">
                    <thead className="border-b border-sage-100 bg-beige-50 text-xs uppercase tracking-[0.14em] text-sage-500">
                      <tr>
                        <SortableTh
                          label="Guest name"
                          active={sortKey === 'guest_name'}
                          direction={sortDir}
                          onClick={() => toggleSort('guest_name')}
                          className="sticky left-0 z-30 min-w-[10rem] bg-beige-50"
                        />
                        <SortableTh
                          label="Full name"
                          active={sortKey === 'full_name'}
                          direction={sortDir}
                          onClick={() => toggleSort('full_name')}
                          className="sticky left-[10rem] z-30 min-w-[10rem] bg-beige-50 shadow-[2px_0_4px_-2px_rgba(74,95,74,0.18)]"
                        />
                        <SortableTh
                          label="Bride/Groom"
                          active={sortKey === 'guest_side'}
                          direction={sortDir}
                          onClick={() => toggleSort('guest_side')}
                        />
                        <SortableTh
                          label="Entourage"
                          active={sortKey === 'entourage'}
                          direction={sortDir}
                          onClick={() => toggleSort('entourage')}
                        />
                        <SortableTh
                          label="Category"
                          active={sortKey === 'category'}
                          direction={sortDir}
                          onClick={() => toggleSort('category')}
                        />
                        <SortableTh
                          label="Is Link Sent"
                          active={sortKey === 'is_link_sent'}
                          direction={sortDir}
                          onClick={() => toggleSort('is_link_sent')}
                        />
                        <SortableTh
                          label="Invite link"
                          active={sortKey === 'invitation_token'}
                          direction={sortDir}
                          onClick={() => toggleSort('invitation_token')}
                        />
                        <SortableTh
                          label="RSVP"
                          active={sortKey === 'rsvp_status'}
                          direction={sortDir}
                          onClick={() => toggleSort('rsvp_status')}
                        />
                        <SortableTh
                          label="Guest Count"
                          active={sortKey === 'party_size'}
                          direction={sortDir}
                          onClick={() => toggleSort('party_size')}
                        />
                        <SortableTh
                          label="Linked guest"
                          active={sortKey === 'linked_guest'}
                          direction={sortDir}
                          onClick={() => toggleSort('linked_guest')}
                        />
                        <SortableTh
                          label="Message"
                          active={sortKey === 'personal_message'}
                          direction={sortDir}
                          onClick={() => toggleSort('personal_message')}
                        />
                        <SortableTh
                          label="Reason"
                          active={sortKey === 'decline_reason'}
                          direction={sortDir}
                          onClick={() => toggleSort('decline_reason')}
                        />
                        <SortableTh
                          label="Submitted"
                          active={sortKey === 'submitted_at'}
                          direction={sortDir}
                          onClick={() => toggleSort('submitted_at')}
                        />
                        <th className="px-4 py-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {guestsPager.pageItems.map((guest) => (
                        <tr key={guest.id} className="border-b border-sage-50 align-top">
                          <td className="sticky left-0 z-20 min-w-[10rem] bg-white px-4 py-3 font-medium text-sage-900">
                            {guest.guest_name}
                          </td>
                          <td className="sticky left-[10rem] z-20 min-w-[10rem] bg-white px-4 py-3 text-sage-700 shadow-[2px_0_4px_-2px_rgba(74,95,74,0.18)]">
                            {guest.full_name || '—'}
                          </td>
                          <td className="px-4 py-3 text-sage-700">
                            {guestSideLabel(guest.guest_side)}
                          </td>
                          <td className="px-4 py-3 text-sage-700">{guest.entourage || '—'}</td>
                          <td className="px-4 py-3 text-sage-700">{guest.category || '—'}</td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => void handleToggleLinkSent(guest)}
                              aria-pressed={guest.is_link_sent}
                              aria-label={
                                guest.is_link_sent
                                  ? 'Mark invitation link as not sent'
                                  : 'Mark invitation link as sent'
                              }
                              className={`rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-[0.12em] transition ${
                                guest.is_link_sent
                                  ? 'border-sage-700 bg-sage-700 text-beige-50 hover:bg-sage-800'
                                  : 'border-sage-200 bg-white text-sage-700 hover:bg-beige-50'
                              }`}
                            >
                              {guest.is_link_sent ? 'Yes' : 'No'}
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => void copyInvite(guest.invitation_token)}
                              className="inline-flex items-center gap-2 rounded-full border border-sage-200 px-3 py-1.5 text-xs text-sage-700"
                            >
                              {copiedToken === guest.invitation_token ? (
                                <Check className="h-3.5 w-3.5" />
                              ) : (
                                <Copy className="h-3.5 w-3.5" />
                              )}
                              Copy URL
                            </button>
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={guest.rsvp_status} />
                          </td>
                          <td className="px-4 py-3 text-sage-700">{guest.party_size}</td>
                          <td className="max-w-xs px-4 py-3 text-sage-700">
                            {guest.party_size === 0
                              ? guest.linked_guest_id
                                ? guestNameById.get(guest.linked_guest_id) || '—'
                                : 'Not linked'
                              : '—'}
                          </td>
                          <td className="max-w-xs px-4 py-3 text-sage-600">
                            {guest.personal_message?.trim() || '—'}
                          </td>
                          <td className="max-w-xs px-4 py-3 text-sage-600">
                            {guest.decline_reason || '—'}
                          </td>
                          <td className="whitespace-nowrap px-4 py-3 text-sage-600">
                            {formatDateTime(guest.submitted_at)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => openEditGuest(guest)}
                                className="rounded-full border border-sage-200 p-2 text-sage-600"
                                aria-label="Edit guest"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteGuest(guest.id)}
                                className="rounded-full border border-sage-200 p-2 text-sage-600"
                                aria-label="Delete guest"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredGuests.length === 0 && (
                        <tr>
                          <td colSpan={14} className="px-4 py-8 text-center text-sage-500">
                            No guests match this filter.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                  <TablePagination
                    total={guestsPager.total}
                    from={guestsPager.from}
                    to={guestsPager.to}
                    page={guestsPager.page}
                    totalPages={guestsPager.totalPages}
                    pageSize={guestsPageSize}
                    onPageSize={setGuestsPageSize}
                    onPrev={() => setGuestsPage((current) => Math.max(1, current - 1))}
                    onNext={() =>
                      setGuestsPage((current) => Math.min(guestsPager.totalPages, current + 1))
                    }
                  />
                </div>
              </section>
            )}

            {tab === 'messages' && (
              <section className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="mr-1 text-xs uppercase tracking-[0.14em] text-sage-500">Sort by</p>
                  <button
                    type="button"
                    onClick={() => toggleMessageSort('name')}
                    aria-pressed={messageSortKey === 'name'}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.14em] transition ${
                      messageSortKey === 'name'
                        ? 'border-sage-700 bg-sage-700 text-beige-50'
                        : 'border-sage-200 bg-white text-sage-700 hover:bg-beige-50'
                    }`}
                  >
                    Name
                    {messageSortKey === 'name' ? (
                      messageSortDir === 'asc' ? (
                        <ArrowUp className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5" />
                      )
                    ) : null}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleMessageSort('date')}
                    aria-pressed={messageSortKey === 'date'}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.14em] transition ${
                      messageSortKey === 'date'
                        ? 'border-sage-700 bg-sage-700 text-beige-50'
                        : 'border-sage-200 bg-white text-sage-700 hover:bg-beige-50'
                    }`}
                  >
                    Date
                    {messageSortKey === 'date' ? (
                      messageSortDir === 'asc' ? (
                        <ArrowUp className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5" />
                      )
                    ) : null}
                  </button>
                </div>
                <div className="overflow-hidden rounded-3xl border border-sage-200 bg-white">
                  <div className="space-y-4 p-4 sm:p-5">
                    {messagesPager.pageItems.map((guest) => (
                      <article
                        key={guest.id}
                        className="rounded-3xl border border-sage-200 bg-beige-50/60 p-5 shadow-sm shadow-sage-900/5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-display text-xl text-sage-900">{guest.guest_name}</h3>
                          <StatusBadge status={guest.rsvp_status} />
                        </div>
                        <p className="mt-3 text-sage-700">“{guest.personal_message}”</p>
                        <p className="mt-3 text-xs uppercase tracking-[0.16em] text-sage-400">
                          {formatDateTime(guest.submitted_at)}
                        </p>
                      </article>
                    ))}
                    {stats.messages === 0 && (
                      <p className="text-sm text-sage-600">No guest messages yet.</p>
                    )}
                  </div>
                  <TablePagination
                    total={messagesPager.total}
                    from={messagesPager.from}
                    to={messagesPager.to}
                    page={messagesPager.page}
                    totalPages={messagesPager.totalPages}
                    pageSize={messagesPageSize}
                    onPageSize={setMessagesPageSize}
                    onPrev={() => setMessagesPage((current) => Math.max(1, current - 1))}
                    onNext={() =>
                      setMessagesPage((current) => Math.min(messagesPager.totalPages, current + 1))
                    }
                  />
                </div>
              </section>
            )}

            {tab === 'faqs' && settings && (
              <FaqAdmin
                faqs={faqs}
                onChange={setFaqs}
                onError={setError}
              />
            )}

            {tab === 'settings' && settings && (
              <SettingsAdmin
                settings={settings}
                onSave={(next) => {
                  setSettings(next)
                  setNotice('Wedding settings saved')
                }}
                onError={setError}
              />
            )}
          </>
        )}
      </main>
    </div>
  )
}

function StatusBadge({ status }: { status: RsvpStatus }) {
  const styles =
    status === 'accepted'
      ? 'bg-sage-900 text-sage-100'
      : status === 'declined'
        ? 'bg-red-400 text-sage-800'
        : 'bg-beige-100 text-sage-600'

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs uppercase tracking-[0.12em] ${styles}`}>
      {statusLabel(status)}
    </span>
  )
}

function SortableTh({
  label,
  active,
  direction,
  onClick,
  className = '',
}: {
  label: string
  active: boolean
  direction: 'asc' | 'desc'
  onClick: () => void
  className?: string
}) {
  return (
    <th className={`px-4 py-3 font-medium ${className}`.trim()}>
      <button
        type="button"
        onClick={onClick}
        aria-sort={active ? (direction === 'asc' ? 'ascending' : 'descending') : 'none'}
        className={`inline-flex items-center gap-1 uppercase tracking-[0.14em] transition ${
          active ? 'text-sage-800' : 'text-sage-500 hover:text-sage-700'
        }`}
      >
        {label}
        {active ? (
          direction === 'asc' ? (
            <ArrowUp className="h-3.5 w-3.5 shrink-0" />
          ) : (
            <ArrowDown className="h-3.5 w-3.5 shrink-0" />
          )
        ) : (
          <ArrowDown className="h-3.5 w-3.5 shrink-0 opacity-30" />
        )}
      </button>
    </th>
  )
}

function FaqAdmin({
  faqs,
  onChange,
  onError,
}: {
  faqs: WeddingFaq[]
  onChange: (faqs: WeddingFaq[]) => void
  onError: (message: string) => void
}) {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')

  const handleCreate = async (event: FormEvent) => {
    event.preventDefault()
    try {
      const created = await upsertFaq({
        question: question.trim(),
        answer: answer.trim(),
        display_order: faqs.length + 1,
        is_active: true,
      })
      onChange([...faqs, created])
      setQuestion('')
      setAnswer('')
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save FAQ')
    }
  }

  const toggleActive = async (faq: WeddingFaq) => {
    try {
      const updated = await upsertFaq({ ...faq, is_active: !faq.is_active })
      onChange(faqs.map((row) => (row.id === faq.id ? updated : row)))
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to update FAQ')
    }
  }

  const remove = async (id: string) => {
    if (!window.confirm('Delete this FAQ?')) return
    try {
      await deleteFaq(id)
      onChange(faqs.filter((faq) => faq.id !== id))
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to delete FAQ')
    }
  }

  return (
    <section className="space-y-6">
      <form onSubmit={(e) => void handleCreate(e)} className="space-y-3 rounded-3xl border border-sage-200 bg-white p-5">
        <h2 className="font-display text-2xl text-sage-900">Add FAQ</h2>
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          required
          placeholder="Question"
          className="w-full rounded-xl border border-sage-200 px-4 py-3 outline-none focus:border-sage-400"
        />
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          required
          rows={4}
          placeholder="Answer"
          className="w-full rounded-xl border border-sage-200 px-4 py-3 outline-none focus:border-sage-400"
        />
        <button
          type="submit"
          className="rounded-full bg-sage-700 px-5 py-3 text-xs uppercase tracking-[0.16em] text-beige-50"
        >
          Save FAQ
        </button>
      </form>

      <div className="space-y-3">
        {faqs.map((faq) => (
          <article key={faq.id} className="rounded-3xl border border-sage-200 bg-white p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-xl text-sage-900">{faq.question}</h3>
                <p className="mt-2 whitespace-pre-line text-sm text-sage-700">{faq.answer}</p>
                <p className="mt-2 text-xs uppercase tracking-[0.14em] text-sage-400">
                  Order {faq.display_order} · {faq.is_active ? 'Active' : 'Hidden'}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => void toggleActive(faq)}
                  className="rounded-full border border-sage-200 px-3 py-2 text-xs uppercase tracking-[0.12em] text-sage-700"
                >
                  {faq.is_active ? 'Hide' : 'Show'}
                </button>
                <button
                  type="button"
                  onClick={() => void remove(faq.id)}
                  className="rounded-full border border-sage-200 p-2 text-sage-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

function SettingsAdmin({
  settings,
  onSave,
  onError,
}: {
  settings: WeddingSettings
  onSave: (settings: WeddingSettings) => void
  onError: (message: string) => void
}) {
  const [form, setForm] = useState(settings)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setForm(settings)
  }, [settings])

  const setField = <K extends keyof WeddingSettings>(key: K, value: WeddingSettings[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const handleSave = async (event: FormEvent) => {
    event.preventDefault()
    if (!form.id) return
    setSaving(true)
    try {
      const updated = await updateSettings(form.id, form)
      onSave(updated)
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Unable to save settings')
    } finally {
      setSaving(false)
    }
  }

  const fields: Array<{ key: keyof WeddingSettings; label: string; multiline?: boolean }> = [
    { key: 'couple_names', label: 'Couple names' },
    { key: 'wedding_date', label: 'Wedding date (ISO)' },
    { key: 'invitation_message', label: 'Invitation message', multiline: true },
    { key: 'ceremony_location', label: 'Ceremony location' },
    { key: 'ceremony_address', label: 'Ceremony address', multiline: true },
    { key: 'ceremony_maps_url', label: 'Ceremony maps URL' },
    { key: 'reception_location', label: 'Reception location' },
    { key: 'reception_address', label: 'Reception address', multiline: true },
    { key: 'reception_maps_url', label: 'Reception maps URL' },
    { key: 'schedule_info', label: 'Schedule', multiline: true },
    { key: 'dress_code', label: 'Dress code', multiline: true },
    { key: 'colors_to_avoid', label: 'Colors to avoid', multiline: true },
    { key: 'plus_one_policy', label: 'Plus-one policy', multiline: true },
    { key: 'children_policy', label: 'Children policy', multiline: true },
    { key: 'parking_info', label: 'Parking info', multiline: true },
    { key: 'contact_info', label: 'Contact info', multiline: true },
  ]

  return (
    <form onSubmit={(e) => void handleSave(e)} className="space-y-4 rounded-3xl border border-sage-200 bg-white p-5">
      {fields.map((field) => (
        <label key={field.key} className="block text-sm text-sage-700">
          {field.label}
          {field.multiline ? (
            <textarea
              rows={3}
              value={String(form[field.key] ?? '')}
              onChange={(e) => setField(field.key, e.target.value as never)}
              className="mt-2 w-full rounded-xl border border-sage-200 px-4 py-3 outline-none focus:border-sage-400"
            />
          ) : (
            <input
              value={String(form[field.key] ?? '')}
              onChange={(e) => setField(field.key, e.target.value as never)}
              className="mt-2 w-full rounded-xl border border-sage-200 px-4 py-3 outline-none focus:border-sage-400"
            />
          )}
        </label>
      ))}

      <label className="flex items-center gap-3 text-sm text-sage-700">
        <input
          type="checkbox"
          checked={form.allow_rsvp_updates}
          onChange={(e) => setField('allow_rsvp_updates', e.target.checked)}
          className="h-4 w-4 rounded border-sage-300"
        />
        Allow guests to update an existing RSVP
      </label>

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-sage-700 px-5 py-3 text-xs uppercase tracking-[0.16em] text-beige-50 disabled:opacity-60"
      >
        {saving ? 'Saving...' : 'Save settings'}
      </button>
    </form>
  )
}
