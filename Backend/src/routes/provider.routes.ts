import { Router } from 'express';
import { ProviderController } from '../controllers/provider.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { roleMiddleware } from '../middlewares/role.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();
const providerController = new ProviderController();

// ─── Routes Publiques Prestataires ────────────────────────────────────────────
router.get('/', providerController.getAllProviders);
router.get('/me', authMiddleware, roleMiddleware(['PROVIDER']), providerController.getMyProfile);
router.get('/:id', providerController.getProviderById);
// ─── Fin Routes Publiques Prestataires ────────────────────────────────────────

// ─── Routes Protégées Prestataires ───────────────────────────────────────────
router.put(
    '/profile',
    authMiddleware,
    roleMiddleware(['PROVIDER']),
    upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'certificationPhoto', maxCount: 1 }]),
    providerController.updateProfile
);
// ─── Fin Routes Protégées Prestataires ───────────────────────────────────────

export default router;
