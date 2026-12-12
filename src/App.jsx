import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { StoreProvider } from './context/StoreContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import CartDrawer from './components/cart/CartDrawer';
import SearchModal from './components/common/SearchModal';
import WishlistDrawer from './components/common/WishlistDrawer';
import {
  AboutModal,
  GlobalToast,
  StorePerksModal,
} from './components/common/InfoModals';
import HomePage from './pages/HomePage';
import ProductDetailPage from './pages/ProductDetailPage';
import AdminPage from './pages/AdminPage';

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <div className="min-h-screen flex flex-col bg-studio text-ink">
          <Header />

          <div className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>

          <Footer />

          {/* Global Interactive Overlays */}
          <CartDrawer />
          <SearchModal />
          <WishlistDrawer />
          <StorePerksModal />
          <AboutModal />
          <GlobalToast />
        </div>
      </StoreProvider>
    </BrowserRouter>
  );
}
