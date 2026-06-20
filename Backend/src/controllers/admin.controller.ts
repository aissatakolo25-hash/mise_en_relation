import { Request, Response } from 'express';
import { AdminService } from '../services/admin.service';
import { getSettings } from '../models/configuration.model';
import { toPublicPolicy } from '../utils/password.validator';

// ─── Contrôleur Tableau de Bord Admin ────────────────────────────────────────
export class AdminController {
    private adminService: AdminService;

    constructor() {
        this.adminService = new AdminService();
    }

    getMe = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const profile = await this.adminService.getAdminProfile(userId);
            res.status(200).json(profile);
        } catch (error: any) {
            res.status(404).json({ message: error.message });
        }
    }

    changePassword = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const { currentPassword, newPassword } = req.body;
            if (!currentPassword || !newPassword)
                return res.status(400).json({ message: 'Les champs currentPassword et newPassword sont requis' });
            if (newPassword.length < 8)
                return res.status(400).json({ message: 'Le nouveau mot de passe doit contenir au moins 8 caractères' });
            const result = await this.adminService.changePassword(userId, currentPassword, newPassword);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    updateProfile = async (req: Request, res: Response) => {
        try {
            const userId = (req as any).user.id;
            const { firstName, lastName, email } = req.body;
            const result = await this.adminService.updateProfile(userId, { firstName, lastName, email });
            res.status(200).json(result);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    login = async (req: Request, res: Response) => {
        try {
            const { email, password } = req.body;
            const result = await this.adminService.login(email, password);
            res.status(200).json(result);
        } catch (error: any) {
            res.status(401).json({ message: error.message });
        }
    }

    getDashboardStats = async (req: Request, res: Response) => {
        try {
            const stats = await this.adminService.getStats();
            res.status(200).json(stats);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    createUser = async (req: Request, res: Response) => {
        console.log('[createUser] body reçu:', req.body);
        try {
            const user = await this.adminService.createUser(req.body);
            res.status(201).json(user);
        } catch (error: any) {
            console.log('[createUser] erreur:', error.message);
            const isUnique = error.name === 'SequelizeUniqueConstraintError' || error.message.includes('déjà utilisée');
            res.status(isUnique ? 409 : 400).json({ message: isUnique ? 'Cette adresse email est déjà utilisée' : error.message });
        }
    }

    getAllUsers = async (req: Request, res: Response) => {
        try {
            const users = await this.adminService.getUsers();
            res.status(200).json(users);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    deleteUser = async (req: Request, res: Response) => {
        try {
            await this.adminService.removeUser(req.params.id as string);
            res.status(200).json({ message: 'Utilisateur supprimé avec succès' });
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    getAllProviders = async (req: Request, res: Response) => {
        try {
            const providers = await this.adminService.getProviders();
            res.status(200).json(providers);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    deleteProvider = async (req: Request, res: Response) => {
        try {
            await this.adminService.removeProvider(req.params.id as string);
            res.status(200).json({ message: 'Prestataire supprimé avec succès' });
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    getAllRequests = async (req: Request, res: Response) => {
        try {
            const requests = await this.adminService.getRequests();
            res.status(200).json(requests);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    updateRequestStatus = async (req: Request, res: Response) => {
        try {
            const { status } = req.body;
            const updatedRequest = await this.adminService.updateRequestStatus(req.params.id as string, status);
            res.status(200).json(updatedRequest);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    getAllReviews = async (req: Request, res: Response) => {
        try {
            const reviews = await this.adminService.getReviews();
            res.status(200).json(reviews);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    getAllSubscriptions = async (req: Request, res: Response) => {
        try {
            const subscriptions = await this.adminService.getSubscriptions();
            res.status(200).json(subscriptions);
        } catch (error: any) {
            res.status(500).json({ message: error.message });
        }
    }

    deleteReview = async (req: Request, res: Response) => {
        try {
            await this.adminService.removeReview(req.params.id as string);
            res.status(200).json({ message: 'Avis supprimé avec succès' });
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    suspendUser = async (req: Request, res: Response) => {
        try {
            const user = await this.adminService.suspendUser(req.params.id as string);
            res.status(200).json(user);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    toggleReviewVisibility = async (req: Request, res: Response) => {
        try {
            const review = await this.adminService.toggleReviewVisibility(req.params.id as string);
            res.status(200).json(review);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    verifyProvider = async (req: Request, res: Response) => {
        try {
            const provider = await this.adminService.verifyProvider(req.params.id as string);
            res.status(200).json(provider);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    suspendProvider = async (req: Request, res: Response) => {
        try {
            const provider = await this.adminService.suspendProvider(req.params.id as string);
            res.status(200).json(provider);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    togglePremium = async (req: Request, res: Response) => {
        try {
            const provider = await this.adminService.togglePremium(req.params.id as string);
            res.status(200).json(provider);
        } catch (error: any) {
            res.status(400).json({ message: error.message });
        }
    }

    createProvider = async (req: Request, res: Response) => {
        try {
            const provider = await this.adminService.createProvider(req.body);
            res.status(201).json(provider);
        } catch (error: any) {
            const isUnique = error.name === 'SequelizeUniqueConstraintError' || error.message.includes('déjà utilisée');
            res.status(isUnique ? 409 : 400).json({ message: isUnique ? 'Cette adresse email est déjà utilisée' : error.message });
        }
    }

    // ─── Paiements ────────────────────────────────────────────────────────────
    getAllPayments = async (req: Request, res: Response) => {
        try {
            const { PaymentService } = await import('../services/payment.service');
            const svc = new PaymentService();
            const payments = await svc.getAll();
            res.json(payments);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // ─── Commandes ────────────────────────────────────────────────────────────
    getAllOrders = async (req: Request, res: Response) => {
        try {
            const { OrderService } = await import('../services/order.service');
            const svc = new OrderService();
            const orders = await svc.getAll();
            res.json(orders);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // ─── Escrow ───────────────────────────────────────────────────────────────
    getAllEscrows = async (req: Request, res: Response) => {
        try {
            const { EscrowService } = await import('../services/escrow.service');
            const svc = new EscrowService();
            const escrows = await svc.getAll();
            res.json(escrows);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // ─── Litiges ──────────────────────────────────────────────────────────────
    getAllDisputes = async (req: Request, res: Response) => {
        try {
            const { DisputeService } = await import('../services/dispute.service');
            const svc = new DisputeService();
            const disputes = await svc.getAll();
            res.json(disputes);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // ─── Remboursements ───────────────────────────────────────────────────────
    getAllRefunds = async (req: Request, res: Response) => {
        try {
            const { RefundService } = await import('../services/refund.service');
            const svc = new RefundService();
            const refunds = await svc.getAll();
            res.json(refunds);
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // ─── Changement de statut ─────────────────────────────────────────────────
    updateOrderStatus = async (req: Request, res: Response) => {
        try {
            const { Order } = await import('../models/order.model');
            const VALID: string[] = ['PENDING_PAYMENT', 'PAID', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED', 'REFUNDED'];
            const { status } = req.body;
            if (!VALID.includes(status)) return res.status(400).json({ message: 'Statut invalide' });
            const order = await Order.findByPk(req.params.id as string);
            if (!order) return res.status(404).json({ message: 'Commande introuvable' });
            order.status = status;
            await order.save();
            res.json(order);
        } catch (err: any) { res.status(500).json({ message: err.message }); }
    };

    updatePaymentStatus = async (req: Request, res: Response) => {
        try {
            const { Order } = await import('../models/order.model');
            const VALID: string[] = ['PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'];
            const { status } = req.body;
            if (!VALID.includes(status)) return res.status(400).json({ message: 'Statut invalide' });
            const order = await Order.findByPk(req.params.id as string);
            if (!order) return res.status(404).json({ message: 'Commande introuvable' });
            order.paymentStatus = status;
            if (status === 'COMPLETED' && !order.paidAt) order.paidAt = new Date();
            await order.save();
            res.json(order);
        } catch (err: any) { res.status(500).json({ message: err.message }); }
    };

    updateSubscriptionStatus = async (req: Request, res: Response) => {
        try {
            const { Subscription } = await import('../models/subscription.model');
            const VALID: string[] = ['ACTIVE', 'EXPIRED', 'PENDING_PAYMENT'];
            const { status } = req.body;
            if (!VALID.includes(status)) return res.status(400).json({ message: 'Statut invalide' });
            const sub = await Subscription.findByPk(req.params.id as string);
            if (!sub) return res.status(404).json({ message: 'Abonnement introuvable' });
            sub.status = status;
            await sub.save();
            res.json(sub);
        } catch (err: any) { res.status(500).json({ message: err.message }); }
    };

    // ─── Politique de mot de passe ────────────────────────────────────────────
    getPasswordPolicy = async (_req: Request, res: Response) => {
        try {
            const settings = await getSettings();
            res.json(toPublicPolicy(settings));
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    updatePasswordPolicy = async (req: Request, res: Response) => {
        try {
            const settings = await getSettings();
            const { minLength, requireUppercase, requireLowercase, requireNumber, requireSymbol } = req.body;
            if (minLength !== undefined) {
                const len = parseInt(minLength, 10);
                if (isNaN(len) || len < 6 || len > 64)
                    return res.status(400).json({ message: 'La longueur minimale doit être entre 6 et 64' });
                settings.passwordMinLength = len;
            }
            if (requireUppercase !== undefined) settings.passwordRequireUppercase = Boolean(requireUppercase);
            if (requireLowercase !== undefined) settings.passwordRequireLowercase = Boolean(requireLowercase);
            if (requireNumber   !== undefined) settings.passwordRequireNumber   = Boolean(requireNumber);
            if (requireSymbol   !== undefined) settings.passwordRequireSymbol   = Boolean(requireSymbol);
            await settings.save();
            res.json(toPublicPolicy(settings));
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };

    // ─── Seed profils démo ────────────────────────────────────────────────────
    seedDemoProviders = async (req: Request, res: Response) => {
        try {
            const bcrypt = await import('bcrypt');
            const { User }         = await import('../models/user.model');
            const { Provider }     = await import('../models/provider.model');
            const { Subscription } = await import('../models/subscription.model');

            // 16 profils locaux — services du quotidien en Afrique de l'Ouest
            const demos = [
                // ── Profils Pro (section Profils Pro) ──────────────────────────
                {
                    firstName: 'Ibrahima', lastName: 'Koné',
                    email: 'ibrahima.kone@demo.com', password: 'Demo1234!',
                    domain: 'Plomberie', city: 'Abidjan', neighborhood: 'Adjamé',
                    bio: 'Plombier expert, interventions urgentes 24h/24. Fuites, canalisations, sanitaires, chauffe-eau.',
                    hourlyRate: 10000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1590086782957-93c06ef21604?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Mariam', lastName: 'Touré',
                    email: 'mariam.toure@demo.com', password: 'Demo1234!',
                    domain: 'Coiffure', city: 'Dakar', neighborhood: 'Médina',
                    bio: 'Coiffeuse & tresseuse professionnelle. Tresses, tissages, lissages kératine, soins capillaires africains.',
                    hourlyRate: 5000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Mamadou', lastName: 'Kouyaté',
                    email: 'mamadou.kouyate@demo.com', password: 'Demo1234!',
                    domain: 'Maçonnerie', city: 'Abidjan', neighborhood: 'Yopougon',
                    bio: 'Maçon chef de chantier, construction, rénovation, carrelage et travaux de BTP toutes envergures.',
                    hourlyRate: 12000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Kadiatou', lastName: 'Bah',
                    email: 'kadiatou.bah@demo.com', password: 'Demo1234!',
                    domain: 'Couture', city: 'Conakry', neighborhood: 'Kaloum',
                    bio: 'Couturière & modiste, création de tenues africaines sur mesure, retouches et broderies traditionnelles.',
                    hourlyRate: 6000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Adama', lastName: 'Traoré',
                    email: 'adama.traore@demo.com', password: 'Demo1234!',
                    domain: 'Mécanique', city: 'Bamako', neighborhood: 'Badalabougou',
                    bio: 'Mécanicien auto & moto certifié. Vidange, freins, embrayage, diagnostic électronique. Atelier et déplacement.',
                    hourlyRate: 8000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1568602471122-7832951cc4c5?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Aïcha', lastName: 'Coulibaly',
                    email: 'aicha.coulibaly@demo.com', password: 'Demo1234!',
                    domain: 'Cuisine', city: 'Abidjan', neighborhood: 'Cocody',
                    bio: 'Cuisinière & traiteur pour mariages, baptêmes et réceptions. Cuisine africaine et internationale.',
                    hourlyRate: 9000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Kwame', lastName: 'Mensah',
                    email: 'kwame.mensah@demo.com', password: 'Demo1234!',
                    domain: 'Électricité', city: 'Abidjan', neighborhood: 'Plateau',
                    bio: 'Électricien certifié BT/HTA. Tableaux électriques, prises, éclairage LED, dépannage et mise aux normes.',
                    hourlyRate: 8000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Fatoumata', lastName: 'Diabaté',
                    email: 'fatoumata.diabate@demo.com', password: 'Demo1234!',
                    domain: 'Ménage', city: 'Abidjan', neighborhood: 'Marcory',
                    bio: 'Agent de ménage professionnelle. Ménage complet, repassage, nettoyage de fin de chantier et garde d\'enfants.',
                    hourlyRate: 4000, isVerified: true, isPremium: false,
                    avatar: 'https://images.unsplash.com/photo-1598550880863-4e8aa3d0edb4?auto=format&fit=crop&w=400&q=80',
                },
                // ── Prestataires Recommandés ──────────────────────────────────
                {
                    firstName: 'Moussa', lastName: 'Camara',
                    email: 'moussa.camara@demo.com', password: 'Demo1234!',
                    domain: 'Plomberie', city: 'Dakar', neighborhood: 'Pikine',
                    bio: 'Plombier certifié, interventions rapides pour fuites, installations sanitaires et chauffe-eau. Disponible 7j/7.',
                    hourlyRate: 8000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Aminata', lastName: 'Kouyaté',
                    email: 'aminata.kouyate@demo.com', password: 'Demo1234!',
                    domain: 'Photographie', city: 'Abidjan', neighborhood: 'Cocody',
                    bio: 'Photographe professionnelle spécialisée mariages traditionnels, baptêmes et événements corporatifs.',
                    hourlyRate: 20000, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Souleymane', lastName: 'Dembélé',
                    email: 'souleymane.dembele@demo.com', password: 'Demo1234!',
                    domain: 'Mécanique', city: 'Conakry', neighborhood: 'Ratoma',
                    bio: 'Mécanicien auto-moto avec 10 ans d\'atelier. Diagnostics OBD, vidange, freins, embrayage. Devis gratuit.',
                    hourlyRate: 7500, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1583394293214-be5c0e0b8dd4?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Ndèye Fatou', lastName: 'Diop',
                    email: 'ndeye.fatou.diop@demo.com', password: 'Demo1234!',
                    domain: 'Coiffure', city: 'Dakar', neighborhood: 'Grand Dakar',
                    bio: 'Coiffeuse experte en tresses africaines, tissages, lissages et soins capillaires. Déplacement possible à domicile.',
                    hourlyRate: 4500, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Idrissa', lastName: 'Sangaré',
                    email: 'idrissa.sangare@demo.com', password: 'Demo1234!',
                    domain: 'Menuiserie', city: 'Bamako', neighborhood: 'Lafiabougou',
                    bio: 'Menuisier artisan, fabrication de meubles sur mesure, portes, fenêtres et aménagements intérieurs en bois.',
                    hourlyRate: 10000, isVerified: true, isPremium: false,
                    avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Aïssatou', lastName: 'Barry',
                    email: 'aissatou.barry@demo.com', password: 'Demo1234!',
                    domain: 'Cuisine', city: 'Abidjan', neighborhood: 'Treichville',
                    bio: 'Traiteur pour mariages, baptêmes et événements. Cuisine africaine et internationale. Livraison incluse.',
                    hourlyRate: 8500, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Sékou', lastName: 'Baldé',
                    email: 'sekou.balde@demo.com', password: 'Demo1234!',
                    domain: 'Électricité', city: 'Conakry', neighborhood: 'Dixinn',
                    bio: 'Électricien diplômé, pose de tableaux électriques, prises, éclairage LED et dépannage 24h/24.',
                    hourlyRate: 7000, isVerified: true, isPremium: false,
                    avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80',
                },
                {
                    firstName: 'Mame Diarra', lastName: 'Ndiaye',
                    email: 'mame.diarra.ndiaye@demo.com', password: 'Demo1234!',
                    domain: 'Ménage', city: 'Dakar', neighborhood: 'Ouakam',
                    bio: 'Aide ménagère professionnelle. Ménage complet, repassage, lavage et garde d\'enfants. Références disponibles.',
                    hourlyRate: 3500, isVerified: true, isPremium: true,
                    avatar: 'https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?auto=format&fit=crop&w=400&q=80',
                },
            ];

            let created = 0;
            let skipped = 0;

            for (const demo of demos) {
                const existing = await User.findOne({ where: { email: demo.email } });
                if (existing) { skipped++; continue; }

                const hashed = await bcrypt.hash(demo.password, 10);
                const user = await User.create({
                    email: demo.email,
                    password: hashed,
                    role: 'PROVIDER',
                    firstName: demo.firstName,
                    lastName: demo.lastName,
                });
                const provider = await Provider.create({
                    userId: user.id,
                    firstName: demo.firstName,
                    lastName: demo.lastName,
                    domain: demo.domain,
                    description: demo.bio,
                    neighborhood: demo.neighborhood,
                    city: demo.city,
                    hourlyRate: demo.hourlyRate,
                    isVerified: demo.isVerified,
                    isPremium: demo.isPremium,
                    avatar: demo.avatar,
                });
                await Subscription.create({
                    providerId: provider.id,
                    status: 'ACTIVE',
                    plan: 'MONTHLY',
                });
                created++;
            }

            res.json({ message: `${created} profil(s) créé(s), ${skipped} déjà existant(s)`, created, skipped });
        } catch (err: any) {
            res.status(500).json({ message: err.message });
        }
    };
}
// ─── Fin Contrôleur Tableau de Bord Admin ────────────────────────────────────
