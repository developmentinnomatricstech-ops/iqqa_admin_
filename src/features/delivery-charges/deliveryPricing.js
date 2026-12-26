export const isIndianPinCode = (value) => /^[1-9]\d{5}$/.test(value)

export function withZoneDefaults(zone) {
  return {
    ...zone,
    freeDeliveryEnabled: zone.freeDeliveryEnabled ?? true,
  }
}

export function quoteDelivery(zones, pinCode, eligibleSubtotal, globalDelivery) {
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
  const threshold = globalDelivery ? globalDelivery.freeThresholdPaise / 100 : zone.freeDeliveryThreshold
  const fee = globalDelivery ? globalDelivery.feePaise / 100 : zone.charge
  const freeDeliveryApplied = (globalDelivery || zone.freeDeliveryEnabled) &&
    Math.round(eligibleSubtotal * 100) >= Math.round(threshold * 100)

  return {
    serviceable: true,
    zoneId: zone.id,
    zoneName: zone.name,
    charge: freeDeliveryApplied ? 0 : fee,
    freeDeliveryApplied,
  }
}
