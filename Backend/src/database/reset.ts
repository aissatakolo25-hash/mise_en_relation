import dotenv from 'dotenv';
dotenv.config();

import sequelize from './connection';
import bcrypt from 'bcrypt';

// ─── Import de tous les modèles (ordre important pour les FK) ─────────────────
import { User }          from '../models/user.model';
import { Provider }      from '../models/provider.model';
import { Request as ServiceRequest } from '../models/request.model';
import { Review }        from '../models/review.model';
import { Subscription }  from '../models/subscription.model';
import { Order }         from '../models/order.model';
import { Dispute }       from '../models/dispute.model';
import { Notification }  from '../models/notification.model';
import { Session }       from '../models/session.model';
import { Configuration, getConfiguration } from '../models/configuration.model';
import { Conversation }  from '../models/conversation.model';
import { Message }       from '../models/message.model';

// ─── Réinitialisation complète ────────────────────────────────────────────────
async function resetDatabase() {
    try {
        console.log('🔌 Connexion à MySQL...');
        await sequelize.authenticate();
        console.log('✅ Connecté.');

        console.log('\n🗑️  Suppression et recréation de toutes les tables...');
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
        await sequelize.sync({ force: true });
        await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
        console.log('✅ Tables recréées avec succès.\n');

        // ── Tables créées ──────────────────────────────────────────────────────
        console.log('📋 Tables créées :');
        console.log('   utilisateurs          — comptes utilisateurs');
        console.log('   prestataires          — profils prestataires');
        console.log('   demandes              — demandes clients');
        console.log('   avis                  — notes et commentaires');
        console.log('   abonnements           — plans d\'abonnement');
        console.log('   commandes             — commandes + paiement + séquestre + remboursement');
        console.log('   litiges               — gestion des litiges');
        console.log('   notifications         — notifications temps réel');
        console.log('   sessions              — refresh tokens');
        console.log('   configuration         — paramètres plateforme + préférences admin');
        console.log('   conversations         — fils de discussion');
        console.log('   messages              — messages du chat\n');

        // ── Seed : données initiales ───────────────────────────────────────────
        console.log('🌱 Insertion des données initiales...\n');

        // Compte administrateur
        const motDePasseHash = await bcrypt.hash('Admin1234!', 10);
        const admin = await User.create({
            firstName: 'Super',
            lastName:  'Admin',
            email:     'admin@admin.com',
            password:  motDePasseHash,
            role:      'ADMIN',
            isVerified: true,
        } as any);
        console.log(`✅ Admin créé → email: admin@admin.com  |  mot de passe: Admin1234!`);

        // Configuration par défaut
        await getConfiguration();
        console.log('✅ Configuration plateforme initialisée (singleton id=1)');

        console.log('\n✨ Base de données réinitialisée avec succès !');
        console.log('────────────────────────────────────────────────');
        console.log('  12 tables créées en français');
        console.log('  1 compte admin prêt à l\'emploi');
        console.log('────────────────────────────────────────────────\n');

    } catch (error: any) {
        console.error('❌ Erreur lors de la réinitialisation :', error.message);
        console.error(error);
    } finally {
        await sequelize.close();
        process.exit(0);
    }
}

resetDatabase();
