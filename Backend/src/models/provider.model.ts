import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';
import { User } from './user.model';

// ─── Modèle Prestataire ───────────────────────────────────────────────────────
export class Provider extends Model {
    public id!: string;
    public userId!: string;
    public firstName!: string;
    public lastName!: string;
    public neighborhood!: string;
    public city!: string | null;
    public domain!: string;
    public description!: string;
    public certificationPhoto!: string;
    public averageRating!: number;
    public satisfiedClientsCount!: number;
    public hourlyRate!: number;
    public isVerified!: boolean;
    public isPremium!: boolean;
    public isSuspended!: boolean;
    public avatar!: string;
    public mobileMoneyNumber!: string | null;
    public mobileMoneyOperator!: string | null;
}

Provider.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        field: 'id'
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false,
        field: 'utilisateur_id',
        references: { model: 'utilisateurs', key: 'id' }
    },
    firstName: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: '',
        field: 'prenom'
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: false,
        defaultValue: '',
        field: 'nom'
    },
    neighborhood: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '',
        field: 'quartier'
    },
    city: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
        field: 'ville'
    },
    domain: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '',
        field: 'domaine'
    },
    description: {
        type: DataTypes.TEXT,
        allowNull: true,
        field: 'description'
    },
    certificationPhoto: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'photo_certification'
    },
    averageRating: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
        field: 'note_moyenne'
    },
    satisfiedClientsCount: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
        field: 'nombre_clients'
    },
    hourlyRate: {
        type: DataTypes.FLOAT,
        defaultValue: 0,
        field: 'tarif_horaire'
    },
    isVerified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'est_verifie'
    },
    isPremium: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'est_premium'
    },
    isSuspended: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        field: 'est_suspendu'
    },
    avatar: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'avatar'
    },
    mobileMoneyNumber: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'numero_mobile_money'
    },
    mobileMoneyOperator: {
        type: DataTypes.STRING,
        allowNull: true,
        field: 'operateur_mobile_money'
    }
}, {
    sequelize,
    modelName: 'Provider',
    tableName: 'prestataires',
    createdAt: 'cree_le',
    updatedAt: 'modifie_le'
});
// ─── Fin Modèle Prestataire ───────────────────────────────────────────────────

// ─── Relations Prestataire ────────────────────────────────────────────────────
Provider.belongsTo(User, { foreignKey: 'userId' });
User.hasOne(Provider, { foreignKey: 'userId' });
// ─── Fin Relations Prestataire ────────────────────────────────────────────────
