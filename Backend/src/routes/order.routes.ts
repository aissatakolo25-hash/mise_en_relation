import { Router } from 'express';
import { OrderController } from '../controllers/order.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const orderController = new OrderController();

router.use(authMiddleware);

router.post('/',                       orderController.create);
router.get('/',                        orderController.getMyOrders);
router.get('/:id',                     orderController.getById);
router.patch('/:id/start',             orderController.startWork);
router.patch('/:id/complete-provider', orderController.completeByProvider);
router.patch('/:id/confirm-client',    orderController.confirmByClient);
router.patch('/:id/cancel',            orderController.cancel);

export default router;
