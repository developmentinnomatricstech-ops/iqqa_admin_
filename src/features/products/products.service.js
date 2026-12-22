import { changeData } from '../../services/localData'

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
    if (index === -1) data.products.push(record)
    else data.products[index] = record
  })
}

export function deleteProduct(id) {
  changeData((data) => {
    data.products = data.products.filter((item) => item.id !== id)
    data.inventory = data.inventory.filter((item) => item.productId !== id)
    data.homepage = data.homepage.map((section) => ({ ...section, productIds: section.productIds.filter((productId) => productId !== id) }))
  })
}
