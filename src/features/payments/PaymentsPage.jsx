import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Details, Dialog, Filter, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { money, timestamp } from '../../services/format'
import { filterPayments } from './payments.service'

export default function PaymentsPage() {
  const { payments } = useData()
  const [method, setMethod] = useState('')
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const rows = filterPayments(payments, { method, status, query })
  const payment = payments.find((item) => item.id === selected)
  const columns = [
    { key: 'id', label: 'Payment', render: (item) => <strong>{item.id}</strong> },
    { key: 'orderId', label: 'Order', render: (item) => <Link className="subtle-link" to={`/orders?order=${item.orderId}`}>#{item.orderId}</Link> },
    { key: 'method', label: 'Method' },
    { key: 'amount', label: 'Amount', render: (item) => money(item.amount) },
    { key: 'status', label: 'Status', render: (item) => <Badge>{item.status}</Badge> },
    { key: 'createdAt', label: 'Date', render: (item) => timestamp(item.createdAt) },
    { key: 'actions', label: 'Actions', align: 'right', render: (item) => <Button onClick={() => setSelected(item.id)}>View</Button> },
  ]
  return <>
    <PageHeader title="Payments" description="Review cash-on-delivery collections and online transactions." />
    <section className="panel overflow-hidden"><Toolbar>
      <SearchBox value={query} onChange={setQuery} placeholder="Search payment, order or reference…" />
      <Filter label="All payment methods" value={method} onChange={setMethod} options={['COD', 'Online']} />
      <Filter label="All statuses" value={status} onChange={setStatus} options={['Paid', 'Pending', 'Failed', 'Refunded', 'Cancelled']} />
    </Toolbar><Table rows={rows} columns={columns} resetKey={`${method}|${status}|${query}`} /></section>
    {payment && <Dialog title={payment.id} onClose={() => setSelected(null)}>
      <Details entries={[
        ['Order', <Link className="subtle-link" to={`/orders?order=${payment.orderId}`}>#{payment.orderId}</Link>],
        ['Payment method', payment.method], ['Amount', money(payment.amount)], ['Status', <Badge>{payment.status}</Badge>],
        ['Transaction reference', payment.transactionId], ['Recorded', timestamp(payment.createdAt)],
      ]} />
    </Dialog>}
  </>
}
