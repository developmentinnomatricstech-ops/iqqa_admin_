import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, EyeOff, Image as ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import ImageUploader from '../../components/ImageUploader'
import Tabs from '../../components/Tabs'
import { Badge, Button, Checkbox, ConfirmDialog, Dialog, Field, Filter, Form, ImageThumb, PageHeader, SearchBox, SelectField, Table, Toolbar } from '../../components/ui'
import { matches } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { fetchTaxonomy } from '../categories/categories.service'
import { deleteBanner, listBanners, saveBanner } from './homepage.service'

function BannerForm({ banner, categories, onSaved, onClose }) {
  const initialUrl = banner.imageUrl && /^https:\/\//i.test(banner.imageUrl) ? banner.imageUrl : ''
  const [images, setImages] = useState(banner.imageUrl ? [banner.imageUrl] : [])
  const [imageUrlInput, setImageUrlInput] = useState(initialUrl)

  function handleImagesChange(next) {
    setImages(next)
    const first = next[0] || ''
    setImageUrlInput(/^https:\/\//i.test(first) ? first : '')
  }

  function handleUrlChange(event) {
    const value = event.target.value
    setImageUrlInput(value)
    const trimmed = value.trim()
    if (!trimmed) {
      setImages([])
    } else if (/^https:\/\/\S+$/i.test(trimmed)) {
      setImages([trimmed])
    }
  }

  return <Form onClose={onClose} label={banner.id ? 'Save banner' : 'Add banner'} success={banner.id ? 'Banner updated' : 'Banner added'}
    onSave={async (values) => {
      await saveBanner({
        ...banner,
        name: values.get('name')?.trim() || '',
        subtitle: values.get('subtitle')?.trim() || '',
        imageUrl: images[0] || imageUrlInput.trim(),
        target: values.get('target'),
        sortOrder: Number(values.get('sortOrder')),
        isActive: values.has('isActive'),
      })
      await onSaved()
      onClose()
    }}>
    <Field label="Banner title (optional)" name="name" maxLength={100} defaultValue={banner.name || ''} />
    <Field label="Display order" name="sortOrder" type="number" min="0" step="1" required defaultValue={banner.sortOrder ?? 0} />
    <Field full label="Subtitle (optional)" name="subtitle" maxLength={140} defaultValue={banner.subtitle || ''} />
    <SelectField label="Target category" name="target" options={categories} placeholder="No category link" defaultValue={banner.target || ''} />
    <Checkbox label="Visible on homepage" name="isActive" defaultChecked={banner.isActive ?? true} />
    <Field full label="Image HTTPS URL (optional if uploading)" type="url" placeholder="https://ik.imagekit.io/..."
      value={imageUrlInput} onChange={handleUrlChange} />
    <ImageUploader
      label="Banner image (JPEG, PNG or WebP, max 4 MiB)"
      images={images}
      onChange={handleImagesChange}
      maxSize={4 * 1024 * 1024}
      maxLabel="4 MiB"
      allowedTypes={['image/jpeg', 'image/png', 'image/webp']}
      typeLabel="JPEG, PNG or WebP"
    />
  </Form>
}

export default function HomepagePage() {
  const [tab, setTab] = useState('banners')
  const [banners, setBanners] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [visibility, setVisibility] = useState('')
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const load = useCallback(({ silent = false } = {}) => {
    let active = true
    if (!silent) {
      setLoading(true)
      setError('')
    }
    Promise.all([
      listBanners(),
      fetchTaxonomy().catch(() => ({ groups: [], categories: [], subcategories: [] })),
    ]).then(([bannerList, taxonomy]) => {
      if (!active) return
      setBanners(bannerList)
      const list = (taxonomy?.categories || []).map((c) => ({ id: c.id, name: c.name }))
      setCategories(list)
      if (silent) setError('')
    }).catch((failure) => {
      if (active && !silent) setError(failure.message)
    }).finally(() => {
      if (active && !silent) setLoading(false)
    })
    return () => { active = false }
  }, [])

  useEffect(() => load(), [load])
  useRealtimeRefresh(['banners'], () => load({ silent: true }))

  const sorted = useMemo(
    () => [...banners].sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0)),
    [banners],
  )

  const filtered = useMemo(() => sorted.filter((row) => {
    if (visibility === 'visible' && !row.isActive) return false
    if (visibility === 'hidden' && row.isActive) return false
    const categoryName = categories.find((c) => c.id === row.target)?.name || ''
    return matches(query, row.name, row.subtitle, categoryName)
  }), [sorted, visibility, categories, query])

  const visibleBanners = useMemo(() => sorted.filter((row) => row.isActive), [sorted])

  async function toggleVisibility(row) {
    try {
      await saveBanner({ ...row, isActive: !row.isActive })
      toast.success(row.isActive ? 'Banner hidden' : 'Banner visible on homepage')
      load()
    } catch (failure) {
      toast.error(failure.message)
    }
  }

  return <>
    <PageHeader title="Banners" description="Manage storefront banners and display order for the customer homepage."
      action={<Button variant="primary" onClick={() => setEditing({})}><Plus size={16} /> Add banner</Button>} />

    <Tabs items={[['banners', 'Banners'], ['preview', 'Customer preview']]} value={tab} onChange={setTab} label="Banners content" />

    {error && <div className="panel mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
      <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p>
      <Button size="sm" onClick={load}>Retry</Button>
    </div>}

    {tab === 'banners' ? <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox value={query} onChange={setQuery} placeholder="Search banners…" />
        <Filter label="All visibilities" value={visibility} onChange={setVisibility}
          options={[{ id: 'visible', name: 'Visible' }, { id: 'hidden', name: 'Hidden' }]} />
      </Toolbar>
      <Table rows={filtered} pageSize={10} loading={loading} loadingLabel="Loading banners…" resetKey={`${query}|${visibility}`}
        empty="No homepage banners added yet. Click Add banner to create one."
        columns={[
          { key: 'name', label: 'Banner', render: (row) => <div className="flex items-center justify-end gap-3 text-left md:justify-start">
            <ImageThumb src={row.imageUrl} alt={row.name || 'Banner image'} className="size-12 rounded-xl" />
            <div className="min-w-0">
              <strong className="block break-words font-semibold text-ink">{row.name || 'Untitled banner'}</strong>
              {row.subtitle && <span className="block text-xs text-muted">{row.subtitle}</span>}
            </div>
          </div> },
          { key: 'target', label: 'Target category', render: (row) => categories.find((c) => c.id === row.target)?.name || '—' },
          { key: 'sortOrder', label: 'Display order', render: (row) => row.sortOrder ?? 0 },
          { key: 'isActive', label: 'Visibility', render: (row) => <Badge>{row.isActive ? 'Online' : 'Hidden'}</Badge> },
          { key: 'actions', label: 'Actions', align: 'right', render: (row) => <div className="flex flex-wrap justify-end gap-1.5 md:flex-nowrap">
            <Button size="sm" variant="ghost" className="px-2" aria-label={`Edit ${row.name || 'banner'}`} title="Edit" onClick={() => setEditing(row)}>
              <Pencil size={14} />
            </Button>
            <Button size="sm" variant="ghost" onClick={() => toggleVisibility(row)}>
              {row.isActive ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Show</>}
            </Button>
            <Button size="sm" variant="danger" onClick={() => setDeleting(row)}>
              <Trash2 size={14} /> Delete
            </Button>
          </div> },
        ]} />
    </section> : <section className="panel p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div>
          <h2 className="text-base font-bold tracking-tight text-ink">Customer homepage banner preview</h2>
          <p className="text-xs text-muted">Shows visible banners ordered by display order.</p>
        </div>
        <Badge>{visibleBanners.length} {visibleBanners.length === 1 ? 'banner' : 'banners'}</Badge>
      </div>
      {visibleBanners.length === 0 ? <div className="flex flex-col items-center gap-2.5 rounded-xl border border-dashed border-line bg-surface-2 px-4 py-12 text-center text-sm text-muted">
        <ImageIcon size={24} className="text-accent" aria-hidden="true" />
        <p>No visible banners to display on the customer homepage.</p>
      </div> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleBanners.map((banner) => {
          const targetName = categories.find((c) => c.id === banner.target)?.name
          return <article key={banner.id} className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
            <div className="aspect-[16/9] w-full overflow-hidden bg-surface-2">
              <img src={banner.imageUrl} alt={banner.name || 'Homepage banner'} className="size-full object-cover" />
            </div>
            <div className="space-y-1.5 p-4">
              <div className="flex items-center justify-between gap-2">
                <strong className="truncate text-sm font-bold text-ink">{banner.name || 'Banner'}</strong>
                <span className="shrink-0 text-[11px] font-semibold text-muted tabular-nums">#{banner.sortOrder ?? 0}</span>
              </div>
              {banner.subtitle && <p className="text-xs text-muted">{banner.subtitle}</p>}
              {targetName && <Badge dot={false}>{targetName}</Badge>}
            </div>
          </article>
        })}
      </div>}
    </section>}

    {editing && <Dialog title={editing.id ? 'Edit banner' : 'Add banner'} onClose={() => setEditing(null)}>
      <BannerForm banner={editing} categories={categories} onSaved={load} onClose={() => setEditing(null)} />
    </Dialog>}

    {deleting && <ConfirmDialog title="Delete banner?" message={`Remove "${deleting.name || 'this banner'}" from Banners?`}
      onClose={() => setDeleting(null)} onConfirm={async () => {
        await deleteBanner(deleting.id)
        toast.success('Banner deleted')
        load()
      }} />}
  </>
}
