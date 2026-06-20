import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, ChevronDown, Zap, ChevronRight, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';
import { logoutThunk } from '../../store/slices/authSlice';
import { toggleTheme, setLanguage, type Language } from '../../store/slices/uiSlice';
import type { RootState, AppDispatch } from '../../store';
import NotificationBell from '../NotificationBell';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isLangOpen, setIsLangOpen] = useState(false);

  const location = useLocation();
  const navigate  = useNavigate();
  const dispatch  = useDispatch<AppDispatch>();
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  const { theme, language } = useSelector((state: RootState) => state.ui);
  const { t } = useTranslation();

  const isHome  = location.pathname === '/';
  const isDark  = theme === 'dark';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = async () => {
    await dispatch(logoutThunk());
    navigate('/');
    setIsUserMenuOpen(false);
  };

  const handleLanguageChange = (lang: Language) => {
    dispatch(setLanguage(lang));
    setIsLangOpen(false);
  };

  const languages = [
    { code: 'fr' as Language, label: 'Français', flag: '🇫🇷' },
    { code: 'en' as Language, label: 'English',  flag: '🇬🇧' },
  ];
  const currentLang = languages.find(l => l.code === language) || languages[0];

  const navLinks = (() => {
    const services       = { name: t('nav.services'),       path: '/search' };
    const becomeProvider = { name: t('nav.becomeProvider'), path: '/become-provider' };
    const pro            = { name: t('nav.pro'),            path: '/pro', highlight: true };

    if (!isAuthenticated || !user) return [services, becomeProvider, pro];
    if (user.role === 'provider')  return [services, pro];
    return [services]; // client
  })();

  // Classes dynamiques selon scroll / page / thème
  const navBg = isScrolled
    ? 'bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl shadow-[0_10px_40px_rgba(0,0,0,0.08)] py-4'
    : isHome
      ? 'bg-transparent py-7'
      : 'bg-[#fcfcfd]/90 dark:bg-slate-950/90 backdrop-blur-md py-4';

  const textColor = isScrolled || !isHome
    ? 'text-slate-700 dark:text-slate-300'
    : 'text-white/90';

  const logoColor = isScrolled || !isHome
    ? 'text-slate-900 dark:text-white'
    : 'text-white';

  return (
    <nav className={`fixed w-full z-50 transition-all duration-500 ${navBg}`}>
      <div className="container-custom">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center shadow-xl shadow-primary-500/40 group-hover:rotate-6 transition-transform duration-300">
              <Zap className="text-white fill-white" size={24} />
            </div>
            <span className={`text-2xl font-black tracking-tighter ${logoColor}`}>
              Service<span className="text-primary-500">Hub</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden lg:flex items-center space-x-10">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`font-bold text-sm uppercase tracking-widest transition-all hover:text-primary-500 flex items-center gap-2 ${textColor} ${link.highlight ? '!text-primary-500' : ''}`}
              >
                {link.highlight && <span className="w-2 h-2 bg-primary-500 rounded-full animate-pulse" />}
                {link.name}
              </Link>
            ))}

            <div className="flex items-center space-x-4 border-l pl-8 border-slate-200/30 dark:border-slate-700/50">
              {/* Sélecteur de langue */}
              <div className="relative">
                <button
                  onClick={() => setIsLangOpen(!isLangOpen)}
                  className={`flex items-center gap-1.5 font-bold text-xs tracking-widest uppercase px-3 py-2 rounded-xl hover:bg-white/10 dark:hover:bg-slate-800/60 transition-colors ${textColor}`}
                >
                  <span>{currentLang.flag}</span>
                  <span>{currentLang.code.toUpperCase()}</span>
                  <ChevronDown size={13} className={`transition-transform duration-200 ${isLangOpen ? 'rotate-180' : ''}`} />
                </button>
                <AnimatePresence>
                  {isLangOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-800 rounded-2xl shadow-xl dark:shadow-slate-900/50 border border-slate-100 dark:border-slate-700 py-2 z-50"
                    >
                      {languages.map((lang) => (
                        <button
                          key={lang.code}
                          onClick={() => handleLanguageChange(lang.code)}
                          className={`w-full text-left px-4 py-2.5 text-xs font-bold flex items-center gap-2.5 transition-colors rounded-xl mx-auto
                            ${language === lang.code
                              ? 'text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60'
                            }`}
                        >
                          <span className="text-base">{lang.flag}</span>
                          {lang.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Toggle thème clair/sombre */}
              <button
                onClick={() => dispatch(toggleTheme())}
                title={isDark ? 'Mode clair' : 'Mode sombre'}
                className={`p-2.5 rounded-xl transition-all hover:bg-white/10 dark:hover:bg-slate-800/60 ${textColor}`}
              >
                {isDark
                  ? <Sun size={18} className="text-amber-400" />
                  : <Moon size={18} />
                }
              </button>

              {/* Cloche de notifications */}
              {isAuthenticated && user && <NotificationBell />}

              {/* Zone utilisateur */}
              {isAuthenticated && user ? (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className={`flex items-center gap-3 font-bold transition-colors hover:text-primary-500 ${logoColor}`}
                  >
                    <div className="w-10 h-10 rounded-2xl bg-primary-100 dark:bg-primary-900/40 flex items-center justify-center text-primary-600 dark:text-primary-400 border-2 border-primary-200 dark:border-primary-800 shadow-sm">
                      <User size={20} />
                    </div>
                    <span className="text-sm uppercase tracking-wider">{user.firstName}</span>
                    <ChevronDown size={16} className={`transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 15, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 15, scale: 0.95 }}
                        className="absolute right-0 mt-5 w-56 max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-800 rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.15)] dark:shadow-slate-900/60 border border-slate-100 dark:border-slate-700 py-3 overflow-hidden"
                      >
                        <div className="px-4 py-3 mb-2 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-700">
                          <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{t('nav.connectedAs')}</p>
                          <p className="font-bold text-slate-900 dark:text-slate-100 text-sm truncate">{user.email}</p>
                        </div>
                        <Link
                          to={`/${user.role}/dashboard`}
                          className="flex items-center gap-3 px-5 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          {t('nav.dashboard')}
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-5 py-3 text-sm font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-left"
                        >
                          <LogOut size={18} />
                          {t('nav.logout')}
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <>
                  <Link
                    to="/login"
                    className={`font-bold text-sm uppercase tracking-widest hover:text-primary-500 transition-colors ${textColor}`}
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="bg-primary-500 hover:bg-primary-600 text-white font-black py-4 px-8 rounded-2xl transition-all duration-300 shadow-lg shadow-primary-500/30 active:scale-95 text-xs uppercase tracking-widest"
                  >
                    {t('nav.register')}
                  </Link>
                </>
              )}
            </div>
          </div>

          {/* Bouton hamburger mobile */}
          <div className="lg:hidden flex items-center gap-2">
            <button
              onClick={() => dispatch(toggleTheme())}
              className={`p-2.5 rounded-xl transition-colors ${isScrolled || !isHome ? 'text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800' : 'text-white bg-white/10'}`}
            >
              {isDark ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} />}
            </button>
            <button
              className={`p-3 rounded-2xl backdrop-blur-md border transition-all ${
                isScrolled || !isHome
                  ? 'text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
                  : 'text-white bg-white/10 border-white/20'
              }`}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu mobile */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 lg:hidden bg-white dark:bg-slate-900 z-[60] flex flex-col p-8"
          >
            <div className="flex justify-between items-center mb-12">
              <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
                  <Zap className="text-white fill-white" size={20} />
                </div>
                <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                  Service<span className="text-primary-500">Hub</span>
                </span>
              </Link>
              <button onClick={() => setIsMobileMenuOpen(false)} className="p-3 bg-slate-100 dark:bg-slate-800 rounded-2xl text-slate-600 dark:text-slate-300">
                <X size={24} />
              </button>
            </div>

            <div className="flex flex-col space-y-6 flex-grow">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-2xl font-black text-slate-900 dark:text-slate-100 flex items-center justify-between group"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.name}
                  <ChevronRight className="text-slate-300 dark:text-slate-600 group-hover:text-primary-500 transition-colors" />
                </Link>
              ))}
            </div>

            {/* Sélecteur langue + thème dans mobile */}
            <div className="flex items-center justify-between py-4 border-t border-slate-100 dark:border-slate-800 mt-4">
              <div className="flex gap-2">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`px-3 py-2 rounded-xl text-xs font-black uppercase flex items-center gap-1.5 transition-colors ${
                      language === lang.code
                        ? 'bg-primary-500 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    <span>{lang.flag}</span> {lang.code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-auto space-y-4">
              {isAuthenticated && user ? (
                <Link
                  to={`/${user.role}/dashboard`}
                  className="w-full bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-black py-6 rounded-3xl flex items-center justify-center text-lg"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {t('nav.dashboard')}
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="w-full bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-black py-6 rounded-3xl flex items-center justify-center text-lg"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {t('nav.login')}
                  </Link>
                  <Link
                    to="/register"
                    className="w-full bg-primary-600 text-white font-black py-6 rounded-3xl flex items-center justify-center text-lg shadow-xl shadow-primary-500/30"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {t('nav.register')}
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
