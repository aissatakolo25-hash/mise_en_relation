import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';

export class Message extends Model {
    public id!: string;
    public conversationId!: string;
    public senderId!: string;
    public content!: string;
    public isRead!: boolean;
    public readonly createdAt!: Date;
}

Message.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    conversationId: {
        type: DataTypes.UUID, allowNull: false, field: 'conversation_id',
        references: { model: 'conversations', key: 'id' },
    },
    senderId: {
        type: DataTypes.UUID, allowNull: false, field: 'sender_id',
        references: { model: 'utilisateurs', key: 'id' },
    },
    content: { type: DataTypes.TEXT, allowNull: false, field: 'content' },
    isRead: { type: DataTypes.BOOLEAN, defaultValue: false, field: 'is_read' },
}, {
    sequelize,
    modelName: 'Message',
    tableName: 'messages',
    updatedAt: false,
    createdAt: 'created_at',
});
