import { useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProviders } from '../store/slices/providerSlice';
import type { AppDispatch, RootState } from '../store';
import PremiumProviderCard from '../components/provider/PremiumProviderCard';
import { 
  CheckCircle2, 
  Star, 
  Zap, 
  Shield, 
  TrendingUp, 
  Users, 
  ChevronRight, 
  Award, 
  Sparkles, 
  Target, 
  Rocket, 
  Crown,
  Search,
  ArrowRight,
  Loader2
} from 'lucide-react';

const staticProProviders = [
  {
    id: 'pro-static-1',
    firstName: 'Sophie',
    lastName: 'Dupont',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    profession: 'Designer UI/UX Senior',
    city: 'Paris',
    rating: 4.9,
    reviewsCount: 98,
    bio: "Designer senior avec 10 ans d'expérience. Interfaces mobiles, web et design systems pour grandes marques.",
    hourlyRate: 35000,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
    availability: 'Disponible maintenant',
    portfolioItems: [
      'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pro-static-2',
    firstName: 'Omar',
    lastName: 'Sy',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    profession: 'Électricien Certifié',
    city: 'Abidjan',
    rating: 4.8,
    reviewsCount: 175,
    bio: "Électricien certifié pour installations résidentielles et industrielles. Interventions rapides et sécurisées.",
    hourlyRate: 12000,
    isVerified: true,
    isPremium: true,
    isTopProvider: false,
    availability: 'Disponible maintenant',
    portfolioItems: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pro-static-3',
    firstName: 'Léa',
    lastName: 'Martin',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=400&q=80',
    profession: 'Chef Cuisinière',
    city: 'Dakar',
    rating: 5.0,
    reviewsCount: 62,
    bio: "Chef cuisinière professionnelle pour dîners privés, traiteur événementiel et cours de cuisine internationale.",
    hourlyRate: 20000,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
    availability: 'Sur réservation',
    portfolioItems: [
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'pro-static-4',
    firstName: 'Idriss',
    lastName: 'Konaté',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    profession: 'Plombier Expert',
    city: 'Abidjan',
    rating: 4.7,
    reviewsCount: 234,
    bio: "Plombier expert pour installations, rénovations et urgences. Disponible 24h/24 pour dépannages rapides.",
    hourlyRate: 9000,
    isVerified: true,
    isPremium: true,
    isTopProvider: false,
    availability: 'Disponible 24h/24',
    portfolioItems: [
      'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=600&q=80',
  },
];

const Pro = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { providers, loading } = useSelector((state: RootState) => state.providers);

  const premiumProviders = useMemo(() => {
    const apiProviders = providers.filter(p => p.isPremium && p.avatar).slice(4, 8);
    const needed = Math.max(0, 4 - apiProviders.length);
    return [...apiProviders, ...staticProProviders.slice(0, needed)] as any[];
  }, [providers]);

  useEffect(() => {
    dispatch(fetchProviders({ limit: 10 }));
  }, [dispatch]);

  const advantages = [
    // ... rest of advantages ...
    {
      title: 'Visibilité Prioritaire',
      desc: 'Apparaissez en haut des résultats de recherche et sur la page d\'accueil. Multipliez vos chances d\'être contacté.',
      icon: Target,
      color: 'text-blue-500',
      bg: 'bg-blue-50'
    },
    {
      title: 'Badge Premium & Vérifié',
      desc: 'Renforcez la confiance de vos clients avec des badges exclusifs qui attestent de votre professionnalisme.',
      icon: Award,
      color: 'text-amber-500',
      bg: 'bg-amber-50'
    },
    {
      title: 'Design de Profil Avancé',
      desc: 'Bénéficiez d\'un design de carte et de profil plus moderne et attractif pour vous démarquer de la concurrence.',
      icon: Sparkles,
      color: 'text-purple-500',
      bg: 'bg-purple-50'
    },
    {
      title: 'Statistiques Détaillées',
      desc: 'Suivez vos performances en temps réel : vues de profil, clics, et taux de conversion pour optimiser votre activité.',
      icon: TrendingUp,
      color: 'text-green-500',
      bg: 'bg-green-50'
    },
    {
      title: 'Support Prioritaire',
      desc: 'Une équipe dédiée pour répondre à vos besoins en moins de 2 heures, 7j/7.',
      icon: Shield,
      color: 'text-red-500',
      bg: 'bg-red-50'
    },
    {
      title: 'Commission Réduite',
      desc: 'Profitez de frais de service réduits sur vos prestations pour maximiser vos revenus.',
      icon: Crown,
      color: 'text-primary-500',
      bg: 'bg-primary-50'
    }
  ];

  return (
    <div className="bg-[#fcfcfd]">
      {/* Back button */}
      <div className="absolute top-20 left-0 right-0 z-20 pointer-events-none">
        <div className="container mx-auto px-6">
          <Link to="/" className="inline-flex items-center gap-2 text-white/70 hover:text-white text-sm font-bold transition-colors pointer-events-auto group">
            <ArrowLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
            Accueil
          </Link>
        </div>
      </div>

      {/* HERO SECTION */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 overflow-hidden bg-slate-900">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-900/95 to-primary-900/20 z-10" />
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1920&q=80"
            className="w-full h-full object-cover opacity-30"
            alt="Hero Background"
          />
        </div>

        <div className="container-custom relative z-20 px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-full mb-6 text-primary-400 font-black text-sm uppercase tracking-widest">
              <Crown size={16} />
              ServiceHub Pro
            </div>
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black text-white mb-8 tracking-tighter leading-tight">
              Devenez un <span className="text-primary-400 italic">Expert Pro</span> et dominez le marché.
            </h1>
            <p className="text-base md:text-2xl text-slate-400 mb-10 font-medium max-w-2xl leading-relaxed">
              Passez à la vitesse supérieure. Bénéficiez d'outils exclusifs et d'une visibilité maximale pour transformer votre passion en succès.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
              <Link
                to="/register?role=provider&plan=pro"
                className="inline-flex items-center justify-center bg-primary-500 hover:bg-primary-600 text-white font-black py-4 sm:py-6 px-8 sm:px-12 rounded-2xl text-base sm:text-xl transition-all duration-300 shadow-2xl shadow-primary-500/40 active:scale-95 group"
              >
                Devenir Pro Maintenant
                <Rocket className="ml-3 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </Link>
              <Link
                to="/search"
                className="inline-flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white font-black py-4 sm:py-6 px-8 sm:px-12 rounded-2xl text-base sm:text-xl transition-all duration-300"
              >
                <Search className="mr-3" size={20} />
                Découvrir les services
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ADVANTAGES GRID */}
      <section className="py-24 container-custom px-4">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">Pourquoi passer au Premium ?</h2>
          <p className="text-lg text-slate-500 font-medium">Découvrez les avantages exclusifs réservés à nos prestataires d'élite.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {advantages.map((adv, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-white p-10 rounded-[3rem] border border-slate-100 hover:border-primary-100 hover:shadow-2xl hover:shadow-primary-500/5 transition-all duration-500 group"
            >
              <div className={`w-16 h-16 ${adv.bg} ${adv.color} rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500`}>
                <adv.icon size={32} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">{adv.title}</h3>
              <p className="text-slate-500 leading-relaxed font-medium">
                {adv.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="py-24 bg-slate-50 overflow-hidden relative">
        <div className="container-custom px-4 relative z-10">
          <div className="bg-slate-900 rounded-[4rem] p-12 md:p-20 flex flex-col lg:flex-row items-center gap-16 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary-600/10 blur-[150px] rounded-full -mr-48 -mt-48" />
            
            <div className="lg:w-1/2">
              <h2 className="text-4xl md:text-5xl font-black text-white mb-8 tracking-tight leading-tight">
                Les chiffres parlent <br /> d'eux-mêmes.
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  { label: "Visibilité", value: "+300%", desc: "de vues de profil en moyenne" },
                  { label: "Demandes", value: "x4", desc: "plus de demandes de devis" },
                  { label: "Revenus", value: "+45%", desc: "de revenus mensuels supplémentaires" },
                  { label: "Confiance", value: "98%", desc: "des clients préfèrent les pros" }
                ].map((stat, i) => (
                  <div key={i}>
                    <p className="text-primary-400 text-4xl font-black mb-1">{stat.value}</p>
                    <p className="text-white font-bold text-lg mb-1">{stat.label}</p>
                    <p className="text-slate-500 text-sm font-medium">{stat.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:w-1/2 relative">
              <div className="relative z-10 bg-white/5 backdrop-blur-xl border border-white/10 p-8 rounded-[3rem] shadow-2xl">
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-16 h-16 bg-primary-500 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary-500/20">
                    <TrendingUp size={32} />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-white uppercase tracking-wider">Impact Premium</h4>
                    <p className="text-slate-400 text-sm font-medium">Basé sur les données de 2024</p>
                  </div>
                </div>
                <div className="space-y-6">
                  {[
                    { label: "Avant Pro", width: "40%", color: "bg-slate-700" },
                    { label: "Après Pro", width: "100%", color: "bg-primary-500" }
                  ].map((bar, i) => (
                    <div key={i}>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm font-bold text-slate-300">{bar.label}</span>
                        <span className="text-sm font-black text-white">{bar.width}</span>
                      </div>
                      <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          whileInView={{ width: bar.width }}
                          transition={{ duration: 1, delay: i * 0.2 }}
                          className={`h-full ${bar.color}`} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMPARISON TABLE */}
      <section className="py-24 container-custom px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">Choisissez votre destin</h2>
          <p className="text-slate-500 font-medium">Comparez les avantages et choisissez le plan qui vous convient.</p>
        </div>

        <div className="max-w-4xl mx-auto overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="py-8 px-6 text-slate-400 font-black uppercase text-xs tracking-widest">Fonctionnalités</th>
                <th className="py-8 px-6 text-slate-900 font-black text-xl text-center">Standard</th>
                <th className="py-8 px-6 text-primary-600 font-black text-xl text-center bg-primary-50/50 rounded-t-3xl">Premium Pro</th>
              </tr>
            </thead>
            <tbody>
              {[
                { feature: "Profil de base", standard: true, pro: true },
                { feature: "Visibilité standard", standard: true, pro: true },
                { feature: "Badge Vérifié", standard: false, pro: true },
                { feature: "Mise en avant (Top résultats)", standard: false, pro: true },
                { feature: "Design de carte moderne", standard: false, pro: true },
                { feature: "Portfolio illimité", standard: false, pro: true },
                { feature: "Statistiques avancées", standard: false, pro: true },
                { feature: "Support prioritaire", standard: false, pro: true },
                { feature: "Frais de service réduits", standard: false, pro: true }
              ].map((row, i) => (
                <tr key={i} className="border-b border-slate-50 group hover:bg-slate-50/50 transition-colors">
                  <td className="py-6 px-6 text-slate-700 font-bold">{row.feature}</td>
                  <td className="py-6 px-6 text-center">
                    {row.standard ? (
                      <CheckCircle2 className="mx-auto text-green-500" size={20} />
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                  <td className={`py-6 px-6 text-center ${i === 8 ? 'rounded-b-3xl' : ''} bg-primary-50/50`}>
                    {row.pro ? (
                      <CheckCircle2 className="mx-auto text-primary-600" size={20} />
                    ) : (
                      <span className="text-slate-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* PRO PROFILES SECTION */}
      <section className="py-24 bg-white border-t border-slate-100">
        <div className="container-custom px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-600 rounded-full mb-4 text-[10px] font-black uppercase tracking-widest border border-primary-100">
                <Crown size={12} />
                Accès Pro ServiceHub
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Profils avec accès Pro</h2>
            </div>
            <Link to="/search?filter=premium" className="text-primary-600 font-black flex items-center gap-2 group">
              Voir tous les experts Pro
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading && premiumProviders.length === 0 ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary-600" size={32} />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {premiumProviders.map((provider) => (
                <PremiumProviderCard 
                  key={provider.id} 
                  provider={{
                    ...provider,
                    reviews: provider.reviewsCount,
                    bio: provider.bio || 'Prestataire de confiance sélectionné par notre équipe.',
                    availability: provider.availability || 'Disponible maintenant',
                    portfolioItems: provider.portfolioItems || [],
                    mainWorkImage: provider.mainWorkImage || provider.avatar
                  } as any} 
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-24 px-4">
        <div className="container-custom bg-slate-900 rounded-[4rem] p-12 md:p-24 relative overflow-hidden text-center text-white shadow-3xl">
          <div className="absolute top-0 left-0 w-96 h-96 bg-primary-600/20 blur-[150px] rounded-full -ml-48 -mt-48" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-500/10 blur-[150px] rounded-full -mr-48 -mb-48" />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="relative z-10 max-w-4xl mx-auto"
          >
            <h2 className="text-5xl md:text-7xl font-black mb-10 leading-[1.1] tracking-tighter">
              Rejoignez l'élite <br /> des <span className="text-primary-400">Prestataires.</span>
            </h2>
            <p className="text-xl md:text-2xl text-slate-400 mb-16 font-light max-w-2xl mx-auto leading-relaxed">
              Il n'y a jamais eu de meilleur moment pour devenir Pro. Commencez votre ascension dès aujourd'hui.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-8">
              <Link to="/register?role=provider&plan=pro" className="bg-primary-500 hover:bg-primary-600 text-white font-black py-6 px-14 rounded-2xl text-xl transition-all duration-300 shadow-2xl shadow-primary-500/40">
                Lancer mon abonnement Pro
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Pro;
