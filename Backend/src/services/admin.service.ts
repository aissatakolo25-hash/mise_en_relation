import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model';
import { Provider } from '../models/provider.model';
import { Request } from '../models/request.model';
import { Review } from '../models/review.model';
import { Subscription } from '../models/subscription.model';
import { config } from '../config/app.config';

// ─── Service Administration ───────────────────────────────────────────────────
export class AdminService {
    async login(email: string, pass: string) {
        const user = await User.findOne({ where: { email, role: 'ADMIN' } });
        if (!user) throw new Error('Accès réservé aux administrateurs ou identifiants incorrects');

        const isValid = await bcrypt.compare(pass, user.password);
        if (!isValid) throw new Error('Mot de passe incorrect');

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            config.jwtSecret,
            { expiresIn: '1d' }
        );

        return {
            user: { id: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName },
            token
        };
    }

    async getAdminProfile(userId: string) {
        const user = await User.findByPk(userId, {
            attributes: ['id', 'email', 'role', 'firstName', 'lastName']
        });
        if (!user) throw new Error('Administrateur non trouvé');
        return { id: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName };
    }

    async changePassword(userId: string, currentPwd: string, newPwd: string) {
        const user = await User.findByPk(userId);
        if (!user) throw new Error('Utilisateur non trouvé');

        const isValid = await bcrypt.compare(currentPwd, user.password);
        if (!isValid) throw new Error('Mot de passe actuel incorrect');

        const hashed = await bcrypt.hash(newPwd, 10);
        await user.update({ password: hashed });

        return { message: 'Mot de passe modifié avec succès' };
    }

    async updateProfile(userId: string, data: { firstName?: string; lastName?: string; email?: string }) {
        const user = await User.findByPk(userId);
        if (!user) throw new Error('Utilisateur non trouvé');

        if (data.email && data.email !== user.email) {
            const existing = await User.findOne({ where: { email: data.email } });
            if (existing) throw new Error('Cette adresse email est déjà utilisée');
        }

        await user.update({
            firstName: data.firstName ?? user.firstName,
            lastName:  data.lastName  ?? user.lastName,
            email:     data.email     ?? user.email,
        });

        return { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName };
    }

    async getStats() {
        const totalClients = await User.count({ where: { role: 'CLIENT' } });
        const totalProviders = await Provider.count();
        const totalRequests = await Request.count();
        const pendingRequests = await Request.count({ where: { status: 'PENDING' } });
        const acceptedRequests = await Request.count({ where: { status: 'ACCEPTED' } });
        const rejectedRequests = await Request.count({ where: { status: 'REJECTED' } });
        const activeServices = await Subscription.count({ where: { status: 'ACTIVE' } });

        return {
            totalClients,
            totalProviders,
            totalRequests,
            pendingRequests,
            acceptedRequests,
            rejectedRequests,
            activeServices
        };
    }

    async getUsers() {
        return await User.findAll({
            attributes: { exclude: ['password'] }
        });
    }

    async removeUser(id: string) {
        const user = await User.findByPk(id);
        if (!user) throw new Error('Utilisateur non trouvé');
        return await user.destroy();
    }

    async getProviders() {
        return await Provider.findAll({
            include: [
                { model: User, attributes: ['email', 'role'] },
                { model: Subscription }
            ]
        });
    }

    async removeProvider(id: string) {
        const provider = await Provider.findByPk(id);
        if (!provider) throw new Error('Prestataire non trouvé');
        return await provider.destroy();
    }

    async getRequests() {
        return await Request.findAll({
            include: [
                { model: User, as: 'client', attributes: ['email'] },
                { model: Provider, attributes: ['firstName', 'lastName', 'domain'] }
            ]
        });
    }

    async updateRequestStatus(id: string, status: 'PENDING' | 'ACCEPTED' | 'REJECTED') {
        const request = await Request.findByPk(id);
        if (!request) throw new Error('Demande non trouvée');

        request.status = status;
        return await request.save();
    }

    async getReviews() {
        return await Review.findAll({
            include: [
                { model: User, as: 'client', attributes: ['email'] },
                { model: Provider, attributes: ['firstName', 'lastName'] }
            ]
        });
    }

    async getSubscriptions() {
        return await Subscription.findAll({
            include: [{ model: Provider, attributes: ['firstName', 'lastName'] }]
        });
    }

    async removeReview(id: string) {
        const review = await Review.findByPk(id);
        if (!review) throw new Error('Avis non trouvé');
        return await review.destroy();
    }

    async suspendUser(id: string) {
        const user = await User.findByPk(id);
        if (!user) throw new Error('Utilisateur non trouvé');
        user.isSuspended = !user.isSuspended;
        return await user.save();
    }

    async toggleReviewVisibility(id: string) {
        const review = await Review.findByPk(id);
        if (!review) throw new Error('Avis non trouvé');
        review.visible = !review.visible;
        return await review.save();
    }

    async verifyProvider(id: string) {
        const provider = await Provider.findByPk(id);
        if (!provider) throw new Error('Prestataire non trouvé');
        provider.isVerified = true;
        return await provider.save();
    }

    async suspendProvider(id: string) {
        const provider = await Provider.findByPk(id);
        if (!provider) throw new Error('Prestataire non trouvé');
        provider.isSuspended = !provider.isSuspended;
        return await provider.save();
    }

    async togglePremium(id: string) {
        const provider = await Provider.findByPk(id);
        if (!provider) throw new Error('Prestataire non trouvé');
        provider.isPremium = !provider.isPremium;
        return await provider.save();
    }

    async createUser(data: {
        email: string;
        password: string;
        firstName?: string;
        lastName?: string;
        phone?: string;
    }) {
        console.log('[createUser service] email reçu:', data?.email);
        if (!data?.email?.trim()) throw new Error('Email requis');
        const email = data.email.trim().toLowerCase();
        const existing = await User.findOne({ where: { email } });
        if (existing) throw new Error(`Cette adresse email est déjà utilisée (rôle: ${existing.role})`);

        const hashedPassword = await bcrypt.hash(data.password, 10);
        const user = await User.create({
            email,
            password: hashedPassword,
            role: 'CLIENT',
            firstName: data.firstName || null,
            lastName: data.lastName || null,
            phone: data.phone || null
        });

        const json = user.toJSON() as any;
        delete json.password;
        return json;
    }

    async createProvider(data: {
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        phone?: string;
        domain: string;
        bio?: string;
        neighborhood?: string;
        city?: string;
        plan?: 'MONTHLY' | 'YEARLY';
    }) {
        const existing = await User.findOne({ where: { email: data.email } });
        if (existing) throw new Error('Cette adresse email est déjà utilisée');

        const hashedPassword = await bcrypt.hash(data.password, 10);
        const isPremium = !!data.plan;

        const user = await User.create({
            email: data.email,
            password: hashedPassword,
            role: 'PROVIDER',
            firstName: data.firstName,
            lastName: data.lastName,
            phone: data.phone || null
        });

        const provider = await Provider.create({
            userId: user.id,
            firstName: data.firstName,
            lastName: data.lastName,
            neighborhood: data.neighborhood || '',
            city: data.city || null,
            domain: data.domain,
            description: data.bio || '',
            isPremium
        });

        await Subscription.create({
            providerId: provider.id,
            status: 'ACTIVE',
            plan: data.plan || 'MONTHLY'
        });

        return await Provider.findByPk(provider.id, {
            include: [
                { model: User, attributes: ['email', 'role'] },
                { model: Subscription }
            ]
        });
    }
}
// ─── Fin Service Administration ───────────────────────────────────────────────
