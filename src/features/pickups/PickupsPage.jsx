import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Badge, Button, Details, Dialog, Field, Filter, Form, PageHeader, Table, Toolbar } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { timestamp } from '../../services/format'
import { useAuth } from '../auth/AuthContext'
import { sellerPickups, verifyPickup } from './pickups.service'

export default function PickupsPage() {
  const sellerId = useAuth().session.user.sellerId
  const data = useData()
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState('')
  const pickups = sellerPickups(data, sellerId)
  const selected = pickups.find((order) => order.id === params.get('order'))
  const verification = (order) => order.pickupVerifiedAt ? 'Verified' : 'Awaiting verification'
  const close = () => setParams({})

  return <>
    <PageHeader title="Pickup Verification" description="Confirm each handoff with its own pickup code." />
    <section className="panel overflow-hidden">
      <Toolbar><Filter label="All pickup statuses" value={status} onChange={setStatus} options={['Awaiting verification', 'Verified']} /></Toolbar>
      <Table rows={pickups.filter((order) => !status || verification(order) === status)} resetKey={status} empty="No pickups match this status." columns={[
        { key: 'id', label: 'Seller sub-order', render: (order) => <strong>#{order.id}</strong> },
        { key: 'partner', label: 'Delivery partner', render: (order) => order.partner?.name || 'Awaiting assignment' },
        { key: 'status', label: 'Pickup status', render: (order) => <Badge>{verification(order)}</Badge> },
        { key: 'confirmed', label: 'Confirmed at', render: (order) => order.pickupVerifiedAt ? timestamp(order.pickupVerifiedAt) : '—' },
        { key: 'action', label: 'Actions', align: 'right', render: (order) => <Button onClick={() => setParams({ order: order.id })}>
          {order.pickupVerifiedAt || !order.partner ? 'View' : 'Verify pickup'}
        </Button> },
      ]} />
    </section>
    {selected && <Dialog key={selected.id} title={`Pickup #${selected.id}`} onClose={close}>
      <div className="mb-4"><Badge>{verification(selected)}</Badge></div>
      <Details entries={[
        ['Delivery partner', selected.partner?.name || 'Awaiting assignment'], ['Partner phone', selected.partner?.phone],
        ['Vehicle', selected.partner?.vehicle], ['Confirmed at', selected.pickupVerifiedAt && timestamp(selected.pickupVerifiedAt)],
      ]} />
      {!selected.pickupVerifiedAt && selected.partner && selected.demoCode && <div className="mt-4">
        <p className="mb-3 text-sm text-muted">Demo partner code: <strong className="font-mono text-ink">{selected.demoCode}</strong></p>
        <Form label="Confirm pickup" success="Pickup verified" onSave={(values) => verifyPickup(sellerId, selected.id, values.get('otp'))}>
          <Field full label="Pickup OTP" name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{4}" maxLength={4} required />
        </Form>
      </div>}
    </Dialog>}
  </>
}
