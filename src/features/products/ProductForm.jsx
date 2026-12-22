import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import ImageUploader from '../../components/ImageUploader'
import { Button, Checkbox, Field, Form, SelectField } from '../../components/ui'
import { discount } from '../../services/format'
import { saveProduct } from './products.service'

<<<<<<< HEAD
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
=======
const newVariant = () => ({ key: crypto.randomUUID(), label: '', price: '', mrp: '', stock: '' })

export default function ProductForm({ product, categories, sellerId, close }) {
  const [gallery, setGallery] = useState(product.gallery || [])
  const [variants, setVariants] = useState(() => (product.variants || []).map((variant) => ({ ...variant, key: crypto.randomUUID() })))
  function save(values) {
    saveProduct(sellerId, {
      ...product, name: values.get('name').trim(), description: values.get('description').trim(),
      categoryId: values.get('categoryId'), unit: values.get('unit').trim(),
      price: Number(values.get('price')), mrp: Number(values.get('mrp')), stock: Number(values.get('stock')),
      inStock: values.has('inStock'), gallery,
      variants: variants.map(({ label, price, mrp, stock }) => ({ label: label.trim(), price: Number(price), mrp: Number(mrp), stock: Number(stock) })),
    })
    close()
  }
  function update(key, change) {
    setVariants((current) => current.map((variant) => variant.key === key ? { ...variant, ...change } : variant))
  }
  return <Form onSave={save} onClose={close}>
    <Field label="Product name" name="name" required defaultValue={product.name} />
    <SelectField label="Category" name="categoryId" options={categories} placeholder="Choose category" required defaultValue={product.categoryId || ''} />
    <Field label="Unit" name="unit" required placeholder="500 g" defaultValue={product.unit} />
    <Field label="Stock quantity" name="stock" type="number" min="0" step="1" required defaultValue={product.stock ?? 0} />
    <Field label="Selling price (₹)" name="price" type="number" min="0" step="0.01" required defaultValue={product.price} />
    <Field label="MRP (₹)" name="mrp" type="number" min="0" step="0.01" required defaultValue={product.mrp} />
    <Field full label="Description"><textarea className="control" name="description" rows="2" defaultValue={product.description} /></Field>
    <Checkbox label="Available for sale" name="inStock" defaultChecked={product.inStock ?? true} />
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
    <ImageUploader label="Product images" images={gallery} onChange={setGallery} multiple />
    <div className="sm:col-span-2">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Variants</h3>
<<<<<<< HEAD
        <Button onClick={() => setVariants([...variants, { key: crypto.randomUUID(), label: '', price: '', mrp: '', inStock: true }])}><Plus size={15} /> Add variant</Button>
      </div>
      {variants.map((variant) => <div key={variant.key} className="mb-2 grid grid-cols-2 items-end gap-2 rounded-lg border border-line p-3 sm:grid-cols-[2fr_1fr_1fr_auto]">
        <Field label="Label" required value={variant.label} onChange={(event) => update(variant.key, { label: event.target.value })} />
        <Field label="Price (₹)" type="number" min="0" step="0.01" required value={variant.price} onChange={(event) => update(variant.key, { price: event.target.value })} />
        <Field label="MRP (₹)" type="number" min="0" step="0.01" required value={variant.mrp} onChange={(event) => update(variant.key, { mrp: event.target.value })} />
        <Button variant="ghost" aria-label="Remove variant" onClick={() => setVariants(variants.filter((item) => item.key !== variant.key))}><X size={17} /></Button>
        <label className="col-span-2 flex items-center gap-2 text-xs">
          <input type="checkbox" checked={variant.inStock} onChange={(event) => update(variant.key, { inStock: event.target.checked })} /> Available
        </label>
        <span className="text-xs text-muted">{discount(variant.price, variant.mrp)}% off</span>
=======
        <Button onClick={() => setVariants((current) => [...current, newVariant()])}><Plus size={15} /> Add variant</Button>
      </div>
      {variants.map((variant) => <div key={variant.key} className="mb-2 grid grid-cols-2 items-end gap-2 rounded-lg border border-line p-3 sm:grid-cols-4">
        <Field label="Label" required value={variant.label} onChange={(event) => update(variant.key, { label: event.target.value })} />
        <Field label="Price (₹)" type="number" min="0" step="0.01" required value={variant.price} onChange={(event) => update(variant.key, { price: event.target.value })} />
        <Field label="MRP (₹)" type="number" min="0" step="0.01" required value={variant.mrp} onChange={(event) => update(variant.key, { mrp: event.target.value })} />
        <Field label="Stock" type="number" min="0" step="1" required value={variant.stock} onChange={(event) => update(variant.key, { stock: event.target.value })} />
        <div className="col-span-2 flex items-center justify-between sm:col-span-4">
          <span className="text-xs text-muted">{discount(Number(variant.price), Number(variant.mrp))}% off</span>
          <Button variant="ghost" onClick={() => setVariants((current) => current.filter((item) => item.key !== variant.key))}><X size={15} /> Remove variant</Button>
        </div>
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
      </div>)}
    </div>
  </Form>
}
