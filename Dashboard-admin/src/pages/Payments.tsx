import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Loader2, Search, TrendingUp, CreditCard, Shield } from 'lucide-react';
import { adminService } from '../services/admin.service';
import toast from 'react-hot-toast';
import StatusSelect from '../components/ui/StatusSelect';

const STATUS_OPTIONS = [
  { value: 'PENDING',   label: 'En attente', cls: 'bg-yellow-100 text-yellow-700' },
  { value: 'COMPLETED', label: 'Complété',   cls: 'bg-green-100 text-green-700'   },
  { value: 'FAILED',    label: 'Échoué',     cls: 'bg-red-100 text-red-700'       },
  { value: 'REFUNDED',  label: 'Remboursé',  cls: 'bg-teal-100 text-teal-700'     },
];

const AdminPayments = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [search, setSearch]     = useState('');
  const [filter, setFilter]     = useState('all');

  useEffect(() => {
    adminService.getPayments()
      .then(setPayments)
      .catch((err) => {
        const msg = err?.response?.data?.message || err?.message || 'Vérifiez que le backend est démarré';
        toast.error(`Paiements : ${msg}`);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (paymentId: string, newStatus: string) => {
    await adminService.updatePaymentStatus(paymentId, newStatus);
    setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, paymentStatus: newStatus } : p));
    toast.success('Statut mis à jour');
  };

  const filtered = payments.filter(p => {
    const matchStatus = filter === 'all' || p.paymentStatus === filter;
    const q = search.toLowerCase();
    const matchSearch = !q
      || p.transactionId?.toLowerCase().includes(q)
      || p.id?.toLowerCase().includes(q)
      || String(p.amount).includes(q);
    return matchStatus && matchSearch;
  });

  const totalVolume  = payments.filter(p => p.paymentStatus === 'COMPLETED').reduce((s, p) => s + Number(p.amount), 0);
  const totalRefunded = payments.filter(p => p.paymentStatus === 'REFUNDED').reduce((s, p) => s + Number(p.amount), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-premium-gray-900">Paiements</h2>
          <p className="text-premium-gray-400 text-sm mt-1">
            Volume confirmé : {totalVolume.toLocaleString()} XOF · Remboursé : {totalRefunded.toLocaleString()} XOF
          </p>
        </div>
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total transactions', value: payments.length, icon: CreditCard, color: 'text-slate-900' },
          { label: 'Confirmés', value: payments.filter(p => p.paymentStatus === 'COMPLETED').length, icon: TrendingUp, color: 'text-green-600' },
          { label: 'En attente', value: payments.filter(p => p.paymentStatus === 'PENDING').length, icon: Wallet, color: 'text-yellow-600' },
          { label: 'Échoués', value: payments.filter(p => p.paymentStatus === 'FAILED').length, icon: Shield, color: 'text-red-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-4">
            <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
            placeholder="Rechercher par ID transaction, montant…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="all">Tous les statuts</option>
          {STATUS_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-premium-orange" size={36} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center">
          <Wallet className="mx-auto mb-4 text-slate-300" size={40} />
          <p className="text-slate-500 font-medium">Aucun paiement trouvé</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  {['ID transaction', 'Commande', 'Montant', 'Devise', 'Statut', 'Date paiement', 'Date création'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(payment => (
                    <motion.tr
                      key={payment.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="hover:bg-slate-50/60 transition-colors"
                    >
                      <td className="px-4 py-3 text-xs font-mono text-slate-600 max-w-[180px] truncate">
                        {payment.transactionId || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400 font-mono">
                        {payment.id?.slice(0, 8) || '—'}
                      </td>
                      <td className="px-4 py-3 text-sm font-black text-slate-900 whitespace-nowrap">
                        {Number(payment.amount).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{payment.currency}</td>
                      <td className="px-4 py-3">
                        <StatusSelect
                          current={payment.paymentStatus}
                          options={STATUS_OPTIONS}
                          onSave={async (s) => {
                            await handleStatusChange(payment.id, s);
                          }}
                        />
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                        {payment.paidAt ? new Date(payment.paidAt).toLocaleDateString('fr-FR') : '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                        {new Date(payment.createdAt).toLocaleDateString('fr-FR')}
                      </td>
                    </motion.tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPayments;
