import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../store';
import { getMe } from '../store/slices/authSlice';
import api from '../api/axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Camera,
  FileText,
  MapPin,
  Briefcase,
  Coins,
  User,
  Upload,
  Info,
  AlertCircle
} from 'lucide-react';

const BecomeProvider = () => {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);

  // Redirige vers la connexion si non authentifié
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    avatar: null as File | null,
    domain: '',
    neighborhood: '',
    description: '',
    hourlyRate: '',
    certificationPhoto: null as File | null,
  });

  const domains = [
    'Plomberie', 'Électricité', 'Coiffure', 'Mécanique', 
    'Ménage', 'Jardinage', 'Informatique', 'Peinture',
    'Menuiserie', 'Cours particuliers', 'Livraison', 'Bricolage'
  ];

  const handleNext = () => setStep(s => s + 1);
  const handlePrev = () => setStep(s => s - 1);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, field: 'avatar' | 'certificationPhoto') => {
    if (e.target.files && e.target.files[0]) {
      setFormData({ ...formData, [field]: e.target.files[0] });
    }
  };

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');
    try {
      const data = new FormData();
      data.append('firstName', formData.firstName);
      data.append('lastName', formData.lastName);
      data.append('domain', formData.domain);
      data.append('neighborhood', formData.neighborhood);
      data.append('description', formData.description);
      data.append('hourlyRate', String(Number(formData.hourlyRate)));
      if (formData.avatar) data.append('avatar', formData.avatar);
      if (formData.certificationPhoto) data.append('certificationPhoto', formData.certificationPhoto);
      const res = await api.post('/auth/become-provider', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      // Met à jour le token avec le nouveau rôle provider
      if (res.data.token) {
        localStorage.setItem('token', res.data.token);
        dispatch(getMe());
      }
      setStep(4);
    } catch (error: any) {
      const msg = error.response?.data?.message || 'Erreur lors de la soumission. Assurez-vous d\'être connecté en tant que prestataire.';
      setSubmitError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Si déjà prestataire, redirige vers son tableau de bord
  if (isAuthenticated && user && user.role === 'provider') {
    return (
      <div className="min-h-screen bg-[#f8fafc] pt-24 pb-12 flex items-center justify-center">
        <div className="bg-white p-10 rounded-[2rem] shadow-xl text-center max-w-md w-full">
          <div className="w-16 h-16 bg-green-100 text-green-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={32} />
          </div>
          <h2 className="text-2xl font-black text-slate-900 mb-3">Vous êtes déjà prestataire</h2>
          <p className="text-slate-500 mb-6">Votre compte est déjà enregistré en tant que prestataire.</p>
          <button onClick={() => navigate('/provider/dashboard')} className="bg-slate-900 text-white font-bold py-3 px-8 rounded-2xl hover:bg-primary-600 transition-all">
            Mon tableau de bord
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] pt-24 pb-12">
      <div className="container-custom px-4 max-w-3xl mx-auto">
        
        {/* Progress Bar */}
        {step < 4 && (
          <div className="mb-8 sm:mb-12">
            <div className="flex justify-between mb-4">
              {[1, 2, 3].map((s) => (
                <div 
                  key={s}
                  className={`flex flex-col items-center gap-2 ${step >= s ? 'text-primary-600' : 'text-slate-300'}`}
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-black border-2 ${step >= s ? 'border-primary-500 bg-primary-50' : 'border-slate-200 bg-white'}`}>
                    {step > s ? <CheckCircle2 size={20} /> : s}
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest">
                    {s === 1 ? 'Identité' : s === 2 ? 'Expertise' : 'Vérification'}
                  </span>
                </div>
              ))}
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-primary-500"
                initial={{ width: '0%' }}
                animate={{ width: `${((step - 1) / 2) * 100}%` }}
              />
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white p-5 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100"
            >
              <div className="mb-7 sm:mb-10 text-center">
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mb-2">Commençons par vous</h2>
                <p className="text-slate-500 font-medium">Parlez-nous un peu de vous pour créer votre profil.</p>
              </div>

              <div className="space-y-6">
                <div className="flex flex-col items-center mb-8">
                  <div className="relative group">
                    <div className="w-32 h-32 rounded-[2.5rem] bg-slate-50 border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden transition-all group-hover:border-primary-500">
                      {formData.avatar ? (
                        <img src={URL.createObjectURL(formData.avatar)} className="w-full h-full object-cover" alt="Avatar" />
                      ) : (
                        <Camera className="text-slate-300" size={40} />
                      )}
                    </div>
                    <label className="absolute -bottom-2 -right-2 bg-primary-500 text-white p-3 rounded-2xl shadow-lg cursor-pointer hover:bg-primary-600 transition-all">
                      <Upload size={18} />
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, 'avatar')} />
                    </label>
                  </div>
                  <p className="mt-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Photo de profil</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Prénom</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input 
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                        className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl outline-none transition-all font-medium"
                        placeholder="Ex: Moussa"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Nom</label>
                    <input 
                      type="text"
                      value={formData.lastName}
                      onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                      className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl outline-none transition-all font-medium"
                      placeholder="Ex: Fofana"
                    />
                  </div>
                </div>

                <button 
                  onClick={handleNext}
                  disabled={!formData.firstName || !formData.lastName}
                  className="w-full py-5 bg-slate-900 hover:bg-primary-600 disabled:bg-slate-200 text-white font-black rounded-2xl transition-all flex items-center justify-center gap-3 text-lg mt-8 shadow-xl shadow-slate-200"
                >
                  Continuer
                  <ArrowRight size={20} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white p-5 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100"
            >
              <div className="mb-10 text-center">
                <h2 className="text-3xl font-black text-slate-900 mb-2">Votre Expertise</h2>
                <p className="text-slate-500 font-medium">Que savez-vous faire de mieux ?</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Domaine d'activité</label>
                  <div className="relative">
                    <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <select 
                      value={formData.domain}
                      onChange={(e) => setFormData({...formData, domain: e.target.value})}
                      className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl outline-none transition-all font-medium appearance-none"
                    >
                      <option value="">Sélectionnez un domaine</option>
                      {domains.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Quartier de résidence</label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                      type="text"
                      value={formData.neighborhood}
                      onChange={(e) => setFormData({...formData, neighborhood: e.target.value})}
                      className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl outline-none transition-all font-medium"
                      placeholder="Ex: Cocody, Plateau, Akwa..."
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Description / Biographie</label>
                  <textarea 
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    rows={4}
                    className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl outline-none transition-all font-medium resize-none"
                    placeholder="Présentez votre parcours et vos compétences en quelques phrases..."
                  />
                </div>

                <div className="flex gap-4 mt-8">
                  <button onClick={handlePrev} className="px-8 py-5 bg-slate-100 text-slate-600 font-black rounded-2xl transition-all flex items-center gap-2">
                    <ArrowLeft size={20} />
                  </button>
                  <button 
                    onClick={handleNext}
                    disabled={!formData.domain || !formData.neighborhood || !formData.description}
                    className="flex-grow py-5 bg-slate-900 hover:bg-primary-600 disabled:bg-slate-200 text-white font-black rounded-2xl transition-all flex items-center justify-center gap-3 text-lg shadow-xl shadow-slate-200"
                  >
                    Suivant
                    <ArrowRight size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="bg-white p-5 sm:p-8 md:p-12 rounded-[2rem] sm:rounded-[3rem] shadow-xl shadow-slate-200/50 border border-slate-100"
            >
              <div className="mb-10 text-center">
                <h2 className="text-3xl font-black text-slate-900 mb-2">Vérification & Tarifs</h2>
                <p className="text-slate-500 font-medium">Dernière étape pour finaliser votre profil.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Tarif horaire (FCFA)</label>
                  <div className="relative">
                    <Coins className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                      type="number"
                      value={formData.hourlyRate}
                      onChange={(e) => setFormData({...formData, hourlyRate: e.target.value})}
                      className="w-full pl-12 pr-20 py-4 bg-slate-50 border-2 border-transparent focus:border-primary-500 focus:bg-white rounded-2xl outline-none transition-all font-black text-xl"
                      placeholder="0"
                    />
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-slate-400">FCFA</span>
                  </div>
                </div>

                <div className="p-6 bg-blue-50 rounded-[2rem] border border-blue-100 flex gap-4">
                  <div className="shrink-0 w-10 h-10 bg-blue-500 text-white rounded-xl flex items-center justify-center">
                    <Info size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-blue-900 text-sm uppercase tracking-tight mb-1">Badge de confiance</h4>
                    <p className="text-blue-700 text-xs leading-relaxed font-medium">Téléchargez votre diplôme ou certification pour obtenir le badge "Vérifié" et attirer plus de clients.</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-black text-slate-700 uppercase tracking-wider ml-1">Certificat ou Diplôme</label>
                  <label className="block w-full cursor-pointer group">
                    <div className={`w-full h-40 rounded-[2rem] bg-slate-50 border-2 border-dashed flex flex-col items-center justify-center transition-all ${formData.certificationPhoto ? 'border-primary-500 bg-primary-50' : 'border-slate-200 group-hover:border-primary-500'}`}>
                      {formData.certificationPhoto ? (
                        formData.certificationPhoto.type.startsWith('image/') ? (
                          <img
                            src={URL.createObjectURL(formData.certificationPhoto)}
                            className="w-full h-full object-cover rounded-[2rem]"
                            alt="Diplôme"
                          />
                        ) : (
                          <div className="flex items-center gap-3 text-primary-600">
                            <FileText size={32} />
                            <div className="text-left">
                              <p className="font-black text-sm truncate max-w-[200px]">{formData.certificationPhoto.name}</p>
                              <p className="text-[10px] font-bold uppercase">Document ajouté</p>
                            </div>
                          </div>
                        )
                      ) : (
                        <>
                          <Upload className="text-slate-300 mb-2" size={32} />
                          <p className="text-slate-400 text-xs font-black uppercase tracking-widest">Cliquer pour télécharger</p>
                        </>
                      )}
                    </div>
                    <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'certificationPhoto')} />
                  </label>
                </div>

                {submitError && (
                  <p className="text-red-600 text-sm bg-red-50 border border-red-100 rounded-xl p-3">{submitError}</p>
                )}
                <div className="flex gap-4 mt-8">
                  <button onClick={handlePrev} className="px-8 py-5 bg-slate-100 text-slate-600 font-black rounded-2xl transition-all flex items-center gap-2">
                    <ArrowLeft size={20} />
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!formData.certificationPhoto || submitting}
                    className="flex-grow py-5 bg-primary-500 hover:bg-primary-600 disabled:bg-slate-200 text-white font-black rounded-2xl transition-all flex items-center justify-center gap-3 text-lg shadow-xl shadow-primary-500/20"
                  >
                    {submitting ? 'Envoi en cours...' : 'Soumettre mon profil'}
                    <CheckCircle2 size={20} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-12 md:p-16 rounded-[4rem] shadow-2xl text-center"
            >
              <div className="w-24 h-24 bg-amber-100 text-amber-500 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Candidature envoyée !</h2>
              <p className="text-slate-500 font-medium text-lg mb-3 leading-relaxed">
                Votre demande est en cours d'examen par notre équipe.
              </p>
              <p className="text-slate-400 text-sm mb-10 leading-relaxed">
                Vous recevrez une notification dès que votre profil sera approuvé. En attendant, vous pouvez continuer à utiliser votre compte.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => navigate('/provider/dashboard')}
                  className="inline-block bg-slate-900 hover:bg-primary-600 text-white font-black py-4 px-10 rounded-2xl transition-all shadow-xl"
                >
                  Accéder à mon espace prestataire
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="inline-block bg-slate-100 hover:bg-slate-200 text-slate-700 font-black py-4 px-10 rounded-2xl transition-all"
                >
                  Retour à l'accueil
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default BecomeProvider;
