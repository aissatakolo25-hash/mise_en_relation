import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Crown, Loader2, XCircle, ArrowRight, Zap } from 'lucide-react';
import api from '../api/axios';

const SubscriptionSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const txn = searchParams.get('txn') || '';

  const [status, setStatus] = useState<'loading' | 'success' | 'failed'>('loading');
  const [plan, setPlan] = useState('');

  useEffect(() => {
    if (!txn) { setStatus('failed'); return; }

    const check = async () => {
      try {
        const { data } = await api.get(`/subscriptions/check/${txn}`);
        const activePlans = ['STANDARD_MONTHLY', 'STANDARD_YEARLY', 'PREMIUM_MONTHLY', 'PREMIUM_YEARLY'];
        if (data.status === 'ACTIVE' && activePlans.includes(data.plan)) {
          const labels: Record<string, string> = {
            STANDARD_MONTHLY: 'Standard Mensuel',
            STANDARD_YEARLY:  'Standard Annuel',
            PREMIUM_MONTHLY:  'Premium Mensuel',
            PREMIUM_YEARLY:   'Premium Annuel',
          };
          setPlan(labels[data.plan] || data.plan);
          setStatus('success');
        } else {
          setStatus('failed');
        }
      } catch {
        setStatus('failed');
      }
    };

    // Attendre un court délai pour laisser le webhook se traiter
    const timer = setTimeout(check, 1500);
    return () => clearTimeout(timer);
  }, [txn]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden">
          {status === 'loading' && (
            <div className="p-16 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-primary-50 rounded-[2rem] flex items-center justify-center mb-6">
                <Loader2 className="animate-spin text-primary-600" size={40} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 mb-2">Vérification en cours…</h2>
              <p className="text-slate-500 text-sm">Nous confirmons votre abonnement</p>
            </div>
          )}

          {status === 'success' && (
            <>
              <div className={`p-8 text-center ${plan.startsWith('Premium') ? 'bg-gradient-to-r from-amber-400 to-orange-500' : 'bg-gradient-to-r from-primary-500 to-primary-700'}`}>
                <div className="w-20 h-20 bg-white/20 rounded-[2rem] flex items-center justify-center mx-auto mb-4 border border-white/30">
                  {plan.startsWith('Premium') ? <Crown className="text-white" size={40} /> : <Zap className="text-white" size={40} />}
                </div>
                <h2 className="text-2xl font-black text-white mb-1">Abonnement activé !</h2>
                <p className="text-white/80 text-sm">Plan {plan} activé avec succès</p>
              </div>
              <div className="p-8 space-y-4">
                <div className={`border rounded-2xl p-5 space-y-3 ${plan.startsWith('Premium') ? 'bg-amber-50 border-amber-100' : 'bg-primary-50 border-primary-100'}`}>
                  {(plan.startsWith('Premium')
                    ? ['Badge Premium ⭐ sur votre profil', 'Position boostée dans les recherches', 'Contacts clients illimités', 'Statistiques avancées']
                    : ['Profil public visible', '10 contacts clients/mois', 'Avis et évaluations clients', 'Tableau de bord prestataire']
                  ).map(feature => (
                    <div key={feature} className="flex items-center gap-3">
                      <CheckCircle2 className={`shrink-0 ${plan.startsWith('Premium') ? 'text-amber-500' : 'text-primary-500'}`} size={18} />
                      <span className="text-sm font-medium text-slate-700">{feature}</span>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => navigate('/provider/dashboard')}
                  className="w-full flex items-center justify-center gap-3 bg-slate-900 hover:bg-primary-600 text-white font-black py-4 rounded-2xl transition-all shadow-lg"
                >
                  Accéder à mon tableau de bord
                  <ArrowRight size={20} />
                </button>
              </div>
            </>
          )}

          {status === 'failed' && (
            <div className="p-10 flex flex-col items-center text-center">
              <div className="w-20 h-20 bg-red-50 rounded-[2rem] flex items-center justify-center mb-6">
                <XCircle className="text-red-500" size={40} />
              </div>
              <h2 className="text-2xl font-black text-slate-900 mb-3">Paiement non confirmé</h2>
              <p className="text-slate-500 text-sm mb-8 leading-relaxed">
                Votre abonnement n'a pas pu être activé. Vous pouvez réessayer depuis votre tableau de bord.
              </p>
              <div className="flex gap-3 w-full">
                <button
                  onClick={() => navigate('/provider/dashboard')}
                  className="flex-1 py-4 bg-slate-100 text-slate-700 font-bold rounded-2xl hover:bg-slate-200 transition-all"
                >
                  Tableau de bord
                </button>
                <button
                  onClick={() => navigate('/provider/dashboard')}
                  className="flex-1 flex items-center justify-center gap-2 py-4 bg-primary-600 text-white font-bold rounded-2xl hover:bg-primary-700 transition-all"
                >
                  <Zap size={18} />
                  Réessayer
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default SubscriptionSuccess;
