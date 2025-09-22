import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'

import { MainLayout } from './components/layout/MainLayout'
import { Loader } from './components/ui/Loader'

const HomePage = lazy(() => import('./pages/HomePage'))
const MenuPage = lazy(() => import('./pages/MenuPage'))
const MenuItemPage = lazy(() => import('./pages/MenuItemPage'))
const CartPage = lazy(() => import('./pages/CartPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))
const AccountPage = lazy(() => import('./pages/AccountPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const AboutPage = lazy(() => import('./pages/AboutPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const DeliveryInfoPage = lazy(() => import('./pages/DeliveryInfoPage'))
const HygienePage = lazy(() => import('./pages/HygienePage'))

const App = () => {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="menu/:slug" element={<MenuItemPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="account" element={<AccountPage />} />
          <Route path="admin" element={<AdminPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="delivery" element={<DeliveryInfoPage />} />
          <Route path="hygiene" element={<HygienePage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
