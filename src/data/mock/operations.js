import { products } from './catalog'

export function daysAgo(days, hour = 11, minute = 0) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  if (days === 0 && date.getHours() < hour) return date.toISOString()
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

export const stores = [
  { id: 'koramangala', name: 'IQQA Koramangala', address: '24, 80 Feet Road, Koramangala, Bengaluru', phone: '+91 00000 00001', latitude: 12.9352, longitude: 77.6245, isActive: true },
  { id: 'indiranagar', name: 'IQQA Indiranagar', address: '14, 100 Feet Road, Indiranagar, Bengaluru', phone: '+91 00000 00004', latitude: 12.9784, longitude: 77.6408, isActive: true },
]
export const zones = [
  { id: 'zone-1', storeId: 'koramangala', name: 'Koramangala & Ejipura', pinCodes: ['560034', '560047'], charge: 25, freeDeliveryThreshold: 499, freeDeliveryEnabled: true, isActive: true },
  { id: 'zone-2', storeId: 'indiranagar', name: 'Indiranagar & Domlur', pinCodes: ['560038', '560071'], charge: 30, freeDeliveryThreshold: 599, freeDeliveryEnabled: true, isActive: true },
]

export const partners = [
  { id: 'DP-1024', name: 'Arjun Kumar', phone: '+91 00000 01024', vehicle: 'Two-wheeler', registration: 'KA 01 AB 2048', storeId: 'koramangala', isActive: true, online: true },
  { id: 'DP-1025', name: 'Farhan Ali', phone: '+91 00000 01025', vehicle: 'Electric scooter', registration: 'KA 03 EB 3804', storeId: 'indiranagar', isActive: true, online: true },
  { id: 'DP-1026', name: 'Priya Das', phone: '+91 00000 01026', vehicle: 'Two-wheeler', registration: 'KA 05 KL 2420', storeId: 'koramangala', isActive: true, online: false },
  { id: 'DP-1027', name: 'Kiran Rao', phone: '+91 00000 01027', vehicle: 'Two-wheeler', registration: 'KA 01 FC 1190', storeId: 'indiranagar', isActive: false, online: false },
]

export const customers = [
  ['C-101', 'Maya Rao', 'maya.rao@example.com', '00000 00002', 'Flat 302, Lakeview Apartments, Koramangala', '560034'],
  ['C-102', 'Dev Shah', 'dev.shah@example.com', '00000 00003', '18, 12th Main Road, Koramangala', '560034'],
  ['C-103', 'Neha Bhat', 'neha.bhat@example.com', '00000 00005', '12, CMH Road, Indiranagar', '560038'],
  ['C-104', 'Aman Verma', 'aman.verma@example.com', '00000 00006', '42, 100 Feet Road, Indiranagar', '560038'],
  ['C-105', 'Sara Thomas', 'sara.thomas@example.com', '00000 00007', '8, 4th Block, Koramangala', '560034'],
  ['C-106', 'Rahul Iyer', 'rahul.iyer@example.com', '00000 00008', '55, 2nd Stage, Domlur', '560071'],
].map(([id, name, email, phone, address, pinCode], index) => ({
  id, name, email, phone: `+91 ${phone}`, isActive: index !== 5,
  addresses: [{ label: 'Home', address, pinCode, city: 'Bengaluru' }],
}))

const recent = [
  ['IQQA-1048', 'Confirmed', 0, 0, 'COD', 0],
  ['IQQA-1047', 'Out for delivery', 1, 0, 'Online', 0],
  ['IQQA-1046', 'Delivered', 2, 1, 'Online', 0],
  ['IQQA-1045', 'Preparing', 3, 1, 'COD', 0],
  ['IQQA-1044', 'Delivered', 4, 0, 'Online', 0],
  ['IQQA-1043', 'Cancelled', 5, 1, 'Online', 1],
  ['IQQA-1042', 'Failed', 1, 0, 'COD', 1],
]
const past = Array.from({ length: 68 }, (_, index) => [
  `IQQA-${1041 - index}`, 'Delivered', index % customers.length,
  index % 2, index % 3 === 0 ? 'COD' : 'Online', 1 + (index * 5 % 29),
])

export const orders = [...recent, ...past].map(([id, status, customerIndex, storeIndex, paymentMethod, age], index) => {
  const customer = customers[customerIndex]
  const lines = [products[index % products.length], products[(index + 3) % products.length]]
  const items = lines.map((product, lineIndex) => ({
    productId: product.id, name: product.name, quantity: 1 + (index + lineIndex) % 4, price: product.price,
  }))
  const deliveryCharge = index % 4 === 0 ? 0 : 25
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, deliveryCharge)
  const createdAt = daysAgo(age, 14 - index % 6, (47 - index % 47))
  return {
    id, customerId: customer.id, customerName: customer.name, customerPhone: customer.phone,
    address: customer.addresses[0], storeId: stores[storeIndex].id,
    items, total, deliveryCharge, createdAt, status, paymentMethod,
    partnerId: ['Out for delivery', 'Delivered', 'Failed'].includes(status) ? partners[storeIndex].id : '',
    history: [
      { status: 'Placed', at: createdAt },
      ...(status === 'Placed' ? [] : [{ status, at: createdAt, note: status === 'Cancelled' ? 'Cancelled by customer' : '' }]),
    ],
  }
})

export const payments = orders.map((order, index) => ({
  id: `PAY-${4501 + index}`, orderId: order.id, method: order.paymentMethod,
  amount: order.total, createdAt: order.createdAt,
  status: order.status === 'Cancelled' ? 'Refunded'
    : order.status === 'Failed' ? 'Failed'
      : order.paymentMethod === 'Online' || order.status === 'Delivered' ? 'Paid' : 'Pending',
  transactionId: order.paymentMethod === 'Online' ? `UPI-IQQA-${45001 + index}` : '',
}))

const quantities = [5, 3, 18, 0, 2, 25, 15, 33, 20, 8]
export const inventory = stores.flatMap((store, storeIndex) =>
  products.map((product, productIndex) => ({
    id: `${store.id}-${product.id}`, storeId: store.id, productId: product.id,
    quantity: quantities[productIndex] + storeIndex * 8, threshold: 5,
    history: [{ at: daysAgo(2), before: 0, after: quantities[productIndex] + storeIndex * 8, reason: 'Opening stock' }],
  })),
)
