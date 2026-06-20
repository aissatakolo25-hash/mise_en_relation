import { Provider } from '../models/provider.model';
import { Review } from '../models/review.model';
import { Request } from '../models/request.model';
import { Op } from 'sequelize';

// ─── Service Prestataires ─────────────────────────────────────────────────────
export class ProviderService {
    async searchProviders(category?: string, city?: string, search?: string) {
        const conditions: any[] = [];

        if (category && category !== 'Tous') {
            conditions.push({ domain: { [Op.like]: `%${category}%` } });
        }

        if (city) {
            conditions.push({
                [Op.or]: [
                    { neighborhood: { [Op.like]: `%${city}%` } },
                    { city: { [Op.like]: `%${city}%` } }
                ]
            });
        }

        if (search) {
            conditions.push({
                [Op.or]: [
                    { firstName: { [Op.like]: `%${search}%` } },
                    { lastName: { [Op.like]: `%${search}%` } },
                    { domain: { [Op.like]: `%${search}%` } },
                    { description: { [Op.like]: `%${search}%` } }
                ]
            });
        }

        const where = conditions.length > 0 ? { [Op.and]: conditions } : {};

        const providers = await Provider.findAll({
            where,
            include: [{ model: Review, limit: 5 }]
        });

        return providers.map(p => {
            const data = p.toJSON();
            return {
                ...data,
                bio: data.description,
                category: data.domain,
                profession: data.domain,
                city: data.city || data.neighborhood,
                rating: data.averageRating,
                reviewsCount: data.satisfiedClientsCount
            };
        });
    }

    async getProviderDetails(id: string) {
        const provider = await Provider.findByPk(id, {
            include: [{ model: Review }]
        });
        if (!provider) return null;

        const data = provider.toJSON();
        return {
            ...data,
            bio: data.description,
            category: data.domain,
            profession: data.domain,
            city: data.city || data.neighborhood,
            rating: data.averageRating,
            reviewsCount: data.satisfiedClientsCount
        };
    }

    async updateProviderProfile(userId: string, data: any) {
        const provider = await Provider.findOne({ where: { userId } });
        if (!provider) throw new Error('Profil prestataire non trouvé');

        return await provider.update(data);
    }
}
// ─── Fin Service Prestataires ─────────────────────────────────────────────────
