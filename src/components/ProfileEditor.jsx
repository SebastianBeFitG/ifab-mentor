import React, { useState } from 'react';

export const CATEGORIES = ['Stagiar / Școală Arbitri', 'Liga 4 / Liga 5 (AJF)', 'Liga 3 (Lot C)', 'Liga 2 (Lot B)', 'SuperLiga (Lot A)', 'Arbitru FIFA'];

// Avatar original IFAB Mentor: culoarea diferă de la profil la profil
export function Avatar({ seed = '', name = 'A', size = 36 }) {
  const hue = [...seed].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0" role="img" aria-label={`Avatar ${name}`}>
      <circle cx="32" cy="32" r="32" fill={`hsl(${hue} 45% 18%)`} />
      <path d="M32 7l21 7v17c0 13-9 22-21 27C20 53 11 44 11 31V14z" fill="#0F172A" stroke="#F5B800" strokeWidth="3" />
      <text x="32" y="37" textAnchor="middle" fontSize="19" fontWeight="900" fill="#fff">{initials}</text>
      <rect x="23" y="42" width="7" height="10" rx="1" fill="#FACC15" transform="rotate(-10 26 47)" />
      <rect x="34" y="42" width="7" height="10" rx="1" fill="#DC2626" transform="rotate(10 38 47)" />
    </svg>
  );
}

export default function ProfileEditor({ profile, seed, onSave, onClose }) {
  const [name, setName] = useState(profile?.full_name || '');
  const [category, setCategory] = useState(CATEGORIES.find(c => c.slice(0, 6) === String(profile?.category).slice(0, 6)) || CATEGORIES[0]);
  const [busy, setBusy] = useState(false);
  const input = 'w-full p-3 rounded-xl border border-slate-300 bg-white text-sm';
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
      <form className="w-full max-w-sm bg-white rounded-2xl p-6 space-y-3"
        onSubmit={async e => { e.preventDefault(); setBusy(true); if (await onSave({ full_name: name.trim(), category })) onClose(); else setBusy(false); }}>
        <div className="flex justify-center"><Avatar seed={seed} name={name || 'A'} size={96} /></div>
        <h3 className="font-black text-center">Editează profilul</h3>
        <input required value={name} onChange={e => setName(e.target.value)} placeholder="Nume complet" className={input} />
        <select value={category} onChange={e => setCategory(e.target.value)} className={input} aria-label="Categorie">
          {CATEGORIES.map(c => <option key={c}>{c}</option>)}
        </select>
        <button disabled={busy} className="w-full py-3 rounded-xl bg-[#F5B800] font-black text-sm">Salvează</button>
        <button type="button" onClick={onClose} className="w-full py-2 text-sm font-bold text-slate-500">Anulează</button>
      </form>
    </div>
  );
}
