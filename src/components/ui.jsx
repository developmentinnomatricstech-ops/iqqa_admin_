import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight, Image, Inbox, Search, X } from 'lucide-react'
import toast from 'react-hot-toast'

const buttonStyles = {
  primary: 'bg-[#09090b] text-white hover:bg-[#1c1c21] ring-1 ring-[#09090b] hover:ring-accent/55 dark:bg-[#ea580c] dark:text-[#f5f5f5] dark:ring-[#ea580c] dark:hover:bg-[#f97316]',
  secondary: 'border border-line bg-surface text-ink hover:border-accent/50 hover:bg-accent-soft/50 hover:text-ink dark:text-[#f5f5f5] dark:hover:border-accent/55 dark:hover:bg-surface-3',
  danger: 'bg-red-700 text-white hover:bg-red-800 dark:bg-red-700 dark:text-[#f5f5f5] dark:hover:bg-red-600',
  success: 'bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-700 dark:text-[#f5f5f5] dark:hover:bg-emerald-600',
  warning: 'border border-amber-300 bg-amber-100 text-amber-900 hover:bg-amber-200 dark:border-amber-600/60 dark:bg-amber-900/60 dark:text-[#f5f5f5] dark:hover:bg-amber-800/70',
  ghost: 'border border-line text-muted hover:border-accent/45 hover:bg-accent-soft/45 hover:text-[#c2410c] dark:text-[#f5f5f5] dark:hover:border-accent/50 dark:hover:bg-surface-3 dark:hover:text-accent',
}

const buttonSizes = {
  md: 'min-h-10 px-3.5 py-2 text-[13px]',
  sm: 'min-h-9 px-3 py-1.5 text-xs md:min-h-8',
}

export function Button({ variant = 'secondary', size = 'md', className = '', type = 'button', children, ...props }) {
  return <button type={type} className={`btn-fx inline-flex items-center justify-center gap-2 rounded-xl font-semibold tracking-[-0.005em] shadow-[0_1px_2px_#09090b0a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:pointer-events-none disabled:opacity-45 ${buttonSizes[size]} ${buttonStyles[variant]} ${className}`} {...props}>{children}</button>
}

export function PageHeader({ title, description, action }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3 sm:mb-6 sm:gap-4">
    <div className="min-w-0">
      <h1 className="text-[26px] font-extrabold leading-[1.15] tracking-[-0.035em] text-ink sm:text-[32px]">{title}</h1>
      {description && <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-muted sm:text-sm">{description}</p>}
      <span className="mt-3 block h-1 w-10 rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c]" aria-hidden="true" />
    </div>
    {action && <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:shrink-0">{action}</div>}
  </div>
}

export function PanelHeader({ title, subtitle, action }) {
  return <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
    <div>
      <h2 className="text-[15px] font-bold tracking-[-0.015em] text-ink">{title}</h2>
      {subtitle && <p className="mt-0.5 text-xs leading-relaxed text-muted">{subtitle}</p>}
    </div>
    {action}
  </div>
}

const badgeTones = {
  emerald: {
    pill: 'bg-emerald-50 text-emerald-800 ring-emerald-600/25 dark:bg-emerald-950/85 dark:text-[#f5f5f5] dark:ring-emerald-500/45',
    dot: 'bg-emerald-600 dark:bg-emerald-400',
  },
  green: {
    pill: 'bg-green-50 text-green-800 ring-green-600/25 dark:bg-green-950/85 dark:text-[#f5f5f5] dark:ring-green-500/45',
    dot: 'bg-green-600 dark:bg-green-400',
  },
  teal: {
    pill: 'bg-teal-50 text-teal-800 ring-teal-600/25 dark:bg-teal-950/85 dark:text-[#f5f5f5] dark:ring-teal-500/45',
    dot: 'bg-teal-600 dark:bg-teal-400',
  },
  sky: {
    pill: 'bg-sky-50 text-sky-800 ring-sky-600/25 dark:bg-sky-950/85 dark:text-[#f5f5f5] dark:ring-sky-500/45',
    dot: 'bg-sky-600 dark:bg-sky-400',
  },
  cyan: {
    pill: 'bg-cyan-50 text-cyan-800 ring-cyan-600/25 dark:bg-cyan-950/85 dark:text-[#f5f5f5] dark:ring-cyan-500/45',
    dot: 'bg-cyan-600 dark:bg-cyan-400',
  },
  blue: {
    pill: 'bg-blue-50 text-blue-800 ring-blue-600/25 dark:bg-blue-950/85 dark:text-[#f5f5f5] dark:ring-blue-500/45',
    dot: 'bg-blue-600 dark:bg-blue-400',
  },
  indigo: {
    pill: 'bg-indigo-50 text-indigo-800 ring-indigo-600/25 dark:bg-indigo-950/85 dark:text-[#f5f5f5] dark:ring-indigo-500/45',
    dot: 'bg-indigo-600 dark:bg-indigo-400',
  },
  violet: {
    pill: 'bg-violet-50 text-violet-800 ring-violet-600/25 dark:bg-violet-950/85 dark:text-[#f5f5f5] dark:ring-violet-500/45',
    dot: 'bg-violet-600 dark:bg-violet-400',
  },
  purple: {
    pill: 'bg-purple-50 text-purple-800 ring-purple-600/25 dark:bg-purple-950/85 dark:text-[#f5f5f5] dark:ring-purple-500/45',
    dot: 'bg-purple-600 dark:bg-purple-400',
  },
  fuchsia: {
    pill: 'bg-fuchsia-50 text-fuchsia-800 ring-fuchsia-600/25 dark:bg-fuchsia-950/85 dark:text-[#f5f5f5] dark:ring-fuchsia-500/45',
    dot: 'bg-fuchsia-600 dark:bg-fuchsia-400',
  },
  amber: {
    pill: 'bg-amber-50 text-amber-800 ring-amber-600/25 dark:bg-amber-950/85 dark:text-[#f5f5f5] dark:ring-amber-500/45',
    dot: 'bg-amber-600 dark:bg-amber-400',
  },
  yellow: {
    pill: 'bg-yellow-50 text-yellow-800 ring-yellow-600/25 dark:bg-yellow-950/85 dark:text-[#f5f5f5] dark:ring-yellow-500/45',
    dot: 'bg-yellow-600 dark:bg-yellow-400',
  },
  orange: {
    pill: 'bg-orange-50 text-[#c2410c] ring-orange-600/25 dark:bg-orange-950/85 dark:text-[#f5f5f5] dark:ring-orange-500/45',
    dot: 'bg-orange-600 dark:bg-orange-400',
  },
  rose: {
    pill: 'bg-rose-50 text-rose-800 ring-rose-600/25 dark:bg-rose-950/85 dark:text-[#f5f5f5] dark:ring-rose-500/45',
    dot: 'bg-rose-600 dark:bg-rose-400',
  },
  red: {
    pill: 'bg-red-50 text-red-800 ring-red-600/25 dark:bg-red-950/85 dark:text-[#f5f5f5] dark:ring-red-500/45',
    dot: 'bg-red-600 dark:bg-red-400',
  },
  neutral: {
    pill: 'bg-surface-3 text-muted ring-line dark:text-[#f5f5f5]',
    dot: 'bg-muted dark:bg-[#a1a1aa]',
  },
}

const toneAliases = {
  success: 'emerald',
  info: 'sky',
  warning: 'amber',
  attention: 'orange',
  danger: 'red',
}

const statusColorMap = {
  // Order workflow statuses (distinct per step)
  placed: 'sky',
  confirmed: 'cyan',
  assigned: 'blue',
  preparing: 'indigo',
  packed: 'violet',
  'picked up': 'fuchsia',
  'out for delivery': 'orange',
  delivered: 'emerald',
  cancelled: 'rose',
  'payment expired': 'red',

  // Payment statuses (distinct from order statuses)
  pending: 'amber',
  'pending submission': 'amber',
  'pending review': 'amber',
  authorized: 'yellow',
  queued: 'yellow',
  collected: 'teal',
  captured: 'green',
  paid: 'green',
  refunded: 'purple',
  reversed: 'indigo',
  failed: 'red',
  expired: 'rose',

  // Delivery verification & finance statuses
  verified: 'emerald',
  'pending verification': 'yellow',
  disabled: 'neutral',
  disabled_status: 'neutral',

  // Approval, account, inventory & visibility statuses
  approved: 'emerald',
  accepted: 'emerald',
  completed: 'emerald',
  success: 'emerald',
  active: 'green',
  available: 'green',
  'in stock': 'green',
  eligible: 'teal',
  online: 'teal',
  submitted: 'blue',
  scheduled: 'cyan',
  recorded: 'sky',
  'low stock': 'orange',
  'out of stock': 'red',
  rejected: 'red',
  suspended: 'rose',
  'not eligible': 'amber',
}

function resolveBadgeTone(label, tone) {
  if (tone) {
    const mapped = toneAliases[tone] || tone
    if (badgeTones[mapped]) return mapped
  }
  const normalized = label.replaceAll('_', ' ')
  return statusColorMap[normalized] || 'neutral'
}

export function Badge({ children, dot = true, tone }) {
  const label = typeof children === 'string' ? children.trim().toLowerCase() : ''
  const style = badgeTones[resolveBadgeTone(label, tone)]
  const display = typeof children === 'string' && /^[A-Z0-9_]+$/.test(children.trim()) && children.trim().includes('_')
    ? children.trim().replaceAll('_', ' ')
    : children
  return <span className={`inline-flex min-w-max items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold tracking-[0.01em] ring-1 ring-inset ${style.pill}`}>
    {dot && <span className={`size-1.5 rounded-full ${style.dot}`} />}{display}
  </span>
}

export function SearchBox({ value, onChange, placeholder = 'Search records…', className = 'w-full sm:w-72' }) {
  return <label className={`relative block min-w-0 ${className}`}>
    <span className="sr-only">{placeholder}</span>
    <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
    <input className="control pl-9" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
  </label>
}

export function Filter({ label, value, onChange, options }) {
  return <div className="relative w-full sm:w-auto sm:min-w-44">
    <select aria-label={label} className="control appearance-none pr-9" value={value} onChange={(event) => onChange(event.target.value)}>
      <option value="">{label}</option>
      {options.map((option) => typeof option === 'string'
        ? <option key={option}>{option}</option>
        : <option key={option.id} value={option.id}>{option.name}</option>)}
    </select>
    <ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" />
  </div>
}

export function Toolbar({ children }) {
  return <div className="flex flex-col gap-2.5 border-b border-line bg-surface-2/85 px-3.5 py-3.5 sm:flex-row sm:flex-wrap sm:items-center sm:px-4">{children}</div>
}

export function Spinner({ size = 16, className = '' }) {
  return <span aria-hidden="true" style={{ width: size, height: size }}
    className={`inline-block shrink-0 animate-spin rounded-full border-2 border-line border-t-accent ${className}`} />
}

export function InlineLoader({ label = 'Loading…', className = '' }) {
  return <div role="status" className={`inline-flex items-center gap-2.5 rounded-xl border border-line bg-surface-2 px-3.5 py-2 text-xs font-semibold text-muted ${className}`}>
    <Spinner size={14} />
    <span>{label}</span>
  </div>
}

const skeletonWidths = ['w-28', 'w-36', 'w-24', 'w-32', 'w-20', 'w-16']

export function TableSkeleton({ columns = 5, rows = 6, label = 'Loading records…' }) {
  const cols = Math.max(2, Math.min(columns, 8))
  return <div role="status" aria-busy="true">
    <span className="sr-only">{label}</span>
    <div className="loading-bar" aria-hidden="true" />
    <div className="space-y-2.5 bg-surface-2 p-3 md:hidden" aria-hidden="true">
      {Array.from({ length: Math.min(rows, 4) }).map((_, rowIndex) => <div key={rowIndex} className="space-y-3 rounded-xl border border-line bg-surface p-3.5">
        {Array.from({ length: Math.min(cols, 4) }).map((__, colIndex) => <div key={colIndex} className="flex items-center justify-between gap-3">
          <span className="skeleton h-3 w-16 rounded-md" />
          <span className={`skeleton h-3.5 rounded-md ${colIndex === 0 ? 'w-32' : 'w-24'}`} />
        </div>)}
      </div>)}
    </div>
    <div className="hidden overflow-hidden md:block" aria-hidden="true">
      <div className="grid gap-4 border-b border-line bg-surface-2 px-3.5 py-3 sm:px-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((_, i) => <span key={i} className="skeleton h-3 w-20 rounded-md" />)}
      </div>
      <div className="divide-y divide-line">
        {Array.from({ length: rows }).map((_, r) => <div key={r} className="grid items-center gap-4 px-3.5 py-4 sm:px-4" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {Array.from({ length: cols }).map((__, c) => <span key={c} className={`skeleton h-3.5 rounded-md ${skeletonWidths[(r + c) % skeletonWidths.length]} ${c === cols - 1 ? 'justify-self-end' : ''}`} />)}
        </div>)}
      </div>
    </div>
  </div>
}

export function DetailSkeleton({ label = 'Loading details…' }) {
  return <div role="status" aria-busy="true" className="space-y-4">
    <span className="sr-only">{label}</span>
    <div className="loading-bar rounded-full" aria-hidden="true" />
    <div className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-surface-2 p-4 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => <div key={i} className="space-y-2">
        <span className="skeleton block h-2.5 w-20 rounded-md" />
        <span className={`skeleton block h-4 rounded-md ${i % 2 === 0 ? 'w-40' : 'w-32'}`} />
      </div>)}
    </div>
    <div className="space-y-2.5 rounded-xl border border-line p-4" aria-hidden="true">
      <span className="skeleton block h-3.5 w-32 rounded-md" />
      <span className="skeleton block h-3 w-full rounded-md" />
      <span className="skeleton block h-3 w-4/5 rounded-md" />
    </div>
  </div>
}

export function FormSkeleton({ fields = 3, label = 'Loading…' }) {
  return <div role="status" aria-busy="true" className="space-y-4">
    <span className="sr-only">{label}</span>
    <div className="loading-bar rounded-full" aria-hidden="true" />
    <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: fields }).map((_, i) => <div key={i} className="space-y-2">
        <span className="skeleton block h-3 w-24 rounded-md" />
        <span className="skeleton block h-10 w-full rounded-xl" />
      </div>)}
    </div>
  </div>
}

export function Table({ rows, columns, pageSize = 8, empty = 'No matching records.', loading = false, loadingLabel = 'Loading records…', resetKey }) {
  const [page, setPage] = useState(1)
  useEffect(() => { setPage(1) }, [resetKey])
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pages)
  const start = Number.isFinite(pageSize) ? (current - 1) * pageSize : 0
  const visibleRows = rows.slice(start, start + pageSize)

  if (loading) return <TableSkeleton columns={columns.length} rows={Math.min(Number.isFinite(pageSize) ? pageSize : 6, 6)} label={loadingLabel} />
  if (!rows.length) return <div className="flex flex-col items-center gap-2.5 px-4 py-14 text-center text-sm text-muted">
    <span className="grid size-11 place-items-center rounded-full border border-accent/25 bg-accent-soft text-accent"><Inbox size={20} /></span>
    {empty}
  </div>

  return <>
    <div className="space-y-2.5 bg-surface-2 p-2.5 md:hidden">
      {visibleRows.map((row) => <div key={row.id} className="min-w-0 space-y-2.5 overflow-hidden rounded-xl border border-line bg-surface p-3.5 shadow-[0_1px_2px_#09090b06] dark:shadow-none">
        {columns.map((column) => {
          const content = column.render ? column.render(row) : row[column.key]
          const isActions = column.key === 'actions' || column.key === 'action'
          return isActions ? <div key={column.key} className="flex flex-wrap items-center justify-end gap-2 border-t border-line/70 pt-2.5">
            {content}
          </div> : <div key={column.key} className="flex items-start justify-between gap-2.5 text-sm">
            <span className="shrink-0 pt-0.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-muted">{column.label}</span>
            <div className="min-w-0 flex-1 text-right font-medium [overflow-wrap:anywhere] tabular-nums">{content}</div>
          </div>
        })}
      </div>)}
    </div>
    <div className="hidden overflow-x-auto scroll-smooth overscroll-x-contain md:block">
      <table className="w-full border-collapse">
        <thead className="table-head"><tr>{columns.map((column) =>
          <th key={column.key} scope="col" className={`whitespace-nowrap px-3.5 py-3 sm:px-4 ${column.align === 'right' ? 'text-right' : ''}`}>{column.label}</th>
        )}</tr></thead>
        <tbody className="divide-y divide-line">{visibleRows.map((row) =>
          <tr key={row.id} className="transition-colors hover:bg-accent-soft/35 dark:hover:bg-surface-2/90">
            {columns.map((column) => {
              const isActions = column.key === 'actions' || column.key === 'action'
              return <td key={column.key} className={`table-cell ${isActions ? 'whitespace-nowrap' : '[overflow-wrap:anywhere]'} ${column.align === 'right' ? 'text-right' : ''}`}>
                {column.render ? column.render(row) : row[column.key]}
              </td>
            })}
          </tr>
        )}</tbody>
      </table>
    </div>
    {Number.isFinite(pageSize) && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2 px-3.5 py-3 text-xs font-medium text-muted tabular-nums sm:px-4">
      <span>{start + 1}–{Math.min(start + pageSize, rows.length)} of {rows.length}</span>
      <div className="flex items-center gap-2">
        <Button aria-label="Previous page" className="p-1.5" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft size={15} /></Button>
        <span>{current} / {pages}</span>
        <Button aria-label="Next page" className="p-1.5" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRight size={15} /></Button>
      </div>
    </div>}
  </>
}

export function Dialog({ title, onClose, children, wide = false }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => { if (element.open) element.close() }
  }, [])
  return <dialog ref={dialog} aria-label={title} onCancel={(event) => { event.preventDefault(); onClose() }}
    className={`dialog-enter fixed inset-0 m-auto max-h-[92dvh] w-[calc(100%-0.75rem)] overflow-hidden rounded-2xl border border-line bg-surface text-ink shadow-[0_20px_50px_-12px_#09090b28] backdrop:bg-black/45 backdrop:backdrop-blur-[2px] focus:outline-none open:flex open:flex-col dark:shadow-[0_24px_60px_-12px_#00000090] sm:w-[calc(100%-2rem)] ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
    <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-3.5 py-3 sm:px-5 sm:py-3.5">
      <h2 className="min-w-0 break-words text-base font-bold tracking-[-0.02em] text-ink sm:text-lg">{title}</h2>
      <Button variant="ghost" aria-label="Close dialog" onClick={onClose} className="shrink-0 p-2"><X size={18} /></Button>
    </div>
    <div className="min-h-0 flex-1 overflow-y-auto scroll-smooth overscroll-contain p-3.5 sm:p-5">{children}</div>
  </dialog>
}

export function ConfirmDialog({ title, message, action = 'Delete', variant = 'danger', onClose, onConfirm }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  return <Dialog title={title} onClose={onClose}>
    <p className="text-sm text-muted">{message}</p>
    {error && <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-400">{error}</p>}
    <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
      <Button onClick={onClose}>Cancel</Button>
      <Button variant={variant} disabled={busy} onClick={async () => {
        setBusy(true)
        setError('')
        try { await onConfirm(); onClose() }
        catch (failure) { setError(failure.message) }
        finally { setBusy(false) }
      }}>{busy && <Spinner size={14} />}{action}</Button>
    </div>
  </Dialog>
}

export function Form({ onSave, onClose, children, label = 'Save changes', submitVariant = 'primary', success = 'Changes saved' }) {
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  return <form onSubmit={async (event) => {
    event.preventDefault()
    if (saving) return
    setSaving(true)
    setError('')
    try {
      await onSave(new FormData(event.currentTarget))
      toast.success(success)
    } catch (failure) { setError(failure.message) } finally { setSaving(false) }
  }}>
    <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:border dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400">{error}</p>}
    <div className="mt-5 flex flex-col-reverse gap-2 border-t border-line pt-4 sm:flex-row sm:flex-wrap sm:justify-end">
      {onClose && <Button onClick={onClose}>Cancel</Button>}
      <Button variant={submitVariant} type="submit" disabled={saving}>{saving ? <><Spinner size={14} /> Saving…</> : label}</Button>
    </div>
  </form>
}

export function Field({ label, full, children, ...props }) {
  return <label className={`min-w-0 ${full ? 'sm:col-span-2' : ''}`}>
    <span className="field-label">{label}</span>
    {children || <input className="control" {...props} />}
  </label>
}

export function SelectField({ label, name, options, placeholder, full, ...props }) {
  return <Field label={label} full={full}><div className="relative"><select className="control appearance-none pr-9" name={name} {...props}>
    {placeholder && <option value="">{placeholder}</option>}
    {options.map((option) => typeof option === 'string'
      ? <option key={option}>{option}</option>
      : <option key={option.id} value={option.id}>{option.name}</option>)}
  </select><ChevronDown size={15} aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted" /></div></Field>
}

export function Checkbox({ label, name, defaultChecked, value }) {
  return <label className="flex items-center gap-2 self-end py-2 text-sm font-medium">
    <input name={name} value={value} type="checkbox" defaultChecked={defaultChecked} className="size-4 accent-[#f97316]" />{label}
  </label>
}

export function ImageThumb({ src, alt = '', className = 'size-10' }) {
  const [failedSource, setFailedSource] = useState(null)
  return <span className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-surface-2 text-muted ${className}`}>
    {src && failedSource !== src
      ? <img src={src} alt={alt} loading="lazy" onError={() => setFailedSource(src)} className="size-full object-cover" />
      : <Image size={17} aria-label="Image unavailable" />}
  </span>
}

export function Details({ entries }) {
  return <dl className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-surface-2 p-3.5 sm:grid-cols-2 sm:p-4">
    {entries.map(([label, value]) => <div key={label} className="min-w-0">
      <dt className="text-[11px] font-bold uppercase tracking-[0.07em] text-muted">{label}</dt>
      <dd className="mt-1 [overflow-wrap:anywhere] text-[13.5px] font-medium leading-relaxed text-ink">{value || '—'}</dd>
    </div>)}
  </dl>
}
