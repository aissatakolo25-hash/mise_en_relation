import React, { createContext, useContext, useState, useEffect } from 'react';
import i18n from '../i18n';

type Theme = 'light' | 'dark';
type Language = 'fr' | 'en';

interface AppContextType {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
}

const AppContext = createContext<AppContextType>({
  theme: 'light',
  language: 'fr',
  toggleTheme: () => {},
  setLanguage: () => {},
});

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('adminTheme');
    return (saved === 'dark' || saved === 'light') ? saved : 'light';
  });

  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('adminLang');
    return (saved === 'fr' || saved === 'en') ? saved : 'fr';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('adminTheme', theme);
  }, [theme]);

  useEffect(() => {
    i18n.changeLanguage(language);
    localStorage.setItem('adminLang', language);
  }, [language]);

  const toggleTheme = () => setTheme(t => t === 'light' ? 'dark' : 'light');

  const setLanguage = (lang: Language) => setLanguageState(lang);

  return (
    <AppContext.Provider value={{ theme, language, toggleTheme, setLanguage }}>
      {children}
    </AppContext.Provider>
  );
};
