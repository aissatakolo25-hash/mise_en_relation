import { useState, useRef, useEffect } from 'react';
import { X, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import type { RootState } from '../store';
import { privacyPolicyFR, privacyPolicyEN } from '../data/privacyPolicy';

interface Props {
  isOpen: boolean;
  onAccept: () => void;
  onClose: () => void;
}

const PrivacyPolicyModal = ({ isOpen, onAccept, onClose }: Props) => {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [hasReadAll, setHasReadAll] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);
  const { language } = useSelector((state: RootState) => state.ui);

  const sections = language === 'en' ? privacyPolicyEN : privacyPolicyFR;

  // Remet à zéro la progression à chaque ouverture
  useEffect(() => {
    if (isOpen) {
      setScrollProgress(0);
      setHasReadAll(false);
      if (contentRef.current) {
        contentRef.current.scrollTop = 0;
      }
    }
  }, [isOpen]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const scrollable = el.scrollHeight - el.clientHeight;
    if (scrollable <= 0) {
      setHasReadAll(true);
      setScrollProgress(1);
      return;
    }
    const progress = el.scrollTop / scrollable;
    setScrollProgress(Math.min(progress, 1));
    if (progress >= 0.92) {
      setHasReadAll(true);
    }
  };

  const handleAccept = () => {
    onAccept();
    onClose();
  };

  const pct = Math.round(scrollProgress * 100);

  const labels = {
    fr: {
      title: 'Politique de Confidentialité',
      readProgress: 'Progression de lecture',
      readAll: 'Lu intégralement',
      scrollHint: 'Faites défiler jusqu\'à la fin pour accepter',
      accept: 'J\'ai lu et j\'accepte',
      close: 'Fermer',
      updatedAt: 'Dernière mise à jour : juin 2026',
    },
    en: {
      title: 'Privacy Policy',
      readProgress: 'Reading progress',
      readAll: 'Fully read',
      scrollHint: 'Scroll to the end to accept',
      accept: 'I have read and I accept',
      close: 'Close',
      updatedAt: 'Last updated: June 2026',
    },
  };
  const L = labels[language === 'en' ? 'en' : 'fr'];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', damping: 30, stiffness: 350 }}
            className="relative bg-white dark:bg-slate-900 rounded-[2rem] shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col border border-slate-100 dark:border-slate-700 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Barre de progression (en haut, collante) */}
            <div className="h-1.5 bg-slate-100 dark:bg-slate-800 shrink-0">
              <motion.div
                className={`h-full transition-colors duration-500 ${hasReadAll ? 'bg-green-500' : 'bg-primary-500'}`}
                style={{ width: `${pct}%` }}
                transition={{ duration: 0.1 }}
              />
            </div>

            {/* En-tête */}
            <div className="flex items-center justify-between px-8 py-5 border-b border-slate-100 dark:border-slate-800 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-2xl flex items-center justify-center">
                  <ShieldCheck size={20} className="text-primary-600 dark:text-primary-400" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 dark:text-white leading-tight">{L.title}</h2>
                  <p className="text-xs text-slate-400 dark:text-slate-500">{L.updatedAt}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
              >
                <X size={20} />
              </button>
            </div>

            {/* Indicateur de progression */}
            <div className="px-8 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800 shrink-0 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {hasReadAll ? (
                  <CheckCircle2 size={16} className="text-green-500" />
                ) : (
                  <AlertCircle size={16} className="text-amber-500" />
                )}
                <span className={`text-xs font-bold ${hasReadAll ? 'text-green-600 dark:text-green-400' : 'text-slate-500 dark:text-slate-400'}`}>
                  {hasReadAll ? L.readAll : L.scrollHint}
                </span>
              </div>
              <span className={`text-xs font-black tabular-nums ${hasReadAll ? 'text-green-600 dark:text-green-400' : 'text-slate-400'}`}>
                {pct}%
              </span>
            </div>

            {/* Contenu défilant */}
            <div
              ref={contentRef}
              onScroll={handleScroll}
              className="flex-1 overflow-y-auto px-8 py-6 space-y-8 scroll-smooth"
            >
              {sections.map((section) => (
                <div key={section.title}>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white mb-3 uppercase tracking-wide">
                    {section.title}
                  </h3>
                  <div className="space-y-2">
                    {section.content.map((para, i) => (
                      <p key={i} className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {para}
                      </p>
                    ))}
                  </div>
                </div>
              ))}

              {/* Séparateur de fin */}
              <div className="flex items-center gap-3 pt-2 pb-4">
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                <ShieldCheck size={18} className="text-slate-300 dark:text-slate-600" />
                <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
              </div>
            </div>

            {/* Pied de modal — bouton d'acceptation */}
            <div className="px-8 py-5 border-t border-slate-100 dark:border-slate-800 shrink-0 bg-white dark:bg-slate-900">
              <motion.button
                onClick={hasReadAll ? handleAccept : undefined}
                disabled={!hasReadAll}
                whileTap={hasReadAll ? { scale: 0.97 } : {}}
                className={`w-full py-4 rounded-2xl font-black text-sm uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-2 ${
                  hasReadAll
                    ? 'bg-green-500 hover:bg-green-600 text-white shadow-lg shadow-green-500/25 cursor-pointer'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                }`}
              >
                {hasReadAll
                  ? <><CheckCircle2 size={18} /> {L.accept}</>
                  : <>{L.scrollHint}</>
                }
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PrivacyPolicyModal;
