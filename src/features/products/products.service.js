import { changeData } from '../../services/localData'

<<<<<<< HEAD
export function saveProduct(product) {
  if (!product.name.trim()) throw new Error('Enter a product name.')
  if (product.price > product.mrp || product.variants.some((variant) => variant.price > variant.mrp)) {
    throw new Error('Selling prices must be equal to or below their MRP.')
  }
  if (product.variants.some((variant) => !variant.label.trim())) throw new Error('Enter a name for each variant.')
  changeData((data) => {
    const category = data.categories.find((item) => item.id === product.categoryId)
    const subcategory = data.subcategories.find((item) => item.id === product.subcategoryId)
    if (!category || (product.subcategoryId && subcategory?.categoryId !== category.id)) throw new Error('Choose a valid category and subcategory.')
    const index = data.products.findIndex((item) => item.id === product.id)
    const record = {
      ...product, id: product.id || `PRD-${crypto.randomUUID().slice(0, 8)}`,
      subcategory: subcategory?.name || '', image: product.gallery[0] || '',
    }
=======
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
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
    if (index === -1) data.products.push(record)
    else data.products[index] = record
  })
}

<<<<<<< HEAD
export function deleteProduct(id) {
  changeData((data) => {
    data.products = data.products.filter((item) => item.id !== id)
    data.inventory = data.inventory.filter((item) => item.productId !== id)
    data.homepage = data.homepage.map((section) => ({ ...section, productIds: section.productIds.filter((productId) => productId !== id) }))
=======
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
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
  })
}
