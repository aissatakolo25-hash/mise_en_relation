import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import app from './app';
import { config } from './config/app.config';
import { connectDB } from './database/connection';
import { Conversation } from './models/conversation.model';
import { Message } from './models/message.model';
import { setIO } from './socket';

import './models/user.model';
import './models/provider.model';
import './models/request.model';
import './models/review.model';
import './models/subscription.model';
import './models/order.model';
import './models/dispute.model';
import './models/notification.model';
import './models/session.model';
import './models/configuration.model';
import './models/conversation.model';
import './models/message.model';

// ─── Démarrage du Serveur ─────────────────────────────────────────────────────
const startServer = async () => {
    try {
        await connectDB();

        const httpServer = http.createServer(app);

        const io = new SocketIOServer(httpServer, {
            cors: {
                origin: [config.frontendUrl, 'http://localhost:5173', 'http://localhost:5174'],
                methods: ['GET', 'POST'],
                credentials: true,
            },
        });

        // Rendre l'instance io disponible aux services
        setIO(io);

        // ── Middleware Socket.IO : authentification par JWT ──────────────────
        io.use((socket, next) => {
            const token = socket.handshake.auth?.token as string | undefined;
            if (!token) return next(new Error('Non authentifié'));
            try {
                const decoded = jwt.verify(token, config.jwtSecret) as { id: string; role: string };
                (socket as any).userId = decoded.id;
                (socket as any).role   = decoded.role;
                next();
            } catch {
                next(new Error('Token invalide'));
            }
        });

        // ── Connexion d'un client ────────────────────────────────────────────
        io.on('connection', (socket) => {
            const userId = (socket as any).userId as string;
            const role   = (socket as any).role   as string;

            // Le client rejoint sa propre salle utilisateur (pour les notifs perso)
            socket.join(`user:${userId}`);
            // Rejoint la salle de son rôle (ex: role:ADMIN pour les admins)
            socket.join(`role:${role.toUpperCase()}`);

            // ── Rejoindre une conversation ───────────────────────────────────
            socket.on('join_conversation', async (conversationId: string) => {
                const conv = await Conversation.findByPk(conversationId);
                if (!conv || (conv.clientId !== userId && conv.providerId !== userId)) return;
                socket.join(`conv:${conversationId}`);
            });

            // ── Envoi d'un message ───────────────────────────────────────────
            socket.on('send_message', async (data: { conversationId: string; content: string }) => {
                const { conversationId, content } = data;
                if (!content?.trim() || typeof content !== 'string') return;
                if (content.length > 2000) return;

                const conv = await Conversation.findByPk(conversationId);
                if (!conv || (conv.clientId !== userId && conv.providerId !== userId)) return;

                const message = await Message.create({
                    conversationId,
                    senderId: userId,
                    content: content.trim(),
                    isRead: false,
                } as any);

                // Met à jour lastMessageAt sur la conversation
                conv.lastMessageAt = new Date();
                await conv.save();

                // Diffuse à tous les membres de la conversation (y compris l'expéditeur)
                io.to(`conv:${conversationId}`).emit('new_message', message);

                // Notifie l'autre participant s'il n'est pas dans la salle
                const otherId = conv.clientId === userId ? conv.providerId : conv.clientId;
                io.to(`user:${otherId}`).emit('conversation_updated', {
                    conversationId,
                    lastMessage: message,
                });
            });

            // ── Indicateur de saisie ─────────────────────────────────────────
            socket.on('typing', (conversationId: string) => {
                socket.to(`conv:${conversationId}`).emit('user_typing', { conversationId, userId });
            });

            socket.on('stop_typing', (conversationId: string) => {
                socket.to(`conv:${conversationId}`).emit('user_stop_typing', { conversationId });
            });
        });

        httpServer.listen(config.port, () => {
            console.log(`
🚀 Serveur démarré avec succès !
📡 Port : ${config.port}
🌍 Environnement : ${config.env}
🔗 URL : http://localhost:${config.port}/api
💬 Socket.IO actif
            `);
        });
    } catch (error) {
        console.error('❌ Échec du démarrage du serveur :', error);
        process.exit(1);
    }
};

startServer();
// ─── Fin Démarrage du Serveur ─────────────────────────────────────────────────
