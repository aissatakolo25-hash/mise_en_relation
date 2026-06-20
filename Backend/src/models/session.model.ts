import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';
import { User } from './user.model';

// ─── Modèle Session (Refresh Tokens) ─────────────────────────────────────────
export class Session extends Model {
    public id!: string;
    public userId!: string;
    public refreshTokenHash!: string;
    public expiresAt!: Date;
    public userAgent!: string | null;
    public ipAddress!: string | null;
}

Session.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'user_id',
        references: { model: 'utilisateurs', key: 'id' },
        onDelete: 'CASCADE',
    },
    refreshTokenHash: {
        type: DataTypes.STRING(64),
        allowNull: false,
        field: 'refresh_token_hash',
    },
    expiresAt: {
        type: DataTypes.DATE,
        allowNull: false,
        field: 'expires_at',
    },
    userAgent: {
        type: DataTypes.STRING(512),
        allowNull: true,
        field: 'user_agent',
    },
    ipAddress: {
        type: DataTypes.STRING(45),
        allowNull: true,
        field: 'ip_address',
    },
}, {
    sequelize,
    modelName: 'Session',
    tableName: 'sessions',
    createdAt: 'cree_le',
    updatedAt: false,
});

User.hasMany(Session, { foreignKey: 'userId', onDelete: 'CASCADE' });
Session.belongsTo(User, { foreignKey: 'userId' });
// ─── Fin Modèle Session ───────────────────────────────────────────────────────
