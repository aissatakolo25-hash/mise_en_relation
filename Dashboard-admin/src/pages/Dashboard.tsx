import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserSquare2,
  Clock,
  TrendingUp,
  ArrowUpRight,
  ArrowDownRight,
  Loader2,
  CreditCard,
  Crown,
  Activity,
  LogOut,
  UserCheck,
  BadgeCheck,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { adminService } from '../services/admin.service';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';

const FIVERR_COLORS = ['#1DBF73', '#222325', '#95979D', '#E4E5E7'];

const StatCard = ({ title, value, icon: Icon, trend, trendValue, color, onClick, sectionLabel, badge }: any) => (
  <motion.div
    whileHover={{ y: -2 }}
    className={`premium-card p-5 ${onClick ? 'cursor-pointer' : ''}`}
    onClick={onClick}
  >
    <div className="flex items-center justify-between mb-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} bg-opacity-10`}>
        <Icon size={20} className={color.replace('bg-', 'text-')} />
      </div>
      <div className="flex items-center gap-2">
        {badge !== undefined && badge > 0 && (
          <span className="inline-flex items-center justify-center min-w-[22px] h-5 bg-red-500 text-white text-[10px] font-black rounded-full px-1.5">
            {badge}
          </span>
        )}
        {trend && (
          <span className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full ${
            trend === 'up' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'
          }`}>
            {trend === 'up' ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {trendValue}%
          </span>
        )}
      </div>
    </div>
    <p className="text-2xl font-bold text-premium-black tracking-tight">{value}</p>
    <p className="text-sm text-premium-gray-500 mt-1">{title}</p>
    {onClick && (
      <p className="text-xs text-premium-gray-400 mt-2 flex items-center gap-1">
        <ArrowUpRight size={11} />
        {sectionLabel}
      </p>
    )}
  </motion.div>
);

const Dashboard = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<any[]>([]);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const fetchAll = useCallback(async () => {
    try {
      const [data, providerData] = await Promise.all([
        adminService.getStats(),
        adminService.getProviders(),
      ]);
      setStats(data);
      setProviders(providerData);
    } catch {
      // handled via null check below
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleAccept = async (id: string, name: string) => {
    setActionLoading(id);
    try {
      await adminService.verifyProvider(id);
      setProviders(prev => prev.map(p => p.id === id ? { ...p, isVerified: true } : p));
      toast.success(`${name} accepté avec succès`);
    } catch {
      toast.error('Erreur lors de l\'acceptation');
    } finally {
      setActionLoading(null);
    }
  };

  const handleRefuse = async (id: string, name: string) => {
    if (!confirm(`Refuser et supprimer le prestataire ${name} ?`)) return;
    setActionLoading(id + '_del');
    try {
      await adminService.deleteProviderById(id);
      setProviders(prev => prev.filter(p => p.id !== id));
      toast.success(`${name} refusé et supprimé`);
    } catch {
      toast.error('Erreur lors du refus');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[600px]">
        <Loader2 className="animate-spin text-premium-orange" size={40} />
      </div>
    );
  }

  if (!stats) {
    const handleLogout = () => {
      localStorage.removeItem('adminToken');
      navigate('/login');
    };
    return (
      <div className="flex flex-col justify-center items-center h-[600px] gap-4 text-center">
        <div className="w-12 h-12 rounded-full bg-premium-gray-100 flex items-center justify-center">
          <Activity size={24} className="text-premium-gray-400" />
        </div>
        <p className="text-premium-black font-semibold">{t('dashboard.loadError')}</p>
        <p className="text-premium-gray-400 text-sm">{t('dashboard.loadErrorSub')}</p>
        <div className="flex items-center gap-3">
          <button onClick={fetchAll} className="premium-button-primary px-6">
            {t('dashboard.retry')}
          </button>
          <button
            onClick={handleLogout}
            className="premium-button-secondary px-6 flex items-center gap-2"
          >
            <LogOut size={15} />
            {t('dashboard.logout')}
          </button>
        </div>
      </div>
    );
  }

  const pendingProviders = providers.filter(p => !p.isVerified);
  const standardCount = providers.filter(p => p.isVerified && !p.isPremium).length;
  const premiumCount  = providers.filter(p => p.isPremium).length;

  const pieData = [
    { name: t('dashboard.accepted'), value: stats.acceptedRequests || 0 },
    { name: t('dashboard.pending'),  value: stats.pendingRequests  || 0 },
    { name: t('dashboard.rejected'), value: stats.rejectedRequests || 0 },
  ];

  const weeklyData = [
    { name: t('dashboard.mon'), requests: 12 },
    { name: t('dashboard.tue'), requests: 19 },
    { name: t('dashboard.wed'), requests: 15 },
    { name: t('dashboard.thu'), requests: 22 },
    { name: t('dashboard.fri'), requests: 30 },
    { name: t('dashboard.sat'), requests: 25 },
    { name: t('dashboard.sun'), requests: 18 },
  ];

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-premium-black">{t('dashboard.title')}</h1>
          <p className="text-sm text-premium-gray-500 mt-0.5">{t('dashboard.subtitle')}</p>
        </div>
        <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-xs font-semibold px-3 py-1.5 rounded-full self-start sm:self-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          {t('dashboard.platformActive')}
        </div>
      </div>

      {/* Alerte prestataires en attente */}
      {pendingProviders.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3"
        >
          <AlertCircle size={18} className="text-amber-600 shrink-0" />
          <p className="text-sm font-semibold text-amber-800">
            {pendingProviders.length} prestataire(s) en attente d'approbation
          </p>
          <button
            onClick={() => navigate('/admin/providers?tab=pending')}
            className="ml-auto text-xs font-bold text-amber-700 hover:text-amber-900 underline whitespace-nowrap"
          >
            Voir tout
          </button>
        </motion.div>
      )}

      {/* Stats cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title={t('dashboard.totalProviders')}
          value={stats.totalProviders}
          icon={UserSquare2}
          trend="up" trendValue="12"
          color="bg-blue-500"
          badge={pendingProviders.length}
          onClick={() => navigate('/admin/providers?tab=pending')}
          sectionLabel={pendingProviders.length > 0 ? `${pendingProviders.length} en attente` : t('dashboard.sectionLink')}
        />
        <StatCard title={t('dashboard.totalClients')}    value={stats.totalClients}    icon={Users}       trend="up"   trendValue="8"  color="bg-purple-500"        onClick={() => navigate('/admin/clients')}      sectionLabel={t('dashboard.sectionLink')} />
        <StatCard title={t('dashboard.pendingRequests')} value={stats.pendingRequests} icon={Clock}       trend="down" trendValue="5"  color="bg-orange-500"        onClick={() => navigate('/admin/requests')}     sectionLabel={t('dashboard.sectionLink')} />
        <StatCard title={t('dashboard.activeServices')}  value={stats.activeServices}  icon={TrendingUp}  trend="up"   trendValue="15" color="bg-premium-orange"    onClick={() => navigate('/admin/subscriptions')} sectionLabel={t('dashboard.sectionLink')} />
      </div>

      {/* Prestataires en attente d'approbation */}
      {pendingProviders.length > 0 && (
        <div className="premium-card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-premium-gray-100">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center">
                <UserCheck size={16} className="text-amber-600" />
              </div>
              <div>
                <h2 className="font-bold text-premium-black text-sm">Prestataires en attente d'approbation</h2>
                <p className="text-xs text-premium-gray-400">{pendingProviders.length} inscription(s) à valider</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/admin/providers?tab=pending')}
              className="text-xs font-semibold text-premium-orange hover:underline"
            >
              Gérer tout →
            </button>
          </div>
          <div className="divide-y divide-premium-gray-100">
            {pendingProviders.slice(0, 5).map(p => (
              <div key={p.id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-9 h-9 rounded-full bg-premium-orange/10 flex items-center justify-center text-premium-orange font-bold text-sm border border-premium-orange/20 overflow-hidden shrink-0">
                  {p.avatar
                    ? <img src={p.avatar} alt="" className="w-full h-full object-cover" />
                    : <span>{p.firstName?.[0]}{p.lastName?.[0]}</span>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-premium-black truncate">
                    {p.firstName} {p.lastName}
                  </p>
                  <p className="text-xs text-premium-gray-500 truncate">
                    {p.domain || '—'} · {p.city || p.neighborhood || '—'} · {p.User?.email || '—'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleAccept(p.id, `${p.firstName} ${p.lastName}`)}
                    disabled={actionLoading === p.id}
                    className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    {actionLoading === p.id
                      ? <Loader2 size={12} className="animate-spin" />
                      : <BadgeCheck size={12} />
                    }
                    Accepter
                  </button>
                  <button
                    onClick={() => handleRefuse(p.id, `${p.firstName} ${p.lastName}`)}
                    disabled={!!actionLoading}
                    className="flex items-center gap-1 px-3 py-1.5 bg-red-100 text-red-600 hover:bg-red-200 rounded-lg text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    {actionLoading === p.id + '_del'
                      ? <Loader2 size={12} className="animate-spin" />
                      : <XCircle size={12} />
                    }
                    Refuser
                  </button>
                </div>
              </div>
            ))}
            {pendingProviders.length > 5 && (
              <div className="px-5 py-3 text-center">
                <button
                  onClick={() => navigate('/admin/providers?tab=pending')}
                  className="text-xs font-semibold text-premium-gray-500 hover:text-premium-orange transition-colors"
                >
                  + {pendingProviders.length - 5} autres en attente
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Subscription cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <motion.div
          whileHover={{ y: -2 }}
          className="premium-card p-5 flex items-center gap-4 cursor-pointer"
          onClick={() => navigate('/admin/subscriptions')}
        >
          <div className="w-11 h-11 rounded-xl bg-premium-gray-100 flex items-center justify-center shrink-0">
            <CreditCard size={20} className="text-premium-gray-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-premium-gray-500">{t('dashboard.standardSubs')}</p>
            <p className="text-2xl font-bold text-premium-black">{standardCount}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-premium-gray-100 text-premium-gray-500 shrink-0">
            {t('dashboard.standard')}
          </span>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="premium-card p-5 flex items-center gap-4 cursor-pointer"
          onClick={() => navigate('/admin/subscriptions')}
        >
          <div className="w-11 h-11 rounded-xl bg-green-50 flex items-center justify-center shrink-0">
            <Crown size={20} className="text-premium-orange" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-premium-gray-500">{t('dashboard.premiumSubs')}</p>
            <p className="text-2xl font-bold text-premium-black">{premiumCount}</p>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-green-50 text-premium-orange shrink-0">
            {t('dashboard.premium')}
          </span>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Area chart */}
        <div className="lg:col-span-2 premium-card p-5">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-semibold text-premium-black">{t('dashboard.weeklyRequests')}</h2>
              <p className="text-xs text-premium-gray-400 mt-0.5">{t('dashboard.subtitle')}</p>
            </div>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1DBF73" stopOpacity={0.12} />
                    <stop offset="95%" stopColor="#1DBF73" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E4E5E7" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#95979D', fontSize: 12 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#95979D', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E4E5E7', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 13 }} />
                <Area type="monotone" dataKey="requests" stroke="#1DBF73" strokeWidth={2.5} fillOpacity={1} fill="url(#colorGreen)" dot={false} activeDot={{ r: 5, fill: '#1DBF73', strokeWidth: 2, stroke: '#fff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie chart */}
        <div className="premium-card p-5">
          <div className="mb-6">
            <h2 className="font-semibold text-premium-black">{t('dashboard.requestsDistribution')}</h2>
          </div>
          <div className="h-[180px] relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={75} paddingAngle={4} dataKey="value">
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={FIVERR_COLORS[index % FIVERR_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E4E5E7', fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center pointer-events-none">
              <p className="text-2xl font-bold text-premium-black">{stats.totalRequests}</p>
              <p className="text-xs text-premium-gray-400">Total</p>
            </div>
          </div>
          <div className="space-y-2.5 mt-4 border-t border-premium-gray-100 pt-4">
            {pieData.map((item, index) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: FIVERR_COLORS[index % FIVERR_COLORS.length] }} />
                  <span className="text-premium-gray-600">{item.name}</span>
                </div>
                <span className="font-semibold text-premium-black">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;
