import {
  Banknote, Boxes, ChartNoAxesColumnIncreasing, History, Image as BannerIcon, LayoutGrid, MapPinned, Store, ClipboardCheck,
  Package, Settings, ShoppingBag, Tag, Truck, Users,
} from 'lucide-react'

export const navigation = [
  { title: 'Overview', items: [{ path: '/', name: 'Dashboard', icon: ChartNoAxesColumnIncreasing }] },
  { title: 'Commerce', items: [
    { path: '/sellers', name: 'Seller Management', icon: Store },
    { path: '/seller-applications', name: 'Seller Applications', icon: ClipboardCheck },
    { path: '/products', name: 'Products', icon: Package },
    { path: '/categories', name: 'Group / Category', icon: LayoutGrid },
    { path: '/inventory', name: 'Inventory', icon: Boxes },
    { path: '/orders', name: 'Orders', icon: ShoppingBag },
    { path: '/delivery-partners', name: 'Delivery Partners', icon: Truck },
    { path: '/delivery-applications', name: 'Delivery Applications', icon: Truck },
    { path: '/customers', name: 'Customers', icon: Users },
  ] },
  { title: 'Storefront', items: [
    { path: '/offers', name: 'Coupons', icon: Tag },
    { path: '/homepage', name: 'Banner', icon: BannerIcon },
    { path: '/stores', name: 'Stores', icon: Store },
    { path: '/delivery-charges', name: 'Delivery Charges', icon: MapPinned },
  ] },
  { title: 'Administration', items: [
    { path: '/payments', name: 'Payments', icon: Banknote },
    { path: '/history', name: 'History', icon: History },
    { path: '/settings', name: 'Settings', icon: Settings },
  ] },
]
