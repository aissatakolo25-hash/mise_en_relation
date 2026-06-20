import { useEffect, useState } from 'react';
import {
  LayoutDashboard, Calendar, MessageSquare, DollarSign,
  Briefcase, Settings, LogOut, Bell, TrendingUp, Users,
  Star, Plus, ArrowRight, CheckCircle2, Circle, Shield, ArrowLeft, FileText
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

const ProviderDashboard = () => {
  const { user } = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();

  const [orders, setOrders]       = useState<any[]>([]);
  const [profile, setProfile]     = useState<any>(null);
  const [devisCount, setDevisCount] = useState(0);

  useEffect(() => {
    api.get('/orders').then(res => setOrders(res.data)).catch(() => {});
    api.get('/providers/me').then(res => setProfile(res.data)).catch(() => {});
    api.get('/requests/my-requests').then(res => {
      const pending = (res.data as any[]).filter(r => r.status === 'PENDING').length;
      setDevisCount(pending);
    }).catch(() => {});
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  // Stats
  const activeOrders = orders.filter(o => ['PAID', 'IN_PROGRESS'].includes(o.status)).length;
  const pendingPaymt = orders.filter(o => o.status === 'PENDING_PAYMENT').length;
  const totalEarned  = orders.filter(o => o.status === 'COMPLETED')
                             .reduce((s, o) => s + Number(o.amount || 0), 0);

  const stats = [
    { label: 'Commandes actives', value: String(activeOrders),           icon: Calendar,   color: 'text-blue-600',   bg: 'bg-blue-50' },
    { label: 'Gains confirmés',   value: `${totalEarned.toLocaleString()} FCFA`, icon: DollarSign, color: 'text-green-600',  bg: 'bg-green-50' },
    { label: 'En attente paiement', value: String(pendingPaymt),         icon: Shield,     color: 'text-amber-600',  bg: 'bg-amber-50' },
    { label: 'Clients servis',    value: String(orders.filter(o => o.status === 'COMPLETED').length), icon: Users, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  // Profile completion
  const profileChecks = [
    { label: 'Prénom & Nom',       done: !!(profile?.firstName && profile?.lastName) },
    { label: 'Photo de profil',    done: !!profile?.avatar },
    { label: 'Domaine d\'activité', done: !!profile?.domain },
    { label: 'Biographie',         done: !!profile?.description },
    { label: 'Tarif horaire',      done: !!(profile?.hourlyRate && Number(profile.hourlyRate) > 0) },
    { label: 'Ville',              done: !!profile?.city },
    { label: 'Numéro Mobile Money', done: !!profile?.mobileMoneyNumber },
  ];
  const completionPct = profile
    ? Math.round((profileChecks.filter(c => c.done).length / profileChecks.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 flex pt-16">
      {/* Mobile bottom nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-800">
        <div className="flex items-center justify-around py-2">
          {[
            { label: 'Dashboard', icon: LayoutDashboard, active: true, href: '/provider/dashboard' },
            { label: 'Commandes', icon: Calendar,        href: '/provider/orders' },
            { label: 'Devis',     icon: FileText,        href: '/provider/devis', badge: devisCount },
            { label: 'Revenus',   icon: DollarSign,      href: '/provider/earnings' },
            { label: 'Messages',  icon: MessageSquare },
          ].map((item) => (
            item.href ? (
              <Link key={item.label} to={(item as any).href} className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors relative ${item.active ? 'text-primary-400' : 'text-slate-500'}`}>
                <item.icon size={20} />
                {(item as any).badge > 0 && (
                  <span className="absolute top-0.5 right-1 bg-amber-500 text-white text-[8px] font-black w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {(item as any).badge}
                  </span>
                )}
                <span className="text-[9px] font-bold">{item.label}</span>
              </Link>
            ) : (
              <button key={item.label} className={`flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl transition-colors ${item.active ? 'text-primary-400' : 'text-slate-500'}`}>
                <item.icon size={20} />
                <span className="text-[9px] font-bold">{item.label}</span>
              </button>
            )
          ))}
        </div>
      </nav>

      {/* Sidebar desktop */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 hidden lg:flex flex-col sticky top-16 h-[calc(100vh-4rem)] text-slate-400">
        <div className="p-6 border-b border-slate-800">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-lg font-bold text-white">ProviderHub</span>
          </div>
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-primary-400 transition-colors font-bold group">
            <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
            Retour à l'accueil
          </Link>
        </div>

        <nav className="flex-grow px-4 space-y-1 mt-4">
          {[
            { label: 'Dashboard',      icon: LayoutDashboard, active: true },
            { label: 'Mes Commandes',  icon: Calendar,     href: '/provider/orders' },
            { label: 'Mes Devis',      icon: FileText,     href: '/provider/devis', badge: devisCount },
            { label: 'Mes Gains',      icon: DollarSign,   href: '/provider/earnings' },
            { label: 'Messages',       icon: MessageSquare },
            { label: 'Mon Portfolio',  icon: Briefcase },
            { label: 'Paramètres',     icon: Settings },
          ].map((item) => (
            item.href ? (
              <Link key={item.label} to={item.href}
                className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-slate-800 hover:text-white transition-all">
                <item.icon size={20} />
                <span className="flex-grow">{item.label}</span>
                {(item as any).badge > 0 && (
                  <span className="bg-amber-500 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                    {(item as any).badge}
                  </span>
                )}
              </Link>
            ) : (
              <a key={item.label} href="#"
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${item.active ? 'bg-primary-600 text-white font-bold' : 'hover:bg-slate-800 hover:text-white'}`}>
                <item.icon size={20} />
                <span>{item.label}</span>
              </a>
            )
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-800 rounded-2xl p-3 mb-3">
            <p className="text-xs font-bold text-slate-500 uppercase mb-1">Profil</p>
            <div className="flex items-center gap-2">
              <div className="flex-grow bg-slate-700 rounded-full h-1.5">
                <div className="bg-primary-500 h-1.5 rounded-full transition-all" style={{ width: `${completionPct}%` }} />
              </div>
              <span className="text-xs font-bold text-white">{completionPct}%</span>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center space-x-3 px-4 py-3 w-full hover:text-red-500 transition-colors rounded-xl hover:bg-slate-800">
            <LogOut size={20} />
            <span className="font-medium">Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-grow p-4 md:p-8 pb-24 lg:pb-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Tableau de bord Prestataire</h1>
            <p className="text-slate-500">{user?.firstName} {user?.lastName} · {profile?.domain || 'Profil à compléter'}</p>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/provider/orders" className="btn-primary py-2 px-5 flex items-center gap-2 text-sm">
              <Plus size={18} />
              Mes commandes
            </Link>
            <button className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 relative">
              <Bell size={20} />
              {activeOrders > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />}
            </button>
          </div>
        </header>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat) => (
            <motion.div key={stat.label} whileHover={{ y: -4 }}
              className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-4 mb-3">
                <div className={`w-12 h-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  <stat.icon size={24} />
                </div>
                <div>
                  <p className="text-slate-500 text-xs font-medium">{stat.label}</p>
                  <p className="text-lg font-bold text-slate-900">{stat.value}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-green-600 font-bold">
                <TrendingUp size={12} />
                <span>Mis à jour en temps réel</span>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Orders table */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                <h3 className="font-bold text-slate-900">Commandes reçues</h3>
                <Link to="/provider/orders" className="flex items-center gap-1 text-primary-600 text-sm font-bold hover:underline">
                  Voir tout <ArrowRight size={14} />
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Client</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-slate-500 uppercase">Service</th>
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
                              <p className="font-medium text-slate-900 text-sm">
                                {order.Client ? `${order.Client.firstName} ${order.Client.lastName}` : '—'}
                              </p>
                              <p className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleDateString('fr-FR')}</p>
                            </td>
                            <td className="px-6 py-4 text-sm text-slate-600">{order.title}</td>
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
                          <Calendar size={32} className="mx-auto mb-3 text-slate-200" />
                          <p className="text-slate-400 font-medium">Aucune commande reçue</p>
                          <p className="text-slate-400 text-sm mt-1">Complétez votre profil pour apparaître dans les résultats</p>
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
            {/* Profile completion */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900">Profil complété</h3>
                <span className={`text-sm font-black ${completionPct === 100 ? 'text-green-600' : 'text-amber-600'}`}>
                  {completionPct}%
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-100 rounded-full h-2 mb-5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completionPct}%` }}
                  transition={{ duration: 0.8, ease: 'easeOut' }}
                  className={`h-2 rounded-full ${completionPct === 100 ? 'bg-green-500' : 'bg-amber-500'}`}
                />
              </div>

              <div className="space-y-2.5">
                {profileChecks.map(({ label, done }) => (
                  <div key={label} className="flex items-center gap-2.5">
                    {done ? (
                      <CheckCircle2 size={16} className="text-green-500 shrink-0" />
                    ) : (
                      <Circle size={16} className="text-slate-300 shrink-0" />
                    )}
                    <span className={`text-sm ${done ? 'text-slate-700 font-medium' : 'text-slate-400'}`}>{label}</span>
                  </div>
                ))}
              </div>

              {completionPct < 100 && (
                <Link to="/become-provider" className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-black transition-colors">
                  Compléter le profil <ArrowRight size={14} />
                </Link>
              )}
            </div>

            {/* Rating */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-900">Note moyenne</h3>
                <span className="text-xs font-bold text-primary-600">
                  {profile?.averageRating ? Number(profile.averageRating).toFixed(1) : '—'}/5
                </span>
              </div>
              <div className="flex gap-1 mb-3">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star key={s} size={16} className={`${profile?.averageRating && s <= Math.round(Number(profile.averageRating)) ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-200'}`} />
                ))}
              </div>
              <p className="text-sm text-slate-500">
                {profile?.satisfiedClientsCount
                  ? `${profile.satisfiedClientsCount} client(s) servis`
                  : 'Aucun avis pour l\'instant'}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ProviderDashboard;
