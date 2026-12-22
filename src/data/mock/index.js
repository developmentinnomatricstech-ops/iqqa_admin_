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
}
