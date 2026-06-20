import { Router } from 'express';
import { NotificationController } from '../controllers/notification.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const notifController = new NotificationController();

router.use(authMiddleware);

router.get('/',              notifController.getAll);
router.get('/unread-count',  notifController.unreadCount);
router.patch('/read-all',    notifController.markAllRead);
router.patch('/:id/read',    notifController.markRead);

export default router;
