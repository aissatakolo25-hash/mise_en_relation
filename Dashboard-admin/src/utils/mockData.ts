import { Provider, Client, Request, Review, Subscription, DashboardStats } from '../types';

export const mockProviders: Provider[] = [
  {
    id: '1',
    firstName: 'Jean',
    lastName: 'Dupont',
    email: 'jean.dupont@email.com',
    district: 'Cocody',
    service: 'Plomberie',
    status: 'active',
    rating: 4.8,
    satisfiedClients: 124,
    role: 'provider',
    subscription: { type: 'monthly', plan: 'premium', expiryDate: '2024-06-21', active: true }
  },
  {
    id: '2',
    firstName: 'Marie',
    lastName: 'Kouassi',
    email: 'marie.k@email.com',
    district: 'Plateau',
    service: 'Design Graphique',
    status: 'active',
    rating: 4.9,
    satisfiedClients: 89,
    role: 'provider',
    subscription: { type: 'yearly', plan: 'gold', expiryDate: '2025-01-15', active: true }
  },
  {
    id: '3',
    firstName: 'Ahmed',
    lastName: 'Bakayoko',
    email: 'ahmed.b@email.com',
    district: 'Yopougon',
    service: 'Mécanique',
    status: 'suspended',
    rating: 3.5,
    satisfiedClients: 45,
    role: 'provider',
    subscription: { type: 'monthly', plan: 'basic', expiryDate: '2024-05-10', active: false }
  }
];

export const mockClients: Client[] = [
  {
    id: '101',
    firstName: 'Alice',
    lastName: 'Traoré',
    email: 'alice.t@email.com',
    district: 'Angré',
    registrationDate: '2023-10-12',
    totalRequests: 12,
    role: 'client'
  },
  {
    id: '102',
    firstName: 'Marc',
    lastName: 'Zadi',
    email: 'marc.z@email.com',
    district: 'Riviera',
    registrationDate: '2024-01-05',
    totalRequests: 5,
    role: 'client'
  }
];

export const mockRequests: Request[] = [
  {
    id: 'R1',
    clientId: '101',
    clientName: 'Alice Traoré',
    providerId: '1',
    providerName: 'Jean Dupont',
    service: 'Plomberie',
    status: 'pending',
    date: '2024-05-20',
    amount: 15000
  },
  {
    id: 'R2',
    clientId: '102',
    clientName: 'Marc Zadi',
    providerId: '2',
    providerName: 'Marie Kouassi',
    service: 'Design Logo',
    status: 'accepted',
    date: '2024-05-18',
    amount: 50000
  }
];

export const mockStats: DashboardStats = {
  totalProviders: 156,
  totalClients: 1240,
  pendingRequests: 45,
  acceptedRequests: 890,
  refusedRequests: 120,
  totalRevenue: 2500000,
  revenueByMonth: [
    { month: 'Jan', revenue: 400000 },
    { month: 'Feb', revenue: 300000 },
    { month: 'Mar', revenue: 500000 },
    { month: 'Apr', revenue: 450000 },
    { month: 'May', revenue: 600000 },
  ],
  requestsByStatus: [
    { name: 'En attente', value: 45 },
    { name: 'Acceptées', value: 890 },
    { name: 'Refusées', value: 120 },
    { name: 'Terminées', value: 750 },
  ]
};
