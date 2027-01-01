import { useEffect, useRef, useState } from 'react'
import { Calculator, ChevronDown, Info, MapPin } from 'lucide-react'
import { CrudPage } from '../../components/CrudPage'
import { Badge, Button, Field, FormSkeleton } from '../../components/ui'
import { money } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { deleteZone, listZones } from './deliveryCharges.service'
import { quoteDelivery, withZoneDefaults } from './deliveryPricing'
import { getCheckoutSettings } from '../settings/settings.service'
import GlobalDeliveryPricing from './GlobalDeliveryPricing'
import ZoneForm from './ZoneForm'

function ChargeLookup({ zones, globalDelivery }) {
  const [request, setRequest] = useState(null)
  const quote = request && quoteDelivery(zones, request.pinCode, request.subtotal, globalDelivery)
  let result
  if (quote?.serviceable) {
    result = `${quote.zoneName} · ${quote.freeDeliveryApplied ? 'Free delivery' : money(quote.charge)}`
  } else if (quote?.reason === 'invalid-pin') {
    result = 'Enter a six-digit Indian PIN code starting with 1–9.'
  } else if (quote?.reason === 'conflicting-zones') {
    result = 'This PIN belongs to multiple zones. Remove the duplicate before quoting delivery.'
  } else if (quote?.reason === 'unconfigured') {
    result = 'Set global delivery pricing or add a zone for this PIN code.'
  } else if (quote) {
    result = 'Delivery is blocked for this PIN code.'
  }

  const tone = quote?.serviceable
    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-[#f5f5f5]'
    : 'border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-[#f5f5f5]'

  return <details className="group panel mb-4 overflow-hidden">
    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-ink transition-colors hover:bg-surface-2 sm:px-6 [&::-webkit-details-marker]:hidden">
      <span className="flex items-center gap-2.5">
        <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-[#c2410c] dark:text-accent" aria-hidden="true">
          <Calculator size={15} />
        </span>
        <span>Check a delivery charge</span>
      </span>
      <ChevronDown size={16} className="shrink-0 text-muted transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
    </summary>
    <div className="border-t border-line bg-surface-2/40 px-4 py-4 sm:px-6">
      <form className="grid gap-3 sm:flex sm:flex-wrap sm:items-end" onSubmit={(event) => {
        event.preventDefault()
        const values = new FormData(event.currentTarget)
        setRequest({ pinCode: values.get('pinCode'), subtotal: Number(values.get('subtotal')) })
      }}>
        <Field label="Customer PIN code" name="pinCode" inputMode="numeric" required maxLength={6} />
        <Field label="Eligible cart subtotal (₹)" name="subtotal" type="number" min="0" step="0.01" required />
        <Button variant="primary" type="submit" className="w-full sm:w-auto">Check charge</Button>
      </form>
      <p role="status" className={result ? `mt-3 rounded-xl border px-3.5 py-2.5 text-sm font-medium ${tone}` : 'sr-only'}>{result}</p>
    </div>
  </details>
}

export default function DeliveryChargesPage() {
  const [zones, setZones] = useState([])
  const [globalDelivery, setGlobalDelivery] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, refresh] = useState(0)
  const silentRef = useRef(false)
  function reload() { setError(''); setLoading(true); refresh((value) => value + 1) }
  useEffect(() => {
    let active = true
    const silent = silentRef.current
    silentRef.current = false
    Promise.all([listZones(), getCheckoutSettings()]).then(([data, settings]) => {
      if (active) {
        setZones(data)
        setGlobalDelivery(settings.globalDelivery)
        if (silent) setError('')
      }
    })
      .catch((failure) => { if (active && !silent) setError(failure.message) })
      .finally(() => { if (active && !silent) setLoading(false) })
    return () => { active = false }
  }, [revision])
  useRealtimeRefresh(['delivery-charges'], () => {
    silentRef.current = true
    refresh((value) => value + 1)
  })
  return <CrudPage title="Delivery Charges" noun="zone" wide
    description="Set delivery availability and pricing by customer PIN code."
    rows={zones.map(withZoneDefaults)} searchFields={(zone) => [zone.name, ...zone.pinCodes]}
    loading={loading} loadingLabel="Loading delivery zones…"
    extra={<>
      {loading && <section className="panel mb-4 p-4 sm:p-6"><FormSkeleton fields={2} label="Loading delivery zones…" /></section>}
      {error && <div role="alert" className="panel mb-4 flex flex-wrap items-center justify-between gap-3 border-red-200 bg-red-50/70 p-4 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
        <span>{error}</span>
        <Button size="sm" onClick={reload}>Try again</Button>
      </div>}
      {!loading && !error && <>
        <GlobalDeliveryPricing pricing={globalDelivery} onSaved={setGlobalDelivery} />
        {globalDelivery && <p className="mb-4 flex items-center gap-2 rounded-xl border border-accent/25 bg-accent-soft/45 px-3.5 py-2.5 text-xs font-medium text-ink dark:bg-surface-2">
          <Info size={14} className="shrink-0 text-accent" aria-hidden="true" />
          <span>PIN zones take priority. Global pricing applies to PIN codes without a zone.</span>
        </p>}
        <ChargeLookup zones={zones} globalDelivery={globalDelivery} />
      </>}
    </>}
    onDelete={async (id) => { await deleteZone(id); reload() }}
    renderForm={(record, close) => <ZoneForm record={record} close={close} onSaved={reload} />}
    columns={[
      {
        key: 'name',
        label: 'Zone',
        render: (zone) => <span className="inline-flex items-center gap-2 font-semibold text-ink">
          <MapPin size={14} className="shrink-0 text-accent" aria-hidden="true" />
          <span>{zone.name}</span>
        </span>,
      },
      {
        key: 'pinCodes',
        label: 'PIN codes',
        render: (zone) => <div className="flex max-w-sm flex-wrap justify-end gap-1.5 tabular-nums md:justify-start">
          {zone.pinCodes.map((pin) => <span key={pin} className="rounded-md border border-line bg-surface-2 px-2 py-0.5 text-xs font-medium text-ink">{pin}</span>)}
        </div>,
      },
      { key: 'charge', label: 'Delivery charge', render: (zone) => <span className="font-semibold text-ink tabular-nums">{money(zone.charge)}</span> },
      {
        key: 'threshold',
        label: 'Free-delivery threshold',
        render: (zone) => <div className="inline-flex flex-wrap items-center gap-2 tabular-nums">
          <span className="font-medium text-ink">{money(zone.freeDeliveryThreshold)}</span>
          {!zone.freeDeliveryEnabled && <Badge dot={false}>Disabled</Badge>}
        </div>,
      },
      { key: 'isActive', label: 'Availability', render: (zone) => <Badge>{zone.isActive ? 'Available' : 'Unavailable'}</Badge> },
    ]} />
}
