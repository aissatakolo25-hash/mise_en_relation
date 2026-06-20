import { DataTypes, Model } from 'sequelize';
import sequelize from '../database/connection';

export interface NotifPrefsData {
    emailEnabled: boolean;
    notifEmail: string;
    frequency: 'immediate' | 'daily' | 'weekly';
    newUser: boolean;
    newRequest: boolean;
    disputeOpened: boolean;
    refundRequest: boolean;
    paymentFailed: boolean;
    pendingVerification: boolean;
    subscriptionExpired: boolean;
    reportedReview: boolean;
}

const NOTIF_DEFAULTS: NotifPrefsData = {
    emailEnabled: false,
    notifEmail: '',
    frequency: 'immediate',
    newUser: true,
    newRequest: true,
    disputeOpened: true,
    refundRequest: true,
    paymentFailed: true,
    pendingVerification: true,
    subscriptionExpired: false,
    reportedReview: true,
};

// ─── Configuration globale (singleton — toujours id=1) ────────────────────────
export class Configuration extends Model {
    // Politique de mot de passe
    public id!: number;
    public passwordMinLength!: number;
    public passwordRequireUppercase!: boolean;
    public passwordRequireLowercase!: boolean;
    public passwordRequireNumber!: boolean;
    public passwordRequireSymbol!: boolean;

    // Préférences de notifications admin
    public notifPrefs!: NotifPrefsData;
}

Configuration.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        defaultValue: 1,
    },
    passwordMinLength: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 8,
        field: 'longueur_min_mdp',
    },
    passwordRequireUppercase: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'majuscule_requise',
    },
    passwordRequireLowercase: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'minuscule_requise',
    },
    passwordRequireNumber: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        field: 'chiffre_requis',
    },
    passwordRequireSymbol: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        field: 'symbole_requis',
    },
    notifPrefs: {
        type: DataTypes.JSON,
        allowNull: false,
        defaultValue: NOTIF_DEFAULTS,
        field: 'preferences_notif',
    },
}, {
    sequelize,
    modelName: 'Configuration',
    tableName: 'configuration',
    timestamps: false,
});

// ─── Helpers (mêmes signatures que les anciens modèles séparés) ───────────────
export async function getConfiguration(): Promise<Configuration> {
    const [config] = await Configuration.findOrCreate({
        where: { id: 1 },
        defaults: {
            id: 1,
            passwordMinLength: 8,
            passwordRequireUppercase: true,
            passwordRequireLowercase: true,
            passwordRequireNumber: true,
            passwordRequireSymbol: false,
            notifPrefs: NOTIF_DEFAULTS,
        } as any,
    });
    return config;
}

export async function getSettings(): Promise<Configuration> {
    return getConfiguration();
}

export async function getNotifPrefs(): Promise<NotifPrefsData> {
    const config = await getConfiguration();
    return { ...NOTIF_DEFAULTS, ...(config.notifPrefs as any) };
}
