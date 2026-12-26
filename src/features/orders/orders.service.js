import { changeData } from '../../services/localData'
import { apiClient } from '../../services/apiClient'

export async function fetchOrders() { return (await apiClient.get('/orders')).data.data }

export const orderStatuses = ['Placed', 'Confirmed', 'Preparing', 'Picked up', 'Out for delivery', 'Delivered', 'Failed', 'Cancelled']
const progress = {
  Placed: ['Confirmed'], Confirmed: ['Preparing'], Preparing: ['Picked up'],
  'Picked up': ['Out for delivery', 'Failed'], 'Out for delivery': ['Delivered', 'Failed'],
}

export const nextStatuses = (status) => progress[status] || []
export const canManageOrder = (status) => Boolean(progress[status])

export function updateOrder(id, { status, partnerId, reason = '' }) {
  changeData((data) => {
    const order = data.orders.find((item) => item.id === id)
    if (!order || !canManageOrder(order.status)) throw new Error('This order is closed.')
    const next = status || order.status
    if (next !== order.status && next !== 'Cancelled' && !nextStatuses(order.status).includes(next)) {
      throw new Error('This status change is unavailable.')
    }
    if (['Cancelled', 'Failed'].includes(next) && !reason.trim()) throw new Error('Enter a reason for this update.')
    const nextPartner = partnerId ?? order.partnerId
    if (nextPartner && nextPartner !== order.partnerId) {
      const partner = data.partners.find((item) => item.id === nextPartner && item.isActive && item.storeId === order.storeId)
      if (!partner) throw new Error('Choose an active delivery partner at this store.')
    }
    if (['Picked up', 'Out for delivery'].includes(next) && !nextPartner) throw new Error('Assign a delivery partner before continuing.')
    if (next !== order.status || nextPartner !== order.partnerId) {
      const partner = data.partners.find((item) => item.id === nextPartner)
      const note = reason.trim() || (nextPartner !== order.partnerId ? (partner ? `Assigned to ${partner.name}` : 'Delivery partner unassigned') : '')
      order.history.push({ status: next, at: new Date().toISOString(), note })
    }
    order.status = next
    order.partnerId = nextPartner
    const payment = data.payments.find((item) => item.orderId === id)
    if (!payment) return
    if (next === 'Delivered' && payment.method === 'COD' && payment.status === 'Pending') payment.status = 'Paid'
    if (next === 'Cancelled' || next === 'Failed') {
      payment.status = payment.status === 'Paid' ? 'Refunded' : next === 'Failed' ? 'Failed' : 'Cancelled'
    }
  })
}
