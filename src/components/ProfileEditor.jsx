import React, { useState } from 'react';

export const CATEGORIES = ['Stagiar / Școală Arbitri', 'Liga 4 / Liga 5 (AJF)', 'Liga 3 (Lot C)', 'Liga 2 (Lot B)', 'SuperLiga (Lot A)', 'Arbitru FIFA'];

// Avatarul IFAB Mentor (public/avatar.png), cu fundal transparent
export function Avatar({ name = '', size = 44 }) {
  return (
    <img src="/avatar.png" alt={`Avatar ${name}`} width={size} height={size}
      className="shrink-0 object-contain" style={{ width: size, height: size }} />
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
        <div className="flex justify-center"><Avatar seed={seed} name={name || 'A'} size={128} /></div>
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
