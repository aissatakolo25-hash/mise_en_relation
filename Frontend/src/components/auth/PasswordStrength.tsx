import { useMemo } from 'react';
import { Check, X } from 'lucide-react';

export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumber: boolean;
  requireSymbol: boolean;
}

interface Rule {
  label: string;
  ok: boolean;
}

interface Props {
  password: string;
  policy: PasswordPolicy;
}

function getRules(password: string, policy: PasswordPolicy): Rule[] {
  const rules: Rule[] = [
    { label: `Au moins ${policy.minLength} caractères`, ok: password.length >= policy.minLength },
  ];
  if (policy.requireUppercase)
    rules.push({ label: 'Une lettre majuscule (A–Z)', ok: /[A-Z]/.test(password) });
  if (policy.requireLowercase)
    rules.push({ label: 'Une lettre minuscule (a–z)', ok: /[a-z]/.test(password) });
  if (policy.requireNumber)
    rules.push({ label: 'Un chiffre (0–9)', ok: /[0-9]/.test(password) });
  if (policy.requireSymbol)
    rules.push({ label: 'Un symbole (@, #, !, ...)', ok: /[^a-zA-Z0-9]/.test(password) });
  return rules;
}

const STRENGTH_LABELS = ['', 'Très faible', 'Faible', 'Moyen', 'Fort', 'Très fort'];
const STRENGTH_COLORS = ['', 'bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-blue-500', 'bg-green-500'];
const STRENGTH_TEXT   = ['', 'text-red-500', 'text-orange-400', 'text-yellow-500', 'text-blue-500', 'text-green-500'];

function getStrength(password: string, policy: PasswordPolicy): number {
  if (!password) return 0;
  const rules = getRules(password, policy);
  const passed = rules.filter(r => r.ok).length;
  return Math.round((passed / rules.length) * 4) + (password.length >= 12 ? 1 : 0);
}

const PasswordStrength = ({ password, policy }: Props) => {
  const rules = useMemo(() => getRules(password, policy), [password, policy]);
  const raw   = useMemo(() => getStrength(password, policy), [password, policy]);
  const level = Math.min(raw, 5);

  return (
    <div className="mt-3 space-y-2">
      {/* Barres de force — uniquement si l'utilisateur a commencé à taper */}
      {password.length > 0 && (
        <div className="flex items-center gap-2">
          <div className="flex gap-1 flex-1">
            {[1, 2, 3, 4, 5].map(i => (
              <div
                key={i}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  i <= level ? STRENGTH_COLORS[level] : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
          <span className={`text-xs font-bold whitespace-nowrap ${STRENGTH_TEXT[level]}`}>
            {STRENGTH_LABELS[level]}
          </span>
        </div>
      )}

      {/* Checklist des règles — toujours visible */}
      <div className="grid grid-cols-1 gap-1">
        {rules.map(rule => (
          <div key={rule.label} className="flex items-center gap-2">
            <div className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 transition-colors ${
              rule.ok ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'
            }`}>
              {rule.ok
                ? <Check size={10} strokeWidth={3} />
                : <X size={10} strokeWidth={3} />
              }
            </div>
            <span className={`text-xs transition-colors ${rule.ok ? 'text-green-700 font-medium' : 'text-slate-400'}`}>
              {rule.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordStrength;
