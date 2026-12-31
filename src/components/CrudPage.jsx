import { useState } from 'react'
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { matches } from '../services/format'
import { Button, ConfirmDialog, Dialog, PageHeader, SearchBox, Table, Toolbar } from './ui'

export function RowActions({ onView, onEdit, onDelete }) {
  return <div className="flex justify-end gap-1.5">
    {onView && <Button size="sm" variant="ghost" className="px-2" aria-label="View details" onClick={onView}><Eye size={15} /></Button>}
    {onEdit && <Button size="sm" variant="ghost" className="px-2" aria-label="Edit record" onClick={onEdit}><Pencil size={15} /></Button>}
    {onDelete && <Button size="sm" variant="ghost" className="px-2 text-red-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:border-red-900/60 dark:hover:bg-red-950/50" aria-label="Delete record" onClick={onDelete}><Trash2 size={15} /></Button>}
  </div>
}

export function CrudPage({
  title, description, noun, rows, columns, searchFields, onDelete, renderForm,
  renderDetail, filters, filterKey = '', extra, wide = false, loading = false, loadingLabel,
}) {
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [viewing, setViewing] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const filtered = rows.filter((row) => matches(query, ...searchFields(row)))
  const close = () => setEditing(null)
  const actions = {
    key: 'actions', label: 'Actions', align: 'right', render: (row) => <RowActions
      onView={renderDetail ? () => setViewing(row) : undefined}
      onEdit={renderForm ? () => setEditing(row) : undefined}
      onDelete={onDelete ? () => setDeleting(row) : undefined} />,
  }
  return <>
    <PageHeader title={title} description={description} action={renderForm &&
      <Button variant="primary" onClick={() => setEditing({})}><Plus size={16} /> Add {noun}</Button>} />
    {extra}
    <section className="panel overflow-hidden">
      <Toolbar><SearchBox value={query} onChange={setQuery} placeholder={`Search ${title.toLowerCase()}…`} />{filters}</Toolbar>
      <Table rows={filtered} columns={[...columns, actions]} loading={loading} loadingLabel={loadingLabel} resetKey={`${query}|${filterKey}`} />
    </section>
    {editing && <Dialog title={`${editing.id ? 'Edit' : 'Add'} ${noun}`} onClose={close} wide={wide}>{renderForm(editing, close)}</Dialog>}
    {viewing && <Dialog title={viewing.name || viewing.id} onClose={() => setViewing(null)} wide={wide}>{renderDetail(viewing)}</Dialog>}
    {deleting && <ConfirmDialog title={`Delete ${noun}?`} message={`Remove “${deleting.name || deleting.id}” from IQQA Admin?`}
      onClose={() => setDeleting(null)} onConfirm={async () => { await onDelete(deleting.id); toast.success('Record deleted') }} />}
  </>
}
