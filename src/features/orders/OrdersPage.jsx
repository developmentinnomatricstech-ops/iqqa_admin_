import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge, Button, ImageThumb, PageHeader, Table } from '../../components/ui'
import { fetchOrders } from './orders.service'
import { money } from '../../services/format'

export default function OrdersPage() {
  const [params] = useSearchParams()
  const selected = params.get('order')
  const [rows, setRows] = useState([])
  const [failure, setFailure] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, refresh] = useState(0)
  useEffect(() => {
    let active = true
    fetchOrders().then((data) => { if (active) setRows(data) })
      .catch((error) => { if (active) setFailure(error.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [revision])
  return <>
    <PageHeader title="Orders" action={<Button onClick={() => {
      setFailure(''); setLoading(true); refresh((value) => value + 1)
    }}>Refresh</Button>} />
    {failure && <p role="alert" className="mb-3 text-red-700 dark:text-red-400">{failure}</p>}
    {selected && <Link className="subtle-link mb-3" to="/orders">View all orders</Link>}
    <section className="panel overflow-hidden"><Table rows={selected ? rows.filter((order) => order.id === selected) : rows} loading={loading} loadingLabel="Loading orders…" empty="No orders found." columns={[
      { key: 'id', label: 'Order', render: (row) => <span className="font-semibold text-ink">{row.orderNumber ? `Order #${row.orderNumber}` : 'Order'}</span> },
      { key: 'status', label: 'Status', render: (row) => <Badge>{row.status.replaceAll('_', ' ')}</Badge> },
      { key: 'stores', label: 'Store orders', render: (row) => <details className="text-left">
        <summary className="cursor-pointer md:text-left">{row.stores.length} stores</summary>
        {row.stores.map((store) => <div key={store.id} className="py-2">
          <strong>{store.storeName}</strong> · {store.status.replaceAll('_', ' ')}
          {store.items.map((item) => <div key={item.variantId} className="my-1 flex min-w-0 items-center gap-2">
            <ImageThumb src={item.image} alt={item.name} /><span className="min-w-0 break-words">{item.name} × {item.quantity}</span>
          </div>)}
        </div>)}
      </details> },
      { key: 'totalPaise', label: 'Total', render: (row) => <div>
        <span className="font-semibold text-ink">{money(row.totalPaise / 100)}</span>
        <div className="text-xs font-medium text-muted">{['COLLECTED', 'CAPTURED'].includes(row.paymentStatus) ? 'Total Paid' : 'Total Payable'}</div>
      </div> },
      { key: 'paymentStatus', label: 'Payment', render: (row) => <div>
        {row.paymentMethod === 'RAZORPAY' ? 'Online payment' : 'Cash on delivery'} <Badge>{row.paymentStatus}</Badge>
      </div> },
    ]} /></section>
  </>
}
