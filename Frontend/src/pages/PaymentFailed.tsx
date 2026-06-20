import { Link, useSearchParams } from 'react-router-dom';
import { XCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

const PaymentFailed = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order');

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-3xl shadow-2xl p-12 max-w-md w-full text-center border border-slate-100"
      >
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="text-red-500" size={40} />
        </div>
        <h2 className="text-3xl font-black text-slate-900 mb-3">Paiement échoué</h2>
        <p className="text-slate-500 mb-8">
          Votre paiement n'a pas pu être traité. Vérifiez vos informations de paiement et réessayez.
        </p>
        <div className="flex flex-col gap-3">
          {orderId && (
            <Link
              to="/client/dashboard"
              className="bg-primary-600 hover:bg-primary-700 text-white font-black py-4 px-8 rounded-2xl transition-all flex items-center justify-center gap-2"
            >
              <RefreshCw size={18} /> Réessayer
            </Link>
          )}
          <Link to="/" className="text-slate-500 hover:text-slate-700 font-medium text-sm">
            Retour à l'accueil
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentFailed;
