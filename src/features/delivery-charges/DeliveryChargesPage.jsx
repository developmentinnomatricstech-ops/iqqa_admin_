import { useEffect, useState } from 'react'
import { CrudPage } from '../../components/CrudPage'
import { useData } from '../../services/DataContext'
import { Badge, Button, ConfirmDialog, Field } from '../../components/ui'
import { money } from '../../services/format'
import { deleteZone, importZones, listZones } from './deliveryCharges.service'
import { quoteDelivery, withZoneDefaults } from './deliveryPricing'
import ZoneForm from './ZoneForm'

function ChargeLookup({ zones }) {
  const [request, setRequest] = useState(null)
  const quote = request && quoteDelivery(zones, request.pinCode, request.subtotal)
  let result
  if (quote?.serviceable) {
    result = `${quote.zoneName} · ${quote.freeDeliveryApplied ? 'Free delivery' : money(quote.charge)}`
  } else if (quote?.reason === 'invalid-pin') {
    result = 'Enter a six-digit Indian PIN code starting with 1–9.'
  } else if (quote?.reason === 'conflicting-zones') {
    result = 'This PIN belongs to multiple zones. Remove the duplicate before quoting delivery.'
  } else if (quote) {
    result = 'Delivery is unavailable for this PIN code.'
  }

  return <details className="panel mb-4 px-4 py-3">
    <summary className="cursor-pointer text-sm font-semibold">Check a delivery charge</summary>
    <form className="mt-3 flex flex-wrap items-end gap-3" onSubmit={(event) => {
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
  const { zones: savedZones } = useData()
  const [confirmImport, setConfirmImport] = useState(false)
  const [zones, setZones] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [revision, refresh] = useState(0)
  function reload() { setError(''); setLoading(true); refresh((value) => value + 1) }
  useEffect(() => {
    let active = true
    listZones().then((data) => { if (active) setZones(data) })
      .catch((failure) => { if (active) setError(failure.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [revision])
  return <CrudPage title="Delivery Charges" noun="zone" wide
    description="Set delivery availability and pricing by customer PIN code."
    rows={zones.map(withZoneDefaults)} searchFields={(zone) => [zone.name, ...zone.pinCodes]}
    extra={<>
      {loading && <p role="status">Loading delivery zones…</p>}
      {error && <p role="alert">{error} <Button onClick={reload}>Try again</Button></p>}
      {!loading && !error && !zones.length && savedZones.length > 0 &&
        <Button className="mb-3" onClick={() => setConfirmImport(true)}>Import zones saved in this browser</Button>}
      {confirmImport && <ConfirmDialog title="Import saved delivery zones?"
        message={`Import ${savedZones.map((zone) => zone.name).join(', ')}? Review these zones before enabling COD.`}
        action="Import zones" variant="primary" onClose={() => setConfirmImport(false)}
        onConfirm={async () => { await importZones(savedZones.map(withZoneDefaults)); reload() }} />}
      <ChargeLookup zones={zones} />
    </>}
    onDelete={async (id) => { await deleteZone(id); reload() }}
    renderForm={(record, close) => <ZoneForm record={record} close={close} onSaved={reload} />}
    columns={[
      { key: 'name', label: 'Zone', render: (zone) => <span className="font-semibold">{zone.name}</span> },
      { key: 'pinCodes', label: 'PIN codes', render: (zone) => <div className="max-w-sm whitespace-normal tabular-nums">{zone.pinCodes.join(', ')}</div> },
      { key: 'charge', label: 'Delivery charge', render: (zone) => money(zone.charge) },
      { key: 'threshold', label: 'Free-delivery threshold', render: (zone) => <>
        {money(zone.freeDeliveryThreshold)}
        {!zone.freeDeliveryEnabled && <span className="ml-2 text-xs text-muted">Disabled</span>}
      </> },
      { key: 'isActive', label: 'Availability', render: (zone) => <Badge>{zone.isActive ? 'Available' : 'Unavailable'}</Badge> },
    ]} />
}
