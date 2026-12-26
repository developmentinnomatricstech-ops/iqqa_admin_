import { apiClient } from '../../services/apiClient'

export async function fetchOrders() {
  return (await apiClient.get('/orders')).data.data
}
