import React, { useState } from 'react';
import { CATEGORIES } from './ProfileEditor';

export const DEMO = {
  updated_at: '2027-01-02', threshold: 75,
  months: ['Aug', 'Sep', 'Oct', 'Noi', 'Dec', 'Ian'],
  trend: { Fizic: [62, 64, 67, 70, 72, 74], Regulament: [68, 70, 69, 74, 77, 80], Evaluări: [60, 63, 66, 65, 70, 71] },
  pillars: { physical: 72, laws: 78, decisions: 64, consistency: 70 },
  radar: { Fizic: 72, Regulament: 78, Decizii: 64, Disciplină: 69, Poziționare: 61, Consecvență: 70 },
  benchmark: { category: 66, promoted: 79 },
  errors: [['Faze în careu', 3, 2, 5], ['Faulturi tactice', 2, 4, 3], ['Cartonașe', 1, 2, 4], ['Poziționare', 4, 3, 2]],
  incidents: [['Fault tactic', 'Contraatac oprit, fără cartonaș', 2.4], ['Poziționare', 'Unghi blocat la duel în careu', 1.9], ['Henț', 'Ezitare la braț desprins de corp', 3.1]],
  priorities: [['Acuratețe la faze video', '30 de clipuri pe săptămână, 80% corecte', 3, 40], ['Poziționare în careu', 'Diagonală largă, analiză la 2 meciuri', 4, 25], ['Yo-Yo și sprint', '2 sesiuni de intervale pe săptămână', 2, 60]]
};
const WEIGHTS = { physical: ['Condiție fizică', 0.3], laws: ['Regulament IFAB', 0.3], decisions: ['Decizii și video', 0.3], consistency: ['Consecvență', 0.1] };
const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
const color = (v, t) => (v >= t ? '#16A34A' : v >= t - 10 ? '#D97706' : '#DC2626');
const card = 'bg-slate-900 border border-slate-700 rounded-2xl p-4 min-w-0 break-inside-avoid';

export default function PromotionReport({ profile, history }) {
  const d = { ...DEMO, ...(profile?.user_notes?.report_data || {}) };
  const isDemo = !profile?.user_notes?.report_data;
  const [boost, setBoost] = useState({ physical: 0, decisions: 0 });
  const [days, setDays] = useState(30);

  const pillars = { ...d.pillars };
  if (history.length) pillars.laws = avg(history.map(h => h.score * 5)); // scor real din testele tale
  const score = p => Math.round(Object.entries(WEIGHTS).reduce((s, [k, [, w]]) => s + p[k] * w, 0));
  const now = score(pillars);
  const sim = score({ ...pillars, physical: Math.min(100, pillars.physical + boost.physical), decisions: Math.min(100, pillars.decisions + boost.decisions) });
  const ranked = Object.keys(WEIGHTS).sort((a, b) => pillars[b] - pillars[a]);
  const level = Math.max(0, CATEGORIES.findIndex(c => c.slice(0, 6) === String(profile?.category).slice(0, 6)));
  const target = CATEGORIES[level + 1] || 'Menținere FIFA';

  const axes = Object.entries(d.radar);
  const pt = (v, i) => { const a = (Math.PI * 2 * i) / axes.length - Math.PI / 2; return `${150 + Math.cos(a) * v},${120 + Math.sin(a) * v}`; };
  const xy = (v, i) => `${30 + i * (360 / Math.max(d.months.length - 1, 1))},${170 - v * 1.6}`;
  const colors = ['#38BDF8', '#A78BFA', '#F472B6'];

  const print = () => {
    document.body.classList.add('print-report');
    window.addEventListener('afterprint', () => document.body.classList.remove('print-report'), { once: true });
    window.print();
  };

  return (
    <div id="promo-report" className="bg-slate-950 text-slate-100 rounded-3xl p-4 sm:p-6 space-y-4 tabular-nums">
      <style>{`@media print { body.print-report * { visibility: hidden } body.print-report #promo-report, body.print-report #promo-report * { visibility: visible; -webkit-print-color-adjust: exact; print-color-adjust: exact } body.print-report #promo-report { position: absolute; left: 0; top: 0; width: 100% } }`}</style>
      <div className="flex flex-wrap justify-between gap-2">
        <div>
          <span className="text-[11px] font-black px-2 py-1 rounded-full bg-amber-400 text-slate-950">★ Exclusiv Premium</span>
          <h3 className="text-xl font-black mt-2">Raport de Promovare • {profile?.full_name || 'Arbitru'}</h3>
          <p className="text-sm text-slate-400">{CATEGORIES[level]} → {target} • actualizat {new Date(d.updated_at).toLocaleDateString('ro-RO')}</p>
        </div>
        <button type="button" onClick={print} className="self-start px-4 py-2 rounded-xl bg-white text-slate-950 text-xs font-black print:hidden">Descarcă Raport PDF</button>
      </div>
      {isDemo && <p className="text-xs p-2 rounded-lg border border-amber-500 text-amber-300">Date demonstrative: fizic, video, evaluări și benchmark nu sunt rezultatele tale.</p>}
      <p className="text-sm">Scorul tău estimat este <b>{now}/100</b>, {now >= d.threshold ? 'peste' : `cu ${d.threshold - now} puncte sub`} pragul de {d.threshold}. Punct forte: <b>{WEIGHTS[ranked[0]][0]}</b>. De îmbunătățit: <b>{WEIGHTS[ranked[3]][0]}</b>.</p>

      <div className="grid md:grid-cols-2 gap-4">
        <div className={card}>
          <h4 className="font-black text-sm">Indice de pregătire</h4>
          <div className="text-5xl font-black my-2" style={{ color: color(now, d.threshold) }}>{now}</div>
          <div className="relative h-3 bg-slate-800 rounded-full">
            <div className="h-3 rounded-full" style={{ width: `${now}%`, background: color(now, d.threshold) }} />
            <div className="absolute -top-1 h-5 w-0.5 bg-white" style={{ left: `${d.threshold}%` }} title={`Prag ${d.threshold}`} />
          </div>
          {Object.entries(WEIGHTS).map(([k, [label, w]]) => (
            <div key={k} className="flex justify-between text-xs mt-2"><span>{label} ({w * 100}%)</span><b style={{ color: color(pillars[k], d.threshold) }}>{pillars[k]}</b></div>
          ))}
        </div>
        <div className={card}>
          <h4 className="font-black text-sm">Ce-ar fi dacă</h4>
          {[['physical', 'Test fizic'], ['decisions', 'Acuratețe video']].map(([k, label]) => (
            <label key={k} className="block text-xs mt-3">{label}: +{boost[k]}
              <input type="range" min="0" max="20" value={boost[k]} onChange={e => setBoost({ ...boost, [k]: Number(e.target.value) })} className="w-full accent-green-500" />
            </label>
          ))}
          <div className="text-4xl font-black mt-3" style={{ color: color(sim, d.threshold) }}>{sim} <span className="text-sm text-slate-400">(+{sim - now})</span></div>
          <div className="text-xs mt-3 flex flex-wrap items-center gap-2">
            <select value={days} onChange={e => setDays(Number(e.target.value))} className="bg-slate-800 rounded-lg p-1" aria-label="Perioada">
              <option value={30}>Ultimele 30 zile</option><option value={90}>Ultimele 90 zile</option>
            </select>
            {Object.entries(d.trend).map(([n, v]) => { const m = days / 30; const diff = v[v.length - 1] - v[Math.max(0, v.length - 1 - m)]; return <span key={n}>{n}: <b className={diff >= 0 ? 'text-green-400' : 'text-red-400'}>{diff >= 0 ? '+' : ''}{diff}</b></span>; })}
          </div>
        </div>
        <div className={card}>
          <h4 className="font-black text-sm">Evoluție ({d.months.length} luni)</h4>
          <svg viewBox="0 0 400 190" className="w-full">
            <line x1="30" x2="390" y1={170 - d.threshold * 1.6} y2={170 - d.threshold * 1.6} stroke="#FBBF24" strokeDasharray="5 4" />
            {Object.entries(d.trend).map(([n, v], s) => (
              <g key={n}>
                <polyline points={v.map(xy).join(' ')} fill="none" stroke={colors[s]} strokeWidth="2.5" />
                {v.map((x, i) => { const [cx, cy] = xy(x, i).split(','); return <circle key={i} cx={cx} cy={cy} r="3.5" fill={colors[s]}><title>{n}, {d.months[i]}: {x}</title></circle>; })}
              </g>
            ))}
            {d.months.map((m, i) => <text key={m} x={xy(0, i).split(',')[0]} y="186" fontSize="11" fill="#94A3B8" textAnchor="middle">{m}</text>)}
          </svg>
          <div className="flex gap-3 text-xs">{Object.keys(d.trend).map((n, i) => <span key={n} style={{ color: colors[i] }}>● {n}</span>)}</div>
        </div>
        <div className={card}>
          <h4 className="font-black text-sm">Profil pe 6 axe</h4>
          <svg viewBox="0 0 300 240" className="w-full max-h-56">
            <polygon points={axes.map((_, i) => pt(85, i)).join(' ')} fill="none" stroke="#334155" />
            <polygon points={axes.map(([, v], i) => pt(v * 0.85, i)).join(' ')} fill="#22C55E44" stroke="#22C55E" strokeWidth="2" />
            {axes.map(([n, v], i) => { const [x, y] = pt(104, i).split(','); return <text key={n} x={x} y={y} fontSize="10" fill="#CBD5E1" textAnchor="middle">{n} {v}</text>; })}
          </svg>
        </div>
        <div className={card}>
          <h4 className="font-black text-sm">Benchmark anonim pe eșalon</h4>
          {[['Tu', now], ['Media categoriei', d.benchmark.category], ['Profil promovat', d.benchmark.promoted]].map(([n, v]) => (
            <div key={n} className="mt-3 text-xs"><div className="flex justify-between"><span>{n}</span><b>{v}</b></div><div className="h-2 bg-slate-800 rounded-full"><div className="h-2 rounded-full bg-sky-400" style={{ width: `${v}%` }} /></div></div>
          ))}
        </div>
        <div className={card}>
          <h4 className="font-black text-sm mb-2">Erori pe minute</h4>
          <div className="grid grid-cols-4 gap-1 text-[11px] items-center">
            <span /><span>0–30</span><span>31–60</span><span>61–90</span>
            {d.errors.map(([n, ...v]) => (
              <React.Fragment key={n}><span>{n}</span>{v.map((x, i) => <span key={i} title={`${n}: ${x} erori`} className="text-center rounded py-1 font-bold" style={{ background: `rgba(220,38,38,${x / 6})` }}>{x}</span>)}</React.Fragment>
            ))}
          </div>
        </div>
        <div className={card}>
          <h4 className="font-black text-sm">Faze critice</h4>
          {d.incidents.map(([tag, text, t]) => (
            <div key={text} className="text-xs mt-2 flex justify-between gap-2"><span><b className="px-2 rounded-full bg-slate-700">{tag}</b> {text}</span><span className={t > 2.5 ? 'text-red-400' : 'text-amber-300'}>{t}s</span></div>
          ))}
        </div>
        <div className={card}>
          <h4 className="font-black text-sm">Top 3 priorități</h4>
          {d.priorities.map(([n, goal, weeks, done], i) => (
            <div key={n} className="text-xs mt-2"><b>{i + 1}. {n}</b> • {weeks} săpt. • {done}%<div className="text-slate-400">{goal}</div><div className="h-1.5 bg-slate-800 rounded-full"><div className="h-1.5 rounded-full bg-green-500" style={{ width: `${done}%` }} /></div></div>
          ))}
        </div>
      </div>
    </div>
  );
}
