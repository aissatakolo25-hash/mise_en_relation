import { Router, Request, Response } from 'express';
import { getSettings } from '../models/configuration.model';
import { toPublicPolicy } from '../utils/password.validator';

const router = Router();

// GET /api/settings/password-policy — public, utilisé par le frontend à l'inscription
router.get('/password-policy', async (_req: Request, res: Response) => {
    try {
        const settings = await getSettings();
        res.json(toPublicPolicy(settings));
    } catch (err: any) {
        res.status(500).json({ message: err.message });
    }
});

export default router;
