import { Request, Response } from 'express';
import { OrderService } from '../services/order.service';

const orderService = new OrderService();

// ─── Contrôleur Commandes ─────────────────────────────────────────────────────
export class OrderController {

    create = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const { providerId, title, description, amount, currency, deadline, requestId } = req.body;
            if (!providerId || !title || !amount) {
                return res.status(400).json({ message: 'providerId, title et amount sont requis' });
            }
            const order = await orderService.create({
                clientId: user.id,
                providerId,
                title,
                description,
                amount: Number(amount),
                currency,
                deadline,
                requestId
            });
            res.status(201).json(order);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    getMyOrders = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            let orders;
            if (user.role === 'CLIENT') {
                orders = await orderService.getForClient(user.id);
            } else if (user.role === 'PROVIDER') {
                const { Provider } = await import('../models/provider.model');
                const provider = await Provider.findOne({ where: { userId: user.id } });
                if (!provider) return res.status(404).json({ message: 'Profil prestataire introuvable' });
                orders = await orderService.getForProvider(provider.id);
            } else {
                orders = await orderService.getAll();
            }
            res.json(orders);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    getById = async (req: Request, res: Response) => {
        try {
            const order = await orderService.getById(req.params.id as string);
            if (!order) return res.status(404).json({ message: 'Commande introuvable' });
            res.json(order);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    startWork = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const { Provider } = await import('../models/provider.model');
            const provider = await Provider.findOne({ where: { userId: user.id } });
            if (!provider) return res.status(404).json({ message: 'Profil prestataire introuvable' });

            const order = await orderService.startWork(req.params.id as string, provider.id);
            res.json(order);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    completeByProvider = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const { Provider } = await import('../models/provider.model');
            const provider = await Provider.findOne({ where: { userId: user.id } });
            if (!provider) return res.status(404).json({ message: 'Profil prestataire introuvable' });

            const order = await orderService.completeByProvider(req.params.id as string, provider.id);
            res.json(order);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    confirmByClient = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const order = await orderService.confirmByClient(req.params.id as string, user.id);
            res.json(order);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };

    cancel = async (req: Request, res: Response) => {
        try {
            const user = (req as any).user;
            const order = await orderService.cancel(req.params.id as string, user.id);
            res.json(order);
        } catch (err: any) {
            res.status(400).json({ message: err.message });
        }
    };
}
