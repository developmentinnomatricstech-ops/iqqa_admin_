import { deleteRecord, saveRecord } from '../../services/localData'

export function saveHomepageSection(section) {
  saveRecord('homepage', section)
}

export function saveBanner(banner) {
  if (!banner.name.trim() || !banner.imageUrl) throw new Error('Provide a banner title and image.')
  saveRecord('banners', banner, 'BAN-')
}

export const deleteBanner = (id) => deleteRecord('banners', id)
