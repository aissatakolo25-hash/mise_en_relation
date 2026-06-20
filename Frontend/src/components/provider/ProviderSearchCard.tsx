import { motion } from 'framer-motion';
import { Star, MapPin, ShieldCheck, Crown, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  provider: any;
  index?: number;
}

const FALLBACK_COVER = 'https://images.unsplash.com/photo-1581244277943-fe4a9c777189?auto=format&fit=crop&w=600&q=80';
const FALLBACK_AVATAR = 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=200&q=80';

const ProviderSearchCard = ({ provider, index = 0 }: Props) => {
  const isStatic   = String(provider.id).startsWith('static');
  const profileUrl = isStatic
    ? `/search?q=${encodeURIComponent(provider.profession || provider.domain || '')}`
    : `/provider/${provider.id}`;

  const label = provider.category || provider.domain || provider.profession || '';
  const rate  = provider.hourlyRate ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: Math.min(index * 0.04, 0.3), type: 'spring', stiffness: 120, damping: 18 }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-3xl border border-slate-100 overflow-hidden shadow-sm hover:shadow-xl hover:border-primary-100 transition-all duration-300 group flex flex-col"
    >
      {/* Cover */}
      <div className="relative h-40 overflow-hidden bg-gradient-to-br from-primary-50 to-blue-50 shrink-0">
        <img
          src={provider.mainWorkImage || provider.avatar || FALLBACK_COVER}
          alt=""
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { (e.target as HTMLImageElement).src = FALLBACK_COVER; }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 to-transparent" />

        {/* Top-right badges */}
        <div className="absolute top-3 right-3 flex gap-1.5">
          {provider.isSponsored && (
            <span className="bg-slate-900/80 backdrop-blur text-white text-[9px] font-black px-2 py-1 rounded-full uppercase tracking-wider">
              Sponsorisé
            </span>
          )}
          {provider.isPremium && (
            <div className="bg-primary-500 text-white p-1.5 rounded-xl shadow-lg shadow-primary-500/30">
              <Crown size={12} />
            </div>
          )}
          {provider.isTopProvider && (
            <div className="bg-amber-400 text-slate-900 p-1.5 rounded-xl shadow-lg shadow-amber-400/30">
              <Award size={12} />
            </div>
          )}
        </div>

        {/* Bottom-left: rating */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1 bg-slate-900/70 backdrop-blur px-2.5 py-1 rounded-xl">
          <Star className="text-amber-400 fill-amber-400" size={12} />
          <span className="text-white text-xs font-black">{provider.rating ?? '—'}</span>
          {provider.reviewsCount != null && (
            <span className="text-white/60 text-[10px]">({provider.reviewsCount})</span>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Avatar row — floats above the cover with negative margin */}
        <div className="flex items-end gap-3 -mt-10 mb-3 relative z-10">
          <div className="relative shrink-0">
            <img
              src={provider.avatar || FALLBACK_AVATAR}
              alt={`${provider.firstName} ${provider.lastName}`}
              className="w-14 h-14 rounded-2xl border-4 border-white shadow-md object-cover"
              onError={e => { (e.target as HTMLImageElement).src = FALLBACK_AVATAR; }}
            />
            {provider.isVerified && (
              <div className="absolute -bottom-1 -right-1 bg-blue-500 text-white p-1 rounded-full shadow border-2 border-white">
                <ShieldCheck size={9} fill="currentColor" />
              </div>
            )}
          </div>
          {label && (
            <span className="mb-1 text-[10px] font-black uppercase tracking-widest text-primary-600 bg-primary-50 px-2 py-0.5 rounded-lg border border-primary-100 truncate max-w-[120px]">
              {label}
            </span>
          )}
        </div>

        {/* Name + profession */}
        <h3 className="font-black text-slate-900 text-base leading-tight group-hover:text-primary-600 transition-colors mb-0.5">
          {provider.firstName} {provider.lastName}
        </h3>
        <p className="text-slate-400 text-xs font-semibold mb-2">
          {provider.profession || provider.domain || ''}
        </p>

        {/* City */}
        <div className="flex items-center gap-1 text-slate-400 text-xs mb-3">
          <MapPin size={11} className="text-primary-500 shrink-0" />
          <span className="font-medium truncate">{provider.city || provider.neighborhood || '—'}</span>
        </div>

        {/* Bio */}
        {provider.bio && (
          <p className="text-slate-400 text-xs line-clamp-2 mb-3 leading-relaxed flex-grow">
            {provider.bio}
          </p>
        )}

        {/* Footer: price + CTA */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-auto">
          <div>
            <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest block leading-none mb-0.5">
              À partir de
            </span>
            <p className="font-black text-slate-900 text-sm">
              {rate.toLocaleString()} <span className="text-[10px] text-slate-400 font-medium">FCFA</span>
            </p>
          </div>
          <Link
            to={profileUrl}
            className="flex items-center gap-1.5 bg-slate-900 hover:bg-primary-600 text-white font-black py-2.5 px-5 rounded-xl transition-all text-xs shadow-sm group-hover:shadow-primary-500/20"
          >
            Voir profil <ArrowRight size={12} />
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProviderSearchCard;
