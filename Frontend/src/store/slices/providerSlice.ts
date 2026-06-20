// Slice Redux pour les prestataires — liste, recherche et profil courant
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// Type TypeScript complet d'un prestataire (utilisé dans les composants)
export interface Provider {
  id: string;
  firstName: string;
  lastName: string;
  profession: string;        // Alias de "domain" (normalisé par le backend)
  rating: number;            // Alias de "averageRating"
  reviewsCount: number;      // Alias de "satisfiedClientsCount"
  hourlyRate: number;
  avatar?: string;
  city: string;              // Alias de "neighborhood"
  category: string;          // Alias de "domain"
  isVerified: boolean;
  isPremium?: boolean;
  isTopProvider?: boolean;   // Calculé côté frontend (non stocké en BDD)
  isSponsored?: boolean;     // Pour les prestataires mis en avant
  bio?: string;              // Alias de "description"
  description?: string;
  availability?: string;     // Disponibilité affichée (non stockée en BDD)
  portfolioItems?: string[]; // URLs des images de réalisations
  mainWorkImage?: string;    // Image principale du portfolio
  Reviews?: Array<{          // Derniers avis inclus dans la réponse API
    id: string;
    clientId: string;
    rating: number;
    comment: string;
    cree_le: string;
  }>;
}

// État du slice prestataires dans le store
interface ProviderState {
  providers: Provider[];          // Liste des prestataires (résultat de recherche)
  currentProvider: Provider | null; // Prestataire actuellement consulté (page profil)
  loading: boolean;
  error: string | null;
}

const initialState: ProviderState = {
  providers: [],
  currentProvider: null,
  loading: false,
  error: null,
};

// Normalise les données reçues du backend pour ajouter des valeurs par défaut frontend
function mapProvider(p: any): Provider {
  return {
    ...p,
    bio: p.bio || p.description || '',              // Garantit que bio est toujours défini
    availability: p.availability || 'Disponible',   // Valeur par défaut si non définie
    portfolioItems: p.portfolioItems || [],
    mainWorkImage: p.mainWorkImage || p.avatar || '',
  };
}

// Action asynchrone : récupère la liste des prestataires avec filtres optionnels
export const fetchProviders = createAsyncThunk(
  'providers/fetchAll',
  async (filters: any = {}, { rejectWithValue }) => {
    try {
      // Envoie les filtres en paramètres de requête (ex: ?category=Plomberie&search=Jean)
      const response = await api.get('/providers', { params: filters });
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la récupération des prestataires');
    }
  }
);

// Action asynchrone : récupère le profil détaillé d'un prestataire par son ID
export const fetchProviderById = createAsyncThunk(
  'providers/fetchById',
  async (id: string, { rejectWithValue }) => {
    try {
      const response = await api.get(`/providers/${id}`);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Erreur lors de la récupération du prestataire');
    }
  }
);

// Slice : reducers synchrones + extraReducers pour les thunks
const providerSlice = createSlice({
  name: 'providers',
  initialState,
  reducers: {
    // Efface l'erreur (ex: quand on quitte la page de recherche)
    clearProvidersError: (state) => {
      state.error = null;
    },
    // Vide le prestataire courant (ex: quand on quitte la page profil)
    clearCurrentProvider: (state) => {
      state.currentProvider = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch All — liste de prestataires
      .addCase(fetchProviders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProviders.fulfilled, (state, action) => {
        state.loading = false;
        // Applique mapProvider à chaque prestataire pour normaliser les données
        state.providers = (action.payload as any[]).map(mapProvider);
      })
      .addCase(fetchProviders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      // Fetch By Id — profil d'un prestataire
      .addCase(fetchProviderById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProviderById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentProvider = mapProvider(action.payload); // Normalise le prestataire courant
      })
      .addCase(fetchProviderById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

// Exporte les actions synchrones
export const { clearProvidersError, clearCurrentProvider } = providerSlice.actions;

// Exporte le reducer
export default providerSlice.reducer;
