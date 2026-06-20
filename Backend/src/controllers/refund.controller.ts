import { Request, Response } from 'express';
import { RefundService } from '../services/refund.service';

const refundService = new RefundService();

// ─── Contrôleur Remboursements ────────────────────────────────────────────────
export class RefundController {

    request = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const { orderId, reason, amount } = req.body;
            if (!orderId || !reason || !amount) {
                return res.status(400).json({ message: 'orderId, reason et amount sont requis' });
            }
            const order = await refundService.request({
                orderId,
                requestedBy: user.id,
                reason,
                amount: Number(amount),
            });
            res.status(201).json(order);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    getById = async (req: Request, res: Response) => {
        try {
            const order = await refundService.getById(req.params.id as string);
            if (!order) return res.status(404).json({ message: 'Commande introuvable' });
            res.json(order);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    getMyRefunds = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const orders = await refundService.getForClient(user.id);
            res.json(orders);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    approve = async (req: Request, res: Response) => {
        try {
            const admin = (req as any).user;
            const order = await refundService.approve(req.params.id as string, admin.id);
            res.json(order);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    reject = async (req: Request, res: Response) => {
        try {
            const admin = (req as any).user;
            const { reason } = req.body;
            if (!reason) return res.status(400).json({ message: 'Le motif de refus est requis' });
            const order = await refundService.reject(req.params.id as string, admin.id, reason);
            res.json(order);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };
}
