import { changeData } from '../../services/localData'
import { apiClient } from '../../services/apiClient'

export function saveSettings(settings) {
  changeData((data) => { data.settings = { ...data.settings, ...settings, updatedAt: new Date().toISOString() } })
}

export async function getCheckoutSettings() {
  return (await apiClient.get('/admin/checkout/settings')).data.data
}

export async function saveCheckoutSettings(codEnabled) {
  return (await apiClient.put('/admin/checkout/settings', { codEnabled })).data.data
}
