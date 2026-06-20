import { Router } from 'express';
import { SubscriptionController } from '../controllers/subscription.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();
const ctrl   = new SubscriptionController();

// ─── Routes Abonnements ───────────────────────────────────────────────────────
// Webhook CinetPay (pas de auth — appelé par CinetPay)
router.post('/webhook',  ctrl.webhook);

// Check statut paiement (public pour la page de retour)
router.get('/check/:txn', ctrl.checkStatus);

// Routes protégées prestataire
router.get( '/my',      authMiddleware, roleMiddleware(['PROVIDER']), ctrl.getMySubscription);
router.post('/initiate', authMiddleware, roleMiddleware(['PROVIDER']), ctrl.initiatePlan);

// Mode dev : simuler un paiement d'abonnement
router.post('/simulate', ctrl.simulate);
// ─── Fin Routes Abonnements ───────────────────────────────────────────────────

export default router;
