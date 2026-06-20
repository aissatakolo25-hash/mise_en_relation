import { v4 as uuidv4 } from 'uuid';
import { Order } from '../models/order.model';
import { User } from '../models/user.model';
import { Provider } from '../models/provider.model';
import { CinetPayService } from './cinetpay.service';
import { NotificationService } from './notification.service';

const cinetPay = new CinetPayService();
const notifService = new NotificationService();

// ─── Service Paiements ────────────────────────────────────────────────────────
export class PaymentService {

    private isSimulated(): boolean {
        const key = process.env.CINETPAY_API_KEY || '';
        return !key || key === 'votre_api_key_cinetpay' || process.env.CINETPAY_TEST_MODE === 'true';
    }

    async initializePayment(orderId: string, clientId: string) {
        const order = await Order.findByPk(orderId, {
            include: [{ model: User, as: 'Client' }]
        });
        if (!order) throw new Error('Commande introuvable');
        if (order.clientId !== clientId) throw new Error('Accès non autorisé');
        if (order.status !== 'PENDING_PAYMENT') throw new Error('Commande déjà payée ou non valide');

        const client = await User.findByPk(clientId);
        if (!client) throw new Error('Utilisateur introuvable');

        const transactionId = `TXN_${Date.now()}_${uuidv4().slice(0, 8).toUpperCase()}`;

        // ── Mode simulation ───────────────────────────────────────────────────
        if (this.isSimulated()) {
            const simulateUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment/simulate?txn=${transactionId}&amount=${order.amount}&currency=${order.currency}&title=${encodeURIComponent(order.title)}`;
            await order.update({
                paymentStatus:  'PENDING',
                transactionId,
                cinetpayToken:  'SIMULATED',
                paymentUrl:     simulateUrl,
            });
            return {
                paymentId:     order.id,
                transactionId,
                paymentUrl:    simulateUrl,
                amount:        order.amount,
                currency:      order.currency,
                simulated:     true
            };
        }

        // ── Mode production CinetPay ──────────────────────────────────────────
        const cinetpayResponse = await cinetPay.initializePayment({
            transactionId,
            amount:          Number(order.amount),
            currency:        order.currency,
            description:     `Paiement commande: ${order.title}`,
            customerName:    client.firstName || '',
            customerSurname: client.lastName  || '',
            customerEmail:   client.email,
            customerPhone:   client.phone     || ''
        });

        if (cinetpayResponse.code !== '201') {
            throw new Error(cinetpayResponse.description || 'Échec de l\'initialisation du paiement CinetPay');
        }

        await order.update({
            paymentStatus:  'PENDING',
            transactionId,
            cinetpayToken:  cinetpayResponse.data?.payment_token || null,
            paymentUrl:     cinetpayResponse.data?.payment_url   || null,
        });

        return {
            paymentId:   order.id,
            transactionId,
            paymentUrl:  cinetpayResponse.data?.payment_url,
            amount:      order.amount,
            currency:    order.currency
        };
    }

    async simulatePayment(transactionId: string, success: boolean) {
        return await this.processWebhook({
            cpm_trans_id: transactionId,
            cpm_result:   success ? '00' : '01',
            cpm_amount:   '0',
            cpm_currency: 'XOF'
        });
    }

    async processWebhook(webhookData: any) {
        const transactionId = webhookData.cpm_trans_id;
        if (!transactionId) throw new Error('Transaction ID manquant dans le webhook');

        const order = await Order.findOne({ where: { transactionId } });
        if (!order) throw new Error('Commande introuvable pour cette transaction');
        if (order.paymentStatus !== 'PENDING') return { message: 'Déjà traité' };

        const isSuccess = webhookData.cpm_result === '00';

        if (isSuccess) {
            const releaseScheduled = new Date();
            releaseScheduled.setDate(releaseScheduled.getDate() + 7);

            await order.update({
                status:              'PAID',
                paymentStatus:       'COMPLETED',
                paidAt:              new Date(),
                paymentMetadata:     webhookData,
                escrowStatus:        'HELD',
                heldAt:              new Date(),
                releaseScheduledAt:  releaseScheduled,
            });

            const provider = await Provider.findByPk(order.providerId);
            const notifications = [
                notifService.create({
                    userId:  order.clientId,
                    type:    'PAYMENT_SUCCESS',
                    title:   'Paiement confirmé',
                    message: `Votre paiement de ${Number(order.amount).toLocaleString()} ${order.currency} a été reçu. Les fonds sont sécurisés.`,
                    data:    { orderId: order.id }
                })
            ];
            if (provider) {
                notifications.push(notifService.create({
                    userId:  provider.userId,
                    type:    'ESCROW_HELD',
                    title:   'Nouvelle commande payée',
                    message: `Une commande "${order.title}" a été payée. Les fonds seront libérés à la livraison.`,
                    data:    { orderId: order.id, amount: order.amount }
                }));
            }
            await Promise.all(notifications);
        } else {
            await order.update({ paymentStatus: 'FAILED', paymentMetadata: webhookData });
            await notifService.create({
                userId:  order.clientId,
                type:    'PAYMENT_FAILED',
                title:   'Paiement échoué',
                message: `Le paiement pour la commande "${order.title}" a échoué. Veuillez réessayer.`,
                data:    { orderId: order.id }
            });
        }

        return { message: isSuccess ? 'Paiement traité avec succès' : 'Paiement échoué enregistré' };
    }

    async checkStatus(transactionId: string) {
        const order = await Order.findOne({ where: { transactionId } });
        if (!order) throw new Error('Paiement introuvable');

        try {
            const cinetpayStatus = await cinetPay.checkPayment(transactionId);
            return { payment: order, cinetpayStatus };
        } catch {
            return { payment: order, cinetpayStatus: null };
        }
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
}
