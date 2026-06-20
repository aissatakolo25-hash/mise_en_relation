import { Router } from 'express';
import { RefundController } from '../controllers/refund.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const refundController = new RefundController();

router.use(authMiddleware);

router.post('/',         refundController.request);
router.get('/',          refundController.getMyRefunds);
router.get('/:id',       refundController.getById);

export default router;
