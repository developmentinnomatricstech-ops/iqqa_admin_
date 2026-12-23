import { useState } from 'react'

import { Badge, Button, Details, Dialog, Field, Form, SelectField } from '../../components/ui'
import { money, timestamp } from '../../services/format'
import { canManageOrder, nextStatuses, updateOrder } from './orders.service'

export default function OrderDetails({ order, data, onClose }) {
  const [next, setNext] = useState(order.status)
  const [cancelling, setCancelling] = useState(false)
  const partner = data.partners.find((item) => item.id === order.partnerId)
  const store = data.stores.find((item) => item.id === order.storeId)
  const payment = data.payments.find((item) => item.orderId === order.id)
  const options = data.partners.filter((item) => (item.isActive && item.storeId === order.storeId) || item.id === order.partnerId)
  return <Dialog title={`Order #${order.id}`} onClose={onClose} wide>
    <div className="mb-4 flex flex-wrap items-center gap-3"><Badge>{order.status}</Badge><span className="text-sm text-muted">{timestamp(order.createdAt)}</span></div>
    <Details entries={[
      ['Customer', order.customerName], ['Phone', order.customerPhone],
      ['Delivery address', [order.address.address, order.address.city, order.address.pinCode].filter(Boolean).join(', ')],
      ['Pickup store', store?.name], ['Partner', partner?.name || 'Unassigned'],
      ['Payment', `${order.paymentMethod} · ${payment?.status || 'Unrecorded'}`], ['Transaction', payment?.transactionId],
    ]} />
    <section className="my-5">
      <h3 className="mb-2 text-sm font-bold">Order items</h3>
      <ul className="divide-y divide-line rounded-xl border border-line px-3 text-sm">
        {order.items.map((item) => <li key={item.productId} className="flex justify-between gap-3 py-2"><span>{item.name} × {item.quantity}</span><span>{money(item.price * item.quantity)}</span></li>)}
        <li className="flex justify-between gap-3 py-2 text-muted"><span>Delivery charge</span><span>{money(order.deliveryCharge)}</span></li>
        <li className="flex justify-between gap-3 py-2 font-bold"><span>Total</span><span>{money(order.total)}</span></li>
      </ul>
    </section>
    {canManageOrder(order.status) && <div className="mb-5 rounded-xl border border-line p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="text-sm font-bold">{cancelling ? 'Cancel order' : 'Manage order'}</h3>
        <Button variant={cancelling ? 'secondary' : 'danger'} onClick={() => setCancelling(!cancelling)}>{cancelling ? 'Back' : 'Cancel order'}</Button>
      </div>
      {cancelling ? <Form key="cancel" submitVariant="danger" label="Confirm cancellation" success="Order cancelled" onSave={(values) => {
        updateOrder(order.id, { status: 'Cancelled', reason: values.get('reason') }); setCancelling(false)
      }}><Field full label="Cancellation reason" name="reason" required /></Form>
        : <Form key={order.status + order.partnerId} onSave={(values) => {
          updateOrder(order.id, { status: next, partnerId: values.get('partnerId'), reason: values.get('reason') || '' })
        }}>
          <SelectField label="Order status" options={[order.status, ...nextStatuses(order.status)]} value={next} onChange={(event) => setNext(event.target.value)} />
          <SelectField label="Delivery partner" name="partnerId" placeholder="Unassigned" options={options} defaultValue={order.partnerId} />
          {next === 'Failed' && <Field full label="Failure reason" name="reason" required />}
        </Form>}
    </div>}
    <section>
      <h3 className="mb-2 text-sm font-bold">Status history</h3>
      <ol className="space-y-2 border-l border-line pl-3 text-sm">
        {[...order.history].reverse().map((entry, index) => <li key={index}><span className="font-semibold">{entry.status}</span> <span className="text-xs text-muted">{timestamp(entry.at)}</span>{entry.note && <p className="text-muted">{entry.note}</p>}</li>)}
      </ol>
    </section>
  </Dialog>
}
