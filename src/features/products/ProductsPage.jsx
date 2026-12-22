import { useState } from 'react'
import { CrudPage } from '../../components/CrudPage'
import { Badge, Details, Filter, ImageThumb } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { discount, money } from '../../services/format'
import ProductForm from './ProductForm'
import { deleteProduct } from './products.service'

export default function ProductsPage() {
  const { products, categories, subcategories } = useData()
  const [category, setCategory] = useState('')
  const [status, setStatus] = useState('')
  const categoryName = (id) => categories.find((item) => item.id === id)?.name || '—'
  const visibility = (product) => product.isActive ? 'Visible' : 'Hidden'
  const columns = [
    { key: 'name', label: 'Product', render: (item) => <div className="flex items-center gap-3"><ImageThumb src={item.image} /><div><p className="font-semibold">{item.name}</p><p className="text-xs text-muted">{item.id} · {item.unit}</p></div></div> },
    { key: 'categoryId', label: 'Category', render: (item) => categoryName(item.categoryId) },
    { key: 'price', label: 'Selling price', render: (item) => money(item.price) },
    { key: 'mrp', label: 'MRP', render: (item) => money(item.mrp) },
    { key: 'discount', label: 'Discount', render: (item) => `${discount(item.price, item.mrp)}%` },
    { key: 'availability', label: 'Availability', render: (item) => <Badge>{item.inStock ? 'Available' : 'Unavailable'}</Badge> },
    { key: 'isActive', label: 'Visibility', render: (item) => <Badge>{visibility(item)}</Badge> },
  ]
  const rows = products.filter((item) => (!category || item.categoryId === category) &&
    (!status || (status === 'Available' ? item.inStock : status === 'Unavailable' ? !item.inStock : visibility(item) === status)))
  return <CrudPage title="Products" description="Manage the customer catalog, product imagery and pricing." noun="product" wide
    rows={rows} columns={columns} onDelete={deleteProduct} searchFields={(item) => [item.name, item.id, item.unit, categoryName(item.categoryId)]}
    filterKey={`${category}|${status}`} filters={<>
      <Filter label="All categories" value={category} onChange={setCategory} options={categories} />
      <Filter label="All statuses" value={status} onChange={setStatus} options={['Visible', 'Hidden', 'Available', 'Unavailable']} />
    </>}
    renderForm={(product, close) => <ProductForm product={product} close={close} categories={categories} subcategories={subcategories} />}
    renderDetail={(product) => <>
      <div className="mb-4 flex flex-wrap gap-2">{product.gallery.map((image, index) => <ImageThumb key={index} src={image} alt={product.name} className="size-20" />)}</div>
      <Details entries={[
        ['Product ID', product.id], ['Category', categoryName(product.categoryId)],
        ['Subcategory', subcategories.find((item) => item.id === product.subcategoryId)?.name], ['Unit', product.unit],
        ['Selling price', money(product.price)], ['MRP', money(product.mrp)], ['Discount', `${discount(product.price, product.mrp)}%`], ['Visibility', visibility(product)],
      ]} />
      {product.description && <p className="mt-4 text-sm">{product.description}</p>}
      {product.variants.length > 0 && <div className="mt-4"><h3 className="mb-2 text-sm font-bold">Variants</h3><ul className="space-y-1 text-sm">
        {product.variants.map((variant, index) => <li key={index}>{variant.label} · {money(variant.price)} (MRP {money(variant.mrp)}) · {variant.inStock ? 'Available' : 'Unavailable'}</li>)}
      </ul></div>}
    </>} />
}
