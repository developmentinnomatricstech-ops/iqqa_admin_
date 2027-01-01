import { useState } from 'react'
import FoodTypeBadge from '../../components/FoodTypeBadge'
import { Badge, Button, Details, Dialog, Field, Form, PageHeader } from '../../components/ui'
import { create, inr, ist, remove } from '../catalog/api'
import RemoteTable from '../catalog/RemoteTable'

export default function ProductsPage() {
  const [item, setItem] = useState(null)
  const [action, setAction] = useState('')
  const [version, setVersion] = useState(0)
  const close = () => { setItem(null); setAction('') }
  return <>
    <PageHeader title="Products" description="Review seller products and control customer visibility." />
    <RemoteTable path="products" version={version} filters={['PENDING','APPROVED','REJECTED','INACTIVE']} columns={[
      { key: 'name', label: 'Product', render: (row) => <strong className="font-semibold text-ink">{row.name}</strong> }, { key: 'sellerName', label: 'Seller' }, { key: 'categoryName', label: 'Category' },
      { key: 'foodType', label: 'Food type', render: (row) => <FoodTypeBadge item={row} /> },
      { key: 'status', label: 'Approval', render: (row) => <Badge>{row.status}</Badge> },
      { key: 'updatedAt', label: 'Updated (IST)', render: (row) => ist(row.updatedAt) },
      { key: 'actions', label: 'Actions', align: 'right', render: (row) => <div className="flex flex-wrap justify-end gap-2 md:flex-nowrap">
        <Button size="sm" onClick={() => setItem(row)}>View product</Button>
        {row.status === 'PENDING' && <Button size="sm" variant="warning" onClick={() => setItem(row)}>Pending</Button>}
        <Button size="sm" variant="danger" onClick={() => { setItem(row); setAction('delete') }}>Delete</Button>
      </div> },
    ]} />
    {item && <Dialog title={action === 'delete' ? 'Delete product' : item.name} onClose={close} wide>
      <Details entries={[
        ['Seller', item.sellerName], ['Brand', item.brand], ['Category', item.categoryName], ['Food type', <FoodTypeBadge item={item} />], ['Approval', <Badge>{item.status}</Badge>],
        ['Description', item.description], ['Reason', item.reason], ['Available', item.available ? 'Yes' : 'No'],
      ]} />
      <div className="my-4 flex flex-wrap gap-2">{item.images.map((image) => <img key={image.id} src={image.url} alt={item.name} className="size-20 rounded-lg object-cover sm:size-24" />)}</div>
      <ul className="my-3 space-y-1 text-sm">{item.variants.map((variant) => <li key={variant.id} className="break-words">
        {variant.label} · {variant.unit} · {inr(variant.pricePaise)} / {inr(variant.mrpPaise)} MRP
      </li>)}</ul>
      {action === 'delete' ? <Form onClose={() => setAction('')} submitVariant="danger" label="Delete product" success="Product deleted"
        onSave={async () => {
          await remove('products/' + item.id)
          close(); setVersion((value) => value + 1)
        }}>
        <p className="rounded-xl border border-line bg-surface-2 p-4 text-sm font-medium text-ink sm:col-span-2">Delete {item.name} from both panels and the customer catalog? Historical records are retained.</p>
      </Form> : action ? <Form onClose={() => setAction('')} submitVariant={action === 'approve' ? 'success' : 'danger'} label={action === 'reject' ? 'Reject product' : 'Confirm ' + action}
        onSave={async (fields) => {
          const reason = fields.get('reason')?.trim()
          await create('products/' + item.id + '/review', { action, expectedUpdatedAt: item.updatedAt, ...(reason && { reason }) })
          close(); setVersion(version + 1)
        }}>
        {action === 'reject' && <Field label="Rejection reason" name="reason" required maxLength={500} full />}
      </Form> : <div className="flex flex-wrap gap-2">
        {item.status === 'PENDING' && <><Button variant="success" onClick={() => setAction('approve')}>Approve</Button>
          <Button variant="danger" onClick={() => setAction('reject')}>Reject</Button></>}
        {item.status !== 'INACTIVE' && <Button variant="danger" onClick={() => setAction('deactivate')}>Deactivate</Button>}
        <Button variant="danger" onClick={() => setAction('delete')}>Delete</Button>
      </div>}
    </Dialog>}
  </>
}
