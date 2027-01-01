import { useCallback, useEffect, useState } from 'react'
import { AlertTriangle, ArrowUpRight, ClipboardCheck, Clock, Package, PackageX, Store, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, PageHeader } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { read } from '../catalog/api'

const cards = [
  {
    label: 'Total sellers',
    field: 'sellers',
    path: '/sellers',
    icon: Users,
    border: 'border-t-sky-500 hover:border-sky-400',
    iconBox: 'bg-sky-50 text-sky-600 ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/35',
  },
  {
    label: 'Total stores',
    field: 'stores',
    path: '/stores',
    icon: Store,
    border: 'border-t-orange-500 hover:border-orange-400',
    iconBox: 'bg-orange-50 text-orange-600 ring-orange-200/80 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-500/35',
  },
  {
    label: 'Products',
    field: 'products',
    path: '/products',
    icon: Package,
    border: 'border-t-emerald-500 hover:border-emerald-400',
    iconBox: 'bg-emerald-50 text-emerald-600 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/35',
  },
  {
    label: 'Pending seller approvals',
    field: 'pendingSellers',
    path: '/seller-applications',
    icon: ClipboardCheck,
    border: 'border-t-amber-500 hover:border-amber-400',
    iconBox: 'bg-amber-50 text-amber-600 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/35',
  },
  {
    label: 'Pending products',
    field: 'pendingProducts',
    path: '/products',
    icon: Clock,
    border: 'border-t-indigo-500 hover:border-indigo-400',
    iconBox: 'bg-indigo-50 text-indigo-600 ring-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-500/35',
  },
  {
    label: 'Low-stock products',
    field: 'lowStock',
    path: '/inventory',
    icon: AlertTriangle,
    border: 'border-t-amber-400 hover:border-amber-400',
    iconBox: 'bg-amber-50 text-amber-700 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/35',
  },
  {
    label: 'Out-of-stock products',
    field: 'outOfStock',
    path: '/inventory',
    icon: PackageX,
    border: 'border-t-rose-500 hover:border-rose-400',
    iconBox: 'bg-rose-50 text-rose-600 ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/35',
  },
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
          {cards.map(({ field }) => <div key={field} className="panel p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="skeleton h-3 w-28 rounded-md" />
              <div className="skeleton size-10 rounded-xl" />
            </div>
            <div className="skeleton mt-4 h-8 w-16 rounded-md" />
          </div>)}
        </div>
      </div> :
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, field, path, icon: Icon, border, iconBox }) => <Link key={field} to={path}
          className={`panel group flex flex-col justify-between border-t-[3px] p-5 transition-all hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-6px_#09090b14] dark:hover:shadow-[0_12px_28px_-6px_#00000090] ${border}`}>
          <div className="flex items-start justify-between gap-3">
            <p className="pt-1 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">{label}</p>
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl ring-1 transition-transform group-hover:scale-105 ${iconBox}`} aria-hidden="true">
              <Icon size={18} />
            </span>
          </div>
          <div className="mt-3.5 flex items-end justify-between gap-2">
            <strong className="text-[32px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-ink">{data[field]}</strong>
            <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-muted/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
          </div>
        </Link>)}
      </div>}
  </>
}
