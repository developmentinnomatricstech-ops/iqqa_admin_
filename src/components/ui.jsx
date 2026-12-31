import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Image, Inbox, Search, X } from 'lucide-react'
import toast from 'react-hot-toast'

const buttonStyles = {
  primary: 'bg-[#09090b] text-white hover:bg-neutral-800 dark:bg-[#c2410c] dark:text-[#f5f5f5] dark:hover:bg-[#ea580c]',
  secondary: 'border border-line bg-surface text-ink hover:border-ink/30 hover:bg-surface-2 dark:text-[#f5f5f5]',
  danger: 'bg-red-700 text-white hover:bg-red-800 dark:bg-red-700 dark:text-[#f5f5f5] dark:hover:bg-red-600',
  success: 'bg-green-700 text-white hover:bg-green-800 dark:bg-green-700 dark:text-[#f5f5f5] dark:hover:bg-green-600',
  warning: 'border border-amber-300 bg-amber-100 text-amber-900 hover:bg-amber-200 dark:border-amber-600/60 dark:bg-amber-900/60 dark:text-[#f5f5f5] dark:hover:bg-amber-800/70',
  ghost: 'border border-line text-muted hover:border-ink/25 hover:bg-surface-2 hover:text-ink dark:text-[#f5f5f5]',
}

export function Button({ variant = 'secondary', className = '', type = 'button', children, ...props }) {
  return <button type={type} className={`inline-flex min-h-9.5 items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold tracking-[-0.005em] shadow-[0_1px_2px_#09090b0a] transition-all active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current disabled:pointer-events-none disabled:opacity-45 ${buttonStyles[variant]} ${className}`} {...props}>{children}</button>
}

export function PageHeader({ title, description, action }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-line/80 pb-4 sm:mb-6 sm:gap-4 sm:pb-5">
    <div className="min-w-0">
      <h1 className="text-[26px] font-extrabold leading-[1.15] tracking-[-0.035em] text-ink sm:text-[32px]">{title}</h1>
      {description && <p className="mt-1.5 max-w-2xl text-[13.5px] leading-relaxed text-muted sm:text-sm">{description}</p>}
    </div>
    {action && <div className="shrink-0">{action}</div>}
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

const success = ['Approved', 'Accepted', 'Active', 'Available', 'Online', 'Delivered', 'Paid', 'In stock', 'Completed']
const warning = ['Low stock', 'Preparing', 'Pending', 'Pending submission', 'Pending review', 'Confirmed', 'Assigned']
const attention = ['Out for delivery', 'Picked up', 'Refunded']
const danger = ['Rejected', 'Out of stock', 'Failed', 'Cancelled', 'Suspended']

export function Badge({ children, dot = true }) {
  const label = typeof children === 'string' ? children.trim().toLowerCase() : ''
  const matches = (statuses) => statuses.some((status) => status.toLowerCase() === label)
  const tone = matches(success) ? 'bg-[#eaf5ed] text-[#28603b] dark:bg-emerald-950/80 dark:text-[#f5f5f5] dark:ring-emerald-500/40'
    : matches(warning) ? 'bg-[#fff4dd] text-[#80561e] dark:bg-amber-950/80 dark:text-[#f5f5f5] dark:ring-amber-500/40'
      : matches(attention) ? 'bg-accent-soft text-[#c2410c] dark:text-[#f5f5f5] dark:ring-accent/50'
        : matches(danger) ? 'bg-[#fceceb] text-[#9d3029] dark:bg-red-950/80 dark:text-[#f5f5f5] dark:ring-red-500/40'
          : 'bg-surface-3 text-muted dark:text-[#f5f5f5]'
  const dotTone = matches(success) ? 'dark:bg-emerald-400'
    : matches(warning) ? 'dark:bg-amber-400'
      : matches(attention) ? 'dark:bg-accent'
        : matches(danger) ? 'dark:bg-red-400'
          : ''
  return <span className={`inline-flex min-w-max items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-[0.01em] ring-1 ring-inset ring-current/15 ${tone}`}>
    {dot && <span className={`size-1.5 rounded-full bg-current ${dotTone}`} />}{children}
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
  return <select aria-label={label} className="control w-full sm:w-auto" value={value} onChange={(event) => onChange(event.target.value)}>
    <option value="">{label}</option>
    {options.map((option) => typeof option === 'string'
      ? <option key={option}>{option}</option>
      : <option key={option.id} value={option.id}>{option.name}</option>)}
  </select>
}

export function Toolbar({ children }) {
  return <div className="flex flex-col gap-2.5 border-b border-line bg-surface-2 p-3 sm:flex-row sm:flex-wrap sm:items-center sm:p-4">{children}</div>
}

export function Table({ rows, columns, pageSize = 8, empty = 'No matching records.', resetKey }) {
  const [page, setPage] = useState(1)
  useEffect(() => { setPage(1) }, [resetKey])
  const pages = Math.max(1, Math.ceil(rows.length / pageSize))
  const current = Math.min(page, pages)
  const start = Number.isFinite(pageSize) ? (current - 1) * pageSize : 0
  const visibleRows = rows.slice(start, start + pageSize)

  if (!rows.length) return <div className="flex flex-col items-center gap-2.5 px-4 py-14 text-center text-sm text-muted">
    <span className="grid size-11 place-items-center rounded-full border border-line bg-surface-2 text-accent"><Inbox size={20} /></span>
    {empty}
  </div>

  return <>
    <div className="space-y-2.5 bg-surface-2 p-3 md:hidden">
      {visibleRows.map((row) => <div key={row.id} className="space-y-2.5 rounded-xl border border-line bg-surface p-3.5 shadow-[0_1px_2px_#09090b06] dark:shadow-none">
        {columns.map((column) => {
          const content = column.render ? column.render(row) : row[column.key]
          const isActions = column.key === 'actions' || column.key === 'action'
          return isActions ? <div key={column.key} className="flex flex-wrap items-center justify-end gap-2 border-t border-line/70 pt-2.5">
            {content}
          </div> : <div key={column.key} className="flex items-start justify-between gap-3 text-sm">
            <span className="shrink-0 pt-0.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-muted">{column.label}</span>
            <div className="min-w-0 flex-1 text-right font-medium [overflow-wrap:anywhere] tabular-nums">{content}</div>
          </div>
        })}
      </div>)}
    </div>
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full border-collapse whitespace-nowrap">
        <thead className="table-head"><tr>{columns.map((column) =>
          <th key={column.key} scope="col" className={`px-4 py-3 ${column.align === 'right' ? 'text-right' : ''}`}>{column.label}</th>
        )}</tr></thead>
        <tbody className="divide-y divide-line">{visibleRows.map((row) =>
          <tr key={row.id} className="transition-colors hover:bg-surface-2">
            {columns.map((column) => <td key={column.key} className={`table-cell ${column.align === 'right' ? 'text-right' : ''}`}>
              {column.render ? column.render(row) : row[column.key]}
            </td>)}
          </tr>
        )}</tbody>
      </table>
    </div>
    {Number.isFinite(pageSize) && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2 px-4 py-3 text-xs font-medium text-muted tabular-nums">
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
    className={`fixed inset-0 m-auto max-h-[90dvh] w-[calc(100%-1rem)] overflow-auto rounded-2xl border border-line bg-surface text-ink shadow-[0_20px_50px_-12px_#09090b28] backdrop:bg-black/45 backdrop:backdrop-blur-[2px] dark:shadow-[0_24px_60px_-12px_#00000090] sm:w-[calc(100%-2rem)] ${wide ? 'max-w-3xl' : 'max-w-lg'}`}>
    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-3.5 backdrop-blur-sm sm:px-5">
      <h2 className="min-w-0 break-words text-base font-bold tracking-[-0.02em] text-ink sm:text-lg">{title}</h2>
      <Button variant="ghost" aria-label="Close dialog" onClick={onClose} className="shrink-0 p-2"><X size={18} /></Button>
    </div>
    <div className="p-4 sm:p-5">{children}</div>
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
      }}>{action}</Button>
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
      <Button variant={submitVariant} type="submit" disabled={saving}>{saving ? "Saving…" : label}</Button>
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
  return <Field label={label} full={full}><select className="control" name={name} {...props}>
    {placeholder && <option value="">{placeholder}</option>}
    {options.map((option) => typeof option === 'string'
      ? <option key={option}>{option}</option>
      : <option key={option.id} value={option.id}>{option.name}</option>)}
  </select></Field>
}

export function Checkbox({ label, name, defaultChecked, value }) {
  return <label className="flex items-center gap-2 self-end py-2 text-sm font-medium">
    <input name={name} value={value} type="checkbox" defaultChecked={defaultChecked} className="size-4 accent-ink" />{label}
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
