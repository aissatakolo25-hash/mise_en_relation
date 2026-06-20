import type { Configuration } from '../models/configuration.model';

export interface PasswordPolicy {
    passwordMinLength: number;
    passwordRequireUppercase: boolean;
    passwordRequireLowercase: boolean;
    passwordRequireNumber: boolean;
    passwordRequireSymbol: boolean;
}

export function validatePassword(password: string, policy: PasswordPolicy): string | null {
    if (password.length < policy.passwordMinLength)
        return `Le mot de passe doit contenir au moins ${policy.passwordMinLength} caractères`;
    if (policy.passwordRequireUppercase && !/[A-Z]/.test(password))
        return 'Le mot de passe doit contenir au moins une lettre majuscule';
    if (policy.passwordRequireLowercase && !/[a-z]/.test(password))
        return 'Le mot de passe doit contenir au moins une lettre minuscule';
    if (policy.passwordRequireNumber && !/[0-9]/.test(password))
        return 'Le mot de passe doit contenir au moins un chiffre';
    if (policy.passwordRequireSymbol && !/[^a-zA-Z0-9]/.test(password))
        return 'Le mot de passe doit contenir au moins un symbole (ex: @, #, !, ...)';
    return null;
}

export function toPublicPolicy(settings: Configuration) {
    return {
        minLength: settings.passwordMinLength,
        requireUppercase: settings.passwordRequireUppercase,
        requireLowercase: settings.passwordRequireLowercase,
        requireNumber: settings.passwordRequireNumber,
        requireSymbol: settings.passwordRequireSymbol,
    };
}
