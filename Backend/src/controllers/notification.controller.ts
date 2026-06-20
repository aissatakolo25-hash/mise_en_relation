import { Request, Response } from 'express';
import { NotificationService } from '../services/notification.service';

const notifService = new NotificationService();

// ─── Contrôleur Notifications ─────────────────────────────────────────────────
export class NotificationController {

    getAll = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const notifs = await notifService.getForUser(user.id);
            res.json(notifs);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    unreadCount = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const count = await notifService.unreadCount(user.id);
            res.json({ count });
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    markRead = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const notif = await notifService.markRead(req.params.id as string, user.id);
            res.json(notif);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    markAllRead = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            await notifService.markAllRead(user.id);
            res.json({ message: 'Toutes les notifications marquées comme lues' });
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };
}
