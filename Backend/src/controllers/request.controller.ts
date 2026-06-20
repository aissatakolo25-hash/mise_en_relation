import { Request, Response } from 'express';
import { RequestService } from '../services/request.service';

// ─── Contrôleur Demandes de Prestation ───────────────────────────────────────
export class RequestController {
    private requestService: RequestService;

    constructor() {
        this.requestService = new RequestService();
    }

    createRequest = async (req: Request, res: Response) => {
        try {
            const clientId = (req as any).user.id;
            const request = await this.requestService.sendRequest(clientId, req.body);
            res.status(201).json(request);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    getProviderRequests = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const requests = await this.requestService.getProviderRequests(userId);
            res.status(200).json(requests);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    getClientRequests = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const requests = await this.requestService.getClientRequests(userId);
            res.status(200).json(requests);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    updateRequestStatus = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const { id } = req.params;
            const { status } = req.body;
            const updated = await this.requestService.updateStatus(userId, id as string, status);
            res.status(200).json(updated);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }
}
// ─── Fin Contrôleur Demandes de Prestation ────────────────────────────────────
