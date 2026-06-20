import { Request, Response, NextFunction } from 'express';

// ─── Middleware Contrôle des Rôles ────────────────────────────────────────────
export const roleMiddleware = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const user = (req as any).user;

        if (!user) {
            return res.status(401).json({ message: 'Non authentifié' });
        }

        if (!roles.includes(user.role)) {
            return res.status(403).json({
                message: `Accès refusé. Rôle(s) requis : ${roles.join(', ')}`
            });
        }

        next();
    };
};
// ─── Fin Middleware Contrôle des Rôles ────────────────────────────────────────
