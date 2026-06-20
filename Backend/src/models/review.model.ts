import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';
import { User } from './user.model';
import { Provider } from './provider.model';

// ─── Modèle Avis Client ───────────────────────────────────────────────────────
export class Review extends Model {
    public id!: string;
    public clientId!: string;
    public providerId!: string;
    public rating!: number;
    public comment!: string;
    public visible!: boolean;
}

Review.init({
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
    rating: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: { min: 1, max: 5 },
        field: 'note'
    },
    comment: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'commentaire'
    },
    visible: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'visible'
    }
}, {
    sequelize,
    modelName: 'Review',
    tableName: 'avis',
    createdAt: 'cree_le',
    updatedAt: 'modifie_le'
});
// ─── Fin Modèle Avis Client ───────────────────────────────────────────────────

// ─── Relations Avis ───────────────────────────────────────────────────────────
Review.belongsTo(User, { as: 'client', foreignKey: 'clientId' });
Review.belongsTo(Provider, { foreignKey: 'providerId' });
Provider.hasMany(Review, { foreignKey: 'providerId' });
// ─── Fin Relations Avis ───────────────────────────────────────────────────────
