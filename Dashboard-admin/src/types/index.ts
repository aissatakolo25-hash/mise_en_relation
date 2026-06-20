// Types TypeScript centralisés pour le Dashboard Admin — définit la structure de toutes les entités

// Union type des statuts possibles d'une entité dans la plateforme
export type Status = 'pending' | 'accepted' | 'refused' | 'completed' | 'suspended' | 'active';

// Utilisateur générique (client, prestataire ou admin)
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  role: 'admin' | 'provider' | 'client';
}

// Prestataire — étend User avec les données professionnelles
export interface Provider extends User {
  district: string;          // Quartier
  service: string;           // Domaine d'activité
  status: Status;
  rating: number;            // Note moyenne
  satisfiedClients: number;  // Nombre de clients
  subscription: {
    type: 'monthly' | 'yearly'; // Durée du forfait
    plan: 'basic' | 'premium' | 'gold';
    expiryDate: string;
    active: boolean;
  };
}

// Client — étend User avec les données de compte
export interface Client extends User {
  district: string;
  registrationDate: string;  // Date d'inscription
  totalRequests: number;     // Nombre total de demandes envoyées
}

// Demande de prestation
export interface Request {
  id: string;
  clientId: string;
  clientName: string;
  providerId: string;
  providerName: string;
  service: string;           // Type de service demandé
  status: Status;
  date: string;
  amount?: number;           // Montant de la prestation (optionnel)
}

// Avis client
export interface Review {
  id: string;
  clientId: string;
  clientName: string;
  providerId: string;
  providerName: string;
  rating: number;
  comment: string;
  date: string;
  visible: boolean;          // Contrôle la visibilité publique de l'avis
}

// Abonnement prestataire
export interface Subscription {
  id: string;
  providerId: string;
  providerName: string;
  plan: 'basic' | 'premium' | 'gold';
  type: 'monthly' | 'yearly';
  amount: number;            // Montant facturé
  status: 'paid' | 'pending' | 'failed';
  expiryDate: string;
}

// Statistiques du tableau de bord principal
export interface DashboardStats {
  totalProviders: number;
  totalClients: number;
  pendingRequests: number;
  acceptedRequests: number;
  refusedRequests: number;
  totalRevenue: number;
  revenueByMonth: { month: string; revenue: number }[]; // Données pour le graphique mensuel
  requestsByStatus: { name: string; value: number }[];  // Données pour le graphique circulaire
}
