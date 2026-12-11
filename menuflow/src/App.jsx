import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/auth/ProtectedRoute';

import CustomerLayout from './layouts/CustomerLayout';
import RestaurantLayout from './layouts/RestaurantLayout';
import SuperAdminLayout from './layouts/SuperAdminLayout';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';

import PublicMenuPage from './pages/customer/PublicMenuPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';

import DashboardPage from './pages/restaurant/DashboardPage';
import OrdersPage from './pages/restaurant/OrdersPage';
import MenuManagementPage from './pages/restaurant/MenuManagementPage';
import CategoriesPage from './pages/restaurant/CategoriesPage';
import TablesPage from './pages/restaurant/TablesPage';
import AnalyticsPage from './pages/restaurant/AnalyticsPage';
import SettingsPage from './pages/restaurant/SettingsPage';
import ProfilePage from './pages/restaurant/ProfilePage';

import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard';
import RestaurantsPage from './pages/superadmin/RestaurantsPage';
import PlansPage from './pages/superadmin/PlansPage';
import PlatformSettingsPage from './pages/superadmin/PlatformSettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <Routes>
              {/* Public SaaS Entry & Auth */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Area A: Customer Digital Menu */}
              <Route path="/menu/:restaurantSlug" element={<CustomerLayout />}>
                <Route index element={<PublicMenuPage />} />
                <Route path="order/:orderId" element={<OrderTrackingPage />} />
              </Route>

              {/* Area B: Restaurant Admin Dashboard */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireRestaurant>
                    <RestaurantLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
                <Route path="orders" element={<OrdersPage />} />
                <Route path="menu" element={<MenuManagementPage />} />
                <Route path="categories" element={<CategoriesPage />} />
                <Route path="tables" element={<TablesPage />} />
                <Route path="analytics" element={<AnalyticsPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>

              {/* Area C: Platform Super Admin Dashboard */}
              <Route
                path="/super-admin"
                element={
                  <ProtectedRoute requireSuperAdmin>
                    <SuperAdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<SuperAdminDashboard />} />
                <Route path="restaurants" element={<RestaurantsPage />} />
                <Route path="plans" element={<PlansPage />} />
                <Route path="settings" element={<PlatformSettingsPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
