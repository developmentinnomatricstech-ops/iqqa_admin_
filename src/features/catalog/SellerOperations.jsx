import { useEffect, useState } from 'react'
import { Button, InlineLoader } from '../../components/ui'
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
    {error && <div className="space-y-2"><p role="alert" className="text-red-700 dark:text-red-400">{error}</p><Button onClick={() => { setError(''); retry(version + 1) }}>Retry</Button></div>}
    {!events && !error && <div className="space-y-2.5">
      <InlineLoader label="Loading activity..." />
      <div className="space-y-2" aria-hidden="true">
        {Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton h-4 w-full rounded-md" />)}
      </div>
    </div>}
    {events && <>
      <p className="text-sm">{bank ? 'Bank account ending in ' + bank.lastFour : 'No bank account saved.'}</p>
      <ul className="divide-y divide-line">{events.map((event) => <li className="py-2 text-xs" key={event.id}>
        {event.event.replaceAll('_', ' ')} · {event.actor} · {ist(event.createdAt)}
      </li>)}</ul>
    </>}
  </section>
}
