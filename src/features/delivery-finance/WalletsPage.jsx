import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, ArrowDownCircle, ArrowUpCircle, RefreshCw, Search, Wallet } from 'lucide-react'
import toast from 'react-hot-toast'
import Tabs from '../../components/Tabs'
import { Badge, Button, ConfirmDialog, Details, Dialog, Field, Filter, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { createWalletAdjustment, getWallet, listWalletTransactions, listWallets } from './deliveryFinance.service'
import { ErrorAlert, PaginationBar, formatIstDateTime, formatPaise, isUuid, parseRupeesToPaise, todayIst } from './financeUtils'

const TX_TYPES = [
  'DELIVERY_EARNINGS',
  'DELIVERY_INCENTIVE',
  'ADMIN_CREDIT',
  'ADMIN_DEBIT',
  'SETTLEMENT_RESERVATION',
  'SETTLEMENT_COMPLETED',
  'SETTLEMENT_REVERSAL',
]

function WalletDetailModal({ partnerSummary, onChanged, onClose }) {
  const partnerId = partnerSummary.partnerId
  const [tab, setTab] = useState('overview')
  const [wallet, setWallet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [txPage, setTxPage] = useState(1)
  const [txType, setTxType] = useState('')
  const [txFrom, setTxFrom] = useState('')
  const [txTo, setTxTo] = useState('')
  const [txResult, setTxResult] = useState({ data: [], meta: { page: 1, pageSize: 20, total: 0 } })
  const [txLoading, setTxLoading] = useState(true)

  const [adjType, setAdjType] = useState('ADMIN_CREDIT')
  const [adjAmount, setAdjAmount] = useState('')
  const [adjReason, setAdjReason] = useState('')
  const [adjError, setAdjError] = useState('')
  const [confirmAdj, setConfirmAdj] = useState(null)
  const requestIdRef = useRef({ key: '', id: '' })

  const loadWallet = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setLoading(true)
      setError('')
    }
    try {
      const data = await getWallet(partnerId)
      setWallet(data)
      setError('')
    } catch (failure) {
      if (!silent) setError(failure.message)
    } finally {
      if (!silent) setLoading(false)
    }
  }, [partnerId])

  const loadTransactions = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setTxLoading(true)
    try {
      const response = await listWalletTransactions(partnerId, {
        page: txPage,
        pageSize: 20,
        type: txType || undefined,
        from: txFrom || undefined,
        to: txTo || undefined,
      })
      setTxResult({
        data: Array.isArray(response.data) ? response.data : [],
        meta: response.meta || { page: txPage, pageSize: 20, total: 0 },
      })
    } catch (failure) {
      if (!silent) toast.error(failure.message)
    } finally {
      if (!silent) setTxLoading(false)
    }
  }, [partnerId, txPage, txType, txFrom, txTo])

  useEffect(() => { loadWallet() }, [loadWallet])
  useEffect(() => { loadTransactions() }, [loadTransactions])

  useRealtimeRefresh(['delivery-wallet'], () => {
    loadWallet({ silent: true })
    loadTransactions({ silent: true })
  })

  function prepareAdjustment(event) {
    event.preventDefault()
    setAdjError('')
    try {
      const amountPaise = parseRupeesToPaise(adjAmount, { minPaise: 1, maxPaise: 2147483647, label: 'Adjustment amount' })
      const reason = adjReason.trim()
      if (!reason || reason.length > 500) {
        throw new Error('Reason is required (1–500 characters).')
      }
      const key = `${partnerId}|${adjType}|${amountPaise}|${reason}`
      if (requestIdRef.current.key !== key) {
        requestIdRef.current = { key, id: crypto.randomUUID() }
      }
      setConfirmAdj({
        requestId: requestIdRef.current.id,
        type: adjType,
        amountPaise,
        reason,
      })
    } catch (failure) {
      setAdjError(failure.message)
    }
  }

  return <Dialog title={`Wallet · ${partnerSummary.partnerName || partnerId}`} onClose={onClose} wide>
    <Tabs items={[['overview', 'Balances'], ['transactions', 'Transactions'], ['adjust', 'Audited adjustment']]} value={tab} onChange={setTab} label="Wallet views" />

    <ErrorAlert message={error} onRetry={loadWallet} />

    {tab === 'overview' && (loading && !wallet ? <p className="text-sm text-muted">Loading wallet summary…</p> : wallet && <div className="space-y-4">
      {wallet.pendingEarningsPaise === null && <div role="status" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs font-medium text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
        <AlertCircle size={15} className="mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          Pending earnings amount is unknown until {wallet.pendingVerificationOrders ?? 0} pending order(s) complete distance/waiting verification.
        </span>
      </div>}
      <Details entries={[
        ['Partner ID', wallet.partnerId],
        ['Available balance', <strong className="font-bold text-ink">{formatPaise(wallet.availableBalancePaise)}</strong>],
        ['Pending earnings', wallet.pendingEarningsPaise === null
          ? <Badge tone="yellow">Pending verification ({wallet.pendingVerificationOrders ?? 0} orders)</Badge>
          : formatPaise(wallet.pendingEarningsPaise)],
        ['Pending verification orders', String(wallet.pendingVerificationOrders ?? 0)],
        ['Pending settlement', formatPaise(wallet.pendingSettlementPaise)],
        ['Total settled', formatPaise(wallet.totalSettledPaise)],
        ['Today earnings (IST)', formatPaise(wallet.todayEarningsPaise)],
        ['Week earnings (IST)', formatPaise(wallet.weekEarningsPaise)],
        ['Month earnings (IST)', formatPaise(wallet.monthEarningsPaise)],
        ['Lifetime earnings', formatPaise(wallet.lifetimeEarningsPaise)],
      ]} />
    </div>)}

    {tab === 'transactions' && <div className="space-y-3">
      <div className="flex flex-wrap items-end gap-2">
        <Filter label="All types" value={txType} onChange={(val) => { setTxType(val); setTxPage(1) }}
          options={TX_TYPES.map((id) => ({ id, name: id.replaceAll('_', ' ') }))} />
        <Field label="From (IST)" type="date" max={todayIst()} value={txFrom} onChange={(e) => { setTxFrom(e.target.value); setTxPage(1) }} />
        <Field label="To (IST)" type="date" max={todayIst()} value={txTo} onChange={(e) => { setTxTo(e.target.value); setTxPage(1) }} />
      </div>
      <div className="overflow-hidden rounded-xl border border-line">
        <Table
          rows={txResult.data}
          pageSize={Infinity}
          loading={txLoading}
          loadingLabel="Loading transactions…"
          empty="No wallet transactions found."
          columns={[
            { key: 'at', label: 'Time (IST)', render: (row) => formatIstDateTime(row.at) },
            { key: 'type', label: 'Type', render: (row) => <Badge dot={false}>{row.type}</Badge> },
            { key: 'amountPaise', label: 'Amount', render: (row) => <span className="font-semibold tabular-nums text-ink">{formatPaise(row.amountPaise, { signed: true })}</span> },
            {
              key: 'reason',
              label: 'Details',
              render: (row) => <div className="max-w-xs space-y-0.5 text-xs">
                {row.reason && <p className="text-ink">{row.reason}</p>}
                {row.incentive && <p className="text-muted">Incentive v{row.incentive.version} · {row.incentive.periodKey}</p>}
                {row.orderId && <p className="font-mono text-[11px] text-muted">Order {row.orderId}</p>}
                {row.settlementId && <p className="font-mono text-[11px] text-muted">Settlement {row.settlementId}</p>}
                {!row.reason && !row.incentive && !row.orderId && !row.settlementId && <span className="text-muted">—</span>}
              </div>,
            },
          ]}
        />
        <PaginationBar page={txResult.meta.page} pageSize={txResult.meta.pageSize} total={txResult.meta.total} loading={txLoading} onPageChange={setTxPage} />
      </div>
    </div>}

    {tab === 'adjust' && <form onSubmit={prepareAdjustment} className="space-y-4">
      <p className="rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs text-muted">
        Audited adjustments record an immutable wallet ledger entry. Direct wallet balance edits are disabled.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={() => setAdjType('ADMIN_CREDIT')}
          className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm font-semibold transition-all ${adjType === 'ADMIN_CREDIT' ? 'border-emerald-600 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-[#f5f5f5]' : 'border-line bg-surface text-muted hover:text-ink'}`}>
          <ArrowUpCircle size={18} className="text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Credit (Add funds)</span>
        </button>
        <button type="button" onClick={() => setAdjType('ADMIN_DEBIT')}
          className={`flex items-center gap-2 rounded-xl border p-3 text-left text-sm font-semibold transition-all ${adjType === 'ADMIN_DEBIT' ? 'border-red-600 bg-red-50 text-red-900 dark:border-red-500 dark:bg-red-950/60 dark:text-[#f5f5f5]' : 'border-line bg-surface text-muted hover:text-ink'}`}>
          <ArrowDownCircle size={18} className="text-red-600 dark:text-red-400" aria-hidden="true" />
          <span>Debit (Deduct funds)</span>
        </button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Adjustment amount (₹)" type="number" min="0.01" max="21474836.47" step="0.01" required
          value={adjAmount} onChange={(e) => { setAdjAmount(e.target.value); setAdjError('') }} />
        <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs">
          <span className="block font-semibold text-muted">Available balance</span>
          <strong className="mt-1 block text-base font-extrabold tabular-nums text-ink">{formatPaise(wallet?.availableBalancePaise)}</strong>
        </div>
        <Field full label="Reason (required for audit, 1–500 chars)">
          <textarea className="control" rows={3} required maxLength={500} placeholder="Approved reconciliation adjustment."
            value={adjReason} onChange={(e) => { setAdjReason(e.target.value); setAdjError('') }} />
        </Field>
      </div>
      {adjError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300">{adjError}</p>}
      <div className="flex justify-end">
        <Button type="submit" variant={adjType === 'ADMIN_CREDIT' ? 'success' : 'danger'}>
          {adjType === 'ADMIN_CREDIT' ? 'Review credit' : 'Review debit'}
        </Button>
      </div>
    </form>}

    {confirmAdj && <ConfirmDialog
      title={confirmAdj.type === 'ADMIN_CREDIT' ? 'Confirm wallet credit?' : 'Confirm wallet debit?'}
      message={`Apply ${confirmAdj.type === 'ADMIN_CREDIT' ? 'credit' : 'debit'} of ${formatPaise(confirmAdj.amountPaise)} to ${partnerSummary.partnerName || partnerId}? Reason: "${confirmAdj.reason}"`}
      action={confirmAdj.type === 'ADMIN_CREDIT' ? 'Confirm credit' : 'Confirm debit'}
      variant={confirmAdj.type === 'ADMIN_CREDIT' ? 'success' : 'danger'}
      onClose={() => setConfirmAdj(null)}
      onConfirm={async () => {
        await createWalletAdjustment(partnerId, confirmAdj)
        toast.success('Wallet adjustment recorded')
        requestIdRef.current = { key: '', id: '' }
        setAdjAmount('')
        setAdjReason('')
        await Promise.all([loadWallet(), loadTransactions()])
        onChanged()
        setTab('transactions')
      }}
    />}
  </Dialog>
}

export default function WalletsPage() {
  const [page, setPage] = useState(1)
  const [text, setText] = useState('')
  const [query, setQuery] = useState('')
  const [partnerFilter, setPartnerFilter] = useState('')
  const [result, setResult] = useState({ data: [], meta: { page: 1, pageSize: 20, total: 0 } })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)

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
      const response = await listWallets({
        page,
        pageSize: 20,
        partnerId: validPartnerId,
        query: query || undefined,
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
  }, [page, query, validPartnerId, invalidPartner])

  useEffect(() => { load() }, [load])
  useRealtimeRefresh(['delivery-wallet'], () => load({ silent: true }))

  return <>
    <PageHeader
      title="Partner Wallets"
      description="View delivery partner balances, pending earnings verification, transaction ledgers and audited adjustments."
      action={<Button disabled={loading} onClick={() => load()}>
        <RefreshCw size={15} className={loading ? 'animate-spin' : ''} aria-hidden="true" /> Refresh
      </Button>}
    />

    <ErrorAlert message={error} onRetry={() => load()} />

    <section className="panel overflow-hidden">
      <Toolbar>
        <form className="flex w-full gap-2 sm:w-auto" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(text.trim()) }}>
          <SearchBox className="flex-1 sm:w-64" value={text} onChange={setText} placeholder="Search partner name…" />
          <Button variant="primary" type="submit" className="shrink-0"><Search size={15} /> Search</Button>
        </form>
        <SearchBox className="w-full sm:w-72" value={partnerFilter} onChange={(v) => { setPartnerFilter(v); setPage(1) }} placeholder="Filter by Partner UUID (optional)…" />
      </Toolbar>
      {invalidPartner && <p role="alert" className="border-b border-line bg-red-50/70 px-4 py-2 text-xs font-medium text-red-700 dark:bg-red-950/40 dark:text-red-300">Enter a complete valid UUID to filter by Partner ID.</p>}
      <Table
        rows={result.data.map((row) => ({ ...row, id: row.partnerId }))}
        pageSize={Infinity}
        loading={loading}
        loadingLabel="Loading partner wallets…"
        empty="No delivery partner wallets found."
        columns={[
          {
            key: 'partnerName',
            label: 'Partner',
            render: (row) => <div>
              <strong className="flex items-center gap-2 font-semibold text-ink">
                <Wallet size={14} className="shrink-0 text-accent" aria-hidden="true" />
                <span>{row.partnerName || 'Delivery partner'}</span>
              </strong>
              <span className="font-mono text-xs text-muted">{row.partnerId}</span>
            </div>,
          },
          { key: 'availableBalancePaise', label: 'Available balance', render: (row) => <strong className="tabular-nums text-ink">{formatPaise(row.availableBalancePaise)}</strong> },
          {
            key: 'pendingEarningsPaise',
            label: 'Pending earnings',
            render: (row) => row.pendingEarningsPaise === null
              ? <Badge tone="yellow">Pending verification{row.pendingVerificationOrders ? ` (${row.pendingVerificationOrders})` : ''}</Badge>
              : <span className="tabular-nums text-ink">{formatPaise(row.pendingEarningsPaise)}</span>,
          },
          { key: 'pendingSettlementPaise', label: 'Pending settlement', render: (row) => <span className="tabular-nums text-ink">{formatPaise(row.pendingSettlementPaise)}</span> },
          { key: 'lifetimeEarningsPaise', label: 'Lifetime earnings', render: (row) => <span className="tabular-nums text-ink">{formatPaise(row.lifetimeEarningsPaise)}</span> },
          { key: 'actions', label: 'Actions', align: 'right', render: (row) => <Button size="sm" onClick={() => setSelected(row)}>View wallet</Button> },
        ]}
      />
      <PaginationBar page={result.meta.page} pageSize={result.meta.pageSize} total={result.meta.total} loading={loading} onPageChange={setPage} />
    </section>

    {selected && <WalletDetailModal partnerSummary={selected} onChanged={() => load({ silent: true })} onClose={() => setSelected(null)} />}
  </>
}
