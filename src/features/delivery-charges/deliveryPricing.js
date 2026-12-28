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
  const zone = matches[0]
  if (zone && !zone.isActive) return unavailable('non-serviceable')
  if (!zone && !globalDelivery) return unavailable('unconfigured')
  if (!Number.isFinite(eligibleSubtotal) || eligibleSubtotal < 0) {
    throw new Error('Enter a non-negative eligible cart subtotal.')
  }

  const thresholdPaise = zone
    ? (zone.freeDeliveryEnabled ? Math.round(zone.freeDeliveryThreshold * 100) : null)
    : globalDelivery.freeThresholdPaise
  const feePaise = zone ? Math.round(zone.charge * 100) : globalDelivery.feePaise
  const freeDeliveryApplied = thresholdPaise !== null && Math.round(eligibleSubtotal * 100) >= thresholdPaise

  return {
    serviceable: true,
    zoneId: zone?.id,
    zoneName: zone?.name ?? 'Global pricing',
    charge: freeDeliveryApplied ? 0 : feePaise / 100,
    freeDeliveryApplied,
  }
}
