import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Details, Dialog, Filter, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { fetchOrders } from '../orders/orders.service'
import { money, timestamp } from '../../services/format'
import { filterPayments } from './payments.service'

export default function PaymentsPage() {
  const [payments, setPayments] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, refresh] = useState(0)
  useEffect(() => {
    let active = true
    fetchOrders().then((orders) => {
      if (active) setPayments(orders.map((order) => ({
        id: order.id, orderId: order.id, orderNumber: order.orderNumber, method: 'COD', amount: order.totalPaise / 100,
        status: order.paymentStatus === 'COLLECTED' ? 'Collected' : 'Pending', createdAt: order.createdAt,
      })))
    }).catch((failure) => { if (active) setError(failure.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [revision])
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const rows = filterPayments(payments, { status, query })
  const payment = payments.find((item) => item.id === selected)
  const columns = [
    { key: 'orderId', label: 'Order', render: (item) => <Link className="subtle-link" to={`/orders?order=${item.orderId}`}>{item.orderNumber ? `Order #${item.orderNumber}` : 'Order'}</Link> },
    { key: 'method', label: 'Method' },
    { key: 'amount', label: 'Amount', render: (item) => <div>
      {money(item.amount)} <div className="text-xs text-muted">{item.status === 'Collected' ? 'Total Paid' : 'Total Payable'}</div>
    </div> },
    { key: 'status', label: 'Status', render: (item) => <Badge>{item.status}</Badge> },
    { key: 'createdAt', label: 'Date', render: (item) => timestamp(item.createdAt) },
    { key: 'actions', label: 'Actions', align: 'right', render: (item) => <Button onClick={() => setSelected(item.id)}>View</Button> },
  ]
  return <>
    <PageHeader title="Payments" description="Review cash-on-delivery collections." action={<Button onClick={() => {
      setError(''); setLoading(true); refresh((value) => value + 1)
    }}>Refresh</Button>} />
    {error && <p role="alert" className="mb-3 text-red-700">{error}</p>}
    <section className="panel overflow-hidden"><Toolbar>
      <SearchBox value={query} onChange={setQuery} placeholder="Search payment, order or reference…" />
      <Filter label="All statuses" value={status} onChange={setStatus} options={['Collected', 'Pending']} />
    </Toolbar><Table rows={rows} columns={columns} empty={loading ? 'Loading cash collections…' : 'No payments found.'} resetKey={`${status}|${query}`} /></section>
    {payment && <Dialog title={payment.orderNumber ? `Order #${payment.orderNumber}` : 'Order payment'} onClose={() => setSelected(null)}>
      <Details entries={[
        ['Order', <Link className="subtle-link" to={`/orders?order=${payment.orderId}`}>{payment.orderNumber ? `Order #${payment.orderNumber}` : 'Order'}</Link>],
        ['Payment method', payment.method], [payment.status === 'Collected' ? 'Total Paid' : 'Total Payable', money(payment.amount)], ['Status', <Badge>{payment.status}</Badge>],
        ['Recorded', timestamp(payment.createdAt)],
      ]} />
    </Dialog>}
  </>
}
