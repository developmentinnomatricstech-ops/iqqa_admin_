import { useState } from 'react'
import { CrudPage } from '../../components/CrudPage'
import { Badge, Button, Field } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { money } from '../../services/format'
import { deleteZone } from './deliveryCharges.service'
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
  const { zones, stores } = useData()
  return <CrudPage title="Delivery Charges" noun="zone" wide
    description="Set delivery availability and pricing by customer PIN code."
    rows={zones.map(withZoneDefaults)} searchFields={(zone) => [zone.name, ...zone.pinCodes]}
    extra={<ChargeLookup zones={zones} />}
    onDelete={deleteZone}
    renderForm={(record, close) => <ZoneForm record={record} close={close} stores={stores} />}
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
