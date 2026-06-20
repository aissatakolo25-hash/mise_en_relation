import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Star,
  MapPin,
  Clock,
  ShieldCheck,
  MessageSquare,
  Calendar,
  Share2,
  Heart,
  CheckCircle2,
  ChevronRight,
  Briefcase,
  Loader2,
  AlertCircle,
  CreditCard,
  Shield,
  X,
  FileText,
  Send
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProviderById, clearCurrentProvider } from '../store/slices/providerSlice';
import { createOrder, initializePayment } from '../store/slices/orderSlice';
import type { AppDispatch, RootState } from '../store';
import ChatWindow from '../components/chat/ChatWindow';
import api from '../api/axios';
import { getDomainConfig } from '../config/quoteFields';
import type { QuoteField } from '../config/quoteFields';

// ─── Booking Modal ────────────────────────────────────────────────────────────
const BookingModal = ({
  provider,
  onClose,
  onBook,
}: {
  provider: any;
  onClose: () => void;
  onBook: (title: string, description: string, amount: number, deadline?: string) => Promise<void>;
}) => {
  const [title, setTitle]       = useState(`Prestation — ${provider.profession || provider.domain || ''}`);
  const [description, setDesc]  = useState('');
  const [amount, setAmount]     = useState(String(provider.hourlyRate || 0));
  const [deadline, setDeadline] = useState('');
  const [loading, setLoading]   = useState(false);
  const [err, setErr]           = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      await onBook(title, description, Number(amount), deadline || undefined);
    } catch (e: any) {
      setErr(e.message || 'Une erreur est survenue');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl p-5 sm:p-8 max-w-lg w-full max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-5 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
            <Shield className="text-primary-500" size={20} />
            Réserver avec escrow sécurisé
          </h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
            <X size={20} />
          </button>
        </div>
        <p className="text-sm text-slate-500 mb-6 bg-blue-50 border border-blue-100 rounded-2xl p-3">
          Votre paiement sera sécurisé — les fonds ne seront libérés au prestataire qu'après votre confirmation de livraison.
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-1 block">Titre de la prestation</label>
            <input
              className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-semibold text-slate-700 mb-1 block">Description</label>
            <textarea
              className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 resize-none"
              rows={3}
              placeholder="Décrivez votre besoin en détail…"
              value={description}
              onChange={e => setDesc(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">Montant (XOF)</label>
              <input
                type="number"
                min="100"
                className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
                value={amount}
                onChange={e => setAmount(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-700 mb-1 block">Délai (optionnel)</label>
              <input
                type="date"
                className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
              />
            </div>
          </div>
          {err && <p className="text-red-600 text-sm bg-red-50 rounded-xl p-3">{err}</p>}
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-200 rounded-2xl text-slate-600 font-bold">
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-bold disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
              {loading ? 'Initialisation…' : 'Payer maintenant'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ─── Quote Request Modal ──────────────────────────────────────────────────────
const DomainField = ({ field, value, onChange }: { field: QuoteField; value: string; onChange: (v: string) => void }) => {
  const base = "w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 bg-white";
  if (field.type === 'select') {
    return (
      <select className={base} value={value} onChange={e => onChange(e.target.value)} required={field.required}>
        <option value="">— Sélectionner —</option>
        {field.options?.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    );
  }
  if (field.type === 'number') {
    return (
      <div className="flex items-center gap-2">
        <input
          type="number"
          min="0"
          className={base}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={field.placeholder || ''}
          required={field.required}
        />
        {field.unit && <span className="text-sm text-slate-400 shrink-0">{field.unit}</span>}
      </div>
    );
  }
  return (
    <input
      type="text"
      className={base}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={field.placeholder || ''}
      required={field.required}
    />
  );
};

const QuoteRequestModal = ({
  provider,
  onClose,
  onSend,
}: {
  provider: any;
  onClose: () => void;
  onSend: (titre: string, description: string, budget?: number, delai?: string, preferredProvider?: boolean, metadata?: Record<string, string>) => Promise<void>;
}) => {
  const domainConfig = getDomainConfig(provider.domain || provider.profession);

  const [titre, setTitre]                 = useState(`Demande de devis — ${provider.profession || provider.domain || ''}`);
  const [description, setDesc]            = useState('');
  const [budget, setBudget]               = useState('');
  const [delai, setDelai]                 = useState('');
  const [preferredProvider, setPreferred] = useState(false);
  const [metaValues, setMetaValues]       = useState<Record<string, string>>({});
  const [loading, setLoading]             = useState(false);
  const [err, setErr]                     = useState('');
  const [success, setSuccess]             = useState(false);

  const setMeta = (key: string, value: string) =>
    setMetaValues(prev => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErr('');
    try {
      const metadata = Object.keys(metaValues).length > 0 ? metaValues : undefined;
      await onSend(titre, description, budget ? Number(budget) : undefined, delai || undefined, preferredProvider, metadata);
      setSuccess(true);
    } catch (e: any) {
      setErr(e.message || 'Une erreur est survenue');
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-white rounded-3xl shadow-2xl p-5 sm:p-8 max-w-xl w-full max-h-[90dvh] overflow-y-auto"
      >
        <div className="flex items-center justify-between mb-5 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2">
            <FileText className="text-primary-500" size={20} />
            Demande de devis
          </h3>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 text-slate-400">
            <X size={20} />
          </button>
        </div>

        {success ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="text-green-500" size={32} />
            </div>
            <h4 className="text-xl font-black text-slate-900 mb-2">Demande envoyée !</h4>
            <p className="text-slate-500 mb-6">
              {provider.firstName} {provider.lastName} recevra votre demande de devis et vous répondra dans les meilleurs délais.
            </p>
            <button onClick={onClose} className="btn-primary px-8 py-3">
              Fermer
            </button>
          </div>
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-5 bg-amber-50 border border-amber-100 rounded-2xl p-3">
              Renseignez votre besoin en détail pour permettre au prestataire de vous préparer un devis personnalisé.
            </p>

            {/* Sélection prioritaire du prestataire */}
            <label className={`flex items-start gap-3 p-4 rounded-2xl border-2 cursor-pointer transition-all select-none mb-5 ${preferredProvider ? 'border-primary-400 bg-primary-50' : 'border-slate-200 bg-slate-50 hover:border-slate-300'}`}>
              <input
                type="checkbox"
                className="mt-0.5 w-4 h-4 accent-primary-600 shrink-0"
                checked={preferredProvider}
                onChange={e => setPreferred(e.target.checked)}
              />
              <div>
                <p className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <span>⭐</span> Je sélectionne spécifiquement ce prestataire
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {provider.firstName} {provider.lastName} recevra une notification prioritaire indiquant que vous l'avez personnellement choisi.
                </p>
              </div>
            </label>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Objet */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Objet de la demande <span className="text-red-500">*</span></label>
                <input
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
                  value={titre}
                  onChange={e => setTitre(e.target.value)}
                  required
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-semibold text-slate-700 mb-1 block">Description de votre besoin <span className="text-red-500">*</span></label>
                <textarea
                  className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200 resize-none"
                  rows={3}
                  placeholder="Décrivez votre besoin, contexte, attentes…"
                  value={description}
                  onChange={e => setDesc(e.target.value)}
                  required
                />
              </div>

              {/* Champs spécifiques au domaine */}
              {domainConfig && (
                <div className="rounded-2xl border border-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center gap-2">
                    <span className="text-lg">{domainConfig.sectionIcon}</span>
                    <span className="text-sm font-bold text-slate-700">{domainConfig.sectionTitle}</span>
                  </div>
                  <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {domainConfig.fields.map(field => (
                      <div key={field.key} className={field.type === 'text' && !field.unit ? 'sm:col-span-2' : ''}>
                        <label className="text-xs font-semibold text-slate-600 mb-1 block">
                          {field.label}
                          {field.required && <span className="text-red-500 ml-0.5">*</span>}
                        </label>
                        <DomainField
                          field={field}
                          value={metaValues[field.key] || ''}
                          onChange={v => setMeta(field.key, v)}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Budget + Délai */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">Budget estimé (FCFA)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
                    value={budget}
                    onChange={e => setBudget(e.target.value)}
                    placeholder="Optionnel"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold text-slate-700 mb-1 block">Délai souhaité</label>
                  <input
                    type="date"
                    className="w-full border border-slate-200 rounded-2xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-200"
                    value={delai}
                    onChange={e => setDelai(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              {err && <p className="text-red-600 text-sm bg-red-50 rounded-xl p-3">{err}</p>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={onClose} className="flex-1 py-3 border border-slate-200 rounded-2xl text-slate-600 font-bold">
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-2xl font-bold disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                  {loading ? 'Envoi…' : 'Envoyer la demande'}
                </button>
              </div>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
};

// ─── ProviderProfile ──────────────────────────────────────────────────────────
const ProviderProfile = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isQuoteOpen, setIsQuoteOpen] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [requestSent, setRequestSent] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const { currentProvider: provider, loading, error } = useSelector((state: RootState) => state.providers);
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);

  const handleReserver = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (user?.role !== 'client') {
      alert('Seuls les clients peuvent réserver.');
      return;
    }
    setIsBookingOpen(true);
  };

  const handleQuoteRequest = async (titre: string, description: string, budget?: number, delai?: string, preferredProvider?: boolean, metadata?: Record<string, string>) => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (user?.role !== 'client') { alert('Seuls les clients peuvent envoyer une demande.'); return; }
    await api.post('/requests', {
      providerId:        provider?.id,
      titre,
      description,
      budget:            budget            ?? null,
      delai:             delai             ?? null,
      preferredProvider: preferredProvider ?? false,
      metadata:          metadata          ?? null,
    });
  };

  const handleBook = async (title: string, description: string, amount: number, deadline?: string) => {
    if (!id) return;
    // 1. Create order
    const orderResult = await dispatch(createOrder({
      providerId: id,
      title,
      description,
      amount,
      currency: 'XOF',
      ...(deadline ? { deadline } : {}),
    })).unwrap();
    // 2. Initialize CinetPay payment
    const payResult = await dispatch(initializePayment(orderResult.id)).unwrap();
    if (payResult.paymentUrl) {
      window.location.href = payResult.paymentUrl;
    }
    setRequestSent(true);
  };

  useEffect(() => {
    if (id) {
      dispatch(fetchProviderById(id));
      import('../api/axios').then(({ default: api }) => {
        api.get(`/reviews/provider/${id}`)
          .then(res => setReviews(res.data))
          .catch(() => {});
      });
    }
    return () => {
      dispatch(clearCurrentProvider());
    };
  }, [dispatch, id]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-primary-600 mb-4" size={48} />
        <p className="text-slate-500 font-bold tracking-tight">Chargement du profil...</p>
      </div>
    );
  }

  if (error || !provider) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 px-4">
        <div className="bg-white p-12 rounded-[2rem] shadow-xl border border-slate-100 text-center max-w-md">
          <AlertCircle className="text-red-500 mx-auto mb-6" size={48} />
          <h2 className="text-2xl font-black text-slate-900 mb-4">Oups !</h2>
          <p className="text-slate-500 font-medium mb-8">{error || "Nous n'avons pas pu trouver ce prestataire."}</p>
          <Link to="/search" className="btn-primary inline-block py-4 px-8">
            Retour à la recherche
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-28 lg:pb-16 bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-slate-500 mb-8">
          <Link to="/" className="hover:text-primary-600">Accueil</Link>
          <ChevronRight size={14} />
          <Link to="/search" className="hover:text-primary-600">Recherche</Link>
          <ChevronRight size={14} />
          <span className="text-slate-900 font-medium">Profil de {provider.firstName} {provider.lastName}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Profile Info */}
          <div className="lg:col-span-2 space-y-8">
            <section className="bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex flex-col sm:flex-row gap-5 sm:gap-8 items-start">
                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl overflow-hidden shrink-0 ring-4 ring-primary-50">
                  <img src={provider.avatar || 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=400&q=80'} alt={`${provider.firstName} ${provider.lastName}`} className="w-full h-full object-cover" />
                </div>
                <div className="flex-grow">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-2">
                    <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
                      {provider.firstName} {provider.lastName}
                      {provider.isVerified && <CheckCircle2 className="text-primary-500" size={24} />}
                    </h1>
                    <div className="flex items-center gap-2">
                      <button className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-primary-600 transition-colors">
                        <Share2 size={20} />
                      </button>
                      <button className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-pink-500 transition-colors">
                        <Heart size={20} />
                      </button>
                    </div>
                  </div>
                  <p className="text-xl text-slate-500 mb-4">{provider.profession}</p>

                  <div className="flex flex-wrap gap-6 items-center">
                    <div className="flex items-center gap-1">
                      <Star className="text-yellow-400 fill-yellow-400" size={18} />
                      <span className="font-bold text-slate-900">{provider.rating}</span>
                      <span className="text-slate-500 text-sm">({provider.reviewsCount} avis)</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-500">
                      <MapPin size={18} className="text-primary-500" />
                      <span>{provider.city}</span>
                    </div>
                    <div className="flex items-center gap-1 text-slate-500">
                      <Briefcase size={18} className="text-primary-500" />
                      <span>Expérimenté</span>
                    </div>
                  </div>
                </div>
              </div>

              <hr className="my-8 border-slate-100" />

              <div>
                <h3 className="text-xl font-bold text-slate-900 mb-4">À propos</h3>
                <p className="text-slate-600 leading-relaxed">
                  {provider.bio || "Ce prestataire n'a pas encore rempli sa biographie."}
                </p>
              </div>
            </section>

            {/* Portfolio Section */}
            {provider.portfolioItems && provider.portfolioItems.length > 0 && (
              <section className="bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-slate-900">Réalisations récentes</h3>
                  <button className="text-primary-600 font-bold text-sm">Voir tout</button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 sm:gap-4">
                  {provider.portfolioItems.map((img, i) => (
                    <motion.div
                      key={i}
                      whileHover={{ scale: 1.05 }}
                      className="aspect-square rounded-2xl overflow-hidden cursor-pointer"
                    >
                      <img src={img} alt={`Réalisation ${i}`} className="w-full h-full object-cover" />
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            <section className="bg-white p-5 sm:p-8 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold text-slate-900 mb-8">
                Avis clients ({reviews.length})
              </h3>
              {reviews.length === 0 ? (
                <p className="text-slate-400 italic text-center py-6">Aucun avis pour le moment.</p>
              ) : (
                <div className="space-y-8">
                  {reviews.map((review) => (
                    <div key={review.id} className="pb-8 border-b border-slate-100 last:border-0 last:pb-0">
                      <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-400">
                            C
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">Client vérifié</p>
                            <p className="text-xs text-slate-400">
                              {new Date(review.cree_le).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star
                              key={s}
                              size={14}
                              className={s <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-slate-600 italic">"{review.comment}"</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white p-5 sm:p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 sticky top-24">
              <div className="mb-6">
                <span className="text-slate-500 text-sm">À partir de</span>
                <p className="text-3xl font-bold text-slate-900">{provider.hourlyRate.toLocaleString()} FCFA</p>
              </div>

              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl text-slate-700">
                  <Clock size={20} className="text-primary-500" />
                  <div className="text-sm">
                    <p className="font-bold">Temps de réponse</p>
                    <p className="text-slate-500">Moins de 15 minutes</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-2xl text-slate-700">
                  <ShieldCheck size={20} className="text-green-500" />
                  <div className="text-sm">
                    <p className="font-bold">Garantie ServiceHub</p>
                    <p className="text-slate-500">Paiement sécurisé et vérifié</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {requestSent ? (
                  <div className="w-full py-4 bg-green-50 text-green-700 border border-green-200 rounded-2xl text-center font-bold flex items-center justify-center gap-2">
                    <CheckCircle2 size={20} />
                    Demande envoyée !
                  </div>
                ) : (
                  <button
                    onClick={handleReserver}
                    className="btn-primary w-full py-4 text-lg font-bold flex items-center justify-center gap-2"
                  >
                    <Calendar size={20} />
                    Réserver maintenant
                  </button>
                )}
                <button
                  onClick={() => {
                    if (!isAuthenticated) { navigate('/login'); return; }
                    if (user?.role !== 'client') { alert('Seuls les clients peuvent envoyer une demande.'); return; }
                    setIsQuoteOpen(true);
                  }}
                  className="btn-secondary w-full py-4 text-lg font-bold flex items-center justify-center gap-2"
                >
                  <FileText size={20} />
                  Demander un devis
                </button>
              </div>

              <p className="text-center text-xs text-slate-400 mt-6">
                Vous ne serez débité qu'une fois le service validé.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Booking Bar */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 p-4 shadow-2xl shadow-black/10">
        <div className="flex items-center gap-4">
          <div className="shrink-0">
            <span className="text-slate-500 text-xs block">À partir de</span>
            <p className="text-lg font-black text-slate-900">{provider.hourlyRate.toLocaleString()} <span className="text-xs text-slate-400">FCFA</span></p>
          </div>
          {requestSent ? (
            <div className="flex-1 py-3 bg-green-50 text-green-700 border border-green-200 rounded-2xl text-center font-bold text-sm flex items-center justify-center gap-2">
              <CheckCircle2 size={18} />
              Demande envoyée !
            </div>
          ) : (
            <>
              <button
                onClick={handleReserver}
                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-black py-3 px-6 rounded-2xl transition-all flex items-center justify-center gap-2 text-sm shadow-lg shadow-primary-500/25"
              >
                <Calendar size={16} />
                Réserver
              </button>
              <button
                onClick={() => {
                  if (!isAuthenticated) { navigate('/login'); return; }
                  if (user?.role !== 'client') { alert('Seuls les clients peuvent envoyer une demande.'); return; }
                  setIsQuoteOpen(true);
                }}
                className="shrink-0 bg-slate-100 hover:bg-slate-200 text-slate-700 font-black py-3 px-4 rounded-2xl transition-all"
                title="Demander un devis"
              >
                <FileText size={18} />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Modals */}
      <ChatWindow
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        providerId={provider.userId ?? id ?? ''}
        providerName={`${provider.firstName} ${provider.lastName}`}
        providerAvatar={provider.avatar}
      />
      <AnimatePresence>
        {isBookingOpen && provider && (
          <BookingModal
            provider={provider}
            onClose={() => setIsBookingOpen(false)}
            onBook={handleBook}
          />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {isQuoteOpen && provider && (
          <QuoteRequestModal
            provider={provider}
            onClose={() => setIsQuoteOpen(false)}
            onSend={handleQuoteRequest}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProviderProfile;
