import { changeData } from '../../services/localData'

<<<<<<< HEAD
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
=======
export const orderStatuses = ['New', 'Preparing', 'Ready for pickup', 'Picked up', 'Completed', 'Cancelled']

export function sellerOrders(data, sellerId) {
  return data.orders.flatMap(({ id, createdAt, customerName, paymentMethod, subOrders }) =>
    subOrders.filter((order) => order.sellerId === sellerId).map(({ pickupOtp, ...order }) => ({
      ...order, orderId: id, createdAt, customerName, paymentMethod,
      total: order.items.reduce((sum, item) => sum + item.quantity * item.price, 0),
    })),
  ).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function nextSellerStatus(status) {
  return { New: 'Preparing', Preparing: 'Ready for pickup' }[status]
}

export function findSellerSubOrder(data, sellerId, subOrderId) {
  for (const order of data.orders) {
    const match = order.subOrders.find((subOrder) => subOrder.id === subOrderId && subOrder.sellerId === sellerId)
    if (match) return match
  }
  throw new Error('Order not found in this seller workspace.')
}

export function advanceOrder(sellerId, subOrderId, expectedStatus) {
  changeData((data) => {
    const order = findSellerSubOrder(data, sellerId, subOrderId)
    const status = nextSellerStatus(order.status)
    if (!status || order.status !== expectedStatus) throw new Error('This order has already changed. Check its current status.')
    order.status = status
    order.history.push({ status, at: new Date().toISOString() })
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
  })
}
