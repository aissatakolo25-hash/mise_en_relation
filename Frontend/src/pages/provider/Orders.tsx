import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import {
  ShoppingBag, CheckCircle2, Clock, PlayCircle, Loader2, Shield, User, ArrowLeft
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  fetchOrders, startOrderWork, completeOrderWork
} from '../../store/slices/orderSlice';
import type { AppDispatch, RootState } from '../../store';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  PENDING_PAYMENT: { label: 'En attente de paiement', color: 'text-yellow-700', bg: 'bg-yellow-50 border-yellow-200' },
  PAID:            { label: 'Payé — prêt à démarrer', color: 'text-blue-700',   bg: 'bg-blue-50 border-blue-200'   },
  IN_PROGRESS:     { label: 'En cours',                color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
  COMPLETED:       { label: 'Terminé',                 color: 'text-green-700',  bg: 'bg-green-50 border-green-200'  },
  CANCELLED:       { label: 'Annulé',                  color: 'text-slate-500',  bg: 'bg-slate-50 border-slate-200'  },
  DISPUTED:        { label: 'Litige',                  color: 'text-red-700',    bg: 'bg-red-50 border-red-200'      },
  REFUNDED:        { label: 'Remboursé',               color: 'text-teal-700',   bg: 'bg-teal-50 border-teal-200'    },
};

const ProviderOrders = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { orders, loading } = useSelector((state: RootState) => state.orders);

  useEffect(() => { dispatch(fetchOrders()); }, [dispatch]);

  const handleStart = async (orderId: string) => {
    await dispatch(startOrderWork(orderId));
    dispatch(fetchOrders());
  };

  const handleComplete = async (orderId: string) => {
    if (!window.confirm('Marquer cette prestation comme terminée ?')) return;
    await dispatch(completeOrderWork(orderId));
    dispatch(fetchOrders());
  };

  // Totaux
  const totalEarnings = orders
    .filter(o => o.status === 'COMPLETED')
    .reduce((sum, o) => sum + Number(o.amount), 0);
  const heldEscrow = orders
    .filter(o => o.Escrow?.status === 'HELD')
    .reduce((sum, o) => sum + Number(o.amount), 0);

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <Link to="/provider/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 transition-colors font-medium text-sm mb-6 group">
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Tableau de bord
        </Link>
        <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900">Mes prestations</h2>
        <p className="text-slate-500 text-sm mt-1">Gérez les commandes de vos clients</p>
      </div>

      {/* Stats rapides */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total commandes', value: String(orders.length), color: 'text-slate-900' },
          { label: 'En cours', value: String(orders.filter(o => o.status === 'IN_PROGRESS').length), color: 'text-purple-600' },
          { label: 'Gains confirmés', value: `${totalEarnings.toLocaleString()} XOF`, color: 'text-green-600' },
          { label: 'En séquestre', value: `${heldEscrow.toLocaleString()} XOF`, color: 'text-blue-600' },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-2xl border border-slate-100 p-4">
            <p className={`text-lg font-black ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-slate-400 mt-1 font-medium">{stat.label}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-primary-600" size={40} />
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-16 text-center">
          <ShoppingBag className="mx-auto mb-4 text-slate-300" size={48} />
          <p className="text-slate-500 font-medium">Aucune commande reçue pour le moment</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map(order => {
            const st = STATUS_CONFIG[order.status] || STATUS_CONFIG.CANCELLED;
            return (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 shrink-0">
                    <User size={22} />
                  </div>
                  <div className="flex-grow">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-black text-slate-900">{order.title}</h3>
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${st.bg} ${st.color}`}>
                        {st.label}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500">
                      Client : {order.Client?.firstName} {order.Client?.lastName}
                    </p>
                    {order.description && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{order.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-4 mt-3 text-sm">
                      <span className="font-black text-slate-900">{Number(order.amount).toLocaleString()} {order.currency}</span>
                      {order.Escrow && (
                        <span className="flex items-center gap-1 text-blue-600 text-xs font-semibold">
                          <Shield size={12} /> Escrow {order.Escrow.status === 'HELD' ? 'bloqué' : order.Escrow.status === 'RELEASED' ? 'libéré' : order.Escrow.status}
                        </span>
                      )}
                      <span className="text-slate-400 text-xs">
                        {new Date(order.createdAt).toLocaleDateString('fr-FR')}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2 shrink-0 min-w-[140px]">
                    {order.status === 'PAID' && (
                      <button
                        onClick={() => handleStart(order.id)}
                        className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white py-2.5 px-4 rounded-xl text-sm font-bold"
                      >
                        <PlayCircle size={14} /> Démarrer
                      </button>
                    )}
                    {order.status === 'IN_PROGRESS' && (
                      <button
                        onClick={() => handleComplete(order.id)}
                        className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white py-2.5 px-4 rounded-xl text-sm font-bold"
                      >
                        <CheckCircle2 size={14} /> Terminer
                      </button>
                    )}
                    {order.status === 'PENDING_PAYMENT' && (
                      <span className="flex items-center justify-center gap-1 text-xs text-yellow-600 py-2.5 px-4 bg-yellow-50 rounded-xl font-bold border border-yellow-200">
                        <Clock size={12} /> En attente
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
        </div>
      </div>
    </div>
  );
};

export default ProviderOrders;
