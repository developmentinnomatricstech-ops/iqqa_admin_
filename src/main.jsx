import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, ProtectedRoute } from './features/auth/AuthContext'
import LoginPage from './features/auth/LoginPage'
<<<<<<< HEAD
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
import SettingsPage from './features/settings/SettingsPage'
import AdminLayout from './layouts/AdminLayout'
=======
import BusinessPage from './features/business/BusinessPage'
import CoveragePage from './features/coverage/CoveragePage'
import SellerAccess from './features/sellers/SellerAccess'
import RegistrationPage from './features/sellers/RegistrationPage'
import OnboardingPage from './features/sellers/OnboardingPage'

import DashboardPage from './features/dashboard/DashboardPage'
import OrdersPage from './features/orders/OrdersPage'
import PickupsPage from './features/pickups/PickupsPage'
import ProductsPage from './features/products/ProductsPage'
import SettingsPage from './features/settings/SettingsPage'
import SellerLayout from './layouts/SellerLayout'
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
import { DataProvider } from './services/DataContext'
import './index.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <AuthProvider>
      <DataProvider>
        <Toaster position="top-right" toastOptions={{ duration: 2800 }} />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
<<<<<<< HEAD
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route index element={<DashboardPage />} />
              <Route path="sellers" element={<SellersPage key="sellers" />} />
              <Route path="seller-applications" element={<SellersPage key="applications" applications />} />
              <Route path="products" element={<ProductsPage />} />
              <Route path="categories" element={<CategoriesPage />} />
              <Route path="inventory" element={<InventoryPage />} />
              <Route path="orders" element={<OrdersPage />} />
              <Route path="delivery-partners" element={<PartnersPage />} />
              <Route path="customers" element={<CustomersPage />} />
              <Route path="offers" element={<OffersPage />} />
              <Route path="homepage" element={<HomepagePage />} />
              <Route path="stores" element={<StoresPage />} />
              <Route path="delivery-charges" element={<DeliveryChargesPage />} />
              <Route path="payments" element={<PaymentsPage />} />
              <Route path="settings" element={<SettingsPage />} />
=======
          <Route path="/register" element={<RegistrationPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route element={<SellerAccess />}>
              <Route element={<SellerLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="products" element={<ProductsPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="pickups" element={<PickupsPage />} />
                <Route path="coverage" element={<CoveragePage />} />
                <Route path="business" element={<BusinessPage />} />
              <Route path="settings" element={<SettingsPage />} />
              </Route>
>>>>>>> c96f28d4877e0a4945221aa565636008b9bbc2b3
            </Route>
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </DataProvider>
    </AuthProvider>
  </BrowserRouter>,
)
