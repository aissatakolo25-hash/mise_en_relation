import { Router } from 'express';
import { ChatController } from '../controllers/chat.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const chat = new ChatController();

router.use(authMiddleware);

router.post('/conversations',              chat.getOrCreateConversation);
router.get('/conversations',               chat.getConversations);
router.get('/conversations/:id/messages',  chat.getMessages);
router.post('/conversations/:id/messages', chat.sendMessage);

export default router;
