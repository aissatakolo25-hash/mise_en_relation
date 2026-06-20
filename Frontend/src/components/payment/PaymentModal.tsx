// Modal de paiement — 3 étapes : choix du mode / traitement / confirmation
import { useState } from 'react';
import { CreditCard, Smartphone, ShieldCheck, X, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Props : isOpen (visibilité), onClose (fermeture), amount (montant), onSuccess (callback après paiement)
const PaymentModal = ({ isOpen, onClose, amount, onSuccess }: { isOpen: boolean; onClose: () => void; amount: string; onSuccess?: () => void }) => {
  const [method, setMethod] = useState('card'); // Mode de paiement sélectionné
  const [step, setStep] = useState(1);          // Étape courante (1 = formulaire, 2 = traitement, 3 = succès)

  // Méthodes de paiement disponibles avec leur couleur de marque
  const methods = [
    { id: 'orange', name: 'Orange Money', icon: Smartphone, color: 'bg-[#FF6600]' },
    { id: 'wave', name: 'Wave', icon: Smartphone, color: 'bg-[#1D9BF0]' },
    { id: 'mtn', name: 'MTN MoMo', icon: Smartphone, color: 'bg-[#FFCC00]' },
    { id: 'card', name: 'Carte Bancaire', icon: CreditCard, color: 'bg-primary-600' },
  ];

  // Simule le traitement du paiement (2s de délai avant confirmation)
  const handlePay = () => {
    setStep(2); // Passe à l'écran de traitement
    setTimeout(() => {
      setStep(3);       // Passe à l'écran de succès
      onSuccess?.();    // Appelle le callback parent si défini (crée la demande en BDD)
    }, 2000);
  };

  // Ne rend rien si le modal est fermé
  if (!isOpen) return null;

  return (
    // Overlay plein écran centré
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Fond sombre avec flou — ferme le modal au clic */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Carte du modal animée */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative bg-white w-full max-w-lg rounded-[2.5rem] overflow-hidden shadow-2xl max-h-[90dvh] overflow-y-auto"
      >
        <div className="p-5 sm:p-8">
          {/* En-tête du modal */}
          <div className="flex justify-between items-center mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Paiement Sécurisé</h2>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors shrink-0">
              <X size={22} />
            </button>
          </div>

          {/* AnimatePresence gère les transitions entre les 3 étapes */}
          <AnimatePresence mode="wait">

            {/* Étape 1 : Choix du mode de paiement et saisie des informations */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                {/* Affichage du montant total */}
                <div className="bg-slate-50 p-4 sm:p-6 rounded-2xl mb-6 sm:mb-8 border border-slate-100 flex justify-between items-center">
                  <span className="text-slate-500 font-medium text-sm sm:text-base">Total à payer</span>
                  <span className="text-xl sm:text-2xl font-bold text-slate-900">{amount} FCFA</span>
                </div>

                {/* Grille des méthodes de paiement */}
                <div className="grid grid-cols-2 gap-3 mb-6 sm:mb-8">
                  {methods.map((m) => (
                    <button
                      key={m.id}
                      onClick={() => setMethod(m.id)} // Sélectionne le mode de paiement
                      className={`p-4 rounded-2xl border-2 flex flex-col gap-3 transition-all ${
                        method === m.id ? 'border-primary-600 bg-primary-50' : 'border-slate-100 hover:border-slate-200'
                      }`}
                    >
                      <div className={`w-10 h-10 rounded-xl ${m.color} text-white flex items-center justify-center`}>
                        <m.icon size={20} />
                      </div>
                      <span className="font-bold text-sm text-slate-900">{m.name}</span>
                    </button>
                  ))}
                </div>

                {/* Formulaire adaptatif selon le mode sélectionné */}
                <div className="space-y-4">
                  {method === 'card' ? (
                    // Champs pour carte bancaire
                    <div className="space-y-4">
                      <input type="text" placeholder="Numéro de carte" className="input-field" />
                      <div className="grid grid-cols-2 gap-4">
                        <input type="text" placeholder="MM/YY" className="input-field" />
                        <input type="text" placeholder="CVC" className="input-field" />
                      </div>
                    </div>
                  ) : (
                    // Champ pour Mobile Money (numéro de téléphone)
                    <input type="text" placeholder="Numéro de téléphone" className="input-field" />
                  )}
                </div>

                {/* Bouton de paiement */}
                <button
                  onClick={handlePay}
                  className="btn-primary w-full py-3 sm:py-4 text-base sm:text-lg font-bold mt-6 sm:mt-8 flex items-center justify-center gap-2"
                >
                  <ShieldCheck size={20} />
                  Payer maintenant
                </button>
              </motion.div>
            )}

            {/* Étape 2 : Écran de traitement en cours (spinner) */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-12 flex flex-col items-center justify-center"
              >
                <div className="w-16 h-16 border-4 border-primary-100 border-t-primary-600 rounded-full animate-spin mb-6"></div>
                <h3 className="text-xl font-bold text-slate-900">Traitement en cours...</h3>
                <p className="text-slate-500 mt-2 text-center">Veuillez ne pas fermer cette fenêtre.</p>
              </motion.div>
            )}

            {/* Étape 3 : Confirmation du succès du paiement */}
            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-12 flex flex-col items-center justify-center"
              >
                {/* Icône de validation verte */}
                <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                  <Check size={40} strokeWidth={3} />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 text-center">Paiement Réussi !</h3>
                <p className="text-slate-500 mt-2 text-center max-w-xs">
                  Votre réservation a été confirmée. Vous recevrez une notification par email.
                </p>
                {/* Bouton retour — ferme le modal */}
                <button
                  onClick={onClose}
                  className="btn-primary px-8 py-3 mt-8"
                >
                  Retour au dashboard
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default PaymentModal;
