import { useEffect, useRef } from 'react';
import { io as socketIO, Socket } from 'socket.io-client';
import { useDispatch, useSelector } from 'react-redux';
import {
    addNotification,
    clearNotifications,
    fetchNotifications,
} from '../store/slices/notificationSlice';
import type { AppDispatch, RootState } from '../store';

const SOCKET_URL = (import.meta.env.VITE_API_URL as string).replace('/api', '');

export const useNotifications = () => {
    const dispatch     = useDispatch<AppDispatch>();
    const { isAuthenticated, token } = useSelector((s: RootState) => s.auth);
    const socketRef    = useRef<Socket | null>(null);

    useEffect(() => {
        if (!isAuthenticated || !token) {
            // Nettoyer quand l'utilisateur se déconnecte
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
            dispatch(clearNotifications());
            return;
        }

        // Charger l'historique des notifications depuis l'API
        dispatch(fetchNotifications());

        // Connexion Socket.IO avec le token JWT
        const socket = socketIO(SOCKET_URL, {
            auth: { token },
            transports: ['websocket', 'polling'],
            reconnection: true,
            reconnectionDelay: 2000,
        });

        socketRef.current = socket;

        socket.on('notification', (notif) => {
            dispatch(addNotification(notif));
        });

        return () => {
            socket.disconnect();
            socketRef.current = null;
        };
    }, [isAuthenticated, token, dispatch]);
};
