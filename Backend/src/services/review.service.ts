import { Review } from '../models/review.model';
import { Provider } from '../models/provider.model';
import { Request } from '../models/request.model';

// ─── Service Avis Clients ─────────────────────────────────────────────────────
export class ReviewService {
    async addReview(clientId: string, data: any) {
        const { providerId, rating, comment, requestId } = data;

        const request = await Request.findByPk(requestId);
        if (!request || request.status !== 'ACCEPTED') {
            throw new Error('Vous ne pouvez noter qu\'une prestation acceptée');
        }

        const review = await Review.create({
            clientId,
            providerId,
            rating,
            comment
        });

        const reviews = await Review.findAll({ where: { providerId } });
        const avg = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;

        await Provider.update(
            { averageRating: avg, satisfiedClientsCount: reviews.length },
            { where: { id: providerId } }
        );

        return review;
    }

    async getByProvider(providerId: string) {
        return await Review.findAll({
            where: { providerId },
            order: [['cree_le', 'DESC']]
        });
    }
}
// ─── Fin Service Avis Clients ─────────────────────────────────────────────────
