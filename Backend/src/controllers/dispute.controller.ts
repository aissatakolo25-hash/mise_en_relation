import { Request, Response } from 'express';
import { DisputeService } from '../services/dispute.service';

const disputeService = new DisputeService();

// ─── Contrôleur Litiges ───────────────────────────────────────────────────────
export class DisputeController {

    open = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const { orderId, reason, description } = req.body;
            if (!orderId || !reason || !description) {
                return res.status(400).json({ message: 'orderId, reason et description sont requis' });
            }
            const dispute = await disputeService.open({
                orderId,
                initiatorId: user.id,
                reason,
                description
            });
            res.status(201).json(dispute);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    getById = async (req: Request, res: Response) => {
        try {
            const dispute = await disputeService.getById(req.params.id as string);
            if (!dispute) return res.status(404).json({ message: 'Litige introuvable' });
            res.json(dispute);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    getMyDisputes = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const disputes = await disputeService.getForUser(user.id);
            res.json(disputes);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    resolve = async (req: Request, res: Response) => {
        try {
            const admin = (req as any).user;
            const { resolution, adminNotes, refundAmount } = req.body;
            if (!resolution) return res.status(400).json({ message: 'resolution est requis' });

            const dispute = await disputeService.resolve({
                disputeId:    req.params.id as string,
                adminId:      admin.id,
                resolution,
                adminNotes,
                refundAmount: refundAmount ? Number(refundAmount) : undefined
            });
            res.json(dispute);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    underReview = async (req: Request, res: Response) => {
        try {
            const dispute = await disputeService.underReview(req.params.id as string);
            res.json(dispute);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };
}
