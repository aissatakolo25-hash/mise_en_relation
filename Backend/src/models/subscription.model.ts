import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';
import { Provider } from './provider.model';

// ─── Modèle Abonnement ────────────────────────────────────────────────────────
export class Subscription extends Model {
    public id!: string;
    public providerId!: string;
    public plan!: 'STANDARD_MONTHLY' | 'STANDARD_YEARLY' | 'PREMIUM_MONTHLY' | 'PREMIUM_YEARLY' | 'STANDARD' | 'MONTHLY' | 'YEARLY';
    public status!: 'ACTIVE' | 'EXPIRED' | 'PENDING_PAYMENT';
    public startDate!: Date;
    public endDate!: Date | null;
    public transactionId!: string | null;
    public pendingPlan!: 'STANDARD_MONTHLY' | 'STANDARD_YEARLY' | 'PREMIUM_MONTHLY' | 'PREMIUM_YEARLY' | null;
}

Subscription.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        field: 'id'
    },
    providerId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'prestataire_id',
        references: { model: 'prestataires', key: 'id' }
    },
    plan: {
        type: DataTypes.ENUM('STANDARD_MONTHLY', 'STANDARD_YEARLY', 'PREMIUM_MONTHLY', 'PREMIUM_YEARLY', 'STANDARD', 'MONTHLY', 'YEARLY'),
        defaultValue: 'STANDARD_MONTHLY',
        field: 'forfait'
    },
    status: {
        type: DataTypes.ENUM('ACTIVE', 'EXPIRED', 'PENDING_PAYMENT'),
        defaultValue: 'ACTIVE',
        field: 'statut'
    },
    startDate: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        field: 'date_debut'
    },
    endDate: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'date_fin'
    },
    transactionId: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'transaction_id'
    },
    pendingPlan: {
        type: DataTypes.ENUM('STANDARD_MONTHLY', 'STANDARD_YEARLY', 'PREMIUM_MONTHLY', 'PREMIUM_YEARLY'),
        allowNull: true,
        field: 'plan_en_attente'
    },
}, {
    sequelize,
    modelName: 'Subscription',
    tableName: 'abonnements',
    createdAt: 'cree_le',
    updatedAt: 'modifie_le'
});
// ─── Fin Modèle Abonnement ────────────────────────────────────────────────────

// ─── Relations Abonnement ─────────────────────────────────────────────────────
Subscription.belongsTo(Provider, { foreignKey: 'providerId' });
Provider.hasOne(Subscription, { foreignKey: 'providerId' });
// ─── Fin Relations Abonnement ─────────────────────────────────────────────────
