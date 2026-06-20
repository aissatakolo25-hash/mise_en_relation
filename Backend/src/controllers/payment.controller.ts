import { Request, Response } from 'express';
import { PaymentService } from '../services/payment.service';

const paymentService = new PaymentService();

// ─── Contrôleur Paiements ─────────────────────────────────────────────────────
export class PaymentController {

    initialize = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const { orderId } = req.body;
            if (!orderId) return res.status(400).json({ message: 'orderId est requis' });

            const result = await paymentService.initializePayment(orderId, user.id);
            res.status(201).json(result);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    // Webhook CinetPay — endpoint public (pas de auth)
    webhook = async (req: Request, res: Response) => {
        try {
            const result = await paymentService.processWebhook(req.body);
            res.json(result);
        } catch (err: any) {
            console.error('Webhook CinetPay error:', err.message);
            res.status(200).json({ message: 'Webhook reçu' }); // Toujours 200 pour CinetPay
        }
    };

    checkStatus = async (req: Request, res: Response) => {
        try {
            const result = await paymentService.checkStatus(req.params.transactionId as string);
            res.json(result);
        } catch (err: any) {
            res.status(404).json({ message: err.message });
        }
    };

    getMyPayments = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const payments = await paymentService.getForClient(user.id);
            res.json(payments);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // Simulation de paiement (dev only) — public, pas d'auth requise
    simulate = async (req: Request, res: Response) => {
        try {
            const transactionId = req.params.transactionId as string;
            const success = req.body.success === true || req.body.success === 'true';
            const result = await paymentService.simulatePayment(transactionId, success);
            res.json(result);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };
}
