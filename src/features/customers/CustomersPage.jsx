import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RowActions } from '../../components/CrudPage'
import { Badge, Checkbox, Details, Dialog, Filter, Form, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { matches, money, timestamp } from '../../services/format'
import { customerOrders, saveCustomerStatus } from './customers.service'

export default function CustomersPage() {
  const { customers, orders } = useData()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [dialog, setDialog] = useState(null)
  const rows = customers.filter((item) => (!status || (status === 'Active') === item.isActive) && matches(query, item.id, item.name, item.email, item.phone))
  const customer = customers.find((item) => item.id === dialog?.id)
  const close = () => setDialog(null)
  const columns = [
    { key: 'name', label: 'Customer', render: (row) => <><p className="font-semibold">{row.name}</p><p className="text-xs text-muted">{row.id}</p></> },
    { key: 'email', label: 'Email' }, { key: 'phone', label: 'Phone' },
    { key: 'orders', label: 'Orders', render: (row) => customerOrders(orders, row.id).length },
    { key: 'isActive', label: 'Account', render: (row) => <Badge>{row.isActive ? 'Active' : 'Suspended'}</Badge> },
    { key: 'actions', label: 'Actions', align: 'right', render: (row) => <RowActions onView={() => setDialog({ id: row.id, mode: 'view' })} onEdit={() => setDialog({ id: row.id, mode: 'edit' })} /> },
  ]
  return <>
    <PageHeader title="Customers" description="Review customer accounts, saved addresses and order history." />
    <section className="panel overflow-hidden"><Toolbar>
      <SearchBox value={query} onChange={setQuery} placeholder="Search customer name, email or phone…" />
      <Filter label="All account statuses" value={status} onChange={setStatus} options={['Active', 'Suspended']} />
    </Toolbar><Table rows={rows} columns={columns} resetKey={`${query}|${status}`} /></section>
    {customer && dialog.mode === 'edit' && <Dialog title={`Account status · ${customer.name}`} onClose={close}>
      <Form onClose={close} onSave={(values) => { saveCustomerStatus(customer, values.has('isActive')); close() }}>
        <Checkbox label="Active account" name="isActive" defaultChecked={customer.isActive} />
      </Form>
    </Dialog>}
    {customer && dialog.mode === 'view' && <Dialog title={customer.name} onClose={close} wide>
      <Details entries={[[ 'Customer ID', customer.id ], ['Email', customer.email], ['Phone', customer.phone], ['Status', customer.isActive ? 'Active' : 'Suspended']]} />
      <h3 className="mb-2 mt-5 text-sm font-bold">Saved addresses</h3>
      <ul className="space-y-2 text-sm">{customer.addresses.map((address, index) =>
        <li key={index} className="rounded-lg border border-line p-3"><strong>{address.label}</strong><p>{address.address}, {address.city} {address.pinCode}</p></li>
      )}</ul>
      <h3 className="mb-2 mt-5 text-sm font-bold">Order history</h3>
      <div className="overflow-hidden rounded-xl border border-line"><Table rows={customerOrders(orders, customer.id)} pageSize={5} columns={[
        { key: 'id', label: 'Order', render: (order) => <Link className="subtle-link" to={`/orders?order=${order.id}`}>#{order.id}</Link> },
        { key: 'createdAt', label: 'Date', render: (order) => timestamp(order.createdAt) },
        { key: 'total', label: 'Total', render: (order) => money(order.total) },
        { key: 'status', label: 'Status', render: (order) => <Badge>{order.status}</Badge> },
      ]} empty="This customer has no orders." /></div>
    </Dialog>}
  </>
}
