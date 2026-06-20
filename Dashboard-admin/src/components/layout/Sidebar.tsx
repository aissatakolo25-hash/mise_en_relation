import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserSquare2,
  ClipboardList,
  Star,
  CreditCard,
  Settings,
  LogOut,
  X,
  ShoppingBag,
  AlertTriangle,
  Wallet
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { useTranslation } from 'react-i18next';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

const Sidebar = ({ isOpen, toggle }: { isOpen: boolean, toggle: () => void }) => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 1024);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const sidebarLinks = [
    { key: 'dashboard',     icon: LayoutDashboard, path: '/admin' },
    { key: 'providers',     icon: UserSquare2,      path: '/admin/providers' },
    { key: 'clients',       icon: Users,            path: '/admin/clients' },
    { key: 'requests',      icon: ClipboardList,    path: '/admin/requests' },
    { key: 'orders',        icon: ShoppingBag,      path: '/admin/orders' },
    { key: 'disputes',      icon: AlertTriangle,    path: '/admin/disputes' },
    { key: 'payments',      icon: Wallet,           path: '/admin/payments' },
    { key: 'reviews',       icon: Star,             path: '/admin/reviews' },
    { key: 'subscriptions', icon: CreditCard,       path: '/admin/subscriptions' },
    { key: 'settings',      icon: Settings,         path: '/admin/settings' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  return (
    <>
      {/* Backdrop mobile */}
      <AnimatePresence>
        {isOpen && isMobile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggle}
            className="fixed inset-0 bg-black/50 z-40"
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={false}
        animate={
          isMobile
            ? { x: isOpen ? 0 : -280 }
            : { width: isOpen ? 260 : 72 }
        }
        transition={{ duration: 0.25, ease: 'easeInOut' }}
        className={cn(
          'flex-shrink-0 overflow-hidden',
          isMobile
            ? 'fixed top-0 left-0 z-50 h-full w-[260px] bg-[#1C1D1E]'
            : 'relative h-full bg-[#1C1D1E]'
        )}
      >
        <div className="flex flex-col h-full w-[260px]">

          {/* Logo */}
          <div className="flex items-center justify-between px-5 h-16 border-b border-white/[0.06] shrink-0">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-premium-orange flex items-center justify-center shrink-0">
                <span className="font-bold text-sm text-white tracking-tight">S</span>
              </div>
              {isOpen && (
                <span className="font-bold text-[15px] text-white whitespace-nowrap tracking-tight">
                  service<span className="text-premium-orange">hub</span>
                </span>
              )}
            </div>
            {isMobile && (
              <button
                onClick={toggle}
                className="text-white/40 hover:text-white transition-colors ml-2 shrink-0"
              >
                <X size={20} />
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto scrollbar-none">
            {sidebarLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === '/admin'}
                onClick={isMobile && isOpen ? toggle : undefined}
                className={({ isActive }) => cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group',
                  isActive
                    ? 'bg-premium-orange/10 text-premium-orange'
                    : 'text-white/50 hover:bg-white/5 hover:text-white/80'
                )}
              >
                {({ isActive }) => (
                  <>
                    <link.icon
                      size={19}
                      className={cn(
                        'shrink-0 transition-colors',
                        isActive ? 'text-premium-orange' : 'text-white/40 group-hover:text-white/70'
                      )}
                    />
                    {isOpen && (
                      <span className="font-medium text-sm whitespace-nowrap flex-1">
                        {t(`nav.${link.key}`)}
                      </span>
                    )}
                    {isActive && isOpen && (
                      <span className="w-1.5 h-1.5 rounded-full bg-premium-orange ml-auto shrink-0" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Logout */}
          <div className="px-3 pb-4 pt-2 border-t border-white/[0.06] shrink-0">
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 w-full text-white/40 hover:bg-white/5 hover:text-red-400 rounded-lg transition-all duration-150"
            >
              <LogOut size={19} className="shrink-0" />
              {isOpen && <span className="font-medium text-sm whitespace-nowrap">{t('nav.logout')}</span>}
            </button>
          </div>

        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;
