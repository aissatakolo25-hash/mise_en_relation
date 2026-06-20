// Point d'entrée React — monte l'application dans le DOM
import React from 'react';
import ReactDOM from 'react-dom/client'; // API React 18 pour le rendu concurrent
import { Provider } from 'react-redux';  // Fournisseur du store Redux à tous les composants
import { store } from './store';          // Store Redux global (auth + providers)
import App from './App';                  // Composant racine de l'application
import './index.css';                     // Styles globaux (Tailwind CSS)
import './i18n';                          // Initialise i18next (doit être importé avant les composants)
import { registerSW } from 'virtual:pwa-register'

registerSW({ immediate: true })

// Crée la racine React sur l'élément #root du HTML et rend l'application
// "!" indique à TypeScript que l'élément existe forcément (défini dans index.html)
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>  {/* Active les avertissements supplémentaires en développement */}
    <Provider store={store}>  {/* Injecte le store Redux dans toute l'arborescence */}
      <App />
    </Provider>
  </React.StrictMode>
);
