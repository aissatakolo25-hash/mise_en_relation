import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Mail, Lock, User, Eye, EyeOff, CheckCircle2, Loader2, AlertCircle,
  Camera, Upload, Briefcase, MapPin, Coins, FileText, ArrowRight, ArrowLeft, Info,
  Crown, Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { register, clearError } from '../store/slices/authSlice';
import type { AppDispatch, RootState } from '../store';
import api from '../api/axios';
import PasswordStrength, { type PasswordPolicy } from '../components/auth/PasswordStrength';
import PrivacyPolicyModal from '../components/PrivacyPolicyModal';

const domains = [
  'Plomberie', 'Électricité', 'Coiffure', 'Mécanique',
  'Ménage', 'Jardinage', 'Informatique', 'Peinture',
  'Menuiserie', 'Cours particuliers', 'Livraison', 'Bricolage'
];

const DEFAULT_POLICY: PasswordPolicy = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumber: true,
  requireSymbol: false,
};

const Register = () => {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'provider' ? 'provider' : 'client';
  const [role, setRole] = useState<'client' | 'provider'>(initialRole);
  const [showPassword, setShowPassword] = useState(false);
  const [providerStep, setProviderStep] = useState(1);
  const [profileSubmitting, setProfileSubmitting] = useState(false);
  const [planLoading, setPlanLoading] = useState(false);
  const [planError, setPlanError] = useState('');
  const [policy, setPolicy] = useState<PasswordPolicy>(DEFAULT_POLICY);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    profession: '',
    avatar: null as File | null,
    domain: '',
    neighborhood: '',
    description: '',
    hourlyRate: '',
    certificationPhoto: null as File | null,
  });

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const { language } = useSelector((state: RootState) => state.ui);

  // Redirige les clients automatiquement après inscription
  useEffect(() => {
    if (isAuthenticated && user && role === 'client') {
      navigate(`/${user.role}/dashboard`);
    }
  }, [isAuthenticated, user, navigate, role]);

  useEffect(() => {
    return () => { dispatch(clearError()); };
  }, [dispatch]);

  // Charge la politique de mot de passe définie par l'admin
  useEffect(() => {
    api.get('/settings/password-policy')
      .then(res => setPolicy(res.data))
      .catch(() => {/* fallback sur les valeurs par défaut */});
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'avatar' | 'certificationPhoto') => {
    if (e.target.files && e.target.files[0]) {
      setFormData(prev => ({ ...prev, [field]: e.target.files![0] }));
    }
  };

  const handleClientSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(register({ ...formData, role }));
  };

  // Inscription prestataire : création du compte puis mise à jour du profil
  const handleProviderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSubmitting(true);
    try {
      const resultAction = await dispatch(register({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        password: formData.password,
        role: 'provider',
      }));

      if (register.fulfilled.match(resultAction)) {
        // Le token est maintenant dans localStorage, axios l'injecte automatiquement
        try {
          const profileData = new FormData();
          profileData.append('firstName', formData.firstName);
          profileData.append('lastName', formData.lastName);
          profileData.append('domain', formData.domain);
          profileData.append('neighborhood', formData.neighborhood);
          profileData.append('description', formData.description);
          profileData.append('hourlyRate', String(Number(formData.hourlyRate)));
          if (formData.avatar) profileData.append('avatar', formData.avatar);
          if (formData.certificationPhoto) profileData.append('certificationPhoto', formData.certificationPhoto);
          await api.put('/providers/profile', profileData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
        } catch {
          // Profil non mis à jour, l'utilisateur peut le compléter depuis le tableau de bord
        }
        setProviderStep(4);
      }
    } finally {
      setProfileSubmitting(false);
    }
  };

  const handlePlanSelect = async (plan: 'STANDARD_MONTHLY' | 'STANDARD_YEARLY' | 'PREMIUM_MONTHLY' | 'PREMIUM_YEARLY') => {
    setPlanLoading(true);
    setPlanError('');
    try {
      const { data } = await api.post('/subscriptions/initiate', { plan });
      window.location.href = data.paymentUrl;
    } catch (err: any) {
      setPlanError(err.response?.data?.message || 'Erreur lors de l\'initialisation du paiement');
      setPlanLoading(false);
    }
  };

  const isPasswordValid = (() => {
    const p = formData.password;
    if (!p || p.length < policy.minLength) return false;
    if (policy.requireUppercase && !/[A-Z]/.test(p)) return false;
    if (policy.requireLowercase && !/[a-z]/.test(p)) return false;
    if (policy.requireNumber    && !/[0-9]/.test(p)) return false;
    if (policy.requireSymbol    && !/[^a-zA-Z0-9]/.test(p)) return false;
    return true;
  })();

  const isStep1Valid = !!(formData.firstName && formData.lastName && formData.email && isPasswordValid);
  const isStep2Valid = !!(formData.domain && formData.neighborhood && formData.description);
  const isStep3Valid = !!(formData.hourlyRate);

  const TermsRow = () => (
    <div
      className={`flex items-start gap-3 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
        privacyAccepted
          ? 'border-green-400 bg-green-50 dark:bg-green-900/15 dark:border-green-700'
          : 'border-slate-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700'
      }`}
      onClick={() => !privacyAccepted && setShowPrivacyModal(true)}
    >
      <div className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all ${
        privacyAccepted ? 'bg-green-500' : 'border-2 border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800'
      }`}>
        {privacyAccepted && <CheckCircle2 size={14} className="text-white" />}
      </div>
      <div className="flex-1 min-w-0">
        {privacyAccepted ? (
          <p className="text-sm font-semibold text-green-700 dark:text-green-400">
            {language === 'en' ? 'Privacy Policy read and accepted ✓' : 'Politique de Confidentialité lue et acceptée ✓'}
          </p>
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('register.terms')}{' '}
            <span
              role="button"
              onClick={(e) => { e.stopPropagation(); setShowPrivacyModal(true); }}
              className="text-primary-600 dark:text-primary-400 font-semibold underline cursor-pointer hover:text-primary-700"
            >
              {t('register.termsLink')}
            </span>
            {' '}{t('register.andThe')}{' '}
            <span
              role="button"
              onClick={(e) => { e.stopPropagation(); setShowPrivacyModal(true); }}
              className="text-primary-600 dark:text-primary-400 font-semibold underline cursor-pointer hover:text-primary-700"
            >
              {t('register.privacyLink')}
            </span>.
            <span className="ml-2 text-[11px] text-amber-500 dark:text-amber-400 font-bold uppercase tracking-wide">
              {language === 'en' ? '— Reading required' : '— Lecture requise'}
            </span>
          </p>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-20 pb-12 flex items-center justify-center bg-slate-50 dark:bg-[#0b1120] px-4 transition-colors duration-300">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full"
      >
        {/* En-tête */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center space-x-2 mb-6">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-xl">S</span>
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              Service<span className="text-primary-500">Hub</span>
            </span>
          </Link>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{t('register.title')}</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2">{t('register.subtitle')}</p>
        </div>

        <div className="bg-white dark:bg-slate-800/80 p-8 md:p-12 rounded-[2rem] shadow-xl shadow-slate-200/50 dark:shadow-slate-900/50 border border-slate-100 dark:border-slate-700 transition-colors duration-300">
          {/* Sélection du rôle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            <button
              onClick={() => { setRole('client'); setProviderStep(1); }}
              className={`p-6 rounded-2xl border-2 text-left transition-all ${
                role === 'client'
                ? 'border-primary-600 bg-primary-50/50 ring-4 ring-primary-500/10'
                : 'border-slate-100 hover:border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role === 'client' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <User size={24} />
                </div>
                {role === 'client' && <CheckCircle2 className="text-primary-600" size={24} />}
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">{t('register.roleClient')}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('register.roleClientDesc')}</p>
            </button>

            <button
              onClick={() => { setRole('provider'); setProviderStep(1); }}
              className={`p-6 rounded-2xl border-2 text-left transition-all ${
                role === 'provider'
                ? 'border-primary-600 bg-primary-50/50 ring-4 ring-primary-500/10'
                : 'border-slate-100 hover:border-slate-200'
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${role === 'provider' ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  <CheckCircle2 size={24} />
                </div>
                {role === 'provider' && <CheckCircle2 className="text-primary-600" size={24} />}
              </div>
              <h3 className="font-bold text-slate-900 dark:text-white text-lg">{t('register.roleProvider')}</h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">{t('register.roleProviderDesc')}</p>
            </button>
          </div>

          {/* ── FORMULAIRE CLIENT ── */}
          {role === 'client' && (
            <>
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3 text-sm">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}
              <form onSubmit={handleClientSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-1">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Prénom</label>
                  <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder="Jean" className="input-field" required />
                </div>
                <div className="md:col-span-1">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Nom</label>
                  <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder="Koffi" className="input-field" required />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="jean.koffi@mail.com" className="input-field pl-12" required />
                  </div>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Mot de passe</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      name="password" value={formData.password} onChange={handleChange}
                      placeholder="••••••••" className="input-field pl-12" required
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <PasswordStrength password={formData.password} policy={policy} />
                </div>
                <div className="md:col-span-2 mt-2">
                  <TermsRow />
                </div>
                <button
                  type="submit"
                  disabled={loading || !privacyAccepted}
                  className="md:col-span-2 btn-primary py-4 text-lg font-bold mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? <Loader2 className="animate-spin" size={20} /> : t('register.createAccount')}
                </button>
              </form>
            </>
          )}

          {/* ── FORMULAIRE PRESTATAIRE MULTI-ÉTAPES ── */}
          {role === 'provider' && (
            <>
              {/* Barre de progression */}
              <div className="mb-8">
                <div className="flex justify-between mb-4">
                  {[1, 2, 3, 4].map((s) => (
                    <div key={s} className={`flex flex-col items-center gap-2 ${providerStep >= s ? 'text-primary-600' : 'text-slate-300'}`}>
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border-2 ${providerStep >= s ? 'border-primary-500 bg-primary-50' : 'border-slate-200 bg-white'}`}>
                        {providerStep > s ? <CheckCircle2 size={18} /> : s}
                      </div>
                      <span className="text-[9px] font-black uppercase tracking-widest hidden sm:block">
                        {s === 1 ? t('register.identity') : s === 2 ? t('register.expertise') : s === 3 ? t('register.verification') : t('register.plan')}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary-500 transition-all duration-300"
                    style={{ width: `${((providerStep - 1) / 3) * 100}%` }}
                  />
                </div>
              </div>

              {/* Erreurs d'inscription */}
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center gap-3 text-sm">
                  <AlertCircle size={18} />
                  {error}
                </div>
              )}

              <AnimatePresence mode="wait">
                {/* Étape 1 — Identité + Compte */}
                {providerStep === 1 && (
                  <motion.div
                    key="pstep1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    {/* Photo de profil */}
                    <div className="flex flex-col items-center mb-2">
                      <div className="relative group">
                        <div className="w-28 h-28 rounded-[2rem] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden group-hover:border-primary-500 transition-all">
                          {formData.avatar ? (
                            <img src={URL.createObjectURL(formData.avatar)} className="w-full h-full object-cover" alt="Avatar" />
                          ) : (
                            <Camera className="text-slate-300" size={32} />
                          )}
                        </div>
                        <label className="absolute -bottom-2 -right-2 bg-primary-500 text-white p-2.5 rounded-xl shadow-lg cursor-pointer hover:bg-primary-600 transition-all">
                          <Upload size={16} />
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'avatar')} />
                        </label>
                      </div>
                      <p className="mt-3 text-xs font-bold text-slate-400 uppercase tracking-widest">Photo de profil</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">{t('register.firstName')}</label>
                        <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} placeholder={t('register.nameProviderExample')} className="input-field" required />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200 mb-2">{t('register.lastName')}</label>
                        <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} placeholder={t('register.lastNameProviderExample')} className="input-field" required />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Email</label>
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="jean.koffi@mail.com" className="input-field pl-12" required />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Mot de passe</label>
                      <div className="relative">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password" value={formData.password} onChange={handleChange}
                          placeholder="••••••••" className="input-field pl-12" required
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                      <PasswordStrength password={formData.password} policy={policy} />
                    </div>

                    <button
                      type="button"
                      onClick={() => setProviderStep(2)}
                      disabled={!isStep1Valid}
                      className="w-full py-4 bg-slate-900 dark:bg-primary-600 hover:bg-primary-600 dark:hover:bg-primary-700 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-3"
                    >
                      {t('register.continue')} <ArrowRight size={20} />
                    </button>
                  </motion.div>
                )}

                {/* Étape 2 — Expertise */}
                {providerStep === 2 && (
                  <motion.div
                    key="pstep2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Domaine d'activité</label>
                      <div className="relative">
                        <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <select name="domain" value={formData.domain} onChange={handleChange} className="input-field pl-12 appearance-none">
                          <option value="">Sélectionnez un domaine</option>
                          {domains.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Quartier de résidence</label>
                      <div className="relative">
                        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input type="text" name="neighborhood" value={formData.neighborhood} onChange={handleChange} placeholder="Ex: Cocody, Plateau, Akwa..." className="input-field pl-12" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Description / Biographie</label>
                      <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={4}
                        className="input-field resize-none"
                        placeholder="Présentez votre parcours et vos compétences en quelques phrases..."
                      />
                    </div>

                    <div className="flex gap-4">
                      <button type="button" onClick={() => setProviderStep(1)} className="px-6 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl transition-all flex items-center gap-2 hover:bg-slate-200">
                        <ArrowLeft size={20} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setProviderStep(3)}
                        disabled={!isStep2Valid}
                        className="flex-grow py-4 bg-slate-900 hover:bg-primary-600 disabled:bg-slate-200 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-3"
                      >
                        Suivant <ArrowRight size={20} />
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* Étape 3 — Tarifs & Certification */}
                {providerStep === 3 && (
                  <motion.div
                    key="pstep3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                  >
                    <form onSubmit={handleProviderSubmit} className="space-y-6">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Tarif horaire (FCFA)</label>
                        <div className="relative">
                          <Coins className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                          <input
                            type="number"
                            name="hourlyRate"
                            value={formData.hourlyRate}
                            onChange={handleChange}
                            className="input-field pl-12 pr-20"
                            placeholder="0"
                            min="0"
                          />
                          <span className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-slate-400 text-sm">FCFA</span>
                        </div>
                      </div>

                      <div className="p-5 bg-blue-50 rounded-2xl border border-blue-100 flex gap-4">
                        <div className="shrink-0 w-10 h-10 bg-blue-500 text-white rounded-xl flex items-center justify-center">
                          <Info size={20} />
                        </div>
                        <div>
                          <h4 className="font-bold text-blue-900 text-sm mb-1">Badge de confiance</h4>
                          <p className="text-blue-700 text-xs leading-relaxed">Téléchargez votre diplôme ou certification pour obtenir le badge "Vérifié" et attirer plus de clients.</p>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-2">Certificat ou Diplôme <span className="text-slate-400 font-normal text-xs">(optionnel)</span></label>
                        <label className="block w-full cursor-pointer group">
                          <div className={`w-full h-36 rounded-2xl bg-slate-50 border-2 border-dashed flex flex-col items-center justify-center transition-all ${formData.certificationPhoto ? 'border-primary-500 bg-primary-50' : 'border-slate-200 group-hover:border-primary-500'}`}>
                            {formData.certificationPhoto ? (
                              formData.certificationPhoto.type.startsWith('image/') ? (
                                <img
                                  src={URL.createObjectURL(formData.certificationPhoto)}
                                  className="w-full h-full object-cover rounded-2xl"
                                  alt="Diplôme"
                                />
                              ) : (
                                <div className="flex items-center gap-3 text-primary-600">
                                  <FileText size={28} />
                                  <div>
                                    <p className="font-bold text-sm truncate max-w-[200px]">{formData.certificationPhoto.name}</p>
                                    <p className="text-[10px] font-bold uppercase">Document ajouté</p>
                                  </div>
                                </div>
                              )
                            ) : (
                              <>
                                <Upload className="text-slate-300 mb-2" size={28} />
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Cliquer pour télécharger</p>
                              </>
                            )}
                          </div>
                          <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'certificationPhoto')} />
                        </label>
                      </div>

                      <TermsRow />

                      <div className="flex gap-4">
                        <button type="button" onClick={() => setProviderStep(2)} className="px-6 py-4 bg-slate-100 text-slate-600 font-bold rounded-2xl transition-all flex items-center gap-2 hover:bg-slate-200">
                          <ArrowLeft size={20} />
                        </button>
                        <button
                          type="submit"
                          disabled={!isStep3Valid || loading || profileSubmitting || !privacyAccepted}
                          className="flex-grow py-4 bg-primary-500 hover:bg-primary-600 disabled:bg-slate-200 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-3 shadow-lg shadow-primary-500/20"
                        >
                          {loading || profileSubmitting
                            ? <Loader2 className="animate-spin" size={20} />
                            : <><CheckCircle2 size={20} /> Créer mon compte</>
                          }
                        </button>
                      </div>
                    </form>
                  </motion.div>
                )}
                {/* Étape 4 — Choisir votre plan */}
                {providerStep === 4 && (
                  <motion.div
                    key="pstep4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-5"
                  >
                    <div className="text-center mb-1">
                      <h3 className="text-xl font-black text-slate-900 mb-1">Choisissez votre plan</h3>
                      <p className="text-slate-500 text-sm">Sélectionnez la formule qui correspond à vos besoins</p>
                    </div>

                    {/* ── Section Standard ── */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 bg-slate-200 rounded-lg flex items-center justify-center">
                          <Zap size={14} className="text-slate-600" />
                        </div>
                        <span className="text-xs font-black text-slate-600 uppercase tracking-widest">Standard</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {/* Standard Mensuel */}
                        <button
                          onClick={() => handlePlanSelect('STANDARD_MONTHLY')}
                          disabled={planLoading}
                          className="text-left p-4 rounded-2xl border-2 border-slate-200 hover:border-slate-400 bg-white hover:bg-slate-50 transition-all group disabled:opacity-60"
                        >
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mensuel</p>
                          <p className="text-xl font-black text-slate-900">2 000</p>
                          <p className="text-xs text-slate-400 font-bold mb-3">FCFA/mois</p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-400">Choisir</span>
                            <ArrowRight size={14} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </button>

                        {/* Standard Annuel */}
                        <button
                          onClick={() => handlePlanSelect('STANDARD_YEARLY')}
                          disabled={planLoading}
                          className="text-left p-4 rounded-2xl border-2 border-slate-300 hover:border-slate-500 bg-slate-50 hover:bg-slate-100 transition-all group disabled:opacity-60 relative"
                        >
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-slate-700 text-white text-[9px] font-black px-2 py-0.5 rounded-full whitespace-nowrap">
                            2 mois offerts
                          </div>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Annuel</p>
                          <p className="text-xl font-black text-slate-900">20 000</p>
                          <p className="text-xs text-slate-400 font-bold mb-3">FCFA/an</p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-[10px] font-black text-slate-400">Choisir</span>
                            <ArrowRight size={14} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* ── Section Premium ── */}
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <div className="w-6 h-6 bg-amber-400 rounded-lg flex items-center justify-center">
                          <Crown size={14} className="text-white" />
                        </div>
                        <span className="text-xs font-black text-amber-600 uppercase tracking-widest">Premium</span>
                        <span className="text-[9px] font-black bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full uppercase">Badge ⭐ + Boost</span>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {/* Premium Mensuel */}
                        <button
                          onClick={() => handlePlanSelect('PREMIUM_MONTHLY')}
                          disabled={planLoading}
                          className="text-left p-4 rounded-2xl border-2 border-primary-400 bg-primary-50 hover:bg-primary-100 transition-all group disabled:opacity-60"
                        >
                          <p className="text-[10px] font-black text-primary-500 uppercase tracking-widest mb-1">Mensuel</p>
                          <p className="text-xl font-black text-primary-700">3 000</p>
                          <p className="text-xs text-primary-400 font-bold mb-3">FCFA/mois</p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-[10px] font-black text-primary-500">
                              {planLoading ? <Loader2 size={12} className="animate-spin inline" /> : 'Choisir'}
                            </span>
                            <ArrowRight size={14} className="text-primary-500 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </button>

                        {/* Premium Annuel */}
                        <button
                          onClick={() => handlePlanSelect('PREMIUM_YEARLY')}
                          disabled={planLoading}
                          className="text-left p-4 rounded-2xl border-2 border-amber-400 bg-gradient-to-br from-amber-50 to-orange-50 hover:from-amber-100 hover:to-orange-100 transition-all group disabled:opacity-60 relative"
                        >
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[9px] font-black px-2 py-0.5 rounded-full whitespace-nowrap">
                            2 mois offerts
                          </div>
                          <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-1">Annuel</p>
                          <p className="text-xl font-black text-amber-700">30 000</p>
                          <p className="text-xs text-amber-400 font-bold mb-3">FCFA/an</p>
                          <div className="mt-3 flex items-center justify-between">
                            <span className="text-[10px] font-black text-amber-600">
                              {planLoading ? <Loader2 size={12} className="animate-spin inline" /> : 'Choisir'}
                            </span>
                            <ArrowRight size={14} className="text-amber-500 group-hover:translate-x-0.5 transition-transform" />
                          </div>
                        </button>
                      </div>
                    </div>

                    {planError && (
                      <div className="flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl">
                        <AlertCircle size={16} className="shrink-0" />
                        {planError}
                      </div>
                    )}

                    <p className="text-center text-xs text-slate-400">
                      Paiement sécurisé via CinetPay · Modifiable depuis votre tableau de bord
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

        <p className="text-center mt-8 text-slate-600 dark:text-slate-400">
          {t('register.alreadyAccount')}{' '}
          <Link to="/login" className="font-bold text-primary-600 dark:text-primary-400 hover:text-primary-700">
            {t('register.signIn')}
          </Link>
        </p>
      </motion.div>

      <PrivacyPolicyModal
        isOpen={showPrivacyModal}
        onAccept={() => setPrivacyAccepted(true)}
        onClose={() => setShowPrivacyModal(false)}
      />
    </div>
  );
};

export default Register;
