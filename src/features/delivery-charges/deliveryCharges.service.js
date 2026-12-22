import { changeData, deleteRecord } from '../../services/localData'
import { isIndianPinCode, withZoneDefaults } from './deliveryPricing'

export function saveZone(values) {
  const zone = withZoneDefaults({
    ...values,
    name: values.name.trim(),
    pinCodes: [...new Set(values.pinCodes.map((pin) => pin.trim()).filter(Boolean))],
  })

  if (!zone.name || !zone.pinCodes.length) throw new Error('Enter a zone name and at least one PIN code.')
  const invalid = zone.pinCodes.find((pin) => !isIndianPinCode(pin))
  if (invalid) throw new Error(`“${invalid}” must be a six-digit Indian PIN code starting with 1–9.`)
  if (![zone.charge, zone.freeDeliveryThreshold].every((amount) => Number.isFinite(amount) && amount >= 0)) {
    throw new Error('Enter a non-negative delivery charge and free-delivery threshold.')
  }

  changeData((data) => {
    if (zone.storeId && !data.stores.some((store) => store.id === zone.storeId)) {
      throw new Error('Choose an existing store or leave the zone unassigned.')
    }
    for (const other of data.zones) {
      if (other.id === zone.id) continue
      const duplicates = zone.pinCodes.filter((pin) => other.pinCodes.includes(pin))
      if (duplicates.length) {
        throw new Error(`${duplicates.join(', ')} already assigned to “${other.name}”. Remove the PIN code from that zone first.`)
      }
    }

    const index = data.zones.findIndex((item) => item.id === zone.id)
    if (index === -1) data.zones.push({ ...zone, id: `ZONE-${crypto.randomUUID().slice(0, 8)}` })
    else data.zones[index] = zone
  })
}

export const deleteZone = (id) => deleteRecord('zones', id)


