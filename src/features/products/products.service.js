import { changeData } from '../../services/localData'

function validPrice(item) {
  return Number.isFinite(item.price) && Number.isFinite(item.mrp) &&
    item.price >= 0 && item.price <= item.mrp && Number.isInteger(item.stock) && item.stock >= 0
}

export function saveProduct(sellerId, product) {
  if (!product.name.trim() || !product.unit.trim()) throw new Error('Enter a product name and unit.')
  if (![product, ...product.variants].every(validPrice)) throw new Error('Stock must be a whole number and selling prices must be between zero and MRP.')
  const labels = product.variants.map((item) => item.label.trim().toLowerCase())
  if (labels.includes('') || new Set(labels).size !== labels.length) throw new Error('Enter a unique label for every variant.')
  changeData((data) => {
    if (!data.categories.some((item) => item.id === product.categoryId && item.sellerId === sellerId)) {
      throw new Error('Choose a category from your catalog.')
    }
    const index = data.products.findIndex((item) => item.id === product.id && item.sellerId === sellerId)
    if (product.id && index === -1) throw new Error('Product not found in your catalog.')
    const record = { ...product, sellerId, id: product.id || `PRD-${crypto.randomUUID().slice(0, 8)}`, image: product.gallery[0] || '' }
    if (index === -1) data.products.push(record)
    else data.products[index] = record
  })
}

export function deleteProduct(sellerId, productId) {
  changeData((data) => {
    if (!data.products.some((product) => product.id === productId && product.sellerId === sellerId)) throw new Error('Product not found in your catalog.')
    data.products = data.products.filter((product) => product.id !== productId || product.sellerId !== sellerId)
  })
}

export function saveCategory(sellerId, category) {
  const name = category.name.trim()
  if (!name) throw new Error('Enter a category name.')
  changeData((data) => {
    const index = data.categories.findIndex((item) => item.id === category.id && item.sellerId === sellerId)
    if (category.id && index === -1) throw new Error('Category not found in your catalog.')
    if (data.categories.some((item) => item.sellerId === sellerId && item.id !== category.id && item.name.toLowerCase() === name.toLowerCase())) {
      throw new Error('A category with this name already exists.')
    }
    if (index === -1) data.categories.push({ id: crypto.randomUUID(), sellerId, name })
    else data.categories[index] = { ...data.categories[index], name }
  })
}

export function deleteCategory(sellerId, categoryId) {
  changeData((data) => {
    if (data.products.some((item) => item.sellerId === sellerId && item.categoryId === categoryId)) {
      throw new Error('Move products to another category before deleting this one.')
    }
    data.categories = data.categories.filter((item) => item.id !== categoryId || item.sellerId !== sellerId)
  })
}
