import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Badge, Button } from '../../components/ui'
import { money } from '../../services/format'
import { ist } from '../catalog/api'

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const isUuid = (value) => UUID_PATTERN.test(String(value || '').trim())

export function formatPaise(value, { nullLabel = 'Pending verification', signed = false } = {}) {
  if (value === null || value === undefined || value === '') return nullLabel
  const text = String(value).trim()
  if (!/^-?\d+$/.test(text)) return nullLabel
  const numeric = Number(text)
  if (!Number.isFinite(numeric)) return nullLabel
  const formatted = money(Math.abs(numeric) / 100)
  if (numeric < 0) return `-${formatted}`
  if (signed && numeric > 0) return `+${formatted}`
  return formatted
}

export function paiseToRupeesInput(paise) {
  if (paise === null || paise === undefined || paise === '') return ''
  const num = Number(paise)
  if (!Number.isFinite(num)) return ''
  return (num / 100).toFixed(2).replace(/\.00$/, '')
}

export function parseRupeesToPaise(raw, { minPaise = 0, maxPaise = 2147483647, label = 'Amount' } = {}) {
  const value = String(raw ?? '').trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(value)) {
    throw new Error(`${label} must be a valid amount with up to two decimal places.`)
  }
  const [rupees, paise = ''] = value.split('.')
  const total = Number(rupees) * 100 + Number(paise.padEnd(2, '0'))
  if (!Number.isSafeInteger(total) || total < minPaise || total > maxPaise) {
    throw new Error(`${label} must be between ${money(minPaise / 100)} and ${money(maxPaise / 100)}.`)
  }
  return total
}

export function parseDecimalToScaledInt(raw, scale, { min = 0, max = Number.MAX_SAFE_INTEGER, label = 'Value', maxDecimals = 3 } = {}) {
  const value = String(raw ?? '').trim()
  const pattern = new RegExp(`^\\d+(?:\\.\\d{1,${maxDecimals}})?$`)
  if (!pattern.test(value)) {
    throw new Error(`${label} must be a non-negative number with up to ${maxDecimals} decimal places.`)
  }
  const num = Number(value)
  const scaled = Math.round(num * scale)
  if (!Number.isSafeInteger(scaled) || scaled < min || scaled > max) {
    throw new Error(`${label} is out of allowed range (${min}–${max}).`)
  }
  return scaled
}

export function formatIstDateTime(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return '—'
  return ist(value)
}

export function todayIst() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

export function toIstDateTimeLocal(isoValue) {
  if (!isoValue) return ''
  const parsed = new Date(isoValue)
  if (Number.isNaN(parsed.getTime())) return ''
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(parsed)
      .map((part) => [part.type, part.value]),
  )
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`
}

export function istDateTimeLocalToIso(localValue) {
  const trimmed = String(localValue || '').trim()
  if (!trimmed) return ''
  const withSeconds = trimmed.length === 16 ? `${trimmed}:00` : trimmed
  return `${withSeconds}+05:30`
}

export function formatMinuteIst(minute) {
  const value = Number(minute)
  if (!Number.isFinite(value)) return '—'
  if (value === 1440) return '12:00 AM (24:00) IST'
  const hours = Math.floor(value / 60) % 24
  const mins = value % 60
  const suffix = hours >= 12 ? 'PM' : 'AM'
  const h12 = hours % 12 || 12
  return `${h12}:${String(mins).padStart(2, '0')} ${suffix} IST`
}

export function VerificationBadge({ status, label }) {
  const tone = status === 'VERIFIED'
    ? 'green'
    : status === 'PENDING_VERIFICATION'
      ? 'yellow'
      : status === 'DISABLED'
        ? 'neutral'
        : undefined
  const fallbackText = status ? String(status).replaceAll('_', ' ') : '—'
  return <Badge tone={tone}>{label || fallbackText}</Badge>
}

export function SettlementBadge({ status }) {
  const tone = status === 'COMPLETED'
    ? 'green'
    : status === 'APPROVED'
      ? 'blue'
      : status === 'PENDING'
        ? 'yellow'
        : status === 'REJECTED' || status === 'FAILED'
          ? 'red'
          : undefined
  return <Badge tone={tone}>{status || '—'}</Badge>
}

export function ErrorAlert({ message, onRetry }) {
  if (!message) return null
  return <div role="alert" className="panel mb-4 flex flex-wrap items-center justify-between gap-3 border-red-200 bg-red-50/70 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
    <span>{message}</span>
    {onRetry && <Button size="sm" onClick={onRetry}>Retry</Button>}
  </div>
}

export function PaginationBar({ page, pageSize, total, loading, onPageChange }) {
  const totalCount = Number(total ?? 0)
  const size = Number(pageSize || 20)
  const pages = Math.max(1, Math.ceil(totalCount / size))
  const start = totalCount === 0 ? 0 : (page - 1) * size + 1
  const end = Math.min(page * size, totalCount)

  return <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2 px-3.5 py-3 text-xs font-medium text-muted tabular-nums sm:px-4">
    <span>{totalCount === 0 ? '0 records' : `${start}–${end} of ${totalCount}`} · Page {page} of {pages}</span>
    <div className="flex items-center gap-2">
      <Button size="sm" aria-label="Previous page" disabled={loading || page <= 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeft size={14} /> Previous
      </Button>
      <Button size="sm" aria-label="Next page" disabled={loading || page >= pages} onClick={() => onPageChange(page + 1)}>
        Next <ChevronRight size={14} />
      </Button>
    </div>
  </div>
}
