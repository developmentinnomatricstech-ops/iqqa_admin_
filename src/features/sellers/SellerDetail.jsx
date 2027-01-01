import { useEffect, useState } from 'react'
import FoodTypeBadge, { resolveFoodType } from '../../components/FoodTypeBadge'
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
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>{seller.submittedAt ? statusName(seller.status) : 'Pending submission'}</Badge>
            {seller.email && <span className="text-xs font-medium text-muted">{seller.email}</span>}
          </div>
          {!mode && <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setMode('profile')}>Edit seller</Button>
            {seller.approvalStatus === 'APPROVED' && <Button size="sm" onClick={() => setMode('new-store')}>Add store</Button>}
            {seller.store && <Button size="sm" onClick={() => setMode('store')}>Edit store and coverage</Button>}
            {seller.submittedAt && reviewActions[seller.status].map((action) =>
              <Button size="sm" key={action} variant={reviewVariant(action)} onClick={() => setMode(action)}>{labels[action]}</Button>)}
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
            <div className="rounded-xl border border-line bg-surface-2 p-4 sm:col-span-2">
              <p className="text-sm font-medium text-ink">Review action for application revision {seller.revision}.</p>
            </div>
            {reasonRequired && <Field label="Reason shown to seller" full>
              <textarea name="reason" className="control" required maxLength={500} rows={3} />
            </Field>}
          </Form> :
          <div className="space-y-5">
            <Details entries={[
              ['Seller name', seller.name], ['Seller ID', seller.id],
              ['Sign-in email', seller.email], ['Account phone', seller.phone],
              ['Approval status', <Badge>{seller.submittedAt ? statusName(seller.status) : 'Pending submission'}</Badge>],
              ['Operational status', seller.operationalStatus ? <Badge>{statusName(seller.operationalStatus)}</Badge> : null],
              ['Revision', seller.revision != null ? String(seller.revision) : null],
              ['Submitted', seller.submittedAt && timestamp(seller.submittedAt)],
              ...(seller.reviewer?.name ? [['Reviewer', seller.reviewer.name]] : []),
              ...(seller.reviewedAt ? [['Reviewed', timestamp(seller.reviewedAt)]] : []),
              ...(seller.approvedAt ? [['Approved', timestamp(seller.approvedAt)]] : []),
              ...(seller.reason ? [['Reason', seller.reason]] : []),
              ['PAN', seller.pan], ['GSTIN', seller.gstin || 'Not provided'],
            ]} />
            {seller.store ? <section className="space-y-3">
              <h3 className="font-bold">{seller.store.name}</h3>
              <Details entries={[
                ['Store name', seller.store.name], ['Business type', seller.store.businessType],
                ...(resolveFoodType(seller.store) ? [['Food type', <FoodTypeBadge item={seller.store} />]] : []),
                ['Description', seller.store.description],
                ['Store email', seller.store.email], ['Store phone', seller.store.phone],
                ['Address', [seller.store.address?.line1, seller.store.address?.line2, seller.store.address?.city, seller.store.address?.state, seller.store.address?.pinCode].filter(Boolean).join(', ')],
                ['PIN code', seller.store.address?.pinCode],
                ['Shop status', seller.store.isOpen ? 'Open' : 'Closed'],
                ...(seller.coverage?.center ? [
                  ['Location', `${seller.coverage.center.latitude}, ${seller.coverage.center.longitude}`],
                  ['Delivery radius', `${seller.coverage.radiusKm} km`],
                  ['Excluded areas', seller.coverage.exclusions?.map((area) => area.name).join(', ') || 'None'],
                ] : []),
              ]} />
              {Array.isArray(seller.store.hours) && seller.store.hours.length > 0 && <div className="overflow-hidden rounded-xl border border-line bg-surface">
                <p className="border-b border-line bg-surface-2 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-muted">Operating hours</p>
                <ul className="grid divide-y divide-line text-xs sm:grid-cols-2 sm:divide-y-0">
                  {seller.store.hours.map((day) => <li key={day.day} className="flex items-center justify-between gap-2 border-line px-4 py-2.5 sm:border-b sm:odd:border-r">
                    <span className="font-semibold text-ink">{day.day}</span>
                    <span className="tabular-nums text-muted">{day.closed ? 'Closed' : `${day.opens} - ${day.closes}`}</span>
                  </li>)}
                </ul>
              </div>}
              {seller.coverage?.center && <div className="overflow-hidden rounded-xl border border-line"><CoverageMap coverage={seller.coverage} /></div>}
            </section> : <p className="text-sm text-muted">The seller has yet to submit their store details.</p>}
            <section><h3 className="mb-2 font-bold">Store images and verification documents</h3>
              <FileList files={seller.files || []} onPreview={(purpose) => previewFile(id, purpose)} /></section>
            <SellerOperations seller={seller} onChange={async () => saved(await getSeller(id))} />
            <section><h3 className="mb-2 font-bold">Application history</h3>
              {seller.history?.length ? <ol className="divide-y divide-line rounded-xl border border-line px-3 sm:px-4">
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
