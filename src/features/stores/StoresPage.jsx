import { useState } from 'react'
import { Badge, Button, Dialog, PageHeader } from '../../components/ui'
import RemoteTable from '../catalog/RemoteTable'
import StoreEditor from '../catalog/StoreEditor'
import { update } from '../catalog/api'

export default function StoresPage() {
  const [store, setStore] = useState(null)
  const [version, setVersion] = useState(0)
  return <>
    <PageHeader title="Stores" description="Manage seller store details, hours and delivery coverage." />
    <RemoteTable path="stores" version={version} columns={[
      { key: 'name', label: 'Store', render: (row) => <strong className="font-semibold text-ink">{row.store.name}</strong> },
      { key: 'sellerName', label: 'Seller' },
      { key: 'city', label: 'City', render: (row) => row.store.address.city },
      { key: 'pin', label: 'PIN code', render: (row) => row.store.address.pinCode },
      { key: 'radius', label: 'Radius', render: (row) => row.coverage.radiusKm + ' km' },
      { key: 'state', label: 'Status', render: (row) => <Badge>{row.active ? 'Active' : 'Inactive'}</Badge> },
      { key: 'action', label: 'Actions', align: 'right', render: (row) => <Button size="sm" onClick={() => setStore(row)}>View and edit</Button> },
    ]} />
    {store && <Dialog title={store.store.name} onClose={() => setStore(null)} wide>
      <p className="mb-3 text-xs text-muted">Store ID {store.id} · Seller ID {store.sellerId}</p>
      <StoreEditor record={store} onClose={() => setStore(null)} onSave={async (data) => {
        await update('stores/' + store.id, data)
        setVersion(version + 1)
        setStore(null)
      }} />
    </Dialog>}
  </>
}
