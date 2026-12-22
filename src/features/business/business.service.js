import { changeData } from '../../services/localData'

function updateBusiness(sellerId, changes) {
  changeData((data) => {
    const index = data.businesses.findIndex((business) => business.sellerId === sellerId)
    if (index === -1) throw new Error('Business profile unavailable.')
    data.businesses[index] = { ...data.businesses[index], ...changes }
  })
}

export function saveBusiness(sellerId, profile) {
  if ([profile.name, profile.owner, profile.address, profile.businessType, profile.phone].some((value) => !value.trim())) {
    throw new Error('Enter a shop name, owner, address, business type and phone number.')
  }
  for (const { day, closed, opens, closes } of profile.hours) {
    if (!closed && (!opens || !closes || opens === closes)) throw new Error(`Enter distinct opening and closing times for ${day}.`)
  }
  updateBusiness(sellerId, profile)
}

export function setBusinessOpen(sellerId, isOpen) {
  updateBusiness(sellerId, { isOpen })
}
