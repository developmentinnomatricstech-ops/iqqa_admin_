<<<<<<< HEAD
import { useState } from 'react'
import { ArrowRight, Banknote, CalendarDays, CircleAlert, ShoppingBag, Truck, Users } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Link } from 'react-router-dom'
import { Badge, ImageThumb, PageHeader, PanelHeader, Table } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { money, timestamp } from '../../services/format'
import { getDashboard } from './dashboard.service'

function Metric({ label, value, detail, icon: Icon, accent }) {
=======
import { ArrowRight, Banknote, CircleCheck, Clock3, ShoppingBag } from 'lucide-react'
import { Link, useOutletContext } from 'react-router-dom'
import { Badge, PageHeader, PanelHeader } from '../../components/ui'
import { useData } from '../../services/DataContext'
import { money } from '../../services/format'
import { useAuth } from '../auth/AuthContext'
import OrderTable from '../orders/OrderTable'
import { sellerOrders } from '../orders/orders.service'
import { sellerPickups } from '../pickups/pickups.service'

function Metric({ label, value, icon: Icon, accent }) {
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
  return <div className="panel min-w-0 p-4 sm:p-[18px]">
    <span className={`mb-3 inline-grid size-9 place-items-center rounded-lg ${accent ? 'bg-accent-soft text-[#a74b20]' : 'bg-[#f3f2ef] text-ink'}`}><Icon size={18} strokeWidth={1.8} /></span>
    <p className="text-xs font-semibold text-muted sm:text-[13px]">{label}</p>
    <p className="mt-1 text-xl font-bold tracking-[-0.045em] tabular-nums sm:text-[27px]">{value}</p>
<<<<<<< HEAD
    <p className="mt-1 text-xs text-muted">{detail}</p>
  </div>
}

const axis = { fill: '#696864', fontSize: 11 }
const tooltip = { border: '1px solid #eae8e4', borderRadius: 10, fontSize: 12 }
const chartMargin = { top: 8, right: 9, bottom: 0, left: 0 }

function Charts({ data }) {
  return <div className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
    <section className="panel min-w-0">
      <PanelHeader title="Sales overview" subtitle="Paid revenue by day" action={<span className="flex items-center gap-1.5 text-xs text-muted"><span className="size-2 rounded-full bg-accent" /> Revenue</span>} />
      <div className="h-[228px] px-3 pb-3">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={chartMargin}>
            <CartesianGrid stroke="#eeece8" vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} tickMargin={9} minTickGap={22} />
            <YAxis width={55} tick={axis} tickLine={false} axisLine={false} tickFormatter={money} />
            <Tooltip formatter={(value) => [money(value), 'Paid revenue']} contentStyle={tooltip} />
            <Area type="monotone" dataKey="sales" stroke="#ed712b" fill="#fff0e5" strokeWidth={2.5} activeDot={{ r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
    <section className="panel min-w-0">
      <PanelHeader title="Order volume" subtitle="Orders placed by day" />
      <div className="h-[228px] px-3 pb-3">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={chartMargin}>
            <CartesianGrid stroke="#eeece8" vertical={false} strokeDasharray="4 4" />
            <XAxis dataKey="day" tick={axis} tickLine={false} axisLine={false} tickMargin={9} minTickGap={20} />
            <YAxis width={27} tick={axis} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip formatter={(value) => [value, 'Orders']} contentStyle={tooltip} cursor={{ fill: '#f5f3ef' }} />
            <Bar dataKey="orders" fill="#292826" radius={[4, 4, 0, 0]} maxBarSize={24} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
=======
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
  </div>
}

export default function DashboardPage() {
<<<<<<< HEAD
  const [days, setDays] = useState(7)
  const data = useData()
  const overview = getDashboard(data, days)
  const columns = [
    { key: 'id', label: 'Order', render: (order) => <Link className="subtle-link" to={`/orders?order=${order.id}`}>#{order.id}</Link> },
    { key: 'customerName', label: 'Customer' },
    { key: 'total', label: 'Total', render: (order) => money(order.total) },
    { key: 'status', label: 'Status', render: (order) => <Badge>{order.status}</Badge> },
    { key: 'createdAt', label: 'Placed', render: (order) => <span className="text-muted">{timestamp(order.createdAt)}</span> },
  ]
  return <>
    <PageHeader title="Dashboard" description="Track sales, orders, deliveries and stock across IQQA." action={
      <label className="flex items-center gap-2 rounded-lg border border-line bg-white px-3 py-2 text-sm font-semibold">
        <CalendarDays size={16} className="text-muted" /><span className="sr-only">Dashboard date range</span>
        <select value={days} onChange={(event) => setDays(Number(event.target.value))} className="bg-transparent">
          <option value={7}>Last 7 days</option><option value={14}>Last 14 days</option><option value={30}>Last 30 days</option>
        </select>
      </label>
    } />
    <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
      <Metric label="Total orders" value={overview.orders} detail={`Last ${days} days`} icon={ShoppingBag} accent />
      <Metric label="Revenue" value={money(overview.revenue)} detail="Paid orders in period" icon={Banknote} />
      <Metric label="Customers" value={overview.customers} detail="Registered accounts" icon={Users} />
      <Metric label="Active delivery partners" value={overview.partners} detail={`${overview.online} online now`} icon={Truck} />
    </div>
    <Charts data={overview.chart} />
    <div className="mt-4 grid items-start gap-4 xl:grid-cols-[1.65fr_1fr]">
      <section className="panel min-w-0 overflow-hidden">
        <PanelHeader title="Recent orders" subtitle="Latest orders across all stores" action={<Link to="/orders" className="subtle-link">View orders <ArrowRight size={14} /></Link>} />
        <Table rows={overview.recent} columns={columns} pageSize={Infinity} />
      </section>
      <section className="panel min-w-0">
        <PanelHeader title="Low-stock products" subtitle={`${overview.lowStock.length} stock alerts across all stores`}
          action={<Link to="/inventory?stock=Needs+attention" className="subtle-link">Inventory <ArrowRight size={14} /></Link>} />
        <div className="divide-y divide-line border-t border-line px-5">
          {overview.lowStock.length ? overview.lowStock.slice(0, 5).map((item) => {
            const { product, store } = item
            return <div key={item.id} className="flex items-center gap-3 py-2.5">
              <ImageThumb src={product?.image} className="size-9" />
              <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{product?.name || item.productId}</p><p className="truncate text-xs text-muted">{store?.name}</p></div>
              <Badge>{item.quantity ? 'Low stock' : 'Out of stock'}</Badge>
              <span className="min-w-4 text-right text-sm font-semibold tabular-nums">{item.quantity}</span>
            </div>
          }) : <p className="flex items-center gap-2 py-5 text-sm text-muted"><CircleAlert size={16} />No stock alerts.</p>}
=======
  const sellerId = useAuth().session.user.sellerId
  const data = useData()
  const orders = sellerOrders(data, sellerId)
  const completed = orders.filter((order) => order.status === 'Completed')
  const pending = orders.filter((order) => !['Completed', 'Cancelled'].includes(order.status))
  const pickups = sellerPickups(data, sellerId).filter((order) => !order.pickupVerifiedAt)
  const business = useOutletContext().seller.store
  return <>
    <PageHeader title="Dashboard" description={business.name} action={<Link className="subtle-link" to="/business"><Badge>{business.isOpen ? 'Open' : 'Closed'}</Badge></Link>} />
    <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4 xl:gap-4">
      <Metric label="Total orders" value={orders.length} icon={ShoppingBag} accent />
      <Metric label="Sales from completed orders" value={money(completed.reduce((sum, order) => sum + order.total, 0))} icon={Banknote} />
      <Metric label="Pending orders" value={pending.length} icon={Clock3} />
      <Metric label="Completed orders" value={completed.length} icon={CircleCheck} />
    </div>
    <div className="grid items-start gap-4 xl:grid-cols-[1.6fr_1fr]">
      <section className="panel min-w-0 overflow-hidden">
        <PanelHeader title="Recent orders" action={<Link to="/orders" className="subtle-link">View orders <ArrowRight size={14} /></Link>} />
        <OrderTable orders={orders.slice(0, 5)} pageSize={Infinity} />
      </section>
      <section className="panel min-w-0">
        <PanelHeader title="Pending pickups" action={<Link to="/pickups" className="subtle-link">View pickups <ArrowRight size={14} /></Link>} />
        <div className="divide-y divide-line border-t border-line px-5">
          {pickups.length ? pickups.map((order) => <div key={order.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
            <div><Link className="subtle-link" to={`/pickups?order=${order.id}`}>#{order.id}</Link><p className="text-xs text-muted">{order.partner?.name || 'Awaiting partner assignment'}</p></div>
            <Badge>Ready for pickup</Badge>
          </div>) : <p className="py-5 text-sm text-muted">No orders are waiting for pickup.</p>}
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
        </div>
      </section>
    </div>
  </>
}
