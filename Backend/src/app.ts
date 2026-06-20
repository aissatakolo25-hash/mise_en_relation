import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import routes from './routes';
import { config } from './config/app.config';

const app: Application = express();

const ALLOWED_ORIGINS = [
    config.frontendUrl,
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:4173',
].filter(Boolean);

// ─── Middlewares Globaux ───────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
    origin: (origin, cb) => {
        if (!origin || ALLOWED_ORIGINS.includes(origin)) return cb(null, true);
        cb(new Error(`CORS bloqué : origine non autorisée (${origin})`));
    },
    credentials: true,
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));
// ─── Fin Middlewares Globaux ───────────────────────────────────────────────────

// ─── Routes API ───────────────────────────────────────────────────────────────
app.use('/api', routes);

app.get('/health', (req: Request, res: Response) => {
    res.status(200).json({ status: 'OK', message: 'Backend is running' });
});
// ─── Fin Routes API ───────────────────────────────────────────────────────────

// ─── Gestion des Erreurs ──────────────────────────────────────────────────────
app.use((req: Request, res: Response) => {
    res.status(404).json({ message: 'Route non trouvée' });
});

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Une erreur interne est survenue',
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
});
// ─── Fin Gestion des Erreurs ──────────────────────────────────────────────────

export default app;
