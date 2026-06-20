
import { Request, Response } from 'express';
import { ReviewService } from '../services/review.service';

// ─── Contrôleur Avis Clients ──────────────────────────────────────────────────
export class ReviewController {
    private reviewService: ReviewService;

    constructor() {
        this.reviewService = new ReviewService();
    }

    createReview = async (req: Request, res: Response) => {
        try {
            const clientId = (req as any).user.id;
            const review = await this.reviewService.addReview(clientId, req.body);
            res.status(201).json(review);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    getProviderReviews = async (req: Request, res: Response) => {
        try {
            const reviews = await this.reviewService.getByProvider(req.params.providerId as string);
            res.status(200).json(reviews);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }
}
// ─── Fin Contrôleur Avis Clients ──────────────────────────────────────────────
