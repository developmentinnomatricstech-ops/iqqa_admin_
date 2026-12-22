import { changeData } from '../../services/localData'

export function stockStatus(item) {
  if (item.quantity === 0) return 'Out of stock'
  return item.quantity <= item.threshold ? 'Low stock' : 'In stock'
}

export function inventoryRows(data) {
  const byId = new Map(data.inventory.map((item) => [item.id, item]))
  return data.stores.flatMap((store) => data.products.map((product) => {
    const id = `${store.id}-${product.id}`
    const record = byId.get(id) || { id, productId: product.id, storeId: store.id, quantity: 0, threshold: 5, history: [] }
    return { ...record, product, store }
  }))
}

export function adjustStock(item, quantity, threshold, reason) {
  if (!Number.isInteger(quantity) || quantity < 0 || !Number.isInteger(threshold) || threshold < 0 || !reason.trim()) {
    throw new Error('Enter a non-negative quantity, threshold and an adjustment reason.')
  }
  changeData((data) => {
    if (!data.products.some((record) => record.id === item.productId) || !data.stores.some((record) => record.id === item.storeId)) {
      throw new Error('The product or store no longer exists.')
    }
    const index = data.inventory.findIndex((record) => record.id === item.id)
    const current = data.inventory[index]
    const record = {
      id: item.id, storeId: item.storeId, productId: item.productId, quantity, threshold,
      history: [{ at: new Date().toISOString(), before: current?.quantity ?? 0, after: quantity, reason: reason.trim() }, ...(current?.history || [])],
    }
    if (index === -1) data.inventory.push(record)
    else data.inventory[index] = record
  })
}
