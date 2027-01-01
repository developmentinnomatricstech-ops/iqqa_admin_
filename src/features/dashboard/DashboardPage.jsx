import { useCallback, useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, PageHeader } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { read } from '../catalog/api'

const cards = [
  ['Total sellers', 'sellers', '/sellers'], ['Total stores', 'stores', '/stores'], ['Products', 'products', '/products'],
  ['Pending seller approvals', 'pendingSellers', '/seller-applications'], ['Pending products', 'pendingProducts', '/products'],
  ['Low-stock products', 'lowStock', '/inventory'], ['Out-of-stock products', 'outOfStock', '/inventory'],
]
export default function DashboardPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [version, retry] = useState(0)
  const silentRefresh = useCallback(() => {
    read('stats').then((record) => { setData(record); setError('') }).catch(() => {})
  }, [])
  useEffect(() => {
    let active = true
    read('stats').then((record) => { if (active) setData(record) }).catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [version])
  useRealtimeRefresh(['dashboard', 'orders', 'sellers', 'products', 'inventory', 'stores'], silentRefresh)
  return <>
    <PageHeader title="Dashboard" description="Live seller, catalog and inventory totals." />
    {error ? <section className="panel space-y-3 p-4 sm:p-5"><p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p><Button onClick={() => { setError(''); retry(version + 1) }}>Retry</Button></section> :
      !data ? <div role="status" aria-busy="true" className="space-y-3">
        <p className="sr-only">Loading statistics...</p>
        <div className="loading-bar rounded-full" aria-hidden="true" />
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
          {cards.map(([, field]) => <div key={field} className="panel p-5">
            <div className="skeleton mb-3 h-1 w-7 rounded-full" />
            <div className="skeleton h-3 w-28 rounded-md" />
            <div className="skeleton mt-4 h-8 w-16 rounded-md" />
          </div>)}
        </div>
      </div> :
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, field, path]) => <Link key={field} to={path} className="panel group flex flex-col justify-between border-t-2 border-t-accent/70 p-5 transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-[0_10px_24px_-6px_#09090b14] dark:hover:shadow-[0_12px_28px_-6px_#00000090]">
          <div>
            <span className="mb-3 block h-1 w-8 rounded-full bg-gradient-to-r from-[#f97316] to-[#fb923c] transition-all group-hover:w-12" aria-hidden="true" />
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
              <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-accent/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
            </div>
          </div>
          <strong className="mt-3.5 block text-[32px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink">{data[field]}</strong>
        </Link>)}
      </div>}
  </>
}
