import { apiClient } from '../../services/apiClient'
import { money } from '../../services/format'

const STORAGE_KEY = 'iqqa-admin-coupons-v1'

function todayIso(offsetDays = 0) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function defaultCouponDates() {
  return { startsOn: todayIso(0), endsOn: todayIso(30) }
}

function readLocalCoupons() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalCoupons(coupons) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(coupons))
  } catch {
    throw new Error('Browser storage is full or unavailable.')
  }
}

export function couponStatus(coupon) {
  if (!coupon?.isActive) return 'Inactive'
  const today = todayIso(0)
  if (coupon.endsOn && coupon.endsOn < today) return 'Expired'
  if (coupon.startsOn && coupon.startsOn > today) return 'Scheduled'
  return 'Active'
}

export function calculateCouponDiscount(coupon, rawOrderAmount, { ignoreSchedule = false } = {}) {
  const orderAmount = Number(rawOrderAmount)
  if (!Number.isFinite(orderAmount) || orderAmount <= 0) {
    return { eligible: false, reason: 'Enter a cart price above ₹0.', orderAmount: 0, discountAmount: 0, finalAmount: 0 }
  }

  const status = couponStatus(coupon)
  if (!ignoreSchedule && status !== 'Active') {
    return { eligible: false, reason: `Coupon is ${status.toLowerCase()}.`, orderAmount, discountAmount: 0, finalAmount: orderAmount }
  }

  const minOrder = Number(coupon.minimumOrder) || 0
  const maxOrder = coupon.maximumOrder != null && coupon.maximumOrder !== '' ? Number(coupon.maximumOrder) : null

  if (orderAmount < minOrder) {
    const remaining = +(minOrder - orderAmount).toFixed(2)
    return {
      eligible: false,
      reason: `Add ${money(remaining)} more to meet minimum order ${money(minOrder)}.`,
      orderAmount,
      discountAmount: 0,
      finalAmount: orderAmount,
    }
  }

  if (maxOrder != null && Number.isFinite(maxOrder) && orderAmount > maxOrder) {
    return {
      eligible: false,
      reason: `Valid only on orders up to ${money(maxOrder)}.`,
      orderAmount,
      discountAmount: 0,
      finalAmount: orderAmount,
    }
  }

  const amount = Number(coupon.amount) || 0
  const maxDiscount = coupon.maxDiscount != null && coupon.maxDiscount !== '' ? Number(coupon.maxDiscount) : null

  let discountAmount = coupon.discountType === 'Percentage'
    ? (orderAmount * amount) / 100
    : amount

  if (coupon.discountType === 'Percentage' && maxDiscount != null && maxDiscount > 0) {
    discountAmount = Math.min(discountAmount, maxDiscount)
  }

  discountAmount = Math.max(0, Math.min(+discountAmount.toFixed(2), orderAmount))
  const finalAmount = Math.max(0, +(orderAmount - discountAmount).toFixed(2))

  return {
    eligible: discountAmount > 0,
    reason: discountAmount > 0 ? '' : 'Discount amount must be greater than ₹0.',
    orderAmount,
    discountAmount,
    finalAmount,
  }
}

export async function listCoupons() {
  try {
    const response = await apiClient.get('/admin/coupons')
    const data = response.data?.data
    return { items: Array.isArray(data) ? data : [], mode: 'remote' }
  } catch (error) {
    if (error.status === 404) {
      return { items: readLocalCoupons(), mode: 'local' }
    }
    throw error
  }
}

export async function saveCoupon(coupon, mode = 'local') {
  const name = coupon.name?.trim()
  const code = coupon.code?.trim().toUpperCase()
  const discountType = coupon.discountType === 'Percentage' ? 'Percentage' : 'Fixed'
  const amount = Number(coupon.amount)
  const minimumOrder = Number(coupon.minimumOrder ?? 0)
  const maximumOrder = coupon.maximumOrder === '' || coupon.maximumOrder == null ? null : Number(coupon.maximumOrder)
  const maxDiscount = discountType === 'Percentage' && coupon.maxDiscount !== '' && coupon.maxDiscount != null
    ? Number(coupon.maxDiscount)
    : null
  const usageLimit = coupon.usageLimit === '' || coupon.usageLimit == null ? null : Number(coupon.usageLimit)

  if (!name) throw new Error('Enter a coupon title.')
  if (!code || !/^[A-Z0-9_-]{3,24}$/.test(code)) {
    throw new Error('Coupon code must be 3–24 characters using A–Z, 0–9, hyphens or underscores.')
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    throw new Error('Enter a discount value greater than 0.')
  }
  if (discountType === 'Percentage' && amount > 100) {
    throw new Error('Percentage discount cannot exceed 100%.')
  }
  if (!Number.isFinite(minimumOrder) || minimumOrder < 0) {
    throw new Error('Minimum order price must be ₹0 or higher.')
  }
  if (maximumOrder != null && (!Number.isFinite(maximumOrder) || maximumOrder < minimumOrder)) {
    throw new Error('Maximum order price must be greater than or equal to the minimum order price.')
  }
  if (maxDiscount != null && (!Number.isFinite(maxDiscount) || maxDiscount <= 0)) {
    throw new Error('Maximum discount cap must be greater than ₹0.')
  }
  if (usageLimit != null && (!Number.isInteger(usageLimit) || usageLimit < 1)) {
    throw new Error('Usage limit must be a whole number of at least 1.')
  }
  if (!coupon.startsOn || !coupon.endsOn) {
    throw new Error('Provide start and end dates.')
  }
  if (coupon.startsOn > coupon.endsOn) {
    throw new Error('End date must be on or after the start date.')
  }

  const payload = {
    name,
    code,
    description: coupon.description?.trim() || '',
    discountType,
    amount,
    maxDiscount,
    minimumOrder,
    maximumOrder,
    usageLimit,
    startsOn: coupon.startsOn,
    endsOn: coupon.endsOn,
    isActive: Boolean(coupon.isActive),
  }

  if (mode === 'remote') {
    if (coupon.id) return (await apiClient.put(`/admin/coupons/${coupon.id}`, payload)).data.data
    return (await apiClient.post('/admin/coupons', payload)).data.data
  }

  const current = readLocalCoupons()
  if (current.some((item) => item.id !== coupon.id && item.code === code)) {
    throw new Error(`Coupon code "${code}" already exists.`)
  }
  const now = new Date().toISOString()
  if (coupon.id) {
    const updated = current.map((item) => item.id === coupon.id ? { ...item, ...payload, updatedAt: now } : item)
    writeLocalCoupons(updated)
    return updated.find((item) => item.id === coupon.id)
  }

  const created = { ...payload, id: `CPN-${crypto.randomUUID().slice(0, 8)}`, usedCount: 0, createdAt: now, updatedAt: now }
  writeLocalCoupons([created, ...current])
  return created
}

export async function deleteCoupon(id, mode = 'local') {
  if (mode === 'remote') {
    await apiClient.delete(`/admin/coupons/${id}`)
    return
  }
  writeLocalCoupons(readLocalCoupons().filter((item) => item.id !== id))
}
