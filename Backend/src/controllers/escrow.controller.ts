import { Request, Response } from 'express';
import { EscrowService } from '../services/escrow.service';

const escrowService = new EscrowService();

// ─── Contrôleur Escrow ────────────────────────────────────────────────────────
export class EscrowController {

    getMyEscrows = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            let escrows;
            if (user.role === 'PROVIDER') {
                const { Provider } = await import('../models/provider.model');
                const provider = await Provider.findOne({ where: { userId: user.id } });
                if (!provider) return res.status(404).json({ message: 'Profil prestataire introuvable' });
                escrows = await escrowService.getForProvider(provider.id);
            } else {
                escrows = await escrowService.getForUser(user.id);
            }
            res.json(escrows);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    getById = async (req: Request, res: Response) => {
        try {
            const escrow = await escrowService.getById(req.params.id as string);
            if (!escrow) return res.status(404).json({ message: 'Escrow introuvable' });
            res.json(escrow);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    release = async (req: Request, res: Response) => {
        try {
            const admin = (req as any).user;
            const { reason } = req.body;
            const escrow = await escrowService.release(req.params.id as string, admin.id, reason || 'Libéré par admin');
            res.json(escrow);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    refundToClient = async (req: Request, res: Response) => {
        try {
            const admin = (req as any).user;
            const { reason } = req.body;
            const escrow = await escrowService.refundToClient(req.params.id as string, admin.id, reason || 'Remboursé par admin');
            res.json(escrow);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };
}
