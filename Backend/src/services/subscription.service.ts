import { v4 as uuidv4 } from 'uuid';
import { Provider } from '../models/provider.model';
import { Subscription } from '../models/subscription.model';
import { User } from '../models/user.model';
import { CinetPayService } from './cinetpay.service';
import { config } from '../config/app.config';

const cinetPay = new CinetPayService();

export type PaidPlan = 'STANDARD_MONTHLY' | 'STANDARD_YEARLY' | 'PREMIUM_MONTHLY' | 'PREMIUM_YEARLY';

export const PLAN_PRICES: Record<PaidPlan, number> = {
    STANDARD_MONTHLY: 2000,
    STANDARD_YEARLY:  20000,
    PREMIUM_MONTHLY:  3000,
    PREMIUM_YEARLY:   30000,
};

export const PLAN_LABELS: Record<PaidPlan, string> = {
    STANDARD_MONTHLY: 'Standard Mensuel',
    STANDARD_YEARLY:  'Standard Annuel',
    PREMIUM_MONTHLY:  'Premium Mensuel',
    PREMIUM_YEARLY:   'Premium Annuel',
};

// ─── Service Abonnements ──────────────────────────────────────────────────────
export class SubscriptionService {

    private isSimulated(): boolean {
        const key = process.env.CINETPAY_API_KEY || '';
        return !key || key === 'votre_api_key_cinetpay' || process.env.CINETPAY_TEST_MODE === 'true';
    }

    private isPremiumPlan(plan: string): boolean {
        return plan === 'PREMIUM_MONTHLY' || plan === 'PREMIUM_YEARLY';
    }

    private planDurationMs(plan: PaidPlan): number {
        return plan.endsWith('YEARLY')
            ? 365 * 24 * 60 * 60 * 1000
            :  30 * 24 * 60 * 60 * 1000;
    }

    async getMySubscription(userId: string) {
        const provider = await Provider.findOne({ where: { userId } });
        if (!provider) throw new Error('Profil prestataire introuvable');

        const subscription = await Subscription.findOne({ where: { providerId: provider.id } });
        if (!subscription) throw new Error('Abonnement introuvable');

        return { ...subscription.toJSON(), isPremium: provider.isPremium };
    }

    async initiatePlan(userId: string, plan: PaidPlan) {
        const provider = await Provider.findOne({ where: { userId } });
        if (!provider) throw new Error('Profil prestataire introuvable');

        const user = await User.findByPk(userId);
        if (!user) throw new Error('Utilisateur introuvable');

        const subscription = await Subscription.findOne({ where: { providerId: provider.id } });
        if (!subscription) throw new Error('Abonnement introuvable');

        const amount        = PLAN_PRICES[plan];
        const prefix        = plan === 'STANDARD_MONTHLY' ? 'SM'
                            : plan === 'STANDARD_YEARLY'  ? 'SY'
                            : plan === 'PREMIUM_MONTHLY'  ? 'PM'
                            :                               'PY';
        const transactionId = `SUB_${prefix}_${Date.now()}_${uuidv4().slice(0, 6).toUpperCase()}`;

        await subscription.update({ transactionId, pendingPlan: plan, status: 'PENDING_PAYMENT' });

        // ── Mode simulation ───────────────────────────────────────────────────
        if (this.isSimulated()) {
            const simulateUrl = `${config.frontendUrl}/payment/simulate?txn=${transactionId}&amount=${amount}&currency=XOF&title=${encodeURIComponent(`Abonnement ${PLAN_LABELS[plan]} ServiceHub`)}&type=subscription`;
            return { transactionId, paymentUrl: simulateUrl, amount, currency: 'XOF', simulated: true };
        }

        // ── Mode production CinetPay ──────────────────────────────────────────
        const cinetpayResponse = await cinetPay.initializePayment({
            transactionId,
            amount,
            currency:        'XOF',
            description:     `Abonnement ${PLAN_LABELS[plan]} ServiceHub`,
            customerName:    user.firstName || '',
            customerSurname: user.lastName  || '',
            customerEmail:   user.email,
        });

        if (cinetpayResponse.code !== '201') {
            await subscription.update({ status: 'ACTIVE', transactionId: null, pendingPlan: null });
            throw new Error(cinetpayResponse.description || 'Échec initialisation CinetPay');
        }

        return { transactionId, paymentUrl: cinetpayResponse.data?.payment_url, amount, currency: 'XOF' };
    }

    async processWebhook(webhookData: any) {
        const transactionId = webhookData.cpm_trans_id;
        if (!transactionId) throw new Error('Transaction ID manquant');

        const subscription = await Subscription.findOne({ where: { transactionId } });
        if (!subscription) throw new Error('Abonnement introuvable pour cette transaction');
        if (subscription.status !== 'PENDING_PAYMENT') return { message: 'Déjà traité' };

        const isSuccess = webhookData.cpm_result === '00';

        if (isSuccess) {
            const plan    = subscription.pendingPlan as PaidPlan;
            const now     = new Date();
            const endDate = new Date(now.getTime() + this.planDurationMs(plan));

            await subscription.update({ plan, status: 'ACTIVE', startDate: now, endDate, pendingPlan: null });

            await Provider.update(
                { isPremium: this.isPremiumPlan(plan) },
                { where: { id: subscription.providerId } }
            );

            return { message: `Abonnement ${PLAN_LABELS[plan]} activé`, plan, endDate };
        } else {
            await subscription.update({ status: 'ACTIVE', plan: 'STANDARD', transactionId: null, pendingPlan: null });
            return { message: 'Paiement échoué' };
        }
    }

    async checkStatus(transactionId: string) {
        const subscription = await Subscription.findOne({
            where: { transactionId },
            include: [{ model: Provider, attributes: ['id', 'isPremium'] }],
        });
        if (!subscription) throw new Error('Transaction introuvable');

        return {
            status:       subscription.status,
            plan:         subscription.plan,
            isPremium:    (subscription as any).Provider?.isPremium ?? false,
            transactionId,
        };
    }

    async simulatePayment(transactionId: string, success: boolean) {
        return await this.processWebhook({
            cpm_trans_id: transactionId,
            cpm_result:   success ? '00' : '01',
        });
    }
}
// ─── Fin Service Abonnements ──────────────────────────────────────────────────
