import crypto from 'crypto';
import { Request } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Op } from 'sequelize';
import sequelize from '../database/connection';
import { User } from '../models/user.model';
import { Provider } from '../models/provider.model';
import { Subscription } from '../models/subscription.model';
import { Session } from '../models/session.model';
import { config } from '../config/app.config';
import { getSettings } from '../models/configuration.model';
import { validatePassword } from '../utils/password.validator';
import { NotificationService } from './notification.service';

const notifService = new NotificationService();

const ACCESS_TOKEN_TTL  = '15m';
const REFRESH_TOKEN_TTL = 7 * 24 * 60 * 60 * 1000; // 7 jours en ms

// ─── Service Authentification ─────────────────────────────────────────────────
function formatUser(user: any, provider?: any) {
    return {
        id: user.id,
        email: user.email,
        role: (user.role as string).toLowerCase() as 'client' | 'provider' | 'admin',
        firstName: provider?.firstName || user.firstName || '',
        lastName: provider?.lastName || user.lastName || '',
        avatar: provider?.avatar || null,
        profession: provider?.domain || null,
    };
}

function hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
}

async function createSession(userId: string, req?: Partial<Request>): Promise<string> {
    const rawToken = crypto.randomBytes(40).toString('hex');
    const expiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL);

    await Session.create({
        userId,
        refreshTokenHash: hashToken(rawToken),
        expiresAt,
        userAgent: req?.headers?.['user-agent'] ?? null,
        ipAddress: (req?.headers?.['x-forwarded-for'] as string)?.split(',')[0] ?? (req as any)?.ip ?? null,
    });

    return rawToken;
}

export class AuthService {
    private issueTokens(userId: string, role: string) {
        const accessToken = jwt.sign(
            { id: userId, role },
            config.jwtSecret,
            { expiresIn: ACCESS_TOKEN_TTL }
        );
        return accessToken;
    }

    async registerClient(data: any, req?: Partial<Request>) {
        const policy = await getSettings();
        const policyError = validatePassword(data.password, policy);
        if (policyError) throw new Error(policyError);

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const user = await User.create({
            email: data.email,
            password: hashedPassword,
            role: 'CLIENT',
            firstName: data.firstName || '',
            lastName: data.lastName || ''
        });

        const token        = this.issueTokens(user.id, user.role);
        const refreshToken = await createSession(user.id, req);

        return { user: formatUser(user), token, refreshToken };
    }

    async registerProvider(data: any, req?: Partial<Request>) {
        const policy = await getSettings();
        const policyError = validatePassword(data.password, policy);
        if (policyError) throw new Error(policyError);

        const hashedPassword = await bcrypt.hash(data.password, 10);

        const { user, provider } = await sequelize.transaction(async (t) => {
            const user = await User.create({
                email: data.email,
                password: hashedPassword,
                role: 'PROVIDER',
                firstName: data.firstName || '',
                lastName: data.lastName || ''
            }, { transaction: t });

            const provider = await Provider.create({
                userId: user.id,
                firstName: data.firstName || '',
                lastName: data.lastName || '',
                neighborhood: data.neighborhood || '',
                domain: data.domain || data.profession || '',
                description: data.description || '',
                certificationPhoto: data.certificationPhoto || null,
                hourlyRate: data.hourlyRate || 0
            }, { transaction: t });

            await Subscription.create({
                providerId: provider.id,
                plan: 'STANDARD_MONTHLY',
                status: 'PENDING_PAYMENT'
            }, { transaction: t });

            return { user, provider };
        });

        const token        = this.issueTokens(user.id, user.role);
        const refreshToken = await createSession(user.id, req);

        // Notifier tous les admins de la nouvelle inscription prestataire
        const admins = await User.findAll({ where: { role: 'ADMIN' } });
        await Promise.all(admins.map(admin => notifService.create({
            userId:  admin.id,
            type:    'PROVIDER_REGISTERED',
            title:   'Nouveau prestataire inscrit',
            message: `${data.firstName || ''} ${data.lastName || ''} vient de créer un compte prestataire.`,
            data:    { userId: user.id, providerId: provider.id, email: data.email }
        })));

        return { user: formatUser(user, provider), token, refreshToken };
    }

    async becomeProvider(userId: string, data: any, files?: any) {
        const user = await User.findByPk(userId);
        if (!user) throw new Error('Utilisateur non trouvé');
        if (user.role !== 'CLIENT') throw new Error('Vous avez déjà un compte prestataire');

        const existing = await Provider.findOne({ where: { userId } });
        if (existing) throw new Error('Une candidature prestataire est déjà en cours');

        const avatarPath = (files as any)?.avatar?.[0]
            ? `/uploads/${(files as any).avatar[0].filename}` : null;
        const certPath = (files as any)?.certificationPhoto?.[0]
            ? `/uploads/${(files as any).certificationPhoto[0].filename}` : null;

        const provider = await sequelize.transaction(async (t) => {
            await user.update({ role: 'PROVIDER' }, { transaction: t });

            const p = await Provider.create({
                userId:             user.id,
                firstName:          data.firstName  || user.firstName || '',
                lastName:           data.lastName   || user.lastName  || '',
                neighborhood:       data.neighborhood || '',
                domain:             data.domain       || '',
                description:        data.description  || '',
                hourlyRate:         Number(data.hourlyRate) || 0,
                avatar:             avatarPath,
                certificationPhoto: certPath,
            }, { transaction: t });

            await Subscription.create({
                providerId: p.id,
                plan:   'STANDARD_MONTHLY',
                status: 'PENDING_PAYMENT'
            }, { transaction: t });

            return p;
        });

        const admins = await User.findAll({ where: { role: 'ADMIN' } });
        await Promise.all(admins.map(admin => notifService.create({
            userId:  admin.id,
            type:    'PROVIDER_REGISTERED',
            title:   'Nouveau prestataire inscrit',
            message: `${data.firstName || user.firstName || ''} ${data.lastName || user.lastName || ''} souhaite devenir prestataire.`,
            data:    { userId: user.id, providerId: provider.id, email: user.email }
        })));

        const newToken = this.issueTokens(user.id, 'PROVIDER');
        return { user: formatUser(user, provider), token: newToken };
    }

    async login(email: string, pass: string, req?: Partial<Request>) {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            await bcrypt.compare('dummy', '$2b$12$dummyhashtopreventtimingattack00000000000000000000000000');
            throw new Error('Email ou mot de passe incorrect');
        }

        const isValid = await bcrypt.compare(pass, user.password);
        if (!isValid) throw new Error('Email ou mot de passe incorrect');

        let provider = null;
        if (user.role === 'PROVIDER') {
            provider = await Provider.findOne({ where: { userId: user.id } });
        }

        const token        = this.issueTokens(user.id, user.role);
        const refreshToken = await createSession(user.id, req);

        return { user: formatUser(user, provider), token, refreshToken };
    }

    async refresh(rawRefreshToken: string, req?: Partial<Request>) {
        const tokenHash = hashToken(rawRefreshToken);

        const session = await Session.findOne({
            where: {
                refreshTokenHash: tokenHash,
                expiresAt: { [Op.gt]: new Date() },
            },
            include: [{ model: User }],
        });

        if (!session) throw new Error('Session invalide ou expirée');

        const user = (session as any).User as User;
        if (!user || user.isSuspended) throw new Error('Compte suspendu ou introuvable');

        // Rotation : supprime l'ancienne session, crée une nouvelle
        await session.destroy();
        const newRefreshToken = await createSession(user.id, req);
        const newAccessToken  = this.issueTokens(user.id, user.role);

        return { token: newAccessToken, refreshToken: newRefreshToken };
    }

    async logout(rawRefreshToken: string) {
        const tokenHash = hashToken(rawRefreshToken);
        await Session.destroy({ where: { refreshTokenHash: tokenHash } });
    }

    async logoutAll(userId: string) {
        await Session.destroy({ where: { userId } });
    }

    async getSessions(userId: string) {
        const sessions = await Session.findAll({
            where: {
                userId,
                expiresAt: { [Op.gt]: new Date() },
            },
            attributes: ['id', 'userAgent', 'ipAddress', 'expiresAt', 'createdAt'],
            order: [['createdAt', 'DESC']],
        });
        return sessions;
    }

    async getMe(userId: string) {
        const user = await User.findByPk(userId);
        if (!user) throw new Error('Utilisateur non trouvé');

        let provider = null;
        if (user.role === 'PROVIDER') {
            provider = await Provider.findOne({ where: { userId } });
        }

        return formatUser(user, provider);
    }

    async cleanExpiredSessions() {
        await Session.destroy({ where: { expiresAt: { [Op.lte]: new Date() } } });
    }
}
// ─── Fin Service Authentification ─────────────────────────────────────────────
