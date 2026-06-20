import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { AuthController } from '../controllers/auth.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { upload } from '../middlewares/upload.middleware';

const router = Router();
const authController = new AuthController();

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Trop de tentatives, réessayez dans 15 minutes.' },
});

// ─── Routes Authentification ──────────────────────────────────────────────────
router.post('/register/client',   authLimiter, authController.registerClient);
router.post('/register/provider', authLimiter, authController.registerProvider);
router.post('/login',             authLimiter, authController.login);
router.post('/refresh',           authController.refresh);
router.post('/logout',            authController.logout);

// Routes protégées (access token requis)
router.get('/me',                 authMiddleware, authController.getMe);
router.get('/sessions',           authMiddleware, authController.getSessions);
router.delete('/sessions',        authMiddleware, authController.logoutAll);
router.post(
    '/become-provider',
    authMiddleware,
    upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'certificationPhoto', maxCount: 1 }]),
    authController.becomeProvider
);
// ─── Fin Routes Authentification ──────────────────────────────────────────────

export default router;
