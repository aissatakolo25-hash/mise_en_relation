import { Notification, NotificationType } from '../models/notification.model';
import { getIO } from '../socket';

// ─── Service Notifications ────────────────────────────────────────────────────
export class NotificationService {

    async create(params: {
        userId: string;
        type: NotificationType;
        title: string;
        message: string;
        data?: object;
    }) {
        const notif = await Notification.create({
            userId:  params.userId,
            type:    params.type,
            title:   params.title,
            message: params.message,
            data:    params.data || null
        });

        // Émettre en temps réel via Socket.IO si disponible
        const io = getIO();
        if (io) {
            io.to(`user:${params.userId}`).emit('notification', notif.toJSON());
        }

        return notif;
    }

    async getForUser(userId: string) {
        return await Notification.findAll({
            where: { userId },
            order: [['cree_le', 'DESC']],
            limit: 50
        });
    }

    async markRead(id: string, userId: string) {
        const notif = await Notification.findOne({ where: { id, userId } });
        if (!notif) throw new Error('Notification introuvable');
        await notif.update({ isRead: true });
        return notif;
    }

    async markAllRead(userId: string) {
        await Notification.update({ isRead: true }, { where: { userId, isRead: false } });
    }

    async unreadCount(userId: string) {
        return await Notification.count({ where: { userId, isRead: false } });
    }
}
