import { useEffect, useState } from 'react'
import { Copy } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import Tabs from '../../components/Tabs'
import { Badge, Button, Details, Dialog, Field, Filter, Form, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { money } from '../../services/format'
import { listPayments, refundPayment } from './payments.service'

const tabs = [['all', 'All Transactions'], ['online', 'Online'], ['cod', 'COD'], ['refunds', 'Refunds']]
const cards = [
  ['Online payments received', 'onlineReceivedPaise'], ['COD collected', 'codCollectedPaise'],
  ['Pending COD', 'codPendingPaise'], ['Total refunds', 'refundsProcessedPaise'],
]
const transactionStatuses = [
  { id: 'PAID', name: 'Paid or refunded' }, { id: 'IN_PROGRESS', name: 'Pending' }, { id: 'FAILED', name: 'Failed' },
]
const refundStatuses = [{ id: 'PROCESSED', name: 'Refunded' }, ...transactionStatuses.slice(1)]
const recordedDate = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit',
})
const formatPaise = (amount) => money(amount / 100)
const methodLabel = (method) => method === 'RAZORPAY' ? 'Razorpay' : 'Cash on Delivery'
const orderLink = (order) => <Link className="subtle-link" to={'/orders?order=' + order.id}>Order #{order.orderNumber}</Link>

function statusLabel(status) {
  return ({
    CAPTURED: 'Paid', COLLECTED: 'Paid', AUTHORIZED: 'Pending', QUEUED: 'Pending',
    PROCESSED: 'Refunded', REFUNDED: 'Refunded', FAILED: 'Failed', EXPIRED: 'Expired', REVERSED: 'Reversed',
  })[status] ?? 'Pending'
}

function PaymentBadge({ status }) {
  const label = statusLabel(status)
  const tone = label === 'Refunded' ? 'info' : label === 'Pending' ? 'attention' : undefined
  return <Badge tone={tone}>{label}</Badge>
}

function orderStatus(payment) {
  if (payment.status === 'CAPTURED') {
    const captured = payment.attempts.filter((attempt) => attempt.status === 'CAPTURED')
    return captured.length && captured.every((attempt) => attempt.refundedPaise >= attempt.amountPaise) ? 'REFUNDED' : 'CAPTURED'
  }
  return payment.orderStatus === 'PAYMENT_EXPIRED' && payment.status !== 'FAILED' ? 'EXPIRED' : payment.status
}

function refundTotals(payment) {
  return payment.attempts.reduce((totals, attempt) => ({
    refunded: totals.refunded + attempt.refundedPaise,
    remaining: totals.remaining + attempt.refundablePaise,
  }), { refunded: 0, remaining: 0 })
}

export default function PaymentsPage() {
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, refresh] = useState(0)
  const [tab, setTab] = useState('all')
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const refundsView = tab === 'refunds'
  const invalidDates = Boolean(from && to && from > to)

  useEffect(() => {
    if (invalidDates) return
    let active = true
    const silent = silentRef.current
    silentRef.current = false
    const timer = setTimeout(() => {
      setLoading(true)
      setError('')
      listPayments({ page, q: query, status, tab, from, to }).then((response) => {
        if (active) setResult(response)
      }).catch((failure) => {
        if (active) {
          setError(failure.message)
          setResult(null)
        }
      }).finally(() => {
        if (active && !silent) setLoading(false)
      })
    }, silent ? 0 : 200)
    return () => { active = false; clearTimeout(timer) }
  }, [revision, page, query, tab, status, from, to, invalidDates])

  const reload = () => refresh((value) => value + 1)
  const rows = invalidDates ? [] : result?.data ?? []
  const summary = invalidDates ? null : result?.meta?.summary
  const pageSize = result?.meta?.pageSize ?? 25
  const total = invalidDates ? 0 : result?.meta?.total ?? 0
  const selectedRow = rows.find((row) => row.id === selected)
  const detailsPayment = selectedRow && (selectedRow.payment ?? selectedRow)

  const columns = [
    { key: 'id', label: 'Order', render: (row) => orderLink(row.payment ?? row) },
    ...(!refundsView ? [{ key: 'method', label: 'Method', render: (row) => methodLabel(row.method) }] : []),
    { key: 'amountPaise', label: refundsView ? 'Refund amount' : 'Amount', render: (row) => {
      const refunded = refundsView || !row.attempts ? 0 : refundTotals(row).refunded
      return <div className="tabular-nums"><strong>{formatPaise(row.amountPaise)}</strong>
        {refunded > 0 && <div className="mt-1 text-xs text-muted">Refunded {formatPaise(refunded)}</div>}
      </div>
    } },
    { key: 'status', label: 'Status', render: (row) =>
      <PaymentBadge status={row.payment ? row.status : orderStatus(row)} /> },
    { key: 'createdAt', label: refundsView ? 'Refund date' : 'Order date',
      render: (row) => <span className="text-muted">{recordedDate.format(new Date(row.createdAt))}</span> },
    { key: 'actions', label: 'Details', align: 'right', render: (row) =>
      <Button onClick={() => setSelected(row.id)}>View</Button> },
  ]

  return <>
    <PageHeader title="Payments" action={<Button onClick={reload}>Refresh</Button>} />
    <section aria-label="Payment summary" className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
      {cards.map(([label, key]) => <div key={key} className="panel min-w-0 p-4 sm:p-5">
        <p className="text-sm font-medium text-muted">{label}</p>
        <p className="mt-2 break-words text-xl font-bold tabular-nums sm:text-2xl">{summary ? formatPaise(summary[key]) : '—'}</p>
      </div>)}
    </section>
    <Tabs items={tabs} value={tab} label="Payment history" onChange={(value) => {
      if (value === tab) return
      setTab(value)
      setStatus('')
      setSelected(null)
      setPage(1)
      setResult((current) => current ? { data: [], meta: { ...current.meta, total: 0 } } : null)
      setLoading(true)
    }} />
    {error && !invalidDates && <p role="alert" className="mb-3 text-red-700">{error}</p>}
    <section className="panel overflow-hidden" aria-busy={loading && !invalidDates}>
      <Toolbar>
        <div className="flex w-full flex-wrap items-end justify-between gap-4">
          <div className="flex w-full flex-wrap gap-2 sm:w-auto">
            <SearchBox value={query} onChange={(value) => { setQuery(value); setPage(1) }} placeholder="Order number or Razorpay ID" />
            <Filter label="All statuses" value={status} onChange={(value) => { setStatus(value); setPage(1) }}
              options={refundsView ? refundStatuses : transactionStatuses} />
          </div>
          <fieldset className="flex flex-wrap items-end gap-2">
            <legend className="mb-1 text-xs font-semibold text-muted">Date range (IST)</legend>
            <label className="min-w-0 flex-1">
              <span className="sr-only">From date</span>
              <input className="control min-w-32" type="date" value={from}
                onChange={(event) => { setFrom(event.target.value); setPage(1) }} />
            </label>
            <span aria-hidden="true" className="self-center text-muted">–</span>
            <label className="min-w-0 flex-1">
              <span className="sr-only">To date</span>
              <input className="control min-w-32" type="date" value={to}
                onChange={(event) => { setTo(event.target.value); setPage(1) }} />
            </label>
            {(from || to) && <Button variant="ghost" onClick={() => { setFrom(''); setTo(''); setPage(1) }}>Clear dates</Button>}
          </fieldset>
        </div>
        {invalidDates && <p role="alert" className="text-sm text-red-700">End date must be on or after the start date.</p>}
      </Toolbar>
      <div className="[&_td]:py-4 sm:[&_td]:px-5 sm:[&_th]:px-5">
        <Table rows={rows} columns={columns} empty={invalidDates ? 'Choose a valid date range.' : loading ? 'Loading payments…' :
          refundsView ? 'No matching refunds.' : 'No matching payments.'} pageSize={Infinity} />
      </div>
      {total > pageSize && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-sm sm:justify-end">
        <Button disabled={loading || page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
        <span>Page {page} of {Math.ceil(total / pageSize)}</span>
        <Button disabled={loading || page * pageSize >= total} onClick={() => setPage(page + 1)}>Next</Button>
      </div>}
    </section>
    {detailsPayment && <PaymentDetails key={selected} payment={detailsPayment} refundId={refundsView ? selected : undefined}
      onClose={() => setSelected(null)} onRefund={reload} />}
  </>
}

function Reference({ label, value }) {
  if (!value) return null
  return <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-lg border border-line px-3 py-2">
    <div className="min-w-0 flex-1">
      <div className="text-xs font-semibold text-muted">{label}</div>
      <div className="mt-1 break-all font-mono text-xs">{value}</div>
    </div>
    <Button variant="ghost" className="shrink-0 px-2" aria-label={'Copy ' + label} onClick={async () => {
      try {
        await navigator.clipboard.writeText(value)
        toast.success(label + ' copied')
      } catch {
        toast.error('Select and copy the reference manually.')
      }
    }}><Copy size={14} aria-hidden="true" /><span className="hidden sm:inline">Copy</span></Button>
  </div>
}

function PaymentDetails({ payment, refundId, onClose, onRefund }) {
  const totals = refundTotals(payment)
  return <Dialog title={'Order #' + payment.orderNumber + ' payment'} onClose={onClose} wide>
    <div className="space-y-4">
      <Details entries={[
        ['Order', orderLink(payment)], ['Payment method', methodLabel(payment.method)],
        ['Status', <PaymentBadge status={orderStatus(payment)} />], ['Order date', recordedDate.format(new Date(payment.createdAt))],
        ['Order amount', formatPaise(payment.amountPaise)],
        ...(payment.method === 'RAZORPAY' ? [
          ['Refunded', formatPaise(totals.refunded)], ['Remaining refundable', formatPaise(totals.remaining)],
        ] : []),
      ]} />
      <Reference label="Razorpay order ID" value={payment.razorpayOrderId} />
      {payment.attempts.length > 0 && <div className="space-y-3">
        <h3 className="text-sm font-bold">Payment attempts</h3>
        {payment.attempts.map((attempt) => <PaymentAttempt key={attempt.id} payment={attempt} refundId={refundId} onRefund={onRefund} />)}
      </div>}
    </div>
  </Dialog>
}

function PaymentAttempt({ payment, refundId, onRefund }) {
  const [editing, setEditing] = useState(false)
  const remaining = payment.refundablePaise
  return <section className="space-y-3 rounded-xl border border-line p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <strong className="tabular-nums">{formatPaise(payment.amountPaise)}</strong>
        <p className="mt-0.5 text-xs text-muted">{recordedDate.format(new Date(payment.createdAt))}</p>
      </div>
      <div className="flex items-center gap-2">
        {payment.status === 'AUTHORIZED' && <span className="text-xs text-muted">Awaiting capture</span>}
        <PaymentBadge status={payment.status} />
      </div>
    </div>
    <Reference label="Razorpay payment ID" value={payment.razorpayPaymentId} />
    {(payment.status === 'CAPTURED' || payment.refundedPaise > 0) && <dl className="grid grid-cols-2 gap-3 text-sm">
      <div><dt className="text-muted">Refunded</dt><dd className="font-semibold tabular-nums">{formatPaise(payment.refundedPaise)}</dd></div>
      <div><dt className="text-muted">Remaining refundable</dt><dd className="font-semibold tabular-nums">{formatPaise(remaining)}</dd></div>
    </dl>}
    {payment.refunds.length > 0 && <div>
      <h4 className="mb-2 text-sm font-semibold">Refunds</h4>
      <ul className="space-y-2">
        {payment.refunds.map((refund) => <li key={refund.id}
          className={'rounded-lg border p-3 ' + (refund.id === refundId ? 'border-accent bg-accent-soft' : 'border-line bg-canvas')}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold tabular-nums">{formatPaise(refund.amountPaise)}</span>
            <span className="text-xs text-muted">{recordedDate.format(new Date(refund.updatedAt))}</span>
            <PaymentBadge status={refund.status} />
          </div>
          {refund.razorpayRefundId ? <Reference label="Razorpay refund ID" value={refund.razorpayRefundId} />
            : <p className="text-xs text-muted">Awaiting Razorpay reference</p>}
        </li>)}
      </ul>
    </div>}
    {editing ? <RefundForm payment={payment} onClose={() => setEditing(false)} onSaved={() => {
      setEditing(false)
      onRefund()
    }} /> : remaining > 0 && <Button onClick={() => setEditing(true)}>Issue refund</Button>}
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
