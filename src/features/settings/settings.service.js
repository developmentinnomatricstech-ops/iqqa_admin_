import { apiClient } from '../../services/apiClient'

export async function getCheckoutSettings() {
  return (await apiClient.get('/admin/checkout/settings')).data.data
}

export async function saveCheckoutSettings(codEnabled) {
  return (await apiClient.put('/admin/checkout/settings', { codEnabled })).data.data
}
