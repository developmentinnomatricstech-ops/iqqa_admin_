import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, PageHeader } from '../../components/ui'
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
  useEffect(() => {
    let active = true
    read('stats').then((record) => { if (active) setData(record) }).catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [version])
  return <>
    <PageHeader title="Dashboard" description="Live seller, catalog and inventory totals." />
    {error ? <section className="panel space-y-3 p-4 sm:p-5"><p role="alert">{error}</p><Button onClick={() => { setError(''); retry(version + 1) }}>Retry</Button></section> :
      !data ? <p role="status" className="panel p-4 sm:p-5">Loading statistics...</p> :
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, field, path]) => <Link key={field} to={path} className="panel p-4 hover:border-accent">
          <p className="text-sm text-muted">{label}</p><strong className="mt-2 block text-2xl">{data[field]}</strong>
        </Link>)}
      </div>}
  </>
}
