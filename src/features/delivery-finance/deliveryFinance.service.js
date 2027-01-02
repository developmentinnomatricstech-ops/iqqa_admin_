import { apiClient } from '../../services/apiClient'

const BASE = '/admin/delivery-finance'

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  )
}

export async function getDeliveryPolicy() {
  return (await apiClient.get(`${BASE}/policy`)).data.data
}

export async function updateDeliveryPolicy(payload) {
  return (await apiClient.put(`${BASE}/policy`, payload)).data.data
}

export async function listDeliveryPolicyHistory(params) {
  return (await apiClient.get(`${BASE}/policy/history`, { params: cleanParams(params) })).data
}

export async function listIncentives(params) {
  return (await apiClient.get(`${BASE}/incentives`, { params: cleanParams(params) })).data
}

export async function createIncentive(payload) {
  return (await apiClient.post(`${BASE}/incentives`, payload)).data.data
}

export async function updateIncentive(id, payload) {
  return (await apiClient.put(`${BASE}/incentives/${id}`, payload)).data.data
}

export async function listIncentiveHistory(id, params) {
  return (await apiClient.get(`${BASE}/incentives/${id}/history`, { params: cleanParams(params) })).data
}

export async function listWallets(params) {
  return (await apiClient.get(`${BASE}/wallets`, { params: cleanParams(params) })).data
}

export async function getWallet(partnerId) {
  return (await apiClient.get(`${BASE}/wallets/${partnerId}`)).data.data
}

export async function listWalletTransactions(partnerId, params) {
  return (await apiClient.get(`${BASE}/wallets/${partnerId}/transactions`, { params: cleanParams(params) })).data
}

export async function createWalletAdjustment(partnerId, payload) {
  return (await apiClient.post(`${BASE}/wallets/${partnerId}/adjustments`, payload)).data.data
}

export async function listDeliveryEarnings(params) {
  return (await apiClient.get(`${BASE}/earnings`, { params: cleanParams(params) })).data
}

export async function getDeliveryEarning(orderId) {
  return (await apiClient.get(`${BASE}/earnings/${orderId}`)).data.data
}

export async function verifyDeliveryEarning(orderId, payload) {
  return (await apiClient.post(`${BASE}/earnings/${orderId}/verification`, payload)).data.data
}

export async function listCashLiabilities(params) {
  return (await apiClient.get(`${BASE}/cash/liabilities`, { params: cleanParams(params) })).data
}

export async function getCashSummary(partnerId) {
  return (await apiClient.get(`${BASE}/cash/${partnerId}/summary`)).data.data
}

export async function listCashCollections(params) {
  return (await apiClient.get(`${BASE}/cash/collections`, { params: cleanParams(params) })).data
}

export async function listCashHandovers(params) {
  return (await apiClient.get(`${BASE}/cash/handovers`, { params: cleanParams(params) })).data
}

export async function recordCashHandover(partnerId, payload) {
  return (await apiClient.post(`${BASE}/cash/${partnerId}/handovers`, payload)).data.data
}

export async function listSettlements(params) {
  return (await apiClient.get(`${BASE}/settlements`, { params: cleanParams(params) })).data
}

export async function getSettlement(id, params) {
  return (await apiClient.get(`${BASE}/settlements/${id}`, { params: cleanParams(params) })).data.data
}

export async function updateSettlementStatus(id, payload) {
  return (await apiClient.post(`${BASE}/settlements/${id}/status`, payload)).data.data
}

export async function revealSettlementBank(id, payload) {
  return (await apiClient.post(`${BASE}/settlements/${id}/bank-destination/reveal`, payload)).data.data
}

export async function getSettlementWeeklyReport(params) {
  return (await apiClient.get(`${BASE}/settlements/report`, { params: cleanParams(params) })).data
}
