import React, { useEffect, useState } from 'react';

// [cheie, nume, emoji, 10 praguri]
const CATS = [
  ['tests', 'Teste susținute', '📝', [1, 3, 6, 10, 20, 35, 55, 80, 120, 200]],
  ['passed', 'Teste promovate', '✅', [1, 2, 4, 8, 15, 25, 40, 60, 90, 150]],
  ['correct', 'Răspunsuri corecte', '🎯', [10, 40, 100, 200, 350, 600, 900, 1400, 2000, 3000]],
  ['great', 'Teste de elită (18+)', '⭐', [1, 2, 3, 5, 8, 12, 18, 26, 38, 60]],
  ['perfect', 'Scor perfect 20/20', '💎', [1, 2, 3, 4, 6, 9, 13, 18, 25, 40]],
  ['lessons', 'Lecții finalizate', '📘', [1, 3, 5, 8, 12, 16, 20, 25, 30, 40]],
  ['matches', 'Meciuri arbitrate', '⚽', [1, 3, 6, 10, 15, 25, 40, 60, 90, 150]],
  ['chat', 'Mesaje în comunitate', '💬', [1, 5, 15, 30, 60, 100, 175, 300, 500, 800]],
  ['days', 'Zile de activitate', '🔥', [1, 3, 7, 14, 30, 60, 100, 150, 250, 365]],
  ['xp', 'Experiență (XP)', '🏆', [100, 250, 500, 850, 1500, 2500, 4000, 6000, 9000, 15000]]
];
const RANKS = ['Bronz I', 'Bronz II', 'Argint I', 'Argint II', 'Aur I', 'Aur II', 'Platină', 'Diamant', 'Maestru', 'Legendă'];
const sec = d => String(Math.floor(new Date(d).getTime() / 1000));

// Contoare pe viață: fiecare element se numără o singură dată, chiar dacă apoi se șterge din baza de date
function collect(old, { history, matches, messages, completed, xp }) {
  const total = { ...old.total };
  const seen = { ...old.seen };
  let changed = false;
  const add = (key, id, amounts) => {
    const list = seen[key] || [];
    if (list.includes(id)) return;
    seen[key] = [...list, id].slice(-600);
    Object.entries(amounts).forEach(([k, v]) => { total[k] = (total[k] || 0) + v; });
    changed = true;
  };
  history.forEach(h => add('t', sec(h.completed_at), {
    tests: 1, passed: h.passed ? 1 : 0, correct: h.score, great: h.score >= 18 ? 1 : 0, perfect: h.score === 20 ? 1 : 0
  }));
  matches.forEach(m => add('m', String(m.id || `${m.match_date}|${m.match_title}`), { matches: 1 }));
  messages.forEach(m => add('c', sec(m.created_at), { chat: 1 }));
  add('d', new Date().toDateString(), { days: 1 });
  [['lessons', completed], ['xp', xp]].forEach(([k, v]) => {
    if (v > (total[k] || 0)) { total[k] = v; changed = true; }
  });
  return { total, seen, changed };
}

export default function Awards({ show, ready, isAdmin, saved, onSave, ...data }) {
  const [cat, setCat] = useState(0);
  const { total, seen, changed } = collect(saved || {}, data);

  useEffect(() => {
    if (ready && !isAdmin && changed) onSave({ total, seen });
  });

  if (!show) return null;

  const value = k => total[k] || 0;
  const level = isAdmin ? 100 : CATS.reduce((n, [k, , , tiers]) => n + tiers.filter(t => value(k) >= t).length, 0);
  const [key, name, icon, tiers] = CATS[cat];

  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 mb-6 min-w-0">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <h3 className="font-black text-lg text-slate-900">Nivel {level}{level === 100 && ' • MAXIM 👑'}</h3>
        <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100">{level} / 100 premii</span>
      </div>
      <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full bg-amber-400 transition-all duration-700" style={{ width: `${level}%` }} />
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {CATS.map((c, i) => (
          <button key={c[0]} type="button" onClick={() => setCat(i)}
            className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${i === cat ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}>
            {c[2]} {c[1]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {tiers.map((t, i) => {
          const done = isAdmin || value(key) >= t;
          return (
            <div key={t} className={`p-3 rounded-2xl border-2 text-center min-w-0 transition hover:-translate-y-1 ${done ? 'border-amber-400 bg-amber-50' : 'border-slate-200'}`}>
              <div className={`text-3xl ${done ? '' : 'grayscale opacity-40'}`}>{icon}</div>
              <div className="text-xs font-black mt-1">{RANKS[i]}</div>
              <div className="text-[11px] text-slate-500">{name}: {t}</div>
              <div className="h-1.5 mt-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-green-600" style={{ width: `${done ? 100 : (value(key) / t) * 100}%` }} />
              </div>
              <div className="text-[10px] font-bold mt-1">{done ? 'OBȚINUT' : `${value(key)} / ${t}`}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
