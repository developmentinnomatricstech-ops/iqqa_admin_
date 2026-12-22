import { changeData } from '../../services/localData'
import { findSellerSubOrder, sellerOrders } from '../orders/orders.service'

export function sellerPickups(data, sellerId) {
  return sellerOrders(data, sellerId).filter((order) => order.status === 'Ready for pickup' || order.pickupVerifiedAt)
    .map((order) => ({
      ...order, partner: data.partners.find((partner) => partner.id === order.partnerId),
      demoCode: order.pickupVerifiedAt ? '' : findSellerSubOrder(data, sellerId, order.id).pickupOtp,
    }))
}

export function verifyPickup(sellerId, subOrderId, code) {
  changeData((data) => {
    const order = findSellerSubOrder(data, sellerId, subOrderId)
    if (order.pickupVerifiedAt || order.status !== 'Ready for pickup' || !order.partnerId || !order.pickupOtp) {
      throw new Error('This sub-order is unavailable for pickup verification.')
    }
    if (code.trim() !== order.pickupOtp) throw new Error('The pickup code is incorrect for this sub-order.')
    const at = new Date().toISOString()
    order.pickupVerifiedAt = at
    order.status = 'Picked up'
    order.history.push({ status: order.status, at })
  })
}
