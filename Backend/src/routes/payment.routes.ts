import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
const paymentController = new PaymentController();

// Routes publiques (pas d'authentification)
router.post('/webhook',                          paymentController.webhook);
router.post('/simulate/:transactionId',          paymentController.simulate);

// Routes protégées
router.use(authMiddleware);
router.post('/initialize',                   paymentController.initialize);
router.get('/',                              paymentController.getMyPayments);
router.get('/check/:transactionId',          paymentController.checkStatus);

export default router;
