import { Router } from 'express';
import { HealthController } from '../controllers/health.controller';

const router = Router();
const healthController = new HealthController();

// ─── Routes Surveillance Système ─────────────────────────────────────────────
router.get('/', healthController.getAPIStatus);
router.get('/db', healthController.getDBStatus);
// ─── Fin Routes Surveillance Système ─────────────────────────────────────────

export default router;
