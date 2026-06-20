// Composant racine du Dashboard Admin — routeur, protection et structure des pages
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast'; // Système de notifications toast global
import Login from './pages/Login';
import AdminLayout from './layouts/AdminLayout'; // Layout commun (sidebar + navbar) pour les pages admin
import Dashboard from './pages/Dashboard';
import Providers from './pages/Providers';
import Clients from './pages/Clients';
import Requests from './pages/Requests';
import Reviews from './pages/Reviews';
import Subscriptions from './pages/Subscriptions';
import Settings from './pages/Settings';
import Orders from './pages/Orders';
import Disputes from './pages/Disputes';
import Payments from './pages/Payments';
import api from './api/axios';

// Composant qui protège les routes admin — vérifie le token auprès du backend
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const [status, setStatus] = useState<'loading' | 'ok' | 'denied' | 'network_error'>('loading');

  useEffect(() => {
    let mounted = true;

    const token = localStorage.getItem('adminToken');
    if (!token) { setStatus('denied'); return; }

    api.get('/admin/me')
      .then(() => { if (mounted) setStatus('ok'); })
      .catch((err) => {
        if (!mounted) return;
        if (err.response?.status === 401 || err.response?.status === 403) {
          localStorage.removeItem('adminToken');
          setStatus('denied');
        } else if (!err.response) {
          // Erreur réseau : le backend est injoignable, on garde le token
          setStatus('network_error');
        } else {
          setStatus('denied');
        }
      });

    return () => { mounted = false; };
  }, []);

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-premium-gray-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-premium-orange border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (status === 'network_error') {
    return (
      <div className="min-h-screen bg-premium-gray-50 flex flex-col items-center justify-center gap-4">
        <p className="text-premium-gray-700 font-semibold text-lg">Serveur inaccessible</p>
        <p className="text-premium-gray-500 text-sm">Vérifiez que le backend est démarré (port 3000)</p>
        <button
          onClick={() => window.location.reload()}
          className="bg-premium-orange text-white px-6 py-3 rounded-xl font-bold hover:opacity-90 transition"
        >
          Réessayer
        </button>
      </div>
    );
  }

  if (status === 'denied') return <Navigate to="/login" replace />;

  return <>{children}</>;
};

function App() {
  return (
    <Router>
      {/* Toaster global — affiche les notifications en haut à droite */}
      <Toaster position="top-right" />
      <Routes>
        {/* Route publique : page de connexion admin */}
        <Route path="/login" element={<Login />} />

        {/* Routes protégées — toutes sous /admin, enveloppées dans AdminLayout */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout /> {/* AdminLayout contient Sidebar + Navbar + <Outlet /> */}
            </ProtectedRoute>
          }
        >
          {/* Route index de /admin → Dashboard */}
          <Route index element={<Dashboard />} />
          {/* Sous-routes du panel admin */}
          <Route path="providers" element={<Providers />} />
          <Route path="clients" element={<Clients />} />
          <Route path="requests" element={<Requests />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="subscriptions" element={<Subscriptions />} />
          <Route path="settings" element={<Settings />} />
          <Route path="orders" element={<Orders />} />
          <Route path="disputes" element={<Disputes />} />
          <Route path="payments" element={<Payments />} />
        </Route>

        {/* Redirection racine vers /admin */}
        <Route path="/" element={<Navigate to="/admin" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
