import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Loader2, CheckCircle2, Search, ChevronDown } from 'lucide-react';
import { adminService } from '../services/admin.service';
import toast from 'react-hot-toast';

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  OPEN:         { label: 'Ouvert',    cls: 'bg-red-100 text-red-700'       },
  UNDER_REVIEW: { label: 'En examen', cls: 'bg-yellow-100 text-yellow-700' },
  RESOLVED:     { label: 'Résolu',    cls: 'bg-green-100 text-green-700'   },
  CLOSED:       { label: 'Fermé',     cls: 'bg-slate-100 text-slate-500'   },
};

const RESOLUTIONS = [
  { value: 'REFUND_CLIENT',    label: 'Rembourser le client' },
  { value: 'RELEASE_PROVIDER', label: 'Libérer les fonds (prestataire)' },
  { value: 'PARTIAL_REFUND',   label: 'Remboursement partiel' },
];

interface ResolveState {
  disputeId: string;
  resolution: string;
  adminNotes: string;
  refundAmount: string;
}

const AdminDisputes = () => {
  const [disputes, setDisputes]     = useState<any[]>([]);
  const [loading, setLoading]       = useState(true);
  const [search, setSearch]         = useState('');
  const [filter, setFilter]         = useState('all');
  const [resolving, setResolving]   = useState<ResolveState | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    adminService.getDisputes()
      .then(setDisputes)
      .catch(() => toast.error('Erreur de chargement'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleReview = async (id: string) => {
    try {
      await adminService.reviewDispute(id);
      toast.success('Litige passé en examen');
      load();
    } catch { toast.error('Erreur'); }
  };

  const handleResolve = async () => {
    if (!resolving) return;
    setSubmitting(true);
    try {
      await adminService.resolveDispute(
        resolving.disputeId,
        resolving.resolution,
        resolving.adminNotes || undefined,
        resolving.refundAmount ? Number(resolving.refundAmount) : undefined,
      );
      toast.success('Litige résolu');
      setResolving(null);
      load();
    } catch { toast.error('Erreur lors de la résolution'); }
    finally { setSubmitting(false); }
  };

  const filtered = disputes.filter(d => {
    const matchStatus = filter === 'all' || d.status === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || d.reason?.toLowerCase().includes(q) || d.id?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-black text-premium-gray-900">Litiges</h2>
        <p className="text-premium-gray-400 text-sm mt-1">
          {disputes.filter(d => d.status === 'OPEN').length} ouvert(s) · {disputes.filter(d => d.status === 'UNDER_REVIEW').length} en examen
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none"
            placeholder="Rechercher un litige…"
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
          {Object.entries(STATUS_MAP).map(([k, v]) => (
            <option key={k} value={k}>{v.label}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="animate-spin text-premium-orange" size={36} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-100 p-16 text-center">
          <CheckCircle2 className="mx-auto mb-4 text-green-300" size={40} />
          <p className="text-slate-500 font-medium">Aucun litige trouvé</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(dispute => {
            const st = STATUS_MAP[dispute.status] || STATUS_MAP.CLOSED;
            return (
              <motion.div
                key={dispute.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-slate-100 p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4">
                  <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center text-red-500 shrink-0">
                    <AlertTriangle size={18} />
                  </div>
                  <div className="flex-grow">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-black text-slate-900 text-sm">{dispute.reason}</h3>
                      <span className={`text-xs font-bold px-2 py-1 rounded-lg ${st.cls}`}>{st.label}</span>
                    </div>
                    {dispute.description && (
                      <p className="text-xs text-slate-500 mb-2">{dispute.description}</p>
                    )}
                    <div className="flex flex-wrap gap-4 text-xs text-slate-400">
                      <span>Commande #{dispute.orderId?.slice(0, 8)}</span>
                      <span>{new Date(dispute.createdAt).toLocaleDateString('fr-FR')}</span>
                      {dispute.resolution && (
                        <span className="text-green-600 font-semibold">Résolution : {dispute.resolution}</span>
                      )}
                    </div>
                    {dispute.adminNotes && (
                      <div className="mt-2 p-2 bg-blue-50 rounded-xl text-xs text-blue-600">{dispute.adminNotes}</div>
                    )}
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    {dispute.status === 'OPEN' && (
                      <button
                        onClick={() => handleReview(dispute.id)}
                        className="text-xs font-bold px-4 py-2 bg-yellow-100 text-yellow-700 rounded-xl hover:bg-yellow-200 transition-colors"
                      >
                        Examiner
                      </button>
                    )}
                    {(dispute.status === 'OPEN' || dispute.status === 'UNDER_REVIEW') && (
                      <button
                        onClick={() => setResolving({ disputeId: dispute.id, resolution: 'REFUND_CLIENT', adminNotes: '', refundAmount: '' })}
                        className="text-xs font-bold px-4 py-2 bg-premium-orange text-white rounded-xl hover:opacity-90 transition-opacity"
                      >
                        Résoudre
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Resolve Modal */}
      <AnimatePresence>
        {resolving && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full"
            >
              <h3 className="text-lg font-black text-slate-900 mb-6">Résoudre le litige</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">Décision</label>
                  <select
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
                    value={resolving.resolution}
                    onChange={e => setResolving({ ...resolving, resolution: e.target.value })}
                  >
                    {RESOLUTIONS.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                  </select>
                </div>
                {resolving.resolution === 'PARTIAL_REFUND' && (
                  <div>
                    <label className="text-sm font-semibold text-slate-700 mb-1 block">Montant remboursé (XOF)</label>
                    <input
                      type="number"
                      className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
                      value={resolving.refundAmount}
                      onChange={e => setResolving({ ...resolving, refundAmount: e.target.value })}
                    />
                  </div>
                )}
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">Notes admin (optionnel)</label>
                  <textarea
                    className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm resize-none"
                    rows={3}
                    placeholder="Explications de la décision…"
                    value={resolving.adminNotes}
                    onChange={e => setResolving({ ...resolving, adminNotes: e.target.value })}
                  />
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setResolving(null)}
                    className="flex-1 py-3 border border-slate-200 rounded-xl text-slate-600 font-bold text-sm"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleResolve}
                    disabled={submitting}
                    className="flex-1 py-3 bg-premium-orange text-white rounded-xl font-bold text-sm disabled:opacity-60"
                  >
                    {submitting ? 'En cours…' : 'Confirmer'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AdminDisputes;
