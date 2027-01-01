import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import FoodTypeBadge, { resolveFoodType } from '../../components/FoodTypeBadge'
import { Badge, Button, Checkbox, Dialog, Field, Form, ImageThumb, PageHeader, SearchBox, TableSkeleton, Toolbar } from '../../components/ui'
import { matches } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { change, create, image, inr, ist, remove, update } from '../catalog/api'
import ImageUpload from '../catalog/ImageUpload'
import { fetchEntryProducts, fetchTaxonomy } from './categories.service'
import CategoryTree, { childLevel, levels, makeTree, searchTree } from './CategoryTree'

const pathFor = ({ kind, id }) => `taxonomy/${kind}${id ? '/' + id : ''}`
const branches = (data) => [...data.groups, ...data.categories].map(({ id }) => id)
const formValues = ({ name, sortOrder, parentId, active }) => ({ name, sortOrder, parentId: parentId ?? null, active })

export default function CategoriesPage() {
  const [data, setData] = useState(null)
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(() => new Set())
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [editor, setEditor] = useState(null)
  const [media, setMedia] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [productsTarget, setProductsTarget] = useState(null)

  function load() {
    setError('')
    return fetchTaxonomy().then(setData).catch((failure) => setError(failure.message))
  }

  useEffect(() => {
    let active = true
    fetchTaxonomy().then((result) => {
      if (!active) return
      setData(result)
      setExpanded(new Set(result.groups.map(({ id }) => id)))
    }).catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [])

  useRealtimeRefresh(['categories', 'products'], () => {
    fetchTaxonomy().then((result) => { setData(result); setError('') }).catch(() => {})
  })

  const searching = query.trim().toLowerCase()
  const rows = data ? searchTree(makeTree(data), searching) : []

  function toggleBranch(id) {
    setExpanded((current) => {
      const next = new Set(current)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function add(parent) {
    const kind = parent ? childLevel[parent.kind] : 'groups'
    const parentId = parent?.id
    const last = data[kind].reduce((max, row) => row.parentId === parentId ? Math.max(max, row.sortOrder) : max, 0)
    setEditor({ kind, parentId, parentName: parent?.name, sortOrder: Math.min(last + 10, 99999) })
  }

  async function run(action, message) {
    setBusy(true)
    setError('')
    try {
      await action()
      toast.success(message)
      await load()
    } catch (failure) { setError(failure.message) }
    finally { setBusy(false) }
  }

  function move(siblings, id, destination) {
    const ids = siblings.map((row) => row.id)
    const index = ids.indexOf(id)
    if (busy || searching || index === destination || index < 0 || destination < 0 || destination >= ids.length) return
    ids.splice(index, 1)
    ids.splice(destination, 0, id)
    const { kind, parentId } = siblings[0]
    return run(() => change(`taxonomy/${kind}/order`, { ids, parentId: parentId ?? null }), 'Display order saved')
  }

  return <>
    <PageHeader title="Categories" description="Manage catalog groups, categories and subcategories."
      action={<Button variant="primary" disabled={!data || busy} onClick={() => add()}><Plus size={16} /> Add group</Button>} />
    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox placeholder="Search categories" value={query} onChange={(value) => {
          setQuery(value)
          if (value.trim() && data) setExpanded(new Set(branches(data)))
        }} />
        <Button disabled={!data?.groups.length} onClick={() => setExpanded(new Set(branches(data)))}>Expand all</Button>
        <Button disabled={!expanded.size} onClick={() => setExpanded(new Set())}>Collapse all</Button>
      </Toolbar>
      {error && <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p><Button disabled={busy} onClick={load}>Reload</Button>
      </div>}
      {!data && !error && <div role="status" aria-busy="true">
        <span className="sr-only">Loading categories…</span>
        <div className="loading-bar" aria-hidden="true" />
        <div className="space-y-3 p-3 sm:p-4" aria-hidden="true">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="space-y-2">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3">
              <div className="space-y-2">
                <span className="skeleton block h-3.5 w-36 rounded-md" />
                <span className="skeleton block h-2.5 w-24 rounded-md" />
              </div>
              <span className="skeleton h-8 w-24 rounded-lg" />
            </div>
            {i < 2 && <div className="ml-4 border-l border-line pl-4">
              <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-2.5">
                <span className="skeleton size-9 rounded-lg" />
                <span className="skeleton h-3 w-28 rounded-md" />
              </div>
            </div>}
          </div>)}
        </div>
      </div>}
      {data && <div className="space-y-3 p-4 sm:p-5">
        {rows.length === 0 ? <p className="py-5 text-center text-sm text-muted">{searching ? 'No matching categories.' : 'Add a group to start your category tree.'}</p> : <>
          <p className="text-xs text-muted">{searching ? 'Clear search to reorder entries.' : 'Drag entries or use the arrow buttons to reorder within the same parent.'}</p>
          <CategoryTree rows={rows} expanded={expanded} onExpand={toggleBranch} onAdd={add} onEdit={setEditor}
            onMedia={setMedia} onDelete={setDeleting} onMove={move} onViewProducts={setProductsTarget} busy={busy} searching={Boolean(searching)}
            onToggle={(row) => run(() => update(pathFor(row), formValues({ ...row, active: !row.active })), row.active ? 'Entry deactivated' : 'Entry activated')} />
        </>}
      </div>}
    </section>
    {editor && <Dialog title={(editor.id ? 'Edit ' : 'Add ') + levels[editor.kind].toLowerCase()} onClose={() => setEditor(null)}>
      {editor.parentName && <p className="mb-4 text-sm text-muted">Parent · {editor.parentName}</p>}
      <Form onClose={() => setEditor(null)} label={editor.id ? 'Save changes' : 'Add ' + levels[editor.kind].toLowerCase()} onSave={async (fields) => {
        const values = formValues({ ...editor, name: fields.get('name'), active: fields.has('active') })
        await (editor.id ? update(pathFor(editor), values) : create(pathFor(editor), values))
        if (!editor.id && editor.parentId) setExpanded((current) => new Set([...current, editor.parentId]))
        setEditor(null)
        await load()
      }}>
        <Field label="Name" name="name" full required maxLength={100} defaultValue={editor.name} />
        <Checkbox label="Active" name="active" defaultChecked={editor.active ?? true} />
      </Form>
    </Dialog>}
    {media && <Dialog title={media.name + ' image'} onClose={() => setMedia(null)}>
      <ImageUpload images={media.imageUrl ? [{ id: media.id, url: media.imageUrl }] : []} onUpload={async (file) => {
        const added = await image('PUT', pathFor(media) + '/image', file)
        setMedia((current) => current?.id === media.id ? { ...current, imageUrl: added.url } : current)
        await load()
      }} onRemove={async () => {
        await remove(pathFor(media) + '/image')
        setMedia((current) => current?.id === media.id ? { ...current, imageUrl: '' } : current)
        await load()
      }} />
    </Dialog>}
    {deleting && <Dialog title={'Delete ' + deleting.name + '?'} onClose={() => setDeleting(null)}>
      <p className="text-sm text-muted">This permanently deletes the entry and removes its catalog image. Entries with child categories or associated products cannot be deleted.</p>
      <Form label="Delete" submitVariant="danger" success="Entry deleted" onClose={() => setDeleting(null)} onSave={async () => {
        await remove(pathFor(deleting))
        setDeleting(null)
        await load()
      }} />
    </Dialog>}
    {productsTarget && <CategoryProductsDialog entry={productsTarget} taxonomy={data} onChanged={load} onClose={() => setProductsTarget(null)} />}
  </>
}

function CategoryProductsDialog({ entry, taxonomy, onChanged, onClose }) {
  const [products, setProducts] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [deletingProduct, setDeletingProduct] = useState(null)
  const latestTaxonomy = useRef(taxonomy)
  latestTaxonomy.current = taxonomy

  useEffect(() => {
    const controller = new AbortController()
    setProducts(null)
    setError('')
    setDeletingProduct(null)
    fetchEntryProducts(entry, latestTaxonomy.current, controller.signal)
      .then((items) => { if (!controller.signal.aborted) setProducts(items) })
      .catch((failure) => { if (!controller.signal.aborted) setError(failure.message) })
    return () => controller.abort()
  }, [entry, attempt])

  const filtered = useMemo(() => (products || []).filter((item) =>
    matches(query, item.name, item.brand, item.sellerName, item.categoryName, item.subcategoryName, item.status, resolveFoodType(item)),
  ), [products, query])

  const count = products ? products.length : (entry.productCount ?? 0)

  return <Dialog title={`${entry.name} · Products`} onClose={onClose} wide>
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5 text-xs font-medium text-muted">
        <span>
          {levels[entry.kind]} · {count} {count === 1 ? 'product' : 'products'}
        </span>
        <Link to="/products" className="subtle-link text-xs" onClick={onClose}>Open Products page</Link>
      </div>

      {deletingProduct ? <Form onClose={() => setDeletingProduct(null)} submitVariant="danger" label="Delete product" success="Product deleted"
        onSave={async () => {
          await remove('products/' + deletingProduct.id)
          setProducts((current) => (current || []).filter((item) => item.id !== deletingProduct.id))
          setDeletingProduct(null)
          await onChanged()
        }}>
        <p className="rounded-xl border border-line bg-surface-2 p-4 text-sm font-medium text-ink sm:col-span-2">
          Delete {deletingProduct.name} from both panels and the customer catalog? Historical records are retained.
        </p>
      </Form> : error ? <div className="space-y-3 rounded-xl border border-line p-4">
        <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>
        <Button size="sm" onClick={() => setAttempt((v) => v + 1)}>Retry</Button>
      </div> : !products ? <div className="overflow-hidden rounded-xl border border-line">
        <TableSkeleton columns={4} rows={4} label="Loading products…" />
      </div> : <>
        {products.length > 0 && <SearchBox value={query} onChange={setQuery} placeholder="Search products in this category…" className="w-full" />}
        {filtered.length === 0 ? <p className="rounded-xl border border-line bg-surface-2 px-4 py-8 text-center text-sm text-muted">
          {products.length === 0 ? `No products found in ${entry.name}.` : 'No matching products.'}
        </p> : <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {filtered.map((product) => <li key={product.id} className="flex flex-wrap items-start justify-between gap-3 p-3.5 transition-colors hover:bg-surface-2">
            <div className="flex min-w-0 flex-1 items-start gap-3">
              <ImageThumb src={product.images?.[0]?.url} alt={product.name} className="size-12 rounded-xl" />
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <strong className="break-words text-sm font-bold text-ink">{product.name}</strong>
                  {product.brand && <span className="text-xs font-medium text-muted">· {product.brand}</span>}
                </div>
                <p className="text-xs text-muted">
                  {[product.sellerName, product.categoryName, product.subcategoryName].filter(Boolean).join(' · ')}
                </p>
                {Array.isArray(product.variants) && product.variants.length > 0 && <p className="text-xs text-muted tabular-nums">
                  {product.variants.map((v) => `${v.label}${v.unit ? ` (${v.unit})` : ''}: ${inr(v.pricePaise)}`).join(' · ')}
                </p>}
              </div>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <div className="flex flex-wrap items-center justify-end gap-1.5">
                <FoodTypeBadge item={product} fallback={null} />
                <Badge>{product.status}</Badge>
                <Badge>{product.available ? 'Available' : 'Unavailable'}</Badge>
                <Button size="sm" variant="danger" onClick={() => setDeletingProduct(product)}>
                  <Trash2 size={14} aria-hidden="true" /> Delete
                </Button>
              </div>
              {product.updatedAt && <span className="text-[11px] text-muted tabular-nums">{ist(product.updatedAt)}</span>}
            </div>
          </li>)}
        </ul>}
      </>}
    </div>
  </Dialog>
}
