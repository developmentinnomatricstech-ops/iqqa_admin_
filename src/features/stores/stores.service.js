import { changeData, saveRecord } from '../../services/localData'

export function saveStore(store) {
  if (!store.name.trim() || !store.address.trim()) throw new Error('Enter the store name and address.')
  saveRecord('stores', store, 'STORE-')
}

export function deleteStore(id) {
  changeData((data) => {
    if (data.orders.some((item) => item.storeId === id) || data.partners.some((item) => item.storeId === id) ||
        data.zones.some((item) => item.storeId === id) || data.inventory.some((item) => item.storeId === id)) {
      throw new Error('This store is linked to orders, partners, zones or inventory. You can deactivate the store instead.')
    }
    data.stores = data.stores.filter((item) => item.id !== id)
  })
}
