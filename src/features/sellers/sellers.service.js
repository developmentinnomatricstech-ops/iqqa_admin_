import { apiClient } from '../../services/apiClient'

export const listSellers = async (params, signal) => (await apiClient.get('/sellers', { params, signal })).data
export const getSeller = async (id) => (await apiClient.get('/sellers/' + id)).data.data
export const reviewSeller = async (id, values) => (await apiClient.post('/sellers/' + id + '/review', values)).data.data
export const saveStore = async (id, values) => (await apiClient.put('/sellers/' + id + '/store', values)).data.data
export const saveProfile = async (id, values) => (await apiClient.patch('/sellers/' + id + '/profile', values)).data.data
export const previewFile = async (id, purpose) =>
  (await apiClient.get('/sellers/' + id + '/files/' + purpose + '/preview')).data.data
