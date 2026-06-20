import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import api from '../../api/axios';

export interface NotificationItem {
    id: string;
    type: string;
    title: string;
    message: string;
    data: Record<string, any> | null;
    isRead: boolean;
    created_at: string;
}

interface NotifState {
    items: NotificationItem[];
    unreadCount: number;
    loaded: boolean;
}

const initialState: NotifState = {
    items: [],
    unreadCount: 0,
    loaded: false,
};

export const fetchNotifications = createAsyncThunk('notifications/fetch', async () => {
    const { data } = await api.get<NotificationItem[]>('/notifications');
    return data;
});

export const markAllRead = createAsyncThunk('notifications/markAllRead', async () => {
    await api.patch('/notifications/read-all');
});

export const markOneRead = createAsyncThunk('notifications/markOneRead', async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    return id;
});

const notificationSlice = createSlice({
    name: 'notifications',
    initialState,
    reducers: {
        addNotification(state, action: PayloadAction<NotificationItem>) {
            // Évite les doublons
            if (state.items.some(n => n.id === action.payload.id)) return;
            state.items.unshift(action.payload);
            state.unreadCount += 1;
        },
        clearNotifications(state) {
            state.items = [];
            state.unreadCount = 0;
            state.loaded = false;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchNotifications.fulfilled, (state, action) => {
                state.items = action.payload;
                state.unreadCount = action.payload.filter(n => !n.isRead).length;
                state.loaded = true;
            })
            .addCase(markAllRead.fulfilled, (state) => {
                state.items.forEach(n => { n.isRead = true; });
                state.unreadCount = 0;
            })
            .addCase(markOneRead.fulfilled, (state, action) => {
                const notif = state.items.find(n => n.id === action.payload);
                if (notif && !notif.isRead) {
                    notif.isRead = true;
                    state.unreadCount = Math.max(0, state.unreadCount - 1);
                }
            });
    },
});

export const { addNotification, clearNotifications } = notificationSlice.actions;
export default notificationSlice.reducer;
