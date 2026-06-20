import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';

// ─── Modèle Utilisateur ───────────────────────────────────────────────────────
export class User extends Model {
    public id!: string;
    public email!: string;
    public password!: string;
    public role!: 'CLIENT' | 'PROVIDER' | 'ADMIN';
    public firstName!: string;
    public lastName!: string;
    public phone!: string | null;
    public isSuspended!: boolean;
}

User.init({
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
        field: 'id'
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
        validate: { isEmail: true },
        field: 'email'
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false,
        field: 'mot_de_passe'
    },
    role: {
        type: DataTypes.ENUM('CLIENT', 'PROVIDER', 'ADMIN'),
        allowNull: false,
        defaultValue: 'CLIENT',
        field: 'role'
    },
    firstName: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '',
        field: 'prenom'
    },
    lastName: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: '',
        field: 'nom'
    },
    phone: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: null,
        field: 'telephone'
    },
    isSuspended: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'est_suspendu'
    }
}, {
    sequelize,
    modelName: 'User',
    tableName: 'utilisateurs',
    createdAt: 'cree_le',
    updatedAt: 'modifie_le'
});
// ─── Fin Modèle Utilisateur ───────────────────────────────────────────────────
