import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle, Loader2, CheckCircle2, Clock, ArrowLeft,
  ChevronDown, ShoppingCart, CreditCard, Lock, Scale, FileCheck,
  Ban, ArrowDownCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

// ─── Configs statiques ────────────────────────────────────────────────────────

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  OPEN:         { label: 'Ouvert',    color: 'text-red-700',    bg: 'bg-red-50 border-red-200'       },
  UNDER_REVIEW: { label: 'En examen', color: 'text-amber-700',  bg: 'bg-amber-50 border-amber-200'   },
  RESOLVED:     { label: 'Résolu',    color: 'text-green-700',  bg: 'bg-green-50 border-green-200'   },
  CLOSED:       { label: 'Fermé',     color: 'text-slate-500',  bg: 'bg-slate-50 border-slate-200'   },
};

const RESOLUTION_LABELS: Record<string, string> = {
  REFUND_CLIENT:    'Remboursement client',
  RELEASE_PROVIDER: 'Libération prestataire',
  PARTIAL_REFUND:   'Remboursement partiel',
};

const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: 'En attente de paiement',
  PAID:            'Payée',
  IN_PROGRESS:     'En cours',
  COMPLETED:       'Terminée',
  CANCELLED:       'Annulée',
  DISPUTED:        'En litige',
  REFUNDED:        'Remboursée',
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING:   'En attente',
  COMPLETED: 'Confirmé',
  FAILED:    'Échoué',
  REFUNDED:  'Remboursé',
};

const ESCROW_STATUS_LABELS: Record<string, string> = {
  HELD:     'Fonds bloqués',
  RELEASED: 'Fonds libérés',
  REFUNDED: 'Fonds remboursés',
  DISPUTED: 'Fonds gelés (litige)',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const fmt = (n?: number | null) =>
  n != null ? Number(n).toLocaleString('fr-FR') + ' FCFA' : '—';

const fmtDate = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : null;

// ─── Composant Timeline ───────────────────────────────────────────────────────

interface TimelineStep {
  icon: React.ReactNode;
  color: string;
  label: string;
  date: string | null;
  detail?: string | null;
  active: boolean;
}

const Timeline = ({ steps }: { steps: TimelineStep[] }) => (
  <ol className="relative border-l border-slate-200 ml-4 space-y-0">
    {steps.map((s, i) => (
      <li key={i} className="mb-0 ml-6 pb-5 last:pb-0">
        <span className={`absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full ring-4 ring-white ${s.active ? s.color : 'bg-slate-100'}`}>
          {s.active
            ? <span className="text-white">{s.icon}</span>
            : <span className="text-slate-300">{s.icon}</span>}
        </span>
        <div className={s.active ? '' : 'opacity-40'}>
          <p className="text-sm font-bold text-slate-800">{s.label}</p>
          {s.date && <p className="text-xs text-slate-400 mt-0.5">{s.date}</p>}
          {s.detail && <p className="text-xs text-slate-500 mt-1">{s.detail}</p>}
        </div>
      </li>
    ))}
  </ol>
);

// ─── Panneau historique ───────────────────────────────────────────────────────

const TransactionHistory = ({ detail }: { detail: any }) => {
  const { order, payment, escrow, refund, resolution, resolvedAt, refundAmount } = detail;

  const steps: TimelineStep[] = [
    {
      icon: <ShoppingCart size={12} />,
      color: 'bg-slate-600',
      label: `Commande passée${order?.title ? ` — ${order.title}` : ''}`,
      date: fmtDate(order?.created_at ?? order?.createdAt),
      detail: order ? `Montant : ${fmt(order.amount)} · Statut : ${ORDER_STATUS_LABELS[order.status] ?? order.status}` : null,
      active: !!order,
    },
    {
      icon: <CreditCard size={12} />,
      color: 'bg-blue-500',
      label: 'Paiement initié',
      date: fmtDate(payment?.created_at ?? payment?.createdAt),
      detail: payment ? `Réf. : ${payment.transactionId}` : null,
      active: !!payment,
    },
    {
      icon: <CheckCircle2 size={12} />,
      color: 'bg-green-500',
      label: `Paiement confirmé${payment?.paidAt || payment?.paid_at ? '' : ' (en attente)'}`,
      date: fmtDate(payment?.paidAt ?? payment?.paid_at),
      detail: payment ? `${fmt(payment.amount)} · ${PAYMENT_STATUS_LABELS[payment.status] ?? payment.status}` : null,
      active: !!(payment?.paidAt ?? payment?.paid_at),
    },
    {
      icon: <Lock size={12} />,
      color: 'bg-indigo-500',
      label: `Fonds en séquestre — ${ESCROW_STATUS_LABELS[escrow?.status] ?? ''}`,
      date: fmtDate(escrow?.heldAt ?? escrow?.held_at),
      detail: escrow ? `${fmt(escrow.amount)} bloqués jusqu'à résolution` : null,
      active: !!escrow,
    },
    {
      icon: <AlertTriangle size={12} />,
      color: 'bg-red-500',
      label: `Litige ouvert — ${detail.reason}`,
      date: fmtDate(detail.created_at ?? detail.createdAt),
      detail: detail.description,
      active: true,
    },
    {
      icon: <Scale size={12} />,
      color: 'bg-amber-500',
      label: 'Pris en charge par l\'administration',
      date: detail.status === 'UNDER_REVIEW' ? fmtDate(detail.updated_at ?? detail.updatedAt) : null,
      detail: null,
      active: ['UNDER_REVIEW', 'RESOLVED', 'CLOSED'].includes(detail.status),
    },
    {
      icon: resolution === 'REFUND_CLIENT' || resolution === 'PARTIAL_REFUND'
        ? <ArrowDownCircle size={12} />
        : resolution === 'RELEASE_PROVIDER'
          ? <FileCheck size={12} />
          : <Ban size={12} />,
      color: resolution === 'REFUND_CLIENT' || resolution === 'PARTIAL_REFUND'
        ? 'bg-green-600'
        : 'bg-emerald-600',
      label: resolution ? RESOLUTION_LABELS[resolution] : 'Résolution en attente',
      date: fmtDate(resolvedAt),
      detail: refund
        ? `Montant remboursé : ${fmt(refund.amount)}`
        : refundAmount
          ? `Montant : ${fmt(refundAmount)}`
          : null,
      active: !!resolution,
    },
  ];

  return (
    <div className="mt-4 pt-4 border-t border-slate-100">
      <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">
        Historique des transactions
      </p>

      {/* Récapitulatif recevabilité */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: 'Montant en litige', value: fmt(escrow?.amount ?? order?.amount) },
          { label: 'Réf. transaction',  value: payment?.transactionId ? `…${payment.transactionId.slice(-10)}` : '—' },
          { label: 'Paiement',          value: payment ? PAYMENT_STATUS_LABELS[payment.status] ?? payment.status : '—' },
          { label: 'Séquestre',         value: escrow  ? ESCROW_STATUS_LABELS[escrow.status]  ?? escrow.status  : '—' },
        ].map(item => (
          <div key={item.label} className="bg-slate-50 rounded-xl p-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.label}</p>
            <p className="text-sm font-bold text-slate-700 truncate">{item.value}</p>
          </div>
        ))}
      </div>

      <Timeline steps={steps} />

      {order?.Provider && (
        <div className="mt-4 flex items-center gap-3 p-3 bg-slate-50 rounded-xl">
          {order.Provider.avatar
            ? <img src={order.Provider.avatar} className="w-8 h-8 rounded-full object-cover" alt="" />
            : <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 font-bold text-sm">
                {order.Provider.firstName?.[0]}
              </div>
          }
          <div>
            <p className="text-xs font-bold text-slate-700">{order.Provider.firstName} {order.Provider.lastName}</p>
            <p className="text-[10px] text-slate-400">{order.Provider.domain}</p>
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Page principale ──────────────────────────────────────────────────────────

const ClientDisputes = () => {
  const [disputes, setDisputes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, any>>({});
  const [loadingDetail, setLoadingDetail] = useState<string | null>(null);

  useEffect(() => {
    api.get('/disputes')
      .then(res => setDisputes(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const toggleExpand = async (id: string) => {
    if (expanded === id) { setExpanded(null); return; }
    setExpanded(id);
    if (!details[id]) {
      setLoadingDetail(id);
      try {
        const { data } = await api.get(`/disputes/${id}`);
        setDetails(prev => ({ ...prev, [id]: data }));
      } catch {
        /* silencieux */
      } finally {
        setLoadingDetail(null);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <Link to="/client/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 transition-colors font-medium text-sm mb-6 group">
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Tableau de bord
        </Link>

        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Mes litiges</h2>
            <p className="text-slate-500 text-sm mt-1">Suivez l'état de vos litiges et consultez l'historique des transactions</p>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-primary-600" size={40} />
            </div>
          ) : disputes.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-100 p-16 text-center">
              <CheckCircle2 className="mx-auto mb-4 text-green-400" size={48} />
              <p className="text-slate-600 font-bold text-lg">Aucun litige</p>
              <p className="text-slate-400 text-sm mt-2">Vous n'avez aucun litige en cours — tout va bien !</p>
            </div>
          ) : (
            <div className="space-y-4">
              {disputes.map(dispute => {
                const st = STATUS_CONFIG[dispute.status] ?? STATUS_CONFIG.CLOSED;
                const isOpen = expanded === dispute.id;
                const det = details[dispute.id];
                const isLoadingDet = loadingDetail === dispute.id;

                return (
                  <motion.div
                    key={dispute.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
                  >
                    {/* ── En-tête de la carte ── */}
                    <div className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-red-50 flex items-center justify-center text-red-500 shrink-0">
                          <AlertTriangle size={22} />
                        </div>
                        <div className="flex-grow min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-black text-slate-900">{dispute.reason}</h3>
                            <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${st.bg} ${st.color}`}>
                              {dispute.status === 'UNDER_REVIEW' ? <Clock size={11} /> : <AlertTriangle size={11} />}
                              {st.label}
                            </span>
                          </div>

                          {dispute.description && (
                            <p className="text-sm text-slate-500 mt-1 line-clamp-2">{dispute.description}</p>
                          )}

                          <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-400">
                            {dispute.order
                              ? <span className="font-semibold text-slate-600">{dispute.order.title}</span>
                              : <span>Commande #{dispute.orderId?.slice(0, 8)}</span>
                            }
                            {dispute.order?.amount && (
                              <span className="font-bold text-slate-700">{fmt(dispute.order.amount)}</span>
                            )}
                            <span>{new Date(dispute.createdAt).toLocaleDateString('fr-FR')}</span>
                            {dispute.resolution && (
                              <span className="text-green-600 font-semibold">
                                {RESOLUTION_LABELS[dispute.resolution] ?? dispute.resolution}
                              </span>
                            )}
                          </div>

                          {dispute.adminNotes && (
                            <div className="mt-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                              <p className="text-xs font-bold text-blue-700 mb-1">Note de l'administrateur</p>
                              <p className="text-xs text-blue-600">{dispute.adminNotes}</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Bouton historique */}
                      <button
                        onClick={() => toggleExpand(dispute.id)}
                        className="mt-4 w-full flex items-center justify-between px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors text-sm font-bold text-slate-600"
                      >
                        <span className="flex items-center gap-2">
                          <Scale size={15} className="text-slate-400" />
                          Historique des transactions &amp; recevabilité
                        </span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown size={16} className="text-slate-400" />
                        </motion.span>
                      </button>
                    </div>

                    {/* ── Panneau historique expandable ── */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="history"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden border-t border-slate-100"
                        >
                          <div className="px-6 pb-6">
                            {isLoadingDet ? (
                              <div className="flex items-center justify-center py-8 gap-3 text-slate-400">
                                <Loader2 className="animate-spin" size={20} />
                                <span className="text-sm">Chargement de l'historique…</span>
                              </div>
                            ) : det ? (
                              <TransactionHistory detail={det} />
                            ) : (
                              <p className="text-sm text-slate-400 py-4 text-center">Historique indisponible</p>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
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

export default ClientDisputes;
