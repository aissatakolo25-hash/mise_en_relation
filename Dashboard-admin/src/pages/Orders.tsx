import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingBag, Loader2, Shield, Search, CreditCard, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { adminService } from '../services/admin.service';
import toast from 'react-hot-toast';
import StatusSelect from '../components/ui/StatusSelect';

const PAYMENT_STATUS: Record<string, { label: string; cls: string }> = {
  PENDING:   { label: 'En attente', cls: 'bg-yellow-100 text-yellow-700' },
  COMPLETED: { label: 'Confirmé',   cls: 'bg-green-100 text-green-700'  },
  FAILED:    { label: 'Échoué',     cls: 'bg-red-100 text-red-700'      },
  REFUNDED:  { label: 'Remboursé',  cls: 'bg-teal-100 text-teal-700'    },
};

const STATUS_OPTIONS = [
  { value: 'PENDING_PAYMENT', label: 'Attente paiement', cls: 'bg-yellow-100 text-yellow-700' },
  { value: 'PAID',            label: 'Payé',              cls: 'bg-blue-100 text-blue-700'    },
  { value: 'IN_PROGRESS',     label: 'En cours',           cls: 'bg-purple-100 text-purple-700'},
  { value: 'COMPLETED',       label: 'Terminé',            cls: 'bg-green-100 text-green-700' },
  { value: 'CANCELLED',       label: 'Annulé',             cls: 'bg-slate-100 text-slate-500' },
  { value: 'DISPUTED',        label: 'Litige',             cls: 'bg-red-100 text-red-700'     },
  { value: 'REFUNDED',        label: 'Remboursé',          cls: 'bg-teal-100 text-teal-700'   },
];

const AdminOrders = () => {
  const [orders, setOrders]       = useState<any[]>([]);
  const [loading, setLoading]     = useState(true);
  const [search, setSearch]       = useState('');
  const [statusFilter, setFilter] = useState('all');

  useEffect(() => {
    adminService.getOrders()
      .then(setOrders)
      .catch((err) => {
        const msg = err?.response?.data?.message || err?.message || 'Vérifiez que le backend est démarré';
        toast.error(`Commandes : ${msg}`);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    await adminService.updateOrderStatus(orderId, newStatus);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    toast.success('Statut mis à jour');
  };

  const filtered = orders.filter(o => {
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const q = search.toLowerCase();
    const matchSearch = !q
      || o.title?.toLowerCase().includes(q)
      || o.Client?.firstName?.toLowerCase().includes(q)
      || o.Client?.lastName?.toLowerCase().includes(q)
      || o.Provider?.firstName?.toLowerCase().includes(q)
      || o.id?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const total = orders.reduce((s, o) =>
    s + (o.status !== 'CANCELLED' && o.status !== 'REFUNDED' ? Number(o.amount) : 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-premium-gray-900">Commandes</h2>
          <p className="text-premium-gray-400 text-sm mt-1">
            {orders.length} commande(s) · Volume : {total.toLocaleString()} XOF
          </p>
        </div>
      </div>

      {/* Filtres */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-premium-orange/30"
            placeholder="Rechercher une commande, client, prestataire…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-premium-orange/30"
          value={statusFilter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="all">Tous les statuts</option>
          {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-premium-orange" size={36} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center">
          <ShoppingBag className="mx-auto mb-4 text-slate-300" size={40} />
          <p className="text-slate-500 font-medium">Aucune commande trouvée</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  {['ID', 'Titre', 'Client', 'Prestataire', 'Montant', 'Transaction', 'Paiement', 'Escrow', 'Statut', 'Date'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-bold text-slate-500 uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.map(order => (
                  <motion.tr
                    key={order.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="hover:bg-slate-50/60 transition-colors"
                  >
                    <td className="px-4 py-3 text-xs text-slate-400 font-mono">{order.id?.slice(0, 8)}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-slate-900 max-w-[180px] truncate">{order.title}</td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {order.Client ? `${order.Client.firstName} ${order.Client.lastName}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-700">
                      {order.Provider ? `${order.Provider.firstName} ${order.Provider.lastName}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm font-black text-slate-900 whitespace-nowrap">
                      {Number(order.amount).toLocaleString()} {order.currency}
                    </td>
                    <td className="px-4 py-3 text-xs font-mono text-slate-500 max-w-[160px] truncate" title={order.transactionId || ''}>
                      {order.transactionId
                        ? <span className="flex items-center gap-1"><CreditCard size={10} className="shrink-0" />{order.transactionId}</span>
                        : <span className="text-slate-300">—</span>
                      }
                    </td>
                    <td className="px-4 py-3">
                      {order.paymentStatus ? (
                        <span className={`text-xs font-bold px-2 py-1 rounded-lg whitespace-nowrap ${(PAYMENT_STATUS[order.paymentStatus] || { cls: 'bg-slate-100 text-slate-500' }).cls}`}>
                          {(PAYMENT_STATUS[order.paymentStatus] || { label: order.paymentStatus }).label}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                      {order.paidAt && (
                        <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                          <Clock size={9} /> {new Date(order.paidAt).toLocaleDateString('fr-FR')}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {order.escrowStatus ? (
                        <span className={`text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1 w-fit ${
                          order.escrowStatus === 'HELD'     ? 'bg-blue-100 text-blue-700'   :
                          order.escrowStatus === 'RELEASED' ? 'bg-green-100 text-green-700' :
                          order.escrowStatus === 'REFUNDED' ? 'bg-teal-100 text-teal-700'   :
                          'bg-slate-100 text-slate-500'
                        }`}>
                          <Shield size={10} />
                          {order.escrowStatus === 'HELD'     ? 'Bloqué'    :
                           order.escrowStatus === 'RELEASED' ? 'Libéré'    :
                           order.escrowStatus === 'REFUNDED' ? 'Remboursé' : order.escrowStatus}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <StatusSelect
                        current={order.status}
                        options={STATUS_OPTIONS}
                        onSave={async (s) => {
                          await handleStatusChange(order.id, s);
                        }}
                      />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                      {new Date(order.createdAt).toLocaleDateString('fr-FR')}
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

export default AdminOrders;
