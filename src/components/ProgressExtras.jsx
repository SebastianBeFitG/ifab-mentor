import React, { useEffect } from 'react';

// Pragurile XP sunt orientative; le poți schimba aici
const STAGES = [['Județean', 100], ['Municipal', 250], ['Regional', 500], ['L2', 850], ['L1', 1500]];
const TWO_MONTHS = 60 * 24 * 60 * 60 * 1000;

export default function ProgressExtras({ show, ready, history, xp, saved, onSave }) {
  const reached = STAGES.filter(s => xp >= s[1]).length;
  const stage = Math.max(saved, reached);

  // Etapa cea mai înaltă se salvează în profil și nu mai scade niciodată
  useEffect(() => {
    if (ready && reached > saved) onSave(reached);
  }, [ready, reached, saved]);

  if (!show) return null;

  const tests = history
    .filter(h => Date.now() - new Date(h.completed_at).getTime() <= TWO_MONTHS)
    .sort((a, b) => new Date(a.completed_at) - new Date(b.completed_at));
  const pts = tests.map((h, i) => ({
    x: tests.length === 1 ? 300 : 45 + (i * 520) / (tests.length - 1),
    y: 170 - (h.score / 20) * 150,
    pct: h.score * 5,
    date: new Date(h.completed_at).toLocaleDateString('ro-RO', { day: '2-digit', month: 'short' })
  }));
  const line = pts.map(p => `${p.x},${p.y}`).join(' ');
  const last = pts[pts.length - 1];
  const card = 'bg-white p-5 rounded-2xl border border-slate-200 min-w-0';

  return (
    <div className="space-y-6 mb-6">
      <style>{`
        @keyframes pgDraw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
        .pg-line { stroke-dasharray: 1; animation: pgDraw 1.2s ease-out }
        @media (prefers-reduced-motion: reduce) { .pg-line { animation: none } }
      `}</style>
      <div className={card}>
        <h3 className="font-black text-slate-900">Evoluția scorului la teste</h3>
        <p className="text-xs text-slate-500 mb-2">Ultimele 2 luni</p>
        {!pts.length ? <p className="text-sm text-slate-500">Dă primul test ca să apară graficul.</p> : (
          <svg viewBox="0 0 600 200" className="w-full h-auto" role="img" aria-label={`Ultimul scor ${last.pct}%`}>
            {[0, 25, 50, 75, 100].map(v => (
              <g key={v}>
                <line x1="40" x2="580" y1={170 - v * 1.5} y2={170 - v * 1.5} stroke="#E5E7EB" />
                <text x="0" y={174 - v * 1.5} fontSize="11" fill="#64748B">{v}%</text>
              </g>
            ))}
            <polygon points={`${pts[0].x},170 ${line} ${last.x},170`} fill="#FBBF24" opacity="0.18" />
            <polyline key={line} className="pg-line" pathLength="1" points={line} fill="none" stroke="#F5B800" strokeWidth="3" />
            {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r="4" fill="#F5B800"><title>{p.date}: {p.pct}%</title></circle>)}
            <text x={last.x} y={last.y - 9} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#0F172A">{last.pct}%</text>
            <text x="45" y="192" fontSize="11" fill="#64748B">{pts[0].date}</text>
            {pts.length > 1 && <text x="565" y="192" textAnchor="end" fontSize="11" fill="#64748B">{last.date}</text>}
          </svg>
        )}
      </div>
      <div className={card}>
        <h3 className="font-black text-slate-900 mb-4">Parcursul carierei</h3>
        <div className="flex">
          {STAGES.map(([name, need], i) => {
            const done = i < stage;
            const current = i === stage;
            return (
              <div key={name} className="flex-1 text-center relative min-w-0">
                {i > 0 && <div className={`absolute top-4 right-1/2 w-full h-1 ${i <= stage ? 'bg-green-500' : 'bg-slate-200'}`} />}
                <div className={`relative mx-auto w-9 h-9 rounded-full flex items-center justify-center font-black border-2 ${done ? 'bg-green-600 border-green-600 text-white' : current ? 'bg-white border-amber-400 animate-pulse' : 'bg-white border-slate-200 text-slate-400'}`}>
                  {done ? '✓' : i + 1}
                </div>
                <div className="text-xs font-bold mt-2">{name}</div>
                <div className="text-[10px] text-slate-500">{done ? 'atins' : `${need} XP`}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
