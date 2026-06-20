import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon, Shield, Globe, Lock, Camera,
  Eye, EyeOff, X, KeyRound, Loader2, Check, UserCircle2, Save,
  Bell, Mail, UserPlus, FileText, Scale, RefreshCcw, CreditCard,
  BadgeCheck, Flag, Timer, Zap,
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useTranslation } from 'react-i18next';
import { adminService } from '../services/admin.service';

interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumber: boolean;
  requireSymbol: boolean;
}

interface AdminProfile {
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
}

interface NotifPrefs {
  emailEnabled: boolean;
  notifEmail: string;
  newUser: boolean;
  newRequest: boolean;
  disputeOpened: boolean;
  refundRequest: boolean;
  paymentFailed: boolean;
  subscriptionExpired: boolean;
  pendingVerification: boolean;
  reportedReview: boolean;
  frequency: 'immediate' | 'daily' | 'weekly';
}

const NOTIF_DEFAULTS: NotifPrefs = {
  emailEnabled: true,
  notifEmail: '',
  newUser: true,
  newRequest: true,
  disputeOpened: true,
  refundRequest: true,
  paymentFailed: true,
  subscriptionExpired: false,
  pendingVerification: true,
  reportedReview: false,
  frequency: 'immediate',
};

const Settings = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'profile' | 'general' | 'security' | 'notifications'>('profile');

  // ─── Notifications ────────────────────────────────────────────────────────────
  const [notifPrefs, setNotifPrefs] = useState<NotifPrefs>(() => {
    try {
      const saved = localStorage.getItem('adminNotifPrefs');
      return saved ? { ...NOTIF_DEFAULTS, ...JSON.parse(saved) } : NOTIF_DEFAULTS;
    } catch { return NOTIF_DEFAULTS; }
  });
  const [savedNotif, setSavedNotif] = useState<NotifPrefs>(notifPrefs);
  const [notifLoading, setNotifLoading] = useState(false);
  const notifChanged = JSON.stringify(notifPrefs) !== JSON.stringify(savedNotif);

  const handleSaveNotif = () => {
    setNotifLoading(true);
    setTimeout(() => {
      localStorage.setItem('adminNotifPrefs', JSON.stringify(notifPrefs));
      setSavedNotif({ ...notifPrefs });
      toast.success('Préférences de notification enregistrées');
      setNotifLoading(false);
    }, 400);
  };

  const setNotif = <K extends keyof NotifPrefs>(key: K, value: NotifPrefs[K]) =>
    setNotifPrefs(p => ({ ...p, [key]: value }));

  // ─── Profil admin ─────────────────────────────────────────────────────────────
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [profileForm, setProfileForm] = useState({ firstName: '', lastName: '', email: '' });
  const [savedProfile, setSavedProfile] = useState({ firstName: '', lastName: '', email: '' });
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileFetching, setProfileFetching] = useState(true);

  useEffect(() => {
    adminService.getMe()
      .then(data => {
        setProfile(data);
        const form = { firstName: data.firstName || '', lastName: data.lastName || '', email: data.email || '' };
        setProfileForm(form);
        setSavedProfile(form);
      })
      .catch(() => toast.error('Impossible de charger le profil'))
      .finally(() => setProfileFetching(false));
  }, []);

  const profileChanged =
    profileForm.firstName !== savedProfile.firstName ||
    profileForm.lastName  !== savedProfile.lastName  ||
    profileForm.email     !== savedProfile.email;

  const handleSaveProfile = async () => {
    if (!profileForm.email) { toast.error('L\'email est requis'); return; }
    setProfileLoading(true);
    try {
      const updated = await adminService.updateProfile(profileForm);
      const newSaved = { firstName: updated.firstName || '', lastName: updated.lastName || '', email: updated.email };
      setSavedProfile(newSaved);
      setProfileForm(newSaved);
      setProfile(prev => prev ? { ...prev, ...newSaved } : null);
      toast.success('Profil mis à jour');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Erreur lors de la mise à jour du profil');
    } finally {
      setProfileLoading(false);
    }
  };

  // ─── Paramètres généraux ──────────────────────────────────────────────────────
  const [platformName, setPlatformName] = useState('ServiceHub');
  const [supportEmail, setSupportEmail] = useState('support@servicehub.com');
  const [savedPlatformName, setSavedPlatformName] = useState('ServiceHub');
  const [savedSupportEmail, setSavedSupportEmail] = useState('support@servicehub.com');

  const handleSaveGeneral = () => {
    setSavedPlatformName(platformName);
    setSavedSupportEmail(supportEmail);
    toast.success(t('settings.saveSuccess'));
  };

  // ─── Changement de mot de passe ───────────────────────────────────────────────
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ current: '', newPass: '', confirm: '' });
  const [showPasswords, setShowPasswords] = useState({ current: false, newPass: false, confirm: false });
  const [passwordErrors, setPasswordErrors] = useState<Record<string, string>>({});
  const [passwordLoading, setPasswordLoading] = useState(false);

  const validatePassword = () => {
    const errors: Record<string, string> = {};
    if (!passwordForm.current) errors.current = t('settings.currentReq');
    if (!passwordForm.newPass) errors.newPass = t('settings.newReq');
    else if (passwordForm.newPass.length < 8) errors.newPass = t('settings.newMin');
    if (!passwordForm.confirm) errors.confirm = t('settings.confirmReq');
    else if (passwordForm.newPass !== passwordForm.confirm) errors.confirm = t('settings.confirmMismatch');
    return errors;
  };

  const handlePasswordSubmit = async () => {
    const errors = validatePassword();
    if (Object.keys(errors).length > 0) { setPasswordErrors(errors); return; }

    setPasswordLoading(true);
    try {
      await adminService.changePassword(passwordForm.current, passwordForm.newPass);
      toast.success(t('settings.passwordChanged'));
      setShowPasswordModal(false);
      setPasswordForm({ current: '', newPass: '', confirm: '' });
      setPasswordErrors({});
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Erreur lors du changement de mot de passe';
      if (msg.includes('actuel')) {
        setPasswordErrors({ current: msg });
      } else {
        toast.error(msg);
      }
    } finally {
      setPasswordLoading(false);
    }
  };

  const closeModal = () => {
    setShowPasswordModal(false);
    setPasswordForm({ current: '', newPass: '', confirm: '' });
    setPasswordErrors({});
  };

  // ─── Politique de mot de passe ────────────────────────────────────────────────
  const [twoFA, setTwoFA] = useState(true);
  const [policy, setPolicy] = useState<PasswordPolicy>({
    minLength: 8, requireUppercase: true, requireLowercase: true, requireNumber: true, requireSymbol: false,
  });
  const [savedPolicy, setSavedPolicy] = useState<PasswordPolicy | null>(null);
  const [policyLoading, setPolicyLoading] = useState(false);
  const [policyFetching, setPolicyFetching] = useState(true);

  useEffect(() => {
    adminService.getPasswordPolicy()
      .then(data => { setPolicy(data); setSavedPolicy(data); })
      .catch(() => toast.error('Impossible de charger la politique de mot de passe'))
      .finally(() => setPolicyFetching(false));
  }, []);

  const handleSavePolicy = async () => {
    setPolicyLoading(true);
    try {
      const updated = await adminService.updatePasswordPolicy(policy);
      setSavedPolicy(updated);
      toast.success('Politique de mot de passe mise à jour');
    } catch {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setPolicyLoading(false);
    }
  };

  const policyChanged = JSON.stringify(policy) !== JSON.stringify(savedPolicy);

  // ─── Onglets ──────────────────────────────────────────────────────────────────
  const tabs = [
    { id: 'profile'       as const, label: 'Mon profil',       icon: UserCircle2 },
    { id: 'general'       as const, label: t('settings.tabGeneral'),   icon: SettingsIcon },
    { id: 'security'      as const, label: t('settings.tabSecurity'),  icon: Shield },
    { id: 'notifications' as const, label: 'Notifications',    icon: Bell },
  ];

  const passwordLabels: Record<string, string> = {
    current: t('settings.currentPassword'),
    newPass: t('settings.newPassword'),
    confirm: t('settings.confirmPassword'),
  };

  return (
    <div className="max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-premium-black">{t('settings.title')}</h1>
        <p className="text-premium-gray-500">{t('settings.subtitle')}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Barre d'onglets */}
        <div className="md:col-span-1 space-y-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-premium font-bold transition-all ${
                activeTab === id
                  ? 'bg-white text-premium-orange border border-premium-orange/20'
                  : 'text-premium-gray-500 hover:bg-white font-medium'
              }`}
            >
              <Icon size={20} /> {label}
            </button>
          ))}
        </div>

        <div className="md:col-span-3 space-y-6">

          {/* ══ Onglet Profil ══════════════════════════════════════════════════════ */}
          {activeTab === 'profile' && (
            <div className="premium-card p-6 space-y-6">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <UserCircle2 size={20} className="text-premium-orange" /> Mon profil administrateur
              </h2>

              {profileFetching ? (
                <div className="flex items-center gap-2 text-premium-gray-400">
                  <Loader2 size={16} className="animate-spin" /> Chargement...
                </div>
              ) : (
                <>
                  {/* Avatar + rôle */}
                  <div className="flex items-center gap-5 p-4 bg-premium-gray-50 rounded-2xl border border-premium-gray-100">
                    <div className="w-16 h-16 bg-premium-orange/10 rounded-2xl flex items-center justify-center shrink-0">
                      <span className="text-premium-orange font-black text-2xl uppercase">
                        {(profileForm.firstName?.[0] || profileForm.email?.[0] || 'A').toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-black text-premium-black text-lg">
                        {profileForm.firstName || profileForm.lastName
                          ? `${profileForm.firstName} ${profileForm.lastName}`.trim()
                          : 'Administrateur'}
                      </p>
                      <p className="text-sm text-premium-gray-500">{profileForm.email}</p>
                      <span className="inline-block mt-1 text-[10px] font-black uppercase tracking-widest bg-premium-orange/10 text-premium-orange px-2 py-0.5 rounded-full">
                        {profile?.role || 'ADMIN'}
                      </span>
                    </div>
                  </div>

                  {/* Champs du formulaire */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-premium-gray-700 mb-2">Prénom</label>
                      <input
                        type="text"
                        className="premium-input"
                        value={profileForm.firstName}
                        onChange={e => setProfileForm(p => ({ ...p, firstName: e.target.value }))}
                        placeholder="Prénom"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-premium-gray-700 mb-2">Nom</label>
                      <input
                        type="text"
                        className="premium-input"
                        value={profileForm.lastName}
                        onChange={e => setProfileForm(p => ({ ...p, lastName: e.target.value }))}
                        placeholder="Nom"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium text-premium-gray-700 mb-2">Adresse email</label>
                      <input
                        type="email"
                        className="premium-input"
                        value={profileForm.email}
                        onChange={e => setProfileForm(p => ({ ...p, email: e.target.value }))}
                        placeholder="admin@exemple.com"
                      />
                    </div>
                  </div>

                  {/* Bouton mot de passe */}
                  <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl flex items-center justify-between gap-4">
                    <div>
                      <p className="font-bold text-amber-900 text-sm">Mot de passe</p>
                      <p className="text-xs text-amber-600">Modifiez votre mot de passe de connexion</p>
                    </div>
                    <button
                      onClick={() => setShowPasswordModal(true)}
                      className="shrink-0 px-4 py-2 bg-premium-black text-white text-sm font-bold rounded-xl hover:bg-zinc-800 transition-all flex items-center gap-2"
                    >
                      <Lock size={15} /> Changer
                    </button>
                  </div>

                  {profileChanged && (
                    <div className="flex gap-3 pt-2">
                      <button
                        onClick={() => setProfileForm(savedProfile)}
                        className="flex-1 premium-button-secondary"
                      >
                        {t('settings.cancel')}
                      </button>
                      <button
                        onClick={handleSaveProfile}
                        disabled={profileLoading}
                        className="flex-1 premium-button-primary flex items-center justify-center gap-2"
                      >
                        {profileLoading
                          ? <Loader2 size={16} className="animate-spin" />
                          : <Save size={16} />
                        }
                        Enregistrer
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ══ Onglet Général ═════════════════════════════════════════════════════ */}
          {activeTab === 'general' && (
            <>
              <div className="premium-card p-6">
                <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Globe size={20} className="text-premium-orange" /> {t('settings.platformInfo')}
                </h2>
                <div className="flex flex-col md:flex-row gap-6 items-center">
                  <div className="relative group">
                    <div className="w-24 h-24 bg-premium-gray-100 rounded-3xl flex items-center justify-center border-2 border-dashed border-premium-gray-300">
                      <span className="text-premium-orange font-bold text-2xl">S</span>
                    </div>
                    <label className="absolute -bottom-2 -right-2 bg-premium-black text-white p-2 rounded-xl shadow-lg hover:bg-zinc-800 transition-all cursor-pointer">
                      <Camera size={16} />
                      <input type="file" accept="image/*" className="hidden" onChange={() => toast.success('Logo mis à jour')} />
                    </label>
                  </div>
                  <div className="flex-1 space-y-4 w-full">
                    <div>
                      <label className="block text-sm font-medium text-premium-gray-700 mb-2">{t('settings.platformName')}</label>
                      <input type="text" className="premium-input" value={platformName} onChange={e => setPlatformName(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-premium-gray-700 mb-2">{t('settings.supportEmail')}</label>
                      <input type="email" className="premium-input" value={supportEmail} onChange={e => setSupportEmail(e.target.value)} />
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-4">
                <button onClick={() => { setPlatformName(savedPlatformName); setSupportEmail(savedSupportEmail); }} className="premium-button-secondary">{t('settings.cancel')}</button>
                <button onClick={handleSaveGeneral} className="premium-button-primary">{t('settings.save')}</button>
              </div>
            </>
          )}

          {/* ══ Onglet Sécurité ════════════════════════════════════════════════════ */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              {/* 2FA */}
              <div className="premium-card p-6">
                <h2 className="text-lg font-bold mb-6 flex items-center gap-2">
                  <Lock size={20} className="text-premium-orange" /> {t('settings.securityTitle')}
                </h2>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-premium-gray-50 rounded-xl border border-premium-gray-100">
                    <div>
                      <p className="font-bold text-premium-black">{t('settings.twoFA')}</p>
                      <p className="text-xs text-premium-gray-500">{t('settings.twoFADesc')}</p>
                    </div>
                    <button
                      onClick={() => {
                        setTwoFA(!twoFA);
                        toast.success(twoFA ? t('settings.twoFADisabled') : t('settings.twoFAEnabled'));
                      }}
                      className={`w-12 h-6 rounded-full relative transition-colors duration-200 p-1 ${twoFA ? 'bg-premium-orange' : 'bg-premium-gray-300'}`}
                    >
                      <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all duration-200 ${twoFA ? 'right-1' : 'left-1'}`} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Politique de mot de passe */}
              <div className="premium-card p-6">
                <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
                  <KeyRound size={20} className="text-premium-orange" />
                  Politique de mot de passe
                </h2>
                <p className="text-xs text-premium-gray-500 mb-6">
                  Ces règles s'appliquent à tous les nouveaux comptes créés sur la plateforme.
                </p>

                {policyFetching ? (
                  <div className="flex items-center gap-2 text-premium-gray-400">
                    <Loader2 size={16} className="animate-spin" />
                    <span className="text-sm">Chargement...</span>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-semibold text-premium-black mb-2">Longueur minimale</label>
                      <div className="flex items-center gap-3">
                        <input
                          type="range" min={6} max={32} value={policy.minLength}
                          onChange={e => setPolicy(p => ({ ...p, minLength: parseInt(e.target.value) }))}
                          className="flex-1 accent-premium-orange"
                        />
                        <span className="w-10 text-center font-black text-premium-black text-lg tabular-nums">{policy.minLength}</span>
                        <span className="text-xs text-premium-gray-500">caractères</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-premium-gray-400 mt-1 px-0.5">
                        <span>6</span><span>32</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {([
                        { key: 'requireUppercase', label: 'Lettre majuscule (A–Z)', desc: 'Au moins une majuscule' },
                        { key: 'requireLowercase', label: 'Lettre minuscule (a–z)', desc: 'Au moins une minuscule' },
                        { key: 'requireNumber',    label: 'Chiffre (0–9)',          desc: 'Au moins un chiffre' },
                        { key: 'requireSymbol',    label: 'Symbole (@, #, !, ...)', desc: 'Au moins un symbole spécial' },
                      ] as const).map(({ key, label, desc }) => (
                        <div
                          key={key}
                          className="flex items-center justify-between p-3 bg-premium-gray-50 rounded-xl border border-premium-gray-100 cursor-pointer hover:bg-white transition-colors"
                          onClick={() => setPolicy(p => ({ ...p, [key]: !p[key] }))}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${policy[key] ? 'bg-green-100 text-green-600' : 'bg-premium-gray-200 text-premium-gray-400'}`}>
                              <Check size={16} strokeWidth={2.5} />
                            </div>
                            <div>
                              <p className="font-semibold text-sm text-premium-black">{label}</p>
                              <p className="text-xs text-premium-gray-500">{desc}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); setPolicy(p => ({ ...p, [key]: !p[key] })); }}
                            className={`w-11 h-6 rounded-full relative transition-colors duration-200 shrink-0 ${policy[key] ? 'bg-premium-orange' : 'bg-premium-gray-300'}`}
                          >
                            <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all duration-200 ${policy[key] ? 'right-1' : 'left-1'}`} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl">
                      <p className="text-xs font-bold text-blue-700 mb-2">Règles actives :</p>
                      <ul className="space-y-1">
                        <li className="text-xs text-blue-600">• Minimum {policy.minLength} caractères</li>
                        {policy.requireUppercase && <li className="text-xs text-blue-600">• Au moins une majuscule</li>}
                        {policy.requireLowercase && <li className="text-xs text-blue-600">• Au moins une minuscule</li>}
                        {policy.requireNumber    && <li className="text-xs text-blue-600">• Au moins un chiffre</li>}
                        {policy.requireSymbol    && <li className="text-xs text-blue-600">• Au moins un symbole</li>}
                      </ul>
                    </div>

                    {policyChanged && (
                      <div className="flex gap-3">
                        <button onClick={() => { if (savedPolicy) setPolicy(savedPolicy); }} className="flex-1 premium-button-secondary">Annuler</button>
                        <button onClick={handleSavePolicy} disabled={policyLoading} className="flex-1 premium-button-primary flex items-center justify-center gap-2">
                          {policyLoading ? <Loader2 size={16} className="animate-spin" /> : null}
                          Enregistrer
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ══ Onglet Notifications ═══════════════════════════════════════════════ */}
          {activeTab === 'notifications' && (
            <div className="space-y-6">

              {/* Canal email */}
              <div className="premium-card p-6">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Mail size={20} className="text-premium-orange" /> Canal email
                  </h2>
                  <button
                    onClick={() => setNotif('emailEnabled', !notifPrefs.emailEnabled)}
                    className={`w-12 h-6 rounded-full relative transition-colors duration-200 shrink-0 ${notifPrefs.emailEnabled ? 'bg-premium-orange' : 'bg-premium-gray-300'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-all duration-200 ${notifPrefs.emailEnabled ? 'right-1' : 'left-1'}`} />
                  </button>
                </div>

                <div className={`transition-all duration-300 ${notifPrefs.emailEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
                  <label className="block text-sm font-medium text-premium-gray-700 mb-2">
                    Adresse de réception des alertes
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-premium-gray-400" />
                    <input
                      type="email"
                      className="premium-input pl-9"
                      placeholder="admin@servicehub.ci"
                      value={notifPrefs.notifEmail}
                      onChange={e => setNotif('notifEmail', e.target.value)}
                    />
                  </div>
                  <p className="text-xs text-premium-gray-400 mt-1.5">
                    Laissez vide pour utiliser l'email du compte admin.
                  </p>
                </div>
              </div>

              {/* Événements */}
              <div className="premium-card p-6">
                <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
                  <Zap size={20} className="text-premium-orange" /> Événements à notifier
                </h2>
                <p className="text-xs text-premium-gray-500 mb-5">
                  Choisissez les événements pour lesquels vous souhaitez recevoir une alerte.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {([
                    { key: 'newUser',             icon: UserPlus,    label: 'Nouvelle inscription',          desc: 'Client ou prestataire crée un compte',   color: 'text-blue-500',   bg: 'bg-blue-50' },
                    { key: 'newRequest',          icon: FileText,    label: 'Nouvelle demande',               desc: 'Demande de prestation soumise',          color: 'text-violet-500', bg: 'bg-violet-50' },
                    { key: 'disputeOpened',       icon: Scale,       label: 'Litige ouvert',                  desc: 'Un client ouvre un litige',              color: 'text-red-500',    bg: 'bg-red-50' },
                    { key: 'refundRequest',       icon: RefreshCcw,  label: 'Demande de remboursement',       desc: 'Remboursement demandé par un client',    color: 'text-amber-500',  bg: 'bg-amber-50' },
                    { key: 'paymentFailed',       icon: CreditCard,  label: 'Paiement échoué',                desc: 'Transaction rejetée ou expirée',         color: 'text-rose-500',   bg: 'bg-rose-50' },
                    { key: 'pendingVerification', icon: BadgeCheck,  label: 'Vérification en attente',        desc: 'Prestataire soumet ses documents',        color: 'text-green-500',  bg: 'bg-green-50' },
                    { key: 'subscriptionExpired', icon: Timer,       label: 'Abonnement expiré',              desc: 'Abonnement prestataire arrivé à terme',  color: 'text-slate-500',  bg: 'bg-slate-50' },
                    { key: 'reportedReview',      icon: Flag,        label: 'Avis signalé',                   desc: 'Un avis a été signalé par un utilisateur', color: 'text-orange-500', bg: 'bg-orange-50' },
                  ] as const).map(({ key, icon: Icon, label, desc, color, bg }) => (
                    <div
                      key={key}
                      onClick={() => setNotif(key, !notifPrefs[key])}
                      className={`flex items-center gap-3 p-3 rounded-xl border-2 cursor-pointer transition-all select-none ${
                        notifPrefs[key]
                          ? 'border-premium-orange/40 bg-premium-orange/5'
                          : 'border-premium-gray-100 bg-premium-gray-50 hover:bg-white'
                      }`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${notifPrefs[key] ? bg : 'bg-premium-gray-100'}`}>
                        <Icon size={17} className={notifPrefs[key] ? color : 'text-premium-gray-400'} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-semibold leading-tight ${notifPrefs[key] ? 'text-premium-black' : 'text-premium-gray-500'}`}>{label}</p>
                        <p className="text-[11px] text-premium-gray-400 truncate">{desc}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                        notifPrefs[key] ? 'bg-premium-orange border-premium-orange' : 'border-premium-gray-300'
                      }`}>
                        {notifPrefs[key] && <Check size={11} className="text-white" strokeWidth={3} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Fréquence */}
              <div className="premium-card p-6">
                <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
                  <Bell size={20} className="text-premium-orange" /> Fréquence d'envoi
                </h2>
                <p className="text-xs text-premium-gray-500 mb-5">
                  À quelle fréquence souhaitez-vous recevoir les alertes par email ?
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {([
                    { value: 'immediate', label: 'Immédiate',         desc: 'Dès que l\'événement se produit',    icon: Zap },
                    { value: 'daily',     label: 'Résumé quotidien',  desc: 'Récapitulatif chaque jour à 8h',     icon: Timer },
                    { value: 'weekly',    label: 'Résumé hebdo',      desc: 'Récapitulatif chaque lundi à 8h',    icon: Bell },
                  ] as const).map(({ value, label, desc, icon: Icon }) => (
                    <button
                      key={value}
                      onClick={() => setNotif('frequency', value)}
                      className={`text-left p-4 rounded-2xl border-2 transition-all ${
                        notifPrefs.frequency === value
                          ? 'border-premium-orange bg-premium-orange/5'
                          : 'border-premium-gray-100 bg-premium-gray-50 hover:bg-white'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center mb-3 ${
                        notifPrefs.frequency === value ? 'bg-premium-orange/10' : 'bg-premium-gray-100'
                      }`}>
                        <Icon size={16} className={notifPrefs.frequency === value ? 'text-premium-orange' : 'text-premium-gray-400'} />
                      </div>
                      <p className={`text-sm font-bold ${notifPrefs.frequency === value ? 'text-premium-black' : 'text-premium-gray-500'}`}>{label}</p>
                      <p className="text-[11px] text-premium-gray-400 mt-0.5 leading-snug">{desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Résumé + bouton save */}
              {notifChanged && (
                <div className="flex gap-3 sticky bottom-4">
                  <button
                    onClick={() => setNotifPrefs(savedNotif)}
                    className="flex-1 premium-button-secondary"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={handleSaveNotif}
                    disabled={notifLoading}
                    className="flex-1 premium-button-primary flex items-center justify-center gap-2"
                  >
                    {notifLoading
                      ? <Loader2 size={16} className="animate-spin" />
                      : <Save size={16} />
                    }
                    Enregistrer
                  </button>
                </div>
              )}
            </div>
          )}

        </div>
      </div>

      {/* ══ Modal changement de mot de passe ══════════════════════════════════════ */}
      {showPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-premium-orange/10 rounded-xl flex items-center justify-center">
                  <KeyRound size={20} className="text-premium-orange" />
                </div>
                <h3 className="text-xl font-bold text-premium-black">{t('settings.modalTitle')}</h3>
              </div>
              <button onClick={closeModal} className="text-premium-gray-400 hover:text-premium-black transition-colors p-1 rounded-lg hover:bg-premium-gray-50">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              {(['current', 'newPass', 'confirm'] as const).map((field) => (
                <div key={field}>
                  <label className="block text-sm font-medium text-premium-gray-700 mb-2">{passwordLabels[field]}</label>
                  <div className="relative">
                    <input
                      type={showPasswords[field] ? 'text' : 'password'}
                      className={`premium-input pr-12 ${passwordErrors[field] ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}`}
                      value={passwordForm[field]}
                      onChange={e => {
                        setPasswordForm({ ...passwordForm, [field]: e.target.value });
                        if (passwordErrors[field]) setPasswordErrors({ ...passwordErrors, [field]: '' });
                      }}
                      onKeyDown={e => e.key === 'Enter' && handlePasswordSubmit()}
                      placeholder={field === 'current' ? '••••••••' : field === 'newPass' ? 'Nouveau mot de passe' : 'Confirmer'}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPasswords({ ...showPasswords, [field]: !showPasswords[field] })}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-premium-gray-400 hover:text-premium-gray-600"
                    >
                      {showPasswords[field] ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {passwordErrors[field] && (
                    <p className="text-xs text-red-500 mt-1 flex items-center gap-1">
                      <span className="inline-block w-1 h-1 bg-red-500 rounded-full" />
                      {passwordErrors[field]}
                    </p>
                  )}
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={closeModal} className="flex-1 premium-button-secondary" disabled={passwordLoading}>
                {t('settings.cancel')}
              </button>
              <button
                onClick={handlePasswordSubmit}
                disabled={passwordLoading}
                className="flex-1 premium-button-primary flex items-center justify-center gap-2"
              >
                {passwordLoading
                  ? <><Loader2 size={16} className="animate-spin" /> Modification...</>
                  : t('settings.confirm')
                }
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
