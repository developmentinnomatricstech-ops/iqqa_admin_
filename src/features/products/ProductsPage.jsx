import { useState } from 'react'
import { CrudPage } from '../../components/CrudPage'
import Tabs from '../../components/Tabs'
import { Badge, Details, Field, Filter, Form, ImageThumb, Table } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { discount, money } from '../../services/format'
import { useAuth } from '../auth/AuthContext'
import ProductForm from './ProductForm'
import { deleteCategory, deleteProduct, saveCategory } from './products.service'

const availability = (product) => !product.inStock ? 'Unavailable'
  : product.stock > 0 || product.variants.some((item) => item.stock > 0) ? 'Available' : 'Out of stock'

export default function ProductsPage() {
  const sellerId = useAuth().session.user.sellerId
  const data = useData()
  const products = data.products.filter((item) => item.sellerId === sellerId)
  const categories = data.categories.filter((item) => item.sellerId === sellerId)
  const [tab, setTab] = useState('products')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('')
  const categoryName = (id) => categories.find((item) => item.id === id)?.name
  const tabs = <Tabs label="Catalog" items={[['products', 'Products'], ['categories', 'Categories']]} value={tab} onChange={setTab} />

  if (tab === 'categories') return <CrudPage key="categories" title="Products" noun="category" extra={tabs}
    description="Organize your products into categories." rows={categories} searchFields={(item) => [item.name]}
    columns={[
      { key: 'name', label: 'Category', render: (item) => <strong>{item.name}</strong> },
      { key: 'count', label: 'Products', render: (item) => products.filter((product) => product.categoryId === item.id).length },
    ]}
    onDelete={(id) => deleteCategory(sellerId, id)}
    renderForm={(category, close) => <Form onClose={close} onSave={(values) => {
      saveCategory(sellerId, { ...category, name: values.get('name') })
      close()
    }}><Field full label="Category name" name="name" required defaultValue={category.name} /></Form>} />

  const rows = products.filter((item) => (!categoryId || item.categoryId === categoryId) && (!status || availability(item) === status))
  const columns = [
    { key: 'name', label: 'Product', render: (item) => <div className="flex items-center gap-3">
      <ImageThumb src={item.image} /><div><p className="font-semibold">{item.name}</p><p className="text-xs text-muted">{item.id} · {item.unit}</p></div>
    </div> },
    { key: 'category', label: 'Category', render: (item) => categoryName(item.categoryId) || '—' },
    { key: 'price', label: 'Selling price', render: (item) => money(item.price) },
    { key: 'mrp', label: 'MRP', render: (item) => money(item.mrp) },
    { key: 'discount', label: 'Discount', render: (item) => `${discount(item.price, item.mrp)}%` },
    { key: 'stock', label: 'Stock', render: (item) => item.variants.reduce((sum, variant) => sum + variant.stock, item.stock) },
    { key: 'status', label: 'Availability', render: (item) => <Badge>{availability(item)}</Badge> },
  ]
  return <CrudPage key="products" title="Products" noun="product" wide extra={tabs}
    description="Manage your catalog, pricing, variants and stock." rows={rows} columns={columns}
    searchFields={(item) => [item.name, item.id, categoryName(item.categoryId)]} filterKey={`${categoryId}|${status}`}
    filters={<><Filter label="All categories" value={categoryId} onChange={setCategoryId} options={categories} />
      <Filter label="All availability" value={status} onChange={setStatus} options={['Available', 'Unavailable', 'Out of stock']} /></>}
    onDelete={(id) => deleteProduct(sellerId, id)}
    renderForm={(product, close) => categories.length
      ? <ProductForm product={product} categories={categories} sellerId={sellerId} close={close} />
      : <p className="text-sm text-muted">Create a category before adding your first product.</p>}
    renderDetail={(product) => <>
      <div className="mb-4 flex flex-wrap gap-2">{product.gallery.map((image, index) => <ImageThumb key={index} src={image} alt={product.name} className="size-20" />)}</div>
      <Details entries={[
        ['Product ID', product.id], ['Category', categoryName(product.categoryId)], ['Unit', product.unit], ['Base stock', String(product.stock)],
        ['Selling price', money(product.price)], ['MRP', money(product.mrp)], ['Discount', `${discount(product.price, product.mrp)}%`], ['Availability', availability(product)],
      ]} />
      {product.description && <p className="mt-4 text-sm">{product.description}</p>}
      {product.variants.length > 0 && <div className="mt-4 overflow-hidden rounded-xl border border-line">
        <Table rows={product.variants.map((item) => ({ ...item, id: item.label }))} pageSize={Infinity} columns={[
          { key: 'label', label: 'Variant' }, { key: 'stock', label: 'Stock' },
          { key: 'price', label: 'Price', render: (item) => money(item.price) },
          { key: 'mrp', label: 'MRP', render: (item) => money(item.mrp) },
          { key: 'discount', label: 'Discount', render: (item) => `${discount(item.price, item.mrp)}%` },
        ]} />
      </div>}
    </>} />
}
