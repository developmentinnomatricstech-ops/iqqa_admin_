import { apiClient } from '../../services/apiClient'

const STORAGE_KEY = 'iqqa-admin-banners-v1'

function readLocalBanners() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalBanners(banners) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(banners))
  } catch {
    throw new Error('Browser storage is full or unavailable. Try a smaller banner image.')
  }
}

export async function listBanners() {
  try {
    const response = await apiClient.get('/admin/banners')
    const data = response.data?.data
    return { items: Array.isArray(data) ? data : [], mode: 'remote' }
  } catch (error) {
    if (error.status === 404) {
      return { items: readLocalBanners(), mode: 'local' }
    }
    throw error
  }
}

export async function saveBanner(banner, mode = 'local') {
  if (!banner.name?.trim() || !banner.imageUrl) {
    throw new Error('Provide a banner title and image.')
  }

  const payload = {
    name: banner.name.trim(),
    subtitle: banner.subtitle?.trim() || '',
    imageUrl: banner.imageUrl,
    target: banner.target || '',
    sortOrder: Number.isFinite(Number(banner.sortOrder)) ? Number(banner.sortOrder) : 0,
    isActive: Boolean(banner.isActive),
  }

  if (mode === 'remote') {
    if (banner.id) return (await apiClient.put(`/admin/banners/${banner.id}`, payload)).data.data
    return (await apiClient.post('/admin/banners', payload)).data.data
  }

  const current = readLocalBanners()
  const now = new Date().toISOString()
  if (banner.id) {
    const updated = current.map((item) => item.id === banner.id ? { ...item, ...payload, updatedAt: now } : item)
    writeLocalBanners(updated)
    return updated.find((item) => item.id === banner.id)
  }

  const created = { ...payload, id: `BAN-${crypto.randomUUID().slice(0, 8)}`, createdAt: now, updatedAt: now }
  writeLocalBanners([...current, created])
  return created
}

export async function deleteBanner(id, mode = 'local') {
  if (mode === 'remote') {
    await apiClient.delete(`/admin/banners/${id}`)
    return
  }
  writeLocalBanners(readLocalBanners().filter((item) => item.id !== id))
}
