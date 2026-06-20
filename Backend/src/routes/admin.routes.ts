import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { AdminController } from '../controllers/admin.controller';
import { DisputeController } from '../controllers/dispute.controller';
import { RefundController } from '../controllers/refund.controller';
import { EscrowController } from '../controllers/escrow.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { adminMiddleware } from '../middlewares/admin.middleware';

const router = Router();
const adminController   = new AdminController();
const disputeController = new DisputeController();
const refundController  = new RefundController();
const escrowController  = new EscrowController();

const adminLoginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Trop de tentatives, réessayez dans 15 minutes.' },
});

// ─── Routes Publiques Admin ───────────────────────────────────────────────────
router.post('/login', adminLoginLimiter, adminController.login);

// ─── Routes Protégées Admin ───────────────────────────────────────────────────
router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/me',        adminController.getMe);
router.get('/dashboard', adminController.getDashboardStats);

router.get('/users',              adminController.getAllUsers);
router.post('/users',             adminController.createUser);
router.delete('/users/:id',       adminController.deleteUser);
router.put('/users/:id/suspend',  adminController.suspendUser);

router.get('/providers',              adminController.getAllProviders);
router.post('/providers',             adminController.createProvider);
router.delete('/providers/:id',       adminController.deleteProvider);
router.put('/providers/:id/verify',   adminController.verifyProvider);
router.put('/providers/:id/suspend',        adminController.suspendProvider);
router.put('/providers/:id/toggle-premium', adminController.togglePremium);

router.get('/requests',              adminController.getAllRequests);
router.put('/requests/:id/status',   adminController.updateRequestStatus);

router.get('/reviews',            adminController.getAllReviews);
router.delete('/reviews/:id',     adminController.deleteReview);
router.put('/reviews/:id/toggle', adminController.toggleReviewVisibility);

router.get('/subscriptions',               adminController.getAllSubscriptions);
router.patch('/subscriptions/:id/status',  adminController.updateSubscriptionStatus);

// ─── Paramètres Admin ────────────────────────────────────────────────────────
router.put('/settings/password',         adminController.changePassword);
router.put('/settings/profile',          adminController.updateProfile);
router.get('/settings/password-policy',  adminController.getPasswordPolicy);
router.put('/settings/password-policy',  adminController.updatePasswordPolicy);

// ─── Seed Démo ───────────────────────────────────────────────────────────────
router.post('/seed-demo-providers', adminController.seedDemoProviders);

// ─── Paiements, Commandes, Escrow ────────────────────────────────────────────
router.get('/payments',              adminController.getAllPayments);
router.patch('/payments/:id/status', adminController.updatePaymentStatus);
router.get('/orders',                adminController.getAllOrders);
router.patch('/orders/:id/status',   adminController.updateOrderStatus);

router.get('/escrows',              adminController.getAllEscrows);
router.post('/escrows/:id/release', escrowController.release);
router.post('/escrows/:id/refund',  escrowController.refundToClient);

// ─── Litiges ─────────────────────────────────────────────────────────────────
router.get('/disputes',                   adminController.getAllDisputes);
router.get('/disputes/:id',               disputeController.getById);
router.patch('/disputes/:id/review',      disputeController.underReview);
router.patch('/disputes/:id/resolve',     disputeController.resolve);

// ─── Remboursements ───────────────────────────────────────────────────────────
router.get('/refunds',              adminController.getAllRefunds);
router.get('/refunds/:id',          refundController.getById);
router.patch('/refunds/:id/approve', refundController.approve);
router.patch('/refunds/:id/reject',  refundController.reject);

// ─── Fin Routes Protégées Admin ───────────────────────────────────────────────

export default router;
