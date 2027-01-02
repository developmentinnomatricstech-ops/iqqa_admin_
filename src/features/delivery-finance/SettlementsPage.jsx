import { useCallback, useEffect, useState } from 'react'
import { Calendar, CheckCircle2, Eye, Landmark, RefreshCw, ShieldCheck, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import Tabs from '../../components/Tabs'
import { Button, ConfirmDialog, Details, Dialog, Field, Filter, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { getSettlement, getSettlementWeeklyReport, listSettlements, revealSettlementBank, updateSettlementStatus } from './deliveryFinance.service'
import { ErrorAlert, PaginationBar, SettlementBadge, formatIstDateTime, formatPaise, isUuid, todayIst } from './financeUtils'

function SettlementDetailModal({ settlementId, onUpdated, onClose }) {
  const [detail, setDetail] = useState(null)
  const [historyPage, setHistoryPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [revealedBank, setRevealedBank] = useState(null)
  const [revealReason, setRevealReason] = useState('')
  const [revealModal, setRevealModal] = useState(false)

  const [actionMode, setActionMode] = useState(null) // 'approve' | 'reject' | 'complete' | 'fail'
  const [reasonInput, setReasonInput] = useState('')
  const [bankRefInput, setBankRefInput] = useState('')
  const [actionBusy, setActionBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const data = await getSettlement(settlementId, { page: historyPage, pageSize: 10 })
      setDetail(data)
      setError('')
    } catch (failure) {
      if (!silent) setError(failure.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [settlementId, historyPage])

  useEffect(() => {
    setRevealedBank(null)
    return () => setRevealedBank(null)
  }, [settlementId])

  useEffect(() => { load() }, [load])
  useRealtimeRefresh(['delivery-settlements'], () => load({ silent: true }))

  async function submitTransition(event) {
    event?.preventDefault()
    if (actionBusy || !detail) return
    setActionError('')
    try {
      let payload
      if (actionMode === 'approve') {
        payload = { status: 'APPROVED' }
      } else if (actionMode === 'reject' || actionMode === 'fail') {
        const cleanReason = reasonInput.trim()
        if (!cleanReason || cleanReason.length > 500) throw new Error('Reason is required (1–500 characters).')
        payload = { status: actionMode === 'reject' ? 'REJECTED' : 'FAILED', reason: cleanReason }
      } else if (actionMode === 'complete') {
        const cleanRef = bankRefInput.trim()
        if (!cleanRef || cleanRef.length > 120) throw new Error('Bank transfer reference is required (max 120 characters).')
        payload = { status: 'COMPLETED', bankReference: cleanRef }
      }

      setActionBusy(true)
      await updateSettlementStatus(settlementId, payload)
      toast.success(`Settlement updated to ${payload.status}`)
      setActionMode(null)
      setReasonInput('')
      setBankRefInput('')
      if (payload.status !== 'APPROVED') setRevealedBank(null)
      await load()
      onUpdated()
    } catch (failure) {
      setActionError(failure.message)
    } finally {
      setActionBusy(false)
    }
  }

  return <Dialog title={`Settlement · ${settlementId}`} onClose={() => { setRevealedBank(null); onClose() }} wide>
    <ErrorAlert message={error} onRetry={load} />
    {loading && !detail ? <p className="text-sm text-muted">Loading settlement details…</p> : detail && <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <SettlementBadge status={detail.status} />
          <strong className="text-base font-extrabold tabular-nums text-ink">{formatPaise(detail.amountPaise)}</strong>
        </div>
        <div className="flex flex-wrap gap-2">
          {detail.status === 'PENDING' && <>
            <Button size="sm" variant="success" onClick={() => { setActionError(''); setActionMode('approve') }}>
              <CheckCircle2 size={14} /> Approve
            </Button>
            <Button size="sm" variant="danger" onClick={() => { setActionError(''); setReasonInput(''); setActionMode('reject') }}>
              <XCircle size={14} /> Reject
            </Button>
          </>}
          {detail.status === 'APPROVED' && <>
            <Button size="sm" variant="secondary" onClick={() => { setRevealReason(''); setRevealModal(true) }}>
              <Eye size={14} /> Reveal bank account
            </Button>
            <Button size="sm" variant="success" onClick={() => { setActionError(''); setBankRefInput(''); setActionMode('complete') }}>
              <CheckCircle2 size={14} /> Confirm bank transfer
            </Button>
            <Button size="sm" variant="danger" onClick={() => { setActionError(''); setReasonInput(''); setActionMode('fail') }}>
              <XCircle size={14} /> Mark failed
            </Button>
          </>}
        </div>
      </div>

      {detail.status === 'APPROVED' && <p className="rounded-xl border border-sky-200 bg-sky-50/70 px-3.5 py-2.5 text-xs font-medium text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-200">
        Approval reserves wallet funds and does not initiate an automatic bank payout. Complete the manual bank transfer first, then confirm with the bank reference.
      </p>}

      <Details entries={[
        ['Settlement ID', detail.id],
        ['Partner ID', detail.partnerId],
        ['Amount', formatPaise(detail.amountPaise)],
        ['Status', <SettlementBadge status={detail.status} />],
        ['Created (IST)', formatIstDateTime(detail.createdAt)],
        ['Updated (IST)', formatIstDateTime(detail.updatedAt)],
        ['Resolved (IST)', formatIstDateTime(detail.resolvedAt)],
        ['Bank reference', detail.bankReference || '—'],
        ...(detail.reason ? [['Reason', detail.reason]] : []),
      ]} />

      <section className="space-y-2">
        <h3 className="text-sm font-bold text-ink">Bank destination</h3>
        <Details entries={[
          ['Account holder', (revealedBank || detail.bankDestination)?.holder],
          ['Bank name', (revealedBank || detail.bankDestination)?.bank],
          ['IFSC', (revealedBank || detail.bankDestination)?.ifsc],
          [revealedBank ? 'Full account number (ephemeral)' : 'Account ending', revealedBank
            ? <strong className="font-mono text-ink">{revealedBank.accountNumber}</strong>
            : detail.bankDestination?.lastFour ? `•••• ${detail.bankDestination.lastFour}` : '—'],
        ]} />
      </section>

      {actionMode === 'approve' && <ConfirmDialog
        title="Approve settlement payout?"
        message={`Approve payout request of ${formatPaise(detail.amountPaise)}? Funds remain reserved until manual bank transfer is confirmed or rejected.`}
        action="Approve settlement"
        variant="success"
        onClose={() => setActionMode(null)}
        onConfirm={async () => {
          await updateSettlementStatus(settlementId, { status: 'APPROVED' })
          toast.success('Settlement approved')
          await load()
          onUpdated()
        }}
      />}

      {(actionMode === 'reject' || actionMode === 'complete' || actionMode === 'fail') && <form onSubmit={submitTransition}
        className="space-y-3 rounded-2xl border border-line bg-surface-2 p-4">
        <h4 className="text-sm font-bold text-ink">
          {actionMode === 'complete' ? 'Confirm completed manual bank transfer' : actionMode === 'reject' ? 'Reject settlement request' : 'Mark bank transfer failed'}
        </h4>
        {actionMode === 'complete' ? <Field label="Bank transfer reference (max 120 chars)" required maxLength={120} placeholder="BANK-2027-00042"
          value={bankRefInput} onChange={(e) => setBankRefInput(e.target.value)} /> :
          <Field label="Reason (1–500 chars)" required>
            <textarea className="control" rows={3} required maxLength={500}
              placeholder={actionMode === 'reject' ? 'Payout request rejected during review.' : 'Bank confirmed the manual transfer failed.'}
              value={reasonInput} onChange={(e) => setReasonInput(e.target.value)} />
          </Field>}
        {actionError && <p role="alert" className="text-sm text-red-700 dark:text-red-400">{actionError}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={() => setActionMode(null)}>Cancel</Button>
          <Button type="submit" variant={actionMode === 'complete' ? 'success' : 'danger'} disabled={actionBusy}>
            {actionBusy ? 'Saving…' : actionMode === 'complete' ? 'Confirm completed' : actionMode === 'reject' ? 'Reject settlement' : 'Mark failed'}
          </Button>
        </div>
      </form>}

      <section className="space-y-2">
        <h3 className="text-sm font-bold text-ink">Status history</h3>
        <div className="overflow-hidden rounded-xl border border-line">
          <Table
            rows={detail.history || []}
            pageSize={Infinity}
            empty="No history entries."
            columns={[
              { key: 'at', label: 'Time (IST)', render: (row) => formatIstDateTime(row.at) },
              { key: 'action', label: 'Action', render: (row) => <SettlementBadge status={row.action} /> },
              { key: 'bankReference', label: 'Bank ref / Reason', render: (row) => row.bankReference || row.reason || '—' },
              { key: 'actorId', label: 'Actor ID', render: (row) => <span className="font-mono text-xs text-muted">{row.actorId || '—'}</span> },
            ]}
          />
          {detail.historyMeta && <PaginationBar
            page={detail.historyMeta.page}
            pageSize={detail.historyMeta.pageSize}
            total={detail.historyMeta.total}
            loading={loading}
            onPageChange={setHistoryPage}
          />}
        </div>
      </section>
    </div>}

    {revealModal && <ConfirmDialog
      title="Reveal full bank account number?"
      message={<div className="space-y-3">
        <p>This action is strictly audited and rate-limited (5 reveals/minute). The full account number is held only in temporary view memory and is never persisted.</p>
        <label className="block">
          <span className="field-label">Reason (required, 1–500 chars)</span>
          <textarea className="control" rows={2} maxLength={500} placeholder="Preparing the approved manual bank transfer."
            value={revealReason} onChange={(e) => setRevealReason(e.target.value)} />
        </label>
      </div>}
      action="Reveal bank details"
      variant="primary"
      onClose={() => setRevealModal(false)}
      onConfirm={async () => {
        const clean = revealReason.trim()
        if (!clean || clean.length > 500) throw new Error('Enter a reason (1–500 characters) before revealing bank details.')
        const revealed = await revealSettlementBank(settlementId, { reason: clean })
        setRevealedBank(revealed)
        toast.success('Full bank details revealed for this view only')
      }}
    />}
  </Dialog>
}

export default function SettlementsPage() {
  const [tab, setTab] = useState('list')
  const [page, setPage] = useState(1)
  const [partnerFilter, setPartnerFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [result, setResult] = useState({ data: [], meta: { page: 1, pageSize: 20, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [weekOf, setWeekOf] = useState(todayIst)
  const [reportPage, setReportPage] = useState(1)
  const [report, setReport] = useState({ data: [], meta: { page: 1, pageSize: 20, total: 0, completedAmountPaise: '0' } })
  const [reportLoading, setReportLoading] = useState(false)
  const [reportError, setReportError] = useState('')

  const [selectedId, setSelectedId] = useState(null)

  const trimmedPartner = partnerFilter.trim()
  const validPartnerId = trimmedPartner && isUuid(trimmedPartner) ? trimmedPartner : undefined
  const invalidPartner = Boolean(trimmedPartner && !validPartnerId)

  const loadList = useCallback(async ({ silent = false } = {}) => {
    if (invalidPartner) return
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const response = await listSettlements({
        page,
        pageSize: 20,
        partnerId: validPartnerId,
        status: statusFilter || undefined,
        from: from || undefined,
        to: to || undefined,
      })
      setResult({
        data: Array.isArray(response.data) ? response.data : [],
        meta: response.meta || { page, pageSize: 20, total: 0 },
      })
      setError('')
    } catch (failure) {
      if (!silent) setError(failure.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [page, validPartnerId, invalidPartner, statusFilter, from, to])

  const loadReport = useCallback(async ({ silent = false } = {}) => {
    if (tab !== 'report' || invalidPartner) return
    if (!silent) {
      setReportLoading(true)
      setReportError('')
    }
    try {
      const response = await getSettlementWeeklyReport({
        weekOf,
        page: reportPage,
        pageSize: 20,
        partnerId: validPartnerId,
      })
      setReport({
        data: Array.isArray(response.data) ? response.data : [],
        meta: response.meta || { page: reportPage, pageSize: 20, total: 0, completedAmountPaise: '0' },
      })
      setReportError('')
    } catch (failure) {
      if (!silent) setReportError(failure.message)
    } finally {
      if (!silent) setReportLoading(false)
    }
  }, [tab, weekOf, reportPage, validPartnerId, invalidPartner])

  useEffect(() => { loadList() }, [loadList])
  useEffect(() => { loadReport() }, [loadReport])

  useRealtimeRefresh(['delivery-settlements'], () => {
    loadList({ silent: true })
    loadReport({ silent: true })
  })

  return <>
    <PageHeader
      title="Settlements & Reports"
      description="Review delivery partner payout requests, manage manual bank transfers and view weekly IST settlement reports."
      action={<Button disabled={loading || reportLoading} onClick={() => { loadList(); loadReport() }}>
        <RefreshCw size={15} className={(loading || reportLoading) ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
      </Button>}
    />

    <Tabs
      items={[['list', 'Settlement requests'], ['report', 'Weekly IST report']]}
      value={tab}
      onChange={setTab}
      label="Settlement views"
    />

    <ErrorAlert message={tab === 'list' ? error : reportError} onRetry={() => { loadList(); loadReport() }} />

    {tab === 'report' && <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="panel border-t-[3px] border-t-sky-500 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">IST Week window (Mon–Sun)</p>
          <Calendar size={16} className="text-sky-600 dark:text-sky-300" aria-hidden="true" />
        </div>
        <strong className="mt-2 block text-sm font-bold text-ink tabular-nums">
          {report.meta?.weekStart ? `${report.meta.weekStart} to < ${report.meta.weekEndExclusive}` : '—'}
        </strong>
      </div>
      <div className="panel border-t-[3px] border-t-emerald-500 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Completed payouts</p>
          <Landmark size={16} className="text-emerald-600 dark:text-emerald-300" aria-hidden="true" />
        </div>
        <strong className="mt-2 block text-2xl font-extrabold tabular-nums text-ink">{formatPaise(report.meta?.completedAmountPaise)}</strong>
      </div>
      <div className="panel border-t-[3px] border-t-orange-500 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Completed settlements</p>
          <ShieldCheck size={16} className="text-accent" aria-hidden="true" />
        </div>
        <strong className="mt-2 block text-2xl font-extrabold tabular-nums text-ink">{report.meta?.total ?? 0}</strong>
      </div>
    </div>}

    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox className="w-full sm:w-72" value={partnerFilter} onChange={(v) => { setPartnerFilter(v); setPage(1); setReportPage(1) }} placeholder="Filter by Partner UUID…" />
        {tab === 'list' ? <>
          <Filter
            label="All statuses"
            value={statusFilter}
            onChange={(v) => { setStatusFilter(v); setPage(1) }}
            options={['PENDING', 'APPROVED', 'COMPLETED', 'REJECTED', 'FAILED']}
          />
          <Field label="From (IST)" type="date" max={todayIst()} value={from} onChange={(e) => { setFrom(e.target.value); setPage(1) }} />
          <Field label="To (IST)" type="date" max={todayIst()} value={to} onChange={(e) => { setTo(e.target.value); setPage(1) }} />
        </> : <Field label="Any date in IST week" type="date" value={weekOf} onChange={(e) => { setWeekOf(e.target.value); setReportPage(1) }} />}
      </Toolbar>
      {invalidPartner && <p role="alert" className="border-b border-line bg-red-50/70 px-4 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">Enter a complete valid UUID for Partner ID.</p>}

      {tab === 'list' ? <>
        <Table
          rows={result.data}
          pageSize={Infinity}
          loading={loading}
          loadingLabel="Loading settlements…"
          empty="No settlement requests found."
          columns={[
            {
              key: 'id',
              label: 'Settlement',
              render: (row) => <div className="space-y-0.5">
                <span className="block font-mono text-xs font-semibold text-ink">{row.id}</span>
                <span className="block font-mono text-[11px] text-muted">Partner: {row.partnerId}</span>
              </div>,
            },
            {
              key: 'bankDestination',
              label: 'Destination',
              render: (row) => <div className="text-xs">
                <strong className="block font-semibold text-ink">{row.bankDestination?.holder || '—'}</strong>
                <span className="text-muted">
                  {[row.bankDestination?.bank, row.bankDestination?.lastFour ? `•••• ${row.bankDestination.lastFour}` : ''].filter(Boolean).join(' · ') || '—'}
                </span>
              </div>,
            },
            { key: 'amountPaise', label: 'Amount', render: (row) => <strong className="tabular-nums text-ink">{formatPaise(row.amountPaise)}</strong> },
            { key: 'status', label: 'Status', render: (row) => <SettlementBadge status={row.status} /> },
            { key: 'createdAt', label: 'Requested (IST)', render: (row) => formatIstDateTime(row.createdAt) },
            {
              key: 'actions',
              label: 'Actions',
              align: 'right',
              render: (row) => <Button size="sm" variant={row.status === 'PENDING' ? 'warning' : 'secondary'} onClick={() => setSelectedId(row.id)}>
                {row.status === 'PENDING' ? 'Review' : 'View'}
              </Button>,
            },
          ]}
        />
        <PaginationBar page={result.meta.page} pageSize={result.meta.pageSize} total={result.meta.total} loading={loading} onPageChange={setPage} />
      </> : <>
        <Table
          rows={report.data}
          pageSize={Infinity}
          loading={reportLoading}
          loadingLabel="Loading weekly settlement report…"
          empty="No completed settlements for this IST week."
          columns={[
            {
              key: 'id',
              label: 'Settlement',
              render: (row) => <div className="space-y-0.5">
                <span className="block font-mono text-xs font-semibold text-ink">{row.id}</span>
                <span className="block font-mono text-[11px] text-muted">Partner: {row.partnerId}</span>
              </div>,
            },
            { key: 'bankDestination', label: 'Account holder', render: (row) => row.bankDestination?.holder || '—' },
            { key: 'bankReference', label: 'Bank reference', render: (row) => <span className="font-mono text-xs">{row.bankReference || '—'}</span> },
            { key: 'amountPaise', label: 'Amount', render: (row) => <strong className="tabular-nums text-ink">{formatPaise(row.amountPaise)}</strong> },
            { key: 'resolvedAt', label: 'Confirmed (IST)', render: (row) => formatIstDateTime(row.resolvedAt || row.updatedAt) },
            { key: 'actions', label: 'Actions', align: 'right', render: (row) => <Button size="sm" onClick={() => setSelectedId(row.id)}>View</Button> },
          ]}
        />
        <PaginationBar page={report.meta.page} pageSize={report.meta.pageSize} total={report.meta.total} loading={reportLoading} onPageChange={setReportPage} />
      </>}
    </section>

    {selectedId && <SettlementDetailModal
      settlementId={selectedId}
      onUpdated={() => { loadList({ silent: true }); loadReport({ silent: true }) }}
      onClose={() => setSelectedId(null)}
    />}
  </>
}
