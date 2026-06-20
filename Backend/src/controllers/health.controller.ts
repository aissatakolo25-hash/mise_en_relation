import { Request, Response } from 'express';
import { HealthService } from '../services/health.service';

// ─── Contrôleur Surveillance Système ─────────────────────────────────────────
export class HealthController {
    private healthService: HealthService;

    constructor() {
        this.healthService = new HealthService();
    }

    getAPIStatus = (req: Request, res: Response) => {
        res.status(200).json({
            status: "OK",
            message: "API fonctionne",
            time: new Date().toISOString()
        });
    }

    getDBStatus = async (req: Request, res: Response) => {
        try {
            await this.healthService.checkDatabaseConnection();
            res.status(200).json({
                status: "OK",
                message: "Connexion MySQL OK"
            });
        } catch (error: any) {
            res.status(503).json({
                status: "Error",
                message: "Erreur de connexion base de données",
                error: error.message || "Erreur inconnue"
            });
        }
    }
}
// ─── Fin Contrôleur Surveillance Système ──────────────────────────────────────
