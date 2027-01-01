import { apiClient } from '../../services/apiClient'

export async function getSellerCommission() {
  return (await apiClient.get('/admin/seller-commission')).data.data
}

export async function saveSellerCommission(commissionBps) {
  return (await apiClient.put('/admin/seller-commission', { commissionBps })).data.data
}

export async function getCheckoutSettings() {
  return (await apiClient.get('/admin/checkout/settings')).data.data
}

export async function saveCheckoutSettings(settings) {
  return (await apiClient.put('/admin/checkout/settings', settings)).data.data
}
