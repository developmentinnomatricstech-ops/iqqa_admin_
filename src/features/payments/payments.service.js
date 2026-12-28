import { apiClient } from '../../services/apiClient'

export async function listPayments({ page, q, method, status }) {
  return (await apiClient.get('/admin/payments', { params: {
    page, q: q.trim() || undefined, method: method || undefined, status: status || undefined,
  } })).data
}

export async function refundPayment(paymentId, input) {
  return (await apiClient.post(`/admin/payments/${paymentId}/refunds`, input)).data.data
}
