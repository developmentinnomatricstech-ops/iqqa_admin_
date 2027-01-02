import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, ProtectedRoute } from './features/auth/AuthContext'
import OfflineModal from './components/OfflineModal'
import { RealtimeProvider } from './services/RealtimeContext'
import { ThemeProvider } from './services/ThemeContext'
import LoginPage from './features/auth/LoginPage'
import DashboardPage from './features/dashboard/DashboardPage'
import SellersPage from './features/sellers/SellersPage'
import ProductsPage from './features/products/ProductsPage'
import CategoriesPage from './features/categories/CategoriesPage'
import InventoryPage from './features/inventory/InventoryPage'
import OrdersPage from './features/orders/OrdersPage'
import PartnersPage from './features/partners/PartnersPage'
import CustomersPage from './features/customers/CustomersPage'
import OffersPage from './features/offers/OffersPage'
import HomepagePage from './features/homepage/HomepagePage'
import StoresPage from './features/stores/StoresPage'
import DeliveryChargesPage from './features/delivery-charges/DeliveryChargesPage'
import PaymentsPage from './features/payments/PaymentsPage'
import HistoryPage from './features/history/HistoryPage'
import SettingsPage from './features/settings/SettingsPage'
import EarningsPolicyPage from './features/delivery-finance/EarningsPolicyPage'
import IncentivesPage from './features/delivery-finance/IncentivesPage'
import WalletsPage from './features/delivery-finance/WalletsPage'
import EarningsPage from './features/delivery-finance/EarningsPage'
import CashPage from './features/delivery-finance/CashPage'
import SettlementsPage from './features/delivery-finance/SettlementsPage'
import AdminLayout from './layouts/AdminLayout'
import './index.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <ThemeProvider>
      <AuthProvider>
        <RealtimeProvider>
          <Toaster position="top-right" toastOptions={{
          duration: 2800,
          style: {
            background: 'var(--color-surface)',
            color: 'var(--color-ink)',
            border: '1px solid var(--color-line)',
          },
        }} />
        <OfflineModal />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="sellers" element={<SellersPage key="sellers" />} />
              <Route path="seller-applications" element={<SellersPage key="applications" applications />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="delivery-partners" element={<PartnersPage key="partners" />} />
              <Route path="delivery-applications" element={<PartnersPage key="delivery-applications" applications />} />
              <Route path="delivery-finance/policy" element={<EarningsPolicyPage />} />
              <Route path="delivery-finance/incentives" element={<IncentivesPage />} />
              <Route path="delivery-finance/wallets" element={<WalletsPage />} />
              <Route path="delivery-finance/earnings" element={<EarningsPage />} />
              <Route path="delivery-finance/cash" element={<CashPage />} />
              <Route path="delivery-finance/settlements" element={<SettlementsPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="offers" element={<OffersPage />} />
              <Route path="homepage" element={<HomepagePage />} />
              <Route path="stores" element={<StoresPage />} />
              <Route path="delivery-charges" element={<DeliveryChargesPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="history" element={<HistoryPage />} />
              <Route path="settings" element={<SettingsPage />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </RealtimeProvider>
      </AuthProvider>
    </ThemeProvider>
  </BrowserRouter>,
)
