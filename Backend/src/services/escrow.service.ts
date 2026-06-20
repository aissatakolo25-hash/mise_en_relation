import { Order } from '../models/order.model';
import { User } from '../models/user.model';
import { Provider } from '../models/provider.model';
import { NotificationService } from './notification.service';
import { CinetPayService } from './cinetpay.service';

const notifService = new NotificationService();

// ─── Service Séquestre ────────────────────────────────────────────────────────
export class EscrowService {

    async getById(orderId: string) {
        return await Order.findByPk(orderId, {
            include: [
                { model: User, as: 'Client', attributes: ['id', 'firstName', 'lastName', 'email'] },
                { model: Provider, as: 'Provider', attributes: ['id', 'firstName', 'lastName', 'domain'] }
            ]
        });
    }

    async getForUser(userId: string) {
        return await Order.findAll({
            where: { clientId: userId },
            include: [{ model: Provider, as: 'Provider', attributes: ['id', 'firstName', 'lastName'] }],
            order: [['cree_le', 'DESC']]
        });
    }

    async getForProvider(providerId: string) {
        return await Order.findAll({
            where: { providerId },
            include: [{ model: User, as: 'Client', attributes: ['id', 'firstName', 'lastName'] }],
            order: [['cree_le', 'DESC']]
        });
    }

    async getAll() {
        return await Order.findAll({
            include: [
                { model: User, as: 'Client', attributes: ['id', 'firstName', 'lastName', 'email'] },
                { model: Provider, as: 'Provider', attributes: ['id', 'firstName', 'lastName', 'domain'] }
            ],
            order: [['cree_le', 'DESC']]
        });
    }

    async release(orderId: string, adminId: string, reason: string) {
        const order = await Order.findByPk(orderId);
        if (!order) throw new Error('Commande introuvable');
        if (order.escrowStatus !== 'HELD' && order.escrowStatus !== 'DISPUTED') {
            throw new Error('Impossible de libérer ce séquestre (statut invalide)');
        }

        await order.update({
            escrowStatus:  'RELEASED',
            releasedAt:    new Date(),
            releaseReason: reason,
            status:        order.status !== 'COMPLETED' ? 'COMPLETED' : order.status,
            completedAt:   order.status !== 'COMPLETED' ? new Date() : order.completedAt,
        });

        const provider = await Provider.findByPk(order.providerId);
        if (provider) {
            await notifService.create({
                userId:  provider.userId,
                type:    'ESCROW_RELEASED',
                title:   'Fonds libérés',
                message: `${Number(order.amount).toLocaleString()} ${order.currency} ont été libérés vers votre compte.`,
                data:    { orderId: order.id, amount: order.amount }
            });

            if (provider.mobileMoneyNumber) {
                try {
                    const cinetpay = new CinetPayService();
                    await cinetpay.transferMoney({
                        phone:               provider.mobileMoneyNumber,
                        amount:              Number(order.amount),
                        clientTransactionId: `RELEASE_${order.id}`
                    });
                } catch (err) {
                    console.error(`[Virement] Échec commande ${order.id}:`, (err as Error).message);
                }
            }
        }

        return order;
    }

    async refundToClient(orderId: string, adminId: string, reason: string) {
        const order = await Order.findByPk(orderId);
        if (!order) throw new Error('Commande introuvable');
        if (order.escrowStatus !== 'HELD' && order.escrowStatus !== 'DISPUTED') {
            throw new Error('Impossible de rembourser ce séquestre (statut invalide)');
        }

        await order.update({
            escrowStatus:  'REFUNDED',
            releasedAt:    new Date(),
            releaseReason: reason,
            status:        'REFUNDED',
        });

        await notifService.create({
            userId:  order.clientId,
            type:    'ESCROW_REFUNDED',
            title:   'Remboursement en cours',
            message: `Un remboursement de ${Number(order.amount).toLocaleString()} ${order.currency} a été initié.`,
            data:    { orderId: order.id, amount: order.amount }
        });

        return order;
    }
}
