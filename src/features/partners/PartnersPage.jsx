import { useEffect, useRef, useState } from 'react'
import { Badge, Button, DetailSkeleton, Details, Dialog, Field, Filter, Form, InlineLoader, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { timestamp } from '../../services/format'
import { useRealtimeRefresh } from '../../services/RealtimeContext'
import { getApplication, listApplications, previewFile, reviewApplication } from './partners.service'

const labels = { PHOTO: 'Profile photo', LICENCE: 'Driving licence', RC: 'Vehicle registration certificate',
  INSURANCE: 'Insurance', IDENTITY: 'Identity proof', PAN: 'PAN card' }

export default function PartnersPage({ applications = false }) {
  const [status, setStatus] = useState(applications ? 'SUBMITTED' : '')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [revision, refresh] = useState(0)
  const [rows, setRows] = useState(null)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState('')
  const [selected, setSelected] = useState(null)
  const silentRef = useRef(false)

  useEffect(() => {
    let active = true
    const silent = silentRef.current
    silentRef.current = false
    if (!silent) {
      setRows(null)
      setError('')
    }
    listApplications({ page, query, ...(status ? { status } : {}) }).then((data) => {
      if (active) {
        setRows(data.rows)
        setHasMore(data.hasMore)
        if (silent) setError('')
      }
    }).catch((failure) => { if (active && !silent) setError(failure.message) })
    return () => { active = false }
  }, [page, query, status, revision])

  useRealtimeRefresh(['partners'], () => {
    silentRef.current = true
    refresh((value) => value + 1)
  })

  return <>
    <PageHeader title={applications ? 'Delivery Partner Applications' : 'Delivery Partners'}
      action={<Button onClick={() => refresh((value) => value + 1)}>Refresh</Button>} />
    {error && <p role="alert" className="mb-3 text-red-700 dark:text-red-400">{error}</p>}
    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox value={query} placeholder="Search by name, email or phone" onChange={(value) => {
          setQuery(value); setPage(1)
        }} />
        <Filter label="All statuses" value={status} onChange={(value) => { setStatus(value); setPage(1) }}
          options={['SUBMITTED','PENDING','APPROVED','REJECTED','ACTIVE','INACTIVE','SUSPENDED']} />
      </Toolbar>
      <Table rows={rows ?? []} pageSize={20} loading={rows === null && !error} loadingLabel="Loading applications…" empty="No matching applications." columns={[
        { key: 'name', label: 'Partner', render: (row) => <div><strong className="font-semibold text-ink">{row.name}</strong><p className="text-xs text-muted">{row.email || row.phone}</p></div> },
        { key: 'approvalStatus', label: 'Application', render: (row) => <Badge>
          {row.approvalStatus === 'PENDING' && !row.submittedAt ? 'Draft' : row.approvalStatus}
        </Badge> },
        { key: 'operationalStatus', label: 'Operational', render: (row) => <Badge>{row.operationalStatus}</Badge> },
        { key: 'submittedAt', label: 'Submitted', render: (row) => row.submittedAt ? timestamp(row.submittedAt) : '—' },
        { key: 'actions', label: 'Actions', align: 'right', render: (row) => <div className="flex flex-wrap justify-end gap-2 md:flex-nowrap">
          <Button size="sm" onClick={() => setSelected(row.id)}>View</Button>
          {row.approvalStatus === 'PENDING' && row.submittedAt &&
            <Button size="sm" variant="warning" onClick={() => setSelected(row.id)}>Pending</Button>}
        </div> },
      ]} />
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2 px-3.5 py-3 sm:justify-end sm:px-4">
        <Button disabled={page === 1} onClick={() => setPage((value) => value - 1)}>Previous</Button>
        <Button disabled={!rows || !hasMore} onClick={() => setPage((value) => value + 1)}>Next</Button>
      </div>
    </section>
    {selected && <Dialog title="Delivery partner" wide onClose={() => setSelected(null)}>
      <ApplicationDetail id={selected} onChange={() => refresh((value) => value + 1)} />
    </Dialog>}
  </>
}

function ApplicationDetail({ id, onChange }) {
  const [record, setRecord] = useState(null)
  const [error, setError] = useState('')
  const [action, setAction] = useState(null)
  const [preview, setPreview] = useState(null)
  const [loadingFile, setLoadingFile] = useState(false)

  useEffect(() => {
    let active = true
    getApplication(id).then((data) => { if (active) setRecord(data) })
      .catch((failure) => { if (active) setError(failure.message) })
    return () => { active = false }
  }, [id])

  async function openFile(purpose) {
    setLoadingFile(true)
    setError('')
    setPreview(null)
    try { setPreview({ ...(await previewFile(id, purpose)), purpose }) }
    catch (failure) { setError(failure.message) }
    finally { setLoadingFile(false) }
  }

  if (!record) return error ? <p role="alert" className="text-sm text-red-700 dark:text-red-400">{error}</p> : <DetailSkeleton label="Loading application…" />
  const reviewable = record.approvalStatus === 'PENDING' && record.submittedAt
  const approved = record.approvalStatus === 'APPROVED'
  const operational = record.operationalStatus
  const actions = reviewable ? ['approve', 'reject'] : approved
    ? [...(operational !== 'ACTIVE' ? ['activate'] : ['deactivate']), ...(operational !== 'SUSPENDED' ? ['suspend'] : [])]
    : []
  const actionNames = { approve: 'Approve', reject: 'Reject', activate: 'Activate', deactivate: 'Deactivate', suspend: 'Suspend' }
  const { personal, vehicle } = record
  const reasonRequired = ['approve','reject','suspend'].includes(action)
  return <div className="space-y-4">
    <Details entries={[
      ['Full name', record.name], ['Mobile', record.phone], ['Email', record.email],
      ['Approval', <Badge>{record.approvalStatus}</Badge>], ['Operational', <Badge>{record.operationalStatus}</Badge>],
      ['Availability', record.availability],
      ['Date of birth', personal?.birthDate], ['Residential address', personal?.address],
      ['Emergency contact', personal?.emergencyPhone], ['Vehicle type', vehicle?.type], ['Model', vehicle?.model],
      ['Registration', vehicle?.registration], ['Licence number', vehicle?.licenceSaved ? 'On file' : null],
      ['Insurance expiry', vehicle?.insuranceExpiry], ['Bank account', record.bank ? 'Ending in ' + record.bank.lastFour : null],
      ['Reason', record.reason],
    ]} />
    <section className="space-y-2 border-t border-line pt-4">
      <h3 className="font-semibold">Documents</h3>
      {error && <p role="alert" className="text-red-700 dark:text-red-400">{error}</p>}
      {!record.files.length && <p className="text-sm text-muted">No documents uploaded.</p>}
      <div className="flex flex-wrap gap-2">{record.files.map((file) => <Button key={file.purpose}
        disabled={loadingFile} onClick={() => openFile(file.purpose)}>{labels[file.purpose]}</Button>)}</div>
      {loadingFile && <InlineLoader label="Preparing secure preview…" />}
      {preview && <div className="space-y-2 rounded-lg border border-line p-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><strong>{labels[preview.purpose]}</strong>
          <Button onClick={() => setPreview(null)}>Close preview</Button></div>
        {preview.mediaType === 'application/pdf'
          ? <iframe title="Verification document" src={preview.url} referrerPolicy="no-referrer" className="h-64 w-full sm:h-72" />
          : <img src={preview.url} alt={labels[preview.purpose]} referrerPolicy="no-referrer" className="max-h-72 max-w-full rounded object-contain" />}
        <a href={preview.url} target="_blank" rel="noopener noreferrer" className="subtle-link">Open preview in new tab</a>
      </div>}
    </section>
    {actions.length > 0 && <div className="flex flex-wrap gap-2">{actions.map((name) => <Button key={name}
      variant={['approve', 'activate'].includes(name) ? 'success' : 'danger'}
      onClick={() => setAction(name)}>{actionNames[name]}</Button>)}</div>}
    {action && <section className="rounded-lg border border-line p-3">
      <Form key={action} label={actionNames[action]} submitVariant={['approve', 'activate'].includes(action) ? 'success' : 'danger'}
        onClose={() => setAction(null)} onSave={async (values) => {
          const payload = { action,
            ...(['approve','reject'].includes(action) ? { revision: record.revision } : {}),
            ...(reasonRequired ? { reason: values.get('reason') } : {}),
          }
          const updated = await reviewApplication(id, payload)
          setRecord(updated); setAction(null); onChange()
        }}>
        {reasonRequired && <Field label="Reason" name="reason" full required maxLength={500} />}
        {!reasonRequired && <p>Confirm {action} for {record.name}.</p>}
      </Form>
    </section>}
    <section className="border-t border-line pt-4">
      <h3 className="font-semibold">Application history</h3>
      {record.history.length ? <ul className="divide-y divide-line">{record.history.map((event) =>
        <li key={event.id} className="py-2 text-sm">
          {event.action.replaceAll('_', ' ')} · {event.actor} · {timestamp(event.at)}
          {event.reason && <p className="text-muted">{event.reason}</p>}
        </li>)}</ul> : <p className="text-sm text-muted">No activity yet.</p>}
    </section>
  </div>
}
