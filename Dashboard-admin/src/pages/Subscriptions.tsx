import React, { useState, useEffect } from 'react';
import { CreditCard, TrendingUp, CheckCircle2, Loader2, ArrowUpRight, Crown } from 'lucide-react';
import { adminService } from '../services/admin.service';
import { toast } from 'react-hot-toast';
import StatusSelect from '../components/ui/StatusSelect';

const SUB_STATUS_OPTIONS = [
  { value: 'ACTIVE',          label: 'Actif',            cls: 'bg-green-100 text-green-600'   },
  { value: 'EXPIRED',         label: 'Expiré',           cls: 'bg-red-100 text-red-600'       },
  { value: 'PENDING_PAYMENT', label: 'Attente paiement', cls: 'bg-yellow-100 text-yellow-700' },
];

const PLANS = [
  { name: 'Basique', color: 'bg-premium-gray-500', icon: CheckCircle2 },
  { name: 'Premium', color: 'bg-premium-orange', icon: TrendingUp },
  { name: 'Gold', color: 'bg-premium-black', icon: CreditCard },
];

const getPlanLabel = (plan?: string) => {
  const p = (plan ?? '').toLowerCase();
  if (p === 'premium') return { label: 'Premium', cls: 'bg-orange-100 text-premium-orange' };
  if (p === 'gold') return { label: 'Gold', cls: 'bg-yellow-100 text-yellow-700' };
  return { label: 'Standard', cls: 'bg-gray-100 text-gray-600' };
};

const Subscriptions = () => {
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<any[]>([]);

  useEffect(() => {
    Promise.all([adminService.getSubscriptions(), adminService.getStats(), adminService.getProviders()])
      .then(([subs, s, provs]) => {
        setSubscriptions(subs);
        setStats(s);
        setProviders(provs);
      })
      .catch(() => toast.error('Erreur lors du chargement des abonnements'))
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (subId: string, newStatus: string) => {
    await adminService.updateSubscriptionStatus(subId, newStatus);
    setSubscriptions(prev => prev.map(s => s.id === subId ? { ...s, status: newStatus } : s));
    toast.success('Statut mis à jour');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[400px]">
        <Loader2 className="animate-spin text-premium-orange" size={48} />
      </div>
    );
  }

  const activeCount = subscriptions.filter((s) => s.status === 'ACTIVE').length;
  const expiredCount = subscriptions.filter((s) => s.status === 'EXPIRED').length;
  const standardCount = providers.filter(p => p.isVerified && !p.isPremium).length;
  const premiumCount = providers.filter(p => p.isPremium).length;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-premium-black">Abonnements & Revenus</h1>
          <p className="text-premium-gray-500">Suivi des abonnements prestataires et revenus de la plateforme.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="premium-card p-6">
          <p className="text-premium-gray-500 font-medium mb-1">Total abonnements</p>
          <p className="text-3xl font-bold text-premium-black">{subscriptions.length}</p>
          <div className="mt-4 pt-4 border-t border-premium-gray-100 flex gap-4 text-sm">
            <span className="text-green-600 font-bold">{activeCount} actifs</span>
            <span className="text-premium-gray-400">{expiredCount} expirés</span>
          </div>
        </div>
        <div className="premium-card p-6">
          <p className="text-premium-gray-500 font-medium mb-1">Prestataires actifs</p>
          <p className="text-3xl font-bold text-premium-black">{stats?.activeServices ?? '—'}</p>
          <p className="mt-4 pt-4 border-t border-premium-gray-100 text-sm text-premium-gray-500">Services avec abonnement actif</p>
        </div>
        <div className="premium-card p-6">
          <p className="text-premium-gray-500 font-medium mb-1">Total prestataires</p>
          <p className="text-3xl font-bold text-premium-black">{stats?.totalProviders ?? '—'}</p>
          <p className="mt-4 pt-4 border-t border-premium-gray-100 text-sm text-premium-gray-500">Inscrits sur la plateforme</p>
        </div>
      </div>

      {/* Standard vs Premium */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="premium-card p-6 flex items-center gap-5">
          <div className="p-4 rounded-2xl bg-gray-100 flex-shrink-0">
            <CreditCard size={28} className="text-gray-500" />
          </div>
          <div>
            <p className="text-premium-gray-500 font-medium mb-1">Abonnements Standard</p>
            <p className="text-3xl font-bold text-premium-black">{standardCount}</p>
            <p className="text-xs text-premium-gray-400 mt-1">Prestataires avec forfait standard</p>
          </div>
          <span className="ml-auto px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600">
            Standard
          </span>
        </div>
        <div className="premium-card p-6 flex items-center gap-5">
          <div className="p-4 rounded-2xl bg-orange-50 flex-shrink-0">
            <Crown size={28} className="text-premium-orange" />
          </div>
          <div>
            <p className="text-premium-gray-500 font-medium mb-1">Abonnements Premium</p>
            <p className="text-3xl font-bold text-premium-black">{premiumCount}</p>
            <p className="text-xs text-premium-gray-400 mt-1">Prestataires avec forfait premium</p>
          </div>
          <span className="ml-auto px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-orange-100 text-premium-orange">
            Premium
          </span>
        </div>
      </div>

      <div className="premium-card overflow-hidden">
        <div className="p-6 border-b border-premium-gray-100">
          <h2 className="font-bold text-lg">Liste des abonnements</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-premium-gray-50 text-premium-gray-500 text-xs uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">Prestataire</th>
                <th className="px-6 py-4 font-semibold">Plan</th>
                <th className="px-6 py-4 font-semibold">Statut</th>
                <th className="px-6 py-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-premium-gray-100">
              {subscriptions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-premium-gray-400">Aucun abonnement trouvé</td>
                </tr>
              ) : (
                subscriptions.map((sub) => {
                  const plan = getPlanLabel(sub.plan);
                  return (
                  <tr key={sub.id} className="hover:bg-premium-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                          <ArrowUpRight size={20} />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-premium-black">
                            {sub.Provider ? `${sub.Provider.firstName} ${sub.Provider.lastName}` : '—'}
                          </p>
                          <p className="text-xs text-premium-gray-400">ID: {sub.id.slice(0, 8)}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${plan.cls}`}>
                        {plan.label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <StatusSelect
                        current={sub.status}
                        options={SUB_STATUS_OPTIONS}
                        onSave={async (s) => {
                          await handleStatusChange(sub.id, s);
                        }}
                      />
                    </td>
                    <td className="px-6 py-4 text-sm text-premium-gray-600">
                      {new Date(sub.cree_le).toLocaleDateString('fr-FR')}
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Subscriptions;
