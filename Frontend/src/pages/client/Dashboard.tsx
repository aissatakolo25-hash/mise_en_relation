import { useEffect, useState } from 'react';
import {
  LayoutDashboard, ShoppingBag, MessageSquare, Heart,
  Settings, LogOut, Bell, ArrowRight, Shield, Clock, ArrowLeft, FileText
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import type { RootState, AppDispatch } from '../../store';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  PENDING_PAYMENT: { label: 'Paiement attendu', cls: 'bg-amber-100 text-amber-700' },
  PAID:            { label: 'Payé — En séquestre', cls: 'bg-blue-100 text-blue-700' },
  IN_PROGRESS:     { label: 'En cours',  cls: 'bg-purple-100 text-purple-700' },
  COMPLETED:       { label: 'Terminé',   cls: 'bg-green-100 text-green-700' },
  CANCELLED:       { label: 'Annulé',    cls: 'bg-red-100 text-red-700' },
  DISPUTED:        { label: 'Litige',    cls: 'bg-orange-100 text-orange-700' },
  REFUNDED:        { label: 'Remboursé', cls: 'bg-slate-100 text-slate-600' },
};

const ClientDashboard = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [orders, setOrders]         = useState<any[]>([]);
  const [devisCount, setDevisCount] = useState(0);

  useEffect(() => {
    api.get('/orders').then(res => setOrders(res.data)).catch(() => {});
    api.get('/requests/my-sent-requests').then(res => {
      const accepted = (res.data as any[]).filter(r => r.status === 'ACCEPTED').length;
      setDevisCount(accepted);
    }).catch(() => {});
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const activeCount    = orders.filter(o => ['PAID', 'IN_PROGRESS'].includes(o.status)).length;
  const completedCount = orders.filter(o => o.status === 'COMPLETED').length;
  const totalSpent     = orders.filter(o => o.status !== 'CANCELLED' && o.status !== 'REFUNDED')
                               .reduce((s, o) => s + Number(o.amount || 0), 0);

  const stats = [
    { label: 'Commandes actives',     value: String(activeCount),                  icon: ShoppingBag, color: 'text-blue-600',   bg: 'bg-blue-50' },
    { label: 'Prestations terminées', value: String(completedCount),               icon: Shield,      color: 'text-green-600',  bg: 'bg-green-50' },
    { label: 'Total dépensé',         value: `${totalSpent.toLocaleString()} FCFA`, icon: Clock,       color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Devis acceptés',        value: String(devisCount),                   icon: FileText,    color: 'text-primary-600', bg: 'bg-primary-50' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex pt-16">
      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200">
        <div className="flex items-center justify-around py-2">
          {[
            { label: 'Dashboard',  icon: LayoutDashboard, active: true, href: '/client/dashboard' },
            { label: 'Commandes',  icon: ShoppingBag, href: '/client/orders' },
            { label: 'Devis',      icon: FileText,    href: '/client/devis', badge: devisCount },
            { label: 'Litiges',    icon: MessageSquare, href: '/client/disputes' },
            { label: 'Favoris',    icon: Heart },
          ].map((item) => (
            (item as any).href ? (
              <Link key={item.label} to={(item as any).href} className={`relative flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${item.active ? 'text-primary-600' : 'text-slate-400'}`}>
                <item.icon size={20} />
                {(item as any).badge > 0 && (
                  <span className="absolute top-0.5 right-1 bg-green-500 text-white text-[8px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {(item as any).badge}
                  </span>
                )}
                <span className="text-[9px] font-bold">{item.label}</span>
              </Link>
            ) : (
              <button key={item.label} className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors text-slate-400">
                <item.icon size={20} />
                <span className="text-[9px] font-bold">{item.label}</span>
              </button>
            )
          ))}
        </div>
      </nav>

      {/* Sidebar desktop */}
      <aside className="w-64 bg-white border-r border-slate-200 hidden lg:flex flex-col sticky top-16 h-[calc(100vh-4rem)]">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-lg font-bold text-slate-900">ServiceHub</span>
          </div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-primary-600 transition-colors font-bold group">
            <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
            Retour à l'accueil
          </Link>
        </div>

        <nav className="flex-grow px-4 space-y-1 mt-4">
          {[
            { label: 'Dashboard',        icon: LayoutDashboard, active: true },
            { label: 'Mes Commandes',    icon: ShoppingBag,   href: '/client/orders' },
            { label: 'Mes Devis',        icon: FileText,      href: '/client/devis',    badge: devisCount },
            { label: 'Mes Litiges',      icon: MessageSquare, href: '/client/disputes' },
            { label: 'Favoris',          icon: Heart },
            { label: 'Paramètres',       icon: Settings },
          ].map((item) => (
            item.href ? (
              <Link key={item.label} to={item.href}
                className="flex items-center space-x-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all">
                <item.icon size={20} />
                <span className="flex-grow">{item.label}</span>
                {(item as any).badge > 0 && (
                  <span className="bg-green-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {(item as any).badge}
                  </span>
                )}
              </Link>
            ) : (
              <a key={item.label} href="#"
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${item.active ? 'bg-primary-50 text-primary-600 font-bold' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}>
                <item.icon size={20} />
                <span>{item.label}</span>
              </a>
            )
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <button onClick={handleLogout} className="flex items-center space-x-3 px-4 py-3 w-full text-slate-500 hover:text-red-600 transition-colors rounded-xl hover:bg-red-50">
            <LogOut size={20} />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-grow p-4 md:p-8 pb-24 lg:pb-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
            <p className="text-slate-500">Bienvenue, {user?.firstName} {user?.lastName} 👋</p>
          </div>
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 relative">
              <Bell size={20} />
              {orders.filter(o => o.status === 'PENDING_PAYMENT').length > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
              )}
            </button>
            <div className="w-10 h-10 rounded-full bg-primary-100 border border-primary-200 flex items-center justify-center text-primary-700 font-bold overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`
              )}
            </div>
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mb-8">
          {stats.map((stat) => (
            <motion.div key={stat.label} whileHover={{ y: -4 }}
              className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  <stat.icon size={20} />
                </div>
                <span className="text-xl font-bold text-slate-900">{stat.value}</span>
              </div>
              <p className="text-slate-500 font-medium text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Orders table */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-900">Mes commandes récentes</h3>
                <Link to="/client/orders" className="flex items-center gap-1 text-primary-600 text-sm font-bold hover:underline">
                  Voir tout <ArrowRight size={14} />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Service</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Prestataire</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Montant</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {orders.length > 0 ? (
                      orders.slice(0, 6).map((order) => {
                        const s = STATUS_LABEL[order.status] || { label: order.status, cls: 'bg-slate-100 text-slate-600' };
                        return (
                          <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-6 py-4">
                              <p className="font-medium text-slate-900 text-sm">{order.title}</p>
                              <p className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">
                              {order.Provider ? `${order.Provider.firstName} ${order.Provider.lastName}` : '—'}
                            </td>
                            <td className="px-6 py-4 text-sm font-bold text-slate-900">
                              {Number(order.amount).toLocaleString()} {order.currency || 'FCFA'}
                            </td>
                            <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${s.cls}`}>{s.label}</span>
                            </td>
                          </tr>
                        );
                      })
                    ) : (
                      <tr>
                        <td colSpan={4} className="px-6 py-12 text-center">
                          <ShoppingBag size={32} className="mx-auto mb-3 text-slate-200" />
                          <p className="text-slate-400 font-medium">Aucune commande pour l'instant</p>
                          <Link to="/search" className="text-primary-600 text-sm font-bold hover:underline mt-1 inline-block">
                            Trouver un prestataire →
                          </Link>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Side panel */}
          <div className="space-y-6">
            {/* Devis acceptés CTA */}
            {devisCount > 0 && (
              <div className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-2xl shadow-lg text-white">
                <div className="flex items-center gap-2 mb-2">
                  <FileText size={18} className="text-green-100" />
                  <h3 className="font-bold text-lg">{devisCount} devis accepté{devisCount > 1 ? 's' : ''}</h3>
                </div>
                <p className="text-green-100 text-sm mb-4">
                  {devisCount > 1 ? 'Des prestataires ont accepté vos demandes.' : 'Un prestataire a accepté votre demande.'} Vous pouvez maintenant réserver.
                </p>
                <Link to="/client/devis" className="flex items-center justify-center gap-2 bg-white text-green-700 px-4 py-2.5 rounded-xl text-sm font-bold w-full hover:bg-green-50 transition-colors">
                  Voir mes devis <ArrowRight size={14} />
                </Link>
              </div>
            )}

            {/* Status guide */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Shield size={16} className="text-blue-500" />
                Paiement sécurisé
              </h3>
              <div className="space-y-3">
                {[
                  { label: 'Paiement bloqué en séquestre', step: '1' },
                  { label: 'Prestataire livre le travail',  step: '2' },
                  { label: 'Tu confirmes — fonds libérés',  step: '3' },
                ].map(({ label, step }) => (
                  <div key={step} className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-black flex items-center justify-center shrink-0">{step}</div>
                    <p className="text-sm text-slate-600">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick actions */}
            <div className="bg-gradient-to-br from-primary-600 to-primary-700 p-6 rounded-2xl shadow-lg text-white">
              <h3 className="font-bold text-lg mb-2">Besoin d'un service ?</h3>
              <p className="text-primary-200 text-sm mb-4">
                Trouvez un prestataire de confiance près de chez vous.
              </p>
              <Link to="/search" className="flex items-center justify-center gap-2 bg-white text-primary-600 px-4 py-2.5 rounded-xl text-sm font-bold w-full hover:bg-primary-50 transition-colors">
                Rechercher <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ClientDashboard;
