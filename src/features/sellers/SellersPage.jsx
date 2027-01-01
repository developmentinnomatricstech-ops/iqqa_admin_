import { useEffect, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { Badge, Button, Filter, PageHeader, SearchBox, Table, TableSkeleton, Toolbar } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import SellerDetail from './SellerDetail'
import { listSellers } from './sellers.service'

const statuses = ['PENDING', 'APPROVED', 'REJECTED', 'ACTIVE', 'INACTIVE', 'SUSPENDED']
export const statusName = (status) => status.slice(0, 1) + status.slice(1).toLowerCase()

export default function SellersPage({ applications = false }) {
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState(applications ? 'PENDING' : '')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState('')
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const silentRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    const silent = silentRef.current
    silentRef.current = false
    if (!silent) {
      setLoading(true)
      setError('')
    }
    listSellers({ query, status: status || undefined, page, applications: String(applications) }, controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setResult(response)
          if (silent) setError('')
        }
      })
      .catch((failure) => { if (!controller.signal.aborted && !silent) setError(failure.message) })
      .finally(() => { if (!controller.signal.aborted && !silent) setLoading(false) })
    return () => controller.abort()
  }, [applications, page, query, status, version])

  const reload = () => setVersion((value) => value + 1)
  useRealtimeRefresh(['sellers', 'stores'], () => {
    silentRef.current = true
    setVersion((value) => value + 1)
  })
  const meta = result?.meta
  const pages = Math.max(1, Math.ceil((meta?.total ?? 0) / (meta?.pageSize ?? 20)))

  return <>
    <PageHeader title={applications ? 'Seller Applications' : 'Seller Management'}
      description={applications ? 'Review submitted applications and verification files.' : 'Find registered sellers and manage their accounts and coverage.'} />
    <section className="panel overflow-hidden">
      <Toolbar>
        <form className="flex w-full gap-2 sm:w-auto" onSubmit={(event) => {
          event.preventDefault()
          setPage(1)
          setQuery(text.trim())
        }}>
          <SearchBox className="flex-1 sm:w-72" value={text} onChange={(value) => setText(value.slice(0, 100))} placeholder="Name, store, phone or email" />
          <Button variant="primary" type="submit" className="shrink-0"><Search size={15} /> Search</Button>
        </form>
        <Filter label="All statuses" value={status} onChange={(value) => { setStatus(value); setPage(1) }}
          options={statuses.map((value) => ({ id: value, name: statusName(value) }))} />
      </Toolbar>
      {loading ? <TableSkeleton columns={6} rows={6} label="Loading sellers..." /> :
        error ? <div className="p-5"><p role="alert" className="mb-3 text-sm text-red-700 dark:text-red-400">{error}</p><Button onClick={reload}>Try again</Button></div> :
        <>
          <Table rows={result?.data || []} pageSize={Infinity} empty="No sellers match this search." columns={[
            { key: 'name', label: 'Seller', render: (item) => <strong className="font-semibold text-ink">{item.name}</strong> },
            { key: 'storeName', label: 'Store', render: (item) => item.storeName || 'Not submitted' },
            { key: 'email', label: 'Email' },
            { key: 'phone', label: 'Phone', render: (item) => <span className="whitespace-nowrap">{item.phone}</span> },
            { key: 'status', label: 'Status', render: (item) => <div className="flex flex-wrap items-center gap-1.5">
              <Badge>{item.submittedAt ? statusName(item.status) : 'Pending submission'}</Badge>
              {item.status === 'APPROVED' && <Badge>{statusName(item.operationalStatus)}</Badge>}
            </div> },
            { key: 'actions', label: 'Actions', align: 'right', render: (item) => <div className="flex flex-wrap justify-end gap-1.5 md:flex-nowrap">
              <Button size="sm" onClick={() => setSelected(item.id)}>View seller</Button>
              {item.status === 'PENDING' && item.submittedAt &&
                <Button size="sm" variant="warning" onClick={() => setSelected(item.id)}>Pending</Button>}
            </div> },
          ]} />
          {meta && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2 px-3.5 py-3 text-xs font-medium text-muted tabular-nums sm:px-4">
            <span>{meta.total} sellers · Page {page} of {pages}</span>
            <div className="flex gap-2">
              <Button aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)}><ChevronLeft size={15} /></Button>
              <Button aria-label="Next page" disabled={page >= pages} onClick={() => setPage(page + 1)}><ChevronRight size={15} /></Button>
            </div>
          </div>}
        </>}
    </section>
    {selected && <SellerDetail key={selected} id={selected} onClose={() => setSelected('')} onChange={reload} />}
  </>
}
