import { useEffect, useState } from 'react'
import { Badge, Button, Checkbox, Dialog, Field, Form, PageHeader, SearchBox, SelectField, Table, Toolbar } from '../../components/ui'
import { create, image, read, remove, update } from '../catalog/api'
import ImageUpload from '../catalog/ImageUpload'

const labels = { groups: 'Category groups', categories: 'Categories', subcategories: 'Subcategories' }

export default function CategoriesPage() {
  const [kind, setKind] = useState('groups')
  const [query, setQuery] = useState('')
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)
  const [editor, setEditor] = useState(null)
  const [media, setMedia] = useState(null)
  const reload = () => setVersion((value) => value + 1)
  useEffect(() => {
    let active = true
    setError('')
    read('taxonomy').then((result) => { if (active) setData(result) })
      .catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [version])
  const parents = kind === 'categories' ? data?.groups : kind === 'subcategories' ? data?.categories : null
  const records = data?.[kind].filter(({ name }) => name.toLowerCase().includes(query.toLowerCase()))
  const path = 'taxonomy/' + kind

  return <>
    <PageHeader title="Categories" description="Manage catalog groups, categories and subcategories."
      action={<Button variant="primary" disabled={!data} onClick={() => setEditor({})}>Add entry</Button>} />
    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox placeholder="Search category name" value={query} onChange={setQuery} />
        <select className="control w-auto" aria-label="Category level" value={kind} onChange={(event) => setKind(event.target.value)}>
          {Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </Toolbar>
      {error ? <div className="p-4"><p role="alert">{error}</p><Button onClick={reload}>Retry</Button></div> :
        !data ? <p role="status" className="p-4">Loading categories...</p> :
        <Table rows={records} columns={[
          { key: 'name', label: 'Name', render: (row) => <div className="flex items-center gap-2">
            {row.imageUrl && <img className="size-9 rounded object-cover" src={row.imageUrl} alt="" />}{row.name}
          </div> },
          ...(parents ? [{ key: 'parentId', label: 'Parent', render: (row) => parents.find((item) => item.id === row.parentId)?.name }] : []),
          { key: 'sortOrder', label: 'Display order' }, { key: 'active', label: 'Status', render: (row) => <Badge>{row.active ? 'Active' : 'Inactive'}</Badge> },
          { key: 'action', label: 'Actions', render: (row) => <div className="flex gap-2">
            <Button onClick={() => setEditor(row)}>Edit</Button><Button onClick={() => setMedia(row)}>Image</Button>
          </div> },
        ]} resetKey={kind + query} />}
    </section>
    {editor && <Dialog title={editor.id ? 'Edit category entry' : 'New category entry'} onClose={() => setEditor(null)}>
      <Form onClose={() => setEditor(null)} onSave={async (fields) => {
        const values = { name: fields.get('name'), parentId: fields.get('parentId') || null,
          sortOrder: Number(fields.get('sortOrder')), active: fields.has('active') }
        await (editor.id ? update(path + '/' + editor.id, values) : create(path, values))
        setEditor(null); reload()
      }}>
        <Field label="Name" name="name" required maxLength={100} defaultValue={editor.name} />
        <Field label="Display order" name="sortOrder" type="number" min="0" required defaultValue={editor.sortOrder ?? 0} />
        {parents && <SelectField label="Parent" name="parentId" required placeholder="Choose parent" options={parents} defaultValue={editor.parentId ?? ''} />}
        <Checkbox label="Active" name="active" defaultChecked={editor.active ?? true} />
      </Form>
    </Dialog>}
    {media && <Dialog title={media.name + ' image'} onClose={() => setMedia(null)}>
      <ImageUpload images={media.imageUrl ? [{ id: media.id, url: media.imageUrl }] : []} onUpload={async (file) => {
        const added = await image('PUT', path + '/' + media.id + '/image', file)
        setMedia({ ...media, imageUrl: added.url }); reload()
      }} onRemove={async () => {
        await remove(path + '/' + media.id + '/image')
        setMedia({ ...media, imageUrl: '' }); reload()
      }} />
    </Dialog>}
  </>
}
