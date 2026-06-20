import { Router } from 'express';
import authRoutes         from './auth.routes';
import healthRoutes       from './health.routes';
import providerRoutes     from './provider.routes';
import requestRoutes      from './request.routes';
import reviewRoutes       from './review.routes';
import adminRoutes        from './admin.routes';
import orderRoutes        from './order.routes';
import paymentRoutes      from './payment.routes';
import escrowRoutes       from './escrow.routes';
import disputeRoutes      from './dispute.routes';
import refundRoutes       from './refund.routes';
import notificationRoutes   from './notification.routes';
import subscriptionRoutes   from './subscription.routes';
import settingsRoutes       from './settings.routes';
import chatRoutes           from './chat.routes';

const router = Router();

// ─── Routes API ───────────────────────────────────────────────────────────────
router.get('/', (req, res) => {
    res.json({ message: 'Bienvenue sur l\'API ServiceHub' });
});

router.use('/auth',          authRoutes);
router.use('/health',        healthRoutes);
router.use('/providers',     providerRoutes);
router.use('/requests',      requestRoutes);
router.use('/reviews',       reviewRoutes);
router.use('/admin',         adminRoutes);
router.use('/orders',        orderRoutes);
router.use('/payments',      paymentRoutes);
router.use('/escrow',        escrowRoutes);
router.use('/disputes',      disputeRoutes);
router.use('/refunds',       refundRoutes);
router.use('/notifications',  notificationRoutes);
router.use('/subscriptions',  subscriptionRoutes);
router.use('/settings',       settingsRoutes);
router.use('/chat',           chatRoutes);
// ─── Fin Routes API ───────────────────────────────────────────────────────────

export default router;
