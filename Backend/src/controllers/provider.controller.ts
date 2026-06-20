import { Request, Response } from 'express';
import { ProviderService } from '../services/provider.service';

// ─── Contrôleur Prestataires ──────────────────────────────────────────────────
export class ProviderController {
    private providerService: ProviderService;

    constructor() {
        this.providerService = new ProviderService();
    }

    getAllProviders = async (req: Request, res: Response) => {
        try {
            const { category, city, search } = req.query;
            const providers = await this.providerService.searchProviders(
                category as string,
                city as string,
                search as string
            );
            res.status(200).json(providers);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    getProviderById = async (req: Request, res: Response) => {
        try {
            const provider = await this.providerService.getProviderDetails(req.params.id as string);
            res.status(200).json(provider);
        } catch (error: any) {
            res.status(404).json({ message: error.message });
        }
    }

    getMyProfile = async (req: Request, res: Response) => {
        try {
            const { Provider } = await import('../models/provider.model');
            const userId = (req as any).user.id;
            const provider = await Provider.findOne({ where: { userId } });
            if (!provider) return res.status(404).json({ message: 'Profil prestataire introuvable' });
            res.json(provider);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    updateProfile = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;
            const data: any = { ...req.body };
            if (files?.avatar?.[0]) {
                data.avatar = `/uploads/${files.avatar[0].filename}`;
            }
            if (files?.certificationPhoto?.[0]) {
                data.certificationPhoto = `/uploads/${files.certificationPhoto[0].filename}`;
            }
            if (data.hourlyRate !== undefined) {
                data.hourlyRate = Number(data.hourlyRate);
            }
            const updated = await this.providerService.updateProviderProfile(userId, data);
            res.status(200).json(updated);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }
}
// ─── Fin Contrôleur Prestataires ──────────────────────────────────────────────
