import { useState } from 'react'
import { Field, Form } from '../../components/ui'
import { saveCheckoutSettings } from '../settings/settings.service'

export default function GlobalDeliveryPricing({ pricing, onSaved }) {
  const [enabled, setEnabled] = useState(pricing != null)

  return <section className="panel mb-4 p-4 sm:p-6">
    <h2 className="mb-4 border-b border-line pb-3 text-base font-bold tracking-tight">Global delivery pricing</h2>
    <Form onSave={async (values) => {
      const globalDelivery = enabled ? {
        feePaise: Math.round(Number(values.get('deliveryFee')) * 100),
        freeThresholdPaise: Math.round(Number(values.get('freeThreshold')) * 100),
      } : null
      const saved = await saveCheckoutSettings({ globalDelivery })
      onSaved(saved.globalDelivery)
    }}>
      <label className="flex items-center gap-2 py-2 text-sm font-medium sm:col-span-2">
        <input type="checkbox" className="size-4 accent-ink" checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)} />
        Use global pricing for PIN codes without a zone
      </label>
      <Field label="Global delivery fee (₹)" name="deliveryFee" type="number" min="0" max="21474836.47" step="0.01"
        disabled={!enabled} required={enabled} defaultValue={pricing ? pricing.feePaise / 100 : undefined} />
      <Field label="Free-delivery threshold (₹)" name="freeThreshold" type="number" min="0" max="21474836.47" step="0.01"
        disabled={!enabled} required={enabled} defaultValue={pricing ? pricing.freeThresholdPaise / 100 : undefined} />
      <p className="text-sm text-muted sm:col-span-2">Global pricing applies once per order for PIN codes without a zone. Inactive zones still block delivery.</p>
    </Form>
  </section>
}
