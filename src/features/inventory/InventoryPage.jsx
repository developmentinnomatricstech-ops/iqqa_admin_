import { useState } from 'react'
import FoodTypeBadge from '../../components/FoodTypeBadge'
import { Badge, Field, PageHeader } from '../../components/ui'
import RemoteTable from '../catalog/RemoteTable'
import { inr, ist } from '../catalog/api'

const validId = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
export default function InventoryPage() {
  const [seller, setSeller] = useState('')
  const [store, setStore] = useState('')
  const sellerId = validId(seller) ? seller : undefined
  const storeId = validId(store) ? store : undefined
  return <>
    <PageHeader title="Inventory" description="View real stock and pricing across seller stores." />
    <div className="panel mb-4 grid gap-3 p-4 sm:grid-cols-2">
      <Field label="Seller ID (optional)" value={seller} onChange={(event) => setSeller(event.target.value.trim())} />
      <Field label="Store ID (optional)" value={store} onChange={(event) => setStore(event.target.value.trim())} />
    </div>
    {((seller && !sellerId) || (store && !storeId)) && <p role="alert" className="mb-4 text-sm text-red-700 dark:text-red-400">Enter a complete store or seller ID.</p>}
    <RemoteTable key={String(sellerId) + String(storeId)} path="inventory" scope={{ sellerId, storeId }} filters={['AVAILABLE','LOW_STOCK','OUT_OF_STOCK']} columns={[
      { key: 'sellerName', label: 'Seller' }, { key: 'storeName', label: 'Store' },
      { key: 'productName', label: 'Product', render: (row) => <div className="flex flex-wrap items-center justify-end gap-2 md:justify-start">
        <span className="font-semibold text-ink">{row.productName}</span>
        <FoodTypeBadge item={row} fallback={null} />
      </div> }, { key: 'label', label: 'Variant' },
      { key: 'quantity', label: 'Stock' }, { key: 'pricePaise', label: 'Store price', render: (row) => inr(row.pricePaise) },
      { key: 'status', label: 'Status', render: (row) => <Badge>{row.available ? row.status : 'Unavailable'}</Badge> },
      { key: 'updatedAt', label: 'Updated (IST)', render: (row) => row.updatedAt ? ist(row.updatedAt) : '—' },
    ]} />
  </>
}
