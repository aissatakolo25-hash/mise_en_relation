import { Request as ServiceRequest } from '../models/request.model';
import { Provider } from '../models/provider.model';
import { User } from '../models/user.model';

export class RequestService {
    async sendRequest(clientId: string, data: any) {
        const { providerId, titre, description, budget, delai, preferredProvider, metadata } = data;
        return await ServiceRequest.create({
            clientId,
            providerId,
            titre,
            description,
            budget:            budget            ?? null,
            delai:             delai             ?? null,
            preferredProvider: preferredProvider ?? false,
            metadata:          metadata          ?? null,
            status: 'PENDING'
        });
    }

    async getProviderRequests(userId: string) {
        const provider = await Provider.findOne({ where: { userId } });
        if (!provider) throw new Error('Prestataire non trouve');

        return await ServiceRequest.findAll({
            where: { providerId: provider.id },
            include: [{ model: User, as: 'client', attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] }],
            order: [['cree_le', 'DESC']]
        });
    }

    async getClientRequests(clientId: string) {
        return await ServiceRequest.findAll({
            where: { clientId },
            include: [{ model: Provider, attributes: ['id', 'firstName', 'lastName', 'domain', 'avatar', 'city', 'averageRating', 'isVerified'] }],
            order: [['cree_le', 'DESC']]
        });
    }

    async updateStatus(userId: string, requestId: string, status: string) {
        const provider = await Provider.findOne({ where: { userId } });
        if (!provider) throw new Error('Acces refuse');

        const request = await ServiceRequest.findOne({
            where: { id: requestId, providerId: provider.id }
        });

        if (!request) throw new Error('Demande non trouvee');

        return await request.update({ status });
    }
}
