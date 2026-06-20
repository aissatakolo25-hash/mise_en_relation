import { Router } from 'express';
import { ReviewController } from '../controllers/review.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();
const reviewController = new ReviewController();

// ─── Routes Publiques Avis ────────────────────────────────────────────────────
router.get('/provider/:providerId', reviewController.getProviderReviews);
// ─── Fin Routes Publiques Avis ────────────────────────────────────────────────

// ─── Routes Protégées Avis ────────────────────────────────────────────────────
router.post('/', authMiddleware, roleMiddleware(['CLIENT']), reviewController.createReview);
// ─── Fin Routes Protégées Avis ────────────────────────────────────────────────

export default router;
