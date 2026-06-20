import sequelize from './database/connection';
import { User } from './models/user.model';
import { Provider } from './models/provider.model';
import { Subscription } from './models/subscription.model';
import { Request } from './models/request.model';
import { Review } from './models/review.model';
import bcrypt from 'bcrypt';

const seed = async () => {
    try {
        // ─── Réinitialisation Base de Données ─────────────────────────────────
        await sequelize.sync({ force: true });
        console.log('🔄 Base de données réinitialisée.');
        const hashedPassword = await bcrypt.hash('admin123', 10);
        // ─── Fin Réinitialisation Base de Données ─────────────────────────────

        // ─── Création des Comptes Utilisateurs ────────────────────────────────
        await User.create({
            email: 'admin@servicehub.com',
            password: hashedPassword,
            role: 'ADMIN',
            firstName: 'Super',
            lastName: 'Admin'
        });
        console.log('✅ Admin créé : admin@servicehub.com / admin123');

        const clientsData = [
            { email: 'alice.martin@example.com', firstName: 'Alice', lastName: 'Martin' },
            { email: 'omar.ba@example.com',      firstName: 'Omar',  lastName: 'Ba'     },
            { email: 'sophie.leroy@example.com', firstName: 'Sophie', lastName: 'Leroy' }
        ];

        const clients: User[] = [];
        for (const c of clientsData) {
            const client = await User.create({
                email: c.email,
                password: hashedPassword,
                role: 'CLIENT',
                firstName: c.firstName,
                lastName: c.lastName
            });
            clients.push(client);
        }
        console.log('✅ 3 clients créés');
        // ─── Fin Création des Comptes Utilisateurs ────────────────────────────

        // ─── Création des Prestataires et Abonnements ─────────────────────────
        const providersData = [
            {
                email: 'jean.dupont@example.com',
                firstName: 'Jean', lastName: 'Dupont',
                domain: 'Plomberie', neighborhood: 'Dakar Plateau',
                description: 'Plombier expert avec 10 ans d\'expérience. Intervention rapide 7j/7.',
                hourlyRate: 5000, isVerified: true, isPremium: true,
                avatar: 'https://images.unsplash.com/photo-1595152772835-219674b2a8a6?auto=format&fit=crop&w=400&q=80',
                averageRating: 4.8, satisfiedClientsCount: 150, plan: 'YEARLY' as const
            },
            {
                email: 'marie.fall@example.com',
                firstName: 'Marie', lastName: 'Fall',
                domain: 'Coiffure', neighborhood: 'Almadies',
                description: 'Coiffeuse professionnelle spécialisée en tresses africaines et lissage.',
                hourlyRate: 3000, isVerified: true, isPremium: false,
                avatar: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?auto=format&fit=crop&w=400&q=80',
                averageRating: 4.5, satisfiedClientsCount: 85, plan: 'MONTHLY' as const
            },
            {
                email: 'moussa.diop@example.com',
                firstName: 'Moussa', lastName: 'Diop',
                domain: 'Électricité', neighborhood: 'Parcelles Assainies',
                description: 'Électricien certifié pour tous vos travaux domestiques et professionnels.',
                hourlyRate: 4500, isVerified: false, isPremium: false,
                avatar: 'https://images.unsplash.com/photo-1540569014015-19a7be504e3a?auto=format&fit=crop&w=400&q=80',
                averageRating: 4.2, satisfiedClientsCount: 40, plan: 'MONTHLY' as const
            },
            {
                email: 'fatou.ndiaye@example.com',
                firstName: 'Fatou', lastName: 'Ndiaye',
                domain: 'Ménage', neighborhood: 'Ouakam',
                description: 'Service de nettoyage impeccable et rapide. Produits écologiques fournis.',
                hourlyRate: 2000, isVerified: true, isPremium: true,
                avatar: 'https://images.unsplash.com/photo-1581579438747-104c53d7fbc4?auto=format&fit=crop&w=400&q=80',
                averageRating: 4.9, satisfiedClientsCount: 200, plan: 'YEARLY' as const
            },
            {
                email: 'ibrahima.sow@example.com',
                firstName: 'Ibrahima', lastName: 'Sow',
                domain: 'Jardinage', neighborhood: 'Mermoz',
                description: 'Paysagiste et jardinier : taille, arrosage, création de jardins.',
                hourlyRate: 2500, isVerified: true, isPremium: false,
                avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80',
                averageRating: 4.3, satisfiedClientsCount: 60, plan: 'MONTHLY' as const
            }
        ];

        const providers: Provider[] = [];
        for (const data of providersData) {
            const user = await User.create({
                email: data.email,
                password: hashedPassword,
                role: 'PROVIDER',
                firstName: data.firstName,
                lastName: data.lastName
            });

            const provider = await Provider.create({
                userId: user.id,
                firstName: data.firstName,
                lastName: data.lastName,
                domain: data.domain,
                neighborhood: data.neighborhood,
                description: data.description,
                hourlyRate: data.hourlyRate,
                isVerified: data.isVerified,
                isPremium: data.isPremium,
                avatar: data.avatar,
                averageRating: data.averageRating,
                satisfiedClientsCount: data.satisfiedClientsCount
            });

            await Subscription.create({
                providerId: provider.id,
                status: 'ACTIVE',
                plan: data.plan,
                startDate: new Date(),
                endDate: null
            });

            providers.push(provider);
        }
        console.log('✅ 5 prestataires créés avec abonnements');
        // ─── Fin Création des Prestataires et Abonnements ─────────────────────

        // ─── Création des Demandes et Avis ────────────────────────────────────
        const demandesData = [
            { clientId: clients[0].id, providerId: providers[0].id, description: 'Fuite sous l\'évier de la cuisine, urgent.', status: 'ACCEPTED' as const },
            { clientId: clients[1].id, providerId: providers[1].id, description: 'Tresses box braids pour mariage samedi.', status: 'PENDING' as const },
            { clientId: clients[2].id, providerId: providers[2].id, description: 'Installation d\'une prise électrique dans le salon.', status: 'PENDING' as const },
            { clientId: clients[0].id, providerId: providers[3].id, description: 'Nettoyage complet appartement 3 pièces.', status: 'ACCEPTED' as const },
            { clientId: clients[1].id, providerId: providers[4].id, description: 'Entretien jardin mensuel.', status: 'REJECTED' as const }
        ];

        for (const d of demandesData) {
            await Request.create(d);
        }
        console.log('✅ 5 demandes créées');

        const avisData = [
            { clientId: clients[0].id, providerId: providers[0].id, rating: 5, comment: 'Excellent travail, très professionnel et rapide !' },
            { clientId: clients[0].id, providerId: providers[3].id, rating: 5, comment: 'Appartement impeccable, je recommande vivement.' }
        ];

        for (const a of avisData) {
            await Review.create(a);
        }
        console.log('✅ 2 avis créés');
        // ─── Fin Création des Demandes et Avis ────────────────────────────────

        console.log('\n🎉 Seed terminé avec succès !');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📧 Admin    : admin@servicehub.com');
        console.log('📧 Clients  : alice.martin@example.com, omar.ba@example.com, sophie.leroy@example.com');
        console.log('🔑 Mot de passe de tous : admin123');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        process.exit(0);
    } catch (error) {
        console.error('❌ Échec du seed :', error);
        process.exit(1);
    }
};

seed();
