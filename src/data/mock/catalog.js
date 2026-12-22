export const categorySections = [
  { id: 'grocery', name: 'Grocery & Kitchen', sortOrder: 1, isActive: true, isPromotional: false },
  { id: 'home', name: 'Household & Personal Care', sortOrder: 2, isActive: true, isPromotional: false },
  { id: 'promotions', name: 'Shop by Offer', sortOrder: 3, isActive: true, isPromotional: true },
]

export const categories = [
  { id: 'fresh', sectionId: 'grocery', name: 'Fruits & Vegetables', imageUrl: '/images/products/banana.png', sortOrder: 1, isActive: true },
  { id: 'dairy', sectionId: 'grocery', name: 'Dairy, Bread & Eggs', imageUrl: '/images/products/milk.png', sortOrder: 2, isActive: true },
  { id: 'drinks', sectionId: 'grocery', name: 'Beverages', imageUrl: '/images/products/sparkling_water.png', sortOrder: 3, isActive: true },
  { id: 'cleaning', sectionId: 'home', name: 'Cleaning Essentials', imageUrl: '/images/products/dishwash.png', sortOrder: 1, isActive: true },
  { id: 'personal', sectionId: 'home', name: 'Personal Care', imageUrl: '/images/products/soap.png', sortOrder: 2, isActive: true },
]

export const subcategories = [
  { id: 'fruit', categoryId: 'fresh', name: 'Fresh Fruits', sortOrder: 1, isActive: true, imageUrl: '' },
  { id: 'vegetables', categoryId: 'fresh', name: 'Fresh Vegetables', sortOrder: 2, isActive: true, imageUrl: '' },
  { id: 'milk', categoryId: 'dairy', name: 'Milk & Curd', sortOrder: 1, isActive: true, imageUrl: '' },
  { id: 'bakery', categoryId: 'dairy', name: 'Bread & Bakery', sortOrder: 2, isActive: true, imageUrl: '' },
  { id: 'eggs', categoryId: 'dairy', name: 'Eggs', sortOrder: 3, isActive: true, imageUrl: '' },
  { id: 'water', categoryId: 'drinks', name: 'Water', sortOrder: 1, isActive: true, imageUrl: '' },
  { id: 'dish', categoryId: 'cleaning', name: 'Dishwashing', sortOrder: 1, isActive: true, imageUrl: '' },
  { id: 'bath', categoryId: 'personal', name: 'Bath & Body', sortOrder: 1, isActive: true, imageUrl: '' },
]

const items = [
  ['PRD-101', 'Farm Fresh Milk', 'dairy', 'milk', 'milk', '500 ml', 32, 35],
  ['PRD-102', 'Organic Bananas', 'fresh', 'fruit', 'banana', '6 pcs', 55, 65],
  ['PRD-103', 'Whole Wheat Bread', 'dairy', 'bakery', 'bread', '400 g', 48, 55],
  ['PRD-104', 'Farm Eggs', 'dairy', 'eggs', 'eggs', '6 pcs', 72, 85],
  ['PRD-105', 'Sparkling Water', 'drinks', 'water', 'sparkling_water', '750 ml', 60, 75],
  ['PRD-106', 'Fresh Tomatoes', 'fresh', 'vegetables', 'tomato', '500 g', 36, 45],
  ['PRD-107', 'Natural Bath Soap', 'personal', 'bath', 'soap', '100 g', 49, 55],
  ['PRD-108', 'Lemon Dishwash Gel', 'cleaning', 'dish', 'dishwash', '250 ml', 85, 99],
  ['PRD-109', 'Fresh Oranges', 'fresh', 'fruit', 'orange', '500 g', 80, 95],
  ['PRD-110', 'Plain Curd', 'dairy', 'milk', 'curd', '400 g', 45, 50],
]

export const products = items.map(([id, name, categoryId, subcategoryId, image, unit, price, mrp], index) => ({
  id, name, categoryId, subcategoryId, unit, price, mrp,
  description: `${name} · ${unit} pack.`,
  image: `/images/products/${image}.png`,
  gallery: [`/images/products/${image}.png`],
  inStock: true,
  isActive: index !== 7,
  variants: index === 0 ? [
    { label: '500 ml', price: 32, mrp: 35, inStock: true },
    { label: '1 L', price: 62, mrp: 70, inStock: true },
  ] : [],
}))
