import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';
import { User } from './user.model';
import { Provider } from './provider.model';

export type OrderStatus      = 'PENDING_PAYMENT' | 'PAID' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED' | 'REFUNDED';
export type PaymentStatus    = 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
export type EscrowStatus     = 'HELD' | 'RELEASED' | 'REFUNDED' | 'DISPUTED';
export type RefundStatus     = 'PENDING' | 'APPROVED' | 'REJECTED' | 'PROCESSED' | 'FAILED';

// ─── Modèle Commande (inclut paiement, séquestre et remboursement) ─────────────
export class Order extends Model {
    // Commande
    public id!: string;
    public clientId!: string;
    public providerId!: string;
    public requestId!: string | null;
    public title!: string;
    public description!: string | null;
    public amount!: number;
    public currency!: string;
    public deadline!: Date | null;
    public status!: OrderStatus;
    public completedAt!: Date | null;

    // Paiement (rempli à l'initialisation)
    public paymentStatus!: PaymentStatus | null;
    public transactionId!: string | null;
    public cinetpayToken!: string | null;
    public paymentUrl!: string | null;
    public paymentMetadata!: object | null;
    public paidAt!: Date | null;

    // Séquestre (rempli après confirmation du paiement)
    public escrowStatus!: EscrowStatus | null;
    public heldAt!: Date | null;
    public releasedAt!: Date | null;
    public releaseReason!: string | null;
    public releaseScheduledAt!: Date | null;

    // Remboursement (rempli si remboursement demandé)
    public refundStatus!: RefundStatus | null;
    public refundAmount!: number | null;
    public refundRequestedBy!: string | null;
    public refundApprovedBy!: string | null;
    public refundApprovedAt!: Date | null;
    public refundProcessedAt!: Date | null;
    public refundRejectionReason!: string | null;

    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Order.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    clientId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'client_id',
        references: { model: 'utilisateurs', key: 'id' }
    },
    providerId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'prestataire_id',
        references: { model: 'prestataires', key: 'id' }
    },
    requestId: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'demande_id'
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'titre'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'description'
    },
    amount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        field: 'montant'
    },
    currency: {
        type: DataTypes.STRING(10),
        defaultValue: 'XOF',
        field: 'devise'
    },
    deadline: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'echeance'
    },
    status: {
        type: DataTypes.ENUM('PENDING_PAYMENT', 'PAID', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'DISPUTED', 'REFUNDED'),
        defaultValue: 'PENDING_PAYMENT',
        field: 'statut'
    },
    completedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'termine_le'
    },

    // ── Paiement ──────────────────────────────────────────────────────────────
    paymentStatus: {
        type: DataTypes.ENUM('PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'),
        allowNull: true,
        field: 'statut_paiement'
    },
    transactionId: {
        type: DataTypes.STRING(255),
        allowNull: true,
        unique: true,
        field: 'id_transaction'
    },
    cinetpayToken: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'jeton_cinetpay'
    },
    paymentUrl: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'url_paiement'
    },
    paymentMetadata: {
        type: DataTypes.JSON,
        allowNull: true,
        field: 'metadonnees_paiement'
    },
    paidAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'paye_le'
    },

    // ── Séquestre ─────────────────────────────────────────────────────────────
    escrowStatus: {
        type: DataTypes.ENUM('HELD', 'RELEASED', 'REFUNDED', 'DISPUTED'),
        allowNull: true,
        field: 'statut_sequestre'
    },
    heldAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'bloque_le'
    },
    releasedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'libere_le'
    },
    releaseReason: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'motif_liberation'
    },
    releaseScheduledAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'liberation_prevue_le'
    },

    // ── Remboursement ─────────────────────────────────────────────────────────
    refundStatus: {
        type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'PROCESSED', 'FAILED'),
        allowNull: true,
        field: 'statut_remboursement'
    },
    refundAmount: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
        field: 'montant_remboursement'
    },
    refundRequestedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'remboursement_demande_par'
    },
    refundApprovedBy: {
        type: DataTypes.UUID,
        allowNull: true,
        field: 'remboursement_approuve_par'
    },
    refundApprovedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'remboursement_approuve_le'
    },
    refundProcessedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        field: 'remboursement_traite_le'
    },
    refundRejectionReason: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'motif_rejet_remboursement'
    }
}, {
    sequelize,
    modelName: 'Order',
    tableName: 'commandes',
    createdAt: 'cree_le',
    updatedAt: 'modifie_le'
});

// ─── Relations ────────────────────────────────────────────────────────────────
Order.belongsTo(User, { foreignKey: 'clientId', as: 'Client' });
Order.belongsTo(Provider, { foreignKey: 'providerId', as: 'Provider' });
User.hasMany(Order, { foreignKey: 'clientId', as: 'Orders' });
Provider.hasMany(Order, { foreignKey: 'providerId', as: 'ReceivedOrders' });
