import { useEffect, useState } from 'react'
import { CreditCard } from 'lucide-react'
import { Button, Checkbox, Form, FormSkeleton } from '../../components/ui'
import { getCheckoutSettings, saveCheckoutSettings } from './settings.service'

export default function CheckoutSettings() {
  const [settings, setSettings] = useState(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    getCheckoutSettings().then((data) => {
      if (active) setSettings(data)
    }).catch((failure) => {
      if (active) setError(failure.message)
    })
    return () => { active = false }
  }, [attempt])

  return <section className="panel p-5 sm:p-6">
    <div className="mb-5 flex items-center gap-3 border-b border-line pb-4">
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent ring-1 ring-accent/20">
        <CreditCard size={18} aria-hidden="true" />
      </span>
      <h2 className="text-base font-bold tracking-tight text-ink">Payment methods</h2>
    </div>
    {error ? <div role="alert" className="space-y-2">
      <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
      <Button onClick={() => { setError(''); setAttempt(attempt + 1) }}>Try again</Button>
    </div> : settings ? <Form onSave={async (values) => {
      const changes = {}
      for (const field of ['codEnabled', 'onlineEnabled']) {
        if (values.has(field) !== settings[field]) changes[field] = values.has(field)
      }
      if (Object.keys(changes).length) setSettings(await saveCheckoutSettings(changes))
    }}>
      <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-1.5 sm:col-span-2">
        <Checkbox label="Enable cash on delivery" name="codEnabled" defaultChecked={settings.codEnabled} />
      </div>
      <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-1.5 sm:col-span-2">
        <Checkbox label="Enable online payments" name="onlineEnabled" defaultChecked={settings.onlineEnabled} />
      </div>
      {!settings.onlineConfigured && <p className="text-sm text-muted sm:col-span-2">Configure the Razorpay credentials on the backend before enabling online payments.</p>}
    </Form> : <FormSkeleton fields={2} label="Loading payment settings…" />}
  </section>
}
