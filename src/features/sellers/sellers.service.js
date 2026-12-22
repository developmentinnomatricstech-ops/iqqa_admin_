import { apiClient } from '../../services/apiClient'

<<<<<<< HEAD
export const listSellers = async (params, signal) => (await apiClient.get('/sellers', { params, signal })).data
export const getSeller = async (id) => (await apiClient.get('/sellers/' + id)).data.data
export const reviewSeller = async (id, values) => (await apiClient.post('/sellers/' + id + '/review', values)).data.data
export const saveStore = async (id, values) => (await apiClient.put('/sellers/' + id + '/store', values)).data.data
export const saveProfile = async (id, values) => (await apiClient.patch('/sellers/' + id + '/profile', values)).data.data
export const previewFile = async (id, purpose) =>
  (await apiClient.get('/sellers/' + id + '/files/' + purpose + '/preview')).data.data
=======
export const getSeller = async () => (await apiClient.get('/sellers/me')).data.data
export const submitApplication = async (values) => (await apiClient.post('/sellers/me/application', values)).data.data
export const saveStore = async (values) => (await apiClient.put('/sellers/me/store', values)).data.data
export const previewFile = async (purpose) => (await apiClient.get('/sellers/me/files/' + purpose + '/preview')).data.data

export async function uploadFile(purpose, file) {
  const response = await apiClient.put('/sellers/me/files/' + purpose, file, {
    timeout: 30000,
    headers: {
      'Content-Type': file.type,
      ...(!['LOGO', 'STORE_PHOTO'].includes(purpose) && { 'x-iqqa-dummy-document': 'true' }),
    },
  })
  return response.data.data
}
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
