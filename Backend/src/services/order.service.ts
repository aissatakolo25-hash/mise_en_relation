import { Op } from 'sequelize';
import { Order, OrderStatus } from '../models/order.model';
import { Provider } from '../models/provider.model';
import { User } from '../models/user.model';
import { NotificationService } from './notification.service';
import { CinetPayService } from './cinetpay.service';

async function getProviderUserId(providerId: string): Promise<string | null> {
    const p = await Provider.findByPk(providerId);
    return p ? p.userId : null;
}

const notifService = new NotificationService();

// ─── Service Commandes ────────────────────────────────────────────────────────
export class OrderService {

    async create(params: {
        clientId: string;
        providerId: string;
        title: string;
        description?: string;
        amount: number;
        currency?: string;
        deadline?: string;
        requestId?: string;
    }) {
        const provider = await Provider.findByPk(params.providerId);
        if (!provider) throw new Error('Prestataire introuvable');

        const order = await Order.create({
            clientId:    params.clientId,
            providerId:  params.providerId,
            requestId:   params.requestId || null,
            title:       params.title,
            description: params.description || null,
            amount:      params.amount,
            currency:    params.currency || 'XOF',
            deadline:    params.deadline ? new Date(params.deadline) : null,
            status:      'PENDING_PAYMENT'
        });
        return order;
    }

    async getById(id: string) {
        return await Order.findByPk(id, {
            include: [
                { model: User, as: 'Client', attributes: ['id', 'firstName', 'lastName', 'email', 'phone'] },
                { model: Provider, as: 'Provider', attributes: ['id', 'firstName', 'lastName', 'domain', 'avatar', 'hourlyRate'] }
            ]
        });
    }

    async getForClient(clientId: string) {
        return await Order.findAll({
            where: { clientId },
            include: [
                { model: Provider, as: 'Provider', attributes: ['id', 'firstName', 'lastName', 'domain', 'avatar'] }
            ],
            order: [['cree_le', 'DESC']]
        });
    }

    async getForProvider(providerId: string) {
        return await Order.findAll({
            where: { providerId },
            include: [
                { model: User, as: 'Client', attributes: ['id', 'firstName', 'lastName', 'email'] }
            ],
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

    async updateStatus(id: string, status: OrderStatus) {
        const order = await Order.findByPk(id);
        if (!order) throw new Error('Commande introuvable');
        await order.update({ status, completedAt: status === 'COMPLETED' ? new Date() : null });
        return order;
    }

    async startWork(orderId: string, providerId: string) {
        const order = await Order.findOne({ where: { id: orderId, providerId } });
        if (!order) throw new Error('Commande introuvable');
        if (order.status !== 'PAID') throw new Error('La commande doit être payée avant de démarrer');

        await order.update({ status: 'IN_PROGRESS' });

        await notifService.create({
            userId:  order.clientId,
            type:    'ORDER_ACCEPTED',
            title:   'Prestation démarrée',
            message: `Le prestataire a démarré la prestation "${order.title}".`,
            data:    { orderId: order.id }
        });
        return order;
    }

    async completeByProvider(orderId: string, providerId: string) {
        const order = await Order.findOne({ where: { id: orderId, providerId } });
        if (!order) throw new Error('Commande introuvable');
        if (!['IN_PROGRESS', 'PAID'].includes(order.status)) throw new Error('Statut invalide pour marquer comme terminé');

        await order.update({ status: 'COMPLETED', completedAt: new Date() });

        await notifService.create({
            userId:  order.clientId,
            type:    'ORDER_COMPLETED',
            title:   'Prestation terminée — confirmation requise',
            message: `Le prestataire a terminé "${order.title}". Confirmez pour libérer les fonds.`,
            data:    { orderId: order.id }
        });
        return order;
    }

    async confirmByClient(orderId: string, clientId: string) {
        const order = await Order.findOne({ where: { id: orderId, clientId } });
        if (!order) throw new Error('Commande introuvable');
        if (!['IN_PROGRESS', 'COMPLETED'].includes(order.status)) throw new Error('Impossible de confirmer dans cet état');

        await order.update({ status: 'COMPLETED', completedAt: new Date() });

        if (order.escrowStatus === 'HELD') {
            await order.update({
                escrowStatus:  'RELEASED',
                releasedAt:    new Date(),
                releaseReason: 'Confirmation client'
            });

            const provider = await Provider.findByPk(order.providerId);
            if (provider) {
                await notifService.create({
                    userId:  provider.userId,
                    type:    'ESCROW_RELEASED',
                    title:   'Fonds libérés',
                    message: `Les fonds de la commande "${order.title}" ont été libérés vers votre compte.`,
                    data:    { orderId: order.id, amount: order.amount }
                });

                if (provider.mobileMoneyNumber) {
                    try {
                        const cinetpay = new CinetPayService();
                        await cinetpay.transferMoney({
                            phone:                provider.mobileMoneyNumber,
                            amount:               Number(order.amount),
                            clientTransactionId:  `RELEASE_${order.id}`
                        });
                    } catch (err) {
                        console.error(`[Virement] Échec commande ${order.id}:`, (err as Error).message);
                    }
                }
            }
        }
        return order;
    }

    async cancel(orderId: string, userId: string) {
        const order = await Order.findOne({
            where: { id: orderId, [Op.or]: [{ clientId: userId }, { providerId: userId }] }
        });
        if (!order) throw new Error('Commande introuvable');
        if (!['PENDING_PAYMENT'].includes(order.status)) throw new Error('Impossible d\'annuler une commande déjà payée');

        await order.update({ status: 'CANCELLED' });
        return order;
    }
}
