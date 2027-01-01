import { useCallback, useEffect, useMemo, useState } from 'react'
import { MapPin, RefreshCw, ShoppingBag, Users, Banknote } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge, Button, Checkbox, Details, Dialog, Filter, Form, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { matches, money } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { ist } from '../catalog/api'
import { listCustomers, updateCustomerStatus } from './customers.service'

const formatLabel = (value) => value ? String(value).replaceAll('_', ' ') : '—'

export default function CustomersPage() {
  const [customers, setCustomers] = useState([])
  const [source, setSource] = useState('orders')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [editingStatus, setEditingStatus] = useState(null)

  const load = useCallback(({ silent = false } = {}) => {
    let active = true
    if (!silent) {
      setLoading(true)
      setError('')
    }
    listCustomers().then((result) => {
      if (!active) return
      setCustomers(result.items)
      setSource(result.source)
      if (silent) setError('')
    }).catch((failure) => {
      if (active && !silent) setError(failure.message)
    }).finally(() => {
      if (active && !silent) setLoading(false)
    })
    return () => { active = false }
  }, [])

  useEffect(() => load(), [load])
  useRealtimeRefresh(['customers', 'orders'], () => load({ silent: true }))

  const filtered = useMemo(() => customers.filter((customer) => {
    const accountLabel = customer.isActive === false ? 'Suspended' : 'Active'
    if (statusFilter && accountLabel !== statusFilter) return false
    const addressText = customer.addresses.map((a) => a.text).join(' ')
    return matches(query, customer.id, customer.name, customer.email, customer.phone, addressText)
  }), [customers, statusFilter, query])

  const stats = useMemo(() => {
    const totalCustomers = customers.length
    const totalOrders = customers.reduce((sum, c) => sum + (c.ordersCount ?? 0), 0)
    const totalValuePaise = customers.reduce((sum, c) => sum + (c.totalSpentPaise ?? 0), 0)
    return { totalCustomers, totalOrders, totalValuePaise }
  }, [customers])

  const selected = useMemo(
    () => customers.find((c) => c.id === selectedId) || null,
    [customers, selectedId],
  )

  return <>
    <PageHeader
      title="Customers"
      description="View customer profiles, delivery addresses and order history."
      action={<Button disabled={loading} onClick={() => load()}>
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" />
        Refresh
      </Button>}
    />

    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      {[
        { label: 'Total customers', value: stats.totalCustomers, icon: Users, border: 'border-t-sky-500', iconBox: 'bg-sky-50 text-sky-600 ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/35' },
        { label: 'Customer orders', value: stats.totalOrders, icon: ShoppingBag, border: 'border-t-orange-500', iconBox: 'bg-orange-50 text-orange-600 ring-orange-200/80 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-500/35' },
        { label: 'Total order value', value: money(stats.totalValuePaise / 100), icon: Banknote, border: 'border-t-emerald-500', iconBox: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/35' },
      ].map(({ label, value, icon: Icon, border, iconBox }) => <div key={label} className={`panel min-w-0 border-t-[3px] p-4 ${border}`}>
        <div className="flex items-start justify-between gap-3">
          <p className="pt-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
          <span className={`grid size-9 shrink-0 place-items-center rounded-xl ring-1 ${iconBox}`} aria-hidden="true">
            <Icon size={17} />
          </span>
        </div>
        {loading && !customers.length
          ? <span className="skeleton mt-3 block h-7 w-16 rounded-md" aria-hidden="true" />
          : <strong className="mt-2 block break-words text-xl font-extrabold tracking-tight tabular-nums text-ink sm:text-2xl">{value}</strong>}
      </div>)}
    </div>

    {source === 'orders' && !loading && !error && <div role="status" className="panel mb-4 border-accent/30 bg-accent-soft/40 px-4 py-3 text-xs font-medium text-ink dark:bg-surface-2">
      Customer records are compiled from live order data because no dedicated customer directory API (<code>/api/v1/admin/customers</code>) is deployed on the backend yet.
    </div>}

    {error && <div className="panel mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
      <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>
      <Button size="sm" onClick={load}>Retry</Button>
    </div>}

    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox value={query} onChange={setQuery} placeholder="Search customer name, phone, email or address…" />
        <Filter label="All account statuses" value={statusFilter} onChange={setStatusFilter} options={['Active', 'Suspended']} />
      </Toolbar>
      <Table
        rows={filtered}
        pageSize={12}
        loading={loading && !customers.length}
        loadingLabel="Loading customers…"
        resetKey={`${query}|${statusFilter}`}
        empty="No customer records found."
        columns={[
          {
            key: 'name',
            label: 'Customer',
            render: (row) => <div className="min-w-0">
              <strong className="block break-words font-semibold text-ink">{row.name}</strong>
              <span className="block text-xs text-muted tabular-nums">
                {row.lastOrderAt && Number.isFinite(Date.parse(row.lastOrderAt)) ? `Last order: ${ist(row.lastOrderAt)}` : row.id}
              </span>
            </div>,
          },
          {
            key: 'contact',
            label: 'Contact',
            render: (row) => <div className="space-y-0.5 text-xs">
              <span className="block font-medium text-ink tabular-nums">{row.phone || '—'}</span>
              {row.email && <span className="block text-muted">{row.email}</span>}
            </div>,
          },
          {
            key: 'address',
            label: 'Location',
            render: (row) => {
              const first = row.addresses[0]
              if (!first) return '—'
              return <span className="inline-flex items-center justify-end gap-1.5 text-xs text-ink md:justify-start">
                <MapPin size={13} className="shrink-0 text-accent" aria-hidden="true" />
                <span className="line-clamp-2 max-w-xs break-words text-left">
                  {first.city || first.pinCode ? [first.city, first.pinCode].filter(Boolean).join(' · ') : first.text}
                </span>
              </span>
            },
          },
          { key: 'ordersCount', label: 'Orders', render: (row) => <span className="font-semibold tabular-nums text-ink">{row.ordersCount}</span> },
          { key: 'totalSpentPaise', label: 'Total spent', render: (row) => <span className="font-semibold tabular-nums text-ink">{money((row.totalSpentPaise ?? 0) / 100)}</span> },
          { key: 'isActive', label: 'Account', render: (row) => <Badge>{row.isActive === false ? 'Suspended' : 'Active'}</Badge> },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (row) => <div className="flex flex-wrap justify-end gap-1.5 md:flex-nowrap">
              <Button size="sm" onClick={() => setSelectedId(row.id)}>View</Button>
              {source === 'remote' && <Button size="sm" variant="ghost" onClick={() => setEditingStatus(row)}>Status</Button>}
            </div>,
          },
        ]}
      />
    </section>

    {selected && <Dialog title={selected.name} onClose={() => setSelectedId(null)} wide>
      <div className="space-y-5">
        <Details entries={[
          ['Customer ID', selected.id],
          ['Name', selected.name],
          ['Phone', selected.phone || '—'],
          ['Email', selected.email || '—'],
          ['Status', <Badge>{selected.isActive === false ? 'Suspended' : 'Active'}</Badge>],
          ['Total orders', String(selected.ordersCount ?? 0)],
          ['Total spent', money((selected.totalSpentPaise ?? 0) / 100)],
          ['Last activity', selected.lastOrderAt && Number.isFinite(Date.parse(selected.lastOrderAt)) ? ist(selected.lastOrderAt) : '—'],
        ]} />

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-ink">Delivery addresses ({selected.addresses.length})</h3>
          {selected.addresses.length === 0 ? <p className="rounded-xl border border-line bg-surface-2 px-3.5 py-3 text-xs text-muted">No delivery address recorded.</p> :
            <ul className="space-y-2">
              {selected.addresses.map((addr, index) => <li key={`${addr.text}-${index}`} className="flex items-start gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm text-ink">
                <MapPin size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                <span className="break-words">{addr.text}</span>
              </li>)}
            </ul>}
        </section>

        <section className="space-y-2">
          <h3 className="text-sm font-bold text-ink">Order history ({selected.orders.length})</h3>
          <div className="overflow-hidden rounded-xl border border-line">
            <Table
              rows={selected.orders}
              pageSize={5}
              empty="No orders recorded for this customer."
              columns={[
                {
                  key: 'orderNumber',
                  label: 'Order',
                  render: (order) => <Link className="subtle-link" to={`/orders?order=${order.id}`} onClick={() => setSelectedId(null)}>
                    {order.orderNumber ? `#${order.orderNumber}` : order.id}
                  </Link>,
                },
                {
                  key: 'createdAt',
                  label: 'Date',
                  render: (order) => order.createdAt && Number.isFinite(Date.parse(order.createdAt)) ? ist(order.createdAt) : '—',
                },
                { key: 'totalPaise', label: 'Total', render: (order) => money((order.totalPaise ?? 0) / 100) },
                { key: 'status', label: 'Status', render: (order) => <Badge>{formatLabel(order.status)}</Badge> },
              ]}
            />
          </div>
        </section>
      </div>
    </Dialog>}

    {editingStatus && <Dialog title={`Account status · ${editingStatus.name}`} onClose={() => setEditingStatus(null)}>
      <Form
        onClose={() => setEditingStatus(null)}
        success="Customer status updated"
        onSave={async (values) => {
          await updateCustomerStatus(editingStatus.id, values.has('isActive'))
          setEditingStatus(null)
          load()
        }}
      >
        <Checkbox label="Active account" name="isActive" defaultChecked={editingStatus.isActive !== false} />
      </Form>
    </Dialog>}
  </>
}
