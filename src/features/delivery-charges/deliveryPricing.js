export const isIndianPinCode = (value) => /^[1-9]\d{5}$/.test(value)

export function withZoneDefaults(zone) {
  return {
    ...zone,
    freeDeliveryThreshold: zone.freeDeliveryThreshold ?? 499,
    freeDeliveryEnabled: zone.freeDeliveryEnabled ?? true,
  }
}

export function quoteDelivery(zones, pinCode, eligibleSubtotal) {
  const pin = String(pinCode).trim()
  const unavailable = (reason) => ({ serviceable: false, charge: null, reason })
  if (!isIndianPinCode(pin)) return unavailable('invalid-pin')

  const matches = zones.filter((zone) => zone.pinCodes.includes(pin))
  if (matches.length > 1) return unavailable('conflicting-zones')
  if (!matches[0]?.isActive) return unavailable('non-serviceable')
  if (!Number.isFinite(eligibleSubtotal) || eligibleSubtotal < 0) {
    throw new Error('Enter a non-negative eligible cart subtotal.')
  }

  const zone = withZoneDefaults(matches[0])
  const freeDeliveryApplied = zone.freeDeliveryEnabled &&
    eligibleSubtotal >= zone.freeDeliveryThreshold

  return {
    serviceable: true,
    zoneId: zone.id,
    zoneName: zone.name,
    charge: freeDeliveryApplied ? 0 : zone.charge,
    freeDeliveryApplied,
  }
}
