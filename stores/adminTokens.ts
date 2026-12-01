import { detectBrowser } from '~/utils/browser'

export type TokenStatus = 'active' | 'revoked'
export type TokenDisplayStatus = 'paired' | 'not-paired' | 'expiring' | 'expired' | 'revoked'

export interface DeviceToken {
  id: string
  label: string
  /** The TOKEN KEY. It identifies the device and does not change when the token is extended. */
  tokenString: string
  owner: string
  issuedBy: string
  /** Browser this token is linked to. Empty until a browser pairs with it. */
  browser: string
  status: TokenStatus
  /** How long the token is valid, counted from the moment a browser pairs. */
  durationMonths: number
  createdAt: string
  /** When a browser paired. Empty until then. */
  pairedAt: string
  /** pairedAt plus durationMonths, moved later by Extend. Empty until a browser pairs, because the clock has not started. */
  expiresAt: string
}

export interface GenerateTokenPayload {
  label: string
  owner?: string
  durationMonths?: number
}

export const KNOWN_ADMINS = ['LS', 'Maria Chen', 'David Ortiz', 'Sarah Jenkins'] as const
export const SELF_SERVICE_OWNER = 'LS'

const STORAGE_KEY = 'prime-admin-tokens'
const DEFAULT_DURATION_MONTHS = 6
const EXPIRING_WINDOW_MS = 30 * 24 * 60 * 60 * 1000

interface StoredTokens {
  tokens: DeviceToken[]
  migrated: boolean
}

export function addCalendarMonths(date: Date, months: number): Date {
  const monthIndex = date.getMonth() + months
  const year = date.getFullYear() + Math.floor(monthIndex / 12)
  const month = ((monthIndex % 12) + 12) % 12
  const lastDay = new Date(year, month + 1, 0).getDate()
  const day = Math.min(date.getDate(), lastDay)
  return new Date(year, month, day, date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds())
}

export function pairingPath(tokenString: string, baseURL: string): string {
  const trimmed = baseURL.trim()
  const withLead = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  const base = withLead.replace(/^\/+/, '/').replace(/\/+$/, '')
  return `${base === '/' ? '' : base}/pair?token=${encodeURIComponent(tokenString)}`
}

export function displayStatus(token: DeviceToken, now = new Date()): TokenDisplayStatus {
  if (token.status === 'revoked') return 'revoked'
  if (!token.browser) return 'not-paired'
  const expires = new Date(token.expiresAt)
  if (Number.isNaN(expires.getTime()) || expires.getTime() <= now.getTime()) return 'expired'
  if (expires.getTime() - now.getTime() <= EXPIRING_WINDOW_MS) return 'expiring'
  return 'paired'
}

export function formatDuration(months: number): string {
  return `${months} ${months === 1 ? 'month' : 'months'}`
}

/** The expiration date, or what will start the clock when the token has not been paired yet. */
export function formatTokenExpiration(token: DeviceToken): string {
  if (!token.browser) return `Starts when paired (${formatDuration(token.durationMonths)})`
  return formatTokenTimestamp(token.expiresAt)
}

export function formatTokenTimestamp(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

let listening = false

function createUuid(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes)
  }
  else {
    const now = Date.now()
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256) ^ ((now >>> ((index % 4) * 8)) & 0xff)
    }
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

function isStatus(value: unknown): value is TokenStatus {
  return value === 'active' || value === 'revoked'
}

function trimmedString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function monthsBetween(from: Date, to: Date): number {
  const months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth())
  return Math.max(1, months)
}

function shiftDays(from: Date, days: number): string {
  const date = new Date(from)
  date.setDate(date.getDate() + days)
  return date.toISOString()
}

function pairedSeed(now: Date, pairedDaysAgo: number, durationMonths: number) {
  const pairedAt = shiftDays(now, -pairedDaysAgo)
  return {
    durationMonths,
    pairedAt,
    expiresAt: addCalendarMonths(new Date(pairedAt), durationMonths).toISOString(),
  }
}

function notPairedSeed(durationMonths: number) {
  return { durationMonths, pairedAt: '', expiresAt: '' }
}

/**
 * Ten examples, two per display status. Rows that should pair in the current browser use `here`.
 * `elsewhere` is a different browser, so pairing it here shows the wrong-browser result.
 * Paired rows expire `durationMonths` after they paired. Not Paired rows have no clock yet.
 */
function seedTokens(): DeviceToken[] {
  const now = new Date()
  const here = detectBrowser()
  const elsewhere = here === 'Edge' ? 'Firefox' : 'Edge'
  return [
    // Paired: linked to a browser and not near expiry.
    {
      id: '6f1c2a40-8b1e-4d3a-9c21-1a2b3c4d5e6f',
      label: 'iPad Pro - Main Stage',
      tokenString: 'a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d',
      owner: 'LS',
      issuedBy: 'LS',
      status: 'active',
      browser: here,
      createdAt: shiftDays(now, -25),
      ...pairedSeed(now, 20, 6),
    },
    {
      id: '9c4f5d73-1e41-406d-8f54-4d5e6f708192',
      label: 'Surface - Faculty Room',
      tokenString: 'd4e5f6a7-b8c9-4d0e-9f2a-3b4c5d6e7f80',
      owner: 'Maria Chen',
      issuedBy: 'LS',
      status: 'active',
      browser: elsewhere,
      createdAt: shiftDays(now, -35),
      ...pairedSeed(now, 30, 6),
    },
    // Expiring Soon: linked to a browser, expires within 30 days.
    {
      id: '7a2d3b51-9c2f-4e4b-8d32-2b3c4d5e6f70',
      label: 'iPad - Registration',
      tokenString: 'b2c3d4e5-f6a7-4b8c-9d0e-1f2a3b4c5d6e',
      owner: 'LS',
      issuedBy: 'LS',
      status: 'active',
      browser: here,
      createdAt: shiftDays(now, -40),
      ...pairedSeed(now, 18, 1),
    },
    {
      id: '3e5a6b84-4f63-4a7d-8e65-7f8091a2b3c5',
      label: 'Laptop - Green Room',
      tokenString: '0c1d2e3f-4a5b-4c6d-8e7f-9a0b1c2d3e4f',
      owner: 'David Ortiz',
      issuedBy: 'LS',
      status: 'active',
      browser: here,
      createdAt: shiftDays(now, -45),
      ...pairedSeed(now, 5, 1),
    },
    // Not Paired: no browser yet, so the first browser to pair will link to it.
    {
      id: 'ad506e84-2f52-417e-9065-5e6f708192a3',
      label: 'iPad - Green Room',
      tokenString: 'e5f6a7b8-c9d0-4e1f-8a3b-4c5d6e7f8091',
      owner: 'David Ortiz',
      issuedBy: 'LS',
      status: 'active',
      browser: '',
      createdAt: shiftDays(now, -50),
      ...notPairedSeed(6),
    },
    {
      id: 'cf7280a6-4174-4390-b287-708192a3b4c5',
      label: 'Laptop - Outcomes',
      tokenString: 'a7b8c9d0-e1f2-4a3b-8c5d-6e7f8091a2b3',
      owner: 'Sarah Jenkins',
      issuedBy: 'Sarah Jenkins',
      status: 'active',
      browser: '',
      createdAt: shiftDays(now, -5),
      ...notPairedSeed(12),
    },
    // Expired: past expiresAt. Stored as active, so only the date makes it expired.
    {
      id: 'be617f95-3063-428f-a176-6f708192a3b4',
      label: 'Phone - Runner',
      tokenString: 'f6a7b8c9-d0e1-4f2a-9b4c-5d6e7f8091a2',
      owner: 'David Ortiz',
      issuedBy: 'David Ortiz',
      status: 'active',
      browser: 'Chrome',
      createdAt: shiftDays(now, -105),
      ...pairedSeed(now, 100, 3),
    },
    {
      id: '4f6b7c95-5a74-4b8e-9f76-8091a2b3c4d6',
      label: 'Laptop - Stage Left',
      tokenString: '1d2e3f4a-5b6c-4d7e-9f8a-0b1c2d3e4f5a',
      owner: 'LS',
      issuedBy: 'LS',
      status: 'active',
      browser: 'Chrome',
      createdAt: shiftDays(now, -205),
      ...pairedSeed(now, 200, 6),
    },
    // Revoked: stored as revoked. Revoked wins over every other status.
    {
      id: '8b3e4c62-0d30-4f5c-9e43-3c4d5e6f7081',
      label: 'Laptop - Moderator',
      tokenString: 'c3d4e5f6-a7b8-4c9d-8e1f-2a3b4c5d6e7f',
      owner: 'LS',
      issuedBy: 'LS',
      status: 'revoked',
      browser: 'Chrome',
      createdAt: shiftDays(now, -20),
      ...pairedSeed(now, 15, 6),
    },
    {
      id: 'd08391b7-5285-44a1-c398-8192a3b4c5d6',
      label: 'iPad Mini - Check-in',
      tokenString: 'b8c9d0e1-f2a3-4b4c-9d6e-7f8091a2b3c4',
      owner: 'Sarah Jenkins',
      issuedBy: 'LS',
      status: 'revoked',
      browser: '',
      createdAt: shiftDays(now, -12),
      ...notPairedSeed(6),
    },
  ]
}

function normalizeToken(value: unknown): { token: DeviceToken, migrated: boolean } | null {
  if (!value || typeof value !== 'object') return null
  const row = value as Record<string, unknown>
  const id = trimmedString(row.id)
  const label = trimmedString(row.label)
  const tokenString = trimmedString(row.tokenString)
  const createdAt = trimmedString(row.createdAt)
  if (!id || !label || !tokenString || !isStatus(row.status) || !createdAt) return null
  if (Number.isNaN(Date.parse(createdAt))) return null

  let migrated = false
  let owner = trimmedString(row.owner)
  if (!owner) {
    owner = SELF_SERVICE_OWNER
    migrated = true
  }
  let issuedBy = trimmedString(row.issuedBy)
  if (!issuedBy) {
    const legacy = trimmedString(row.createdBy)
    issuedBy = legacy || SELF_SERVICE_OWNER
    migrated = true
  }
  const browser = trimmedString(row.browser)
  const savedExpiresAt = trimmedString(row.expiresAt)
  const savedExpiresValid = savedExpiresAt !== '' && !Number.isNaN(Date.parse(savedExpiresAt))

  // Rows saved before the clock started at pairing take their validity period from the dates they had.
  let durationMonths = DEFAULT_DURATION_MONTHS
  if (typeof row.durationMonths === 'number' && Number.isInteger(row.durationMonths) && row.durationMonths > 0) {
    durationMonths = row.durationMonths
  }
  else if (savedExpiresValid) {
    durationMonths = monthsBetween(new Date(createdAt), new Date(savedExpiresAt))
  }

  // The clock only exists once a browser has paired.
  let pairedAt = ''
  let expiresAt = ''
  if (browser) {
    pairedAt = trimmedString(row.pairedAt)
    if (!pairedAt || Number.isNaN(Date.parse(pairedAt))) pairedAt = createdAt
    expiresAt = savedExpiresValid
      ? savedExpiresAt
      : addCalendarMonths(new Date(pairedAt), durationMonths).toISOString()
  }

  if (
    browser !== row.browser
    || durationMonths !== row.durationMonths
    || pairedAt !== row.pairedAt
    || label !== row.label
    || tokenString !== row.tokenString
    || createdAt !== row.createdAt
    || owner !== row.owner
    || issuedBy !== row.issuedBy
    || expiresAt !== row.expiresAt
  ) migrated = true

  return {
    token: {
      id,
      label,
      tokenString,
      owner,
      issuedBy,
      browser,
      status: row.status,
      durationMonths,
      createdAt,
      pairedAt,
      expiresAt,
    },
    migrated,
  }
}

function parseStored(raw: string): StoredTokens | null {
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return null
    const tokens: DeviceToken[] = []
    let migrated = false
    for (const item of parsed) {
      const normalized = normalizeToken(item)
      if (!normalized) {
        migrated = true
        continue
      }
      tokens.push(normalized.token)
      if (normalized.migrated) migrated = true
    }
    return { tokens, migrated }
  }
  catch {
    return null
  }
}

interface StoredRead {
  tokens: DeviceToken[]
  shouldPublish: boolean
}

function readStored(): StoredRead {
  if (typeof localStorage === 'undefined') {
    return { tokens: seedTokens(), shouldPublish: false }
  }
  const raw = localStorage.getItem(STORAGE_KEY)
  if (raw === null) return { tokens: seedTokens(), shouldPublish: true }
  const parsed = parseStored(raw)
  if (!parsed) return { tokens: seedTokens(), shouldPublish: true }
  return { tokens: parsed.tokens, shouldPublish: parsed.migrated }
}

export const useAdminTokensStore = defineStore('adminTokens', () => {
  const stored = readStored()
  const tokens = ref<DeviceToken[]>(stored.tokens)
  const appBaseURL = useRuntimeConfig().app.baseURL

  function publish() {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens.value))
  }

  function getPairingUrl(tokenString: string): string {
    const path = pairingPath(tokenString, appBaseURL)
    if (typeof window === 'undefined') return path
    return `${window.location.origin}${path}`
  }

  function generateToken(payload: GenerateTokenPayload): DeviceToken | null {
    const label = payload.label.trim()
    const owner = (payload.owner ?? SELF_SERVICE_OWNER).trim()
    const durationMonths = payload.durationMonths ?? DEFAULT_DURATION_MONTHS
    if (!label || !owner || !Number.isFinite(durationMonths) || durationMonths <= 0) return null
    const createdAt = new Date()
    const token: DeviceToken = {
      id: createUuid(),
      label,
      tokenString: createUuid(),
      owner,
      issuedBy: SELF_SERVICE_OWNER,
      browser: '',
      status: 'active',
      durationMonths,
      createdAt: createdAt.toISOString(),
      pairedAt: '',
      expiresAt: '',
    }
    tokens.value = [token, ...tokens.value]
    publish()
    return token
  }

  function extendToken(id: string, additionalMonths: number) {
    if (!Number.isFinite(additionalMonths) || additionalMonths <= 0) return
    const current = tokens.value.find(token => token.id === id)
    if (!current || current.status === 'revoked') return
    if (!current.browser) {
      // The clock has not started, so a longer extension only lengthens how long the token will be valid once paired.
      tokens.value = tokens.value.map(token => (
        token.id === id ? { ...token, durationMonths: token.durationMonths + additionalMonths } : token
      ))
      publish()
      return
    }
    const now = new Date()
    const expires = new Date(current.expiresAt)
    const base = !Number.isNaN(expires.getTime()) && expires.getTime() > now.getTime() ? expires : now
    const expiresAt = addCalendarMonths(base, additionalMonths).toISOString()
    tokens.value = tokens.value.map(token => (
      token.id === id ? { ...token, expiresAt } : token
    ))
    publish()
  }

  /**
   * Links a token that is not paired yet to the browser that pairs with it, and starts its clock.
   * A linked token never changes browser.
   */
  function linkBrowser(id: string, browser: string) {
    const name = browser.trim()
    const current = tokens.value.find(token => token.id === id)
    if (!name || !current || current.browser) return
    const pairedAt = new Date()
    const expiresAt = addCalendarMonths(pairedAt, current.durationMonths).toISOString()
    tokens.value = tokens.value.map(token => (
      token.id === id ? { ...token, browser: name, pairedAt: pairedAt.toISOString(), expiresAt } : token
    ))
    publish()
  }

  function revokeToken(id: string) {
    const current = tokens.value.find(token => token.id === id)
    if (!current || current.status === 'revoked') return
    tokens.value = tokens.value.map(token => (
      token.id === id ? { ...token, status: 'revoked' } : token
    ))
    publish()
  }

  if (typeof window !== 'undefined' && !listening) {
    listening = true
    window.addEventListener('storage', (event) => {
      const keyCleared = event.key === STORAGE_KEY || event.key === null
      if (event.newValue === null && keyCleared) {
        tokens.value = seedTokens()
        return
      }
      if (event.key !== STORAGE_KEY || event.newValue === null) return
      const next = parseStored(event.newValue)
      if (!next) return
      tokens.value = next.tokens
      if (next.migrated) publish()
    })
  }

  if (stored.shouldPublish) publish()

  return {
    tokens,
    getPairingUrl,
    generateToken,
    extendToken,
    linkBrowser,
    revokeToken,
  }
})
