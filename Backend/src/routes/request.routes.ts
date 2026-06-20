import { Router } from 'express';
import { RequestController } from '../controllers/request.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';

const router = Router();
const requestController = new RequestController();

// ─── Routes Protégées Demandes de Prestation ─────────────────────────────────
router.post('/', authMiddleware, roleMiddleware(['CLIENT']), requestController.createRequest);
router.get('/my-requests', authMiddleware, roleMiddleware(['PROVIDER']), requestController.getProviderRequests);
router.patch('/:id/status', authMiddleware, roleMiddleware(['PROVIDER']), requestController.updateRequestStatus);
router.get('/my-sent-requests', authMiddleware, roleMiddleware(['CLIENT']), requestController.getClientRequests);
// ─── Fin Routes Protégées Demandes de Prestation ──────────────────────────────

export default router;
