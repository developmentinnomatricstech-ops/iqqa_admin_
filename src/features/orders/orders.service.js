import { changeData } from '../../services/localData'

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
  })
}
