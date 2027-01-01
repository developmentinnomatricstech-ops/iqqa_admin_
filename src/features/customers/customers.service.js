import { apiClient } from '../../services/apiClient'
import { fetchOrders } from '../orders/orders.service'

function formatAddress(order) {
  if (order.address && typeof order.address === 'object') {
    const text = [order.address.line1, order.address.line2, order.address.city, order.address.state, order.address.pinCode]
      .filter(Boolean)
      .join(', ')
    return {
      text,
      city: order.address.city || '',
      pinCode: order.address.pinCode || '',
    }
  }
  if (order.deliveryAddress) {
    return { text: String(order.deliveryAddress), city: '', pinCode: '' }
  }
  return null
}

function buildCustomersFromOrders(orders = []) {
  const byCustomer = new Map()

  for (const order of orders) {
    const id = order.customerId || order.customer?.id || null
    const name = order.customerName || order.customer?.name || ''
    const phone = order.customerPhone || order.customer?.phone || ''
    const email = order.customerEmail || order.customer?.email || ''
    const address = formatAddress(order)
    const key = id || phone || email || name || `order-${order.id}`

    if (!byCustomer.has(key)) {
      byCustomer.set(key, {
        id: id || key,
        name: name || phone || email || 'Guest customer',
        phone,
        email,
        isActive: true,
        addresses: [],
        addressSet: new Set(),
        orders: [],
        totalSpentPaise: 0,
        lastOrderAt: '',
      })
    }

    const record = byCustomer.get(key)
    if (!record.name || record.name === 'Guest customer') {
      record.name = name || phone || email || record.name
    }
    if (!record.phone && phone) record.phone = phone
    if (!record.email && email) record.email = email

    if (address?.text && !record.addressSet.has(address.text)) {
      record.addressSet.add(address.text)
      record.addresses.push(address)
    }

    record.orders.push(order)
    if (!['CANCELLED', 'PAYMENT_EXPIRED'].includes(order.status)) {
      record.totalSpentPaise += order.totalPaise ?? 0
    }
    if (order.createdAt && (!record.lastOrderAt || order.createdAt > record.lastOrderAt)) {
      record.lastOrderAt = order.createdAt
    }
  }

  return [...byCustomer.values()]
    .map(({ addressSet, ...customer }) => ({
      ...customer,
      orders: [...customer.orders].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || ''))),
      ordersCount: customer.orders.length,
    }))
    .sort((a, b) => String(b.lastOrderAt || '').localeCompare(String(a.lastOrderAt || '')))
}

function normalizeRemoteCustomer(customer) {
  const orders = Array.isArray(customer.orders) ? customer.orders : []
  const addresses = Array.isArray(customer.addresses)
    ? customer.addresses.map((addr) => typeof addr === 'string'
      ? { text: addr, city: '', pinCode: '' }
      : {
          text: addr.text || [addr.line1, addr.line2, addr.address, addr.city, addr.state, addr.pinCode].filter(Boolean).join(', '),
          city: addr.city || '',
          pinCode: addr.pinCode || '',
        }).filter((a) => a.text)
    : []

  return {
    id: customer.id,
    name: customer.name || customer.fullName || customer.phone || customer.email || 'Customer',
    phone: customer.phone || '',
    email: customer.email || '',
    isActive: customer.isActive ?? customer.active ?? true,
    addresses,
    orders,
    ordersCount: customer.ordersCount ?? customer._count?.orders ?? orders.length,
    totalSpentPaise: customer.totalSpentPaise ?? orders.reduce((sum, o) => sum + (o.totalPaise ?? 0), 0),
    lastOrderAt: customer.lastOrderAt || customer.updatedAt || customer.createdAt || '',
  }
}

export async function listCustomers() {
  try {
    const response = await apiClient.get('/admin/customers')
    const data = response.data?.data
    return {
      items: Array.isArray(data) ? data.map(normalizeRemoteCustomer) : [],
      source: 'remote',
    }
  } catch (error) {
    if (error.status !== 404) throw error
  }

  const orders = await fetchOrders()
  return {
    items: buildCustomersFromOrders(Array.isArray(orders) ? orders : []),
    source: 'orders',
  }
}

export async function updateCustomerStatus(customerId, isActive) {
  return (await apiClient.patch(`/admin/customers/${customerId}/status`, { isActive })).data.data
}
