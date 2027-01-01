import { apiClient } from '../../services/apiClient'

const MAX_IMAGE_BYTES = 4 * 1024 * 1024

function isValidHttpsUrl(value) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

function isSupportedBase64Image(value) {
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/i.exec(value)
  if (!match) return false
  const padding = match[2].endsWith('==') ? 2 : match[2].endsWith('=') ? 1 : 0
  const bytes = Math.floor((match[2].length * 3) / 4) - padding
  return bytes <= MAX_IMAGE_BYTES
}

export async function listBanners() {
  const response = await apiClient.get('/admin/banners')
  const data = response.data?.data
  return Array.isArray(data) ? data : []
}

export async function saveBanner(banner) {
  const name = banner.name?.trim() || ''
  const imageUrl = typeof banner.imageUrl === 'string' ? banner.imageUrl.trim() : ''
  if (!imageUrl) {
    throw new Error('Provide a banner image or HTTPS URL.')
  }
  if (!isValidHttpsUrl(imageUrl) && !isSupportedBase64Image(imageUrl)) {
    throw new Error('Provide an HTTPS image URL or a JPEG, PNG or WebP image up to 4 MiB.')
  }

  const payload = {
    name,
    subtitle: banner.subtitle?.trim() || '',
    imageUrl,
    target: banner.target || '',
    sortOrder: Number.isFinite(Number(banner.sortOrder)) ? Number(banner.sortOrder) : 0,
    isActive: Boolean(banner.isActive),
  }

  const config = imageUrl.startsWith('data:') ? { timeout: 30000 } : undefined
  if (banner.id) return (await apiClient.put(`/admin/banners/${banner.id}`, payload, config)).data.data
  return (await apiClient.post('/admin/banners', payload, config)).data.data
}

export async function deleteBanner(id) {
  await apiClient.delete(`/admin/banners/${id}`)
}
