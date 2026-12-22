import { date } from '../../services/format'
import { inventoryRows, stockStatus } from '../inventory/inventory.service'

export function getDashboard(data, days) {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1)
  const orders = data.orders.filter((order) => new Date(order.createdAt) >= start)
  const orderIds = new Set(orders.map((order) => order.id))
  const payments = data.payments.filter((payment) => orderIds.has(payment.orderId) && payment.status === 'Paid')
  const chart = Array.from({ length: days }, (_, index) => {
    const day = new Date(start)
    day.setDate(day.getDate() + index)
    return { key: date(day), day: day.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), orders: 0, sales: 0 }
  })
  const byDay = new Map(chart.map((day) => [day.key, day]))
  for (const order of orders) {
    const day = byDay.get(date(order.createdAt))
    if (day) day.orders += 1
  }
  for (const payment of payments) {
    const day = byDay.get(date(payment.createdAt))
    if (day) day.sales += payment.amount
  }
  return {
    orders: orders.length, revenue: payments.reduce((total, payment) => total + payment.amount, 0),
    customers: data.customers.length, partners: data.partners.filter((partner) => partner.isActive).length,
    online: data.partners.filter((partner) => partner.isActive && partner.online).length,
    chart, recent: [...data.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
    lowStock: inventoryRows(data).filter((item) => stockStatus(item) !== 'In stock').sort((a, b) => a.quantity - b.quantity),
  }
}
