import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import ImageUploader from '../../components/ImageUploader'
import { Button, Checkbox, Field, Form, SelectField } from '../../components/ui'
import { discount } from '../../services/format'
import { saveProduct } from './products.service'

export default function ProductForm({ product, categories, subcategories, close }) {
  const [categoryId, setCategory] = useState(product.categoryId || '')
  const [subcategoryId, setSubcategory] = useState(product.subcategoryId || '')
  const [gallery, setGallery] = useState(product.gallery || [])
  const [variants, setVariants] = useState(() => (product.variants || []).map((variant) => ({ ...variant, key: crypto.randomUUID() })))
  function save(values) {
    saveProduct({
      ...product, name: values.get('name').trim(), description: values.get('description').trim(),
      categoryId, subcategoryId, unit: values.get('unit').trim(), price: Number(values.get('price')),
      mrp: Number(values.get('mrp')), inStock: values.has('inStock'), isActive: values.has('isActive'),
      gallery, variants: variants.map(({ key, label, price, mrp, inStock }) => ({ label: label.trim(), price: Number(price), mrp: Number(mrp), inStock })),
    })
    close()
  }
  function update(key, values) {
    setVariants(variants.map((variant) => variant.key === key ? { ...variant, ...values } : variant))
  }
  return <Form onSave={save} onClose={close}>
    <Field label="Product name" name="name" required defaultValue={product.name} />
    <Field label="Unit" name="unit" required placeholder="500 g" defaultValue={product.unit} />
    <SelectField label="Category" options={categories} placeholder="Choose category" required value={categoryId}
      onChange={(event) => { setCategory(event.target.value); setSubcategory('') }} />
    <SelectField label="Subcategory" placeholder="No subcategory" options={subcategories.filter((item) => item.categoryId === categoryId)}
      value={subcategoryId} onChange={(event) => setSubcategory(event.target.value)} />
    <Field label="Selling price (₹)" name="price" type="number" min="0" step="0.01" required defaultValue={product.price} />
    <Field label="MRP (₹)" name="mrp" type="number" min="0" step="0.01" required defaultValue={product.mrp} />
    <Field full label="Description"><textarea name="description" className="control" rows="2" defaultValue={product.description} /></Field>
    <Checkbox label="Available for sale" name="inStock" defaultChecked={product.inStock ?? true} />
    <Checkbox label="Visible in storefront" name="isActive" defaultChecked={product.isActive ?? true} />
    <ImageUploader label="Product images" images={gallery} onChange={setGallery} multiple />
    <div className="sm:col-span-2">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Variants</h3>
        <Button onClick={() => setVariants([...variants, { key: crypto.randomUUID(), label: '', price: '', mrp: '', inStock: true }])}><Plus size={15} /> Add variant</Button>
      </div>
      {variants.map((variant) => <div key={variant.key} className="mb-2 grid grid-cols-2 items-end gap-2 rounded-lg border border-line p-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <div className="col-span-2 min-w-0 sm:col-span-1"><Field label="Label" required value={variant.label} onChange={(event) => update(variant.key, { label: event.target.value })} /></div>
        <Field label="Price (₹)" type="number" min="0" step="0.01" required value={variant.price} onChange={(event) => update(variant.key, { price: event.target.value })} />
        <Field label="MRP (₹)" type="number" min="0" step="0.01" required value={variant.mrp} onChange={(event) => update(variant.key, { mrp: event.target.value })} />
        <Button variant="danger" className="order-last col-span-2 justify-self-end sm:order-none sm:col-span-1" aria-label="Remove variant" onClick={() => setVariants(variants.filter((item) => item.key !== variant.key))}><X size={17} /></Button>
        <label className="col-span-1 flex items-center gap-2 self-center text-xs sm:col-span-2">
          <input type="checkbox" checked={variant.inStock} onChange={(event) => update(variant.key, { inStock: event.target.checked })} /> Available
        </label>
        <span className="self-center text-right text-xs text-muted sm:text-left">{discount(variant.price, variant.mrp)}% off</span>
      </div>)}
    </div>
  </Form>
}
