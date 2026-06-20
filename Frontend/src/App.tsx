import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMe, logout, setTokens } from './store/slices/authSlice';
import type { AppDispatch, RootState } from './store';
import i18n from './i18n';
import { useNotifications } from './hooks/useNotifications';

import Home from './pages/Home';
import BecomeProvider from './pages/BecomeProvider';
import Pro from './pages/Pro';
import Search from './pages/Search';
import Login from './pages/Login';
import Register from './pages/Register';
import ClientDashboard from './pages/client/Dashboard';
import ProviderDashboard from './pages/provider/Dashboard';
import ProviderProfile from './pages/ProviderProfile';
import ClientOrders from './pages/client/Orders';
import ClientDisputes from './pages/client/Disputes';
import ClientDevis from './pages/client/Devis';
import ProviderOrders from './pages/provider/Orders';
import ProviderEarnings from './pages/provider/Earnings';
import ProviderDevis from './pages/provider/Devis';
import PaymentSuccess from './pages/PaymentSuccess';
import PaymentFailed from './pages/PaymentFailed';
import PaymentSimulate from './pages/PaymentSimulate';
import SubscriptionSuccess from './pages/SubscriptionSuccess';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';

function ProtectedRoute({ children, allowedRole }: { children: React.ReactNode; allowedRole?: 'client' | 'provider' | 'admin' }) {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRole && user?.role !== allowedRole) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { initializing } = useSelector((state: RootState) => state.auth);
  const { theme, language } = useSelector((state: RootState) => state.ui);

  // Connexion Socket.IO + chargement des notifications
  useNotifications();

  // Applique la classe dark sur <html> selon le thème Redux
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Synchronise i18next avec la langue stockée dans Redux
  useEffect(() => {
    i18n.changeLanguage(language);
  }, [language]);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      dispatch(getMe());
    }
  }, [dispatch]);

  useEffect(() => {
    const handleLogout = () => dispatch(logout());
    const handleTokens = (e: Event) => {
      const { token, refreshToken } = (e as CustomEvent).detail;
      dispatch(setTokens({ token, refreshToken }));
    };
    window.addEventListener('auth:logout', handleLogout);
    window.addEventListener('auth:tokens', handleTokens);
    return () => {
      window.removeEventListener('auth:logout', handleLogout);
      window.removeEventListener('auth:tokens', handleTokens);
    };
  }, [dispatch]);

  if (initializing) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fcfcfd] dark:bg-slate-950">
        <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen flex flex-col bg-[#fcfcfd] dark:bg-[#0b1120] transition-colors duration-300">
        <Navbar />
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/become-provider" element={<BecomeProvider />} />
            <Route path="/pro" element={<Pro />} />
            <Route path="/search" element={<Search />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/provider/:id" element={<ProviderProfile />} />
            <Route path="/client/dashboard/*" element={<ProtectedRoute allowedRole="client"><ClientDashboard /></ProtectedRoute>} />
            <Route path="/provider/dashboard/*" element={<ProtectedRoute allowedRole="provider"><ProviderDashboard /></ProtectedRoute>} />
            <Route path="/client/orders"    element={<ProtectedRoute allowedRole="client"><ClientOrders /></ProtectedRoute>} />
            <Route path="/client/disputes"  element={<ProtectedRoute allowedRole="client"><ClientDisputes /></ProtectedRoute>} />
            <Route path="/client/devis"     element={<ProtectedRoute allowedRole="client"><ClientDevis /></ProtectedRoute>} />
            <Route path="/provider/orders"  element={<ProtectedRoute allowedRole="provider"><ProviderOrders /></ProtectedRoute>} />
            <Route path="/provider/earnings" element={<ProtectedRoute allowedRole="provider"><ProviderEarnings /></ProtectedRoute>} />
            <Route path="/provider/devis"    element={<ProtectedRoute allowedRole="provider"><ProviderDevis /></ProtectedRoute>} />
            <Route path="/payment/success"   element={<ProtectedRoute><PaymentSuccess /></ProtectedRoute>} />
            <Route path="/payment/cancel"    element={<PaymentFailed />} />
            <Route path="/payment/simulate"      element={<PaymentSimulate />} />
            <Route path="/subscription/success"  element={<SubscriptionSuccess />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </Router>
  );
}

export default App;
