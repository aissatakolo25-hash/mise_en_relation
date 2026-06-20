import { useEffect, useState } from 'react';
import {
  FileText, CheckCircle2, XCircle, Clock, Star,
  ArrowLeft, MapPin, Calendar, DollarSign, Sparkles,
  Loader2, BadgeCheck, ChevronRight, ChevronDown, ChevronUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import api from '../../api/axios';
import { getDomainConfig } from '../../config/quoteFields';

const STATUS_CONFIG = {
  PENDING:  { label: 'En attente de réponse', cls: 'bg-amber-100 text-amber-700 border-amber-200',  dot: 'bg-amber-500',  icon: Clock },
  ACCEPTED: { label: 'Accepté',               cls: 'bg-green-100 text-green-700 border-green-200',  dot: 'bg-green-500',  icon: CheckCircle2 },
  REJECTED: { label: 'Refusé',                cls: 'bg-red-100 text-red-700 border-red-200',        dot: 'bg-red-500',    icon: XCircle },
};

// ─── Bloc infos métier (côté client) ─────────────────────────────────────────
const MetadataSummary = ({ metadata, domain }: { metadata: Record<string, string>; domain?: string }) => {
  const [expanded, setExpanded] = useState(false);
  const domainConfig = getDomainConfig(domain);

  const entries = Object.entries(metadata).filter(([, v]) => v && v.trim() !== '');
  if (entries.length === 0) return null;

  const labelMap: Record<string, string> = {};
  if (domainConfig) domainConfig.fields.forEach(f => { labelMap[f.key] = f.label; });

  const preview = entries.slice(0, 2);

  return (
    <div className="mt-3 rounded-xl border border-slate-100 overflow-hidden bg-slate-50">
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-3 py-2 hover:bg-slate-100 transition-colors text-left"
      >
        <span className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
          <span>{domainConfig?.sectionIcon || '📋'}</span>
          {expanded ? 'Infos fournies' : (
            <span>
              {preview.map(([k, v]) => `${labelMap[k] || k} : ${v}`).join(' · ')}
              {entries.length > 2 && ` · +${entries.length - 2}`}
            </span>
          )}
        </span>
        {expanded ? <ChevronUp size={13} className="text-slate-400" /> : <ChevronDown size={13} className="text-slate-400" />}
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
            <div className="px-3 pb-3 grid grid-cols-2 gap-2 pt-1">
              {entries.map(([key, value]) => (
                <div key={key} className="flex flex-col gap-0.5">
                  <span className="text-xs text-slate-400">{labelMap[key] || key}</span>
                  <span className="text-xs font-bold text-slate-700">{value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── ClientDevis ──────────────────────────────────────────────────────────────
const ClientDevis = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [filter, setFilter]     = useState<'ALL' | 'PENDING' | 'ACCEPTED' | 'REJECTED'>('ALL');

  useEffect(() => {
    api.get('/requests/my-sent-requests')
      .then(res => setRequests(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL' ? requests : requests.filter(r => r.status === filter);

  const counts = {
    ALL:      requests.length,
    PENDING:  requests.filter(r => r.status === 'PENDING').length,
    ACCEPTED: requests.filter(r => r.status === 'ACCEPTED').length,
    REJECTED: requests.filter(r => r.status === 'REJECTED').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 pt-16">
      <div className="max-w-4xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <Link to="/client/dashboard" className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-primary-600 transition-colors">
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <FileText size={22} className="text-primary-600" />
                Mes devis envoyés
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">
                {user?.firstName} {user?.lastName} · {requests.length} demande{requests.length !== 1 ? 's' : ''} envoyée{requests.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {counts.ACCEPTED > 0 && (
            <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-2xl text-sm font-bold">
              <CheckCircle2 size={16} />
              {counts.ACCEPTED} accepté{counts.ACCEPTED > 1 ? 's' : ''} — prêt à réserver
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
              {f === 'ALL'      ? `Tout (${counts.ALL})` :
               f === 'PENDING'  ? `En attente (${counts.PENDING})` :
               f === 'ACCEPTED' ? `Acceptés (${counts.ACCEPTED})` :
               `Refusés (${counts.REJECTED})`}
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24">
            <Loader2 size={40} className="animate-spin text-primary-500 mb-4" />
            <p className="text-slate-500 font-medium">Chargement de vos demandes…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FileText size={28} className="text-slate-300" />
            </div>
            <p className="text-slate-400 font-medium text-lg">
              {filter === 'ALL' ? 'Aucune demande envoyée' : `Aucun devis ${STATUS_CONFIG[filter as keyof typeof STATUS_CONFIG]?.label.toLowerCase()}`}
            </p>
            {filter === 'ALL' && (
              <Link to="/search" className="inline-flex items-center gap-1.5 mt-4 text-primary-600 font-bold text-sm hover:underline">
                Trouver un prestataire <ChevronRight size={14} />
              </Link>
            )}
          </div>
        ) : (
          <AnimatePresence mode="popLayout">
            <div className="space-y-4">
              {filtered.map((req, i) => {
                const status = STATUS_CONFIG[req.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.PENDING;
                const provider = req.Provider;
                const StatusIcon = status.icon;

                return (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ delay: i * 0.04 }}
                    className={`bg-white rounded-3xl border shadow-sm overflow-hidden transition-shadow hover:shadow-md ${
                      req.status === 'ACCEPTED' ? 'border-green-200 ring-1 ring-green-100' : 'border-slate-100'
                    }`}
                  >
                    {/* Bandeau "sélection personnelle" */}
                    {req.preferredProvider && (
                      <div className="bg-gradient-to-r from-primary-600 to-primary-500 px-5 py-2.5 flex items-center gap-2.5">
                        <Sparkles size={15} className="text-white/90" />
                        <p className="text-white text-sm font-bold">
                          Vous avez spécifiquement sélectionné ce prestataire
                        </p>
                      </div>
                    )}

                    <div className="p-5 sm:p-6">
                      <div className="flex flex-col sm:flex-row sm:items-start gap-4">

                        {/* Avatar prestataire */}
                        <Link to={provider ? `/provider/${provider.id}` : '#'} className="shrink-0 group">
                          <div className="relative w-14 h-14 rounded-2xl overflow-hidden ring-2 ring-slate-100 group-hover:ring-primary-200 transition-all">
                            {provider?.avatar ? (
                              <img src={provider.avatar} alt={`${provider.firstName} ${provider.lastName}`} className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center font-black text-slate-500 text-lg">
                                {provider?.firstName?.[0] || '?'}{provider?.lastName?.[0] || ''}
                              </div>
                            )}
                          </div>
                        </Link>

                        {/* Corps */}
                        <div className="flex-grow min-w-0">
                          <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                            <div>
                              <h3 className="font-black text-slate-900 text-base leading-tight">{req.titre}</h3>
                              {provider && (
                                <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-0.5">
                                  <span className="font-medium text-slate-700">
                                    {provider.firstName} {provider.lastName}
                                  </span>
                                  {provider.isVerified && <BadgeCheck size={13} className="text-primary-500" />}
                                  {provider.domain && (
                                    <>
                                      <span className="text-slate-300">·</span>
                                      <span>{provider.domain}</span>
                                    </>
                                  )}
                                </p>
                              )}
                            </div>
                            <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border shrink-0 ${status.cls}`}>
                              <StatusIcon size={11} />
                              {status.label}
                            </span>
                          </div>

                          {provider?.city && (
                            <p className="text-xs text-slate-400 flex items-center gap-1 mb-2">
                              <MapPin size={11} />
                              {provider.city}
                              {provider.averageRating > 0 && (
                                <>
                                  <span className="text-slate-200 mx-1">·</span>
                                  <Star size={11} className="text-yellow-400 fill-yellow-400" />
                                  <span>{Number(provider.averageRating).toFixed(1)}</span>
                                </>
                              )}
                            </p>
                          )}

                          <p className="text-sm text-slate-600 leading-relaxed mb-3 line-clamp-2">
                            {req.description}
                          </p>

                          <div className="flex flex-wrap gap-2 text-xs">
                            {req.budget && (
                              <span className="flex items-center gap-1 bg-green-50 text-green-700 px-2.5 py-1 rounded-lg font-bold border border-green-100">
                                <DollarSign size={11} />
                                Budget : {Number(req.budget).toLocaleString()} FCFA
                              </span>
                            )}
                            {req.delai && (
                              <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2.5 py-1 rounded-lg font-bold border border-blue-100">
                                <Calendar size={11} />
                                Délai : {new Date(req.delai).toLocaleDateString('fr-FR')}
                              </span>
                            )}
                            <span className="flex items-center gap-1 bg-slate-50 text-slate-400 px-2.5 py-1 rounded-lg border border-slate-100">
                              <Clock size={11} />
                              Envoyé le {new Date(req.cree_le || req.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                            </span>
                          </div>

                          {/* Résumé des champs métier */}
                          {req.metadata && typeof req.metadata === 'object' && Object.keys(req.metadata).length > 0 && (
                            <MetadataSummary metadata={req.metadata} domain={provider?.domain} />
                          )}
                        </div>
                      </div>

                      {/* CTA si accepté */}
                      {req.status === 'ACCEPTED' && provider && (
                        <div className="mt-5 pt-5 border-t border-green-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                          <p className="text-sm text-green-700 font-medium flex items-center gap-2">
                            <CheckCircle2 size={16} className="text-green-500" />
                            Le prestataire a accepté votre demande — vous pouvez passer à la réservation.
                          </p>
                          <Link
                            to={`/provider/${provider.id}`}
                            className="shrink-0 flex items-center gap-1.5 px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl text-sm font-bold transition-colors shadow-sm shadow-primary-500/25"
                          >
                            Réserver maintenant
                            <ChevronRight size={14} />
                          </Link>
                        </div>
                      )}

                      {/* Message si refusé */}
                      {req.status === 'REJECTED' && (
                        <div className="mt-4 pt-4 border-t border-red-50 flex items-center justify-between gap-3">
                          <p className="text-sm text-slate-500 flex items-center gap-2">
                            <XCircle size={15} className="text-red-400 shrink-0" />
                            Ce prestataire n'est pas disponible pour votre demande.
                          </p>
                          <Link to="/search" className="shrink-0 text-primary-600 text-sm font-bold hover:underline flex items-center gap-1">
                            Chercher un autre <ChevronRight size={13} />
                          </Link>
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

export default ClientDevis;
