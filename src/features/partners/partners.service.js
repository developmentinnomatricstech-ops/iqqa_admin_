import { apiClient } from '../../services/apiClient'

const path = '/admin/delivery-applications'
export async function listApplications(params) {
  return (await apiClient.get(path, { params })).data.data
}
export async function getApplication(id) {
  return (await apiClient.get(path + '/' + id)).data.data
}
export async function reviewApplication(id, input) {
  return (await apiClient.post(path + '/' + id + '/review', input)).data.data
}
export async function previewFile(id, purpose) {
  return (await apiClient.get(path + '/' + id + '/files/' + purpose + '/preview')).data.data
}
