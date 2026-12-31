import { useEffect, useState } from 'react'
import { Button, Details, InlineLoader } from '../../components/ui'
import { change, ist, read } from './api'

export default function SellerOperations({ seller, onChange }) {
  const [bank, setBank] = useState(null)
  const [events, setEvents] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [version, retry] = useState(0)
  useEffect(() => {
    let active = true
    Promise.all([read('sellers/' + seller.id + '/bank'), read('sellers/' + seller.id + '/activity')]).then(([account, history]) => {
      if (active) { setBank(account); setEvents(history) }
    }).catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [seller.id, version])
  async function toggle() {
    setBusy(true)
    setError('')
    try {
      const result = await change('sellers/' + seller.id + '/availability', { status: seller.operationalStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE' })
      await onChange({ ...seller, ...result })
      retry(version + 1)
    } catch (failure) { setError(failure.message) }
    finally { setBusy(false) }
  }
  return <section className="space-y-3">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div><h3 className="font-bold">Operations</h3>
        <p className="text-sm text-muted">Approval {seller.approvalStatus} · Operations {seller.operationalStatus}</p></div>
      {seller.approvalStatus === 'APPROVED' && seller.operationalStatus !== 'SUSPENDED' &&
        <Button variant={seller.operationalStatus === 'ACTIVE' ? 'danger' : 'success'} disabled={busy} onClick={toggle}>{seller.operationalStatus === 'ACTIVE' ? 'Disable operations' : 'Enable operations'}</Button>}
    </div>
    {(bank || seller.bank || seller.bankAccount || seller.bankDetails) ? (() => {
      const raw = bank ?? seller.bank ?? seller.bankAccount ?? seller.bankDetails
      const account = raw?.bankAccount ?? raw?.bankDetails ?? raw
      const holder = account.holder || account.holderName || account.accountHolder || account.accountHolderName || account.account_holder || account.account_holder_name
      const bankName = account.bank || account.bankName || account.bank_name
      const lastFour = account.lastFour || account.last4 || account.last_four || account.accountLastFour
      const ifsc = account.ifsc || account.ifscCode || account.ifsc_code
      const missingDetails = !holder && !bankName && !ifsc && Boolean(lastFour)
      return <div className="space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-[0.06em] text-muted">Bank details</h4>
        <Details entries={[
          ['Account holder', holder],
          ['Bank name', bankName],
          ['Account number', lastFour ? `•••• •••• ${lastFour}` : null],
          ['IFSC', ifsc ? String(ifsc).toUpperCase() : null],
        ]} />
        {missingDetails && <p className="text-xs text-muted">Account holder, bank name, and IFSC are not returned by the backend API for this endpoint.</p>}
      </div>
    })() : events && <p className="text-sm text-muted">No bank account saved.</p>}
    {error && <div className="space-y-2"><p role="alert" className="text-red-700 dark:text-red-400">{error}</p><Button onClick={() => { setError(''); retry(version + 1) }}>Retry</Button></div>}
    {!events && !error && <div className="space-y-2.5">
      <InlineLoader label="Loading activity..." />
      <div className="space-y-2" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-4 w-full rounded-md" />)}
      </div>
    </div>}
    {events && <ul className="divide-y divide-line">{events.map((event) => <li className="py-2 text-xs" key={event.id}>
      {event.event.replaceAll('_', ' ')} · {event.actor} · {ist(event.createdAt)}
    </li>)}</ul>}
  </section>
}
