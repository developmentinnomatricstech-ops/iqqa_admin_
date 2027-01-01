import { useCallback, useEffect, useMemo, useState } from 'react'
import { Calculator, Copy, Eye, EyeOff, Pencil, Plus, Sparkles, Tag, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import Tabs from '../../components/Tabs'
import { Badge, Button, Checkbox, ConfirmDialog, Dialog, Field, Filter, Form, PageHeader, SearchBox, SelectField, Table, Toolbar } from '../../components/ui'
import { date, matches, money } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { calculateCouponDiscount, couponStatus, defaultCouponDates, deleteCoupon, listCoupons, saveCoupon } from './offers.service'

const SAMPLE_PRICES = [299, 499, 999, 1999]

function generateCouponCode() {
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `IQQA${suffix}`
}

function formatPriceRule(coupon) {
  const min = Number(coupon.minimumOrder) || 0
  const max = coupon.maximumOrder != null && coupon.maximumOrder !== '' ? Number(coupon.maximumOrder) : null
  if (min > 0 && max != null) return `${money(min)} – ${money(max)}`
  if (min > 0) return `Min ${money(min)}`
  if (max != null) return `Up to ${money(max)}`
  return 'Any order price'
}

function formatDiscountSummary(coupon) {
  if (coupon.discountType === 'Percentage') {
    const cap = coupon.maxDiscount ? ` (up to ${money(coupon.maxDiscount)})` : ''
    return `${coupon.amount}% off${cap}`
  }
  return `${money(coupon.amount)} off`
}

function CouponForm({ coupon, mode, onSaved, onClose }) {
  const defaults = useMemo(() => defaultCouponDates(), [])
  const [code, setCode] = useState(coupon.code || '')
  const [discountType, setDiscountType] = useState(coupon.discountType || 'Fixed')
  const [amount, setAmount] = useState(coupon.amount ?? '')
  const [maxDiscount, setMaxDiscount] = useState(coupon.maxDiscount ?? '')
  const [minimumOrder, setMinimumOrder] = useState(coupon.minimumOrder ?? 0)
  const [maximumOrder, setMaximumOrder] = useState(coupon.maximumOrder ?? '')
  const [sampleCart, setSampleCart] = useState(() => String(Math.max(Number(coupon.minimumOrder) || 0, 999)))

  const preview = useMemo(() => calculateCouponDiscount({
    discountType,
    amount,
    maxDiscount,
    minimumOrder,
    maximumOrder,
    isActive: true,
  }, sampleCart, { ignoreSchedule: true }), [discountType, amount, maxDiscount, minimumOrder, maximumOrder, sampleCart])

  return <Form
    onClose={onClose}
    label={coupon.id ? 'Save coupon' : 'Create coupon'}
    success={coupon.id ? 'Coupon updated' : 'Coupon created'}
    onSave={async (values) => {
      await saveCoupon({
        ...coupon,
        name: values.get('name').trim(),
        code: code.trim().toUpperCase(),
        description: values.get('description')?.trim() || '',
        discountType,
        amount: Number(amount),
        maxDiscount: discountType === 'Percentage' && maxDiscount !== '' ? Number(maxDiscount) : null,
        minimumOrder: Number(minimumOrder || 0),
        maximumOrder: maximumOrder !== '' ? Number(maximumOrder) : null,
        usageLimit: values.get('usageLimit') ? Number(values.get('usageLimit')) : null,
        startsOn: values.get('startsOn'),
        endsOn: values.get('endsOn'),
        isActive: values.has('isActive'),
      }, mode)
      await onSaved()
      onClose()
    }}
  >
    <Field label="Coupon title" name="name" required maxLength={80} placeholder="e.g. Cart Saver ₹100 Off" defaultValue={coupon.name} />
    <div className="min-w-0">
      <span className="field-label">Coupon code</span>
      <div className="flex gap-2">
        <input
          className="control min-w-0 flex-1 font-mono uppercase tracking-wider"
          required
          maxLength={24}
          placeholder="SAVE100"
          value={code}
          onChange={(event) => setCode(event.target.value.toUpperCase())}
        />
        <Button size="sm" variant="secondary" className="shrink-0" onClick={() => setCode(generateCouponCode())}>
          <Sparkles size={14} /> Generate
        </Button>
      </div>
    </div>

    <SelectField
      label="Discount type"
      options={[
        { id: 'Fixed', name: 'Flat price off (₹)' },
        { id: 'Percentage', name: 'Percentage off (%)' },
      ]}
      value={discountType}
      onChange={(event) => setDiscountType(event.target.value)}
    />
    <Field
      label={discountType === 'Percentage' ? 'Discount percentage (%)' : 'Discount amount (₹)'}
      type="number"
      step="0.01"
      min="0.01"
      max={discountType === 'Percentage' ? '100' : undefined}
      required
      placeholder={discountType === 'Percentage' ? '15' : '100'}
      value={amount}
      onChange={(event) => setAmount(event.target.value)}
    />

    <Field
      label="Minimum cart price (₹)"
      type="number"
      step="0.01"
      min="0"
      required
      value={minimumOrder}
      onChange={(event) => setMinimumOrder(event.target.value)}
    />
    <Field
      label="Maximum cart price (₹, optional)"
      type="number"
      step="0.01"
      min="0"
      placeholder="No upper limit"
      value={maximumOrder}
      onChange={(event) => setMaximumOrder(event.target.value)}
    />

    {discountType === 'Percentage' && <Field
      label="Max discount cap (₹, optional)"
      type="number"
      step="0.01"
      min="0.01"
      placeholder="Unlimited"
      value={maxDiscount}
      onChange={(event) => setMaxDiscount(event.target.value)}
    />}

    <Field
      label="Total usage limit (optional)"
      name="usageLimit"
      type="number"
      min="1"
      step="1"
      placeholder="Unlimited"
      defaultValue={coupon.usageLimit ?? ''}
    />
    {discountType === 'Fixed' && <Checkbox label="Enable coupon immediately" name="isActive" defaultChecked={coupon.isActive ?? true} />}

    <Field label="Valid from" name="startsOn" type="date" required defaultValue={coupon.startsOn || defaults.startsOn} />
    <Field label="Valid through" name="endsOn" type="date" required defaultValue={coupon.endsOn || defaults.endsOn} />

    <Field full label="Description (optional)" name="description" maxLength={160} placeholder="Displayed to admins for reference" defaultValue={coupon.description || ''} />
    {discountType === 'Percentage' && <Checkbox label="Enable coupon immediately" name="isActive" defaultChecked={coupon.isActive ?? true} />}

    <div className="sm:col-span-2 rounded-xl border border-line bg-surface-2 p-3.5 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator size={15} className="text-accent" aria-hidden="true" />
          <span className="text-xs font-bold uppercase tracking-[0.07em] text-ink">Price-based discount preview</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {SAMPLE_PRICES.map((price) => <button key={price} type="button" onClick={() => setSampleCart(String(price))}
            className={`rounded-lg border px-2 py-1 text-[11px] font-semibold transition-colors ${Number(sampleCart) === price ? 'border-accent bg-accent-soft text-[#c2410c] dark:text-[#f5f5f5]' : 'border-line bg-surface text-muted hover:text-ink dark:text-[#f5f5f5]/80'}`}>
            {money(price)}
          </button>)}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-[160px_1fr] sm:items-center">
        <label className="min-w-0">
          <span className="mb-1 block text-[11px] font-semibold text-muted">Sample cart price (₹)</span>
          <input className="control h-9 text-xs" type="number" min="0" step="1" value={sampleCart} onChange={(event) => setSampleCart(event.target.value)} />
        </label>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs">
          <div>
            <span className="block text-[11px] text-muted">Result</span>
            {preview.eligible
              ? <strong className="text-emerald-700 dark:text-emerald-400">Eligible · Save {money(preview.discountAmount)}</strong>
              : <span className="font-medium text-amber-700 dark:text-amber-400">{preview.reason}</span>}
          </div>
          <div className="text-right tabular-nums">
            <span className="block text-[11px] text-muted">Customer pays</span>
            <strong className="text-sm font-extrabold text-ink">{money(preview.finalAmount)}</strong>
          </div>
        </div>
      </div>
    </div>

  </Form>
}

export default function OffersPage() {
  const [tab, setTab] = useState('coupons')
  const [coupons, setCoupons] = useState([])
  const [mode, setMode] = useState('local')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [simulatorCart, setSimulatorCart] = useState('999')

  const load = useCallback(({ silent = false } = {}) => {
    let active = true
    if (!silent) {
      setLoading(true)
      setError('')
    }
    listCoupons().then((result) => {
      if (!active) return
      setCoupons(result.items)
      setMode(result.mode)
      if (silent) setError('')
    }).catch((failure) => {
      if (active && !silent) setError(failure.message)
    }).finally(() => {
      if (active && !silent) setLoading(false)
    })
    return () => { active = false }
  }, [])

  useEffect(() => load(), [load])
  useRealtimeRefresh(['coupons'], () => load({ silent: true }))

  useEffect(() => {
    const syncStorage = () => load({ silent: true })
    window.addEventListener('storage', syncStorage)
    return () => window.removeEventListener('storage', syncStorage)
  }, [load])

  const filtered = useMemo(() => coupons.filter((row) => {
    const status = couponStatus(row)
    if (statusFilter && status !== statusFilter) return false
    if (typeFilter && row.discountType !== typeFilter) return false
    return matches(query, row.name, row.code, row.description)
  }), [coupons, statusFilter, typeFilter, query])

  const simulatedRows = useMemo(() => coupons.map((coupon) => ({
    coupon,
    result: calculateCouponDiscount(coupon, simulatorCart),
  })), [coupons, simulatorCart])

  async function toggleActive(row) {
    try {
      await saveCoupon({ ...row, isActive: !row.isActive }, mode)
      toast.success(row.isActive ? 'Coupon disabled' : 'Coupon enabled')
      load()
    } catch (failure) {
      toast.error(failure.message)
    }
  }

  function copyCode(code) {
    navigator.clipboard?.writeText(code)
      .then(() => toast.success(`Copied ${code}`))
      .catch(() => toast.error('Could not copy code.'))
  }

  return <>
    <PageHeader
      title="Coupons"
      description="Create and manage price-based discount coupons and cart eligibility rules."
      action={<Button variant="primary" onClick={() => setEditing({})}><Plus size={16} /> Add coupon</Button>}
    />

    <Tabs items={[['coupons', 'Coupons'], ['simulator', 'Price calculator']]} value={tab} onChange={setTab} label="Coupon views" />

    {mode === 'local' && !loading && <div role="status" className="panel mb-4 border-accent/30 bg-accent-soft/40 px-4 py-3 text-xs font-medium text-ink dark:bg-surface-2">
      Coupons are saved locally in this browser because the backend coupon API (<code>/api/v1/admin/coupons</code>) is not deployed yet.
    </div>}

    {error && <div className="panel mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
      <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>
      <Button size="sm" onClick={load}>Retry</Button>
    </div>}

    {tab === 'coupons' ? <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox value={query} onChange={setQuery} placeholder="Search coupon name or code…" />
        <Filter
          label="All statuses"
          value={statusFilter}
          onChange={setStatusFilter}
          options={['Active', 'Scheduled', 'Expired', 'Inactive']}
        />
        <Filter
          label="All discount types"
          value={typeFilter}
          onChange={setTypeFilter}
          options={[{ id: 'Fixed', name: 'Flat price off (₹)' }, { id: 'Percentage', name: 'Percentage off (%)' }]}
        />
      </Toolbar>
      <Table
        rows={filtered}
        pageSize={10}
        loading={loading}
        loadingLabel="Loading coupons…"
        resetKey={`${query}|${statusFilter}|${typeFilter}`}
        empty="No coupons created yet. Click Add coupon to create a price-based coupon."
        columns={[
          {
            key: 'code',
            label: 'Coupon',
            render: (row) => <div className="space-y-1">
              <div className="flex flex-wrap items-center justify-end gap-2 md:justify-start">
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-2 px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-ink">
                  <Tag size={12} className="text-accent" aria-hidden="true" />
                  {row.code}
                </span>
                <button type="button" onClick={() => copyCode(row.code)} aria-label={`Copy ${row.code}`} title="Copy code"
                  className="rounded-md p-1 text-muted transition-colors hover:bg-surface-3 hover:text-ink">
                  <Copy size={12} />
                </button>
              </div>
              <strong className="block break-words text-sm font-semibold text-ink">{row.name}</strong>
              {row.description && <p className="text-xs text-muted">{row.description}</p>}
            </div>,
          },
          {
            key: 'amount',
            label: 'Discount',
            render: (row) => <span className="font-semibold text-ink">{formatDiscountSummary(row)}</span>,
          },
          {
            key: 'minimumOrder',
            label: 'Order price rule',
            render: (row) => <span className="font-medium text-ink">{formatPriceRule(row)}</span>,
          },
          {
            key: 'endsOn',
            label: 'Validity',
            render: (row) => <div className="space-y-0.5 text-xs text-muted">
              <span className="block text-ink">{date(`${row.startsOn}T00:00:00`)} – {date(`${row.endsOn}T00:00:00`)}</span>
              {row.usageLimit && <span className="block">Limit: {row.usedCount || 0} / {row.usageLimit}</span>}
            </div>,
          },
          {
            key: 'status',
            label: 'Status',
            render: (row) => <Badge>{couponStatus(row)}</Badge>,
          },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (row) => <div className="flex flex-wrap justify-end gap-1.5 md:flex-nowrap">
              <Button size="sm" variant="ghost" className="px-2" aria-label={`Edit ${row.code}`} title="Edit" onClick={() => setEditing(row)}>
                <Pencil size={14} />
              </Button>
              <Button size="sm" variant="ghost" onClick={() => toggleActive(row)}>
                {row.isActive ? <><EyeOff size={14} /> Disable</> : <><Eye size={14} /> Enable</>}
              </Button>
              <Button size="sm" variant="danger" onClick={() => setDeleting(row)}>
                <Trash2 size={14} /> Delete
              </Button>
            </div>,
          },
        ]}
      />
    </section> : <section className="panel p-4 sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-4">
        <div>
          <h2 className="text-base font-bold tracking-tight text-ink">Price-based coupon calculator</h2>
          <p className="mt-0.5 text-xs text-muted">Enter a cart subtotal to verify which coupons qualify and how much discount applies.</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_PRICES.map((price) => <Button key={price} size="sm" variant={Number(simulatorCart) === price ? 'primary' : 'secondary'}
              onClick={() => setSimulatorCart(String(price))}>
              {money(price)}
            </Button>)}
          </div>
          <label className="w-full sm:w-40">
            <span className="mb-1 block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">Cart price (₹)</span>
            <input className="control h-9" type="number" min="0" step="1" value={simulatorCart} onChange={(event) => setSimulatorCart(event.target.value)} />
          </label>
        </div>
      </div>

      {simulatedRows.length === 0 ? <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-line bg-surface-2 px-4 py-12 text-center text-sm text-muted">
        <Calculator size={24} className="text-accent" aria-hidden="true" />
        <p>Add a coupon first to test price-based discounts.</p>
      </div> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {simulatedRows.map(({ coupon, result }) => <article key={coupon.id} className="flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface-2 p-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-lg border border-line bg-surface px-2 py-0.5 font-mono text-xs font-bold tracking-wider text-ink">{coupon.code}</span>
              <Badge>{result.eligible ? 'Eligible' : couponStatus(coupon) === 'Active' ? 'Not eligible' : couponStatus(coupon)}</Badge>
            </div>
            <div>
              <strong className="block text-sm font-bold text-ink">{coupon.name}</strong>
              <p className="text-xs text-muted">{formatDiscountSummary(coupon)} · {formatPriceRule(coupon)}</p>
            </div>
          </div>
          <div className="rounded-xl border border-line bg-surface p-3 text-xs tabular-nums">
            {result.eligible ? <div className="space-y-1">
              <div className="flex justify-between text-muted"><span>Order price</span><span>{money(result.orderAmount)}</span></div>
              <div className="flex justify-between font-semibold text-emerald-700 dark:text-emerald-400"><span>Discount</span><span>−{money(result.discountAmount)}</span></div>
              <div className="flex justify-between border-t border-line pt-1.5 text-sm font-extrabold text-ink"><span>Payable</span><span>{money(result.finalAmount)}</span></div>
            </div> : <p className="font-medium text-amber-700 dark:text-amber-400">{result.reason}</p>}
          </div>
        </article>)}
      </div>}
    </section>}

    {editing && <Dialog wide title={editing.id ? `Edit coupon · ${editing.code}` : 'Add price-based coupon'} onClose={() => setEditing(null)}>
      <CouponForm coupon={editing} mode={mode} onSaved={load} onClose={() => setEditing(null)} />
    </Dialog>}

    {deleting && <ConfirmDialog
      title="Delete coupon?"
      message={`Remove coupon "${deleting.code}" (${deleting.name})?`}
      onClose={() => setDeleting(null)}
      onConfirm={async () => {
        await deleteCoupon(deleting.id, mode)
        toast.success('Coupon deleted')
        load()
      }}
    />}
  </>
}
