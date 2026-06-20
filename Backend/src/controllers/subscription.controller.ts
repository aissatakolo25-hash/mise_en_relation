import { Request, Response } from 'express';
import { SubscriptionService, PaidPlan } from '../services/subscription.service';

const subscriptionService = new SubscriptionService();

const VALID_PLANS: PaidPlan[] = ['STANDARD_MONTHLY', 'STANDARD_YEARLY', 'PREMIUM_MONTHLY', 'PREMIUM_YEARLY'];

// ─── Contrôleur Abonnements ───────────────────────────────────────────────────
export class SubscriptionController {

    getMySubscription = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const result = await subscriptionService.getMySubscription(userId);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(404).json({ message: error.message });
        }
    }

    initiatePlan = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const { plan } = req.body;

            if (!VALID_PLANS.includes(plan)) {
                return res.status(400).json({
                    message: `Plan invalide. Valeurs acceptées : ${VALID_PLANS.join(', ')}`
                });
            }

            const result = await subscriptionService.initiatePlan(userId, plan as PaidPlan);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    webhook = async (req: Request, res: Response) => {
        try {
            const result = await subscriptionService.processWebhook(req.body);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    checkStatus = async (req: Request, res: Response) => {
        try {
            const result = await subscriptionService.checkStatus(req.params.txn as string);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(404).json({ message: error.message });
        }
    }

    simulate = async (req: Request, res: Response) => {
        try {
            const { txn, success } = req.body;
            const result = await subscriptionService.simulatePayment(txn, success !== false);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }
}
// ─── Fin Contrôleur Abonnements ───────────────────────────────────────────────
