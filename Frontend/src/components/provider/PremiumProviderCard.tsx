// Carte prestataire premium — affichage riche avec image principale, portfolio et actions
import { motion } from 'framer-motion';
import { Star, CheckCircle2, MapPin, Calendar, ArrowRight, ShieldCheck, Award, Crown, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

// Type complet des données attendues par la carte
interface PremiumProviderCardProps {
  provider: {
    id: string;
    firstName: string;
    lastName: string;
    avatar: string;           // Photo de profil
    profession: string;       // Domaine d'activité
    city: string;             // Localisation
    rating: number;           // Note globale
    reviews: number;          // Nombre d'avis
    bio: string;              // Description courte
    hourlyRate: number;       // Tarif affiché
    isVerified: boolean;      // Badge vérifié (bouclier bleu)
    isPremium: boolean;       // Badge premium (couronne)
    isTopProvider?: boolean;  // Badge top prestataire (étoile dorée)
    isSponsored?: boolean;    // Badge sponsorisé (overlay)
    availability: string;     // Texte de disponibilité
    portfolioItems: string[]; // URLs des images de réalisations
    mainWorkImage: string;    // Image principale en bannière
  };
}

const PremiumProviderCard = ({ provider }: PremiumProviderCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}     // Apparition depuis le bas
      whileInView={{ opacity: 1, y: 0 }}  // Déclenché quand la carte entre dans le viewport
      viewport={{ once: true }}            // Ne s'anime qu'une seule fois
      whileHover={{ y: -8 }}              // Légère élévation au survol
      className="group relative bg-white rounded-[2.5rem] overflow-hidden shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-primary-500/10 transition-all duration-500 border border-slate-100"
    >
      {/* Badge "Sponsorisé" — overlay en haut à gauche si isSponsored */}
      {provider.isSponsored && (
        <div className="absolute top-6 left-6 z-30 px-3 py-1 bg-slate-900/80 backdrop-blur-md rounded-full border border-white/20">
          <p className="text-[10px] font-black text-white uppercase tracking-widest">Sponsorisé</p>
        </div>
      )}

      {/* Badges Premium / Top Provider — en haut à droite */}
      <div className="absolute top-6 right-6 z-30 flex gap-2">
        {provider.isPremium && (
          <div className="bg-primary-500 text-white p-2 rounded-xl shadow-lg shadow-primary-500/30 animate-pulse">
            <Crown size={16} />
          </div>
        )}
        {provider.isTopProvider && (
          <div className="bg-amber-400 text-slate-900 p-2 rounded-xl shadow-lg shadow-amber-400/30">
            <Award size={16} />
          </div>
        )}
      </div>

      {/* Image principale du portfolio (bannière haute) */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={provider.mainWorkImage}
          alt="Work preview"
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
        />
        {/* Dégradé sombre pour lisibilité du badge de disponibilité */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity" />

        {/* Badge de disponibilité avec point animé */}
        <div className="absolute bottom-6 left-6 flex items-center gap-2 px-3 py-1.5 bg-green-500/90 backdrop-blur-md rounded-full text-white text-[10px] font-black uppercase tracking-widest border border-green-400/30">
          <div className="w-1.5 h-1.5 bg-white rounded-full animate-ping" /> {/* Point pulsant */}
          {provider.availability}
        </div>
      </div>

      <div className="p-8">
        {/* En-tête : avatar + note — l'avatar chevauche l'image grâce au -mt-16 */}
        <div className="flex items-start justify-between mb-6 -mt-16 relative z-10">
          <div className="relative">
            {/* Halo dégradé autour de l'avatar (visible au survol) */}
            <div className="absolute -inset-1.5 bg-gradient-to-r from-primary-500 to-blue-600 rounded-[2rem] blur opacity-40 group-hover:opacity-70 transition-opacity"></div>
            <img
              src={provider.avatar}
              alt={`${provider.firstName} ${provider.lastName}`}
              className="relative w-20 h-20 rounded-[1.8rem] object-cover border-4 border-white shadow-xl"
            />
            {/* Badge vérifié sur l'avatar */}
            {provider.isVerified && (
              <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white p-1.5 rounded-full shadow-lg border-2 border-white">
                <ShieldCheck size={14} fill="currentColor" />
              </div>
            )}
          </div>

          {/* Note + nombre d'avis */}
          <div className="pt-16 flex flex-col items-end">
            <div className="flex items-center gap-1.5 mb-1">
              <Star className="text-amber-400 fill-amber-400" size={18} />
              <span className="text-lg font-black text-slate-900">{provider.rating}</span>
              <span className="text-slate-400 text-sm font-bold">({provider.reviews})</span>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Note globale</p>
          </div>
        </div>

        {/* Informations du prestataire */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight group-hover:text-primary-600 transition-colors">
              {provider.firstName} {provider.lastName}
            </h3>
            {/* Icône premium dans le nom */}
            {provider.isPremium && <Sparkles size={18} className="text-primary-500" />}
          </div>
          <p className="text-slate-500 font-bold uppercase tracking-wider text-xs mb-3 flex items-center gap-2">
            <span className="text-primary-600">{provider.profession}</span>
            <span className="w-1 h-1 bg-slate-300 rounded-full" />
            <span className="flex items-center gap-1">
              <MapPin size={12} className="text-slate-400" />
              {provider.city}
            </span>
          </p>
          {/* Biographie — tronquée à 2 lignes */}
          <p className="text-slate-500 text-sm leading-relaxed line-clamp-2 font-medium">
            {provider.bio}
          </p>
        </div>

        {/* Aperçu du portfolio — 3 images en grille */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {provider.portfolioItems.slice(0, 3).map((item, i) => ( // Limite à 3 images
            <div key={i} className="h-20 rounded-2xl overflow-hidden border border-slate-100 group/item bg-slate-50">
              <img
                src={item}
                alt="Portfolio"
                className="w-full h-full object-cover group-hover/item:scale-125 transition-transform duration-500"
                onError={(e) => {
                  // Image de remplacement si l'URL est cassée
                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=400&q=80';
                }}
              />
            </div>
          ))}
        </div>

        {/* Pied de carte : tarif + boutons d'action */}
        <div className="flex flex-wrap items-center justify-between pt-6 border-t border-slate-50 gap-4">
          {/* Tarif horaire */}
          <div className="min-w-fit">
            <span className="text-slate-400 text-[10px] font-black uppercase tracking-tighter block leading-none mb-1">À partir de</span>
            <p className="font-black text-2xl text-slate-900">{provider.hourlyRate.toLocaleString()} <span className="text-xs text-slate-500">FCFA</span></p>
          </div>

          {/* Boutons : voir profil + réserver (tous deux pointent vers la page profil) */}
          <div className="flex gap-2 flex-grow sm:flex-grow-0">
            <Link
              to={String(provider.id).startsWith('static') ? `/search?q=${encodeURIComponent(provider.profession || '')}` : `/provider/${provider.id}`}
              className="flex-1 sm:flex-none text-center px-4 py-3 bg-slate-50 hover:bg-slate-100 text-slate-600 font-black rounded-xl transition-all text-[10px] uppercase tracking-wider"
            >
              Profil
            </Link>
            <Link
              to={String(provider.id).startsWith('static') ? `/search?q=${encodeURIComponent(provider.profession || '')}` : `/provider/${provider.id}`}
              className="flex-1 sm:flex-none justify-center px-4 py-3 bg-slate-900 hover:bg-primary-600 text-white font-black rounded-xl transition-all text-[10px] uppercase tracking-wider shadow-lg shadow-slate-200 group-hover:shadow-primary-500/20 flex items-center gap-2 whitespace-nowrap"
            >
              Réserver
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Bordure lumineuse au survol (effet premium) */}
      <div className="absolute inset-0 border-2 border-transparent group-hover:border-primary-500/20 rounded-[2.5rem] pointer-events-none transition-all duration-500" />
    </motion.div>
  );
};

export default PremiumProviderCard;
