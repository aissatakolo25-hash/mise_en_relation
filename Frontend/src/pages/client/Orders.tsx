import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Clock, CheckCircle2, XCircle, AlertTriangle,
  CreditCard, Shield, ChevronRight, Loader2, MessageSquare, RefreshCw,
  ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  fetchOrders, confirmOrder, cancelOrder, initializePayment
} from '../../store/slices/orderSlice';
import type { AppDispatch, RootState } from '../../store';
import api from '../../api/axios';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  PENDING_PAYMENT: { label: 'En attente de paiement', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200', icon: Clock },
  PAID:            { label: 'Payé — En attente',       color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200',   icon: CreditCard },
  IN_PROGRESS:     { label: 'En cours',                 color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', icon: RefreshCw },
  COMPLETED:       { label: 'Terminé',                  color: 'text-green-700',  bg: 'bg-green-50 border-green-200',  icon: CheckCircle2 },
  CANCELLED:       { label: 'Annulé',                   color: 'text-slate-500',  bg: 'bg-slate-50 border-slate-200',  icon: XCircle },
  DISPUTED:        { label: 'Litige ouvert',            color: 'text-red-700',    bg: 'bg-red-50 border-red-200',     icon: AlertTriangle },
  REFUNDED:        { label: 'Remboursé',                color: 'text-teal-700',   bg: 'bg-teal-50 border-teal-200',   icon: CheckCircle2 },
};

const DisputeModal = ({ order, onClose, onSubmit }: any) => {
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit({ orderId: order.id, reason, description });
      onClose();
    } catch (err: any) {
      alert(err.message || 'Erreur');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full"
      >
        <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-2">
          <AlertTriangle className="text-red-500" size={22} /> Ouvrir un litige
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-1 block">Motif</label>
            <input
              className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-200"
              placeholder="Service non conforme, non livré…"
              value={reason}
              onChange={e => setReason(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-1 block">Description détaillée</label>
            <textarea
              className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 resize-none"
              rows={4}
              placeholder="Décrivez précisément le problème rencontré…"
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-200 rounded-2xl text-slate-600 font-bold">Annuler</button>
            <button type="submit" disabled={loading} className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold disabled:opacity-60">
              {loading ? 'Envoi…' : 'Ouvrir le litige'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const ClientOrders = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { orders, loading } = useSelector((state: RootState) => state.orders);
  const [payingOrderId, setPayingOrderId] = useState<string | null>(null);
  const [disputeOrder, setDisputeOrder] = useState<any | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>('all');

  useEffect(() => { dispatch(fetchOrders()); }, [dispatch]);

  const handlePay = async (orderId: string) => {
    setPayingOrderId(orderId);
    try {
      const result = await dispatch(initializePayment(orderId)).unwrap();
      if (result.paymentUrl) {
        window.location.href = result.paymentUrl;
      }
    } catch (err: any) {
      alert(err || 'Erreur lors de l\'initialisation du paiement');
    } finally { setPayingOrderId(null); }
  };

  const handleConfirm = async (orderId: string) => {
    if (!window.confirm('Confirmer la livraison ? Les fonds seront libérés au prestataire.')) return;
    await dispatch(confirmOrder(orderId));
    dispatch(fetchOrders());
  };

  const handleCancel = async (orderId: string) => {
    if (!window.confirm('Annuler cette commande ?')) return;
    await dispatch(cancelOrder(orderId));
  };

  const handleDisputeSubmit = async (params: any) => {
    await api.post('/disputes', params);
    dispatch(fetchOrders());
  };

  const filtered = activeFilter === 'all'
    ? orders
    : orders.filter(o => o.status === activeFilter);

  const tabs = [
    { key: 'all',             label: 'Toutes' },
    { key: 'PENDING_PAYMENT', label: 'À payer' },
    { key: 'PAID',            label: 'Payées' },
    { key: 'IN_PROGRESS',     label: 'En cours' },
    { key: 'COMPLETED',       label: 'Terminées' },
    { key: 'DISPUTED',        label: 'Litiges' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <Link to="/client/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 transition-colors font-medium text-sm mb-6 group">
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Tableau de bord
        </Link>
      <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Mes commandes</h2>
        <p className="text-slate-500 text-sm mt-1">Gérez vos prestations et paiements</p>
      </div>

      {/* Filtres */}
      <div className="flex gap-2 flex-wrap">
        {tabs.map(t => (
          <button
            key={t.key}
            onClick={() => setActiveFilter(t.key)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
              activeFilter === t.key
                ? 'bg-primary-600 text-white border-primary-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-primary-200'
            }`}
          >
            {t.label}
            {t.key !== 'all' && (
              <span className="ml-1.5 opacity-60">
                ({orders.filter(o => o.status === t.key).length})
              </span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-primary-600" size={40} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-16 text-center">
          <ShoppingBag className="mx-auto mb-4 text-slate-300" size={48} />
          <p className="text-slate-500 font-medium">Aucune commande dans cette catégorie</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map(order => {
            const st = STATUS_CONFIG[order.status] || STATUS_CONFIG.CANCELLED;
            const Icon = st.icon;
            return (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  {/* Avatar prestataire */}
                  <div className="w-14 h-14 rounded-2xl bg-primary-50 flex items-center justify-center shrink-0 text-primary-600 font-black text-lg overflow-hidden">
                    {order.Provider?.avatar
                      ? <img src={order.Provider.avatar} className="w-full h-full object-cover" alt="" />
                      : <>{order.Provider?.firstName?.[0]}{order.Provider?.lastName?.[0]}</>
                    }
                  </div>
                  <div className="flex-grow">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <h3 className="font-black text-slate-900">{order.title}</h3>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${st.bg} ${st.color}`}>
                        <Icon size={11} /> {st.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">
                      {order.Provider?.firstName} {order.Provider?.lastName} · {order.Provider?.domain}
                    </p>
                    {order.description && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{order.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                      <span className="font-black text-slate-900">{Number(order.amount).toLocaleString()} {order.currency}</span>
                      {order.escrowStatus && (
                        <span className="flex items-center gap-1 text-green-600 text-xs font-semibold">
                          <Shield size={12} /> Escrow {order.escrowStatus === 'HELD' ? 'bloqué' : order.escrowStatus === 'RELEASED' ? 'libéré' : order.escrowStatus === 'REFUNDED' ? 'remboursé' : order.escrowStatus}
                        </span>
                      )}
                      <span className="text-slate-400 text-xs">
                        {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                    {/* Infos transaction */}
                    {(order.transactionId || order.paymentStatus) && (
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        {order.transactionId && (
                          <span className="flex items-center gap-1 text-xs text-slate-400 font-mono bg-slate-50 border border-slate-100 px-2 py-1 rounded-lg">
                            <CreditCard size={10} /> {order.transactionId}
                          </span>
                        )}
                        {order.paymentStatus && (
                          <span className={`text-xs font-bold px-2 py-1 rounded-lg ${
                            order.paymentStatus === 'COMPLETED' ? 'bg-green-50 text-green-700 border border-green-100' :
                            order.paymentStatus === 'PENDING'   ? 'bg-yellow-50 text-yellow-700 border border-yellow-100' :
                            order.paymentStatus === 'FAILED'    ? 'bg-red-50 text-red-700 border border-red-100' :
                            'bg-slate-50 text-slate-500 border border-slate-100'
                          }`}>
                            {order.paymentStatus === 'COMPLETED' ? 'Paiement confirmé' :
                             order.paymentStatus === 'PENDING'   ? 'Paiement en attente' :
                             order.paymentStatus === 'FAILED'    ? 'Paiement échoué' :
                             order.paymentStatus === 'REFUNDED'  ? 'Remboursé' : order.paymentStatus}
                          </span>
                        )}
                        {order.paidAt && (
                          <span className="text-xs text-slate-400">
                            Payé le {new Date(order.paidAt).toLocaleDateString('fr-FR')}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-2 shrink-0 min-w-[140px]">
                    {order.status === 'PENDING_PAYMENT' && (
                      <button
                        onClick={() => handlePay(order.id)}
                        disabled={payingOrderId === order.id}
                        className="flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white py-2.5 px-4 rounded-xl text-sm font-bold disabled:opacity-60"
                      >
                        {payingOrderId === order.id ? <Loader2 size={14} className="animate-spin" /> : <CreditCard size={14} />}
                        Payer
                      </button>
                    )}
                    {(order.status === 'IN_PROGRESS' || order.status === 'COMPLETED') && (
                      <button
                        onClick={() => handleConfirm(order.id)}
                        className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2.5 px-4 rounded-xl text-sm font-bold"
                      >
                        <CheckCircle2 size={14} /> Confirmer
                      </button>
                    )}
                    {['PAID', 'IN_PROGRESS', 'COMPLETED'].includes(order.status) && (
                      <button
                        onClick={() => setDisputeOrder(order)}
                        className="flex items-center justify-center gap-2 border border-red-200 text-red-600 hover:bg-red-50 py-2.5 px-4 rounded-xl text-sm font-bold"
                      >
                        <AlertTriangle size={14} /> Litige
                      </button>
                    )}
                    {order.status === 'PENDING_PAYMENT' && (
                      <button
                        onClick={() => handleCancel(order.id)}
                        className="flex items-center justify-center gap-2 border border-slate-200 text-slate-500 hover:bg-slate-50 py-2.5 px-4 rounded-xl text-sm font-bold"
                      >
                        <XCircle size={14} /> Annuler
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {disputeOrder && (
          <DisputeModal
            order={disputeOrder}
            onClose={() => setDisputeOrder(null)}
            onSubmit={handleDisputeSubmit}
          />
        )}
      </AnimatePresence>
      </div>
    </div>
    </div>
  );
};

export default ClientOrders;
