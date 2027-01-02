import {
  Banknote, Boxes, ChartNoAxesColumnIncreasing, CheckCircle2, Coins, History, Image as BannerIcon, Landmark, LayoutGrid, MapPinned, Store, ClipboardCheck,
  Package, Settings, ShoppingBag, SlidersHorizontal, Sparkles, Tag, Truck, Users, Wallet,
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
  { title: 'Delivery Finance', items: [
    { path: '/delivery-finance/policy', name: 'Earnings Configuration', icon: SlidersHorizontal },
    { path: '/delivery-finance/incentives', name: 'Incentives', icon: Sparkles },
    { path: '/delivery-finance/wallets', name: 'Partner Wallets', icon: Wallet },
    { path: '/delivery-finance/earnings', name: 'Earnings & Verification', icon: CheckCircle2 },
    { path: '/delivery-finance/cash', name: 'COD Cash Management', icon: Coins },
    { path: '/delivery-finance/settlements', name: 'Settlements & Reports', icon: Landmark },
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
