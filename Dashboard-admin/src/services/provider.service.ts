// Service prestataire du Dashboard Admin — CRUD via les routes publiques /providers
import api from '../api/axios';

export const providerService = {
  // GET /providers — Récupère tous les prestataires avec filtres optionnels
  getAllProviders: async (filters: any = {}) => {
    const response = await api.get('/providers', { params: filters }); // Filtres en query params
    return response.data;
  },

  // GET /providers/:id — Récupère le profil détaillé d'un prestataire par son ID
  getProviderById: async (id: string) => {
    const response = await api.get(`/providers/${id}`);
    return response.data;
  },

  // PUT /providers/:id — Met à jour les données d'un prestataire
  updateProvider: async (id: string, data: any) => {
    const response = await api.put(`/providers/${id}`, data);
    return response.data;
  },

  // DELETE /providers/:id — Supprime un prestataire via la route publique
  deleteProvider: async (id: string) => {
    const response = await api.delete(`/providers/${id}`);
    return response.data;
  }
};
