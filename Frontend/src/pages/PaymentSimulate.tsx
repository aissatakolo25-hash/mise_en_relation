import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle, Shield, CreditCard, Loader2, AlertTriangle, Zap } from 'lucide-react';
import api from '../api/axios';

const PaymentSimulate = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const txn      = searchParams.get('txn')      || '';
  const amount   = searchParams.get('amount')   || '0';
  const currency = searchParams.get('currency') || 'XOF';
  const title    = searchParams.get('title')    || 'Prestation';
  const type     = searchParams.get('type')     || 'order'; // 'order' | 'subscription'

  const [loading, setLoading] = useState<'success' | 'fail' | null>(null);
  const [error, setError]     = useState('');

  const simulate = async (success: boolean) => {
    if (loading) return;
    setLoading(success ? 'success' : 'fail');
    setError('');
    try {
      if (type === 'subscription') {
        await api.post('/subscriptions/simulate', { txn, success });
        navigate(success ? `/subscription/success?txn=${txn}` : '/subscription/cancel');
      } else {
        await api.post(`/payments/simulate/${txn}`, { success });
        navigate(success ? `/payment/success?txn=${txn}` : '/payment/cancel');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Une erreur est survenue');
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 16 }}
        className="w-full max-w-md"
      >
        {/* Badge mode test */}
        <div className="flex justify-center mb-6">
          <span className="flex items-center gap-2 bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-widest">
            <Zap size={12} /> Mode simulation — Dev
          </span>
        </div>

        {/* Card principale */}
        <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-900 p-8 text-center">
            <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20">
              <CreditCard className="text-white" size={28} />
            </div>
            <h2 className="text-xl font-black text-white mb-1">Simulation de paiement</h2>
            <p className="text-slate-400 text-sm">Interface de test CinetPay</p>
          </div>

          {/* Détails */}
          <div className="p-8">
            <div className="bg-slate-50 rounded-2xl p-5 mb-6 space-y-3">
              <div className="flex justify-between items-start">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Prestation</span>
                <span className="text-sm font-black text-slate-900 text-right max-w-[200px]">{title}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Montant</span>
                <span className="text-xl font-black text-slate-900">
                  {Number(amount).toLocaleString()} <span className="text-sm text-slate-400">{currency}</span>
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Transaction</span>
                <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded-lg truncate max-w-[160px]">{txn}</span>
              </div>
            </div>

            {/* Info escrow */}
            <div className="flex items-start gap-3 bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6">
              <Shield className="text-blue-500 shrink-0 mt-0.5" size={16} />
              <p className="text-xs text-blue-700 leading-relaxed">
                En production, CinetPay gère le paiement réel. Ici, choisissez le scénario à simuler pour tester le flux complet.
              </p>
            </div>

            {/* Boutons simulation */}
            <div className="space-y-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => simulate(true)}
                disabled={loading !== null}
                className="w-full flex items-center justify-center gap-3 bg-green-600 hover:bg-green-700 text-white font-black py-4 px-6 rounded-2xl transition-all disabled:opacity-60 shadow-lg shadow-green-600/20"
              >
                {loading === 'success' ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <CheckCircle2 size={20} />
                )}
                {loading === 'success' ? 'Traitement…' : 'Simuler un paiement réussi'}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => simulate(false)}
                disabled={loading !== null}
                className="w-full flex items-center justify-center gap-3 border-2 border-red-200 text-red-600 hover:bg-red-50 font-black py-4 px-6 rounded-2xl transition-all disabled:opacity-60"
              >
                {loading === 'fail' ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <XCircle size={20} />
                )}
                {loading === 'fail' ? 'Traitement…' : 'Simuler un paiement échoué'}
              </motion.button>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 flex items-center gap-2 bg-red-50 border border-red-100 text-red-600 text-sm p-3 rounded-xl"
              >
                <AlertTriangle size={14} className="shrink-0" />
                {error}
              </motion.div>
            )}

            <p className="text-center text-xs text-slate-400 mt-6">
              Cette page n'apparaît qu'en mode développement.<br />
              En production, le client est redirigé vers CinetPay.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentSimulate;
