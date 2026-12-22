import { apiClient, apiMessage, authClient, refreshSession, role, setAccessToken } from '../../services/apiClient'

export async function readSession() {
  try { return await refreshSession() }
  catch (error) {
    if (error.response?.status === 401) return null
    throw new Error(apiMessage(error))
  }
}

export async function login(identifier, password) {
  try {
    const { data } = await authClient.post('/auth/login', { identifier, password, role, client: 'web' })
    return data.data
  } catch (error) { throw new Error(apiMessage(error)) }
}

<<<<<<< HEAD
=======
export async function registerSeller(fields) {
  try {
    const { data } = await authClient.post('/auth/register-seller', { ...fields, client: 'web' })
    return data.data
  } catch (error) { throw new Error(apiMessage(error)) }
}

>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
export async function logout() {
  try {
    await authClient.post('/auth/logout', { role, client: 'web' })
    setAccessToken(null)
  } catch (error) { throw new Error(apiMessage(error)) }
}

export async function getProfile() {
  const { data } = await apiClient.get('/auth/me')
  return data.data
}

export async function saveProfile(values) {
  const { data } = await apiClient.patch('/auth/me', values)
  return data.data
}
<<<<<<< HEAD

export async function createAccount(values) {
  const { data } = await apiClient.post('/auth/accounts', values)
  return data.data
}
=======
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
