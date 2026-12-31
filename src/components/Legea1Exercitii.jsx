import React, { useState } from 'react';

const mix = a => [...a].sort(() => Math.random() - 0.5);
const card = 'bg-white rounded-2xl border border-slate-200 p-5 space-y-3';
const btn = 'px-4 py-2.5 rounded-xl font-black text-sm active:scale-95 transition';

// Linia ocupă 277–283; raza exterioară a mingii este 23,5
const POSITIONS = [200, 250, 270, 285, 298, 312, 325, 360];
const newShot = old => mix(POSITIONS.filter(p => p !== old))[0];

function GolSauNu() {
  const [x, setX] = useState(() => newShot());
  const [guess, setGuess] = useState(null);
  const [streak, setStreak] = useState(0);
  const goal = x - 23.5 > 283;
  const good = guess === goal;
  const choose = g => { setGuess(g); setStreak(g === goal ? streak + 1 : 0); };
  return (
    <div className={card}>
      <h3 className="font-black">⚽ Tu ești arbitrul: GOL sau NU? <span className="float-right">🔥 {streak}</span></h3>
      <svg viewBox="0 0 560 110" className="w-full rounded-xl bg-green-600">
        <rect x="277" y="0" width="6" height="110" fill="#fff" />
        <g style={{ transform: `translateX(${x}px)`, transition: 'transform .9s cubic-bezier(.2,.8,.2,1)' }}>
          <g key={x} className="ex-roll">
            <circle cy="55" r="22" fill="#fff" stroke="#0F172A" strokeWidth="3" />
            <path d="M0 45l10 7-4 12H-6l-4-12z" fill="#0F172A" />
          </g>
        </g>
      </svg>
      {guess === null ? (
        <div className="grid grid-cols-2 gap-3">
          <button type="button" className={`${btn} bg-green-600 text-white`} onClick={() => choose(true)}>GOL</button>
          <button type="button" className={`${btn} bg-amber-300`} onClick={() => choose(false)}>NU E GOL</button>
        </div>
      ) : (
        <div className={good ? 'ex-pop' : 'ex-shake'} aria-live="polite">
          <p className="text-sm font-bold mb-2">{good ? '🎉 Corect!' : '❌ Greșit.'} {goal ? 'Mingea a trecut complet de linie.' : 'Mingea încă atinge linia sau e în fața ei.'}</p>
          <button type="button" className={`${btn} bg-slate-900 text-white`} onClick={() => { setX(newShot(x)); setGuess(null); }}>Următoarea fază →</button>
        </div>
      )}
    </div>
  );
}

const MEASURES = [
  ['Lățimea porții', 7.32, 6, 9, 0.01, 'm'],
  ['Înălțimea porții', 2.44, 2, 3, 0.01, 'm'],
  ['Distanța punctului de penalty', 11, 7, 16, 0.5, 'm'],
  ['Raza cercului de centru', 9.15, 7, 11, 0.05, 'm'],
  ['Adâncimea suprafeței de poartă', 5.5, 3, 9, 0.5, 'm']
];

function Regleaza() {
  const [i, setI] = useState(0);
  const [name, target, min, max, step, unit] = MEASURES[i];
  const [value, setValue] = useState(min);
  const [checked, setChecked] = useState(false);
  const ok = Math.abs(value - target) < step / 2;
  const next = () => {
    const n = (i + 1) % MEASURES.length;
    setI(n); setValue(MEASURES[n][2]); setChecked(false);
  };
  return (
    <div className={card}>
      <h3 className="font-black">📏 Reglează: {name}</h3>
      <div key={String(checked)} className={`text-center text-4xl font-black ${checked ? (ok ? 'ex-pop text-green-600' : 'ex-shake text-red-600') : ''}`}>
        {value.toFixed(2)} {unit}
      </div>
      <input type="range" min={min} max={max} step={step} value={value} aria-label={name}
        onChange={e => { setValue(Number(e.target.value)); setChecked(false); }} className="w-full accent-green-600" />
      <div className="flex justify-center gap-2">
        <button type="button" className={`${btn} bg-slate-100`} onClick={() => { setValue(Math.max(min, +(value - step).toFixed(2))); setChecked(false); }}>−</button>
        <button type="button" className={`${btn} bg-amber-300`} onClick={() => setChecked(true)}>Verifică</button>
        <button type="button" className={`${btn} bg-slate-100`} onClick={() => { setValue(Math.min(max, +(value + step).toFixed(2))); setChecked(false); }}>+</button>
      </div>
      {checked && <p className="text-sm font-bold text-center">{ok ? '🎯 Exact!' : value < target ? '⬆️ Mai mult.' : '⬇️ Mai puțin.'}</p>}
      <button type="button" className={`${btn} bg-slate-900 text-white w-full`} onClick={next}>Altă măsură →</button>
    </div>
  );
}

const PAIRS = [
  ['Punct de penalty', '11 m'], ['Suprafața de pedeapsă', '16,5 m'], ['Arcul de colț', '1 m'],
  ['Steag de colț', 'min. 1,5 m'], ['Lățimea liniilor', 'max. 12 cm'], ['Cerc de centru', '9,15 m']
];

function Perechi() {
  const deal = () => ({ left: mix(PAIRS), right: mix(PAIRS) });
  const [deck, setDeck] = useState(deal);
  const [picked, setPicked] = useState(null);
  const [done, setDone] = useState([]);
  const [bad, setBad] = useState(null);
  const [moves, setMoves] = useState(0);
  const match = name => {
    if (!picked) return;
    setMoves(moves + 1);
    if (picked === name) { setDone([...done, name]); setPicked(null); setBad(null); }
    else setBad(name);
  };
  const cell = (on, ok) => `${btn} w-full border-2 ${ok ? 'ex-pop bg-green-100 border-green-600' : on ? 'bg-amber-100 border-amber-400' : 'bg-slate-50 border-slate-200'}`;
  return (
    <div className={card}>
      <h3 className="font-black">🧩 Potrivește perechile <span className="float-right text-sm">{done.length}/6 • {moves} mutări</span></h3>
      <p className="text-xs text-slate-500">Atinge un element din stânga, apoi măsura din dreapta.</p>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {deck.left.map(([n]) => (
            <button type="button" key={n} disabled={done.includes(n)} className={cell(picked === n, done.includes(n))}
              onClick={() => { setPicked(n); setBad(null); }}>{n}</button>
          ))}
        </div>
        <div className="space-y-2">
          {deck.right.map(([n, v]) => (
            <button type="button" key={bad === n ? `${n}${moves}` : n} disabled={done.includes(n)}
              className={`${cell(false, done.includes(n))} ${bad === n ? 'ex-shake !border-red-500' : ''}`} onClick={() => match(n)}>{v}</button>
          ))}
        </div>
      </div>
      {done.length === 6 && <p className="ex-pop text-center text-lg font-black">🏆 Toate corecte!</p>}
      <button type="button" className={`${btn} bg-slate-900 text-white w-full`}
        onClick={() => { setDeck(deal()); setPicked(null); setDone([]); setBad(null); setMoves(0); }}>Joc nou</button>
    </div>
  );
}

export default function Legea1Exercitii() {
  return (
    <section className="space-y-4">
      <style>{`
        @keyframes exPop { 0% { transform: scale(.85) } 60% { transform: scale(1.08) } 100% { transform: scale(1) } }
        @keyframes exShake { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-8px) } 75% { transform: translateX(8px) } }
        @keyframes exRoll { from { transform: rotate(-360deg) } to { transform: rotate(0) } }
        .ex-pop { animation: exPop .45s ease }
        .ex-shake { animation: exShake .35s ease }
        .ex-roll { animation: exRoll .9s ease-out; transform-origin: 0px 55px }
        @media (prefers-reduced-motion: reduce) { .ex-pop, .ex-shake, .ex-roll { animation: none } }
      `}</style>
      <GolSauNu />
      <Regleaza />
      <Perechi />
    </section>
  );
}
