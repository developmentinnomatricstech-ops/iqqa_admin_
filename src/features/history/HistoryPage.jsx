import { useCallback, useEffect, useMemo, useState } from 'react'
import { Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { Badge, Button, ConfirmDialog, Details, Dialog, Filter, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { matches } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { ist } from '../catalog/api'
import { fetchAllHistory } from './history.service'
import { clearLocalHistory } from './historyStore'

function formatIst(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return '—'
  return ist(value)
}

export default function HistoryPage() {
  const [state, setState] = useState({ items: [], localCount: 0, remoteCount: 0, warnings: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [source, setSource] = useState('')
  const [selected, setSelected] = useState(null)
  const [clearing, setClearing] = useState(false)

  const load = useCallback(({ silent = false } = {}) => {
    let active = true
    if (!silent) {
      setLoading(true)
      setError('')
    }
    fetchAllHistory()
      .then((result) => {
        if (!active) return
        setState(result)
        if (silent) setError('')
      })
      .catch((failure) => { if (active && !silent) setError(failure.message) })
      .finally(() => { if (active && !silent) setLoading(false) })
    return () => { active = false }
  }, [])

  useEffect(() => load(), [load])
  useRealtimeRefresh(['history', 'orders', 'payments', 'sellers', 'products', 'partners'], () => load({ silent: true }))

  useEffect(() => {
    const sync = () => load({ silent: true })
    window.addEventListener('iqqa-history-changed', sync)
    window.addEventListener('storage', sync)
    return () => {
      window.removeEventListener('iqqa-history-changed', sync)
      window.removeEventListener('storage', sync)
    }
  }, [load])

  const categories = useMemo(
    () => [...new Set(state.items.map((item) => item.category).filter(Boolean))].sort(),
    [state.items],
  )

  const filtered = useMemo(() => state.items.filter((item) => {
    if (category && item.category !== category) return false
    if (source && item.source !== source) return false
    return matches(query, item.title, item.detail, item.category, item.actor, item.reference, item.status, item.source)
  }), [state.items, category, source, query])

  const orderPaymentCount = useMemo(
    () => state.items.filter((item) => item.category === 'Orders' || item.category === 'Payments').length,
    [state.items],
  )

  return <>
    <PageHeader title="History" description="Unified log of admin actions, orders, payments, sellers, partners and catalog updates."
      action={<div className="flex flex-wrap gap-2">
        <Button onClick={load} disabled={loading}>Refresh</Button>
        <Button variant="danger" disabled={!state.localCount} onClick={() => setClearing(true)}>
          <Trash2 size={15} /> Clear local log
        </Button>
      </div>} />

    <div className="mb-4 grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
      {[
        ['Total history', state.items.length],
        ['Admin actions', state.localCount],
        ['Orders & payments', orderPaymentCount],
        ['Backend records', state.remoteCount],
      ].map(([label, count]) => <div key={label} className="panel min-w-0 border-t-2 border-t-accent/70 p-3.5 sm:p-4">
        <span className="mb-2 block h-1 w-8 rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] sm:mb-2.5" aria-hidden="true" />
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
        {loading && !state.items.length
          ? <span className="skeleton mt-3 block h-7 w-14 rounded-md" aria-hidden="true" />
          : <strong className="mt-1.5 block break-words text-xl font-extrabold tracking-tight tabular-nums text-ink sm:mt-2 sm:text-2xl">{count}</strong>}
      </div>)}
    </div>

    {error && <div className="panel mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
      <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>
      <Button onClick={load}>Retry</Button>
    </div>}

    {state.warnings.length > 0 && <div role="status" className="panel mb-4 p-4 text-xs text-muted">
      Some backend history sources could not be loaded: {state.warnings.join(' · ')}
    </div>}

    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox value={query} onChange={setQuery} placeholder="Search history, ID, actor or status…" />
        <Filter label="All categories" value={category} onChange={setCategory} options={categories} />
        <Filter label="All sources" value={source} onChange={setSource} options={['Local log', 'Backend records']} />
      </Toolbar>
      <Table rows={filtered} pageSize={15} loading={loading} loadingLabel="Loading history…" resetKey={`${query}|${category}|${source}`}
        empty="No history records found."
        columns={[
          { key: 'timestamp', label: 'Time (IST)', render: (row) => formatIst(row.timestamp) },
          { key: 'category', label: 'Category', render: (row) => <Badge dot={false}>{row.category}</Badge> },
          { key: 'title', label: 'Event', render: (row) => <div className="max-w-md whitespace-normal">
            <strong className="font-semibold text-ink">{row.title}</strong>
            {row.detail && <p className="text-xs text-muted">{row.detail}</p>}
          </div> },
          { key: 'source', label: 'Source', render: (row) => <span className="text-xs text-muted">{row.source}</span> },
          { key: 'status', label: 'Status', render: (row) => <Badge>{row.status}</Badge> },
          { key: 'actions', label: 'Actions', align: 'right', render: (row) => <Button size="sm" onClick={() => setSelected(row)}>View</Button> },
        ]} />
    </section>

    {selected && <Dialog title={selected.title} onClose={() => setSelected(null)} wide>
      <Details entries={[
        ['Time (IST)', formatIst(selected.timestamp)],
        ['Category', selected.category],
        ['Source', selected.source],
        ['Status', <Badge>{selected.status}</Badge>],
        ['Actor / Account', selected.actor || '—'],
        ['Reference', selected.reference || '—'],
        ['Details', selected.detail || '—'],
      ]} />
    </Dialog>}

    {clearing && <ConfirmDialog title="Clear local history?" action="Clear log"
      message="Remove all locally recorded admin actions from this browser? Backend records remain unaffected."
      onClose={() => setClearing(false)}
      onConfirm={() => {
        clearLocalHistory()
        toast.success('Local history cleared')
        load()
      }} />}
  </>
}
