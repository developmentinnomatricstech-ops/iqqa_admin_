import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Badge, Button, Filter, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { matches, money, timestamp } from '../../services/format'
import OrderDetails from './OrderDetails'
import { orderStatuses } from './orders.service'

export default function OrdersPage() {
  const data = useData()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [store, setStore] = useState('')
  const openOrder = data.orders.find((order) => order.id === params.get('order'))
  const rows = data.orders.filter((order) => (!status || order.status === status) && (!store || order.storeId === store) &&
    matches(query, order.id, order.customerName, order.customerPhone)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const columns = [
    { key: 'id', label: 'Order', render: (order) => <Button variant="ghost" className="p-0 text-ink" onClick={() => setParams({ order: order.id })}>#{order.id}</Button> },
    { key: 'customerName', label: 'Customer' },
    { key: 'createdAt', label: 'Placed', render: (order) => timestamp(order.createdAt) },
    { key: 'store', label: 'Store', render: (order) => data.stores.find((item) => item.id === order.storeId)?.name || '—' },
    { key: 'total', label: 'Total', render: (order) => money(order.total) },
    { key: 'paymentMethod', label: 'Payment' },
    { key: 'status', label: 'Status', render: (order) => <Badge>{order.status}</Badge> },
    { key: 'actions', label: 'Actions', align: 'right', render: (order) => <Button onClick={() => setParams({ order: order.id })}>View</Button> },
  ]
  return <>
    <PageHeader title="Orders" description="Review purchases and manage order fulfilment." />
    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox value={query} onChange={setQuery} placeholder="Search order ID or customer…" />
        <Filter label="All statuses" value={status} onChange={setStatus} options={orderStatuses} />
        <Filter label="All stores" value={store} onChange={setStore} options={data.stores} />
      </Toolbar>
      <Table rows={rows} columns={columns} resetKey={`${query}|${status}|${store}`} />
    </section>
    {openOrder && <OrderDetails key={openOrder.id} order={openOrder} data={data} onClose={() => setParams({})} />}
  </>
}
