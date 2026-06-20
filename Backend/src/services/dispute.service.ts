import { Dispute, DisputeResolution } from '../models/dispute.model';
import { Order } from '../models/order.model';
import { User } from '../models/user.model';
import { Provider } from '../models/provider.model';
import { NotificationService } from './notification.service';

const notifService = new NotificationService();

// ─── Service Litiges ──────────────────────────────────────────────────────────
export class DisputeService {

    async open(params: {
        orderId: string;
        initiatorId: string;
        reason: string;
        description: string;
    }) {
        const order = await Order.findByPk(params.orderId);
        if (!order) throw new Error('Commande introuvable');
        if (!['PAID', 'IN_PROGRESS', 'COMPLETED'].includes(order.status)) {
            throw new Error('Impossible d\'ouvrir un litige dans cet état de commande');
        }

        const orderProvider = await Provider.findByPk(order.providerId);
        const providerUserId = orderProvider?.userId || null;
        const isParty = order.clientId === params.initiatorId || providerUserId === params.initiatorId;
        if (!isParty) throw new Error('Vous n\'êtes pas partie à cette commande');

        const existingDispute = await Dispute.findOne({ where: { orderId: params.orderId, status: ['OPEN', 'UNDER_REVIEW'] } });
        if (existingDispute) throw new Error('Un litige est déjà ouvert pour cette commande');

        // Bloquer le séquestre
        if (order.escrowStatus === 'HELD') {
            await order.update({ escrowStatus: 'DISPUTED' });
        }
        await order.update({ status: 'DISPUTED' });

        const dispute = await Dispute.create({
            orderId:     params.orderId,
            initiatorId: params.initiatorId,
            reason:      params.reason,
            description: params.description,
            status:      'OPEN'
        });

        const otherPartyUserId = order.clientId === params.initiatorId ? providerUserId : order.clientId;
        if (otherPartyUserId) {
            await notifService.create({
                userId:  otherPartyUserId,
                type:    'DISPUTE_OPENED',
                title:   'Litige ouvert',
                message: `Un litige a été ouvert pour la commande. Notre équipe va examiner la situation.`,
                data:    { disputeId: dispute.id, orderId: order.id }
            });
        }

        const admins = await User.findAll({ where: { role: 'ADMIN' } });
        await Promise.all(admins.map(admin => notifService.create({
            userId:  admin.id,
            type:    'DISPUTE_OPENED',
            title:   'Nouveau litige ouvert',
            message: `Un litige vient d'être ouvert et nécessite votre attention.`,
            data:    { disputeId: dispute.id, orderId: order.id }
        })));

        return dispute;
    }

    async getById(id: string) {
        const dispute = await Dispute.findByPk(id, {
            include: [
                { model: User, as: 'Initiator', attributes: ['id', 'firstName', 'lastName', 'email'] }
            ]
        });
        if (!dispute) return null;

        const order = await Order.findByPk(dispute.orderId, {
            include: [
                { model: Provider, as: 'Provider', attributes: ['id', 'firstName', 'lastName', 'domain', 'avatar'] }
            ]
        });

        return {
            ...dispute.toJSON(),
            order: order?.toJSON() ?? null,
        };
    }

    async getForUser(userId: string) {
        const orders = await Order.findAll({ where: { clientId: userId } });
        const orderIds = orders.map(o => o.id);
        const orderMap = new Map(orders.map(o => [o.id, o.toJSON()]));

        const disputes = await Dispute.findAll({
            where: {
                $or: [
                    { initiatorId: userId },
                    { orderId: orderIds }
                ]
            } as any,
            include: [{ model: User, as: 'Initiator', attributes: ['id', 'firstName', 'lastName'] }],
            order: [['cree_le', 'DESC']]
        });

        return disputes.map(d => ({
            ...d.toJSON(),
            order: orderMap.get(d.orderId) ?? null,
        }));
    }

    async getAll() {
        return await Dispute.findAll({
            include: [{ model: User, as: 'Initiator', attributes: ['id', 'firstName', 'lastName', 'email'] }],
            order: [['cree_le', 'DESC']]
        });
    }

    async resolve(params: {
        disputeId: string;
        adminId: string;
        resolution: DisputeResolution;
        adminNotes?: string;
        refundAmount?: number;
    }) {
        const dispute = await Dispute.findByPk(params.disputeId);
        if (!dispute) throw new Error('Litige introuvable');
        if (dispute.status === 'RESOLVED' || dispute.status === 'CLOSED') {
            throw new Error('Ce litige est déjà résolu');
        }

        await dispute.update({
            status:       'RESOLVED',
            resolution:   params.resolution,
            resolvedBy:   params.adminId,
            resolvedAt:   new Date(),
            adminNotes:   params.adminNotes || null,
            refundAmount: params.refundAmount || null
        });

        const order = await Order.findByPk(dispute.orderId);

        if (params.resolution === 'REFUND_CLIENT' || params.resolution === 'PARTIAL_REFUND') {
            const refundAmt = params.refundAmount || (order ? Number(order.amount) : 0);

            if (order) {
                await order.update({
                    status:             'REFUNDED',
                    escrowStatus:       'REFUNDED',
                    releasedAt:         new Date(),
                    refundStatus:       'APPROVED',
                    refundAmount:       refundAmt,
                    refundApprovedBy:   params.adminId,
                    refundApprovedAt:   new Date(),
                    refundProcessedAt:  new Date(),
                });

                await notifService.create({
                    userId:  order.clientId,
                    type:    'DISPUTE_RESOLVED',
                    title:   'Litige résolu — remboursement initié',
                    message: `Le litige a été résolu en votre faveur. Un remboursement de ${refundAmt.toLocaleString()} a été initié.`,
                    data:    { disputeId: dispute.id, refundAmount: refundAmt }
                });
            }
        } else if (params.resolution === 'RELEASE_PROVIDER') {
            if (order) {
                await order.update({
                    status:        'COMPLETED',
                    completedAt:   new Date(),
                    escrowStatus:  'RELEASED',
                    releasedAt:    new Date(),
                });

                const disputeProvider = await Provider.findByPk(order.providerId);
                if (disputeProvider) {
                    await notifService.create({
                        userId:  disputeProvider.userId,
                        type:    'DISPUTE_RESOLVED',
                        title:   'Litige résolu — fonds libérés',
                        message: `Le litige a été résolu en votre faveur. Les fonds ont été libérés.`,
                        data:    { disputeId: dispute.id }
                    });
                }
            }
        }

        return dispute;
    }

    async underReview(disputeId: string) {
        const dispute = await Dispute.findByPk(disputeId);
        if (!dispute) throw new Error('Litige introuvable');
        await dispute.update({ status: 'UNDER_REVIEW' });
        return dispute;
    }
}
