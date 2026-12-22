<<<<<<< HEAD
import {
  Banknote, Boxes, ChartNoAxesColumnIncreasing, House, LayoutGrid, MapPinned, Store, ClipboardCheck,
  Package, Settings, ShoppingBag, Tag, Truck, Users,
} from 'lucide-react'

export const navigation = [
  { title: 'Overview', items: [{ path: '/', name: 'Dashboard', icon: ChartNoAxesColumnIncreasing }] },
  { title: 'Commerce', items: [
    { path: '/sellers', name: 'Seller Management', icon: Store },
    { path: '/seller-applications', name: 'Seller Applications', icon: ClipboardCheck },
    { path: '/products', name: 'Products', icon: Package },
    { path: '/categories', name: 'Categories', icon: LayoutGrid },
    { path: '/inventory', name: 'Inventory', icon: Boxes },
    { path: '/orders', name: 'Orders', icon: ShoppingBag },
    { path: '/delivery-partners', name: 'Delivery Partners', icon: Truck },
    { path: '/customers', name: 'Customers', icon: Users },
  ] },
  { title: 'Storefront', items: [
    { path: '/offers', name: 'Offers & Coupons', icon: Tag },
    { path: '/homepage', name: 'Homepage', icon: House },
    { path: '/stores', name: 'Stores', icon: Store },
    { path: '/delivery-charges', name: 'Delivery Charges', icon: MapPinned },
  ] },
  { title: 'Administration', items: [
    { path: '/payments', name: 'Payments', icon: Banknote },
=======
import { ChartNoAxesColumnIncreasing, ClipboardCheck, MapPinned, Package, Settings, ShoppingBag, Store } from 'lucide-react'

export const navigation = [
  { title: 'Overview', items: [{ path: '/', name: 'Dashboard', icon: ChartNoAxesColumnIncreasing }] },
  { title: 'Operations', items: [
    { path: '/products', name: 'Products', icon: Package },
    { path: '/orders', name: 'Orders', icon: ShoppingBag },
    { path: '/pickups', name: 'Pickup Verification', icon: ClipboardCheck },
    { path: '/coverage', name: 'Delivery Coverage', icon: MapPinned },
  ] },
  { title: 'Account', items: [
    { path: '/business', name: 'Business Profile', icon: Store },
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
    { path: '/settings', name: 'Settings', icon: Settings },
  ] },
]
