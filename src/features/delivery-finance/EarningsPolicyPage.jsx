import { useCallback, useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Clock, History, Info, RefreshCw, ShieldAlert, SlidersHorizontal } from 'lucide-react'
import toast from 'react-hot-toast'
import { Badge, Button, Checkbox, ConfirmDialog, Details, Dialog, Field, FormSkeleton, PageHeader, Table } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { getDeliveryPolicy, listDeliveryPolicyHistory, updateDeliveryPolicy } from './deliveryFinance.service'
import { ErrorAlert, PaginationBar, formatIstDateTime, formatPaise, paiseToRupeesInput, parseDecimalToScaledInt, parseRupeesToPaise } from './financeUtils'

const MAX_RATE_PAISE = 10_000_000
const MAX_DISTANCE_METERS = 5_000_000
const MAX_WAIT_SECONDS = 604_800

function PolicyRateSummary({ rates }) {
  if (!rates) return null
  return <Details entries={[
    ['Base delivery earnings', formatPaise(rates.basePaise)],
    ['Included distance', `${((rates.includedDistanceMeters ?? 0) / 1000).toFixed(2).replace(/\.00$/, '')} km (${rates.includedDistanceMeters} m)`],
    ['Additional rate per km', formatPaise(rates.distancePaisePerKm)],
    ['Additional seller pickup', formatPaise(rates.extraPickupPaise)],
    ['Free waiting per seller', `${Math.round((rates.freeWaitingSecondsPerStop ?? 0) / 60)} min (${rates.freeWaitingSecondsPerStop} s)`],
    ['Waiting charge per minute', formatPaise(rates.waitingPaisePerMinute)],
    ['Minimum earnings', formatPaise(rates.minimumPaise)],
    ['Enabled components', [
      rates.distanceEnabled && 'Distance',
      rates.pickupEnabled && 'Pickup',
      rates.waitingEnabled && 'Waiting',
      rates.incentivesEnabled && 'Incentives',
    ].filter(Boolean).join(', ') || 'None'],
  ]} />
}

function buildInitialDraft(rates) {
  return {
    baseRupees: paiseToRupeesInput(rates.basePaise),
    includedKm: String(((rates.includedDistanceMeters ?? 0) / 1000)),
    distancePerKmRupees: paiseToRupeesInput(rates.distancePaisePerKm),
    extraPickupRupees: paiseToRupeesInput(rates.extraPickupPaise),
    freeWaitingMinutes: String(Math.round(((rates.freeWaitingSecondsPerStop ?? 0) / 60) * 100) / 100),
    waitingPerMinRupees: paiseToRupeesInput(rates.waitingPaisePerMinute),
    minimumRupees: paiseToRupeesInput(rates.minimumPaise),
    distanceEnabled: Boolean(rates.distanceEnabled),
    pickupEnabled: Boolean(rates.pickupEnabled),
    waitingEnabled: Boolean(rates.waitingEnabled),
    incentivesEnabled: Boolean(rates.incentivesEnabled),
  }
}

export default function EarningsPolicyPage() {
  const [policy, setPolicy] = useState(null)
  const [draft, setDraft] = useState(null)
  const [history, setHistory] = useState({ data: [], meta: { page: 1, pageSize: 10, total: 0 } })
  const [historyPage, setHistoryPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [historyLoading, setHistoryLoading] = useState(true)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [pendingConfirm, setPendingConfirm] = useState(null)
  const [selectedHistory, setSelectedHistory] = useState(null)
  const [formKey, setFormKey] = useState(0)

  const loadPolicy = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const data = await getDeliveryPolicy()
      setPolicy(data)
      if (!silent) {
        setDraft(buildInitialDraft(data.rates))
        setFormKey((k) => k + 1)
      }
      setError('')
      return data
    } catch (failure) {
      if (!silent) setError(failure.message)
      return null
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  const loadHistory = useCallback(async (pageToLoad, { silent = false } = {}) => {
    if (!silent) setHistoryLoading(true)
    try {
      const result = await listDeliveryPolicyHistory({ page: pageToLoad, pageSize: 10 })
      setHistory({
        data: Array.isArray(result.data) ? result.data : [],
        meta: result.meta || { page: pageToLoad, pageSize: 10, total: 0 },
      })
    } catch (failure) {
      if (!silent) toast.error(failure.message)
    } finally {
      if (!silent) setHistoryLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPolicy()
  }, [loadPolicy])

  useEffect(() => {
    loadHistory(historyPage)
  }, [historyPage, loadHistory])

  useRealtimeRefresh(['delivery-earnings-policy'], () => {
    loadPolicy({ silent: true })
    loadHistory(historyPage, { silent: true })
  })

  const activeTogglesCount = useMemo(() => {
    const r = policy?.rates
    if (!r) return 0
    return [r.distanceEnabled, r.pickupEnabled, r.waitingEnabled, r.incentivesEnabled].filter(Boolean).length
  }, [policy])

  function validateForm(values) {
    const basePaise = parseRupeesToPaise(values.get('baseRupees'), { minPaise: 0, maxPaise: MAX_RATE_PAISE, label: 'Base delivery earnings' })
    const includedDistanceMeters = parseDecimalToScaledInt(values.get('includedKm'), 1000, { min: 0, max: MAX_DISTANCE_METERS, label: 'Included distance', maxDecimals: 3 })
    const distancePaisePerKm = parseRupeesToPaise(values.get('distancePerKmRupees'), { minPaise: 0, maxPaise: MAX_RATE_PAISE, label: 'Additional rate per km' })
    const extraPickupPaise = parseRupeesToPaise(values.get('extraPickupRupees'), { minPaise: 0, maxPaise: MAX_RATE_PAISE, label: 'Additional seller pickup' })
    const freeWaitingSecondsPerStop = parseDecimalToScaledInt(values.get('freeWaitingMinutes'), 60, { min: 0, max: MAX_WAIT_SECONDS, label: 'Free waiting per seller', maxDecimals: 2 })
    const waitingPaisePerMinute = parseRupeesToPaise(values.get('waitingPerMinRupees'), { minPaise: 0, maxPaise: MAX_RATE_PAISE, label: 'Waiting charge per minute' })
    const minimumPaise = parseRupeesToPaise(values.get('minimumRupees'), { minPaise: 0, maxPaise: MAX_RATE_PAISE, label: 'Minimum earnings' })

    return {
      basePaise,
      includedDistanceMeters,
      distancePaisePerKm,
      extraPickupPaise,
      freeWaitingSecondsPerStop,
      waitingPaisePerMinute,
      minimumPaise,
      distanceEnabled: values.has('distanceEnabled'),
      pickupEnabled: values.has('pickupEnabled'),
      waitingEnabled: values.has('waitingEnabled'),
      incentivesEnabled: values.has('incentivesEnabled'),
    }
  }

  async function confirmUpdate() {
    if (!pendingConfirm || !policy) return
    try {
      const updated = await updateDeliveryPolicy({
        expectedVersion: policy.version,
        rates: pendingConfirm,
      })
      setPolicy(updated)
      setDraft(buildInitialDraft(updated.rates))
      setFormKey((k) => k + 1)
      toast.success(`Policy updated to v${updated.version}`)
      loadHistory(1)
      setHistoryPage(1)
    } catch (failure) {
      if (failure.status === 409) {
        const latest = await loadPolicy({ silent: true })
        if (latest) {
          setDraft(buildInitialDraft(latest.rates))
          setFormKey((k) => k + 1)
        }
        throw new Error('Policy was updated by another admin. Loaded the latest rates (v' + (latest?.version ?? '?') + '); please review and submit again.')
      }
      throw failure
    }
  }

  return <>
    <PageHeader
      title="Earnings Configuration"
      description="Configure delivery partner payout rates, included thresholds and component toggles."
      action={<Button disabled={loading} onClick={() => { loadPolicy(); loadHistory(historyPage) }}>
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
      </Button>}
    />

    <ErrorAlert message={error} onRetry={loadPolicy} />

    {policy && <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="panel border-t-[3px] border-t-sky-500 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Active policy version</p>
          <span className="grid size-8 place-items-center rounded-xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-500/35">
            <SlidersHorizontal size={16} aria-hidden="true" />
          </span>
        </div>
        <strong className="mt-2 block text-2xl font-extrabold tabular-nums text-ink">v{policy.version}</strong>
      </div>
      <div className="panel border-t-[3px] border-t-orange-500 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Effective since (IST)</p>
          <span className="grid size-8 place-items-center rounded-xl bg-orange-50 text-orange-600 ring-1 ring-orange-200/80 dark:bg-orange-950/60 dark:text-orange-300 dark:ring-orange-500/35">
            <Clock size={16} aria-hidden="true" />
          </span>
        </div>
        <strong className="mt-2 block text-base font-bold text-ink">{formatIstDateTime(policy.effectiveAt)}</strong>
      </div>
      <div className="panel border-t-[3px] border-t-emerald-500 p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Enabled components</p>
          <span className="grid size-8 place-items-center rounded-xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-500/35">
            <CheckCircle2 size={16} aria-hidden="true" />
          </span>
        </div>
        <strong className="mt-2 block text-2xl font-extrabold tabular-nums text-ink">{activeTogglesCount} / 4</strong>
      </div>
    </div>}

    <section className="panel mb-5 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 px-4 py-3.5 sm:px-6">
        <h2 className="text-[15px] font-bold tracking-tight text-ink">Delivery earning rates</h2>
        {policy && <Badge tone="blue">Version {policy.version}</Badge>}
      </div>
      <div className="p-4 sm:p-6">
        {loading && !draft ? <FormSkeleton fields={7} label="Loading policy…" /> : draft ? <>
          <p className="mb-4 flex items-start gap-2 rounded-xl border border-accent/25 bg-accent-soft/45 px-3.5 py-2.5 text-xs font-medium text-ink dark:bg-surface-2">
            <Info size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
            <span>New rates apply to future delivery assignments only. Rates are frozen when a partner accepts an order.</span>
          </p>
          <form
            key={formKey}
            onSubmit={(event) => {
              event.preventDefault()
              setFormError('')
              try {
                const nextRates = validateForm(new FormData(event.currentTarget))
                setPendingConfirm(nextRates)
              } catch (failure) {
                setFormError(failure.message)
              }
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Base delivery earnings (₹)" name="baseRupees" type="number" min="0" max="100000" step="0.01" required defaultValue={draft.baseRupees} />
              <Field label="Minimum earnings (₹)" name="minimumRupees" type="number" min="0" max="100000" step="0.01" required defaultValue={draft.minimumRupees} />
              <Field label="Included distance (km)" name="includedKm" type="number" min="0" max="5000" step="0.001" required defaultValue={draft.includedKm} />
              <Field label="Additional rate per km (₹)" name="distancePerKmRupees" type="number" min="0" max="100000" step="0.01" required defaultValue={draft.distancePerKmRupees} />
              <Field label="Additional seller pickup (₹)" name="extraPickupRupees" type="number" min="0" max="100000" step="0.01" required defaultValue={draft.extraPickupRupees} />
              <Field label="Free waiting per seller (minutes)" name="freeWaitingMinutes" type="number" min="0" max="10080" step="0.01" required defaultValue={draft.freeWaitingMinutes} />
              <Field label="Waiting charge per minute (₹)" name="waitingPerMinRupees" type="number" min="0" max="100000" step="0.01" required defaultValue={draft.waitingPerMinRupees} />

              <div className="grid gap-2.5 sm:col-span-2 sm:grid-cols-2">
                <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-1">
                  <Checkbox label="Enable distance pay" name="distanceEnabled" defaultChecked={draft.distanceEnabled} />
                </div>
                <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-1">
                  <Checkbox label="Enable extra pickup pay" name="pickupEnabled" defaultChecked={draft.pickupEnabled} />
                </div>
                <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-1">
                  <Checkbox label="Enable waiting time pay" name="waitingEnabled" defaultChecked={draft.waitingEnabled} />
                </div>
                <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-1">
                  <Checkbox label="Enable delivery incentives" name="incentivesEnabled" defaultChecked={draft.incentivesEnabled} />
                </div>
              </div>
            </div>
            {formError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:border dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-400">{formError}</p>}
            <div className="mt-5 flex justify-end border-t border-line pt-4">
              <Button variant="success" type="submit">Update policy</Button>
            </div>
          </form>
        </> : null}
      </div>
    </section>

    <section className="panel overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 px-4 py-3.5 sm:px-6">
        <div className="flex items-center gap-2">
          <History size={16} className="text-accent" aria-hidden="true" />
          <h2 className="text-[15px] font-bold tracking-tight text-ink">Policy change history</h2>
        </div>
        <span className="text-xs font-medium text-muted">Versioned audit log</span>
      </div>
      <Table
        rows={history.data.map((item) => ({ ...item, id: `${item.version}-${item.effectiveAt}` }))}
        pageSize={Infinity}
        loading={historyLoading}
        loadingLabel="Loading policy history…"
        empty="No policy history available."
        columns={[
          { key: 'version', label: 'Version', render: (row) => <Badge tone="blue">v{row.version}</Badge> },
          { key: 'effectiveAt', label: 'Effective (IST)', render: (row) => formatIstDateTime(row.effectiveAt) },
          {
            key: 'rates',
            label: 'Summary',
            render: (row) => <span className="text-xs text-ink tabular-nums">
              Base {formatPaise(row.rates?.basePaise)} · Min {formatPaise(row.rates?.minimumPaise)} · +{formatPaise(row.rates?.distancePaisePerKm)}/km
            </span>,
          },
          { key: 'actorId', label: 'Updated by', render: (row) => <span className="font-mono text-xs text-muted">{row.actorId || 'Initial policy'}</span> },
          { key: 'actions', label: 'Actions', align: 'right', render: (row) => <Button size="sm" onClick={() => setSelectedHistory(row)}>View diff</Button> },
        ]}
      />
      <PaginationBar page={history.meta.page} pageSize={history.meta.pageSize} total={history.meta.total} loading={historyLoading} onPageChange={setHistoryPage} />
    </section>

    {pendingConfirm && <ConfirmDialog
      title={`Publish policy v${(policy?.version ?? 0) + 1}?`}
      message="This updates delivery earnings rates for all future delivery assignments. Active or previously accepted orders keep their frozen rates."
      action="Confirm update"
      variant="success"
      onClose={() => setPendingConfirm(null)}
      onConfirm={confirmUpdate}
    />}

    {selectedHistory && <Dialog title={`Policy v${selectedHistory.version}`} onClose={() => setSelectedHistory(null)} wide>
      <div className="space-y-4">
        <Details entries={[
          ['Version', `v${selectedHistory.version}`],
          ['Effective (IST)', formatIstDateTime(selectedHistory.effectiveAt)],
          ['Actor ID', selectedHistory.actorId || 'System / Initial policy'],
        ]} />
        <div>
          <h3 className="mb-2 text-sm font-bold text-ink">Published rates</h3>
          <PolicyRateSummary rates={selectedHistory.rates} />
        </div>
        <div>
          <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-ink">
            {selectedHistory.previousRates ? 'Previous rates' : <><ShieldAlert size={14} className="text-muted" /> Initial policy (no previous rates)</>}
          </h3>
          {selectedHistory.previousRates && <PolicyRateSummary rates={selectedHistory.previousRates} />}
        </div>
      </div>
    </Dialog>}
  </>
}
