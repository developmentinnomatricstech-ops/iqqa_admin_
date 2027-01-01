import { useState } from 'react'
import { X } from 'lucide-react'
import { Button, Checkbox, Field, Form } from '../../components/ui'
import { saveZone } from './deliveryCharges.service'
import { isIndianPinCode, withZoneDefaults } from './deliveryPricing'

const splitPins = (input) => input.split(/[,\n]/).map((pin) => pin.trim()).filter(Boolean)

export default function ZoneForm({ record, close, onSaved }) {
  const zone = withZoneDefaults(record)
  const [pins, setPins] = useState(zone.pinCodes || [])
  const [entry, setEntry] = useState('')
  const [pinError, setPinError] = useState('')

  function addPins() {
    const incoming = splitPins(entry)
    const invalid = incoming.find((pin) => !isIndianPinCode(pin))
    if (invalid) {
      setPinError(`“${invalid}” must be a six-digit Indian PIN code starting with 1–9.`)
      return
    }
    setPins((current) => [...new Set([...current, ...incoming])])
    setEntry('')
    setPinError('')
  }

  return <Form onClose={close} onSave={async (values) => {
    await saveZone({
      ...record,
      name: values.get('name'),
      pinCodes: [...pins, ...splitPins(entry)],
      charge: Number(values.get('charge')),
      freeDeliveryThreshold: Number(values.get('freeDeliveryThreshold')),
      freeDeliveryEnabled: values.has('freeDeliveryEnabled'),
      isActive: values.has('isActive'),
    })
    onSaved()
    close()
  }}>
    <Field full label="Zone name" name="name" required defaultValue={zone.name} />
    <Field label="Delivery charge (₹)" name="charge" type="number" min="0" step="0.01" required defaultValue={zone.charge ?? 0} />
    <Field label="Free-delivery threshold (₹)" name="freeDeliveryThreshold" type="number" min="0" step="0.01" required
      defaultValue={zone.freeDeliveryThreshold} />
    <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-1.5">
      <Checkbox label="Enable free delivery" name="freeDeliveryEnabled" defaultChecked={zone.freeDeliveryEnabled} />
    </div>
    <div className="rounded-xl border border-line bg-surface-2 px-3.5 py-1.5">
      <Checkbox label="Enable delivery" name="isActive" defaultChecked={zone.isActive ?? true} />
    </div>
    <div className="rounded-xl border border-line bg-surface-2/60 p-3.5 sm:col-span-2">
      <Field label="PIN codes">
        <textarea className="control" rows="2" value={entry} placeholder="560034, 560047"
          onChange={(event) => { setEntry(event.target.value); setPinError('') }} />
      </Field>
      <div className="mb-3 mt-2 flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-muted">Enter one PIN or paste a comma-separated list.</p>
        <Button onClick={addPins} disabled={!entry.trim()}>Add PINs</Button>
      </div>
      {pinError && <p role="alert" className="mb-2 text-sm text-red-700 dark:text-red-400">{pinError}</p>}
      <ul className="flex flex-wrap gap-2">
        {pins.map((pin) => <li key={pin} className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-2 pl-2.5 text-sm tabular-nums">
          {pin}
          <Button variant="danger" className="p-1.5" aria-label={`Remove PIN ${pin}`}
            onClick={() => setPins((current) => current.filter((item) => item !== pin))}><X size={14} /></Button>
        </li>)}
      </ul>
    </div>
  </Form>
}
