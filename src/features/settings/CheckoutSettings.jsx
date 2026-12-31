import { useEffect, useState } from 'react'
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

  return <section className="panel max-w-3xl p-4 sm:p-6">
    <h2 className="mb-4 border-b border-line pb-3 text-base font-bold tracking-tight">Payment methods</h2>
    {error ? <div role="alert" className="space-y-2">
      <p>{error}</p>
      <Button onClick={() => { setError(''); setAttempt(attempt + 1) }}>Try again</Button>
    </div> : settings ? <Form onSave={async (values) => {
      const changes = {}
      for (const field of ['codEnabled', 'onlineEnabled']) {
        if (values.has(field) !== settings[field]) changes[field] = values.has(field)
      }
      if (Object.keys(changes).length) setSettings(await saveCheckoutSettings(changes))
    }}>
      <Checkbox label="Enable cash on delivery" name="codEnabled" defaultChecked={settings.codEnabled} />
      <Checkbox label="Enable online payments" name="onlineEnabled" defaultChecked={settings.onlineEnabled} />
      {!settings.onlineConfigured && <p className="text-sm text-muted sm:col-span-2">Configure the Razorpay credentials on the backend before enabling online payments.</p>}
    </Form> : <FormSkeleton fields={2} label="Loading payment settings…" />}
  </section>
}
