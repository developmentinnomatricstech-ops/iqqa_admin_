import { useCallback, useEffect, useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge, Button, Filter, ImageThumb, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { matches, money } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { ist } from '../catalog/api'
import OrderDetails from './OrderDetails'
import { fetchOrders } from './orders.service'

const formatLabel = (value) => value ? String(value).replaceAll('_', ' ') : '—'

export default function OrdersPage() {
  const [params] = useSearchParams()
  const selectedParam = params.get('order')
  const [rows, setRows] = useState([])
  const [failure, setFailure] = useState('')
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [paymentStatus, setPaymentStatus] = useState('')
  const [inspectingId, setInspectingId] = useState(null)

  const load = useCallback(({ silent = false } = {}) => {
    let active = true
    if (!silent) {
      setFailure('')
      setLoading(true)
    }
    fetchOrders()
      .then((data) => {
        if (!active) return
        setRows(Array.isArray(data) ? data : [])
        if (silent) setFailure('')
      })
      .catch((error) => { if (active && !silent) setFailure(error.message) })
      .finally(() => { if (active && !silent) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => load(), [load])
  useRealtimeRefresh(['orders', 'payments'], () => load({ silent: true }))

  const statusOptions = useMemo(
    () => [...new Set(rows.map((row) => row.status).filter(Boolean))].map((id) => ({ id, name: formatLabel(id) })),
    [rows],
  )
  const paymentStatusOptions = useMemo(
    () => [...new Set(rows.map((row) => row.paymentStatus).filter(Boolean))].map((id) => ({ id, name: formatLabel(id) })),
    [rows],
  )

  const scopedRows = useMemo(
    () => selectedParam ? rows.filter((order) => order.id === selectedParam) : rows,
    [rows, selectedParam],
  )

  const filtered = useMemo(() => scopedRows.filter((row) => {
    if (status && row.status !== status) return false
    if (paymentMethod && row.paymentMethod !== paymentMethod) return false
    if (paymentStatus && row.paymentStatus !== paymentStatus) return false
    const storeNames = (row.stores || []).map((s) => s.storeName).join(' ')
    const itemNames = (row.stores || []).flatMap((s) => (s.items || []).map((i) => i.name)).join(' ')
    return matches(query, row.orderNumber, row.id, row.status, row.paymentStatus, row.paymentMethod, storeNames, itemNames, row.customerName, row.customerPhone)
  }), [scopedRows, status, paymentMethod, paymentStatus, query])

  const stats = useMemo(() => {
    const total = rows.length
    const active = rows.filter((r) => !['DELIVERED', 'CANCELLED', 'PAYMENT_EXPIRED'].includes(r.status)).length
    const delivered = rows.filter((r) => r.status === 'DELIVERED').length
    const collectedPaise = rows
      .filter((r) => ['COLLECTED', 'CAPTURED'].includes(r.paymentStatus))
      .reduce((sum, r) => sum + (r.totalPaise ?? 0), 0)
    return { total, active, delivered, collectedPaise }
  }, [rows])

  const activeOrder = useMemo(
    () => rows.find((row) => row.id === inspectingId) || null,
    [rows, inspectingId],
  )

  const hasFilters = Boolean(query || status || paymentMethod || paymentStatus)

  return <>
    <PageHeader title="Orders" description="Track customer orders, store fulfillment and payment statuses."
      action={<Button disabled={loading} onClick={load}>
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
      </Button>} />

    <div className="mb-4 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
      {[
        ['Total orders', stats.total],
        ['Active orders', stats.active],
        ['Delivered', stats.delivered],
        ['Collected revenue', money(stats.collectedPaise / 100)],
      ].map(([label, value]) => <div key={label} className="panel min-w-0 border-t-2 border-t-accent/70 p-3.5 sm:p-4">
        <span className="mb-2 block h-1 w-8 rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] sm:mb-2.5" aria-hidden="true" />
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
        {loading && !rows.length
          ? <span className="skeleton mt-3 block h-7 w-16 rounded-md" aria-hidden="true" />
          : <strong className="mt-1.5 block break-words text-lg font-extrabold tracking-tight tabular-nums text-ink sm:mt-2 sm:text-2xl">{value}</strong>}
      </div>)}
    </div>

    {failure && <div className="panel mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
      <p role="alert" className="text-sm text-red-700 dark:text-red-400">{failure}</p>
      <Button size="sm" onClick={load}>Try again</Button>
    </div>}

    {selectedParam && <div className="mb-3 flex items-center gap-3">
      <Link className="subtle-link" to="/orders">View all orders</Link>
    </div>}

    <section className="panel overflow-hidden">
      {loading && rows.length > 0 && <div className="loading-bar" aria-hidden="true" />}
      <Toolbar>
        <SearchBox value={query} onChange={setQuery} placeholder="Search order #, store or item…" />
        <Filter label="All statuses" value={status} onChange={setStatus} options={statusOptions} />
        <Filter label="All methods" value={paymentMethod} onChange={setPaymentMethod}
          options={[{ id: 'RAZORPAY', name: 'Online payment' }, { id: 'COD', name: 'Cash on delivery' }]} />
        <Filter label="All payment statuses" value={paymentStatus} onChange={setPaymentStatus} options={paymentStatusOptions} />
        {hasFilters && <Button variant="ghost" className="w-full sm:w-auto" onClick={() => { setQuery(''); setStatus(''); setPaymentMethod(''); setPaymentStatus('') }}>
          Clear filters
        </Button>}
      </Toolbar>
      <Table rows={filtered} pageSize={12} loading={loading && !rows.length} loadingLabel="Loading orders…"
        resetKey={`${query}|${status}|${paymentMethod}|${paymentStatus}|${selectedParam || ''}`}
        empty="No orders found." columns={[
          { key: 'id', label: 'Order', render: (row) => <div>
            <button type="button" onClick={() => setInspectingId(row.id)}
              className="text-left font-semibold text-ink underline decoration-line underline-offset-4 transition-colors hover:text-[#ea580c] hover:decoration-accent dark:hover:text-accent">
              {row.orderNumber ? `Order #${row.orderNumber}` : 'Order'}
            </button>
            {row.createdAt && Number.isFinite(Date.parse(row.createdAt)) && <div className="mt-0.5 text-xs text-muted">{ist(row.createdAt)}</div>}
          </div> },
          { key: 'status', label: 'Status', render: (row) => <Badge>{formatLabel(row.status)}</Badge> },
          { key: 'stores', label: 'Store orders', render: (row) => {
            const stores = row.stores || []
            return <details className="text-left">
              <summary className="cursor-pointer font-medium md:text-left">
                {stores.length} {stores.length === 1 ? 'store' : 'stores'}
              </summary>
              {stores.map((store) => <div key={store.id} className="mt-1.5 border-t border-line/70 pt-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <strong className="text-xs font-semibold text-ink">{store.storeName}</strong>
                  <span className="text-xs text-muted">· {formatLabel(store.status)}</span>
                </div>
                {(store.items || []).map((item) => <div key={item.variantId} className="my-1 flex min-w-0 items-center gap-2 text-xs">
                  <ImageThumb src={item.image} alt={item.name} className="size-7 rounded-md" />
                  <span className="min-w-0 break-words">{item.name} × {item.quantity}</span>
                </div>)}
              </div>)}
            </details>
          } },
          { key: 'totalPaise', label: 'Total', render: (row) => <div>
            <span className="font-semibold text-ink">{money(row.totalPaise / 100)}</span>
            <div className="text-xs font-medium text-muted">{['COLLECTED', 'CAPTURED'].includes(row.paymentStatus) ? 'Total Paid' : 'Total Payable'}</div>
          </div> },
          { key: 'paymentStatus', label: 'Payment', render: (row) => <div className="flex flex-wrap items-center gap-1.5">
            <span>{row.paymentMethod === 'RAZORPAY' ? 'Online payment' : 'Cash on delivery'}</span>
            <Badge>{formatLabel(row.paymentStatus)}</Badge>
          </div> },
          { key: 'actions', label: 'Actions', align: 'right', render: (row) => <Button size="sm" onClick={() => setInspectingId(row.id)}>View details</Button> },
        ]} />
    </section>

    {activeOrder && <OrderDetails order={activeOrder} onClose={() => setInspectingId(null)} onRefresh={load} refreshing={loading} />}
  </>
}
