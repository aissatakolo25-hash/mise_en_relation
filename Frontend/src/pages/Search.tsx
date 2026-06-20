import { useState, useEffect, useMemo } from 'react';
import { Search as SearchIcon, MapPin, Star, ChevronDown, SlidersHorizontal, Loader2, Sparkles, Award, ArrowLeft, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams, Link } from 'react-router-dom';
import { fetchProviders } from '../store/slices/providerSlice';
import type { AppDispatch, RootState } from '../store';
import ProviderSearchCard from '../components/provider/ProviderSearchCard';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'Tous';
  const initialSearch = searchParams.get('q') || '';
  const initialCity = searchParams.get('city') || '';

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [searchTerm, setSearchTerm] = useState(initialSearch);
  const [city, setCity] = useState(initialCity);
  const [showFilters, setShowFilters] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [debouncedCity, setDebouncedCity] = useState(initialCity);

  const dispatch = useDispatch<AppDispatch>();
  const { providers, loading, error } = useSelector((state: RootState) => state.providers);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchTerm), 300);
    return () => clearTimeout(t);
  }, [searchTerm]);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedCity(city), 300);
    return () => clearTimeout(t);
  }, [city]);

  useEffect(() => {
    const filters = {
      category: activeCategory === 'Tous' ? undefined : activeCategory,
      search: debouncedSearch || undefined,
      city: debouncedCity || undefined,
    };
    dispatch(fetchProviders(filters));

    const params: any = {};
    if (activeCategory !== 'Tous') params.category = activeCategory;
    if (debouncedSearch) params.q = debouncedSearch;
    if (debouncedCity) params.city = debouncedCity;
    setSearchParams(params, { replace: true });
  }, [dispatch, activeCategory, debouncedSearch, debouncedCity, setSearchParams]);

  // Sort providers: Sponsored first, then Premium, then by rating
  const sortedProviders = useMemo(() => {
    return [...providers].sort((a, b) => {
      if (a.isSponsored && !b.isSponsored) return -1;
      if (!a.isSponsored && b.isSponsored) return 1;
      if (a.isPremium && !b.isPremium) return -1;
      if (!a.isPremium && b.isPremium) return 1;
      return b.rating - a.rating;
    });
  }, [providers]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedSearch(searchTerm);
    setDebouncedCity(city);
  };

  return (
    <div className="pt-24 pb-16 bg-slate-50 min-h-screen">
      <div className="container mx-auto px-4 md:px-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 mb-6 text-sm">
          <Link to="/" className="flex items-center gap-1.5 text-slate-500 hover:text-primary-600 transition-colors font-medium group">
            <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform" />
            Accueil
          </Link>
          <ChevronRight size={13} className="text-slate-300" />
          <span className="text-slate-900 font-bold">Recherche</span>
        </nav>

        {/* Search Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary-100 text-primary-600 rounded-lg">
              <SearchIcon size={20} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight text-center lg:text-left">Trouvez votre expert</h1>
          </div>
          
          <form onSubmit={handleSearch} className="bg-white p-3 sm:p-4 rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 flex flex-col lg:flex-row gap-3 lg:gap-4">
            <div className="flex-grow flex items-center px-4 sm:px-6 bg-slate-50 rounded-2xl border border-slate-100 focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/10 transition-all">
              <SearchIcon className="text-slate-400 mr-3 shrink-0" size={18} />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Quel service recherchez-vous ?"
                className="bg-transparent border-none focus:ring-0 text-slate-900 w-full py-3 sm:py-4 outline-none font-medium text-sm sm:text-base"
              />
            </div>
            <div className="lg:w-64 flex items-center px-4 sm:px-6 bg-slate-50 rounded-2xl border border-slate-100">
              <MapPin className="text-slate-400 mr-3 shrink-0" size={18} />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Votre ville"
                className="bg-transparent border-none focus:ring-0 text-slate-900 w-full py-3 sm:py-4 outline-none font-medium text-sm sm:text-base"
              />
            </div>
            <button type="submit" className="bg-slate-900 hover:bg-black text-white font-black py-3 sm:py-4 px-8 sm:px-10 rounded-2xl transition-all duration-300 shadow-lg shadow-slate-200 text-sm sm:text-base">
              Rechercher
            </button>
          </form>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <aside className={`lg:w-72 shrink-0 ${showFilters ? 'block' : 'hidden'} lg:block`}>
            <div className="bg-white p-8 rounded-[2rem] shadow-xl shadow-slate-200/60 border border-slate-100 lg:sticky top-24">
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-black text-slate-900 flex items-center gap-2">
                  <SlidersHorizontal size={18} className="text-primary-600" />
                  Filtres
                </h3>
                <button 
                  onClick={() => {
                    setActiveCategory('Tous');
                    setSearchTerm('');
                    setCity('');
                  }}
                  className="text-primary-600 text-xs font-black uppercase tracking-widest hover:underline"
                >
                  Réinitialiser
                </button>
              </div>

              <div className="space-y-10">
                {/* Category Filter */}
                <div>
                  <h4 className="font-bold text-slate-900 mb-5 text-sm uppercase tracking-wider">Catégorie</h4>
                  <div className="space-y-3">
                    {['Tous', 'Plomberie', 'Électricité', 'Coiffure', 'Mécanique', 'Maçonnerie', 'Couture', 'Cuisine', 'Ménage', 'Menuiserie', 'Photographie'].map((cat) => (
                      <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                        <div className="relative flex items-center justify-center">
                          <input
                            type="radio"
                            name="category"
                            className="w-5 h-5 rounded-full border-slate-300 text-primary-600 focus:ring-primary-500 transition-all cursor-pointer"
                            checked={activeCategory === cat}
                            onChange={() => setActiveCategory(cat)}
                          />
                        </div>
                        <span className={`text-sm transition-colors ${activeCategory === cat ? 'text-primary-600 font-black' : 'text-slate-500 font-medium group-hover:text-slate-900'}`}>
                          {cat}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range Filter */}
                <div>
                  <h4 className="font-bold text-slate-900 mb-5 text-sm uppercase tracking-wider">Prix max (FCFA)</h4>
                  <input type="range" className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-primary-600" min="0" max="50000" step="1000" />
                  <div className="flex justify-between text-[10px] font-black text-slate-400 mt-3 uppercase tracking-widest">
                    <span>0</span>
                    <span>50,000+</span>
                  </div>
                </div>

                {/* Rating Filter */}
                <div>
                  <h4 className="font-bold text-slate-900 mb-5 text-sm uppercase tracking-wider">Note minimale</h4>
                  <div className="space-y-3">
                    {[4, 3, 2, 1].map((rating) => (
                      <label key={rating} className="flex items-center gap-3 cursor-pointer group">
                        <input type="checkbox" className="w-5 h-5 rounded-lg border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer" />
                        <div className="flex items-center gap-1.5 text-slate-500 group-hover:text-slate-900 transition-colors">
                          <span className="text-sm font-bold">{rating}+</span>
                          <Star className="text-amber-400 fill-amber-400" size={14} />
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* PRO Filter Toggle */}
                <div className="pt-6 border-t border-slate-100">
                  <div className="bg-gradient-to-br from-slate-900 to-slate-800 p-5 rounded-2xl text-white">
                    <div className="flex items-center gap-2 mb-3">
                      <Award className="text-amber-400" size={16} />
                      <span className="text-[10px] font-black uppercase tracking-widest">Service Hub Pro</span>
                    </div>
                    <p className="text-[10px] text-slate-400 mb-4 leading-relaxed font-medium">Afficher uniquement les prestataires certifiés Pro.</p>
                    <button className="w-full py-2 bg-white/10 hover:bg-white/20 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all">
                      Activer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Results Area */}
          <div className="flex-grow">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
              <div className="flex items-center gap-4 flex-wrap">
                <p className="text-slate-500 font-medium">
                  <span className="font-black text-slate-900">{providers.length}</span> experts disponibles
                </p>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="lg:hidden flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-slate-200 shadow-sm text-sm font-bold text-slate-700"
                >
                  <SlidersHorizontal size={15} className="text-primary-600" />
                  Filtres
                  {activeCategory !== 'Tous' && <span className="w-2 h-2 bg-primary-500 rounded-full" />}
                </button>
              </div>
              <div className="flex items-center gap-3 bg-white px-4 py-2 rounded-xl border border-slate-100 shadow-sm">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Trier par :</span>
                <button className="flex items-center gap-2 text-sm font-black text-slate-900">
                  Meilleures notes <ChevronDown size={16} className="text-primary-600" />
                </button>
              </div>
            </div>

            {loading ? (
              <div className="flex flex-col items-center justify-center py-24">
                <div className="relative">
                  <Loader2 className="animate-spin text-primary-600" size={48} />
                  <Sparkles className="absolute -top-2 -right-2 text-amber-400 animate-pulse" size={20} />
                </div>
                <p className="text-slate-500 font-bold mt-6 tracking-tight">Recherche des meilleurs experts...</p>
              </div>
            ) : error ? (
              <div className="bg-red-50 border border-red-100 text-red-600 p-12 rounded-[2rem] text-center shadow-lg shadow-red-500/5">
                <p className="font-black text-xl mb-3">Oups !</p>
                <p className="font-medium text-red-500/80 mb-8">{error}</p>
                <button 
                  onClick={() => dispatch(fetchProviders({}))}
                  className="bg-red-600 hover:bg-red-700 text-white font-black py-4 px-10 rounded-2xl transition-all"
                >
                  Réessayer
                </button>
              </div>
            ) : sortedProviders.length === 0 ? (
              <div className="bg-white p-20 rounded-[3rem] border border-slate-100 text-center shadow-xl shadow-slate-200/50">
                <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8">
                  <SearchIcon size={32} className="text-slate-300" />
                </div>
                <p className="text-slate-900 text-2xl font-black mb-4">Aucun résultat</p>
                <p className="text-slate-400 font-medium mb-10 max-w-md mx-auto">Nous n'avons trouvé aucun prestataire correspondant à vos critères actuels.</p>
                <button 
                  onClick={() => {
                    setActiveCategory('Tous');
                    setSearchTerm('');
                    setCity('');
                  }}
                  className="bg-slate-900 hover:bg-black text-white font-black py-4 px-10 rounded-2xl transition-all"
                >
                  Effacer les filtres
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {sortedProviders.map((provider, i) => (
                  <ProviderSearchCard key={provider.id} provider={provider} index={i} />
                ))}
              </div>
            )}
            
            {/* Pagination */}
            {!loading && sortedProviders.length > 0 && (
              <div className="mt-16 flex justify-center gap-3">
                <button className="w-12 h-12 rounded-2xl border-2 border-primary-600 flex items-center justify-center font-black bg-white text-primary-600 shadow-xl shadow-primary-500/10 transition-all">1</button>
                <button className="w-12 h-12 rounded-2xl border-2 border-slate-100 flex items-center justify-center font-black bg-white text-slate-400 hover:border-primary-100 hover:text-primary-600 transition-all">2</button>
                <button className="w-12 h-12 rounded-2xl border-2 border-slate-100 flex items-center justify-center font-black bg-white text-slate-400 hover:border-primary-100 hover:text-primary-600 transition-all">3</button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Search;
