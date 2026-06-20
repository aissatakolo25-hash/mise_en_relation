import { Router } from 'express';
import { DisputeController } from '../controllers/dispute.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const disputeController = new DisputeController();

router.use(authMiddleware);

router.post('/',           disputeController.open);
router.get('/',            disputeController.getMyDisputes);
router.get('/:id',         disputeController.getById);

export default router;
