import { Check, Clock, PackageCheck, RefreshCw, ShoppingBag, Store, Truck, XCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import FoodTypeBadge from '../../components/FoodTypeBadge'
import { Badge, Button, Details, Dialog, ImageThumb } from '../../components/ui'
import { money } from '../../services/format'
import { ist } from '../catalog/api'

const formatLabel = (value) => value ? String(value).replaceAll('_', ' ') : '—'
const lifecycle = [
  { key: 'PLACED', label: 'Placed', icon: ShoppingBag },
  { key: 'CONFIRMED', label: 'Confirmed', icon: Check },
  { key: 'PREPARING', label: 'Preparing', icon: Clock },
  { key: 'PACKED', label: 'Packed', icon: PackageCheck },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for delivery', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: Check },
]

function stepIndexFor(status) {
  if (status === 'PICKED_UP') return 4
  return lifecycle.findIndex((step) => step.key === status)
}

export default function OrderDetails({ order, onClose, onRefresh, refreshing = false }) {
  const paid = ['COLLECTED', 'CAPTURED'].includes(order.paymentStatus)
  const deliveryFee = order.deliveryFeePaise ?? 0
  const total = order.totalPaise ?? 0
  const subtotal = order.subtotalPaise ?? Math.max(0, total - deliveryFee)
  const terminated = ['CANCELLED', 'PAYMENT_EXPIRED'].includes(order.status)
  const currentStep = stepIndexFor(order.status)
  const addressText = order.address
    ? [order.address.line1, order.address.line2, order.address.city, order.address.state, order.address.pinCode].filter(Boolean).join(', ')
    : order.deliveryAddress

  return <Dialog title={order.orderNumber ? `Order #${order.orderNumber}` : 'Order details'} onClose={onClose} wide>
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2 px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{formatLabel(order.status)}</Badge>
          <Badge>{formatLabel(order.paymentStatus)}</Badge>
          <span className="text-xs font-medium text-muted">
            {order.paymentMethod === 'RAZORPAY' ? 'Online payment' : 'Cash on delivery'}
          </span>
        </div>
        {onRefresh && <Button size="sm" disabled={refreshing} onClick={onRefresh}>
          <RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} aria-hidden="true" />
          Refresh
        </Button>}
      </div>

      {terminated ? <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-300">
        <XCircle size={18} className="shrink-0" aria-hidden="true" />
        <span>Order ended with status: <strong>{formatLabel(order.status)}</strong>.</span>
      </div> : <div className="rounded-xl border border-line bg-surface p-4">
        <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.08em] text-muted">Order progress</p>
        <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {lifecycle.map((step, index) => {
            const Icon = step.icon
            const done = currentStep >= index
            const active = currentStep === index
            return <li key={step.key} className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-colors ${active
              ? 'border-accent bg-accent-soft/60 text-ink dark:bg-surface-3'
              : done
                ? 'border-line bg-surface-2 text-ink'
                : 'border-line/60 bg-surface text-muted/65'}`}>
              <span className={`grid size-7 place-items-center rounded-full ${active
                ? 'bg-accent text-white'
                : done
                  ? 'bg-[#09090b] text-white dark:bg-accent dark:text-neutral-950'
                  : 'border border-line bg-surface-2 text-muted'}`}>
                <Icon size={14} aria-hidden="true" />
              </span>
              <span className="text-[11px] font-semibold leading-tight">{step.label}</span>
            </li>
          })}
        </ol>
      </div>}

      <Details entries={[
        ['Order ID', order.id],
        ['Order number', order.orderNumber ? `#${order.orderNumber}` : '—'],
        ['Status', <Badge>{formatLabel(order.status)}</Badge>],
        ['Placed (IST)', order.createdAt && Number.isFinite(Date.parse(order.createdAt)) ? ist(order.createdAt) : '—'],
        ['Payment method', order.paymentMethod === 'RAZORPAY' ? 'Online payment (Razorpay)' : 'Cash on delivery'],
        ['Payment status', <Badge>{formatLabel(order.paymentStatus)}</Badge>],
        ['Items subtotal', money(subtotal / 100)],
        ['Delivery charge', money(deliveryFee / 100)],
        [paid ? 'Total Paid' : 'Total Payable', <strong className="font-bold text-ink">{money(total / 100)}</strong>],
        ...(order.customerName ? [['Customer', order.customerName]] : []),
        ...(order.customerPhone ? [['Customer phone', order.customerPhone]] : []),
        ...(addressText ? [['Delivery address', addressText]] : []),
      ]} />

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
            <Store size={16} className="text-accent" aria-hidden="true" />
            Store orders ({order.stores?.length ?? 0})
          </h3>
          <Link to="/payments" className="subtle-link text-xs" onClick={onClose}>View in Payments</Link>
        </div>

        {(order.stores || []).map((store) => <div key={store.id} className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2 px-4 py-2.5">
            <div className="min-w-0">
              <strong className="text-sm font-bold text-ink">{store.storeName}</strong>
              {store.id && <p className="text-[11px] text-muted tabular-nums">Sub-order {store.id}</p>}
            </div>
            <Badge>{formatLabel(store.status)}</Badge>
          </div>
          <ul className="divide-y divide-line px-4">
            {(store.items || []).map((item) => <li key={item.variantId} className="flex items-center justify-between gap-3 py-2.5 text-sm">
              <div className="flex min-w-0 items-center gap-3">
                <ImageThumb src={item.image} alt={item.name} className="size-10 rounded-lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="break-words font-medium text-ink">{item.name}</p>
                    <FoodTypeBadge item={item} fallback={null} />
                  </div>
                  <p className="text-xs text-muted tabular-nums">
                    {item.label ? `${item.label} · ` : ''}Qty {item.quantity}
                  </p>
                </div>
              </div>
              {item.pricePaise != null && <span className="shrink-0 font-semibold tabular-nums text-ink">
                {money((item.pricePaise * (item.quantity ?? 1)) / 100)}
              </span>}
            </li>)}
          </ul>
        </div>)}
      </section>
    </div>
  </Dialog>
}
