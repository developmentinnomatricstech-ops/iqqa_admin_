import { changeData } from '../../services/localData'

export function savePartner(partner) {
  if (!partner.name.trim() || !partner.registration.trim()) throw new Error('Enter the partner name and vehicle registration.')
  changeData((data) => {
    const index = data.partners.findIndex((item) => item.id === partner.id)
    const previous = data.partners[index]
    const inProgress = data.orders.some((order) => order.partnerId === partner.id &&
      !['Delivered', 'Failed', 'Cancelled'].includes(order.status))
    if (previous && inProgress && (!partner.isActive || previous.storeId !== partner.storeId)) {
      throw new Error('Reassign this partner’s open orders before deactivating or moving them.')
    }
    const next = { ...partner, id: partner.id || `DP-${crypto.randomUUID().slice(0, 8)}`, online: partner.isActive && partner.online }
    if (index === -1) data.partners.push(next)
    else data.partners[index] = next
  })
}

export function partnerDeliveries(orders, id) {
  const records = orders.filter((order) => order.partnerId === id)
  return {
    assigned: records.filter((order) => ['Placed', 'Confirmed', 'Preparing'].includes(order.status)),
    active: records.filter((order) => ['Picked up', 'Out for delivery'].includes(order.status)),
    completed: records.filter((order) => order.status === 'Delivered'),
    history: records.filter((order) => ['Delivered', 'Failed', 'Cancelled'].includes(order.status))
      .sort((a, b) => (b.history.at(-1)?.at || b.createdAt).localeCompare(a.history.at(-1)?.at || a.createdAt)),
  }
}
