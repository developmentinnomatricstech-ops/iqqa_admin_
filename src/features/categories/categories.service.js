import { changeData } from '../../services/localData'

export function saveCategory(collection, record) {
  if (!record.name.trim()) throw new Error('Enter a name.')
  changeData((data) => {
    const index = data[collection].findIndex((item) => item.id === record.id)
    const previous = data[collection][index]
    if (collection === 'subcategories' && previous && previous.categoryId !== record.categoryId &&
        data.products.some((item) => item.subcategoryId === record.id)) {
      throw new Error('Move products out of this subcategory before changing its parent category.')
    }
    if (index === -1) data[collection].push({ ...record, id: `CAT-${crypto.randomUUID().slice(0, 8)}` })
    else data[collection][index] = record
    if (collection === 'subcategories' && previous && previous.name !== record.name) {
      data.products = data.products.map((item) => item.subcategoryId === record.id ? { ...item, subcategory: record.name } : item)
    }
  })
}

export function deleteCategory(collection, id) {
  changeData((data) => {
    if (collection === 'categorySections' && data.categories.some((category) => category.sectionId === id)) {
      throw new Error('Move or delete the categories in this section first.')
    }
    if (collection === 'categories' && (data.subcategories.some((item) => item.categoryId === id) || data.products.some((item) => item.categoryId === id))) {
      throw new Error('Move or delete this category’s subcategories and products first.')
    }
    if (collection === 'subcategories' && data.products.some((item) => item.subcategoryId === id)) {
      throw new Error('Move products out of this subcategory before deleting it.')
    }
    data[collection] = data[collection].filter((item) => item.id !== id)
    if (collection === 'categories') data.banners = data.banners.map((banner) => banner.target === id ? { ...banner, target: '' } : banner)
  })
}
