import { useEffect, useState } from 'react';
import {
  FileText, CheckCircle2, XCircle, Clock, ArrowLeft,
  Mail, Phone, Calendar, DollarSign, MessageSquare,
  Loader2, Sparkles, BadgeCheck, ChevronDown, ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import api from '../../api/axios';
import { getDomainConfig } from '../../config/quoteFields';

const STATUS_CONFIG = {
  PENDING:  { label: 'En attente',  cls: 'bg-amber-100 text-amber-700 border-amber-200',  dot: 'bg-amber-500' },
  ACCEPTED: { label: 'Accepté',     cls: 'bg-green-100 text-green-700 border-green-200',  dot: 'bg-green-500' },
  REJECTED: { label: 'Refusé',      cls: 'bg-red-100 text-red-700 border-red-200',        dot: 'bg-red-500' },
};

// ─── Bloc infos métier ────────────────────────────────────────────────────────
const MetadataBlock = ({ metadata, domain }: { metadata: Record<string, string>; domain?: string }) => {
  const [expanded, setExpanded] = useState(true);
  const domainConfig = getDomainConfig(domain);

  const entries = Object.entries(metadata).filter(([, v]) => v && v.trim() !== '');
  if (entries.length === 0) return null;

  // Build a label map from the domain config if available
  const labelMap: Record<string, string> = {};
  if (domainConfig) {
    domainConfig.fields.forEach(f => { labelMap[f.key] = f.label; });
  }

  return (
    <div className="mt-4 rounded-2xl border border-slate-200 overflow-hidden">
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-4 py-3 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
      >
        <span className="flex items-center gap-2 text-sm font-bold text-slate-700">
          <span className="text-base">{domainConfig?.sectionIcon || '📋'}</span>
          {domainConfig?.sectionTitle || 'Informations spécifiques'}
        </span>
        {expanded ? <ChevronUp size={15} className="text-slate-400" /> : <ChevronDown size={15} className="text-slate-400" />}
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {entries.map(([key, value]) => {
                const label = labelMap[key] || key;
                return (
                  <div key={key} className="flex flex-col gap-0.5">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</span>
                    <span className="text-sm font-bold text-slate-800">{value}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── ProviderDevis ────────────────────────────────────────────────────────────
const ProviderDevis = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState<'ALL' | 'PENDING' | 'ACCEPTED' | 'REJECTED'>('ALL');
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    api.get('/requests/my-requests')
      .then(res => setRequests(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleStatus = async (id: string, status: 'ACCEPTED' | 'REJECTED') => {
    setUpdating(id);
    try {
      const res = await api.patch(`/requests/${id}/status`, { status });
      setRequests(prev => prev.map(r => r.id === id ? { ...r, status: res.data.status } : r));
    } catch {
      /* silently ignore */
    } finally {
      setUpdating(null);
    }
  };

  const filtered = filter === 'ALL' ? requests : requests.filter(r => r.status === filter);
  const pendingCount = requests.filter(r => r.status === 'PENDING').length;

  return (
    <div className="min-h-screen bg-slate-50 pt-16">
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Link to="/provider/dashboard" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-primary-600 transition-colors">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <FileText size={22} className="text-primary-600" />
                Demandes de devis
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                {user?.firstName} {user?.lastName} · {requests.length} demande{requests.length !== 1 ? 's' : ''} reçue{requests.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {pendingCount > 0 && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 px-4 py-2 rounded-2xl text-sm font-bold">
              <Clock size={16} />
              {pendingCount} en attente de réponse
            </div>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {(['ALL', 'PENDING', 'ACCEPTED', 'REJECTED'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-bold transition-all ${
                filter === f
                  ? 'bg-primary-600 text-white shadow-md shadow-primary-500/25'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-primary-300'
              }`}
            >
              {f === 'ALL'      ? `Tout (${requests.length})` :
               f === 'PENDING'  ? `En attente (${requests.filter(r => r.status === 'PENDING').length})` :
               f === 'ACCEPTED' ? `Acceptés (${requests.filter(r => r.status === 'ACCEPTED').length})` :
               `Refusés (${requests.filter(r => r.status === 'REJECTED').length})`}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 size={40} className="animate-spin text-primary-500 mb-4" />
            <p className="text-slate-500 font-medium">Chargement des demandes…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText size={28} className="text-slate-300" />
            </div>
            <p className="text-slate-400 font-medium text-lg">Aucune demande{filter !== 'ALL' ? ` ${STATUS_CONFIG[filter as keyof typeof STATUS_CONFIG]?.label.toLowerCase()}` : ''}</p>
            <p className="text-slate-400 text-sm mt-1">Les demandes de devis des clients apparaîtront ici.</p>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-4">
              {filtered.map((req, i) => {
                const status = STATUS_CONFIG[req.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.PENDING;
                const client = req.client;
                const isPending = req.status === 'PENDING';
                const isPreferred = req.preferredProvider;
                const providerDomain = user?.domain || req.providerDomain;

                return (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ delay: i * 0.04 }}
                    className={`bg-white rounded-3xl border shadow-sm overflow-hidden transition-shadow hover:shadow-md ${
                      isPreferred && isPending ? 'border-primary-300 ring-2 ring-primary-100' : 'border-slate-100'
                    }`}
                  >
                    {/* Bandeau "sélection personnelle" */}
                    {isPreferred && (
                      <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-5 py-2.5 flex items-center gap-2.5">
                        <Sparkles size={15} className="text-white/90" />
                        <p className="text-white text-sm font-bold">
                          Ce client vous a personnellement sélectionné
                        </p>
                        <BadgeCheck size={15} className="text-white/90 ml-auto" />
                      </div>
                    )}

                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">

                        {/* Infos client */}
                        <div className="flex items-center gap-3 shrink-0">
                          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center font-black text-primary-700 text-lg">
                            {client?.firstName?.[0] || '?'}{client?.lastName?.[0] || ''}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 text-sm">
                              {client?.firstName} {client?.lastName}
                            </p>
                            {client?.email && (
                              <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                                <Mail size={11} />
                                {client.email}
                              </p>
                            )}
                            {client?.phone && (
                              <p className="text-xs text-slate-500 flex items-center gap-1">
                                <Phone size={11} />
                                {client.phone}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Séparateur vertical (desktop) */}
                        <div className="hidden sm:block w-px bg-slate-100 self-stretch mx-1" />

                        {/* Corps de la demande */}
                        <div className="flex-grow min-w-0">
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <h3 className="font-black text-slate-900 text-base leading-tight">{req.titre}</h3>
                            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${status.cls}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                              {status.label}
                            </span>
                          </div>

                          <p className="text-sm text-slate-600 leading-relaxed mb-3 line-clamp-3">
                            {req.description}
                          </p>

                          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                            {req.budget && (
                              <span className="flex items-center gap-1 bg-green-50 text-green-700 px-2.5 py-1 rounded-lg font-bold border border-green-100">
                                <DollarSign size={12} />
                                Budget : {Number(req.budget).toLocaleString()} FCFA
                              </span>
                            )}
                            {req.delai && (
                              <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-bold border border-blue-100">
                                <Calendar size={12} />
                                Délai : {new Date(req.delai).toLocaleDateString('fr-FR')}
                              </span>
                            )}
                            <span className="flex items-center gap-1 bg-slate-50 text-slate-500 px-2.5 py-1 rounded-lg border border-slate-100">
                              <Clock size={12} />
                              {new Date(req.cree_le || req.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                            </span>
                          </div>

                          {/* Champs métier spécifiques */}
                          {req.metadata && typeof req.metadata === 'object' && Object.keys(req.metadata).length > 0 && (
                            <MetadataBlock metadata={req.metadata} domain={providerDomain} />
                          )}
                        </div>
                      </div>

                      {/* Actions (seulement si PENDING) */}
                      {isPending && (
                        <div className="mt-5 pt-5 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                          <div className="flex-grow text-xs text-slate-400 flex items-center gap-1.5">
                            <MessageSquare size={13} />
                            Répondez pour informer le client de votre disponibilité
                          </div>
                          <div className="flex gap-3 shrink-0">
                            <button
                              onClick={() => handleStatus(req.id, 'REJECTED')}
                              disabled={!!updating}
                              className="flex items-center gap-1.5 px-4 py-2 border border-red-200 text-red-600 rounded-xl text-sm font-bold hover:bg-red-50 transition-colors disabled:opacity-50"
                            >
                              {updating === req.id ? <Loader2 size={14} className="animate-spin" /> : <XCircle size={14} />}
                              Décliner
                            </button>
                            <button
                              onClick={() => handleStatus(req.id, 'ACCEPTED')}
                              disabled={!!updating}
                              className="flex items-center gap-1.5 px-5 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-bold transition-colors disabled:opacity-50 shadow-sm shadow-primary-500/25"
                            >
                              {updating === req.id ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                              Accepter
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Message si ACCEPTED */}
                      {req.status === 'ACCEPTED' && (
                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center gap-2 text-green-600 text-sm font-medium">
                          <CheckCircle2 size={16} />
                          Vous avez accepté cette demande — contactez le client pour convenir des détails.
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default ProviderDevis;
