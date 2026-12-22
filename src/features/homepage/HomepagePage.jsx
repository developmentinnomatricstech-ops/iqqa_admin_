import { useState } from 'react'
import { CrudPage } from '../../components/CrudPage'
import ImageUploader from '../../components/ImageUploader'
import Tabs from '../../components/Tabs'
import { Badge, Button, Checkbox, Dialog, Field, Form, ImageThumb, PageHeader, SelectField, Table } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { deleteBanner, saveBanner, saveHomepageSection } from './homepage.service'

function BannerForm({ banner, categories, close }) {
  const [images, setImages] = useState(banner.imageUrl ? [banner.imageUrl] : [])
  return <Form onClose={close} onSave={(values) => {
    saveBanner({ ...banner, name: values.get('name').trim(), imageUrl: images[0],
      target: values.get('target'), sortOrder: Number(values.get('sortOrder')), isActive: values.has('isActive') })
    close()
  }}>
    <Field label="Banner title" name="name" required defaultValue={banner.name} />
    <Field label="Display order" name="sortOrder" type="number" min="0" step="1" required defaultValue={banner.sortOrder ?? 0} />
    <SelectField label="Target category" name="target" options={categories} placeholder="No category link" defaultValue={banner.target || ''} />
    <Checkbox label="Visible on homepage" name="isActive" defaultChecked={banner.isActive ?? true} />
    <ImageUploader label="Banner image" images={images} onChange={setImages} />
  </Form>
}

export default function HomepagePage() {
  const { homepage, banners, products, categories } = useData()
  const [tab, setTab] = useState('sections')
  const [section, setSection] = useState(null)
  const tabs = <Tabs items={[['sections', 'Product sections'], ['banners', 'Banners']]} value={tab} onChange={setTab} label="Homepage content" />
  const title = 'Homepage'
  const description = 'Choose what appears on the customer homepage and in what order.'
  const byOrder = (a, b) => a.sortOrder - b.sortOrder
  const sharedColumns = [
    { key: 'sortOrder', label: 'Display order' },
    { key: 'isActive', label: 'Visibility', render: (row) => <Badge>{row.isActive ? 'Visible' : 'Hidden'}</Badge> },
  ]
  if (tab === 'banners') return <CrudPage title={title} description={description} noun="banner" extra={tabs}
    rows={[...banners].sort(byOrder)} searchFields={(row) => [row.name]} onDelete={deleteBanner}
    columns={[
      { key: 'name', label: 'Banner', render: (row) => <div className="flex items-center gap-2 font-semibold"><ImageThumb src={row.imageUrl} />{row.name}</div> },
      { key: 'target', label: 'Target category', render: (row) => categories.find((item) => item.id === row.target)?.name || '—' }, ...sharedColumns,
    ]} renderForm={(banner, close) => <BannerForm banner={banner} categories={categories} close={close} />} />

  const close = () => setSection(null)
  return <>
    <PageHeader title={title} description={description} />{tabs}
    <section className="panel overflow-hidden"><Table rows={[...homepage].sort(byOrder)} pageSize={Infinity} columns={[
      { key: 'name', label: 'Section', render: (row) => <strong>{row.name}</strong> },
      { key: 'products', label: 'Products', render: (row) => row.productIds.length }, ...sharedColumns,
      { key: 'actions', label: 'Actions', align: 'right', render: (row) => <Button onClick={() => setSection(row)}>Edit section</Button> },
    ]} /></section>
    {section && <Dialog title={section.name} onClose={close}>
      <Form onClose={close} onSave={(values) => {
        saveHomepageSection({ ...section, sortOrder: Number(values.get('sortOrder')),
          isActive: values.has('isActive'), productIds: values.getAll('productIds') })
        close()
      }}>
        <Field label="Display order" name="sortOrder" type="number" min="0" step="1" required defaultValue={section.sortOrder} />
        <Checkbox label="Visible on homepage" name="isActive" defaultChecked={section.isActive} />
        <fieldset className="sm:col-span-2"><legend className="field-label">Products in this section</legend>
          <div className="max-h-64 space-y-1 overflow-y-auto rounded-lg border border-line px-3">
            {products.length ? products.map((product) => <Checkbox key={product.id} label={product.name} name="productIds"
              defaultChecked={section.productIds.includes(product.id)} value={product.id} />) : <p className="py-3 text-sm text-muted">Add a product to the catalog first.</p>}
          </div>
        </fieldset>
      </Form>
    </Dialog>}
  </>
}
