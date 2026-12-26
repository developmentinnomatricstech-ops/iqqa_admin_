import { matches } from '../../services/format'

export function filterPayments(payments, { method, status, query }) {
  return payments.filter((payment) => (!method || payment.method === method) &&
    (!status || payment.status === status) && matches(query, payment.orderNumber, payment.id, payment.orderId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}
