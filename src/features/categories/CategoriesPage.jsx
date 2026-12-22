import { useState } from 'react'
import { CrudPage } from '../../components/CrudPage'
import ImageUploader from '../../components/ImageUploader'
import Tabs from '../../components/Tabs'
import { Badge, Checkbox, Field, Form, ImageThumb, SelectField } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { deleteCategory, saveCategory } from './categories.service'

const sections = [
  ['categories', 'Categories', 'category'], ['categorySections', 'Sections', 'section'], ['subcategories', 'Subcategories', 'subcategory'],
]

function CategoryForm({ record, collection, data, close }) {
  const [images, setImages] = useState(record.imageUrl ? [record.imageUrl] : [])
  return <Form onClose={close} onSave={(values) => {
    const next = { ...record, name: values.get('name').trim(), sortOrder: Number(values.get('sortOrder')), isActive: values.has('isActive') }
    if (collection === 'categorySections') next.isPromotional = values.has('isPromotional')
    else next.imageUrl = images[0] || ''
    if (collection === 'categories') {
      next.sectionId = values.get('sectionId')
      next.listingHeading = values.get('listingHeading').trim()
      next.subtitle = values.get('subtitle').trim()
      next.targetCategoryId = values.get('targetCategoryId') || undefined
    }
    if (collection === 'subcategories') next.categoryId = values.get('categoryId')
    saveCategory(collection, next)
    close()
  }}>
    <Field label="Name" name="name" required defaultValue={record.name} />
    <Field label="Display order" name="sortOrder" type="number" min="0" step="1" required defaultValue={record.sortOrder ?? 0} />
    {collection === 'categories' && <>
      <SelectField label="Section" name="sectionId" options={data.categorySections} required placeholder="Choose section" defaultValue={record.sectionId || ''} />
      <SelectField label="Target category" name="targetCategoryId" options={data.categories.filter((item) => item.id !== record.id)} placeholder="Open this category" defaultValue={record.targetCategoryId || ''} />
      <Field label="Listing heading" name="listingHeading" defaultValue={record.listingHeading} />
      <Field label="Subtitle" name="subtitle" defaultValue={record.subtitle} />
    </>}
    {collection === 'subcategories' && <SelectField label="Category" name="categoryId" options={data.categories} required placeholder="Choose category" defaultValue={record.categoryId || ''} />}
    <Checkbox label="Visible in storefront" name="isActive" defaultChecked={record.isActive ?? true} />
    {collection === 'categorySections'
      ? <Checkbox label="Promotional section" name="isPromotional" defaultChecked={record.isPromotional} />
      : <ImageUploader label="Category image" images={images} onChange={setImages} />}
  </Form>
}

export default function CategoriesPage() {
  const data = useData()
  const [collection, setCollection] = useState('categories')
  const [, , noun] = sections.find(([id]) => id === collection)
  const parent = collection === 'categories' ? data.categorySections : data.categories
  const columns = [
    { key: 'name', label: 'Name', render: (row) => <div className="flex items-center gap-2 font-semibold">{collection !== 'categorySections' && <ImageThumb src={row.imageUrl} />}{row.name}</div> },
    { key: 'parent', label: collection === 'categorySections' ? 'Type' : 'Parent', render: (row) =>
      collection === 'categorySections' ? (row.isPromotional ? 'Promotional' : 'Standard') : (parent.find((item) => item.id === (row.sectionId || row.categoryId))?.name || '—') },
    { key: 'sortOrder', label: 'Display order' },
    { key: 'isActive', label: 'Visibility', render: (row) => <Badge>{row.isActive ? 'Visible' : 'Hidden'}</Badge> },
  ]
  return <CrudPage key={collection} title="Categories" noun={noun} description="Organize the storefront into sections, categories and subcategories."
    extra={<Tabs label="Category type" items={sections} value={collection} onChange={setCollection} />}
    rows={[...data[collection]].sort((a, b) => a.sortOrder - b.sortOrder)} columns={columns}
    searchFields={(row) => [row.name, row.subtitle, parent.find((item) => item.id === (row.sectionId || row.categoryId))?.name]}
    onDelete={(id) => deleteCategory(collection, id)}
    renderForm={(record, close) => <CategoryForm record={record} close={close} collection={collection} data={data} />} />
}
