import { useEffect, useRef, useState } from 'react'
import { Search } from 'lucide-react'
import { Button, Filter, SearchBox, Table, TableSkeleton, Toolbar } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { list } from './api'

export default function RemoteTable({ path, scope, columns, version = 0, filters = [], extra }) {
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [failure, setFailure] = useState('')
  const [attempt, retry] = useState(0)
  const silentRef = useRef(false)
  const scopeKey = JSON.stringify(scope ?? {})
  useEffect(() => {
    const ctrl = new AbortController()
    const silent = silentRef.current
    silentRef.current = false
    if (!silent) {
      setResult(null)
      setFailure('')
    }
    const params = { ...JSON.parse(scopeKey), page, query, status: status || undefined }
    list(path, params, ctrl.signal).then((value) => {
      if (!ctrl.signal.aborted) {
        setResult(value)
        if (silent) setFailure('')
      }
    }).catch((error) => { if (!ctrl.signal.aborted && !silent) setFailure(error.message) })
    return () => ctrl.abort()
  }, [attempt, page, path, query, scopeKey, status, version])

  const topics = path === 'inventory' ? ['inventory', 'products'] : path === 'stores' ? ['stores', 'sellers'] : [path]
  useRealtimeRefresh(topics, () => {
    silentRef.current = true
    retry((n) => n + 1)
  })

  return <section className="panel overflow-hidden">
    <Toolbar>
      <form className="flex w-full gap-2 sm:w-auto" onSubmit={(event) => { event.preventDefault(); setPage(1); setQuery(text.trim()) }}>
        <SearchBox className="flex-1 sm:w-72" value={text} onChange={(value) => setText(value.slice(0, 120))} />
        <Button variant="primary" type="submit" className="shrink-0"><Search size={15} /> Search</Button>
      </form>
      {filters.length > 0 && <Filter label="All statuses" value={status} options={filters}
        onChange={(value) => { setStatus(value); setPage(1) }} />}
      {extra}
    </Toolbar>
    {failure ? <div className="p-5"><p role="alert" className="mb-2 text-red-700 dark:text-red-400">{failure}</p><Button onClick={() => retry(attempt + 1)}>Retry</Button></div> :
      result ? <>
        <Table columns={columns} rows={result.data.map((row) => ({ ...row, id: row.id ?? row.storeId + ':' + row.variantId }))} pageSize={Infinity} />
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface-2 px-3.5 py-3 text-xs font-medium text-muted tabular-nums sm:px-4">
          <span>Page {page} · {result.meta.total} records</span>
          <div className="flex gap-2">
            <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <Button disabled={page * result.meta.pageSize >= result.meta.total}
              onClick={() => setPage(page + 1)}>Next</Button>
          </div>
        </div>
      </> : <TableSkeleton columns={columns.length} rows={6} label="Loading records..." />}
  </section>
}
