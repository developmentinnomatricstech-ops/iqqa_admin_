import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Details, Dialog, Field, Filter, Form, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { money, timestamp } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { listPayments, refundPayment } from './payments.service'

const methodLabel = (method) => method === 'RAZORPAY' ? 'Razorpay' : 'Cash on Delivery'
const statusLabel = (status) => status.charAt(0) + status.slice(1).toLowerCase()
const statuses = ['PENDING', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'COLLECTED'].map((id) => ({ id, name: statusLabel(id) }))
const orderLink = (row) => <Link className="subtle-link" to={'/orders?order=' + row.id}>Order #{row.orderNumber}</Link>

export default function PaymentsPage() {
  const [payments, setPayments] = useState([])
  const [total, setTotal] = useState(0)
  const [pageSize, setPageSize] = useState(25)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, refresh] = useState(0)
  const [status, setStatus] = useState('')
  const [method, setMethod] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const silentRef = useRef(false)
  const payment = payments.find((item) => item.id === selected)

  useEffect(() => {
    let active = true
    const silent = silentRef.current
    silentRef.current = false
    const timer = setTimeout(() => {
      if (!silent) {
        setLoading(true)
        setError('')
      }
      listPayments({ page, q: query, method, status }).then(({ data, meta }) => {
        if (!active) return
        setPayments(data)
        setTotal(meta.total)
        setPageSize(meta.pageSize)
        if (silent) setError('')
      }).catch((failure) => {
        if (active && !silent) setError(failure.message)
      }).finally(() => {
        if (active && !silent) setLoading(false)
      })
    }, silent ? 0 : 200)
    return () => { active = false; clearTimeout(timer) }
  }, [revision, page, query, method, status])

  const reload = () => refresh((value) => value + 1)
  useRealtimeRefresh(['payments', 'orders'], () => {
    silentRef.current = true
    refresh((value) => value + 1)
  })
  const columns = [
    { key: 'id', label: 'Order', render: orderLink },
    { key: 'method', label: 'Method', render: (row) => methodLabel(row.method) },
    { key: 'amountPaise', label: 'Amount', render: (row) => money(row.amountPaise / 100) },
    { key: 'status', label: 'Status', render: (row) => <Badge>{row.orderStatus === 'PAYMENT_EXPIRED' && row.status !== 'CAPTURED' ? 'Expired' : statusLabel(row.status)}</Badge> },
    { key: 'reference', label: 'Razorpay references', render: (row) => <div className="text-xs">
      {row.razorpayOrderId ?? '—'}
      {row.attempts.slice(0, 1).map((attempt) => <div key={attempt.id}>{attempt.razorpayPaymentId}</div>)}
    </div> },
    { key: 'createdAt', label: 'Date', render: (row) => timestamp(row.createdAt) },
    { key: 'actions', label: 'Actions', align: 'right', render: (row) => <Button size="sm" onClick={() => setSelected(row.id)}>View</Button> },
  ]

  return <>
    <PageHeader title="Payments" action={<Button onClick={reload}>Refresh</Button>} />
    {error && <p role="alert" className="mb-3 text-red-700 dark:text-red-400">{error}</p>}
    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox value={query} onChange={(value) => { setQuery(value); setPage(1) }} placeholder="Search order, payment or refund reference" />
        <Filter label="All methods" value={method} onChange={(value) => { setMethod(value); setPage(1) }}
          options={['COD', 'RAZORPAY'].map((id) => ({ id, name: methodLabel(id) }))} />
        <Filter label="All statuses" value={status} onChange={(value) => { setStatus(value); setPage(1) }} options={statuses} />
      </Toolbar>
      <Table rows={payments} columns={columns} loading={loading} loadingLabel="Loading payments…" empty="No matching payments." pageSize={Infinity} />
      {total > pageSize && <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2 px-3.5 py-3 text-xs font-medium text-muted tabular-nums sm:justify-end sm:gap-3 sm:px-4">
        <Button disabled={loading || page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
        <span>Page {page} of {Math.ceil(total / pageSize)}</span>
        <Button disabled={loading || page * pageSize >= total} onClick={() => setPage(page + 1)}>Next</Button>
      </div>}
    </section>
    {payment && <Dialog title={'Order #' + payment.orderNumber + ' payment'} onClose={() => setSelected(null)} wide>
      <Details entries={[
        ['Order', orderLink(payment)], ['Order status', payment.orderStatus.replaceAll('_', ' ')],
        ['Payment method', methodLabel(payment.method)], ['Amount', money(payment.amountPaise / 100)],
        ['Payment status', <Badge>{statusLabel(payment.status)}</Badge>], ['Recorded', timestamp(payment.createdAt)],
        ...(payment.razorpayOrderId ? [['Razorpay order', payment.razorpayOrderId]] : []),
      ]} />
      {payment.attempts.map((attempt) => <PaymentAttempt key={attempt.id} payment={attempt} onRefund={reload} />)}
    </Dialog>}
  </>
}

function PaymentAttempt({ payment, onRefund }) {
  const [editing, setEditing] = useState(false)
  const remaining = payment.refundablePaise
  return <section className="mt-4 rounded-xl border border-line bg-surface p-3.5 sm:p-4">
    <Details entries={[
      ['Razorpay payment', payment.razorpayPaymentId], ['Status', <Badge>{statusLabel(payment.status)}</Badge>],
      ['Amount', money(payment.amountPaise / 100)], ['Transaction date', timestamp(payment.createdAt)],
      ...(payment.status === 'CAPTURED' ? [['Available to refund', money(remaining / 100)]] : []),
    ]} />
    {payment.refunds.length > 0 && <ul className="my-3 space-y-2">
      {payment.refunds.map((refund) => <li key={refund.id} className="flex flex-wrap items-center gap-2 text-sm">
        <Badge>{statusLabel(refund.status)}</Badge> {money(refund.amountPaise / 100)}
        <span className="break-all text-muted">{refund.razorpayRefundId ?? 'Awaiting Razorpay reference'}</span>
        <span className="text-muted">{timestamp(refund.updatedAt)}</span>
      </li>)}
    </ul>}
    {editing ? <RefundForm payment={payment} onClose={() => setEditing(false)} onSaved={() => {
      setEditing(false)
      onRefund()
    }} /> : remaining > 0 && <Button className="mt-3" onClick={() => setEditing(true)}>Issue refund</Button>}
  </section>
}

function RefundForm({ payment, onClose, onSaved }) {
  const storageKey = 'payment-refund-' + payment.id
  const saved = JSON.parse(sessionStorage.getItem(storageKey) || 'null')
  const [value, setValue] = useState(((saved?.amountPaise ?? payment.refundablePaise) / 100).toFixed(2))
  return <div className="mt-4">
    <Form label="Submit refund" success="Refund queued" onClose={onClose} onSave={async () => {
      if (!/^\d+(?:\.\d{1,2})?$/.test(value)) throw new Error('Enter an amount with up to two decimal places.')
      const [rupees, paise = ''] = value.split('.')
      const amountPaise = Number(rupees) * 100 + Number(paise.padEnd(2, '0'))
      const previous = JSON.parse(sessionStorage.getItem(storageKey) || 'null')
      if (previous && previous.amountPaise !== amountPaise) throw new Error('Retry the original refund amount first to recover its status.')
      if (!previous && (amountPaise < 100 || amountPaise > payment.refundablePaise)) {
        throw new Error('Enter at least ₹1 and no more than the available amount.')
      }
      const request = previous ?? { requestId: crypto.randomUUID(), amountPaise }
      sessionStorage.setItem(storageKey, JSON.stringify(request))
      try { await refundPayment(payment.id, request) }
      catch (error) {
        if ([400, 403, 404, 409, 422].includes(error.status)) sessionStorage.removeItem(storageKey)
        throw error
      }
      sessionStorage.removeItem(storageKey)
      onSaved()
    }}>
      <Field label="Refund amount (₹)" name="amount" required inputMode="decimal" value={value}
        onChange={(event) => setValue(event.target.value)} />
    </Form>
  </div>
}
