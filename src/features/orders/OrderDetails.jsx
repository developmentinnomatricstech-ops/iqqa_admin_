import { Badge, Details, Dialog, ImageThumb } from '../../components/ui'
import { money, timestamp } from '../../services/format'

export default function OrderDetails({ order, onClose }) {
  return <Dialog title={order.orderNumber ? `Order #${order.orderNumber}` : 'Order'} onClose={onClose} wide>
    <Details entries={[
      ['Status', <Badge>{order.status}</Badge>],
      ['Placed', timestamp(order.createdAt)],
      ['Payment', order.paymentStatus],
      ['Delivery charge', money(order.deliveryFeePaise / 100)],
      [['COLLECTED', 'CAPTURED'].includes(order.paymentStatus) ? 'Total Paid' : 'Total Payable', money(order.totalPaise / 100)],
    ]} />
    {order.stores.map((store) => <section key={store.id} className="mt-4">
      <h3 className="font-semibold">{store.storeName}</h3>
      <ul className="divide-y divide-line text-sm">
        {store.items.map((item) => <li key={item.variantId} className="flex items-center gap-2 py-2">
          <ImageThumb src={item.image} alt={item.name} />{item.name} × {item.quantity}
        </li>)}
      </ul>
    </section>)}
  </Dialog>
}
