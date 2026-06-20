// Instance Axios du Dashboard Admin — ajoute le token adminToken et gère l'expiration de session
import axios from 'axios';

// Crée l'instance avec l'URL de base de l'API (VITE_API_URL depuis .env)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur de requête — injecte le token adminToken dans chaque requête
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken'); // Token spécifique à l'admin (différent du frontend)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; // Format "Bearer <token>"
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Intercepteur de réponse — gère l'expiration du token (401 = Non autorisé)
api.interceptors.response.use(
  (response) => response, // Réponse normale → passe sans modification
  (error) => {
    if (error.response?.status === 401) {
      const url: string = error.config?.url || '';
      localStorage.removeItem('adminToken'); // Supprime le token expiré

      // Pour /admin/me, c'est ProtectedRoute qui gère la redirection via React Router.
      // Pour les autres appels (token expiré en cours de session), on force la redirection.
      if (!url.includes('/admin/me') && window.location.pathname !== '/login') {
        window.location.href = '/login'; // Redirection directe (pas React Router) pour forcer le rechargement
      }
    }
    return Promise.reject(error);
  }
);

export default api;
