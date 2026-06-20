import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';
import { User } from './user.model';

export type DisputeStatus = 'OPEN' | 'UNDER_REVIEW' | 'RESOLVED' | 'CLOSED';
export type DisputeResolution = 'REFUND_CLIENT' | 'RELEASE_PROVIDER' | 'PARTIAL_REFUND';

// ─── Modèle Litige ────────────────────────────────────────────────────────────
export class Dispute extends Model {
    public id!: string;
    public orderId!: string;
    public initiatorId!: string;
    public reason!: string;
    public description!: string;
    public evidence!: string[] | null;
    public status!: DisputeStatus;
    public resolution!: DisputeResolution | null;
    public resolvedBy!: string | null;
    public resolvedAt!: Date | null;
    public adminNotes!: string | null;
    public refundAmount!: number | null;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Dispute.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    orderId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'commande_id'
    },
    initiatorId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'initiateur_id'
    },
    reason: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'motif'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: 'description'
    },
    evidence: {
        type: DataTypes.JSON,
        allowNull: true,
        field: 'preuves'
    },
    status: {
        type: DataTypes.ENUM('OPEN', 'UNDER_REVIEW', 'RESOLVED', 'CLOSED'),
        defaultValue: 'OPEN',
        field: 'statut'
    },
    resolution: {
        type: DataTypes.ENUM('REFUND_CLIENT', 'RELEASE_PROVIDER', 'PARTIAL_REFUND'),
        allowNull: true,
        field: 'resolution'
    },
    resolvedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'resolu_par'
    },
    resolvedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'resolu_le'
    },
    adminNotes: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'notes_admin'
    },
    refundAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
        field: 'montant_remboursement'
    }
}, {
    sequelize,
    modelName: 'Dispute',
    tableName: 'litiges',
    createdAt: 'cree_le',
    updatedAt: 'modifie_le'
});

Dispute.belongsTo(User, { foreignKey: 'initiatorId', as: 'Initiator' });
