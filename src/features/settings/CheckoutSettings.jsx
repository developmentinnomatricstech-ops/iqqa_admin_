import { useEffect, useState } from 'react'
import { Button, Checkbox, Form } from '../../components/ui'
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

  return <section className="panel max-w-3xl p-5 sm:p-6">
    <h2 className="mb-3 font-bold">Cash on delivery</h2>
    {error ? <div role="alert" className="space-y-2">
      <p>{error}</p>
      <Button onClick={() => { setError(''); setAttempt(attempt + 1) }}>Try again</Button>
    </div> : settings ? <Form onSave={async (values) => {
      setSettings(await saveCheckoutSettings({ codEnabled: values.has('codEnabled') }))
    }}>
      <Checkbox label="Enable cash on delivery" name="codEnabled" defaultChecked={settings.codEnabled} />
    </Form> : <p role="status">Loading payment settings…</p>}
  </section>
}
