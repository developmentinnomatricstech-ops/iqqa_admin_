import { apiClient } from '../../services/apiClient'

export async function getCheckoutSettings() {
  return (await apiClient.get('/admin/checkout/settings')).data.data
}

export async function saveCheckoutSettings(settings) {
  return (await apiClient.put('/admin/checkout/settings', settings)).data.data
}
