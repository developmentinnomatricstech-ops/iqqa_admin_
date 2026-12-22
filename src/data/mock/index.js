<<<<<<< HEAD
import { categories, categorySections, products, subcategories } from './catalog'
import { customers, daysAgo, inventory, orders, partners, payments, stores, zones } from './operations'

const isoDay = (offset) => {
  const value = new Date()
  value.setDate(value.getDate() + offset)
  return [value.getFullYear(), value.getMonth() + 1, value.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
}

export const mockData = {
  categories, categorySections, products, subcategories,
  customers, inventory, orders, partners, payments, stores, zones,
  offers: [
    { id: 'OFF-01', name: 'First order discount', kind: 'Coupon', code: 'WELCOME15', discountType: 'Percentage', amount: 15, minimumOrder: 299, startsOn: isoDay(-7), endsOn: isoDay(30), isActive: true },
    { id: 'OFF-02', name: 'Fresh picks weekend', kind: 'Promotion', code: '', discountType: 'Fixed', amount: 40, minimumOrder: 399, startsOn: isoDay(-2), endsOn: isoDay(10), isActive: true },
  ],
  homepage: [
    { id: 'featured', name: 'Featured Products', sortOrder: 1, isActive: true, productIds: ['PRD-101', 'PRD-102', 'PRD-104'] },
    { id: 'essentials', name: 'Daily Essentials', sortOrder: 2, isActive: true, productIds: ['PRD-101', 'PRD-103', 'PRD-110'] },
    { id: 'bestsellers', name: 'Bestsellers', sortOrder: 3, isActive: true, productIds: ['PRD-102', 'PRD-104', 'PRD-106'] },
    { id: 'special', name: 'Special Offers', sortOrder: 4, isActive: true, productIds: ['PRD-105', 'PRD-107'] },
  ],
  banners: [
    { id: 'BAN-01', name: 'Fresh picks for your kitchen', imageUrl: '/images/products/tomato.png', target: 'fresh', sortOrder: 1, isActive: true },
    { id: 'BAN-02', name: 'Daily dairy essentials', imageUrl: '/images/products/milk.png', target: 'dairy', sortOrder: 2, isActive: false },
  ],
  settings: {
    freeDeliveryThreshold: 499, minimumOrder: 99, estimatedMinutes: 25, deliveryCharge: 25,
    supportEmail: 'support@iqqa.example', supportPhone: '+91 00000 00000',
    codEnabled: true, onlineEnabled: true, maintenanceMode: false, updatedAt: daysAgo(2),
  },
=======
export const demoSellerId = 'seller-greenbasket'
const otherSellerId = 'seller-bakehouse'

const categoryRows = [
  ['fresh', 'Fresh Produce'], ['dairy', 'Dairy & Eggs'], ['bakery', 'Bread & Bakery'],
]
const productRows = [
  ['PRD-201', 'Farm Fresh Milk', 'dairy', 'milk', '500 ml', 32, 35, 24],
  ['PRD-202', 'Organic Bananas', 'fresh', 'banana', '6 pcs', 55, 65, 12],
  ['PRD-203', 'Whole Wheat Bread', 'bakery', 'bread', '400 g', 48, 55, 16],
  ['PRD-204', 'Farm Eggs', 'dairy', 'eggs', '6 pcs', 72, 85, 8],
  ['PRD-205', 'Fresh Tomatoes', 'fresh', 'tomato', '500 g', 36, 45, 4],
  ['PRD-206', 'Fresh Oranges', 'fresh', 'orange', '500 g', 80, 95, 0],
  ['PRD-207', 'Plain Curd', 'dairy', 'curd', '400 g', 45, 50, 9],
]

const products = productRows.map(([id, name, categoryId, asset, unit, price, mrp, stock]) => {
  const image = `/images/products/${asset}.png`
  return {
    id, sellerId: demoSellerId, name, categoryId, unit, price, mrp, stock, image, gallery: [image],
    inStock: stock > 0, description: `${name} · ${unit} pack.`,
    variants: id === 'PRD-201' ? [{ label: '1 L', price: 62, mrp: 70, stock: 10 }] : [],
  }
})

function orderItem(product, quantity) {
  return { productId: product.id, name: product.name, unit: product.unit, quantity, price: product.price }
}

function placedAt(days, hour, minute) {
  const date = new Date()
  date.setDate(date.getDate() - days)
  date.setHours(hour, minute, 0, 0)
  return new Date(Math.min(date.getTime(), Date.now() - (16 - hour) * 3600000 - minute * 1000)).toISOString()
}

const partners = [
  { id: 'DP-1024', name: 'Arjun Kumar', phone: '+91 00000 01024', vehicle: 'KA 01 AB 2048 · Two-wheeler' },
  { id: 'DP-1025', name: 'Farhan Ali', phone: '+91 00000 01025', vehicle: 'KA 03 EB 3804 · Electric scooter' },
]

const orderRows = [
  [1048, 'New', 0, 14, 35, 'Maya Rao', 'COD', [[0, 2], [2, 1]], 0, '4821'],
  [1047, 'Preparing', 0, 13, 22, 'Dev Shah', 'Online', [[4, 2], [1, 1]], 1, '6015'],
  [1046, 'Ready for pickup', 0, 12, 48, 'Neha Bhat', 'Online', [[3, 2], [6, 1]], 0, '7342'],
  [1045, 'Ready for pickup', 0, 11, 16, 'Aman Verma', 'COD', [[1, 3], [0, 2]], 1, '2196'],
  [1044, 'Picked up', 0, 10, 40, 'Sara Thomas', 'Online', [[2, 2], [5, 1]], 0, '3678'],
  [1043, 'Completed', 1, 16, 31, 'Rahul Iyer', 'Online', [[1, 4], [3, 3]], 1, '5748'],
  [1042, 'Completed', 1, 13, 15, 'Maya Rao', 'COD', [[0, 3], [2, 2], [6, 2]], 0, '8923'],
  [1041, 'Cancelled', 2, 12, 5, 'Dev Shah', 'Online', [[5, 2]], null, null],
  [1040, 'Completed', 2, 10, 0, 'Neha Bhat', 'Online', [[3, 4], [6, 3], [4, 2]], 1, '1462'],
]

const orders = orderRows.map(([number, status, days, hour, minute, customerName, paymentMethod, items, partner, otp]) => {
  const id = `IQQA-${number}`
  const createdAt = placedAt(days, hour, minute)
  return {
    id, createdAt, customerName, paymentMethod,
    subOrders: [
      {
        id: `${id}-01`, sellerId: demoSellerId, status, items: items.map(([index, quantity]) => orderItem(products[index], quantity)),
        partnerId: partners[partner]?.id || '', pickupOtp: otp,
        pickupVerifiedAt: ['Picked up', 'Completed'].includes(status) ? new Date(Math.min(Date.now(), Date.parse(createdAt) + 30 * 60000)).toISOString() : null,
        history: [{ status: 'New', at: createdAt }, ...(status === 'New' ? [] : [{ status, at: createdAt }])],
      },
      ...(number === 1048 || number === 1046 ? [{
        id: `${id}-02`, sellerId: otherSellerId, status: 'Preparing',
        items: [{ productId: 'OTHER-01', name: 'Chocolate croissant', unit: '1 pc', quantity: 2, price: 95 }],
        partnerId: '', pickupOtp: null, pickupVerifiedAt: null, history: [{ status: 'New', at: createdAt }],
      }] : []),
    ],
  }
})

export const mockData = {
  categories: categoryRows.map(([id, name]) => ({ id, name, sellerId: demoSellerId })),
  products, orders, partners,
  businesses: [{
    sellerId: demoSellerId, name: 'Green Basket Market', owner: 'Ananya Rao', email: 'hello@greenbasket.example',
    phone: '+91 00000 02001', address: '24, 80 Feet Road, 4th Block, Koramangala, Bengaluru 560034',
    businessType: 'Grocery & fresh produce', registration: 'DEMO-BLR-2045', isOpen: true,
    hours: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day) => ({
      day, closed: day === 'Sunday', opens: '08:00', closes: day === 'Saturday' ? '19:00' : '21:00',
    })),
  }],
  accounts: [{ sellerId: demoSellerId, name: 'Ananya Rao', email: 'seller@iqqa.example', phone: '+91 00000 02001' }],
  coverage: [{
    sellerId: demoSellerId, center: { latitude: 12.9352, longitude: 77.6245 }, radiusKm: 5,
    exclusions: [{
      id: 'zone-1', name: 'Restricted access area',
      points: [{ latitude: 12.952, longitude: 77.645 }, { latitude: 12.948, longitude: 77.658 }, { latitude: 12.939, longitude: 77.651 }, { latitude: 12.941, longitude: 77.642 }],
    }],
  }],
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
}
