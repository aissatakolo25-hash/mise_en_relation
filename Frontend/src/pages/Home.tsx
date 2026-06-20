import { useState, useEffect, useMemo } from 'react';
import { Search, ChevronRight, Star, CheckCircle2, Award, Zap, Camera, Scissors, Wrench, Truck, Hammer, Brush, ArrowRight, Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProviders } from '../store/slices/providerSlice';
import type { AppDispatch, RootState } from '../store';
import PremiumProviderCard from '../components/provider/PremiumProviderCard';

const staticProProfiles = [
  {
    id: 'static-pro-1',
    firstName: 'Ibrahima',
    lastName: 'Koné',
    avatar: 'https://images.unsplash.com/photo-1590086782957-93c06ef21604?auto=format&fit=crop&w=400&q=80',
    profession: 'Plombier Expert',
    rating: 4.9,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
  },
  {
    id: 'static-pro-2',
    firstName: 'Mariam',
    lastName: 'Touré',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80',
    profession: 'Coiffeuse & Tresseuse',
    rating: 4.8,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
  },
  {
    id: 'static-pro-3',
    firstName: 'Mamadou',
    lastName: 'Kouyaté',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
    profession: 'Maçon / Chef de Chantier',
    rating: 4.7,
    isVerified: true,
    isPremium: true,
    isTopProvider: false,
  },
  {
    id: 'static-pro-4',
    firstName: 'Kadiatou',
    lastName: 'Bah',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
    profession: 'Couturière & Modiste',
    rating: 4.9,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
  },
  {
    id: 'static-pro-5',
    firstName: 'Adama',
    lastName: 'Traoré',
    avatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=400&q=80',
    profession: 'Mécanicien Auto & Moto',
    rating: 4.8,
    isVerified: true,
    isPremium: true,
    isTopProvider: false,
  },
  {
    id: 'static-pro-6',
    firstName: 'Aïcha',
    lastName: 'Coulibaly',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
    profession: 'Cuisinière & Traiteur',
    rating: 4.9,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
  },
  {
    id: 'static-pro-7',
    firstName: 'Kwame',
    lastName: 'Mensah',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
    profession: 'Électricien Certifié',
    rating: 4.8,
    isVerified: true,
    isPremium: true,
    isTopProvider: false,
  },
  {
    id: 'static-pro-8',
    firstName: 'Fatoumata',
    lastName: 'Diabaté',
    avatar: 'https://images.unsplash.com/photo-1598550880863-4e8aa3d0edb4?auto=format&fit=crop&w=400&q=80',
    profession: 'Agent de Ménage Pro',
    rating: 4.7,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
  },
];

const staticRecommendedProviders = [
  {
    id: 'static-rec-1',
    firstName: 'Moussa',
    lastName: 'Camara',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=400&q=80',
    profession: 'Plombier',
    city: 'Dakar',
    rating: 4.9,
    reviewsCount: 134,
    bio: 'Plombier certifié, interventions rapides pour fuites, installations sanitaires et chauffe-eau. Disponible 7j/7.',
    hourlyRate: 8000,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
    availability: 'Disponible maintenant',
    portfolioItems: [
      'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1504148455328-497c5efdf13a?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'static-rec-2',
    firstName: 'Aminata',
    lastName: 'Kouyaté',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
    profession: 'Photographe Mariage & Événements',
    city: 'Abidjan',
    rating: 4.8,
    reviewsCount: 97,
    bio: 'Photographe professionnelle spécialisée mariages traditionnels, baptêmes et événements corporatifs.',
    hourlyRate: 20000,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
    availability: 'Disponible ce weekend',
    portfolioItems: [
      'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1537633552985-df8429e8048b?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'static-rec-3',
    firstName: 'Souleymane',
    lastName: 'Dembélé',
    avatar: 'https://images.unsplash.com/photo-1583394293214-be5c0e0b8dd4?auto=format&fit=crop&w=400&q=80',
    profession: 'Mécanicien Auto',
    city: 'Conakry',
    rating: 4.7,
    reviewsCount: 218,
    bio: 'Mécanicien auto-moto avec 10 ans d\'atelier. Diagnostics OBD, vidange, freins, embrayage. Devis gratuit.',
    hourlyRate: 7500,
    isVerified: true,
    isPremium: true,
    isTopProvider: false,
    availability: 'Disponible maintenant',
    portfolioItems: [
      'https://images.unsplash.com/photo-1486006396193-471a449103e8?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1609695759691-1e3dae1e56a1?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1486006396193-471a449103e8?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'static-rec-4',
    firstName: 'Ndèye Fatou',
    lastName: 'Diop',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    profession: 'Coiffeuse Spécialisée',
    city: 'Dakar',
    rating: 4.9,
    reviewsCount: 183,
    bio: 'Coiffeuse experte en tresses africaines, tissages, lissages et soins capillaires. Déplacement possible à domicile.',
    hourlyRate: 4500,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
    availability: 'Disponible demain',
    portfolioItems: [
      'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'static-rec-5',
    firstName: 'Idrissa',
    lastName: 'Sangaré',
    avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=400&q=80',
    profession: 'Menuisier & Ébéniste',
    city: 'Bamako',
    rating: 4.8,
    reviewsCount: 76,
    bio: 'Menuisier artisan, fabrication de meubles sur mesure, portes, fenêtres et aménagements intérieurs en bois.',
    hourlyRate: 10000,
    isVerified: true,
    isPremium: false,
    isTopProvider: true,
    availability: 'Disponible cette semaine',
    portfolioItems: [
      'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1581858726788-75bc0f6a952d?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'static-rec-6',
    firstName: 'Aïssatou',
    lastName: 'Barry',
    avatar: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=80',
    profession: 'Cuisinière & Traiteur',
    city: 'Abidjan',
    rating: 4.9,
    reviewsCount: 109,
    bio: 'Traiteur pour mariages, baptêmes et événements. Cuisine africaine et internationale. Livraison incluse.',
    hourlyRate: 8500,
    isVerified: true,
    isPremium: true,
    isTopProvider: true,
    availability: 'Disponible maintenant',
    portfolioItems: [
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'static-rec-7',
    firstName: 'Sékou',
    lastName: 'Baldé',
    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
    profession: 'Électricien',
    city: 'Conakry',
    rating: 4.7,
    reviewsCount: 195,
    bio: 'Électricien diplômé, pose de tableaux électriques, prises, éclairage LED et dépannage 24h/24.',
    hourlyRate: 7000,
    isVerified: true,
    isPremium: false,
    isTopProvider: false,
    availability: 'Disponible cette semaine',
    portfolioItems: [
      'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1504148455328-497c5efdf13a?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'static-rec-8',
    firstName: 'Mame Diarra',
    lastName: 'Ndiaye',
    avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80',
    profession: 'Agent de Ménage',
    city: 'Dakar',
    rating: 4.8,
    reviewsCount: 157,
    bio: 'Aide ménagère professionnelle, ménage complet, repassage, lavage et garde d\'enfants. Références disponibles.',
    hourlyRate: 3500,
    isVerified: true,
    isPremium: true,
    isTopProvider: false,
    availability: 'Disponible ce soir',
    portfolioItems: [
      'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=300&q=80',
      'https://images.unsplash.com/photo-1556911220-bda73e2f9028?auto=format&fit=crop&w=300&q=80',
    ],
    mainWorkImage: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=600&q=80',
  },
];

const Home = () => {
  const [searchValue, setSearchValue] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [videoIndex, setVideoIndex] = useState(0);
  const [showAllRec, setShowAllRec] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const { providers, loading } = useSelector((state: RootState) => state.providers);

  const premiumProviders = useMemo(() => {
    const apiProviders = providers.filter(p => p.isPremium && p.avatar).slice(0, 8);
    if (apiProviders.length > 0) return apiProviders as any[];
    return staticRecommendedProviders as any[];
  }, [providers]);

  const proProfiles = useMemo(() => {
    const apiProviders = providers.filter(p => p.isTopProvider || p.isVerified).slice(3, 6);
    if (apiProviders.length > 0) return apiProviders as any[];
    return staticProProfiles as any[];
  }, [providers]);

  useEffect(() => {
    dispatch(fetchProviders({ limit: 10 }));
  }, [dispatch]);
  
  const placeholders = [
    "Plombier d'urgence...",
    "Coiffeuse à domicile...",
    "Mécanicien auto / moto...",
    "Électricien certifié...",
    "Maçon / chef de chantier...",
    "Couturier sur mesure...",
    "Cuisinière traiteur...",
    "Agent de ménage...",
  ];

  const backgroundVideos = [
    {
      url: "https://videos.pexels.com/video-files/2324837/2324837-hd_1920_1080_24fps.mp4", // Plombier
      poster: "https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=1920&q=80"
    },
    {
      url: "https://videos.pexels.com/video-files/4489749/4489749-hd_1920_1080_25fps.mp4", // Mécanicien
      poster: "https://images.unsplash.com/photo-1486006396193-471a449103e8?auto=format&fit=crop&w=1920&q=80"
    },
    {
      url: "https://videos.pexels.com/video-files/3129957/3129957-hd_1920_1080_25fps.mp4", // Développeur
      poster: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1920&q=80"
    },
    {
      url: "https://videos.pexels.com/video-files/3993444/3993444-hd_1920_1080_25fps.mp4", // Coiffure
      poster: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1920&q=80"
    }
  ];

  useEffect(() => {
    const placeholderInterval = setInterval(() => {
      setPlaceholderIndex((prev) => (prev + 1) % placeholders.length);
    }, 3000);

    const videoInterval = setInterval(() => {
      setVideoIndex((prev) => (prev + 1) % backgroundVideos.length);
    }, 8000);

    return () => {
      clearInterval(placeholderInterval);
      clearInterval(videoInterval);
    };
  }, [placeholders.length, backgroundVideos.length]);

  const quickServices = [
    { name: 'Plomberie', icon: Wrench },
    { name: 'Électricité', icon: Zap },
    { name: 'Coiffure', icon: Scissors },
    { name: 'Mécanique', icon: Truck },
    { name: 'Maçonnerie', icon: Hammer },
    { name: 'Couture', icon: Scissors },
    { name: 'Cuisine', icon: Camera },
    { name: 'Ménage', icon: Sparkles },
  ];

  const popularServices = [
    {
      title: 'Plomberie d\'urgence',
      category: 'Plomberie',
      image: 'https://images.unsplash.com/photo-1607472586893-edb57bdc0e39?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Coiffure africaine',
      category: 'Coiffure',
      image: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Installation Électrique',
      category: 'Électricité',
      image: 'https://images.unsplash.com/photo-1621905251189-08b45d6a269e?auto=format&fit=crop&w=600&q=80',
    },
    {
      title: 'Maçonnerie / BTP',
      category: 'Maçonnerie',
      image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
    }
  ];

  const handleSearch = () => {
    navigate(`/search?q=${searchValue}`);
  };

  return (
    <div className="bg-[#fcfcfd]">
      {/* HERO SECTION - VIDEO BACKGROUND */}
      <section className="relative h-screen min-h-[700px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/40 z-10" />
          <video
            key={videoIndex}
            autoPlay
            loop
            muted
            playsInline
            poster={backgroundVideos[videoIndex].poster}
            className="w-full h-full object-cover transition-opacity duration-1000"
          >
            <source src={backgroundVideos[videoIndex].url} type="video/mp4" />
          </video>
        </div>

        <div className="container-custom relative z-20 text-center px-4 mt-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <h1 className="text-3xl sm:text-5xl md:text-7xl font-black text-white mb-6 tracking-tighter leading-tight">
              Trouvez le <span className="text-primary-400">talent parfait</span><br />
              pour vos projets.
            </h1>
            <p className="text-base md:text-xl text-white/80 mb-10 font-medium max-w-xl mx-auto">
              La plateforme de confiance qui connecte les meilleurs prestataires.
            </p>

            <div className="bg-white p-2 rounded-3xl md:rounded-full max-w-3xl mx-auto flex flex-col md:flex-row gap-2 shadow-2xl mb-8 transition-all focus-within:ring-4 focus-within:ring-primary-500/20">
              <div className="flex-grow flex items-center px-4 md:px-8">
                <Search className="text-slate-400 mr-3" size={20} />
                <AnimatePresence mode="wait">
                  <motion.input
                    key={placeholderIndex}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    type="text"
                    placeholder={placeholders[placeholderIndex]}
                    className="bg-transparent border-none focus:ring-0 text-slate-900 placeholder:text-slate-400 w-full py-4 text-lg outline-none font-medium"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                  />
                </AnimatePresence>
              </div>
              <button
                onClick={handleSearch}
                className="bg-slate-900 hover:bg-black text-white font-bold py-4 px-8 md:px-12 rounded-2xl md:rounded-full transition-all duration-300 text-base md:text-lg"
              >
                Rechercher
              </button>
            </div>

            <div className="flex flex-wrap justify-center items-center gap-3 text-white">
              <span className="text-sm font-medium opacity-70 mr-2">Populaire :</span>
              {["Plomberie", "Coiffure", "Mécanique", "Électricité", "Cuisine", "Maçonnerie"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => navigate(`/search?category=${encodeURIComponent(tag)}`)}
                  className="px-4 py-1.5 rounded-full border border-white/30 bg-white/10 hover:bg-white hover:text-slate-900 transition-all duration-300 text-xs font-bold backdrop-blur-md"
                >
                  {tag}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* MARKETPLACE CATEGORIES */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="container-custom px-4">
          <h2 className="text-2xl font-bold text-slate-900 mb-10">Explorer la marketplace</h2>
          <div className="grid grid-cols-4 sm:grid-cols-4 lg:grid-cols-8 gap-y-6 gap-x-2 sm:gap-y-8 sm:gap-x-4">
            {quickServices.map((service, i) => (
              <motion.div
                key={i}
                whileHover={{ y: -5 }}
                onClick={() => navigate(`/search?category=${service.name}`)}
                className="flex flex-col items-center text-center group cursor-pointer"
              >
                <div className="w-12 h-12 flex items-center justify-center mb-3 relative">
                  <div className="text-slate-400 group-hover:text-primary-600 transition-colors">
                    <service.icon size={32} strokeWidth={1.5} />
                  </div>
                </div>
                <div className="w-8 h-[2px] bg-slate-200 group-hover:bg-primary-50 transition-all duration-300 mb-3" />
                <span className="text-slate-600 font-medium text-sm group-hover:text-slate-900 transition-colors">{service.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR SERVICES SECTION */}
      <section className="pt-24 pb-8 container-custom px-4">
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-amber-50 text-amber-600 rounded-full mb-4 text-[10px] font-black uppercase tracking-widest border border-amber-100">
            <Zap size={12} fill="currentColor" />
            Les plus demandés
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Services populaires</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {popularServices.map((service, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -12 }}
              onClick={() => navigate(`/search?category=${encodeURIComponent(service.category)}`)}
              className="group cursor-pointer"
            >
              <div className="relative h-56 sm:h-72 lg:h-96 rounded-[2rem] sm:rounded-[3rem] overflow-hidden mb-4 sm:mb-6 shadow-2xl shadow-slate-200 group-hover:shadow-primary-500/20 transition-all duration-500">
                <img
                  src={service.image}
                  alt={service.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
                
                <div className="absolute bottom-0 left-0 right-0 p-8 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-500">
                  <div className="backdrop-blur-md bg-white/10 border border-white/20 p-6 rounded-[2rem]">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-2 text-primary-400">Populaire</p>
                    <h3 className="text-2xl font-bold text-white leading-tight">
                      {service.title}
                    </h3>
                    <div className="mt-4 flex items-center gap-2 text-white/60 text-xs font-bold opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <span>Explorer</span>
                      <ArrowRight size={14} />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* PREMIUM PROVIDERS SECTION (Recommended) */}
      <section className="py-24 bg-[#f8fafc]">
        <div className="container-custom px-4">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary-50 text-primary-600 rounded-full mb-4 text-[10px] font-black uppercase tracking-widest border border-primary-100">
                <Sparkles size={12} />
                L'élite à votre service
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight">Services recommandés</h2>
            </div>
            <Link to="/search?filter=premium" className="text-primary-600 font-black flex items-center gap-2 group">
              Voir tous les experts Premium
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading && premiumProviders.length === 0 ? (
            <div className="flex justify-center py-12">
              <Loader2 className="animate-spin text-primary-600" size={32} />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {(showAllRec ? premiumProviders : premiumProviders.slice(0, 4)).map((provider) => (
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

              {premiumProviders.length > 4 && (
                <div className="flex justify-center mt-12">
                  <button
                    onClick={() => setShowAllRec(v => !v)}
                    className="flex items-center gap-3 px-8 py-4 border-2 border-slate-200 hover:border-primary-500 rounded-2xl font-bold text-slate-700 hover:text-primary-600 transition-all group"
                  >
                    {showAllRec ? (
                      <>Voir moins <ChevronRight size={18} className="rotate-[-90deg] transition-transform" /></>
                    ) : (
                      <>Voir plus ({premiumProviders.length - 4} autres) <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* SERVICE PRO */}
      <section id="service-pro" className="py-24 bg-slate-900 overflow-hidden relative">
        {/* Abstract Background Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary-600/10 rounded-full blur-[120px] -mr-64 -mt-64" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary-900/20 rounded-full blur-[120px] -ml-64 -mb-64" />

        <div className="container-custom px-4 relative z-10">
          <div className="flex flex-col lg:flex-row items-center gap-16">
            <div className="lg:w-1/2">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary-500/10 border border-primary-500/20 rounded-full mb-6 text-primary-400 font-bold text-sm">
                <Sparkles size={16} />
                L'élite ServiceHub
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-6xl font-black text-white mb-6 sm:mb-8 tracking-tight leading-tight">
                L'excellence avec <br className="hidden sm:block" /> <span className="text-primary-400">Service Pro</span>
              </h2>
              <p className="text-base sm:text-lg text-slate-400 mb-8 sm:mb-10 font-medium leading-relaxed">
                Accédez à une sélection rigoureuse de prestataires hautement qualifiés, vérifiés par nos experts pour garantir la réussite de vos projets les plus exigeants.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
                {[
                  "Prestataires certifiés",
                  "Garantie de satisfaction",
                  "Support prioritaire 24/7",
                  "Gestion de projet dédiée"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary-500/10 text-primary-400 rounded-xl flex items-center justify-center border border-primary-500/20">
                      <CheckCircle2 size={16} />
                    </div>
                    <span className="font-bold text-slate-300">{item}</span>
                  </div>
                ))}
              </div>

              <Link to="/search?pro=true" className="inline-flex items-center gap-3 bg-white hover:bg-slate-100 text-slate-900 font-black py-4 px-10 rounded-2xl transition-all duration-300 shadow-xl shadow-black/20 group">
                Découvrir les services Pro
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>

            <div className="lg:w-1/2 flex flex-col gap-5 relative">
              <div className="absolute -inset-4 bg-primary-500/5 rounded-[3rem] blur-2xl" />

              {proProfiles.slice(0, 3).map((provider, i) => (
                <motion.div
                  key={provider.id}
                  initial={{ opacity: 0, x: 60 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.55,
                    delay: i * 0.18,
                    ease: [0.25, 0.46, 0.45, 0.94]
                  }}
                  whileHover={{ x: -8, scale: 1.02 }}
                  onClick={() => navigate(String(provider.id).startsWith('static') ? `/search?q=${encodeURIComponent(provider.profession || '')}` : `/provider/${provider.id}`)}
                  className="w-full bg-slate-800/40 backdrop-blur-xl rounded-[2rem] p-6 shadow-2xl border border-white/5 group transition-all cursor-pointer hover:bg-slate-800/60 hover:border-primary-500/30"
                >
                  <div className="flex items-center gap-5">
                    <div className="relative shrink-0">
                      <div className="absolute -inset-2 bg-gradient-to-tr from-primary-500 to-blue-500 rounded-3xl blur opacity-0 group-hover:opacity-40 transition-opacity" />
                      <img
                        src={provider.avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80'}
                        alt={`${provider.firstName} ${provider.lastName}`}
                        className="relative w-16 h-16 rounded-2xl object-cover border border-slate-700 shadow-2xl"
                      />
                      <div className="absolute -bottom-2 -right-2 bg-amber-400 text-slate-900 p-1.5 rounded-xl shadow-lg border-2 border-slate-900">
                        <Award size={12} fill="currentColor" />
                      </div>
                    </div>

                    <div className="flex-grow min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-bold text-lg text-white tracking-tight truncate">{provider.firstName} {provider.lastName}</h4>
                        <CheckCircle2 size={15} className="text-blue-400 shrink-0" />
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-primary-400 text-xs font-black uppercase tracking-widest truncate">{provider.profession}</p>
                        <span className="w-1 h-1 bg-slate-600 rounded-full shrink-0" />
                        <div className="flex items-center gap-1 shrink-0">
                          <Star size={11} className="text-amber-400 fill-amber-400" />
                          <span className="text-white font-bold text-sm">{provider.rating}</span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 w-10 h-10 bg-white/5 group-hover:bg-primary-500 text-white rounded-xl flex items-center justify-center transition-all duration-300">
                      <ArrowRight size={18} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-24 bg-white">
        <div className="container-custom px-4">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-slate-900 mb-6 tracking-tight">Pourquoi nous choisir ?</h2>
            <p className="text-slate-500 text-lg max-w-2xl mx-auto font-medium">Une expérience conçue pour votre réussite et votre tranquillité d'esprit.</p>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 sm:gap-12">
            {[
              {
                icon: CheckCircle2,
                color: "text-green-600",
                bg: "bg-green-50",
                title: "Le meilleur pour chaque budget",
                desc: "Trouvez des services de haute qualité à tous les prix. Pas de tarifs horaires, seulement des tarifs basés sur le projet."
              },
              {
                icon: Zap,
                color: "text-primary-600",
                bg: "bg-primary-50",
                title: "Un travail de qualité, rapidement",
                desc: "Remettez votre projet à un talentueux freelance en quelques minutes, obtenez des résultats durables."
              },
              {
                icon: Award,
                color: "text-amber-600",
                bg: "bg-amber-50",
                title: "Paiements sécurisés, à chaque fois",
                desc: "Sachez toujours ce que vous allez payer d'avance. Votre paiement n'est libéré que lorsque vous approuvez le travail."
              }
            ].map((feature, i) => (
              <div key={i} className="group p-6 sm:p-10 rounded-[2rem] sm:rounded-[3rem] border border-slate-100 hover:border-primary-100 hover:bg-slate-50/50 transition-all duration-500 flex flex-col items-center text-center">
                <div className={`w-20 h-20 ${feature.bg} ${feature.color} rounded-[2rem] flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500`}>
                  <feature.icon size={36} />
                </div>
                <h3 className="text-2xl font-black text-slate-900 mb-4">{feature.title}</h3>
                <p className="text-slate-500 leading-relaxed font-medium">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="pb-24 px-4">
        <div className="container-custom bg-slate-900 rounded-[2rem] sm:rounded-[4rem] p-8 sm:p-12 md:p-24 relative overflow-hidden text-center text-white shadow-3xl">
          <div className="absolute top-0 left-0 w-96 h-96 bg-primary-600/20 blur-[150px] rounded-full -ml-48 -mt-48" />
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-amber-500/10 blur-[150px] rounded-full -mr-48 -mb-48" />
          
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="relative z-10 max-w-4xl mx-auto"
          >
            <div className="inline-flex items-center gap-2 px-6 py-2 bg-white/5 border border-white/10 rounded-full mb-8 backdrop-blur-md">
              <Sparkles size={16} className="text-amber-400" />
              <span className="text-xs font-black uppercase tracking-widest">Rejoignez la communauté</span>
            </div>
            <h2 className="text-2xl sm:text-4xl md:text-7xl font-black mb-6 sm:mb-8 leading-[1.1] tracking-tighter">
              L'élite du service <br /> est à votre <span className="text-primary-400">portée</span>
            </h2>
            <p className="text-base md:text-xl text-slate-400 mb-10 font-light max-w-2xl mx-auto leading-relaxed">
              Que vous cherchiez un expert ou que vous souhaitiez proposer votre talent, ServiceHub est votre partenaire de confiance.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-8">
              <Link to="/register" className="bg-primary-500 hover:bg-primary-600 text-white font-black py-4 sm:py-6 px-8 sm:px-14 rounded-2xl text-base sm:text-xl transition-all duration-300 shadow-2xl shadow-primary-500/40">
                S'inscrire gratuitement
              </Link>
              <Link to="/become-provider" className="bg-white text-slate-900 font-black py-4 sm:py-6 px-8 sm:px-14 rounded-2xl text-base sm:text-xl hover:bg-slate-100 transition-all duration-300">
                Devenir prestataire
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
