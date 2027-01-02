import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { History, Pencil, Plus, RefreshCw, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { Badge, Button, Checkbox, ConfirmDialog, Details, Dialog, Field, Filter, Form, PageHeader, SelectField, Table, Toolbar } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { createIncentive, listIncentiveHistory, listIncentives, updateIncentive } from './deliveryFinance.service'
import { ErrorAlert, PaginationBar, formatIstDateTime, formatMinuteIst, formatPaise, istDateTimeLocalToIso, paiseToRupeesInput, parseRupeesToPaise, toIstDateTimeLocal, todayIst } from './financeUtils'

const RULE_TYPES = [
  { id: 'PEAK_HOURS', name: 'Peak hours' },
  { id: 'ORDER_VOLUME', name: 'Order volume' },
  { id: 'CAMPAIGN', name: 'Campaign' },
]

const VOLUME_PERIODS = [
  { id: 'DAY', name: 'Daily (DAY)' },
  { id: 'WEEK', name: 'Weekly (WEEK)' },
  { id: 'MONTH', name: 'Monthly (MONTH)' },
]

function formatRuleCondition(rule) {
  if (!rule) return '—'
  if (rule.type === 'PEAK_HOURS') {
    const overnight = Number(rule.endMinuteIst) < Number(rule.startMinuteIst) ? ' · Overnight' : ''
    return `${formatMinuteIst(rule.startMinuteIst)} – ${formatMinuteIst(rule.endMinuteIst)}${overnight} · Min ${rule.minPickupStops} stop(s)`
  }
  if (rule.type === 'ORDER_VOLUME') {
    return `${rule.minimumOrders} orders / ${rule.period} · Min ${rule.minPickupStops} stop(s)`
  }
  return `Min ${rule.minPickupStops} pickup stop(s)`
}

function IncentiveForm({ item, onSaved, onClose }) {
  const isEditing = Boolean(item?.id)
  const existingRule = item?.rule || {}
  const defaultStart = existingRule.startsAt ? toIstDateTimeLocal(existingRule.startsAt) : `${todayIst()}T00:00`
  const defaultEnd = existingRule.endsAt ? toIstDateTimeLocal(existingRule.endsAt) : `${todayIst()}T23:59`

  const [type, setType] = useState(existingRule.type || 'PEAK_HOURS')
  const [period, setPeriod] = useState(existingRule.period || 'DAY')
  const [startMinuteIst, setStartMinuteIst] = useState(String(existingRule.startMinuteIst ?? 1080))
  const [endMinuteIst, setEndMinuteIst] = useState(String(existingRule.endMinuteIst ?? 1320))
  const requestIdRef = useRef(item?.id ? null : crypto.randomUUID())

  return <Form
    onClose={onClose}
    label={isEditing ? 'Save rule' : 'Create incentive'}
    submitVariant="success"
    success={isEditing ? 'Incentive updated' : 'Incentive created'}
    onSave={async (values) => {
      const name = values.get('name')?.trim()
      if (!name || name.length > 120) throw new Error('Incentive name must be 1–120 characters.')

      const amountPaise = parseRupeesToPaise(values.get('amountRupees'), {
        minPaise: 1,
        maxPaise: 2147483647,
        label: 'Incentive bonus',
      })
      const minPickupStops = Number(values.get('minPickupStops'))
      if (!Number.isInteger(minPickupStops) || minPickupStops < 1 || minPickupStops > 100) {
        throw new Error('Minimum pickup stops must be an integer between 1 and 100.')
      }

      const startsAt = istDateTimeLocalToIso(values.get('startsAt'))
      const endsAt = istDateTimeLocalToIso(values.get('endsAt'))
      if (!startsAt || !endsAt) throw new Error('Provide start and end date/time (IST).')
      if (Date.parse(startsAt) >= Date.parse(endsAt)) {
        throw new Error('End date/time must be after the start date/time.')
      }

      const rule = {
        name,
        type,
        active: values.has('active'),
        amountPaise,
        startsAt,
        endsAt,
        minPickupStops,
      }

      if (type === 'PEAK_HOURS') {
        const startMin = Number(startMinuteIst)
        const endMin = Number(endMinuteIst)
        if (!Number.isInteger(startMin) || startMin < 0 || startMin > 1439) {
          throw new Error('Start minute (IST) must be an integer between 0 and 1439.')
        }
        if (!Number.isInteger(endMin) || endMin < 0 || endMin > 1440) {
          throw new Error('End minute (IST) must be an integer between 0 and 1440.')
        }
        if (startMin === endMin) {
          throw new Error('Peak hours start and end minutes must differ.')
        }
        rule.startMinuteIst = startMin
        rule.endMinuteIst = endMin
      }

      if (type === 'ORDER_VOLUME') {
        const minimumOrders = Number(values.get('minimumOrders'))
        if (!Number.isInteger(minimumOrders) || minimumOrders < 1 || minimumOrders > 10000) {
          throw new Error('Minimum orders must be an integer between 1 and 10,000.')
        }
        rule.minimumOrders = minimumOrders
        rule.period = period
      }

      if (isEditing) {
        await updateIncentive(item.id, { expectedVersion: item.version, rule })
      } else {
        await createIncentive({ requestId: requestIdRef.current, rule })
      }
      await onSaved()
      onClose()
    }}
  >
    <Field full label="Incentive name" name="name" required maxLength={120} placeholder="e.g. Evening peak" defaultValue={existingRule.name || ''} />
    <SelectField label="Incentive type" value={type} disabled={isEditing} options={RULE_TYPES} onChange={(e) => setType(e.target.value)} />
    <Field label="Bonus amount (₹)" name="amountRupees" type="number" min="0.01" max="21474836.47" step="0.01" required
      defaultValue={paiseToRupeesInput(existingRule.amountPaise) || '5'} />
    <Field label="Starts at (IST)" name="startsAt" type="datetime-local" required defaultValue={defaultStart} />
    <Field label="Ends at (IST)" name="endsAt" type="datetime-local" required defaultValue={defaultEnd} />
    <Field label="Minimum pickup stops (1–100)" name="minPickupStops" type="number" min="1" max="100" step="1" required
      defaultValue={existingRule.minPickupStops ?? 1} />
    <div className="self-end rounded-xl border border-line bg-surface-2 px-3.5 py-1">
      <Checkbox label="Rule active" name="active" defaultChecked={existingRule.active ?? true} />
    </div>

    {type === 'PEAK_HOURS' && <div className="grid gap-4 rounded-xl border border-line bg-surface-2 p-3.5 sm:col-span-2 sm:grid-cols-2">
      <div>
        <Field label={`Start minute IST (0–1439) · ${formatMinuteIst(startMinuteIst)}`} type="number" min="0" max="1439" step="1" required
          value={startMinuteIst} onChange={(e) => setStartMinuteIst(e.target.value)} />
      </div>
      <div>
        <Field label={`End minute IST (0–1440) · ${formatMinuteIst(endMinuteIst)}`} type="number" min="0" max="1440" step="1" required
          value={endMinuteIst} onChange={(e) => setEndMinuteIst(e.target.value)} />
      </div>
      <p className="text-xs text-muted sm:col-span-2">
        Example: 1080 to 1320 is 6:00 PM – 10:00 PM IST. Overnight windows (e.g. 1320 to 180) are supported.
      </p>
    </div>}

    {type === 'ORDER_VOLUME' && <div className="grid gap-4 rounded-xl border border-line bg-surface-2 p-3.5 sm:col-span-2 sm:grid-cols-2">
      <Field label="Minimum orders (1–10,000)" name="minimumOrders" type="number" min="1" max="10000" step="1" required
        defaultValue={existingRule.minimumOrders ?? 10} />
      <SelectField label="Reporting period" value={period} disabled={isEditing} options={VOLUME_PERIODS}
        onChange={(e) => setPeriod(e.target.value)} />
      <p className="text-xs text-muted sm:col-span-2">Volume incentives are credited once per partner, rule and reporting period.</p>
    </div>}
  </Form>
}

function IncentiveHistoryModal({ item, onClose }) {
  const [page, setPage] = useState(1)
  const [result, setResult] = useState({ data: [], meta: { page: 1, pageSize: 10, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await listIncentiveHistory(item.id, { page, pageSize: 10 })
      setResult({
        data: Array.isArray(response.data) ? response.data : [],
        meta: response.meta || { page, pageSize: 10, total: 0 },
      })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setLoading(false)
    }
  }, [item.id, page])

  useEffect(() => { load() }, [load])
  useRealtimeRefresh(['delivery-incentives'], load)

  return <Dialog title={`History · ${item.rule?.name || item.id}`} onClose={onClose} wide>
    <ErrorAlert message={error} onRetry={load} />
    <div className="overflow-hidden rounded-xl border border-line">
      <Table
        rows={result.data.map((entry) => ({ ...entry, id: `${entry.version}-${entry.at}` }))}
        pageSize={Infinity}
        loading={loading}
        loadingLabel="Loading rule history…"
        empty="No history entries found."
        columns={[
          { key: 'version', label: 'Version', render: (row) => <Badge tone="blue">v{row.version}</Badge> },
          { key: 'at', label: 'Updated (IST)', render: (row) => formatIstDateTime(row.at) },
          { key: 'status', label: 'Status', render: (row) => <Badge tone={row.rule?.active ? 'green' : 'neutral'}>{row.rule?.active ? 'Active' : 'Inactive'}</Badge> },
          { key: 'amount', label: 'Bonus', render: (row) => formatPaise(row.rule?.amountPaise) },
          { key: 'condition', label: 'Rule', render: (row) => <span className="text-xs text-muted">{formatRuleCondition(row.rule)}</span> },
        ]}
      />
      <PaginationBar page={result.meta.page} pageSize={result.meta.pageSize} total={result.meta.total} loading={loading} onPageChange={setPage} />
    </div>
  </Dialog>
}

export default function IncentivesPage() {
  const [page, setPage] = useState(1)
  const [activeFilter, setActiveFilter] = useState('')
  const [result, setResult] = useState({ data: [], meta: { page: 1, pageSize: 20, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null)
  const [toggling, setToggling] = useState(null)
  const [historyItem, setHistoryItem] = useState(null)

  const load = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const response = await listIncentives({
        page,
        pageSize: 20,
        active: activeFilter || undefined,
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
  }, [page, activeFilter])

  useEffect(() => { load() }, [load])
  useRealtimeRefresh(['delivery-incentives'], () => load({ silent: true }))

  const activeOnPage = useMemo(() => result.data.filter((item) => item.rule?.active).length, [result.data])

  return <>
    <PageHeader
      title="Incentives"
      description="Manage peak-hour bonuses, volume milestones and campaign incentives (maximum 50 active rules)."
      action={<div className="flex flex-wrap gap-2">
        <Button disabled={loading} onClick={() => load()}>
          <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
        </Button>
        <Button variant="primary" onClick={() => setEditing({})}><Plus size={16} /> Add incentive</Button>
      </div>}
    />

    <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
      <div className="panel border-t-[3px] border-t-sky-500 p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Matching rules</p>
        <strong className="mt-2 block text-2xl font-extrabold tabular-nums text-ink">{result.meta.total}</strong>
      </div>
      <div className="panel border-t-[3px] border-t-emerald-500 p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Active on current page</p>
        <strong className="mt-2 block text-2xl font-extrabold tabular-nums text-ink">{activeOnPage}</strong>
      </div>
      <div className="panel border-t-[3px] border-t-orange-500 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Stacking &amp; limit</p>
          <Sparkles size={15} className="text-accent" aria-hidden="true" />
        </div>
        <strong className="mt-2 block text-sm font-bold text-ink">Up to 50 active rules stack</strong>
      </div>
    </div>

    <ErrorAlert message={error} onRetry={() => load()} />

    <section className="panel overflow-hidden">
      <Toolbar>
        <Filter
          label="All rule statuses"
          value={activeFilter}
          onChange={(val) => { setActiveFilter(val); setPage(1) }}
          options={[{ id: 'true', name: 'Active only' }, { id: 'false', name: 'Inactive only' }]}
        />
      </Toolbar>
      <Table
        rows={result.data}
        pageSize={Infinity}
        loading={loading}
        loadingLabel="Loading incentives…"
        empty="No incentive rules found."
        columns={[
          {
            key: 'name',
            label: 'Rule',
            render: (row) => <div className="space-y-0.5">
              <strong className="block font-semibold text-ink">{row.rule?.name}</strong>
              <span className="block text-xs text-muted">{formatRuleCondition(row.rule)}</span>
            </div>,
          },
          { key: 'type', label: 'Type', render: (row) => <Badge dot={false}>{row.rule?.type}</Badge> },
          { key: 'amountPaise', label: 'Bonus', render: (row) => <span className="font-semibold tabular-nums text-ink">{formatPaise(row.rule?.amountPaise)}</span> },
          {
            key: 'window',
            label: 'Schedule (IST)',
            render: (row) => <div className="text-xs text-muted">
              <span className="block text-ink">{formatIstDateTime(row.rule?.startsAt)}</span>
              <span>to {formatIstDateTime(row.rule?.endsAt)}</span>
            </div>,
          },
          { key: 'active', label: 'Status', render: (row) => <Badge tone={row.rule?.active ? 'green' : 'neutral'}>{row.rule?.active ? 'Active' : 'Inactive'}</Badge> },
          {
            key: 'actions',
            label: 'Actions',
            align: 'right',
            render: (row) => <div className="flex flex-wrap justify-end gap-1.5 md:flex-nowrap">
              <Button size="sm" variant="ghost" className="px-2" aria-label={`Edit ${row.rule?.name}`} title="Edit" onClick={() => setEditing(row)}>
                <Pencil size={14} />
              </Button>
              <Button size="sm" variant="ghost" className="px-2" aria-label={`History for ${row.rule?.name}`} title="History" onClick={() => setHistoryItem(row)}>
                <History size={14} />
              </Button>
              <Button size="sm" variant={row.rule?.active ? 'danger' : 'success'} onClick={() => setToggling(row)}>
                {row.rule?.active ? 'Deactivate' : 'Activate'}
              </Button>
            </div>,
          },
        ]}
      />
      <PaginationBar page={result.meta.page} pageSize={result.meta.pageSize} total={result.meta.total} loading={loading} onPageChange={setPage} />
    </section>

    {editing && <Dialog wide title={editing.id ? `Edit incentive · v${editing.version}` : 'Add delivery incentive'} onClose={() => setEditing(null)}>
      <IncentiveForm item={editing} onSaved={() => load()} onClose={() => setEditing(null)} />
    </Dialog>}

    {toggling && <ConfirmDialog
      title={toggling.rule?.active ? 'Deactivate incentive?' : 'Activate incentive?'}
      message={`${toggling.rule?.active ? 'Disable' : 'Enable'} "${toggling.rule?.name}" (v${toggling.version})?`}
      action={toggling.rule?.active ? 'Deactivate' : 'Activate'}
      variant={toggling.rule?.active ? 'danger' : 'success'}
      onClose={() => setToggling(null)}
      onConfirm={async () => {
        await updateIncentive(toggling.id, {
          expectedVersion: toggling.version,
          rule: { ...toggling.rule, active: !toggling.rule?.active },
        })
        toast.success(toggling.rule?.active ? 'Incentive deactivated' : 'Incentive activated')
        load()
      }}
    />}

    {historyItem && <IncentiveHistoryModal item={historyItem} onClose={() => setHistoryItem(null)} />}
  </>
}
