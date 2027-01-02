import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, Info, RefreshCw, Route, Timer } from 'lucide-react'
import toast from 'react-hot-toast'
import { Badge, Button, Details, Dialog, Field, Filter, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { getDeliveryEarning, listDeliveryEarnings, verifyDeliveryEarning } from './deliveryFinance.service'
import { ErrorAlert, PaginationBar, VerificationBadge, formatIstDateTime, formatPaise, isUuid, todayIst } from './financeUtils'

function EarningDetailModal({ orderId, onVerified, onClose }) {
  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const [verifyDistance, setVerifyDistance] = useState(false)
  const [meters, setMeters] = useState('')
  const [distanceRef, setDistanceRef] = useState('')
  const [distanceReason, setDistanceReason] = useState('')

  const [verifyWaiting, setVerifyWaiting] = useState(false)
  const [stopSeconds, setStopSeconds] = useState({})
  const [waitingRef, setWaitingRef] = useState('')
  const [waitingReason, setWaitingReason] = useState('')

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const data = await getDeliveryEarning(orderId)
      setDetail(data)
      if (!silent) {
        const distPending = data.distance?.status === 'PENDING_VERIFICATION'
        const waitPending = data.waiting?.status === 'PENDING_VERIFICATION'
        setVerifyDistance(distPending)
        setVerifyWaiting(waitPending)
        setMeters(data.distance?.meters != null ? String(data.distance.meters) : '')
        const initialStops = {}
        for (const storeId of data.pickupStoreIds || []) {
          const existing = (data.waiting?.stops || []).find((s) => s.storeId === storeId)
          initialStops[storeId] = existing?.seconds != null ? String(existing.seconds) : ''
        }
        setStopSeconds(initialStops)
      }
      setError('')
    } catch (failure) {
      if (!silent) setError(failure.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [orderId])

  useEffect(() => { load() }, [load])
  useRealtimeRefresh(['delivery-wallet'], () => load({ silent: true }))

  const distPending = detail?.distance?.status === 'PENDING_VERIFICATION'
  const waitPending = detail?.waiting?.status === 'PENDING_VERIFICATION'
  const hasPending = distPending || waitPending

  async function submitVerification(event) {
    event.preventDefault()
    if (submitting || !detail) return
    setSubmitError('')

    const payload = {}
    try {
      if (distPending && verifyDistance) {
        const parsedMeters = Number(meters)
        if (!Number.isInteger(parsedMeters) || parsedMeters < 0 || parsedMeters > 5_000_000) {
          throw new Error('Travelled road distance must be an integer between 0 and 5,000,000 metres.')
        }
        const ev = distanceRef.trim()
        const rs = distanceReason.trim()
        if (!ev || ev.length > 120) throw new Error('Distance evidence reference is required (max 120 chars).')
        if (!rs || rs.length > 500) throw new Error('Distance verification reason is required (1–500 chars).')
        payload.distance = { meters: parsedMeters, evidenceReference: ev, reason: rs }
      }

      if (waitPending && verifyWaiting) {
        const storeIds = detail.pickupStoreIds || []
        if (!storeIds.length) throw new Error('No verified pickup stores found for waiting verification.')
        const stops = storeIds.map((storeId) => {
          const raw = String(stopSeconds[storeId] ?? '').trim()
          if (!/^\d+$/.test(raw)) {
            throw new Error(`Enter waiting seconds (integer >= 0) for store ${storeId}.`)
          }
          const sec = Number(raw)
          if (!Number.isSafeInteger(sec) || sec < 0 || sec > 604800) {
            throw new Error(`Waiting seconds for store ${storeId} must be 0–604,800.`)
          }
          return { storeId, seconds: sec }
        })
        const ev = waitingRef.trim()
        const rs = waitingReason.trim()
        if (!ev || ev.length > 120) throw new Error('Waiting evidence reference is required (max 120 chars).')
        if (!rs || rs.length > 500) throw new Error('Waiting verification reason is required (1–500 chars).')
        payload.waiting = { stops, evidenceReference: ev, reason: rs }
      }

      if (!payload.distance && !payload.waiting) {
        throw new Error('Select at least one pending verification item to submit.')
      }

      setSubmitting(true)
      const updated = await verifyDeliveryEarning(orderId, payload)
      setDetail(updated)
      setVerifyDistance(updated.distance?.status === 'PENDING_VERIFICATION')
      setVerifyWaiting(updated.waiting?.status === 'PENDING_VERIFICATION')
      toast.success('Delivery verification saved')
      onVerified()
    } catch (failure) {
      if (failure.status === 409) {
        setSubmitError(`${failure.message} Refreshing latest record; corrections after verification require audited wallet adjustments.`)
        load({ silent: true })
      } else {
        setSubmitError(failure.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return <Dialog title={`Delivery earnings · ${orderId}`} onClose={onClose} wide>
    <ErrorAlert message={error} onRetry={load} />
    {loading && !detail ? <p className="text-sm text-muted">Loading earning breakdown…</p> : detail && <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs">
        <span className="font-semibold text-muted">Distance:</span>
        <VerificationBadge status={detail.distance?.status} />
        <span className="ml-2 font-semibold text-muted">Waiting:</span>
        <VerificationBadge status={detail.waiting?.status} />
        <Badge tone="blue">Policy v{detail.policyVersion}</Badge>
      </div>

      <Details entries={[
        ['Order ID', detail.orderId],
        ['Partner ID', detail.partnerId],
        ['Assigned (IST)', formatIstDateTime(detail.assignedAt)],
        ['Completed (IST)', formatIstDateTime(detail.completedAt)],
        ['Verified pickups', String(detail.pickupCount ?? 0)],
        ['Verified road distance', detail.distance?.meters != null ? `${detail.distance.meters} m (${(detail.distance.meters / 1000).toFixed(2)} km)` : 'Pending'],
      ]} />

      <section className="space-y-2">
        <h3 className="text-sm font-bold text-ink">Earnings breakdown</h3>
        <Details entries={[
          ['Base earnings', formatPaise(detail.breakdown?.basePaise)],
          ['Extra pickup pay', formatPaise(detail.breakdown?.extraPickupPaise)],
          ['Distance pay', formatPaise(detail.breakdown?.distancePaise)],
          ['Waiting pay', formatPaise(detail.breakdown?.waitingPaise)],
          ['Minimum top-up', formatPaise(detail.breakdown?.minimumTopUpPaise)],
          ['Delivery subtotal', formatPaise(detail.breakdown?.deliveryTotalPaise)],
          ['Incentives', formatPaise(detail.breakdown?.incentivesPaise)],
          ['Total credited / calculated', <strong className="font-extrabold text-ink">{formatPaise(detail.breakdown?.totalPaise)}</strong>],
        ]} />
      </section>

      {Array.isArray(detail.incentives) && detail.incentives.length > 0 && <section className="space-y-2">
        <h3 className="text-sm font-bold text-ink">Applied incentives ({detail.incentives.length})</h3>
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {detail.incentives.map((inc, idx) => <li key={inc.id || idx} className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-sm">
            <span className="font-medium text-ink">{inc.name || inc.rule?.name || inc.id}</span>
            <strong className="tabular-nums text-ink">{formatPaise(inc.amountPaise)}</strong>
          </li>)}
        </ul>
      </section>}

      {hasPending && <form onSubmit={submitVerification} className="space-y-4 rounded-2xl border border-line bg-surface-2 p-4">
        <div className="flex items-start gap-2 text-xs text-muted">
          <Info size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <span>Enter verified travelled road distance and per-store waiting seconds from route/arrival evidence. Conflicting edits after verification are blocked (409).</span>
        </div>

        {distPending && <div className="space-y-3 rounded-xl border border-line bg-surface p-3.5">
          <label className="flex items-center gap-2 text-sm font-bold text-ink">
            <input type="checkbox" className="size-4 accent-[#f97316]" checked={verifyDistance} onChange={(e) => setVerifyDistance(e.target.checked)} />
            <Route size={15} className="text-accent" aria-hidden="true" /> Verify travelled distance (metres)
          </label>
          {verifyDistance && <div className="grid gap-3 sm:grid-cols-2">
            <Field label={`Travelled distance (metres)${meters !== '' && Number.isFinite(Number(meters)) ? ` · ${(Number(meters) / 1000).toFixed(2)} km` : ''}`}
              type="number" min="0" max="5000000" step="1" required value={meters} onChange={(e) => setMeters(e.target.value)} />
            <Field label="Evidence reference" required maxLength={120} placeholder="OPS-ROUTE-42"
              value={distanceRef} onChange={(e) => setDistanceRef(e.target.value)} />
            <Field full label="Verification reason" required maxLength={500} placeholder="Reviewed the travelled road legs."
              value={distanceReason} onChange={(e) => setDistanceReason(e.target.value)} />
          </div>}
        </div>}

        {waitPending && <div className="space-y-3 rounded-xl border border-line bg-surface p-3.5">
          <label className="flex items-center gap-2 text-sm font-bold text-ink">
            <input type="checkbox" className="size-4 accent-[#f97316]" checked={verifyWaiting} onChange={(e) => setVerifyWaiting(e.target.checked)} />
            <Timer size={15} className="text-accent" aria-hidden="true" /> Verify pickup waiting times (seconds)
          </label>
          {verifyWaiting && <>
            <p className="text-xs text-muted">
              Every verified pickup store must be included below. Submit 0 seconds only when zero waiting is confirmed by evidence.
            </p>
            <div className="space-y-2">
              {(detail.pickupStoreIds || []).map((storeId, idx) => {
                const secVal = stopSeconds[storeId] ?? ''
                const minsLabel = secVal !== '' && /^\d+$/.test(secVal) ? ` (${(Number(secVal) / 60).toFixed(1)} min)` : ''
                return <div key={storeId} className="grid items-center gap-2 rounded-lg border border-line bg-surface-2 p-2.5 sm:grid-cols-[1fr_180px]">
                  <span className="min-w-0 break-all font-mono text-xs text-ink">Store #{idx + 1}: {storeId}</span>
                  <Field label={`Waiting seconds${minsLabel}`} type="number" min="0" max="604800" step="1" required
                    value={secVal} onChange={(e) => setStopSeconds((curr) => ({ ...curr, [storeId]: e.target.value }))} />
                </div>
              })}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Evidence reference" required maxLength={120} placeholder="OPS-PICKUPS-42"
                value={waitingRef} onChange={(e) => setWaitingRef(e.target.value)} />
              <Field label="Verification reason" required maxLength={500} placeholder="Reviewed arrival and collection times."
                value={waitingReason} onChange={(e) => setWaitingReason(e.target.value)} />
            </div>
          </>}
        </div>}

        {submitError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{submitError}</p>}

        <div className="flex justify-end">
          <Button type="submit" variant="success" disabled={submitting}>
            <CheckCircle2 size={15} aria-hidden="true" />
            {submitting ? 'Submitting verification…' : 'Submit verification'}
          </Button>
        </div>
      </form>}

      <section className="space-y-2">
        <h3 className="text-sm font-bold text-ink">Verification audit trail ({detail.verifications?.length ?? 0})</h3>
        {!detail.verifications?.length ? <p className="rounded-xl border border-line bg-surface-2 px-3.5 py-3 text-xs text-muted">No verifications recorded yet.</p> :
          <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
            {detail.verifications.map((v) => <li key={v.id} className="space-y-1 px-3.5 py-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="green">{v.type}</Badge>
                <span className="text-muted">{formatIstDateTime(v.at)}</span>
              </div>
              <p className="font-medium text-ink">{v.reason}</p>
              <p className="font-mono text-[11px] text-muted">Ref: {v.evidenceReference} · Actor: {v.actorId}</p>
            </li>)}
          </ul>}
      </section>
    </div>}
  </Dialog>
}

export default function EarningsPage() {
  const [page, setPage] = useState(1)
  const [partnerFilter, setPartnerFilter] = useState('')
  const [pendingOnly, setPendingOnly] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [result, setResult] = useState({ data: [], meta: { page: 1, pageSize: 20, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedOrderId, setSelectedOrderId] = useState(null)

  const trimmedPartner = partnerFilter.trim()
  const validPartnerId = trimmedPartner && isUuid(trimmedPartner) ? trimmedPartner : undefined
  const invalidPartner = Boolean(trimmedPartner && !validPartnerId)

  const load = useCallback(async ({ silent = false } = {}) => {
    if (invalidPartner) return
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const response = await listDeliveryEarnings({
        page,
        pageSize: 20,
        partnerId: validPartnerId,
        pending: pendingOnly || undefined,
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
  }, [page, validPartnerId, invalidPartner, pendingOnly, from, to])

  useEffect(() => { load() }, [load])
  useRealtimeRefresh(['delivery-wallet'], () => load({ silent: true }))

  return <>
    <PageHeader
      title="Earnings & Verification"
      description="Inspect per-order delivery payouts and verify travelled distance and pickup waiting times."
      action={<Button disabled={loading} onClick={() => load()}>
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
      </Button>}
    />

    <ErrorAlert message={error} onRetry={() => load()} />

    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox className="w-full sm:w-72" value={partnerFilter} onChange={(v) => { setPartnerFilter(v); setPage(1) }} placeholder="Filter by Partner UUID…" />
        <Filter
          label="All verification states"
          value={pendingOnly}
          onChange={(v) => { setPendingOnly(v); setPage(1) }}
          options={[{ id: 'true', name: 'Pending verification only' }]}
        />
        <Field label="From (IST)" type="date" max={todayIst()} value={from} onChange={(e) => { setFrom(e.target.value); setPage(1) }} />
        <Field label="To (IST)" type="date" max={todayIst()} value={to} onChange={(e) => { setTo(e.target.value); setPage(1) }} />
      </Toolbar>
      {invalidPartner && <p role="alert" className="border-b border-line bg-red-50/70 px-4 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">Enter a complete valid UUID for Partner ID.</p>}
      <Table
        rows={result.data.map((row) => ({ ...row, id: row.orderId }))}
        pageSize={Infinity}
        loading={loading}
        loadingLabel="Loading delivery earnings…"
        empty="No delivery earnings records match your filters."
        columns={[
          {
            key: 'orderId',
            label: 'Order & Partner',
            render: (row) => <div className="space-y-0.5">
              <span className="block font-mono text-xs font-semibold text-ink">{row.orderId}</span>
              <span className="block font-mono text-[11px] text-muted">Partner: {row.partnerId}</span>
            </div>,
          },
          { key: 'completedAt', label: 'Completed (IST)', render: (row) => formatIstDateTime(row.completedAt) },
          { key: 'pickupCount', label: 'Pickups', render: (row) => <span className="tabular-nums">{row.pickupCount}</span> },
          { key: 'distanceStatus', label: 'Distance', render: (row) => <VerificationBadge status={row.distanceStatus} /> },
          { key: 'waitingStatus', label: 'Waiting', render: (row) => <VerificationBadge status={row.waitingStatus} /> },
          {
            key: 'totalPaise',
            label: 'Total',
            render: (row) => <div className="tabular-nums">
              <strong className="block text-ink">{formatPaise(row.totalPaise)}</strong>
              <span className="text-[11px] text-muted">Inc: {formatPaise(row.incentivesPaise)}</span>
            </div>,
          },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (row) => {
              const needsVerify = row.distanceStatus === 'PENDING_VERIFICATION' || row.waitingStatus === 'PENDING_VERIFICATION'
              return <Button size="sm" variant={needsVerify ? 'warning' : 'secondary'} onClick={() => setSelectedOrderId(row.orderId)}>
                {needsVerify ? 'Verify' : 'View'}
              </Button>
            },
          },
        ]}
      />
      <PaginationBar page={result.meta.page} pageSize={result.meta.pageSize} total={result.meta.total} loading={loading} onPageChange={setPage} />
    </section>

    {selectedOrderId && <EarningDetailModal orderId={selectedOrderId} onVerified={() => load({ silent: true })} onClose={() => setSelectedOrderId(null)} />}
  </>
}
