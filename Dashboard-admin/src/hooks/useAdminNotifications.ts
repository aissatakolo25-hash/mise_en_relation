import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../api/axios';

export interface AdminNotification {
    id: string;
    type: string;
    title: string;
    message: string;
    data: Record<string, any> | null;
    isRead: boolean;
    created_at: string;
}

const POLL_INTERVAL = 15000; // 15 secondes

export const useAdminNotifications = () => {
    const [notifications, setNotifications] = useState<AdminNotification[]>([]);
    const [unreadCount, setUnreadCount]     = useState(0);
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    const fetchNotifs = useCallback(async () => {
        try {
            const { data } = await api.get<AdminNotification[]>('/notifications');
            setNotifications(data);
            setUnreadCount(data.filter(n => !n.isRead).length);
        } catch {
            // Silencieux — l'admin n'est peut-être pas encore connecté
        }
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('adminToken');
        if (!token) return;

        fetchNotifs();
        intervalRef.current = setInterval(fetchNotifs, POLL_INTERVAL);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [fetchNotifs]);

    const markAllRead = useCallback(async () => {
        try {
            await api.patch('/notifications/read-all');
            setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
            setUnreadCount(0);
        } catch {}
    }, []);

    const markOneRead = useCallback(async (id: string) => {
        try {
            await api.patch(`/notifications/${id}/read`);
            setNotifications(prev =>
                prev.map(n => n.id === id ? { ...n, isRead: true } : n)
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch {}
    }, []);

    return { notifications, unreadCount, markAllRead, markOneRead };
};
