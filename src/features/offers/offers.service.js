import { changeData, deleteRecord } from '../../services/localData'

export function offerStatus(offer) {
  if (!offer.isActive) return 'Inactive'
  const now = new Date()
  const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
  if (offer.endsOn < today) return 'Expired'
  if (offer.startsOn > today) return 'Scheduled'
  return 'Active'
}

export function saveOffer(offer) {
  if (!offer.name.trim()) throw new Error('Enter an offer name.')
  if (offer.startsOn > offer.endsOn) throw new Error('End date must be on or after the start date.')
  if (offer.discountType === 'Percentage' && offer.amount > 100) throw new Error('Percentage discounts cannot exceed 100%.')
  if (offer.kind === 'Coupon' && !/^[A-Z0-9_-]+$/.test(offer.code)) throw new Error('Enter a coupon code using letters, numbers, hyphens or underscores.')
  changeData((data) => {
    if (offer.code && data.offers.some((item) => item.id !== offer.id && item.code === offer.code)) throw new Error('This coupon code already exists.')
    const index = data.offers.findIndex((item) => item.id === offer.id)
    if (index === -1) data.offers.push({ ...offer, id: `OFF-${crypto.randomUUID().slice(0, 8)}` })
    else data.offers[index] = offer
  })
}

export const deleteOffer = (id) => deleteRecord('offers', id)
