import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle, ArrowRight, ArrowUpRight, Banknote, ClipboardCheck, Clock,
  CreditCard, Inbox, Package, PackageX, RefreshCw, ShoppingBag, Store, TrendingUp, Truck, Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Badge, Button, PageHeader } from '../../components/ui'
import { money, timestamp } from '../../services/format'
import { useRealtime, useRealtimeRefresh } from '../../services/RealtimeContext'
import { ist, read } from '../catalog/api'
import { fetchOrders } from '../orders/orders.service'
import { listApplications } from '../partners/partners.service'
import { listPayments } from '../payments/payments.service'

const formatLabel = (value) => value ? String(value).replaceAll('_', ' ') : '—'

function localDayKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

function buildDailySeries(orders) {
  const days = []
  const byDay = new Map()
  const now = new Date()
  for (let offset = 6; offset >= 0; offset -= 1) {
    const d = new Date(now)
    d.setDate(now.getDate() - offset)
    const key = localDayKey(d)
    const label = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    const entry = { key, label, orders: 0, revenue: 0 }
    days.push(entry)
    byDay.set(key, entry)
  }
  for (const order of orders) {
    if (!order.createdAt) continue
    const parsed = new Date(order.createdAt)
    if (Number.isNaN(parsed.getTime())) continue
    const entry = byDay.get(localDayKey(parsed))
    if (!entry) continue
    entry.orders += 1
    if (['COLLECTED', 'CAPTURED'].includes(order.paymentStatus)) {
      entry.revenue = +((entry.revenue + (order.totalPaise ?? 0) / 100)).toFixed(2)
    }
  }
  return days
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [orders, setOrders] = useState([])
  const [payments, setPayments] = useState([])
  const [pendingDeliveries, setPendingDeliveries] = useState({ count: 0, hasMore: false })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')
  const realtime = useRealtime()

  const load = useCallback(({ silent = false } = {}) => {
    let active = true
    if (!silent) {
      setLoading(true)
      setError('')
    } else {
      setRefreshing(true)
    }

    Promise.allSettled([
      read('stats'),
      fetchOrders(),
      listPayments({ page: 1 }),
      listApplications({ page: 1, status: 'SUBMITTED' }),
    ]).then(([statsRes, ordersRes, paymentsRes, deliveryRes]) => {
      if (!active) return
      if (statsRes.status === 'fulfilled') {
        setStats(statsRes.value)
        setError('')
      } else if (!silent) {
        setError(statsRes.reason?.message || 'Could not load dashboard totals.')
      }

      if (ordersRes.status === 'fulfilled' && Array.isArray(ordersRes.value)) {
        setOrders(ordersRes.value)
      }
      if (paymentsRes.status === 'fulfilled' && Array.isArray(paymentsRes.value?.data)) {
        setPayments(paymentsRes.value.data)
      }
      if (deliveryRes.status === 'fulfilled') {
        const rows = deliveryRes.value?.rows
        setPendingDeliveries({
          count: Array.isArray(rows) ? rows.length : 0,
          hasMore: Boolean(deliveryRes.value?.hasMore),
        })
      }
    }).finally(() => {
      if (!active) return
      setLoading(false)
      setRefreshing(false)
    })

    return () => { active = false }
  }, [])

  useEffect(() => load(), [load])
  useRealtimeRefresh(
    ['dashboard', 'orders', 'payments', 'sellers', 'products', 'inventory', 'stores', 'partners'],
    () => load({ silent: true }),
  )

  const orderSummary = useMemo(() => {
    const total = orders.length
    const active = orders.filter((o) => !['DELIVERED', 'CANCELLED', 'PAYMENT_EXPIRED'].includes(o.status)).length
    const delivered = orders.filter((o) => o.status === 'DELIVERED').length
    const cancelled = orders.filter((o) => ['CANCELLED', 'PAYMENT_EXPIRED'].includes(o.status)).length
    const collectedPaise = orders
      .filter((o) => ['COLLECTED', 'CAPTURED'].includes(o.paymentStatus))
      .reduce((sum, o) => sum + (o.totalPaise ?? 0), 0)
    const pendingPaise = orders
      .filter((o) => !['COLLECTED', 'CAPTURED', 'FAILED'].includes(o.paymentStatus) && !['CANCELLED', 'PAYMENT_EXPIRED'].includes(o.status))
      .reduce((sum, o) => sum + (o.totalPaise ?? 0), 0)
    const onlineCount = orders.filter((o) => o.paymentMethod === 'RAZORPAY').length
    const codCount = total - onlineCount
    return { total, active, delivered, cancelled, collectedPaise, pendingPaise, onlineCount, codCount }
  }, [orders])

  const dailySeries = useMemo(() => buildDailySeries(orders), [orders])
  const recentOrders = useMemo(() => orders.slice(0, 5), [orders])
  const recentPayments = useMemo(() => payments.slice(0, 5), [payments])

  const kpiCards = useMemo(() => {
    if (!stats) return []
    return [
      {
        label: 'Total sellers',
        value: stats.sellers ?? 0,
        path: '/sellers',
        icon: Users,
        border: 'border-t-sky-500 hover:border-sky-400',
        iconBox: 'bg-sky-50 text-sky-600 ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/35',
      },
      {
        label: 'Total stores',
        value: stats.stores ?? 0,
        path: '/stores',
        icon: Store,
        border: 'border-t-orange-500 hover:border-orange-400',
        iconBox: 'bg-orange-50 text-orange-600 ring-orange-200/80 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-500/35',
      },
      {
        label: 'Products',
        value: stats.products ?? 0,
        path: '/products',
        icon: Package,
        border: 'border-t-emerald-500 hover:border-emerald-400',
        iconBox: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/35',
      },
      {
        label: 'Total orders',
        value: orderSummary.total,
        path: '/orders',
        icon: ShoppingBag,
        border: 'border-t-indigo-500 hover:border-indigo-400',
        iconBox: 'bg-indigo-50 text-indigo-600 ring-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-500/35',
      },
      {
        label: 'Collected revenue',
        value: money(orderSummary.collectedPaise / 100),
        path: '/payments',
        icon: Banknote,
        border: 'border-t-emerald-500 hover:border-emerald-400',
        iconBox: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/35',
      },
      {
        label: 'Pending seller approvals',
        value: stats.pendingSellers ?? 0,
        path: '/seller-applications',
        icon: ClipboardCheck,
        border: 'border-t-amber-500 hover:border-amber-400',
        iconBox: 'bg-amber-50 text-amber-600 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/35',
      },
      {
        label: 'Pending products',
        value: stats.pendingProducts ?? 0,
        path: '/products',
        icon: Clock,
        border: 'border-t-violet-500 hover:border-violet-400',
        iconBox: 'bg-violet-50 text-violet-600 ring-violet-200/80 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-500/35',
      },
      {
        label: 'Low-stock products',
        value: stats.lowStock ?? 0,
        path: '/inventory',
        icon: AlertTriangle,
        border: 'border-t-amber-400 hover:border-amber-400',
        iconBox: 'bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/35',
      },
      {
        label: 'Out-of-stock products',
        value: stats.outOfStock ?? 0,
        path: '/inventory',
        icon: PackageX,
        border: 'border-t-rose-500 hover:border-rose-400',
        iconBox: 'bg-rose-50 text-rose-600 ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/35',
      },
      {
        label: 'Active orders',
        value: orderSummary.active,
        path: '/orders',
        icon: TrendingUp,
        border: 'border-t-sky-500 hover:border-sky-400',
        iconBox: 'bg-sky-50 text-sky-600 ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/35',
      },
      {
        label: 'Pending deliveries',
        value: pendingDeliveries.hasMore ? `${pendingDeliveries.count}+` : pendingDeliveries.count,
        path: '/delivery-applications',
        icon: Truck,
        border: 'border-t-orange-500 hover:border-orange-400',
        iconBox: 'bg-orange-50 text-orange-600 ring-orange-200/80 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-500/35',
      },
      {
        label: 'Delivered orders',
        value: orderSummary.delivered,
        path: '/orders',
        icon: ClipboardCheck,
        border: 'border-t-teal-500 hover:border-teal-400',
        iconBox: 'bg-teal-50 text-teal-600 ring-teal-200/80 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-500/35',
      },
    ]
  }, [stats, orderSummary, pendingDeliveries])

  const attentionQueue = useMemo(() => {
    if (!stats) return []
    return [
      { label: 'Pending seller applications', count: stats.pendingSellers ?? 0, path: '/seller-applications', tone: 'bg-amber-500' },
      { label: 'Delivery partner applications', count: pendingDeliveries.hasMore ? `${pendingDeliveries.count}+` : pendingDeliveries.count, path: '/delivery-applications', tone: 'bg-orange-500' },
      { label: 'Products awaiting review', count: stats.pendingProducts ?? 0, path: '/products', tone: 'bg-indigo-500' },
      { label: 'Low-stock inventory items', count: stats.lowStock ?? 0, path: '/inventory', tone: 'bg-amber-400' },
      { label: 'Out-of-stock items', count: stats.outOfStock ?? 0, path: '/inventory', tone: 'bg-rose-500' },
    ]
  }, [stats, pendingDeliveries])

  return <>
    <PageHeader
      title="Dashboard"
      description="Live seller, catalog, order and inventory totals."
      action={<Button disabled={loading || refreshing} onClick={() => { realtime?.refreshNow(); load({ silent: true }) }}>
        <RefreshCw size={15} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
        Refresh
      </Button>}
    />

    {error && !stats ? <section className="panel space-y-3 p-4 sm:p-5">
      <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>
      <Button onClick={() => load()}>Retry</Button>
    </section> : loading && !stats ? <div role="status" aria-busy="true" className="space-y-4">
      <p className="sr-only">Loading dashboard…</p>
      <div className="loading-bar rounded-full" aria-hidden="true" />
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
        {Array.from({ length: 8 }).map((_, idx) => <div key={idx} className="panel p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="skeleton h-3 w-28 rounded-md" />
            <div className="skeleton size-10 rounded-xl" />
          </div>
          <div className="skeleton mt-4 h-8 w-16 rounded-md" />
        </div>)}
      </div>
    </div> : <div className="space-y-5">
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map(({ label, value, path, icon: Icon, border, iconBox }) => <Link key={label} to={path}
          className={`panel group flex min-w-0 flex-col justify-between border-t-[3px] p-4 transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-6px_#09090b14] dark:hover:shadow-[0_12px_28px_-6px_#00000090] sm:p-5 ${border}`}>
          <div className="flex items-start justify-between gap-3">
            <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl ring-1 transition-transform group-hover:scale-105 ${iconBox}`} aria-hidden="true">
              <Icon size={18} />
            </span>
          </div>
          <div className="mt-3.5 flex items-end justify-between gap-2">
            <strong className="break-words text-2xl font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink sm:text-[30px]">{value}</strong>
            <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-muted/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
          </div>
        </Link>)}
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section className="panel min-w-0 overflow-hidden border-t-[3px] border-t-orange-500">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="text-[15px] font-bold tracking-tight text-ink">Orders &amp; revenue (last 7 days)</h2>
              <p className="text-xs text-muted">Live daily order count and collected revenue across all stores.</p>
            </div>
            <Link to="/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-ink transition-colors hover:text-accent">
              View orders <ArrowRight size={14} />
            </Link>
          </div>
          <div className="h-64 w-full px-2 py-4 sm:px-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailySeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashboardRevenueFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f97316" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#f97316" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-line)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: 'var(--color-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fill: 'var(--color-muted)', fontSize: 11 }} axisLine={false} tickLine={false} width={36} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--color-surface)',
                    borderColor: 'var(--color-line)',
                    borderRadius: '12px',
                    color: 'var(--color-ink)',
                    fontSize: '12px',
                  }}
                  formatter={(val, name) => [name === 'revenue' ? money(val) : `${val} orders`, name === 'revenue' ? 'Collected revenue' : 'Orders']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#f97316" strokeWidth={2.2} fill="url(#dashboardRevenueFill)" />
                <Area type="monotone" dataKey="orders" stroke="#0ea5e9" strokeWidth={2} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="panel min-w-0 overflow-hidden border-t-[3px] border-t-sky-500">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
            <div>
              <h2 className="text-[15px] font-bold tracking-tight text-ink">Operations &amp; attention queue</h2>
              <p className="text-xs text-muted">Items requiring review or inventory action.</p>
            </div>
            <Badge>{orderSummary.active} active orders</Badge>
          </div>
          <div className="divide-y divide-line">
            {attentionQueue.map((item) => <Link key={item.label} to={item.path}
              className="flex items-center justify-between gap-3 px-4 py-3 text-sm transition-colors hover:bg-accent-soft/35 dark:hover:bg-surface-2 sm:px-5">
              <span className="flex min-w-0 items-center gap-2.5 font-medium text-ink">
                <span className={`size-2 shrink-0 rounded-full ${item.tone}`} aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-2 font-bold tabular-nums text-ink">
                <span>{item.count}</span>
                <ArrowRight size={14} className="text-muted" aria-hidden="true" />
              </span>
            </Link>)}
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-line bg-surface-2 px-4 py-3.5 text-xs sm:px-5">
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">Pending payable</span>
              <strong className="mt-0.5 block text-sm font-extrabold tabular-nums text-ink">{money(orderSummary.pendingPaise / 100)}</strong>
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">Payment split</span>
              <strong className="mt-0.5 block text-sm font-extrabold tabular-nums text-ink">{orderSummary.onlineCount} Online · {orderSummary.codCount} COD</strong>
            </div>
          </div>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="panel min-w-0 overflow-hidden border-t-[3px] border-t-orange-500">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
            <h2 className="text-[15px] font-bold tracking-tight text-ink">Recent orders</h2>
            <Link to="/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-ink transition-colors hover:text-accent">
              View orders <ArrowRight size={14} />
            </Link>
          </div>
          {recentOrders.length === 0 ? <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-12 text-center text-sm text-muted">
            <span className="grid size-11 place-items-center rounded-full border border-orange-200 bg-orange-50 text-orange-600 dark:border-orange-500/35 dark:bg-orange-950/60 dark:text-orange-300">
              <Inbox size={20} aria-hidden="true" />
            </span>
            <p>No orders placed yet.</p>
          </div> : <ul className="divide-y divide-line">
            {recentOrders.map((order) => <li key={order.id}>
              <Link to={`/orders?order=${order.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent-soft/35 dark:hover:bg-surface-2 sm:px-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm font-bold text-ink">{order.orderNumber ? `Order #${order.orderNumber}` : 'Order'}</strong>
                    <Badge>{formatLabel(order.status)}</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {(order.stores || []).map((s) => s.storeName).filter(Boolean).join(', ') || 'Store order'}
                    {order.createdAt && Number.isFinite(Date.parse(order.createdAt)) ? ` · ${ist(order.createdAt)}` : ''}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <strong className="block text-sm font-bold text-ink">{money((order.totalPaise ?? 0) / 100)}</strong>
                  <span className="text-[11px] font-medium text-muted">{formatLabel(order.paymentStatus)}</span>
                </div>
              </Link>
            </li>)}
          </ul>}
        </section>

        <section className="panel min-w-0 overflow-hidden border-t-[3px] border-t-emerald-500">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3.5 sm:px-5">
            <h2 className="text-[15px] font-bold tracking-tight text-ink">Recent payments</h2>
            <Link to="/payments" className="inline-flex items-center gap-1 text-xs font-semibold text-ink transition-colors hover:text-accent">
              View payments <ArrowRight size={14} />
            </Link>
          </div>
          {recentPayments.length === 0 ? <div className="flex flex-col items-center justify-center gap-2.5 px-4 py-12 text-center text-sm text-muted">
            <span className="grid size-11 place-items-center rounded-full border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-emerald-500/35 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CreditCard size={20} aria-hidden="true" />
            </span>
            <p>No payment transactions yet.</p>
          </div> : <ul className="divide-y divide-line">
            {recentPayments.map((payment) => <li key={payment.id}>
              <Link to={`/orders?order=${payment.id}`}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent-soft/35 dark:hover:bg-surface-2 sm:px-5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <strong className="text-sm font-bold text-ink">Order #{payment.orderNumber}</strong>
                    <Badge>{payment.orderStatus === 'PAYMENT_EXPIRED' && payment.status !== 'CAPTURED' ? 'Expired' : formatLabel(payment.status)}</Badge>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {payment.method === 'RAZORPAY' ? 'Razorpay' : 'Cash on Delivery'}
                    {payment.createdAt ? ` · ${timestamp(payment.createdAt)}` : ''}
                  </p>
                </div>
                <strong className="text-sm font-bold tabular-nums text-ink">{money((payment.amountPaise ?? 0) / 100)}</strong>
              </Link>
            </li>)}
          </ul>}
        </section>
      </div>
    </div>}
  </>
}
