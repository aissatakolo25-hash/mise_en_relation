import { Request, Response, NextFunction } from 'express';

// ─── Middleware Vérification Rôle Admin ───────────────────────────────────────
export const adminMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user;

    if (!user) {
        return res.status(401).json({ message: 'Non authentifié' });
    }

    if (user.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Accès refusé. Rôle administrateur requis.' });
    }

    next();
};
// ─── Fin Middleware Vérification Rôle Admin ───────────────────────────────────
