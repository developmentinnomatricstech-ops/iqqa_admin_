import { useEffect, useRef, useState } from 'react'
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

  return <details className="panel mb-4 px-4 py-3.5 sm:px-5">
    <summary className="cursor-pointer select-none text-sm font-semibold">Check a delivery charge</summary>
    <form className="mt-3 grid gap-3 sm:flex sm:flex-wrap sm:items-end" onSubmit={(event) => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      setRequest({ pinCode: values.get('pinCode'), subtotal: Number(values.get('subtotal')) })
    }}>
      <Field label="Customer PIN code" name="pinCode" inputMode="numeric" required maxLength={6} />
      <Field label="Eligible cart subtotal (₹)" name="subtotal" type="number" min="0" step="0.01" required />
      <Button type="submit">Check charge</Button>
    </form>
    <p role="status" className={result ? 'mt-3 text-sm text-muted' : 'sr-only'}>{result}</p>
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
      {error && <p role="alert">{error} <Button onClick={reload}>Try again</Button></p>}
      {!loading && !error && <>
        <GlobalDeliveryPricing pricing={globalDelivery} onSaved={setGlobalDelivery} />
        {globalDelivery && <p className="mb-3 text-sm text-muted">PIN zones take priority. Global pricing applies to PIN codes without a zone.</p>}
        <ChargeLookup zones={zones} globalDelivery={globalDelivery} />
      </>}
    </>}
    onDelete={async (id) => { await deleteZone(id); reload() }}
    renderForm={(record, close) => <ZoneForm record={record} close={close} onSaved={reload} />}
    columns={[
      { key: 'name', label: 'Zone', render: (zone) => <span className="font-semibold">{zone.name}</span> },
      {key: 'pinCodes', label: 'PIN codes', render: (zone) => <div className="max-w-sm whitespace-normal [overflow-wrap:anywhere] tabular-nums">{zone.pinCodes.join(', ')}</div> },
      { key: 'charge', label: 'Delivery charge', render: (zone) => money(zone.charge) },
      { key: 'threshold', label: 'Free-delivery threshold', render: (zone) => <>
        {money(zone.freeDeliveryThreshold)}
        {!zone.freeDeliveryEnabled && <span className="ml-2 text-xs text-muted">Disabled</span>}
      </> },
      { key: 'isActive', label: 'Availability', render: (zone) => <Badge>{zone.isActive ? 'Available' : 'Unavailable'}</Badge> },
    ]} />
}
