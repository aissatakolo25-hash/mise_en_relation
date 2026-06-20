import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
export interface Order {
  id: string;
  clientId: string;
  providerId: string;
  title: string;
  description: string | null;
  amount: number;
  currency: string;
  status: 'PENDING_PAYMENT' | 'PAID' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED' | 'REFUNDED';
  deadline: string | null;
  completedAt: string | null;
  createdAt: string;
  // Paiement
  paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED' | null;
  transactionId: string | null;
  paidAt: string | null;
  // Séquestre
  escrowStatus: 'HELD' | 'RELEASED' | 'REFUNDED' | 'DISPUTED' | null;
  Provider?: { id: string; firstName: string; lastName: string; domain: string; avatar?: string; hourlyRate: number };
  Client?: { id: string; firstName: string; lastName: string; email: string };
  Escrow?: { id: string; status: string; amount: number; currency: string };
}

interface OrderState {
  orders: Order[];
  currentOrder: Order | null;
  loading: boolean;
  error: string | null;
}

const initialState: OrderState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
};

// ─── Thunks ───────────────────────────────────────────────────────────────────
export const fetchOrders = createAsyncThunk('orders/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/orders');
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Erreur lors du chargement des commandes');
  }
});

export const fetchOrderById = createAsyncThunk('orders/fetchById', async (id: string, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/orders/${id}`);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Commande introuvable');
  }
});

export const createOrder = createAsyncThunk('orders/create', async (payload: {
  providerId: string;
  title: string;
  description?: string;
  amount: number;
  currency?: string;
  deadline?: string;
}, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/orders', payload);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Erreur lors de la création de la commande');
  }
});

export const initializePayment = createAsyncThunk('orders/initPayment', async (orderId: string, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/payments/initialize', { orderId });
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Erreur lors de l\'initialisation du paiement');
  }
});

export const confirmOrder = createAsyncThunk('orders/confirm', async (orderId: string, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/orders/${orderId}/confirm-client`);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Erreur lors de la confirmation');
  }
});

export const cancelOrder = createAsyncThunk('orders/cancel', async (orderId: string, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/orders/${orderId}/cancel`);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Erreur lors de l\'annulation');
  }
});

export const startOrderWork = createAsyncThunk('orders/start', async (orderId: string, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/orders/${orderId}/start`);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Erreur');
  }
});

export const completeOrderWork = createAsyncThunk('orders/complete', async (orderId: string, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/orders/${orderId}/complete-provider`);
    return data;
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.message || 'Erreur');
  }
});

// ─── Slice ────────────────────────────────────────────────────────────────────
const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearCurrentOrder: (state) => { state.currentOrder = null; },
    clearOrderError:   (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchOrders.pending,  (state) => { state.loading = true; state.error = null; })
      .addCase(fetchOrders.fulfilled, (state, action) => { state.loading = false; state.orders = action.payload; })
      .addCase(fetchOrders.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(fetchOrderById.pending,  (state) => { state.loading = true; state.error = null; })
      .addCase(fetchOrderById.fulfilled, (state, action) => { state.loading = false; state.currentOrder = action.payload; })
      .addCase(fetchOrderById.rejected, (state, action) => { state.loading = false; state.error = action.payload as string; })

      .addCase(createOrder.fulfilled, (state, action) => { state.orders.unshift(action.payload); })

      .addCase(confirmOrder.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(o => o.id === action.payload.id);
        if (idx !== -1) state.orders[idx] = action.payload;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(o => o.id === action.payload.id);
        if (idx !== -1) state.orders[idx] = action.payload;
      })
      .addCase(startOrderWork.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(o => o.id === action.payload.id);
        if (idx !== -1) state.orders[idx] = action.payload;
      })
      .addCase(completeOrderWork.fulfilled, (state, action) => {
        const idx = state.orders.findIndex(o => o.id === action.payload.id);
        if (idx !== -1) state.orders[idx] = action.payload;
      });
  },
});

export const { clearCurrentOrder, clearOrderError } = orderSlice.actions;
export default orderSlice.reducer;
