import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Filter,
  UserPlus,
  CheckCircle,
  XCircle,
  Ban,
  Star,
  Mail,
  MapPin,
  Loader2,
  X,
  Eye,
  EyeOff,
  Phone,
  Briefcase,
  User,
  Lock,
  FileText,
  Building2,
  Crown,
  CalendarClock,
  LayoutGrid,
  List,
  Download,
  ChevronDown,
  Trash2,
  BadgeCheck
} from 'lucide-react';
import { adminService } from '../services/admin.service';
import { toast } from 'react-hot-toast';

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  domain: '',
  bio: '',
  neighborhood: '',
  city: '',
};

const INITIAL_PREMIUM_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  phone: '',
  domain: '',
  bio: '',
  neighborhood: '',
  city: '',
  subscriptionType: 'monthly' as 'monthly' | 'yearly',
};

const SERVICE_DOMAINS = [
  'Plomberie',
  'Électricité',
  'Menuiserie',
  'Peinture',
  'Climatisation',
  'Jardinage',
  'Nettoyage',
  'Déménagement',
  'Informatique',
  'Mécanique',
  'Maçonnerie',
  'Carrelage',
  'Serrurerie',
  'Vitrerie',
  'Autre',
];

// ─── Sélecteur de statut prestataire ────────────────────────────────────────
const PROVIDER_STATUSES = [
  { value: 'pending',  label: 'En attente', cls: 'bg-amber-100 text-amber-700 border border-amber-200', dot: 'bg-amber-400' },
  { value: 'accepted', label: 'Acceptée',   cls: 'bg-green-100 text-green-700 border border-green-200', dot: 'bg-green-500' },
  { value: 'refused',  label: 'Refusée',    cls: 'bg-red-100 text-red-700 border border-red-200',       dot: 'bg-red-500'   },
] as const;

type ProviderStatusValue = 'pending' | 'accepted' | 'refused';

function getProviderStatus(provider: any): ProviderStatusValue {
  if (!provider.isVerified) return 'pending';
  if (provider.isSuspended) return 'refused';
  return 'accepted';
}

type ProviderStatusSelectProps = {
  provider: any;
  onAccept: () => Promise<void>;
  onRefuse: () => Promise<void>;
  onUnsuspend: () => Promise<void>;
};

const ProviderStatusSelect = ({ provider, onAccept, onRefuse, onUnsuspend }: ProviderStatusSelectProps) => {
  const [open, setOpen]   = useState(false);
  const [saving, setSaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const current    = getProviderStatus(provider);
  const currentOpt = PROVIDER_STATUSES.find(o => o.value === current)!;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = async (value: ProviderStatusValue) => {
    if (value === current || saving || value === 'pending') { setOpen(false); return; }
    setSaving(true);
    setOpen(false);
    try {
      if (value === 'accepted') {
        if (current === 'refused') await onUnsuspend();
        else await onAccept();
      } else {
        await onRefuse();
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={ref} className="relative inline-block">
      <button
        onClick={() => !saving && setOpen(v => !v)}
        disabled={saving}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all
          ${currentOpt.cls}
          ${saving ? 'opacity-60 cursor-wait' : 'cursor-pointer hover:opacity-80'}`}
        title="Cliquer pour changer le statut"
      >
        {saving
          ? <Loader2 size={10} className="animate-spin" />
          : <span className={`w-1.5 h-1.5 rounded-full ${currentOpt.dot}`} />
        }
        {currentOpt.label}
        {provider.isPremium && current === 'accepted' && (
          <Crown size={9} className="text-premium-orange" />
        )}
        {!saving && (
          <ChevronDown size={11} className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.1 }}
            className="absolute left-0 top-full mt-1.5 z-30 w-44 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden"
          >
            <div className="px-3 py-2 border-b border-slate-100 bg-slate-50">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Changer le statut</p>
            </div>
            {PROVIDER_STATUSES.map(opt => {
              const isDisabled = opt.value === 'pending' && current !== 'pending';
              const isCurrent  = opt.value === current;
              return (
                <button
                  key={opt.value}
                  onClick={() => handleSelect(opt.value)}
                  disabled={isDisabled}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-left transition-colors
                    ${isCurrent ? 'bg-slate-50' : isDisabled ? 'opacity-40 cursor-not-allowed' : 'hover:bg-slate-50'}`}
                >
                  <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-bold ${opt.cls}`}>
                    {isCurrent && <span className={`w-1.5 h-1.5 rounded-full ${opt.dot}`} />}
                    {opt.label}
                  </span>
                  {isCurrent && <span className="text-[10px] text-slate-400 font-medium ml-auto">actuel</span>}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
// ─── Fin Sélecteur de statut ─────────────────────────────────────────────────

const Providers = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');

  const [providers, setProviders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<typeof INITIAL_FORM>>({});

  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [submittingPremium, setSubmittingPremium] = useState(false);
  const [showPremiumPassword, setShowPremiumPassword] = useState(false);
  const [premiumFormData, setPremiumFormData] = useState(INITIAL_PREMIUM_FORM);
  const [premiumErrors, setPremiumErrors] = useState<Partial<typeof INITIAL_PREMIUM_FORM>>({});
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('grid');

  const tabParam = searchParams.get('tab') as 'standard' | 'premium' | 'pending' | null;
  const [activeTab, setActiveTab] = useState<'standard' | 'premium' | 'pending'>(
    tabParam === 'pending' || tabParam === 'premium' || tabParam === 'standard' ? tabParam : 'standard'
  );

  const [showFilterMenu, setShowFilterMenu] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [selectedProvider, setSelectedProvider] = useState<any | null>(null);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    const tab = searchParams.get('tab') as 'standard' | 'premium' | 'pending' | null;
    if (q) setSearchTerm(q);
    if (tab === 'pending' || tab === 'premium' || tab === 'standard') setActiveTab(tab);
    if (q || tab) setSearchParams({}, { replace: true });
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    fetchProviders();
  }, []);

  const fetchProviders = async () => {
    try {
      setLoading(true);
      const data = await adminService.getProviders();
      setProviders(data);
    } catch {
      toast.error('Erreur lors du chargement des prestataires');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedDemoProviders = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      const result = await adminService.seedDemoProviders();
      toast.success(`${result.created} profil(s) importé(s)${result.skipped > 0 ? `, ${result.skipped} déjà existant(s)` : ''}`);
      fetchProviders();
    } catch {
      toast.error('Erreur lors de l\'import des profils démo');
    } finally {
      setSeeding(false);
    }
  };

  const matchesSearch = (p: any) =>
    `${p.firstName} ${p.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.User?.email && p.User.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (p.domain || '').toLowerCase().includes(searchTerm.toLowerCase());

  const standardProviders = providers.filter(p => !p.isPremium && p.isVerified && matchesSearch(p));
  const premiumProviders = providers.filter(p => p.isPremium && p.isVerified && matchesSearch(p));
  const pendingProviders = providers.filter(p => !p.isVerified && matchesSearch(p));

  const baseProviders =
    activeTab === 'standard' ? standardProviders :
    activeTab === 'premium' ? premiumProviders :
    pendingProviders;

  const filteredProviders = activeTab === 'pending'
    ? baseProviders
    : baseProviders.filter(p =>
        statusFilter === 'all' ? true :
        statusFilter === 'suspended' ? p.isSuspended :
        !p.isSuspended
      );

  const handleVerify = async (id: string, name: string) => {
    try {
      await adminService.verifyProvider(id);
      const target = providers.find(p => p.id === id);
      setProviders(prev => prev.map(p => p.id === id ? { ...p, isVerified: true } : p));
      if (activeTab === 'pending') {
        setActiveTab(target?.isPremium ? 'premium' : 'standard');
        toast.success(`${name} accepté avec succès`);
      } else {
        toast.success(`${name} vérifié avec succès`);
      }
    } catch {
      toast.error('Erreur lors de la vérification');
    }
  };

  const handleSuspend = async (id: string, name: string, isSuspended: boolean) => {
    try {
      await adminService.suspendProvider(id);
      setProviders(prev => prev.map(p => p.id === id ? { ...p, isSuspended: !isSuspended } : p));
      toast.success(isSuspended ? `${name} réactivé` : `${name} suspendu`);
    } catch {
      toast.error('Erreur lors de la suspension');
    }
  };

  const handleTogglePremium = async (id: string, name: string, isPremium: boolean) => {
    try {
      await adminService.togglePremiumProvider(id);
      setProviders(prev => prev.map(p => p.id === id ? { ...p, isPremium: !isPremium } : p));
      if (selectedProvider?.id === id) {
        setSelectedProvider((prev: any) => prev ? { ...prev, isPremium: !isPremium } : null);
      }
      toast.success(isPremium ? `${name} passé en Standard` : `${name} passé en Premium`);
    } catch {
      toast.error('Erreur lors du changement de statut premium');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Supprimer le prestataire ${name} ?`)) return;
    try {
      await adminService.deleteProviderById(id);
      setProviders(prev => prev.filter(p => p.id !== id));
      toast.success(`${name} supprimé`);
    } catch {
      toast.error('Erreur lors de la suppression');
    }
  };

  const validate = () => {
    const newErrors: Partial<typeof INITIAL_FORM> = {};
    if (!formData.firstName.trim()) newErrors.firstName = 'Prénom requis';
    if (!formData.lastName.trim()) newErrors.lastName = 'Nom requis';
    if (!formData.email.trim()) newErrors.email = 'Email requis';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Email invalide';
    if (!formData.password) newErrors.password = 'Mot de passe requis';
    else if (formData.password.length < 6) newErrors.password = 'Minimum 6 caractères';
    if (!formData.domain) newErrors.domain = 'Domaine requis';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name as keyof typeof INITIAL_FORM]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    try {
      setSubmitting(true);
      const newProvider = await adminService.createProvider(formData);
      // L'admin crée directement le prestataire — auto-vérifié
      try { await adminService.verifyProvider(newProvider.id); } catch {}
      setProviders(prev => [...prev, { ...newProvider, isVerified: true }]);
      setShowModal(false);
      setFormData(INITIAL_FORM);
      setErrors({});
      toast.success(`${formData.firstName} ${formData.lastName} ajouté et vérifié avec succès`);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Erreur lors de la création du prestataire';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const closeModal = () => {
    if (submitting) return;
    setShowModal(false);
    setFormData(INITIAL_FORM);
    setErrors({});
    setShowPassword(false);
  };

  const handlePremiumChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPremiumFormData(prev => ({ ...prev, [name]: value }));
    if (premiumErrors[name as keyof typeof INITIAL_PREMIUM_FORM]) {
      setPremiumErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validatePremium = () => {
    const newErrors: Partial<typeof INITIAL_PREMIUM_FORM> = {};
    if (!premiumFormData.firstName.trim()) newErrors.firstName = 'Prénom requis';
    if (!premiumFormData.lastName.trim()) newErrors.lastName = 'Nom requis';
    if (!premiumFormData.email.trim()) newErrors.email = 'Email requis';
    else if (!/\S+@\S+\.\S+/.test(premiumFormData.email)) newErrors.email = 'Email invalide';
    if (!premiumFormData.password) newErrors.password = 'Mot de passe requis';
    else if (premiumFormData.password.length < 6) newErrors.password = 'Minimum 6 caractères';
    if (!premiumFormData.domain) newErrors.domain = 'Domaine requis';
    setPremiumErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePremiumSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validatePremium()) return;

    const isAlreadyPremium = providers.some(p =>
      (p.User?.email ?? '').toLowerCase() === premiumFormData.email.toLowerCase() &&
      (p.subscription?.plan ?? '').toLowerCase() === 'premium'
    );

    if (isAlreadyPremium) {
      setPremiumErrors(prev => ({ ...prev, email: 'Ce prestataire a déjà un abonnement premium actif' }));
      return;
    }

    try {
      setSubmittingPremium(true);
      const newProvider = await adminService.createPremiumProvider(premiumFormData);
      // L'admin crée directement le prestataire — auto-vérifié
      try { await adminService.verifyProvider(newProvider.id); } catch {}
      setProviders(prev => [...prev, { ...newProvider, isVerified: true }]);
      setShowPremiumModal(false);
      setPremiumFormData(INITIAL_PREMIUM_FORM);
      setPremiumErrors({});
      toast.success(`${premiumFormData.firstName} ${premiumFormData.lastName} ajouté et vérifié avec abonnement premium`);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Erreur lors de la création du prestataire premium';
      toast.error(msg);
    } finally {
      setSubmittingPremium(false);
    }
  };

  const closePremiumModal = () => {
    if (submittingPremium) return;
    setShowPremiumModal(false);
    setPremiumFormData(INITIAL_PREMIUM_FORM);
    setPremiumErrors({});
    setShowPremiumPassword(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-premium-black">Gestion des Prestataires</h1>
          <p className="text-premium-gray-500">Gérez et modérez les professionnels de la plateforme.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleSeedDemoProviders}
            disabled={seeding}
            className="flex items-center gap-2 px-4 py-2.5 border border-dashed border-premium-gray-300 text-premium-gray-500 hover:border-premium-orange hover:text-premium-orange rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
          >
            {seeding ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
            Profils démo
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="premium-button-secondary flex items-center gap-2"
          >
            <UserPlus size={18} />
            Ajouter standard
          </button>
          <button
            onClick={() => setShowPremiumModal(true)}
            className="premium-button-primary flex items-center gap-2"
          >
            <Crown size={18} />
            Ajouter premium
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-premium-gray-400" size={20} />
          <input
            type="text"
            placeholder="Rechercher par nom, email ou service..."
            className="premium-input pl-11"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <button
            onClick={() => setShowFilterMenu(v => !v)}
            className={`premium-button-secondary flex items-center gap-2 ${showFilterMenu ? 'ring-2 ring-premium-orange/30' : ''}`}
          >
            <Filter size={18} />
            Filtres
            {statusFilter !== 'all' && (
              <span className="w-2 h-2 rounded-full bg-premium-orange" />
            )}
          </button>
          {showFilterMenu && (
            <div className="absolute right-0 top-full mt-2 z-20 bg-white border border-premium-gray-200 rounded-xl shadow-lg p-3 min-w-[180px]">
              <p className="text-xs font-semibold text-premium-gray-500 uppercase tracking-wider mb-2 px-1">Statut</p>
              {([
                { key: 'all', label: 'Tous' },
                { key: 'active', label: 'Actifs seulement' },
                { key: 'suspended', label: 'Suspendus seulement' },
              ] as const).map(opt => (
                <button
                  key={opt.key}
                  onClick={() => { setStatusFilter(opt.key); setShowFilterMenu(false); }}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    statusFilter === opt.key
                      ? 'bg-premium-orange/10 text-premium-orange font-semibold'
                      : 'text-premium-gray-700 hover:bg-premium-gray-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center border border-premium-gray-200 rounded-xl overflow-hidden">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2.5 transition-colors ${viewMode === 'grid' ? 'bg-premium-orange text-white' : 'bg-white text-premium-gray-400 hover:bg-premium-gray-50'}`}
            title="Vue grille"
          >
            <LayoutGrid size={18} />
          </button>
          <button
            onClick={() => setViewMode('table')}
            className={`p-2.5 transition-colors ${viewMode === 'table' ? 'bg-premium-orange text-white' : 'bg-white text-premium-gray-400 hover:bg-premium-gray-50'}`}
            title="Vue liste"
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Onglets */}
      <div className="flex border-b border-premium-gray-200 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('standard')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'standard'
              ? 'border-blue-500 text-blue-600'
              : 'border-transparent text-premium-gray-500 hover:text-premium-gray-700'
          }`}
        >
          Prestataires Standard
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === 'standard' ? 'bg-blue-100 text-blue-600' : 'bg-premium-gray-100 text-premium-gray-500'}`}>
            {standardProviders.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('premium')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'premium'
              ? 'border-premium-orange text-premium-orange'
              : 'border-transparent text-premium-gray-500 hover:text-premium-gray-700'
          }`}
        >
          <Crown size={15} />
          Prestataires Premium
          <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === 'premium' ? 'bg-orange-100 text-premium-orange' : 'bg-premium-gray-100 text-premium-gray-500'}`}>
            {premiumProviders.length}
          </span>
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === 'pending'
              ? 'border-yellow-500 text-yellow-600'
              : 'border-transparent text-premium-gray-500 hover:text-premium-gray-700'
          }`}
        >
          En attente
          {pendingProviders.length > 0 && (
            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${activeTab === 'pending' ? 'bg-yellow-100 text-yellow-600' : 'bg-yellow-100 text-yellow-600'}`}>
              {pendingProviders.length}
            </span>
          )}
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center items-center py-20">
          <Loader2 className="animate-spin text-premium-orange" size={40} />
        </div>
      ) : filteredProviders.length === 0 ? (
        <div className="premium-card flex flex-col items-center justify-center py-20 text-premium-gray-400">
          <UserPlus size={48} className="mb-3 opacity-30" />
          <p className="text-lg font-medium">
            {activeTab === 'pending' ? 'Aucun prestataire en attente' : 'Aucun prestataire trouvé'}
          </p>
          <p className="text-sm mt-1">
            {activeTab === 'pending'
              ? 'Tous les prestataires ont été approuvés.'
              : 'Ajoutez votre premier prestataire en cliquant sur le bouton ci-dessus.'}
          </p>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProviders.map((provider) => (
            <motion.div
              key={provider.id}
              whileHover={{ y: -4 }}
              className="premium-card flex flex-col overflow-hidden"
            >
              {/* Bandeau type */}
              <div className={`h-1.5 w-full ${provider.isPremium ? 'bg-premium-orange' : 'bg-blue-400'}`} />

              <div className="flex flex-col flex-1 p-5">
                {/* Avatar + badge */}
                <div className="flex flex-col items-center gap-2 mb-4">
                  <div className="w-16 h-16 rounded-full bg-premium-orange/10 flex items-center justify-center text-premium-orange font-bold text-lg border-2 border-premium-orange/20 overflow-hidden">
                    {provider.avatar ? (
                      <img src={provider.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span>{provider.firstName?.[0]}{provider.lastName?.[0]}</span>
                    )}
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-premium-black text-sm leading-tight">
                      {provider.firstName} {provider.lastName}
                    </p>
                    <div className="flex items-center justify-center gap-1 mt-1">
                      {provider.isPremium ? (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-premium-orange text-white">
                          <Crown size={9} /> Premium
                        </span>
                      ) : (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-600">
                          Standard
                        </span>
                      )}
                      {provider.isVerified && (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-600">
                          <CheckCircle size={9} /> Vérifié
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Infos */}
                <div className="flex-1 space-y-2 text-xs text-premium-gray-500">
                  <div className="flex items-center gap-1.5">
                    <Briefcase size={13} className="text-premium-orange shrink-0" />
                    <span className="font-medium text-premium-gray-700 truncate">{provider.domain || provider.category || '—'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin size={13} className="text-premium-orange shrink-0" />
                    <span className="truncate">{[provider.neighborhood, provider.city].filter(Boolean).join(', ') || '—'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Mail size={13} className="text-premium-orange shrink-0" />
                    <span className="truncate">{provider.User?.email || '—'}</span>
                  </div>
                </div>

                {/* Note */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-premium-gray-100">
                  <div className="flex items-center gap-1 text-premium-orange">
                    {[1,2,3,4,5].map(i => (
                      <Star key={i} size={12} fill={i <= Math.round(provider.averageRating ?? 0) ? 'currentColor' : 'none'} />
                    ))}
                    <span className="text-xs font-bold text-premium-black ml-1">{provider.averageRating ?? 0}</span>
                  </div>
                  <span className="text-xs text-premium-gray-400">{provider.satisfiedClientsCount ?? 0} clients</span>
                </div>

                {/* Statut + Actions */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-premium-gray-100">
                  <ProviderStatusSelect
                    provider={provider}
                    onAccept={async () => handleVerify(provider.id, `${provider.firstName} ${provider.lastName}`)}
                    onRefuse={async () => {
                      if (!provider.isVerified) await handleDelete(provider.id, `${provider.firstName} ${provider.lastName}`);
                      else await handleSuspend(provider.id, `${provider.firstName} ${provider.lastName}`, provider.isSuspended);
                    }}
                    onUnsuspend={async () => handleSuspend(provider.id, `${provider.firstName} ${provider.lastName}`, provider.isSuspended)}
                  />
                  <button
                    onClick={() => setSelectedProvider(provider)}
                    className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Voir profil"
                  >
                    <Eye size={15} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="premium-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-premium-gray-50 text-premium-gray-500 text-xs uppercase tracking-wider">
                  <th className="px-6 py-4 font-semibold">Prestataire</th>
                  <th className="px-6 py-4 font-semibold">Service & Localisation</th>
                  <th className="px-6 py-4 font-semibold">Statut</th>
                  <th className="px-6 py-4 font-semibold">Note & Clients</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-premium-gray-100">
                {filteredProviders.map((provider) => (
                  <tr key={provider.id} className="hover:bg-premium-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-premium-orange/10 flex items-center justify-center text-premium-orange font-bold border border-premium-orange/20 overflow-hidden">
                          {provider.avatar ? (
                            <img src={provider.avatar} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span>{provider.firstName?.[0]}{provider.lastName?.[0]}</span>
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-premium-black">{provider.firstName} {provider.lastName}</p>
                            {provider.isPremium ? (
                              <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-premium-orange text-white">
                                <Crown size={9} /> Premium
                              </span>
                            ) : (
                              <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-600">
                                Standard
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-premium-gray-500 flex items-center gap-1">
                            <Mail size={12} /> {provider.User?.email || 'Pas d\'email'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-premium-gray-700">{provider.domain || provider.category}</p>
                      <p className="text-xs text-premium-gray-500 flex items-center gap-1">
                        <MapPin size={12} /> {provider.neighborhood || provider.city}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <ProviderStatusSelect
                        provider={provider}
                        onAccept={async () => handleVerify(provider.id, `${provider.firstName} ${provider.lastName}`)}
                        onRefuse={async () => {
                          if (!provider.isVerified) await handleDelete(provider.id, `${provider.firstName} ${provider.lastName}`);
                          else await handleSuspend(provider.id, `${provider.firstName} ${provider.lastName}`, provider.isSuspended);
                        }}
                        onUnsuspend={async () => handleSuspend(provider.id, `${provider.firstName} ${provider.lastName}`, provider.isSuspended)}
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1 text-premium-orange mb-1">
                        <Star size={14} fill="currentColor" />
                        <span className="text-sm font-bold">{provider.averageRating ?? 0}</span>
                      </div>
                      <p className="text-xs text-premium-gray-500">{provider.satisfiedClientsCount ?? 0} clients satisfaits</p>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedProvider(provider)}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        title="Voir profil"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Ajouter prestataire Standard */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={(e) => e.target === e.currentTarget && closeModal()}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-premium-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-premium-orange/10 flex items-center justify-center">
                    <UserPlus size={20} className="text-premium-orange" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-premium-black">Ajouter un prestataire</h2>
                    <p className="text-xs text-premium-gray-500">Remplissez les informations du nouveau professionnel</p>
                  </div>
                </div>
                <button
                  onClick={closeModal}
                  className="p-2 hover:bg-premium-gray-100 rounded-lg transition-colors text-premium-gray-400 hover:text-premium-gray-600"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="px-6 py-5 space-y-6">

                  {/* Section : Informations personnelles */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <User size={16} className="text-premium-orange" />
                      <h3 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider">
                        Informations personnelles
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          Prénom <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          placeholder="Ex: Mohamed"
                          className={`premium-input ${errors.firstName ? 'border-red-400 focus:ring-red-300' : ''}`}
                        />
                        {errors.firstName && <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          Nom <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          placeholder="Ex: Benali"
                          className={`premium-input ${errors.lastName ? 'border-red-400 focus:ring-red-300' : ''}`}
                        />
                        {errors.lastName && <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><Mail size={13} /> Email <span className="text-red-500">*</span></span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="prestataire@example.com"
                          className={`premium-input ${errors.email ? 'border-red-400 focus:ring-red-300' : ''}`}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><Phone size={13} /> Téléphone</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+213 6XX XX XX XX"
                          className="premium-input"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><Lock size={13} /> Mot de passe <span className="text-red-500">*</span></span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            value={formData.password}
                            onChange={handleChange}
                            placeholder="Minimum 6 caractères"
                            className={`premium-input pr-11 ${errors.password ? 'border-red-400 focus:ring-red-300' : ''}`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(v => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-premium-gray-400 hover:text-premium-gray-600"
                          >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                        {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
                      </div>
                    </div>
                  </div>

                  {/* Séparateur */}
                  <div className="border-t border-premium-gray-100" />

                  {/* Section : Informations professionnelles */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Briefcase size={16} className="text-premium-orange" />
                      <h3 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider">
                        Informations professionnelles
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          Domaine de service <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="domain"
                          value={formData.domain}
                          onChange={handleChange}
                          className={`premium-input bg-white ${errors.domain ? 'border-red-400 focus:ring-red-300' : ''}`}
                        >
                          <option value="">Sélectionner un domaine...</option>
                          {SERVICE_DOMAINS.map(d => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                        {errors.domain && <p className="text-red-500 text-xs mt-1">{errors.domain}</p>}
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><FileText size={13} /> Description / Bio</span>
                        </label>
                        <textarea
                          name="bio"
                          value={formData.bio}
                          onChange={handleChange}
                          placeholder="Décrivez les compétences et l'expérience du prestataire..."
                          rows={3}
                          className="premium-input resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><MapPin size={13} /> Quartier</span>
                        </label>
                        <input
                          type="text"
                          name="neighborhood"
                          value={formData.neighborhood}
                          onChange={handleChange}
                          placeholder="Ex: Bab Ezzouar"
                          className="premium-input"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><Building2 size={13} /> Ville</span>
                        </label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          placeholder="Ex: Alger"
                          className="premium-input"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-premium-gray-100 bg-premium-gray-50 rounded-b-2xl">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={submitting}
                    className="premium-button-secondary disabled:opacity-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="premium-button-primary flex items-center gap-2 min-w-[160px] justify-center disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Création en cours...
                      </>
                    ) : (
                      <>
                        <UserPlus size={16} />
                        Ajouter le prestataire
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Modal Ajouter prestataire Premium */}
      <AnimatePresence>
        {showPremiumModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={(e) => e.target === e.currentTarget && closePremiumModal()}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-5 border-b border-premium-gray-100 bg-gradient-to-r from-orange-50 to-white rounded-t-2xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-premium-orange flex items-center justify-center">
                    <Crown size={20} className="text-white" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-premium-black flex items-center gap-2">
                      Ajouter un prestataire Premium
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-premium-orange text-white uppercase tracking-wider">
                        Premium
                      </span>
                    </h2>
                    <p className="text-xs text-premium-gray-500">Professionnel avec abonnement premium activé</p>
                  </div>
                </div>
                <button
                  onClick={closePremiumModal}
                  className="p-2 hover:bg-premium-gray-100 rounded-lg transition-colors text-premium-gray-400 hover:text-premium-gray-600"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handlePremiumSubmit} noValidate>
                <div className="px-6 py-5 space-y-6">

                  {/* Section : Informations personnelles */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <User size={16} className="text-premium-orange" />
                      <h3 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider">
                        Informations personnelles
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          Prénom <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="firstName"
                          value={premiumFormData.firstName}
                          onChange={handlePremiumChange}
                          placeholder="Ex: Mohamed"
                          className={`premium-input ${premiumErrors.firstName ? 'border-red-400 focus:ring-red-300' : ''}`}
                        />
                        {premiumErrors.firstName && <p className="text-red-500 text-xs mt-1">{premiumErrors.firstName}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          Nom <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          name="lastName"
                          value={premiumFormData.lastName}
                          onChange={handlePremiumChange}
                          placeholder="Ex: Benali"
                          className={`premium-input ${premiumErrors.lastName ? 'border-red-400 focus:ring-red-300' : ''}`}
                        />
                        {premiumErrors.lastName && <p className="text-red-500 text-xs mt-1">{premiumErrors.lastName}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><Mail size={13} /> Email <span className="text-red-500">*</span></span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          value={premiumFormData.email}
                          onChange={handlePremiumChange}
                          placeholder="prestataire@example.com"
                          className={`premium-input ${premiumErrors.email ? 'border-red-400 focus:ring-red-300' : ''}`}
                        />
                        {premiumErrors.email && <p className="text-red-500 text-xs mt-1">{premiumErrors.email}</p>}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><Phone size={13} /> Téléphone</span>
                        </label>
                        <input
                          type="tel"
                          name="phone"
                          value={premiumFormData.phone}
                          onChange={handlePremiumChange}
                          placeholder="+213 6XX XX XX XX"
                          className="premium-input"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><Lock size={13} /> Mot de passe <span className="text-red-500">*</span></span>
                        </label>
                        <div className="relative">
                          <input
                            type={showPremiumPassword ? 'text' : 'password'}
                            name="password"
                            value={premiumFormData.password}
                            onChange={handlePremiumChange}
                            placeholder="Minimum 6 caractères"
                            className={`premium-input pr-11 ${premiumErrors.password ? 'border-red-400 focus:ring-red-300' : ''}`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPremiumPassword(v => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-premium-gray-400 hover:text-premium-gray-600"
                          >
                            {showPremiumPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        </div>
                        {premiumErrors.password && <p className="text-red-500 text-xs mt-1">{premiumErrors.password}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-premium-gray-100" />

                  {/* Section : Informations professionnelles */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Briefcase size={16} className="text-premium-orange" />
                      <h3 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider">
                        Informations professionnelles
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          Domaine de service <span className="text-red-500">*</span>
                        </label>
                        <select
                          name="domain"
                          value={premiumFormData.domain}
                          onChange={handlePremiumChange}
                          className={`premium-input bg-white ${premiumErrors.domain ? 'border-red-400 focus:ring-red-300' : ''}`}
                        >
                          <option value="">Sélectionner un domaine...</option>
                          {SERVICE_DOMAINS.map(d => (
                            <option key={d} value={d}>{d}</option>
                          ))}
                        </select>
                        {premiumErrors.domain && <p className="text-red-500 text-xs mt-1">{premiumErrors.domain}</p>}
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><FileText size={13} /> Description / Bio</span>
                        </label>
                        <textarea
                          name="bio"
                          value={premiumFormData.bio}
                          onChange={handlePremiumChange}
                          placeholder="Décrivez les compétences et l'expérience du prestataire..."
                          rows={3}
                          className="premium-input resize-none"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><MapPin size={13} /> Quartier</span>
                        </label>
                        <input
                          type="text"
                          name="neighborhood"
                          value={premiumFormData.neighborhood}
                          onChange={handlePremiumChange}
                          placeholder="Ex: Bab Ezzouar"
                          className="premium-input"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-premium-gray-700 mb-1.5">
                          <span className="flex items-center gap-1.5"><Building2 size={13} /> Ville</span>
                        </label>
                        <input
                          type="text"
                          name="city"
                          value={premiumFormData.city}
                          onChange={handlePremiumChange}
                          placeholder="Ex: Alger"
                          className="premium-input"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-premium-gray-100" />

                  {/* Section : Abonnement Premium */}
                  <div>
                    <div className="flex items-center gap-2 mb-4">
                      <Crown size={16} className="text-premium-orange" />
                      <h3 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider">
                        Abonnement Premium
                      </h3>
                    </div>
                    <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
                      <p className="text-sm font-medium text-premium-gray-700 mb-3 flex items-center gap-2">
                        <CalendarClock size={15} className="text-premium-orange" />
                        Durée de l'abonnement <span className="text-red-500">*</span>
                      </p>
                      <div className="grid grid-cols-2 gap-3">
                        <label
                          className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            premiumFormData.subscriptionType === 'monthly'
                              ? 'border-premium-orange bg-white shadow-sm'
                              : 'border-premium-gray-200 bg-white hover:border-premium-orange/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="subscriptionType"
                            value="monthly"
                            checked={premiumFormData.subscriptionType === 'monthly'}
                            onChange={handlePremiumChange}
                            className="sr-only"
                          />
                          <span className="text-2xl font-bold text-premium-black">1</span>
                          <span className="text-sm font-semibold text-premium-gray-700">Mois</span>
                          <span className="text-xs text-premium-gray-400 mt-1">Mensuel</span>
                          {premiumFormData.subscriptionType === 'monthly' && (
                            <span className="mt-2 w-5 h-5 rounded-full bg-premium-orange flex items-center justify-center">
                              <CheckCircle size={12} className="text-white" />
                            </span>
                          )}
                        </label>
                        <label
                          className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            premiumFormData.subscriptionType === 'yearly'
                              ? 'border-premium-orange bg-white shadow-sm'
                              : 'border-premium-gray-200 bg-white hover:border-premium-orange/50'
                          }`}
                        >
                          <input
                            type="radio"
                            name="subscriptionType"
                            value="yearly"
                            checked={premiumFormData.subscriptionType === 'yearly'}
                            onChange={handlePremiumChange}
                            className="sr-only"
                          />
                          <span className="text-2xl font-bold text-premium-black">12</span>
                          <span className="text-sm font-semibold text-premium-gray-700">Mois</span>
                          <span className="text-xs text-premium-gray-400 mt-1">Annuel</span>
                          {premiumFormData.subscriptionType === 'yearly' && (
                            <span className="mt-2 w-5 h-5 rounded-full bg-premium-orange flex items-center justify-center">
                              <CheckCircle size={12} className="text-white" />
                            </span>
                          )}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-premium-gray-100 bg-premium-gray-50 rounded-b-2xl">
                  <button
                    type="button"
                    onClick={closePremiumModal}
                    disabled={submittingPremium}
                    className="premium-button-secondary disabled:opacity-50"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={submittingPremium}
                    className="premium-button-primary flex items-center gap-2 min-w-[200px] justify-center disabled:opacity-70"
                  >
                    {submittingPremium ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Création en cours...
                      </>
                    ) : (
                      <>
                        <Crown size={16} />
                        Ajouter prestataire Premium
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Voir profil prestataire */}
      <AnimatePresence>
        {selectedProvider && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={(e) => e.target === e.currentTarget && setSelectedProvider(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between px-6 py-5 border-b border-premium-gray-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
                    <Eye size={20} className="text-blue-500" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-premium-black">Profil du prestataire</h2>
                    <p className="text-xs text-premium-gray-500">Informations complètes</p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedProvider(null)}
                  className="p-2 hover:bg-premium-gray-100 rounded-lg transition-colors text-premium-gray-400 hover:text-premium-gray-600"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="px-6 py-5 space-y-6">
                {/* Profil principal */}
                <div className="flex items-start gap-5">
                  <div className="w-20 h-20 rounded-2xl bg-premium-orange/10 flex items-center justify-center text-premium-orange font-bold text-2xl border-2 border-premium-orange/20 overflow-hidden shrink-0">
                    {selectedProvider.avatar ? (
                      <img src={selectedProvider.avatar} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <span>{selectedProvider.firstName?.[0]}{selectedProvider.lastName?.[0]}</span>
                    )}
                  </div>
                  <div className="flex-grow">
                    <h3 className="text-xl font-bold text-premium-black mb-1">
                      {selectedProvider.firstName} {selectedProvider.lastName}
                    </h3>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {selectedProvider.isPremium && (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-premium-orange text-white">
                          <Crown size={9} /> Premium
                        </span>
                      )}
                      {selectedProvider.isVerified && (
                        <span className="flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-green-100 text-green-600">
                          <CheckCircle size={9} /> Vérifié
                        </span>
                      )}
                      {selectedProvider.isSuspended && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-600">
                          Suspendu
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 text-premium-orange">
                      {[1,2,3,4,5].map(i => (
                        <Star key={i} size={14} fill={i <= Math.round(selectedProvider.averageRating ?? 0) ? 'currentColor' : 'none'} />
                      ))}
                      <span className="text-sm font-bold text-premium-black ml-1">{selectedProvider.averageRating ?? 0}</span>
                      <span className="text-xs text-premium-gray-400 ml-1">({selectedProvider.satisfiedClientsCount ?? 0} clients)</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-premium-gray-100" />

                {/* Contact */}
                <div>
                  <h4 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <User size={14} className="text-premium-orange" /> Contact
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-premium-gray-50 rounded-xl p-3">
                      <p className="text-xs text-premium-gray-500 mb-0.5">Email</p>
                      <p className="text-sm font-medium text-premium-black break-all">{selectedProvider.User?.email || '—'}</p>
                    </div>
                    <div className="bg-premium-gray-50 rounded-xl p-3">
                      <p className="text-xs text-premium-gray-500 mb-0.5">Téléphone</p>
                      <p className="text-sm font-medium text-premium-black">{selectedProvider.User?.phone || '—'}</p>
                    </div>
                  </div>
                </div>

                {/* Activité professionnelle */}
                <div>
                  <h4 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <Briefcase size={14} className="text-premium-orange" /> Activité
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-premium-gray-50 rounded-xl p-3">
                      <p className="text-xs text-premium-gray-500 mb-0.5">Domaine</p>
                      <p className="text-sm font-medium text-premium-black">{selectedProvider.domain || '—'}</p>
                    </div>
                    <div className="bg-premium-gray-50 rounded-xl p-3">
                      <p className="text-xs text-premium-gray-500 mb-0.5">Tarif horaire</p>
                      <p className="text-sm font-medium text-premium-black">
                        {selectedProvider.hourlyRate ? `${Number(selectedProvider.hourlyRate).toLocaleString()} FCFA` : '—'}
                      </p>
                    </div>
                    <div className="bg-premium-gray-50 rounded-xl p-3">
                      <p className="text-xs text-premium-gray-500 mb-0.5">Quartier</p>
                      <p className="text-sm font-medium text-premium-black">{selectedProvider.neighborhood || '—'}</p>
                    </div>
                    <div className="bg-premium-gray-50 rounded-xl p-3">
                      <p className="text-xs text-premium-gray-500 mb-0.5">Ville</p>
                      <p className="text-sm font-medium text-premium-black">{selectedProvider.city || '—'}</p>
                    </div>
                  </div>
                </div>

                {/* Description */}
                {selectedProvider.description && (
                  <div>
                    <h4 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <FileText size={14} className="text-premium-orange" /> Bio / Description
                    </h4>
                    <p className="text-sm text-premium-gray-600 bg-premium-gray-50 rounded-xl p-4 leading-relaxed">
                      {selectedProvider.description}
                    </p>
                  </div>
                )}

                {/* Photo de certification */}
                {selectedProvider.certificationPhoto && (
                  <div>
                    <h4 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider mb-3">
                      Photo de certification
                    </h4>
                    <img
                      src={selectedProvider.certificationPhoto}
                      alt="Certification"
                      className="w-full max-h-48 object-contain rounded-xl border border-premium-gray-100"
                    />
                  </div>
                )}

                {/* Abonnement */}
                {selectedProvider.subscription && (
                  <div>
                    <h4 className="text-sm font-semibold text-premium-gray-700 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Crown size={14} className="text-premium-orange" /> Abonnement
                    </h4>
                    <div className="bg-orange-50 border border-orange-100 rounded-xl p-4">
                      <p className="text-sm font-bold text-premium-orange capitalize">{selectedProvider.subscription.plan}</p>
                      <p className="text-xs text-premium-gray-500 mt-1">
                        Expire le : {selectedProvider.subscription.endDate ? new Date(selectedProvider.subscription.endDate).toLocaleDateString('fr-FR') : '—'}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-premium-gray-100 bg-premium-gray-50 rounded-b-2xl">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-xs font-semibold text-premium-gray-500 uppercase tracking-wider">Changer le statut :</p>

                  {/* Suspension / Réactivation */}
                  <button
                    onClick={() => handleSuspend(selectedProvider.id, `${selectedProvider.firstName} ${selectedProvider.lastName}`, selectedProvider.isSuspended)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                      selectedProvider.isSuspended
                        ? 'bg-green-100 text-green-700 hover:bg-green-200'
                        : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                    }`}
                  >
                    {selectedProvider.isSuspended
                      ? <><BadgeCheck size={14} /> Réactiver</>
                      : <><Ban size={14} /> Suspendre</>
                    }
                  </button>

                  {/* Valider si pas encore vérifié */}
                  {!selectedProvider.isVerified && (
                    <button
                      onClick={() => { handleVerify(selectedProvider.id, `${selectedProvider.firstName} ${selectedProvider.lastName}`); setSelectedProvider(null); }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-blue-100 text-blue-700 hover:bg-blue-200 transition-colors"
                    >
                      <BadgeCheck size={14} /> Valider le profil
                    </button>
                  )}

                  {/* Toggle Premium */}
                  <button
                    onClick={() => handleTogglePremium(selectedProvider.id, `${selectedProvider.firstName} ${selectedProvider.lastName}`, selectedProvider.isPremium)}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                      selectedProvider.isPremium
                        ? 'bg-orange-100 text-premium-orange hover:bg-orange-200'
                        : 'bg-premium-gray-100 text-premium-gray-600 hover:bg-premium-gray-200'
                    }`}
                  >
                    <Crown size={14} />
                    {selectedProvider.isPremium ? 'Retirer Premium' : 'Passer Premium'}
                  </button>

                  {/* Supprimer */}
                  <button
                    onClick={() => { handleDelete(selectedProvider.id, `${selectedProvider.firstName} ${selectedProvider.lastName}`); setSelectedProvider(null); }}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold bg-red-100 text-red-600 hover:bg-red-200 transition-colors"
                  >
                    <Trash2 size={14} /> Supprimer
                  </button>
                </div>
                <button
                  onClick={() => setSelectedProvider(null)}
                  className="premium-button-secondary"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Providers;
