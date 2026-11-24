import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { SettingsProvider } from './context/SettingsContext';

import StoreLayout from './components/layout/StoreLayout';
import OwnerLayout from './components/layout/OwnerLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';

import HomePage from './pages/public/HomePage';
import ProductsPage from './pages/public/ProductsPage';
import ProductDetailPage from './pages/public/ProductDetailPage';
import CategoriesPage from './pages/public/CategoriesPage';
import CartPage from './pages/public/CartPage';
import CheckoutPage from './pages/public/CheckoutPage';
import QuickEnquiryPage from './pages/public/QuickEnquiryPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import { PrivacyPolicyPage, TermsPage, ShippingPolicyPage, RefundPolicyPage } from './pages/public/Policies';

import { CustomerLoginPage, CustomerRegisterPage, OwnerLoginPage, StaffLoginPage } from './pages/auth/AuthPages';
import { CustomerDashboardPage, CustomerOrdersPage } from './pages/customer/CustomerPages';

import OwnerDashboardPage from './pages/owner/OwnerDashboardPage';
import ProductManagementPage from './pages/owner/ProductManagementPage';
import CategoryManagementPage from './pages/owner/CategoryManagementPage';
import EnquiryManagementPage from './pages/owner/EnquiryManagementPage';
import OrderManagementPage from './pages/owner/OrderManagementPage';
import StaffManagementPage from './pages/owner/StaffManagementPage';
import BusinessSettingsPage from './pages/owner/BusinessSettingsPage';
import ActivityLogsPage from './pages/owner/ActivityLogsPage';

import StaffDashboardPage from './pages/admin/StaffDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SettingsProvider>
          <CartProvider>
            <Routes>
              {/* Public Storefront Layout */}
              <Route element={<StoreLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/products" element={<ProductsPage />} />
                <Route path="/product/:slug" element={<ProductDetailPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/checkout" element={<CheckoutPage />} />
                <Route path="/enquiry" element={<QuickEnquiryPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* Policies */}
                <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                <Route path="/terms-and-conditions" element={<TermsPage />} />
                <Route path="/shipping-policy" element={<ShippingPolicyPage />} />
                <Route path="/refund-policy" element={<RefundPolicyPage />} />

                {/* Authentication */}
                <Route path="/login" element={<CustomerLoginPage />} />
                <Route path="/register" element={<CustomerRegisterPage />} />
                <Route path="/owner/login" element={<OwnerLoginPage />} />
                <Route path="/admin/login" element={<StaffLoginPage />} />

                {/* Customer Account Portal */}
                <Route element={<ProtectedRoute allowedRoles={['customer', 'owner', 'admin']} />}>
                  <Route path="/customer/dashboard" element={<CustomerDashboardPage />} />
                  <Route path="/customer/orders" element={<CustomerOrdersPage />} />
                </Route>

                {/* Staff Dashboard */}
                <Route element={<ProtectedRoute allowedRoles={['admin', 'owner']} redirectPath="/admin/login" />}>
                  <Route path="/admin/dashboard" element={<StaffDashboardPage />} />
                </Route>
              </Route>

              {/* Owner Super-Admin Portal */}
              <Route element={<ProtectedRoute allowedRoles={['owner']} redirectPath="/owner/login" />}>
                <Route element={<OwnerLayout />}>
                  <Route path="/owner/dashboard" element={<OwnerDashboardPage />} />
                  <Route path="/owner/products" element={<ProductManagementPage />} />
                  <Route path="/owner/categories" element={<CategoryManagementPage />} />
                  <Route path="/owner/enquiries" element={<EnquiryManagementPage />} />
                  <Route path="/owner/orders" element={<OrderManagementPage />} />
                  <Route path="/owner/staff" element={<StaffManagementPage />} />
                  <Route path="/owner/settings" element={<BusinessSettingsPage />} />
                  <Route path="/owner/logs" element={<ActivityLogsPage />} />
                </Route>
              </Route>

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </CartProvider>
        </SettingsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}