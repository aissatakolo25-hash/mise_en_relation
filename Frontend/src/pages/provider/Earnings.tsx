import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, TrendingUp, DollarSign, Lock, Loader2, CheckCircle2, Clock, ArrowLeft, Smartphone, Pencil, X, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';

const OPERATORS = [
  { value: 'ORANGE', label: 'Orange Money' },
  { value: 'MTN',    label: 'MTN Mobile Money' },
  { value: 'WAVE',   label: 'Wave' },
  { value: 'MOOV',   label: 'Moov Money' },
];

const ProviderEarnings = () => {
  const [escrows, setEscrows]   = useState<any[]>([]);
  const [loading, setLoading]   = useState(true);
  const [profile, setProfile]   = useState<any>(null);

  const [editing, setEditing]   = useState(false);
  const [phone, setPhone]       = useState('');
  const [operator, setOperator] = useState('');
  const [saving, setSaving]     = useState(false);
  const [saved, setSaved]       = useState(false);
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    api.get('/escrow')
      .then(res => setEscrows(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
    api.get('/providers/me')
      .then(res => {
        setProfile(res.data);
        setPhone(res.data.mobileMoneyNumber || '');
        setOperator(res.data.mobileMoneyOperator || '');
      })
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!phone.trim()) { setSaveError('Entrez un numéro.'); return; }
    if (!operator)     { setSaveError('Choisissez un opérateur.'); return; }
    setSaveError('');
    setSaving(true);
    try {
      await api.put('/providers/profile', {
        mobileMoneyNumber:   phone.trim(),
        mobileMoneyOperator: operator
      });
      setProfile((p: any) => ({ ...p, mobileMoneyNumber: phone.trim(), mobileMoneyOperator: operator }));
      setEditing(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setSaveError('Erreur lors de la sauvegarde. Réessayez.');
    } finally {
      setSaving(false);
    }
  };

  const held     = escrows.filter(e => e.escrowStatus === 'HELD');
  const released = escrows.filter(e => e.escrowStatus === 'RELEASED');
  const refunded = escrows.filter(e => e.escrowStatus === 'REFUNDED');

  const totalHeld     = held.reduce((s, e) => s + Number(e.amount), 0);
  const totalReleased = released.reduce((s, e) => s + Number(e.amount), 0);
  const totalRefunded = refunded.reduce((s, e) => s + Number(e.amount), 0);

  const operatorLabel = OPERATORS.find(o => o.value === profile?.mobileMoneyOperator)?.label;

  return (
    <div className="min-h-screen bg-slate-50 pt-24 pb-16">
      <div className="container mx-auto px-4 md:px-6 max-w-4xl">
        <Link to="/provider/dashboard" className="inline-flex items-center gap-2 text-slate-500 hover:text-primary-600 transition-colors font-medium text-sm mb-6 group">
          <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          Tableau de bord
        </Link>
        <div className="space-y-6">
          <div>
            <h2 className="text-2xl font-black text-slate-900">Mes revenus & séquestre</h2>
            <p className="text-slate-500 text-sm mt-1">Suivez vos fonds bloqués et versements reçus</p>
          </div>

          {/* Stat cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                label: 'En séquestre (bloqué)',
                value: `${totalHeld.toLocaleString()} XOF`,
                icon: Lock,
                color: 'text-blue-600',
                bg: 'bg-blue-50',
                desc: 'Sera libéré après confirmation du client'
              },
              {
                label: 'Revenus reçus',
                value: `${totalReleased.toLocaleString()} XOF`,
                icon: TrendingUp,
                color: 'text-green-600',
                bg: 'bg-green-50',
                desc: `${released.length} prestation(s) terminée(s)`
              },
              {
                label: 'Remboursés',
                value: `${totalRefunded.toLocaleString()} XOF`,
                icon: DollarSign,
                color: 'text-slate-500',
                bg: 'bg-slate-100',
                desc: `${refunded.length} litige(s) remboursé(s)`
              },
            ].map((stat, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -3 }}
                className="bg-white rounded-2xl border border-slate-100 p-6"
              >
                <div className={`w-12 h-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
                  <stat.icon size={22} />
                </div>
                <p className={`text-2xl font-black ${stat.color}`}>{stat.value}</p>
                <p className="text-slate-600 font-semibold text-sm mt-1">{stat.label}</p>
                <p className="text-xs text-slate-400 mt-1">{stat.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Mobile Money section */}
          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                  <Smartphone size={20} />
                </div>
                <div>
                  <p className="font-bold text-slate-900 text-sm">Compte de réception Mobile Money</p>
                  <p className="text-xs text-slate-400">Les fonds libérés sont virés automatiquement sur ce numéro</p>
                </div>
              </div>
              {!editing && (
                <button
                  onClick={() => { setEditing(true); setSaved(false); }}
                  className="flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:text-primary-700 transition-colors px-3 py-1.5 rounded-lg hover:bg-primary-50"
                >
                  <Pencil size={13} />
                  {profile?.mobileMoneyNumber ? 'Modifier' : 'Configurer'}
                </button>
              )}
            </div>

            <AnimatePresence mode="wait">
              {!editing ? (
                <motion.div
                  key="display"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  {profile?.mobileMoneyNumber ? (
                    <div className="flex items-center gap-4 bg-slate-50 rounded-xl px-4 py-3">
                      <div className="flex-grow">
                        <p className="text-sm font-black text-slate-900">{profile.mobileMoneyNumber}</p>
                        {operatorLabel && (
                          <p className="text-xs text-slate-500 mt-0.5">{operatorLabel}</p>
                        )}
                      </div>
                      <CheckCircle2 size={18} className="text-green-500 shrink-0" />
                    </div>
                  ) : (
                    <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3">
                      <p className="text-sm font-bold text-amber-700">Aucun numéro configuré</p>
                      <p className="text-xs text-amber-600 mt-0.5">
                        Sans numéro Mobile Money, les virements ne pourront pas être effectués automatiquement.
                      </p>
                    </div>
                  )}
                  {saved && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-xs text-green-600 font-bold mt-2 flex items-center gap-1"
                    >
                      <CheckCircle2 size={12} /> Numéro enregistré avec succès
                    </motion.p>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="space-y-3"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1.5">Opérateur</label>
                      <select
                        value={operator}
                        onChange={e => setOperator(e.target.value)}
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="">Choisir un opérateur</option>
                        {OPERATORS.map(op => (
                          <option key={op.value} value={op.value}>{op.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1.5">Numéro Mobile Money</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        placeholder="07 00 00 00 00"
                        className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  {saveError && (
                    <p className="text-xs text-red-500 font-medium">{saveError}</p>
                  )}

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-black transition-colors disabled:opacity-50"
                    >
                      {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                      Enregistrer
                    </button>
                    <button
                      onClick={() => {
                        setEditing(false);
                        setPhone(profile?.mobileMoneyNumber || '');
                        setOperator(profile?.mobileMoneyOperator || '');
                        setSaveError('');
                      }}
                      className="flex items-center gap-1.5 px-4 py-2 text-slate-500 text-sm font-medium rounded-xl hover:bg-slate-100 transition-colors"
                    >
                      <X size={14} />
                      Annuler
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Escrow info box */}
          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex gap-4 items-start">
            <Shield className="text-blue-500 shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-bold text-blue-800 mb-1">Système d'escrow sécurisé</p>
              <p className="text-xs text-blue-700">
                Les fonds sont bloqués dès que votre client paie. Ils vous sont versés automatiquement 7 jours après confirmation de livraison,
                ou dès que le client confirme manuellement. En cas de litige, un admin tranche.
              </p>
            </div>
          </div>

          {/* Escrow list */}
          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-primary-600" size={40} />
            </div>
          ) : escrows.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-100 p-16 text-center">
              <DollarSign className="mx-auto mb-4 text-slate-300" size={48} />
              <p className="text-slate-500 font-medium">Aucune transaction pour le moment</p>
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="font-black text-slate-900">Historique</h3>
              {escrows.map(escrow => (
                <div
                  key={escrow.id}
                  className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-col sm:flex-row sm:items-center gap-4"
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    escrow.escrowStatus === 'HELD'     ? 'bg-blue-50 text-blue-500' :
                    escrow.escrowStatus === 'RELEASED' ? 'bg-green-50 text-green-500' :
                    'bg-slate-100 text-slate-400'
                  }`}>
                    {escrow.escrowStatus === 'HELD'     ? <Lock size={18} /> :
                     escrow.escrowStatus === 'RELEASED' ? <CheckCircle2 size={18} /> :
                     <Clock size={18} />}
                  </div>
                  <div className="flex-grow">
                    <p className="text-sm font-bold text-slate-900">{escrow.title || `Commande #${escrow.id?.slice(0, 8)}`}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(escrow.createdAt).toLocaleDateString('fr-FR')}
                      {escrow.releasedAt && ` → libéré le ${new Date(escrow.releasedAt).toLocaleDateString('fr-FR')}`}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-black text-slate-900">{Number(escrow.amount).toLocaleString()} {escrow.currency}</p>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      escrow.escrowStatus === 'HELD'     ? 'bg-blue-100 text-blue-700' :
                      escrow.escrowStatus === 'RELEASED' ? 'bg-green-100 text-green-700' :
                      'bg-slate-100 text-slate-500'
                    }`}>
                      {escrow.escrowStatus === 'HELD' ? 'Bloqué' : escrow.escrowStatus === 'RELEASED' ? 'Libéré' : 'Remboursé'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProviderEarnings;
