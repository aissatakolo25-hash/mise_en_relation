import React, { useState, useRef, useEffect } from 'react';
import { Bell, Search, Menu, User, LogOut, Sun, Moon, X, CheckCheck, ShoppingBag, CreditCard, AlertTriangle, UserCheck, Wallet, Info, CheckCircle2 } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useApp } from '../../contexts/AppContext';
import { useAdminNotifications } from '../../hooks/useAdminNotifications';
import type { AdminNotification } from '../../hooks/useAdminNotifications';

function timeAgo(iso: string): string {
    const diff = Date.now() - new Date(iso).getTime();
    const m = Math.floor(diff / 60000);
    if (m < 1)  return "À l'instant";
    if (m < 60) return `Il y a ${m} min`;
    const h = Math.floor(m / 60);
    if (h < 24) return `Il y a ${h}h`;
    return `Il y a ${Math.floor(h / 24)}j`;
}

function getIcon(type: string) {
    switch (type) {
        case 'ORDER_CREATED':
        case 'ORDER_ACCEPTED':
        case 'ORDER_COMPLETED':
            return { Icon: ShoppingBag, color: 'bg-blue-100 text-blue-600' };
        case 'PAYMENT_SUCCESS':
        case 'ESCROW_RELEASED':
            return { Icon: CreditCard, color: 'bg-green-100 text-green-600' };
        case 'PAYMENT_FAILED':
            return { Icon: CreditCard, color: 'bg-red-100 text-red-600' };
        case 'ESCROW_HELD':
            return { Icon: Wallet, color: 'bg-indigo-100 text-indigo-600' };
        case 'DISPUTE_OPENED':
            return { Icon: AlertTriangle, color: 'bg-amber-100 text-amber-600' };
        case 'DISPUTE_RESOLVED':
            return { Icon: CheckCircle2, color: 'bg-green-100 text-green-600' };
        case 'PROVIDER_REGISTERED':
            return { Icon: UserCheck, color: 'bg-orange-100 text-premium-orange' };
        default:
            return { Icon: Info, color: 'bg-gray-100 text-gray-500' };
    }
}

const NotifItem = ({ notif, onRead }: { notif: AdminNotification; onRead: (id: string) => void }) => {
    const { Icon, color } = getIcon(notif.type);
    return (
        <button
            onClick={() => !notif.isRead && onRead(notif.id)}
            className={`w-full flex items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-premium-gray-50 border-b border-premium-gray-100 last:border-0 ${
                !notif.isRead ? 'bg-orange-50/40' : ''
            }`}
        >
            <div className={`shrink-0 w-8 h-8 rounded-xl flex items-center justify-center mt-0.5 ${color}`}>
                <Icon size={14} />
            </div>
            <div className="flex-1 min-w-0">
                <p className={`text-sm leading-snug ${!notif.isRead ? 'font-semibold text-premium-black' : 'font-medium text-premium-gray-600'}`}>
                    {notif.title}
                </p>
                <p className="text-xs text-premium-gray-500 mt-0.5 line-clamp-2">
                    {notif.message}
                </p>
                <p className="text-[10px] text-premium-gray-400 mt-1">
                    {timeAgo(notif.created_at)}
                </p>
            </div>
            {!notif.isRead && (
                <span className="shrink-0 w-2 h-2 bg-premium-orange rounded-full mt-2" />
            )}
        </button>
    );
};

const NotificationPanel = () => {
    const [open, setOpen] = useState(false);
    const panelRef = useRef<HTMLDivElement>(null);
    const { notifications, unreadCount, markAllRead, markOneRead } = useAdminNotifications();

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    const displayCount = unreadCount > 99 ? '99+' : unreadCount;

    return (
        <div ref={panelRef} className="relative">
            <button
                onClick={() => setOpen(v => !v)}
                className="relative p-2 hover:bg-premium-gray-200 rounded-lg text-premium-gray-500 transition-colors"
                aria-label="Notifications"
            >
                <Bell size={20} />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center px-1 border-2 border-white">
                        {displayCount}
                    </span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-premium-gray-200 rounded-2xl shadow-premium-hover z-50 overflow-hidden">
                    {/* En-tête */}
                    <div className="flex items-center justify-between px-4 py-3 border-b border-premium-gray-100">
                        <div className="flex items-center gap-2">
                            <Bell size={15} className="text-premium-orange" />
                            <span className="text-sm font-bold text-premium-black">Notifications</span>
                            {unreadCount > 0 && (
                                <span className="text-[10px] font-bold bg-orange-100 text-premium-orange px-1.5 py-0.5 rounded-full">
                                    {displayCount}
                                </span>
                            )}
                        </div>
                        <div className="flex items-center gap-1">
                            {unreadCount > 0 && (
                                <button
                                    onClick={markAllRead}
                                    title="Tout marquer comme lu"
                                    className="p-1.5 text-premium-gray-400 hover:text-premium-orange hover:bg-premium-gray-100 rounded-lg transition-all"
                                >
                                    <CheckCheck size={14} />
                                </button>
                            )}
                            <button
                                onClick={() => setOpen(false)}
                                className="p-1.5 text-premium-gray-400 hover:text-premium-gray-600 hover:bg-premium-gray-100 rounded-lg transition-all"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    </div>

                    {/* Liste */}
                    <div className="overflow-y-auto max-h-80">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 text-premium-gray-400">
                                <Bell size={24} className="mb-2 opacity-30" />
                                <p className="text-xs font-medium">Aucune notification</p>
                            </div>
                        ) : (
                            notifications.slice(0, 20).map(n => (
                                <NotifItem key={n.id} notif={n} onRead={markOneRead} />
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const Navbar = ({ toggleSidebar }: { toggleSidebar: () => void }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { theme, toggleTheme, language, setLanguage } = useApp();

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = globalSearch.trim();
    if (!q) return;
    const isOnClients = location.pathname.includes('/clients');
    const target = isOnClients ? '/admin/clients' : '/admin/providers';
    navigate(`${target}?q=${encodeURIComponent(q)}`);
    setGlobalSearch('');
  };

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/login');
  };

  return (
    <header className="h-16 bg-premium-gray-50 border-b border-premium-gray-200 flex items-center justify-between px-4 md:px-6 sticky top-0 z-30 shrink-0">
      {/* Left: hamburger + search */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="p-2 hover:bg-premium-gray-200 rounded-lg text-premium-gray-500 transition-colors"
        >
          <Menu size={20} />
        </button>
        <form
          onSubmit={handleGlobalSearch}
          className="hidden md:flex items-center gap-2 bg-premium-gray-100 border border-premium-gray-200 rounded-lg px-3 py-2 w-72 focus-within:bg-white focus-within:ring-2 focus-within:ring-premium-orange/20 focus-within:border-premium-orange transition-all"
        >
          <Search size={15} className="text-premium-gray-400 shrink-0" />
          <input
            type="text"
            placeholder={location.pathname.includes('/clients') ? t('navbar.searchClient') : t('navbar.searchProvider')}
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-sm text-premium-gray-700 w-full placeholder:text-premium-gray-400"
          />
        </form>
      </div>

      {/* Right: lang + theme + notifications + user */}
      <div className="flex items-center gap-1">

        {/* Language switcher */}
        <div className="flex items-center border border-premium-gray-200 rounded-lg overflow-hidden mr-1">
          <button
            onClick={() => setLanguage('fr')}
            className={`px-2.5 py-1.5 text-xs font-bold transition-colors ${
              language === 'fr'
                ? 'bg-premium-orange text-white'
                : 'text-premium-gray-500 hover:bg-premium-gray-100'
            }`}
          >
            FR
          </button>
          <button
            onClick={() => setLanguage('en')}
            className={`px-2.5 py-1.5 text-xs font-bold transition-colors ${
              language === 'en'
                ? 'bg-premium-orange text-white'
                : 'text-premium-gray-500 hover:bg-premium-gray-100'
            }`}
          >
            EN
          </button>
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          title={theme === 'dark' ? t('common.lightMode') : t('common.darkMode')}
          className="p-2 hover:bg-premium-gray-200 rounded-lg text-premium-gray-500 transition-colors"
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Notifications réelles */}
        <NotificationPanel />

        {/* User menu */}
        <div ref={menuRef} className="relative flex items-center gap-2.5 pl-3 ml-1 border-l border-premium-gray-200">
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="flex items-center gap-2.5 hover:opacity-80 transition-opacity"
          >
            <div className="relative shrink-0">
              <div className="w-8 h-8 rounded-full bg-premium-gray-100 border border-premium-gray-200 flex items-center justify-center">
                <User size={16} className="text-premium-gray-400" />
              </div>
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-premium-orange border-2 border-white" />
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-premium-black leading-none">Admin</p>
              <p className="text-xs text-premium-gray-400 mt-0.5">{t('navbar.superAdmin')}</p>
            </div>
          </button>

          {menuOpen && (
            <div className="absolute top-full right-0 mt-2 w-44 bg-white border border-premium-gray-200 rounded-xl shadow-premium-hover py-1 z-50">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
              >
                <LogOut size={15} />
                {t('navbar.logout')}
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
