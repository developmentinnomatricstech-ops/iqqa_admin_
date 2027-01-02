import { useCallback, useEffect, useState } from 'react'
import { Coins, HandCoins, Info, RefreshCw, Search } from 'lucide-react'
import toast from 'react-hot-toast'
import Tabs from '../../components/Tabs'
import { Badge, Button, ConfirmDialog, Details, Dialog, Field, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { getCashSummary, listCashCollections, listCashHandovers, listCashLiabilities, recordCashHandover } from './deliveryFinance.service'
import { ErrorAlert, PaginationBar, formatIstDateTime, formatPaise, isUuid, parseRupeesToPaise, todayIst } from './financeUtils'

function PartnerCashModal({ partner, onHandoverRecorded, onClose }) {
  const partnerId = partner.partnerId
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [amountRupees, setAmountRupees] = useState('')
  const [reference, setReference] = useState('')
  const [remarks, setRemarks] = useState('')
  const [formError, setFormError] = useState('')
  const [confirmPayload, setConfirmPayload] = useState(null)

  const loadSummary = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const data = await getCashSummary(partnerId)
      setSummary(data)
      setError('')
    } catch (failure) {
      if (!silent) setError(failure.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [partnerId])

  useEffect(() => { loadSummary() }, [loadSummary])
  useRealtimeRefresh(['delivery-cash'], () => loadSummary({ silent: true }))

  function prepareHandover(event) {
    event.preventDefault()
    setFormError('')
    try {
      const outstanding = Number(summary?.outstandingLiabilityPaise ?? 0)
      if (!Number.isFinite(outstanding) || outstanding <= 0) {
        throw new Error('This partner has no outstanding COD cash liability.')
      }
      const amountPaise = parseRupeesToPaise(amountRupees, {
        minPaise: 1,
        maxPaise: Math.min(outstanding, 2147483647),
        label: 'Handover amount',
      })
      const cleanRef = reference.trim()
      const cleanRemarks = remarks.trim()
      if (!cleanRef || cleanRef.length > 120) throw new Error('Handover reference is required (max 120 characters).')
      if (!cleanRemarks || cleanRemarks.length > 500) throw new Error('Remarks are required (1–500 characters).')

      setConfirmPayload({ amountPaise, reference: cleanRef, remarks: cleanRemarks })
    } catch (failure) {
      setFormError(failure.message)
    }
  }

  return <Dialog title={`COD Cash · ${partner.partnerName || partnerId}`} onClose={onClose} wide>
    <ErrorAlert message={error} onRetry={loadSummary} />
    {loading && !summary ? <p className="text-sm text-muted">Loading cash summary…</p> : summary && <div className="space-y-5">
      <p className="flex items-start gap-2 rounded-xl border border-accent/25 bg-accent-soft/45 px-3.5 py-2.5 text-xs font-medium text-ink dark:bg-surface-2">
        <Info size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
        <span>COD cash liability is separate from partner wallet earnings. Only record cash physically handed over.</span>
      </p>

      <Details entries={[
        ['Partner ID', summary.partnerId],
        ['Today collected (IST)', formatPaise(summary.todayCollectedPaise)],
        ['Total collected', formatPaise(summary.totalCollectedPaise)],
        ['Total handed over', formatPaise(summary.totalHandedOverPaise)],
        ['Outstanding liability', <strong className="text-base font-extrabold text-ink">{formatPaise(summary.outstandingLiabilityPaise)}</strong>],
      ]} />

      <form onSubmit={prepareHandover} className="space-y-4 rounded-2xl border border-line bg-surface-2 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <HandCoins size={16} className="text-accent" aria-hidden="true" /> Record cash handover
          </h3>
          {Number(summary.outstandingLiabilityPaise) > 0 && <Button size="sm" variant="secondary"
            onClick={() => setAmountRupees((Number(summary.outstandingLiabilityPaise) / 100).toFixed(2))}>
            Full liability ({formatPaise(summary.outstandingLiabilityPaise)})
          </Button>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Amount received (₹)" type="number" min="0.01" step="0.01" required
            value={amountRupees} onChange={(e) => { setAmountRupees(e.target.value); setFormError('') }} />
          <Field label="Receipt / deposit reference" required maxLength={120} placeholder="CASH-2027-001"
            value={reference} onChange={(e) => { setReference(e.target.value); setFormError('') }} />
          <Field full label="Remarks (1–500 chars)">
            <textarea className="control" rows={2} required maxLength={500} placeholder="Partial cash handover received."
              value={remarks} onChange={(e) => { setRemarks(e.target.value); setFormError('') }} />
          </Field>
        </div>
        {formError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{formError}</p>}
        <div className="flex justify-end">
          <Button type="submit" variant="success" disabled={Number(summary.outstandingLiabilityPaise) <= 0}>
            Review handover
          </Button>
        </div>
      </form>
    </div>}

    {confirmPayload && <ConfirmDialog
      title="Confirm COD cash handover?"
      message={`Record cash handover of ${formatPaise(confirmPayload.amountPaise)} (Ref: ${confirmPayload.reference}) for ${partner.partnerName || partnerId}?`}
      action="Confirm handover"
      variant="success"
      onClose={() => setConfirmPayload(null)}
      onConfirm={async () => {
        await recordCashHandover(partnerId, confirmPayload)
        toast.success('Cash handover recorded')
        setAmountRupees('')
        setReference('')
        setRemarks('')
        await loadSummary()
        onHandoverRecorded()
      }}
    />}
  </Dialog>
}

export default function CashPage() {
  const [tab, setTab] = useState('liabilities')

  const [liabPage, setLiabPage] = useState(1)
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [partnerFilter, setPartnerFilter] = useState('')
  const [liabResult, setLiabResult] = useState({ data: [], meta: { page: 1, pageSize: 20, total: 0 } })
  const [liabLoading, setLiabLoading] = useState(true)
  const [liabError, setLiabError] = useState('')

  const [txPage, setTxPage] = useState(1)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [txResult, setTxResult] = useState({ data: [], meta: { page: 1, pageSize: 20, total: 0 } })
  const [txLoading, setTxLoading] = useState(false)
  const [txError, setTxError] = useState('')

  const [selectedPartner, setSelectedPartner] = useState(null)

  const trimmedPartner = partnerFilter.trim()
  const validPartnerId = trimmedPartner && isUuid(trimmedPartner) ? trimmedPartner : undefined
  const invalidPartner = Boolean(trimmedPartner && !validPartnerId)

  const loadLiabilities = useCallback(async ({ silent = false } = {}) => {
    if (invalidPartner) return
    if (!silent) {
      setLiabLoading(true)
      setLiabError('')
    }
    try {
      const response = await listCashLiabilities({
        page: liabPage,
        pageSize: 20,
        partnerId: validPartnerId,
        query: query || undefined,
      })
      setLiabResult({
        data: Array.isArray(response.data) ? response.data : [],
        meta: response.meta || { page: liabPage, pageSize: 20, total: 0 },
      })
      setLiabError('')
    } catch (failure) {
      if (!silent) setLiabError(failure.message)
    } finally {
      if (!silent) setLiabLoading(false)
    }
  }, [liabPage, query, validPartnerId, invalidPartner])

  const loadLedger = useCallback(async ({ silent = false } = {}) => {
    if (tab === 'liabilities' || invalidPartner) return
    if (!silent) {
      setTxLoading(true)
      setTxError('')
    }
    try {
      const fn = tab === 'collections' ? listCashCollections : listCashHandovers
      const response = await fn({
        page: txPage,
        pageSize: 20,
        partnerId: validPartnerId,
        from: from || undefined,
        to: to || undefined,
      })
      setTxResult({
        data: Array.isArray(response.data) ? response.data : [],
        meta: response.meta || { page: txPage, pageSize: 20, total: 0 },
      })
      setTxError('')
    } catch (failure) {
      if (!silent) setTxError(failure.message)
    } finally {
      if (!silent) setTxLoading(false)
    }
  }, [tab, txPage, validPartnerId, invalidPartner, from, to])

  useEffect(() => { loadLiabilities() }, [loadLiabilities])
  useEffect(() => { loadLedger() }, [loadLedger])

  useRealtimeRefresh(['delivery-cash'], () => {
    loadLiabilities({ silent: true })
    loadLedger({ silent: true })
  })

  return <>
    <PageHeader
      title="COD Cash Management"
      description="Track cash-on-delivery collections, partner liabilities and physical cash handovers."
      action={<Button disabled={liabLoading || txLoading} onClick={() => { loadLiabilities(); loadLedger() }}>
        <RefreshCw size={15} className={(liabLoading || txLoading) ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
      </Button>}
    />

    <Tabs
      items={[['liabilities', 'Partner liabilities'], ['collections', 'Collections'], ['handovers', 'Handovers']]}
      value={tab}
      onChange={(next) => { setTab(next); setTxPage(1) }}
      label="COD cash views"
    />

    <ErrorAlert message={tab === 'liabilities' ? liabError : txError} onRetry={() => { loadLiabilities(); loadLedger() }} />

    <section className="panel overflow-hidden">
      <Toolbar>
        {tab === 'liabilities' && <form className="flex w-full gap-2 sm:w-auto" onSubmit={(e) => { e.preventDefault(); setLiabPage(1); setQuery(text.trim()) }}>
          <SearchBox className="flex-1 sm:w-64" value={text} onChange={setText} placeholder="Search partner name…" />
          <Button variant="primary" type="submit" className="shrink-0"><Search size={15} /> Search</Button>
        </form>}
        <SearchBox className="w-full sm:w-72" value={partnerFilter} onChange={(v) => { setPartnerFilter(v); setLiabPage(1); setTxPage(1) }} placeholder="Filter by Partner UUID…" />
        {tab !== 'liabilities' && <>
          <Field label="From (IST)" type="date" max={todayIst()} value={from} onChange={(e) => { setFrom(e.target.value); setTxPage(1) }} />
          <Field label="To (IST)" type="date" max={todayIst()} value={to} onChange={(e) => { setTo(e.target.value); setTxPage(1) }} />
        </>}
      </Toolbar>
      {invalidPartner && <p role="alert" className="border-b border-line bg-red-50/70 px-4 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">Enter a complete valid UUID for Partner ID.</p>}

      {tab === 'liabilities' ? <>
        <Table
          rows={liabResult.data.map((row) => ({ ...row, id: row.partnerId }))}
          pageSize={Infinity}
          loading={liabLoading}
          loadingLabel="Loading cash liabilities…"
          empty="No COD liabilities found."
          columns={[
            {
              key: 'partnerName',
              label: 'Partner',
              render: (row) => <div>
                <strong className="flex items-center gap-2 font-semibold text-ink">
                  <Coins size={14} className="shrink-0 text-accent" aria-hidden="true" />
                  <span>{row.partnerName || 'Delivery partner'}</span>
                </strong>
                <span className="font-mono text-xs text-muted">{row.partnerId}</span>
              </div>,
            },
            { key: 'todayCollectedPaise', label: 'Today collected', render: (row) => <span className="tabular-nums">{formatPaise(row.todayCollectedPaise)}</span> },
            { key: 'totalCollectedPaise', label: 'Total collected', render: (row) => <span className="tabular-nums">{formatPaise(row.totalCollectedPaise)}</span> },
            { key: 'totalHandedOverPaise', label: 'Handed over', render: (row) => <span className="tabular-nums">{formatPaise(row.totalHandedOverPaise)}</span> },
            {
              key: 'outstandingLiabilityPaise',
              label: 'Outstanding',
              render: (row) => <strong className="tabular-nums text-ink">{formatPaise(row.outstandingLiabilityPaise)}</strong>,
            },
            {
              key: 'actions',
              label: 'Actions',
              align: 'right',
              render: (row) => <Button size="sm" onClick={() => setSelectedPartner(row)}>Manage / Handover</Button>,
            },
          ]}
        />
        <PaginationBar page={liabResult.meta.page} pageSize={liabResult.meta.pageSize} total={liabResult.meta.total} loading={liabLoading} onPageChange={setLiabPage} />
      </> : <>
        <Table
          rows={txResult.data}
          pageSize={Infinity}
          loading={txLoading}
          loadingLabel={`Loading ${tab}…`}
          empty={`No COD ${tab} found.`}
          columns={[
            { key: 'at', label: 'Time (IST)', render: (row) => formatIstDateTime(row.at) },
            { key: 'partnerId', label: 'Partner ID', render: (row) => <span className="font-mono text-xs">{row.partnerId}</span> },
            { key: 'type', label: 'Type', render: (row) => <Badge tone={row.type === 'HANDOVER' ? 'green' : 'amber'}>{row.type}</Badge> },
            { key: 'amountPaise', label: 'Amount', render: (row) => <strong className="tabular-nums text-ink">{formatPaise(row.amountPaise)}</strong> },
            {
              key: 'reference',
              label: 'Reference & remarks',
              render: (row) => <div className="max-w-xs space-y-0.5 text-xs">
                {row.reference && <span className="block font-mono font-semibold text-ink">{row.reference}</span>}
                {row.orderId && <span className="block font-mono text-muted">Order: {row.orderId}</span>}
                {row.remarks && <span className="block text-muted">{row.remarks}</span>}
                {!row.reference && !row.orderId && !row.remarks && <span className="text-muted">—</span>}
              </div>,
            },
          ]}
        />
        <PaginationBar page={txResult.meta.page} pageSize={txResult.meta.pageSize} total={txResult.meta.total} loading={txLoading} onPageChange={setTxPage} />
      </>}
    </section>

    {selectedPartner && <PartnerCashModal
      partner={selectedPartner}
      onHandoverRecorded={() => { loadLiabilities({ silent: true }); loadLedger({ silent: true }) }}
      onClose={() => setSelectedPartner(null)}
    />}
  </>
}
