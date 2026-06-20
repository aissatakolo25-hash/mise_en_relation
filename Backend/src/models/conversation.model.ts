import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';

export class Conversation extends Model {
    public id!: string;
    public clientId!: string;
    public providerId!: string;
    public lastMessageAt!: Date | null;
}

Conversation.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    clientId: {
        type: DataTypes.UUID, allowNull: false, field: 'client_id',
        references: { model: 'utilisateurs', key: 'id' },
    },
    providerId: {
        type: DataTypes.UUID, allowNull: false, field: 'provider_id',
        references: { model: 'utilisateurs', key: 'id' },
    },
    lastMessageAt: { type: DataTypes.DATE, allowNull: true, field: 'last_message_at' },
}, {
    sequelize,
    modelName: 'Conversation',
    tableName: 'conversations',
    createdAt: 'created_at',
    updatedAt: false,
    indexes: [{ unique: true, fields: ['clientId', 'providerId'] }],
});
