import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CrudPage } from '../../components/CrudPage'
import { Badge, Checkbox, Field, Form } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { deleteStore, saveStore } from './stores.service'

export default function StoresPage() {
  const { stores } = useData()
  const status = { key: 'isActive', label: 'Status', render: (row) => <Badge>{row.isActive ? 'Active' : 'Inactive'}</Badge> }

  return <CrudPage title="Stores" noun="store" description="Manage pickup locations and store availability."
    extra={<Link to="/delivery-charges" className="subtle-link mb-4">Manage delivery zones and charges <ArrowRight size={14} /></Link>}
    rows={stores} onDelete={deleteStore} searchFields={(row) => [row.name, row.address, row.phone]}
    columns={[
      { key: 'name', label: 'Store', render: (row) => <strong>{row.name}</strong> },
      { key: 'address', label: 'Address' }, { key: 'phone', label: 'Phone' }, status,
    ]}
    renderForm={(store, close) => <Form onClose={close} onSave={(values) => {
      saveStore({ ...store, name: values.get('name').trim(), address: values.get('address').trim(),
        phone: values.get('phone').trim(), latitude: Number(values.get('latitude')), longitude: Number(values.get('longitude')),
        isActive: values.has('isActive') })
      close()
    }}>
      <Field label="Store name" name="name" required defaultValue={store.name} />
      <Field label="Phone" name="phone" type="tel" required defaultValue={store.phone} />
      <Field full label="Address" name="address" required defaultValue={store.address} />
      <Field label="Latitude" name="latitude" type="number" min="-90" max="90" step="any" required defaultValue={store.latitude} />
      <Field label="Longitude" name="longitude" type="number" min="-180" max="180" step="any" required defaultValue={store.longitude} />
      <Checkbox label="Active store" name="isActive" defaultChecked={store.isActive ?? true} />
    </Form>} />
}
