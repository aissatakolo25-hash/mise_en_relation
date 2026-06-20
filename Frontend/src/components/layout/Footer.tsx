import { Link } from 'react-router-dom';
import { Globe, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Footer = () => {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  const platformLinks: string[] = t('footer.platformLinks', { returnObjects: true }) as string[];
  const supportLinks: string[]  = t('footer.supportLinks',  { returnObjects: true }) as string[];

  return (
    <footer className="bg-[#0f172a] text-slate-400 pt-32 pb-12 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary-600/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-0 right-0 w-64 h-64 bg-primary-500/5 blur-[100px] rounded-full" />

      <div className="container-custom relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-16 mb-12">
          {/* Branding */}
          <div className="lg:col-span-4 space-y-8">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center group-hover:rotate-6 transition-transform">
                <Zap className="text-white fill-white" size={24} />
              </div>
              <span className="text-2xl font-black tracking-tighter text-white">
                Service<span className="text-primary-500">Hub</span>
              </span>
            </Link>
            <p className="text-lg leading-relaxed text-slate-400 font-light max-w-sm">
              {t('footer.tagline')}
            </p>
            <div className="flex items-center space-x-4">
              {[1, 2, 3, 4].map((i) => (
                <a
                  key={i}
                  href="#"
                  className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary-600 hover:text-white hover:border-primary-600 transition-all duration-300"
                >
                  <Globe size={20} />
                </a>
              ))}
            </div>
          </div>

          {/* Plateforme */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-black uppercase tracking-widest text-sm mb-8">{t('footer.platform')}</h3>
            <ul className="space-y-4">
              {platformLinks.map((item) => (
                <li key={item}>
                  <Link to="#" className="text-sm font-bold hover:text-primary-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-black uppercase tracking-widest text-sm mb-8">{t('footer.support')}</h3>
            <ul className="space-y-4">
              {supportLinks.map((item) => (
                <li key={item}>
                  <Link to="#" className="text-sm font-bold hover:text-primary-400 transition-colors">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-4 bg-white/5 border border-white/10 p-8 rounded-[2.5rem] backdrop-blur-md">
            <h3 className="text-white font-black uppercase tracking-widest text-sm mb-6">{t('footer.stayConnected')}</h3>
            <p className="text-sm text-slate-400 mb-6 font-light">{t('footer.newsletterDesc')}</p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                placeholder={t('footer.newsletterPlaceholder')}
                className="bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 flex-grow text-slate-300 placeholder-slate-500"
              />
              <button className="bg-primary-600 hover:bg-primary-700 text-white p-3 rounded-xl transition-colors flex items-center justify-center">
                <Zap size={20} fill="white" />
              </button>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-xs font-bold uppercase tracking-widest text-slate-500">
          <p>© {currentYear} ServiceHub. {t('footer.copyright')}</p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <a href="#" className="hover:text-primary-400 transition-colors flex items-center gap-2">
              <Globe size={14} /> {t('footer.language')}
            </a>
            <a href="#" className="hover:text-primary-400 transition-colors">{t('footer.cookies')}</a>
            <a href="#" className="hover:text-primary-400 transition-colors">{t('footer.legal')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
