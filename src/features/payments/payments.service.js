import { apiClient } from '../../services/apiClient'

export async function listPayments({ page, q, status, tab, from, to }) {
  const refunds = tab === 'refunds'
  return (await apiClient.get('/admin/payments', { params: {
    page, q: q.trim() || undefined, from: from || undefined, to: to || undefined,
    method: tab === 'online' ? 'RAZORPAY' : tab === 'cod' ? 'COD' : undefined,
    view: refunds ? 'refunds' : undefined,
    status: refunds ? undefined : status || undefined,
    refundStatus: refunds ? status || undefined : undefined,
  } })).data
}

export async function refundPayment(paymentId, input) {
  return (await apiClient.post(`/admin/payments/${paymentId}/refunds`, input)).data.data
}
