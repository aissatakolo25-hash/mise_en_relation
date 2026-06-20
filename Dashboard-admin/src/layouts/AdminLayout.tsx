// Layout partagé par toutes les pages admin — assemble Sidebar + Navbar + contenu
import React, { useState } from 'react';
import { Outlet, Navigate } from 'react-router-dom'; // Outlet = emplacement des pages enfant
import Sidebar from '../components/layout/Sidebar';
import Navbar from '../components/layout/Navbar';

const AdminLayout = () => {
  // Initialise la sidebar ouverte sur grand écran, fermée sur mobile
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => window.innerWidth >= 1024);

  // Vérification synchrone du token — redirige si absent
  // (La vérification asynchrone est faite dans ProtectedRoute de App.tsx)
  const token = localStorage.getItem('adminToken');
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Bascule l'état ouvert/fermé de la sidebar
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    // Layout flex horizontal : sidebar à gauche, contenu à droite
    <div className="flex h-screen bg-premium-gray-50 overflow-hidden">
      {/* Sidebar — peut être réduite ou masquée selon isSidebarOpen */}
      <Sidebar isOpen={isSidebarOpen} toggle={toggleSidebar} />

      {/* Colonne principale — navbar en haut + contenu scrollable */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Navbar fixe en haut — bouton hamburger pour basculer la sidebar */}
        <Navbar toggleSidebar={toggleSidebar} />

        {/* Zone de contenu scrollable — Outlet rend la page enfant active */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-10">
          <div className="max-w-7xl mx-auto w-full">
            <Outlet /> {/* Remplacé par Dashboard, Providers, Clients, etc. selon la route active */}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
