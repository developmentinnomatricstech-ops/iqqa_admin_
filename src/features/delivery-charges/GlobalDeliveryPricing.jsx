import { useState } from 'react'
import { Globe, Info } from 'lucide-react'
import { Badge, Field, Form } from '../../components/ui'
import { saveCheckoutSettings } from '../settings/settings.service'

export default function GlobalDeliveryPricing({ pricing, onSaved }) {
  const [enabled, setEnabled] = useState(pricing != null)

  return <section className="panel mb-4 overflow-hidden">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 px-4 py-3.5 sm:px-6">
      <div className="flex items-center gap-2.5">
        <span className="grid size-8 place-items-center rounded-xl bg-accent-soft text-[#c2410c] dark:text-accent" aria-hidden="true">
          <Globe size={16} />
        </span>
        <h2 className="text-[15px] font-bold tracking-[-0.015em] text-ink">Global delivery pricing</h2>
      </div>
      <Badge>{enabled ? 'Active' : 'Inactive'}</Badge>
    </div>
    <div className="p-4 sm:p-6">
      <Form onSave={async (values) => {
        const globalDelivery = enabled ? {
          feePaise: Math.round(Number(values.get('deliveryFee')) * 100),
          freeThresholdPaise: Math.round(Number(values.get('freeThreshold')) * 100),
        } : null
        const saved = await saveCheckoutSettings({ globalDelivery })
        onSaved(saved.globalDelivery)
      }}>
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-ink/25 sm:col-span-2">
          <input type="checkbox" className="size-4 accent-[#f97316]" checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)} />
          Use global pricing for PIN codes without a zone
        </label>
        <Field label="Global delivery fee (₹)" name="deliveryFee" type="number" min="0" max="21474836.47" step="0.01"
          disabled={!enabled} required={enabled} defaultValue={pricing ? pricing.feePaise / 100 : undefined} />
        <Field label="Free-delivery threshold (₹)" name="freeThreshold" type="number" min="0" max="21474836.47" step="0.01"
          disabled={!enabled} required={enabled} defaultValue={pricing ? pricing.freeThresholdPaise / 100 : undefined} />
        <p className="flex items-start gap-2 rounded-xl border border-line bg-surface-2/80 px-3.5 py-2.5 text-xs leading-relaxed text-muted sm:col-span-2">
          <Info size={15} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
          <span>Global pricing applies once per order for PIN codes without a zone. Inactive zones still block delivery.</span>
        </p>
      </Form>
    </div>
  </section>
}
