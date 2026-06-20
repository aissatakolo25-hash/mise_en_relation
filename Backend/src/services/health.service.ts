import sequelize from '../database/connection';

// ─── Service Surveillance Base de Données ────────────────────────────────────
export class HealthService {
    async checkDatabaseConnection(): Promise<void> {
        await sequelize.authenticate();
    }
}
// ─── Fin Service Surveillance Base de Données ─────────────────────────────────
