import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';
import { User } from './user.model';

export type NotificationType =
    | 'PAYMENT_SUCCESS'
    | 'PAYMENT_FAILED'
    | 'ORDER_CREATED'
    | 'ORDER_ACCEPTED'
    | 'ORDER_COMPLETED'
    | 'ORDER_CANCELLED'
    | 'ESCROW_HELD'
    | 'ESCROW_RELEASED'
    | 'ESCROW_REFUNDED'
    | 'DISPUTE_OPENED'
    | 'DISPUTE_RESOLVED'
    | 'REFUND_REQUESTED'
    | 'REFUND_APPROVED'
    | 'REFUND_REJECTED'
    | 'PROVIDER_REGISTERED'
    | 'GENERAL';

// ─── Modèle Notification ──────────────────────────────────────────────────────
export class Notification extends Model {
    public id!: string;
    public userId!: string;
    public type!: NotificationType;
    public title!: string;
    public message!: string;
    public data!: object | null;
    public isRead!: boolean;
    public readonly createdAt!: Date;
    public readonly updatedAt!: Date;
}

Notification.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id'
    },
    type: {
        type: DataTypes.STRING(50),
        allowNull: false,
        field: 'type'
    },
    title: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'title'
    },
    message: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: 'message'
    },
    data: {
        type: DataTypes.JSON,
        allowNull: true,
        field: 'data'
    },
    isRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'is_read'
    }
}, {
    sequelize,
    modelName: 'Notification',
    tableName: 'notifications',
    createdAt: 'created_at',
    updatedAt: 'updated_at'
});

Notification.belongsTo(User, { foreignKey: 'userId', as: 'User' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'Notifications' });
