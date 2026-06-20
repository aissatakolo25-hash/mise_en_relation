// Service admin — toutes les fonctions d'appel API du dashboard admin
import api from '../api/axios';

export const adminService = {
  // GET /api/admin/me — Vérifie que le token est valide et retourne l'admin connecté (avec prénom/nom)
  getMe: async () => {
    const response = await api.get('/admin/me');
    return response.data as { id: string; email: string; role: string; firstName: string; lastName: string };
  },

  // PUT /api/admin/settings/password — Change le mot de passe de l'admin connecté
  changePassword: async (currentPassword: string, newPassword: string) => {
    const response = await api.put('/admin/settings/password', { currentPassword, newPassword });
    return response.data as { message: string };
  },

  // PUT /api/admin/settings/profile — Met à jour le profil de l'admin connecté
  updateProfile: async (data: { firstName?: string; lastName?: string; email?: string }) => {
    const response = await api.put('/admin/settings/profile', data);
    return response.data as { id: string; email: string; firstName: string; lastName: string };
  },

  // GET /api/admin/dashboard — Récupère les statistiques globales (compteurs et répartitions)
  getStats: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  // GET /api/admin/providers — Liste tous les prestataires avec email et abonnement inclus
  getProviders: async () => {
    const response = await api.get('/admin/providers');
    return response.data;
  },

  // GET /api/admin/users — Liste tous les utilisateurs (clients + prestataires + admin)
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },

  // GET /api/admin/requests — Liste toutes les demandes de prestation
  getRequests: async () => {
    const response = await api.get('/admin/requests');
    return response.data;
  },

  // GET /api/admin/reviews — Liste tous les avis
  getReviews: async () => {
    const response = await api.get('/admin/reviews');
    return response.data;
  },

  // GET /api/admin/subscriptions — Liste tous les abonnements prestataires
  getSubscriptions: async () => {
    const response = await api.get('/admin/subscriptions');
    return response.data;
  },

  // PUT /api/admin/requests/:id/status — Change le statut d'une demande
  updateRequestStatus: async (id: string, status: string) => {
    const response = await api.put(`/admin/requests/${id}/status`, { status });
    return response.data;
  },

  // DELETE /api/admin/providers/:id — Supprime un prestataire
  deleteProvider: async (id: string) => {
    const response = await api.delete(`/admin/providers/${id}`);
    return response.data;
  },

  // DELETE /api/admin/users/:id — Supprime un utilisateur
  deleteUser: async (id: string) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  // DELETE /api/admin/reviews/:id — Supprime un avis
  deleteReview: async (id: string) => {
    const response = await api.delete(`/admin/reviews/${id}`);
    return response.data;
  },

  // PUT /api/admin/providers/:id/verify — Valide le profil d'un prestataire
  verifyProvider: async (id: string) => {
    const response = await api.put(`/admin/providers/${id}/verify`);
    return response.data;
  },

  // PUT /api/admin/providers/:id/suspend — Bascule la suspension d'un prestataire
  suspendProvider: async (id: string) => {
    const response = await api.put(`/admin/providers/${id}/suspend`);
    return response.data;
  },

  // PUT /api/admin/providers/:id/toggle-premium — Bascule le statut premium d'un prestataire
  togglePremiumProvider: async (id: string) => {
    const response = await api.put(`/admin/providers/${id}/toggle-premium`);
    return response.data;
  },

  // Alias de deleteProvider — utilisé dans certains composants
  deleteProviderById: async (id: string) => {
    const response = await api.delete(`/admin/providers/${id}`);
    return response.data;
  },

  // POST /api/admin/providers — Crée un prestataire standard depuis l'interface admin
  createProvider: async (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
    domain: string;
    bio?: string;
    neighborhood?: string;
    city?: string;
  }) => {
    const response = await api.post('/admin/providers', data);
    return response.data;
  },

  // Crée un prestataire avec abonnement premium (plan MONTHLY ou YEARLY)
  createPremiumProvider: async (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
    domain: string;
    bio?: string;
    neighborhood?: string;
    city?: string;
    subscriptionType: 'monthly' | 'yearly';
  }) => {
    // Sépare subscriptionType du reste des données et convertit en valeur API
    const { subscriptionType, ...rest } = data;
    const plan = subscriptionType === 'yearly' ? 'YEARLY' : 'MONTHLY';
    const response = await api.post('/admin/providers', { ...rest, plan });
    return response.data;
  },

  // POST /api/admin/users — Crée un utilisateur client depuis l'interface admin
  createUser: async (data: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
  }) => {
    const response = await api.post('/admin/users', data);
    return response.data;
  },

  // PUT /api/admin/users/:id/suspend — Suspend ou réactive un utilisateur client
  suspendUser: async (id: string) => {
    const response = await api.put(`/admin/users/${id}/suspend`);
    return response.data;
  },

  // PUT /api/admin/reviews/:id/toggle — Bascule la visibilité publique d'un avis
  toggleReviewVisibility: async (id: string) => {
    const response = await api.put(`/admin/reviews/${id}/toggle`);
    return response.data;
  },

  // POST /api/admin/seed-demo-providers — Crée les 7 profils démo prédéfinis
  seedDemoProviders: async () => {
    const response = await api.post('/admin/seed-demo-providers');
    return response.data;
  },

  // GET /api/admin/orders — Liste toutes les commandes
  getOrders: async () => {
    const response = await api.get('/admin/orders');
    return response.data;
  },

  // GET /api/admin/payments — Liste tous les paiements
  getPayments: async () => {
    const response = await api.get('/admin/payments');
    return response.data;
  },

  // GET /api/admin/escrows — Liste tous les séquestres
  getEscrows: async () => {
    const response = await api.get('/admin/escrows');
    return response.data;
  },

  // GET /api/admin/disputes — Liste tous les litiges
  getDisputes: async () => {
    const response = await api.get('/admin/disputes');
    return response.data;
  },

  // PATCH /api/admin/disputes/:id/review — Passe un litige en examen
  reviewDispute: async (id: string) => {
    const response = await api.patch(`/admin/disputes/${id}/review`);
    return response.data;
  },

  // PATCH /api/admin/disputes/:id/resolve — Résout un litige avec une décision
  resolveDispute: async (id: string, resolution: string, adminNotes?: string, refundAmount?: number) => {
    const response = await api.patch(`/admin/disputes/${id}/resolve`, {
      resolution,
      adminNotes,
      refundAmount,
    });
    return response.data;
  },

  // GET /api/admin/refunds — Liste tous les remboursements
  getRefunds: async () => {
    const response = await api.get('/admin/refunds');
    return response.data;
  },

  // PATCH /api/admin/refunds/:id/approve — Approuve un remboursement
  approveRefund: async (id: string) => {
    const response = await api.patch(`/admin/refunds/${id}/approve`);
    return response.data;
  },

  // PATCH /api/admin/refunds/:id/reject — Rejette un remboursement
  rejectRefund: async (id: string, reason: string) => {
    const response = await api.patch(`/admin/refunds/${id}/reject`, { reason });
    return response.data;
  },

  // POST /api/admin/escrows/:id/release — Libère un escrow vers le prestataire
  releaseEscrow: async (id: string) => {
    const response = await api.post(`/admin/escrows/${id}/release`);
    return response.data;
  },

  // POST /api/admin/escrows/:id/refund — Rembourse un escrow au client
  refundEscrow: async (id: string) => {
    const response = await api.post(`/admin/escrows/${id}/refund`);
    return response.data;
  },

  // PATCH /api/admin/orders/:id/status — Change le statut d'une commande
  updateOrderStatus: async (id: string, status: string) => {
    const response = await api.patch(`/admin/orders/${id}/status`, { status });
    return response.data;
  },

  // PATCH /api/admin/payments/:id/status — Change le statut d'un paiement
  updatePaymentStatus: async (id: string, status: string) => {
    const response = await api.patch(`/admin/payments/${id}/status`, { status });
    return response.data;
  },

  // PATCH /api/admin/subscriptions/:id/status — Change le statut d'un abonnement
  updateSubscriptionStatus: async (id: string, status: string) => {
    const response = await api.patch(`/admin/subscriptions/${id}/status`, { status });
    return response.data;
  },

  // GET /api/admin/settings/password-policy — Récupère la politique de mot de passe
  getPasswordPolicy: async () => {
    const response = await api.get('/admin/settings/password-policy');
    return response.data;
  },

  // PUT /api/admin/settings/password-policy — Met à jour la politique de mot de passe
  updatePasswordPolicy: async (policy: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumber: boolean;
    requireSymbol: boolean;
  }) => {
    const response = await api.put('/admin/settings/password-policy', policy);
    return response.data;
  },
};
