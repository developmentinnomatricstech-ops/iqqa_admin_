import { money } from '../../services/format'
import { list } from '../catalog/api'
import { fetchOrders } from '../orders/orders.service'
import { listApplications } from '../partners/partners.service'
import { listPayments } from '../payments/payments.service'
import { listSellers } from '../sellers/sellers.service'
import { readLocalHistory } from './historyStore'

const titleCase = (value) => value ? String(value).replaceAll('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase()) : 'Recorded'
const toTime = (value) => {
  const parsed = value ? Date.parse(value) : NaN
  return Number.isFinite(parsed) ? parsed : 0
}

function mapOrders(orders = []) {
  return orders.map((order) => ({
    id: `order-${order.id}`,
    timestamp: order.createdAt || '',
    category: 'Orders',
    source: 'Backend records',
    title: order.orderNumber ? `Order #${order.orderNumber}` : 'Order placed',
    detail: `${order.stores?.length ?? 0} stores · ${money((order.totalPaise ?? 0) / 100)} · ${order.paymentMethod === 'RAZORPAY' ? 'Online payment' : 'Cash on delivery'}`,
    actor: order.paymentStatus ? `Payment: ${titleCase(order.paymentStatus)}` : '',
    reference: order.id,
    status: titleCase(order.status),
  }))
}

function mapPayments(response) {
  const rows = response?.data || []
  const items = []
  for (const payment of rows) {
    items.push({
      id: `payment-${payment.id}`,
      timestamp: payment.createdAt || '',
      category: 'Payments',
      source: 'Backend records',
      title: payment.orderNumber ? `Payment for Order #${payment.orderNumber}` : 'Payment recorded',
      detail: `${payment.method === 'RAZORPAY' ? 'Razorpay' : 'Cash on Delivery'} · ${money((payment.amountPaise ?? 0) / 100)}`,
      actor: payment.razorpayOrderId || '',
      reference: payment.id,
      status: payment.orderStatus === 'PAYMENT_EXPIRED' && payment.status !== 'CAPTURED' ? 'Expired' : titleCase(payment.status),
    })
    for (const attempt of payment.attempts || []) {
      for (const refund of attempt.refunds || []) {
        items.push({
          id: `refund-${refund.id}`,
          timestamp: refund.updatedAt || attempt.createdAt || payment.createdAt || '',
          category: 'Payments',
          source: 'Backend records',
          title: payment.orderNumber ? `Refund for Order #${payment.orderNumber}` : 'Payment refund',
          detail: `${money((refund.amountPaise ?? 0) / 100)} · ${refund.razorpayRefundId || 'Awaiting Razorpay reference'}`,
          actor: attempt.razorpayPaymentId || '',
          reference: refund.id,
          status: refund.status === 'PROCESSED' ? 'Refunded' : titleCase(refund.status),
        })
      }
    }
  }
  return items
}

function mapProducts(response) {
  return (response?.data || []).map((product) => ({
    id: `product-${product.id}`,
    timestamp: product.updatedAt || '',
    category: 'Products',
    source: 'Backend records',
    title: product.name,
    detail: [product.sellerName, product.categoryName].filter(Boolean).join(' · ') || 'Product record',
    actor: product.sellerName || '',
    reference: product.id,
    status: titleCase(product.status),
  }))
}

function mapStores(response) {
  return (response?.data || []).map((row) => ({
    id: `store-${row.id}`,
    timestamp: row.updatedAt || '',
    category: 'Stores',
    source: 'Backend records',
    title: row.store?.name || 'Store',
    detail: [row.sellerName, row.store?.address?.city, row.store?.address?.pinCode, row.coverage?.radiusKm != null ? `${row.coverage.radiusKm} km` : ''].filter(Boolean).join(' · '),
    actor: row.sellerName || '',
    reference: row.id,
    status: row.active ? 'Active' : 'Inactive',
  }))
}

function mapSellers(response) {
  return (response?.data || []).map((seller) => ({
    id: `seller-${seller.id}`,
    timestamp: seller.reviewedAt || seller.approvedAt || seller.submittedAt || '',
    category: 'Sellers',
    source: 'Backend records',
    title: seller.name,
    detail: [seller.storeName || 'Not submitted', seller.email, seller.phone].filter(Boolean).join(' · '),
    actor: seller.email || seller.phone || '',
    reference: seller.id,
    status: seller.submittedAt ? titleCase(seller.status) : 'Pending submission',
  }))
}

function mapPartners(data) {
  return (data?.rows || []).map((partner) => ({
    id: `partner-${partner.id}`,
    timestamp: partner.submittedAt || '',
    category: 'Delivery Partners',
    source: 'Backend records',
    title: partner.name,
    detail: [partner.email || partner.phone, partner.operationalStatus ? `Operations: ${titleCase(partner.operationalStatus)}` : ''].filter(Boolean).join(' · '),
    actor: partner.email || partner.phone || '',
    reference: partner.id,
    status: partner.approvalStatus === 'PENDING' && !partner.submittedAt ? 'Draft' : titleCase(partner.approvalStatus),
  }))
}

export async function fetchAllHistory() {
  const sources = [
    ['Orders', fetchOrders().then(mapOrders)],
    ['Payments', listPayments({ page: 1 }).then(mapPayments)],
    ['Products', list('products', { page: 1 }).then(mapProducts)],
    ['Stores', list('stores', { page: 1 }).then(mapStores)],
    ['Sellers', listSellers({ page: 1, applications: 'false' }).then(mapSellers)],
    ['Delivery Partners', listApplications({ page: 1 }).then(mapPartners)],
  ]

  const results = await Promise.allSettled(sources.map(([, request]) => request))
  const warnings = []
  const remoteItems = []

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') remoteItems.push(...result.value)
    else warnings.push(`${sources[index][0]}: ${result.reason?.message || 'Could not load'}`)
  })

  const localItems = readLocalHistory()
  const merged = [...localItems, ...remoteItems]
    .sort((a, b) => toTime(b.timestamp) - toTime(a.timestamp))

  return { items: merged, localCount: localItems.length, remoteCount: remoteItems.length, warnings }
}
