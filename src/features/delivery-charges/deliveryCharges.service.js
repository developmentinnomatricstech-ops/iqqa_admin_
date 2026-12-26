import { apiClient } from '../../services/apiClient'

const path = '/admin/delivery-zones'
export async function listZones() { return (await apiClient.get(path)).data.data }
function payload(values) {
  return { name: values.name.trim(), pinCodes: [...new Set(values.pinCodes)],
    chargePaise: Math.round(values.charge * 100), thresholdPaise: Math.round(values.freeDeliveryThreshold * 100),
    freeDeliveryEnabled: values.freeDeliveryEnabled, isActive: values.isActive }
}
export async function importZones(values) {
  await apiClient.post(path + '/import', values.map(payload))
}
export async function saveZone(values) {
  const input = payload(values)
  const response = values.id ? await apiClient.patch(path + '/' + values.id, input) : await apiClient.post(path, input)
  return response.data.data
}
export async function deleteZone(id) { await apiClient.delete(path + '/' + id) }
