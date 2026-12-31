import { useEffect, useState } from 'react'
import { Badge, Button, DetailSkeleton, Details, Dialog, Field, Form } from '../../components/ui'
import { ist as timestamp } from '../catalog/api'
import CoverageEditor from './CoverageEditor'
import CoverageMap from '../coverage/CoverageMap'
import FileList from './FileList'
import StoreFields from './StoreFields'
import SellerOperations from '../catalog/SellerOperations'
import StoreEditor from '../catalog/StoreEditor'
import { create as createCatalog } from '../catalog/api'
import { getSeller, previewFile, reviewSeller, saveProfile, saveStore } from './sellers.service'
import '../coverage/coverage.css'

const reviewVariant = (action) => action === 'approve' || action === 'reactivate' ? 'success' : 'danger'
const labels = { approve: 'Approve', reject: 'Reject', suspend: 'Suspend', reactivate: 'Reactivate' }
const statusName = (status) => status[0] + status.slice(1).toLowerCase()
const reviewActions = {
  PENDING: ['approve', 'reject'], APPROVED: ['suspend'], SUSPENDED: ['reactivate'], REJECTED: [],
}

function Editor({ seller, onClose, onSave }) {
  const [store, setStore] = useState(seller.store)
  const [coverage, setCoverage] = useState(seller.coverage)
  const [editing, setEditing] = useState(false)
  return <Form onClose={onClose} onSave={async () => {
    if (editing) throw new Error('Save or cancel the excluded area first.')
    onSave(await saveStore(seller.id, { store, coverage, expectedUpdatedAt: seller.updatedAt }))
  }}>
    <StoreFields store={store} onChange={setStore} />
    <CoverageEditor value={coverage} onChange={setCoverage} onEditingChange={setEditing} />
  </Form>
}

export default function SellerDetail({ id, onClose, onChange }) {
  const [seller, setSeller] = useState(null)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const [mode, setMode] = useState('')
  useEffect(() => {
    let active = true
    getSeller(id).then((record) => { if (active) setSeller(record) })
      .catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [id, retry])
  const closeEditor = () => setMode('')
  const saved = (record) => { setSeller(record); closeEditor(); onChange() }
  const reasonRequired = mode === 'reject' || mode === 'suspend'

  return <Dialog title={seller?.name || 'Seller details'} onClose={onClose} wide>
    {error ? <><p role="alert" className="mb-3 text-sm text-red-700 dark:text-red-400">{error}</p>
      <Button onClick={() => { setError(''); setRetry(retry + 1) }}>Try again</Button></> :
      !seller ? <DetailSkeleton label="Loading application..." /> :
      <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <Badge>{seller.submittedAt ? statusName(seller.status) : 'Pending submission'}</Badge>
          {!mode && <div className="flex flex-wrap gap-2">
            <Button onClick={() => setMode('profile')}>Edit seller</Button>
            {seller.approvalStatus === 'APPROVED' && <Button onClick={() => setMode('new-store')}>Add store</Button>}
            {seller.store && <Button onClick={() => setMode('store')}>Edit store and coverage</Button>}
            {seller.submittedAt && reviewActions[seller.status].map((action) =>
              <Button key={action} variant={reviewVariant(action)} onClick={() => setMode(action)}>{labels[action]}</Button>)}
          </div>}
        </div>
        {mode === 'new-store' ? <StoreEditor account={seller} onClose={closeEditor} onSave={async (data) => {
          await createCatalog('sellers/' + id + '/stores', data)
          closeEditor()
          onChange()
        }} /> :
          mode === 'store' ? <Editor seller={seller} onClose={closeEditor} onSave={saved} /> :
          mode === 'profile' ? <Form onClose={closeEditor} onSave={async (data) => saved(await saveProfile(id, {
            name: data.get('name'), email: data.get('email'), phone: data.get('phone'),
          }))}>
            <Field label="Seller name" name="name" required maxLength={100} defaultValue={seller.name} />
            <Field label="Seller email" name="email" type="email" required defaultValue={seller.email} />
            <Field label="Seller phone" name="phone" type="tel" required defaultValue={seller.phone || ''} />
          </Form> :
          mode ? <Form key={mode} onClose={closeEditor} submitVariant={reviewVariant(mode)} label={labels[mode] + ' seller'} onSave={async (data) => {
            saved(await reviewSeller(id, {
              action: mode, revision: seller.revision, expectedUpdatedAt: seller.updatedAt, ...(reasonRequired ? { reason: data.get('reason') } : {}),
            }))
          }}>
            <p className="text-sm text-muted sm:col-span-2">Review action for application revision {seller.revision}.</p>
            {reasonRequired && <Field label="Reason shown to seller" full>
              <textarea name="reason" className="control" required maxLength={500} rows={3} />
            </Field>}
          </Form> :
          <div className="space-y-5">
            <Details entries={[
              ['Seller ID', seller.id], ['Sign-in email', seller.email], ['Account phone', seller.phone],
              ['Submitted', seller.submittedAt && timestamp(seller.submittedAt)], ['Reviewer', seller.reviewer?.name],
              ['Reviewed', seller.reviewedAt && timestamp(seller.reviewedAt)],
              ['Approved', seller.approvedAt && timestamp(seller.approvedAt)], ['Reason', seller.reason],
              ['Dummy PAN', seller.pan], ['Dummy GSTIN', seller.gstin],
            ]} />
            {seller.store ? <section className="space-y-3">
              <h3 className="font-bold">{seller.store.name}</h3>
              <Details entries={[
                ['Business type', seller.store.businessType], ['Description', seller.store.description],
                ['Store email', seller.store.email], ['Store phone', seller.store.phone],
                ['Address', [seller.store.address.line1, seller.store.address.line2, seller.store.address.city, seller.store.address.state, seller.store.address.pinCode].filter(Boolean).join(', ')],
                ['Location', seller.coverage.center.latitude + ', ' + seller.coverage.center.longitude],
                ['Radius', seller.coverage.radiusKm + ' km'], ['Shop status', seller.store.isOpen ? 'Open' : 'Closed'],
                ['Excluded areas', seller.coverage.exclusions.map((area) => area.name).join(', ') || 'None'],
              ]} />
              <ul className="grid gap-1 text-xs text-muted sm:grid-cols-2">
                {seller.store.hours.map((day) => <li key={day.day}>{day.day + ': ' + (day.closed ? 'Closed' : day.opens + ' - ' + day.closes)}</li>)}
              </ul>
              <div className="overflow-hidden rounded-xl border border-line"><CoverageMap coverage={seller.coverage} /></div>
            </section> : <p className="text-sm text-muted">The seller has yet to submit their store details.</p>}
            <section><h3 className="mb-2 font-bold">Store images and dummy verification documents</h3>
              <FileList files={seller.files} onPreview={(purpose) => previewFile(id, purpose)} /></section>
            <SellerOperations seller={seller} onChange={async () => saved(await getSeller(id))} />
            <section><h3 className="mb-2 font-bold">Application history</h3>
              {seller.history.length ? <ol className="divide-y divide-line rounded-xl border border-line px-3 sm:px-4">
                {seller.history.map((event) => <li key={event.id} className="py-2 text-sm">
                  <strong>{event.event.replaceAll('_', ' ')}</strong>
                  <p className="text-xs text-muted">{[event.actor_name, 'Revision ' + event.revision, timestamp(event.created_at)].join(' · ')}</p>
                  {event.reason && <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{event.reason}</p>}
                </li>)}
              </ol> : <p className="text-sm text-muted">No application events yet.</p>}
            </section>
          </div>}
      </>}
  </Dialog>
}
