import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Loader2, ShieldCheck, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/axios';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const txn = searchParams.get('txn');
  const [status, setStatus] = useState<'checking' | 'success' | 'pending'>('checking');
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!txn) { setStatus('pending'); return; }
    const check = async () => {
      try {
        const { data } = await api.get(`/payments/check/${txn}`);
        if (data.payment?.status === 'COMPLETED') {
          setStatus('success');
          setOrderId(data.payment?.orderId || null);
        } else {
          setStatus('pending');
        }
      } catch {
        setStatus('pending');
      }
    };
    check();
  }, [txn]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-12 max-w-md w-full text-center border border-slate-100"
      >
        {status === 'checking' ? (
          <>
            <Loader2 className="animate-spin text-primary-600 mx-auto mb-6" size={56} />
            <h2 className="text-2xl font-black text-slate-900 mb-3">Vérification du paiement…</h2>
            <p className="text-slate-500">Nous confirmons votre transaction avec CinetPay.</p>
          </>
        ) : status === 'success' ? (
          <>
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="text-green-500" size={40} />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-3">Paiement réussi !</h2>
            <p className="text-slate-500 mb-4">
              Votre paiement a été confirmé. Les fonds sont sécurisés dans notre système d'escrow jusqu'à la livraison.
            </p>
            <div className="bg-green-50 border border-green-100 rounded-2xl p-4 mb-8 text-left">
              <div className="flex items-center gap-2 text-green-700 text-sm font-semibold mb-2">
                <ShieldCheck size={16} />
                Fonds sécurisés par escrow
              </div>
              <p className="text-xs text-green-600">
                Les fonds seront libérés au prestataire uniquement après votre confirmation de livraison.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              {orderId && (
                <Link
                  to="/client/dashboard"
                  className="bg-primary-600 hover:bg-primary-700 text-white font-black py-4 px-8 rounded-2xl transition-all flex items-center justify-center gap-2"
                >
                  Voir ma commande <ArrowRight size={18} />
                </Link>
              )}
              <Link to="/" className="text-slate-500 hover:text-slate-700 font-medium text-sm">
                Retour à l'accueil
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Loader2 className="text-yellow-500" size={40} />
            </div>
            <h2 className="text-2xl font-black text-slate-900 mb-3">Paiement en traitement</h2>
            <p className="text-slate-500 mb-8">
              Votre paiement est en cours de traitement. Vous recevrez une notification dès la confirmation.
            </p>
            <Link to="/client/dashboard" className="btn-primary py-4 px-8">
              Voir mes commandes
            </Link>
          </>
        )}
      </motion.div>
    </div>
  );
};

export default PaymentSuccess;
