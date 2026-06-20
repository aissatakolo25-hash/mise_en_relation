import dotenv from 'dotenv';

dotenv.config();

if (process.env.NODE_ENV === 'production') {
    const required = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'DB_USER', 'DB_PASS', 'DB_NAME'];
    const missing = required.filter(k => !process.env[k]);
    if (missing.length) {
        console.error(`[SECURITY] Variables d'environnement manquantes en production : ${missing.join(', ')}`);
        process.exit(1);
    }
}

// ─── Configuration de l'Application ──────────────────────────────────────────
export const config = {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
    jwtSecret: process.env.JWT_SECRET || 'fallback_secret_for_dev_only',
    jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret_for_dev_only',
    db: {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 3306,
        user: process.env.DB_USER || 'root',
        pass: process.env.DB_PASS || '',
        name: process.env.DB_NAME || 'fiverr_db'
    },
    cinetpay: {
        apiKey: process.env.CINETPAY_API_KEY || '',
        siteId: process.env.CINETPAY_SITE_ID || '',
        apiUrl: 'https://api-checkout.cinetpay.com/v2'
    },
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
    apiUrl: process.env.API_URL || 'http://localhost:3000'
};
// ─── Fin Configuration de l'Application ──────────────────────────────────────
