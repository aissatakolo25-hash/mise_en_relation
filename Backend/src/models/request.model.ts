import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';
import { User } from './user.model';
import { Provider } from './provider.model';

export class Request extends Model {
    public id!: string;
    public clientId!: string;
    public providerId!: string;
    public titre!: string;
    public description!: string;
    public budget?: number;
    public delai?: string;
    public status!: 'PENDING' | 'ACCEPTED' | 'REJECTED';
    public preferredProvider!: boolean;
    public metadata?: Record<string, string> | null;
}

Request.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        field: 'id'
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
    titre: {
        type: DataTypes.STRING(255),
        allowNull: false,
        field: 'titre'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: false,
        field: 'description'
    },
    budget: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: true,
        field: 'budget'
    },
    delai: {
        type: DataTypes.DATEONLY,
        allowNull: true,
        field: 'delai'
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'ACCEPTED', 'REJECTED'),
        defaultValue: 'PENDING',
        field: 'statut'
    },
    preferredProvider: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'prestataire_prefere'
    },
    metadata: {
        type: DataTypes.JSON,
        allowNull: true,
        field: 'metadata'
    }
}, {
    sequelize,
    modelName: 'Request',
    tableName: 'demandes',
    createdAt: 'cree_le',
    updatedAt: 'modifie_le'
});

Request.belongsTo(User, { as: 'client', foreignKey: 'clientId' });
Request.belongsTo(Provider, { foreignKey: 'providerId' });
