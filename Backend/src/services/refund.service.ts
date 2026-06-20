import { Order } from '../models/order.model';
import { User } from '../models/user.model';
import { NotificationService } from './notification.service';

const notifService = new NotificationService();

// ─── Service Remboursements ───────────────────────────────────────────────────
export class RefundService {

    async getById(orderId: string) {
        return await Order.findByPk(orderId, {
            include: [{ model: User, as: 'Client', attributes: ['id', 'firstName', 'lastName', 'email'] }]
        });
    }

    async getForClient(clientId: string) {
        return await Order.findAll({
            where: { clientId },
            order: [['cree_le', 'DESC']]
        });
    }

    async getAll() {
        return await Order.findAll({
            include: [{ model: User, as: 'Client', attributes: ['id', 'firstName', 'lastName', 'email'] }],
            order: [['cree_le', 'DESC']]
        });
    }

    async approve(orderId: string, adminId: string) {
        const order = await Order.findByPk(orderId);
        if (!order) throw new Error('Commande introuvable');
        if (order.refundStatus !== 'PENDING') throw new Error('Ce remboursement n\'est plus en attente');

        await order.update({
            refundStatus:      'APPROVED',
            refundApprovedBy:  adminId,
            refundApprovedAt:  new Date(),
            status:            'REFUNDED',
            escrowStatus:      ['HELD', 'DISPUTED'].includes(order.escrowStatus || '') ? 'REFUNDED' : order.escrowStatus,
            releasedAt:        new Date(),
        });

        await notifService.create({
            userId:  order.clientId,
            type:    'REFUND_APPROVED',
            title:   'Remboursement approuvé',
            message: `Votre remboursement de ${Number(order.refundAmount || order.amount).toLocaleString()} ${order.currency} a été approuvé.`,
            data:    { orderId: order.id, amount: order.refundAmount }
        });

        await order.update({ refundStatus: 'PROCESSED', refundProcessedAt: new Date() });
        return order;
    }

    async reject(orderId: string, adminId: string, reason: string) {
        const order = await Order.findByPk(orderId);
        if (!order) throw new Error('Commande introuvable');
        if (order.refundStatus !== 'PENDING') throw new Error('Ce remboursement n\'est plus en attente');

        await order.update({
            refundStatus:           'REJECTED',
            refundApprovedBy:       adminId,
            refundApprovedAt:       new Date(),
            refundRejectionReason:  reason,
        });

        await notifService.create({
            userId:  order.clientId,
            type:    'REFUND_REJECTED',
            title:   'Remboursement refusé',
            message: `Votre demande de remboursement a été refusée. Motif: ${reason}`,
            data:    { orderId: order.id }
        });

        return order;
    }

    async request(params: {
        orderId: string;
        requestedBy: string;
        reason: string;
        amount: number;
        currency?: string;
    }) {
        const order = await Order.findByPk(params.orderId);
        if (!order) throw new Error('Commande introuvable');
        if (order.refundStatus && ['PENDING', 'APPROVED', 'PROCESSED'].includes(order.refundStatus)) {
            throw new Error('Une demande de remboursement est déjà en cours pour cette commande');
        }

        await order.update({
            refundStatus:       'PENDING',
            refundAmount:       params.amount,
            refundRequestedBy:  params.requestedBy,
        });

        return order;
    }
}
