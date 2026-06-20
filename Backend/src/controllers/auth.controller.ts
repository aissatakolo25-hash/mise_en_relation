import { Request, Response } from 'express';
import { AuthService } from '../services/auth.service';

// ─── Contrôleur Authentification ─────────────────────────────────────────────
export class AuthController {
    private authService: AuthService;

    constructor() {
        this.authService = new AuthService();
    }

    registerClient = async (req: Request, res: Response) => {
        try {
            const result = await this.authService.registerClient(req.body, req);
            res.status(201).json(result);
        } catch (error: any) {
            const isUniqueViolation = error.name === 'SequelizeUniqueConstraintError';
            const message = isUniqueViolation
                ? 'Cette adresse email est déjà utilisée'
                : error.message;
            res.status(400).json({ message });
        }
    }

    registerProvider = async (req: Request, res: Response) => {
        try {
            const result = await this.authService.registerProvider(req.body, req);
            res.status(201).json(result);
        } catch (error: any) {
            const isUniqueViolation = error.name === 'SequelizeUniqueConstraintError';
            const message = isUniqueViolation
                ? 'Cette adresse email est déjà utilisée'
                : error.message;
            res.status(400).json({ message });
        }
    }

    login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;
            const result = await this.authService.login(email, password, req);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(401).json({ message: error.message });
        }
    }

    refresh = async (req: Request, res: Response) => {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                return res.status(400).json({ message: 'Refresh token manquant' });
            }
            const tokens = await this.authService.refresh(refreshToken, req);
            res.status(200).json(tokens);
        } catch (error: any) {
            res.status(401).json({ message: error.message });
        }
    }

    logout = async (req: Request, res: Response) => {
        try {
            const { refreshToken } = req.body;
            if (refreshToken) {
                await this.authService.logout(refreshToken);
            }
            res.status(200).json({ message: 'Déconnecté avec succès' });
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    logoutAll = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            await this.authService.logoutAll(userId);
            res.status(200).json({ message: 'Toutes les sessions ont été révoquées' });
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    getSessions = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const sessions = await this.authService.getSessions(userId);
            res.status(200).json(sessions);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    getMe = async (req: Request, res: Response) => {
        try {
            const user = await this.authService.getMe((req as any).user.id);
            res.status(200).json(user);
        } catch (error: any) {
            res.status(404).json({ message: error.message });
        }
    }

    becomeProvider = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const result = await this.authService.becomeProvider(userId, req.body, req.files);
            res.status(201).json(result);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }
}
// ─── Fin Contrôleur Authentification ─────────────────────────────────────────
