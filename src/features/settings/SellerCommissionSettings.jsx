
import { useEffect, useState } from 'react'
import { Button, Field, Form } from '../../components/ui'
import { inr, ist } from '../catalog/api'
import { getSellerCommission, saveSellerCommission } from './settings.service'

const samplePaise = 10000

function toBasisPoints(value) {
  const text = String(value ?? '').trim()
  if (!/^\d{1,3}(\.\d{1,2})?$/.test(text)) return null
  const rate = Math.round(Number(text) * 100)
  return rate <= 10000 ? rate : null
}

export default function SellerCommissionSettings() {
  const [settings, setSettings] = useState(null)
  const [percent, setPercent] = useState('')
  const [error, setError] = useState('')
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let active = true
    getSellerCommission().then((data) => {
      if (!active) return
      setSettings(data)
      setPercent(String(data.commissionBps / 100))
    }).catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [attempt])

  const rate = toBasisPoints(percent)
  const commission = rate == null ? null : Math.floor((samplePaise * rate + 5000) / 10000)
  return <section className="panel max-w-3xl space-y-4 p-4 sm:p-6">
    <h2 className="font-bold">Seller Commission Settings</h2>
    {error ? <div className="space-y-2">
      <p role="alert">{error}</p>
      <Button onClick={() => { setError(''); retry((value) => value + 1) }}>Try again</Button>
    </div> : !settings ? <p role="status">Loading commission settings…</p> : <>
      <Form onSave={async (fields) => {
        const commissionBps = toBasisPoints(fields.get('commissionPercent'))
        if (commissionBps == null) throw new Error('Enter a percentage from 0 to 100 with up to two decimal places.')
        const saved = await saveSellerCommission(commissionBps)
        setSettings(saved)
        setPercent(String(saved.commissionBps / 100))
      }}>
        <Field label="Global commission (%)" name="commissionPercent" type="number" required min="0" max="100" step="0.01"
          value={percent} onChange={(event) => setPercent(event.target.value)} />
        <p className="self-center text-sm text-muted">Applies when new orders are placed.</p>
        {commission != null && <dl className="grid gap-2 rounded-xl border border-line p-3 text-sm sm:col-span-2 sm:grid-cols-3">
          <div><dt>Selling price</dt><dd className="font-semibold">{inr(samplePaise)}</dd></div>
          <div><dt>IQQA commission ({rate / 100}%)</dt><dd className="font-semibold">{inr(commission)}</dd></div>
          <div><dt>Estimated seller earnings</dt><dd className="font-semibold">{inr(samplePaise - commission)}</dd></div>
        </dl>}
      </Form>
      <div className="space-y-2 border-t border-line pt-3">
        <h3 className="text-sm font-semibold">Commission history</h3>
        {settings.history.length ? <ul className="space-y-1 text-sm">
          {settings.history.map((row) => <li key={row.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1">
            <span>{row.previousBps / 100}% → {row.commissionBps / 100}%</span>
            <time dateTime={row.changedAt} className="text-muted">{ist(row.changedAt)}</time>
          </li>)}
        </ul> : <p className="text-sm text-muted">No commission changes yet.</p>}
      </div>
    </>}
  </section>
}
