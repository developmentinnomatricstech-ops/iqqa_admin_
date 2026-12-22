import { useState } from 'react'
import { MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CrudPage } from '../../components/CrudPage'
import { Badge, Checkbox, Details, Field, Filter, Form, SelectField, Table } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { timestamp } from '../../services/format'
import { partnerDeliveries, savePartner } from './partners.service'

function PartnerDetail({ partner, store, orders }) {
  const deliveries = partnerDeliveries(orders, partner.id)
  const columns = [
    { key: 'id', label: 'Order', render: (order) => <Link className="subtle-link" to={`/orders?order=${order.id}`}>#{order.id}</Link> },
    { key: 'status', label: 'Status', render: (order) => <Badge>{order.status}</Badge> },
    { key: 'date', label: 'Updated', render: (order) => timestamp(order.history.at(-1)?.at || order.createdAt) },
  ]
  return <>
    <Details entries={[
      ['Partner ID', partner.id], ['Phone', partner.phone], ['Vehicle', partner.vehicle], ['Registration', partner.registration],
      ['Store', store], ['Availability', partner.online ? 'Online' : 'Offline'],
    ]} />
    <div className="mt-4 flex min-h-24 items-center gap-3 rounded-xl border border-dashed border-line bg-canvas p-4">
      <MapPin size={22} className="text-accent" /><div><h3 className="text-sm font-semibold">Live tracking</h3><p className="text-xs text-muted">Partner location will appear here when tracking is connected.</p></div>
    </div>
    {[['Assigned deliveries', deliveries.assigned], ['Active deliveries', deliveries.active], ['Delivery history', deliveries.history]].map(([title, rows]) =>
      <section key={title} className="mt-5"><h3 className="mb-2 text-sm font-bold">{title}</h3><div className="overflow-hidden rounded-xl border border-line"><Table rows={rows} columns={columns} pageSize={5} /></div></section>
    )}
  </>
}

export default function PartnersPage() {
  const { partners, stores, orders } = useData()
  const [status, setStatus] = useState('')
  const [store, setStore] = useState('')
  const storeName = (id) => stores.find((item) => item.id === id)?.name || '—'
  const columns = [
    { key: 'name', label: 'Partner', render: (partner) => <><p className="font-semibold">{partner.name}</p><p className="text-xs text-muted">{partner.id} · {partner.phone}</p></> },
    { key: 'store', label: 'Store', render: (partner) => storeName(partner.storeId) },
    { key: 'vehicle', label: 'Vehicle' },
    { key: 'online', label: 'Availability', render: (partner) => <Badge>{partner.online ? 'Online' : 'Offline'}</Badge> },
    { key: 'isActive', label: 'Account', render: (partner) => <Badge>{partner.isActive ? 'Active' : 'Inactive'}</Badge> },
    { key: 'delivery', label: 'Assigned / Active / Completed', render: (partner) => {
      const records = partnerDeliveries(orders, partner.id)
      return `${records.assigned.length} / ${records.active.length} / ${records.completed.length}`
    } },
  ]
  const rows = partners.filter((partner) => (!store || store === partner.storeId) &&
    (!status || (status === 'Active' ? partner.isActive : status === 'Inactive' ? !partner.isActive : status === 'Online' ? partner.online : !partner.online)))
  return <CrudPage title="Delivery Partners" noun="delivery partner" description="Manage partner accounts, availability and delivery assignments." wide
    rows={rows} columns={columns} searchFields={(row) => [row.id, row.name, row.phone, row.registration]} filterKey={`${store}|${status}`}
    filters={<><Filter label="All stores" value={store} onChange={setStore} options={stores} /><Filter label="All statuses" value={status} onChange={setStatus} options={['Active', 'Inactive', 'Online', 'Offline']} /></>}
    renderDetail={(partner) => <PartnerDetail partner={partner} orders={orders} store={storeName(partner.storeId)} />}
    renderForm={(partner, close) => <Form onClose={close} onSave={(values) => {
      savePartner({ ...partner, name: values.get('name').trim(), phone: values.get('phone').trim(),
        vehicle: values.get('vehicle').trim(), registration: values.get('registration').trim(),
        storeId: values.get('storeId'), isActive: values.has('isActive'), online: values.has('online') })
      close()
    }}>
      <Field label="Full name" name="name" required defaultValue={partner.name} />
      <Field label="Phone" name="phone" type="tel" required defaultValue={partner.phone} />
      <Field label="Vehicle" name="vehicle" required defaultValue={partner.vehicle} />
      <Field label="Registration" name="registration" required defaultValue={partner.registration} />
      <SelectField label="Store" name="storeId" options={stores} placeholder="Choose store" required defaultValue={partner.storeId || ''} />
      <Checkbox label="Active account" name="isActive" defaultChecked={partner.isActive ?? true} />
      <Checkbox label="Available online" name="online" defaultChecked={partner.online} />
    </Form>} />
}
