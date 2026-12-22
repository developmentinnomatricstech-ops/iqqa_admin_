import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Badge, Button, Dialog, Field, Filter, Form, ImageThumb, PageHeader, SearchBox, Table, Toolbar } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { matches, timestamp } from '../../services/format'
import { adjustStock, inventoryRows, stockStatus } from './inventory.service'

export default function InventoryPage() {
  const data = useData()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const [store, setStore] = useState('')
  const [dialog, setDialog] = useState(null)
  const status = params.get('stock') || ''
  const inventory = inventoryRows(data)
  const rows = inventory.filter((item) => (!store || item.storeId === store) &&
    (!status || (status === 'Needs attention' ? stockStatus(item) !== 'In stock' : stockStatus(item) === status)) &&
    matches(query, item.product.name, item.productId, item.store.name))
  const columns = [
    { key: 'product', label: 'Product', render: (item) => <div className="flex items-center gap-2 font-semibold"><ImageThumb src={item.product.image} />{item.product.name}</div> },
    { key: 'store', label: 'Store', render: (item) => item.store.name },
    { key: 'quantity', label: 'On hand' }, { key: 'threshold', label: 'Low-stock threshold' },
    { key: 'status', label: 'Status', render: (item) => <Badge>{stockStatus(item)}</Badge> },
    { key: 'actions', label: 'Actions', align: 'right', render: (item) => <div className="flex justify-end gap-1">
      <Button variant="ghost" onClick={() => setDialog({ type: 'history', item })}>History</Button>
      <Button onClick={() => setDialog({ type: 'stock', item })}>Adjust stock</Button>
    </div> },
  ]
  const close = () => setDialog(null)
  return <>
    <PageHeader title="Inventory" description="Monitor store-level availability and record stock adjustments." />
    <section className="panel overflow-hidden">
      <Toolbar>
        <SearchBox value={query} onChange={setQuery} placeholder="Search products or stores…" />
        <Filter label="All stores" value={store} onChange={setStore} options={data.stores} />
        <Filter label="All stock levels" value={status} onChange={(value) => setParams(value ? { stock: value } : {})}
          options={['Needs attention', 'In stock', 'Low stock', 'Out of stock']} />
      </Toolbar>
      <Table rows={rows} columns={columns} resetKey={`${query}|${store}|${status}`} />
    </section>
    {dialog?.type === 'stock' && <Dialog title={`Adjust stock · ${dialog.item.product.name}`} onClose={close}>
      <p className="mb-4 text-sm text-muted">{dialog.item.store.name}</p>
      <Form onClose={close} onSave={(values) => {
        adjustStock(dialog.item, Number(values.get('quantity')), Number(values.get('threshold')), values.get('reason'))
        close()
      }}>
        <Field label="New quantity" name="quantity" type="number" min="0" step="1" required defaultValue={dialog.item.quantity} />
        <Field label="Low-stock threshold" name="threshold" type="number" min="0" step="1" required defaultValue={dialog.item.threshold} />
        <Field full label="Adjustment reason" name="reason" placeholder="Stock count, replenishment, damage…" required />
      </Form>
    </Dialog>}
    {dialog?.type === 'history' && <Dialog title={`Stock history · ${dialog.item.product.name}`} onClose={close} wide>
      <Table rows={dialog.item.history.map((entry, index) => ({ ...entry, id: index }))} columns={[
        { key: 'at', label: 'Date', render: (row) => timestamp(row.at) },
        { key: 'before', label: 'Previous' }, { key: 'after', label: 'New' }, { key: 'reason', label: 'Reason' },
      ]} empty="No stock adjustments recorded." />
    </Dialog>}
  </>
}
