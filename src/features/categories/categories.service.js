import { list, read } from '../catalog/api'

export const fetchTaxonomy = () => read('taxonomy')

function buildEntryMatcher(entry, taxonomy) {
  const categories = taxonomy?.categories || []
  const subcategories = taxonomy?.subcategories || []

  if (entry.kind === 'groups') {
    const childCategories = categories.filter((c) => c.parentId === entry.id)
    const categoryIds = new Set(childCategories.map((c) => c.id))
    const categoryNames = new Set(childCategories.map((c) => c.name?.toLowerCase()).filter(Boolean))
    const childSubcategories = subcategories.filter((s) => categoryIds.has(s.parentId))
    const subcategoryIds = new Set(childSubcategories.map((s) => s.id))
    const subcategoryNames = new Set(childSubcategories.map((s) => s.name?.toLowerCase()).filter(Boolean))
    const groupName = entry.name?.toLowerCase()

    return (product) => {
      if (product.groupId) return product.groupId === entry.id
      if (product.categoryId && categoryIds.has(product.categoryId)) return true
      if (product.subcategoryId && subcategoryIds.has(product.subcategoryId)) return true
      const pGroup = product.groupName?.toLowerCase()
      if (pGroup && groupName) return pGroup === groupName
      const pCat = product.categoryName?.toLowerCase()
      const pSub = product.subcategoryName?.toLowerCase()
      return Boolean((pCat && categoryNames.has(pCat)) || (pSub && subcategoryNames.has(pSub)))
    }
  }

  if (entry.kind === 'categories') {
    const childSubcategories = subcategories.filter((s) => s.parentId === entry.id)
    const subcategoryIds = new Set(childSubcategories.map((s) => s.id))
    const subcategoryNames = new Set(childSubcategories.map((s) => s.name?.toLowerCase()).filter(Boolean))
    const categoryName = entry.name?.toLowerCase()

    return (product) => {
      if (product.categoryId) return product.categoryId === entry.id
      if (product.subcategoryId && subcategoryIds.has(product.subcategoryId)) return true
      const pCat = product.categoryName?.toLowerCase()
      if (pCat && categoryName && pCat === categoryName) return true
      const pSub = product.subcategoryName?.toLowerCase()
      return Boolean(pSub && subcategoryNames.has(pSub))
    }
  }

  const subcategoryName = entry.name?.toLowerCase()
  return (product) => {
    if (product.subcategoryId) return product.subcategoryId === entry.id
    const pSub = product.subcategoryName?.toLowerCase()
    if (pSub && subcategoryName) {
      if (pSub !== subcategoryName) return false
      return !product.categoryId || !entry.parentId || product.categoryId === entry.parentId
    }
    const pCat = product.categoryName?.toLowerCase()
    return Boolean(!product.categoryId && pCat && subcategoryName && pCat === subcategoryName)
  }
}

export async function fetchEntryProducts(entry, taxonomy, signal) {
  const first = await list('products', { page: 1 }, signal)
  const items = [...(first?.data || [])]
  const total = first?.meta?.total ?? items.length
  const pageSize = first?.meta?.pageSize || items.length || 20
  const maxPages = Math.min(Math.ceil(total / pageSize), 15)

  if (maxPages > 1) {
    const rest = await Promise.all(
      Array.from({ length: maxPages - 1 }, (_, i) => list('products', { page: i + 2 }, signal)),
    )
    for (const page of rest) items.push(...(page?.data || []))
  }

  const matchesEntry = buildEntryMatcher(entry, taxonomy)
  return items.filter(matchesEntry)
}
