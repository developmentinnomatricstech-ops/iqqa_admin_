import { Badge, Details, Dialog } from '../../components/ui'
import { money, timestamp } from '../../services/format'

export default function OrderDetails({ order, onClose }) {
  return <Dialog title={`Order #${order.id}`} onClose={onClose} wide>
    <Details entries={[
      ['Status', <Badge>{order.status}</Badge>],
      ['Placed', timestamp(order.createdAt)],
      ['Payment', order.paymentStatus],
      ['Delivery charge', money(order.deliveryFeePaise / 100)],
      ['Total', money(order.totalPaise / 100)],
    ]} />
    {order.stores.map((store) => <section key={store.id} className="mt-4">
      <h3 className="font-semibold">{store.storeName}</h3>
      <ul className="divide-y divide-line text-sm">
        {store.items.map((item) => <li key={item.variantId} className="py-2">{item.name} × {item.quantity}</li>)}
      </ul>
    </section>)}
  </Dialog>
}
