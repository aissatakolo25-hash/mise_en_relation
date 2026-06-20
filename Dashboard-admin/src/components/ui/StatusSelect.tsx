import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';

interface StatusOption {
  value: string;
  label: string;
  cls: string; // classes Tailwind pour le badge
}

interface Props {
  current: string;
  options: StatusOption[];
  onSave: (newStatus: string) => Promise<void>;
}

const StatusSelect = ({ current, options, onSave }: Props) => {
  const [value, setValue]     = useState(current);
  const [saving, setSaving]   = useState(false);
  const [open, setOpen]       = useState(false);

  const currentOpt = options.find(o => o.value === value) ?? { label: value, cls: 'bg-slate-100 text-slate-500', value };

  const handleSelect = async (newVal: string) => {
    if (newVal === value) { setOpen(false); return; }
    setSaving(true);
    setOpen(false);
    try {
      await onSave(newVal);
      setValue(newVal);
    } catch {
      // restaure l'ancienne valeur en cas d'erreur (le toast est géré par le parent)
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="relative inline-block">
      <button
        onClick={() => setOpen(o => !o)}
        disabled={saving}
        className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-all
          ${currentOpt.cls}
          ${saving ? 'opacity-60 cursor-wait' : 'cursor-pointer hover:opacity-80 hover:ring-2 hover:ring-current/20'}`}
        title="Cliquer pour changer le statut"
      >
        {saving
          ? <Loader2 size={10} className="animate-spin" />
          : <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
        }
        {currentOpt.label}
        {!saving && (
          <svg className="w-3 h-3 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
          </svg>
        )}
      </button>

      {open && (
        <>
          {/* Overlay pour fermer en cliquant ailleurs */}
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute z-50 mt-1 left-0 bg-white rounded-xl shadow-xl border border-slate-100 overflow-hidden min-w-[160px]">
            {options.map(opt => (
              <button
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={`w-full text-left px-3 py-2 text-xs font-bold flex items-center gap-2 transition-colors
                  ${opt.value === value ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
              >
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${opt.cls}`}>
                  {opt.value === value && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default StatusSelect;
