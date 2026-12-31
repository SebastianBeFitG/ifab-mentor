import React, { useState } from 'react';

// Format: [întrebare, răspuns corect, greșit 1, greșit 2, explicație]
const BANK = {
  1: [
    ['Ce formă are terenul de joc?', 'Dreptunghiulară', 'Pătrată', 'Ovală', 'Linia de margine este mai lungă decât linia porții.'],
    ['Care este distanța dintre stâlpii porții?', '7,32 m', '7,23 m', '7,50 m', 'Poarta are 7,32 m lățime.'],
    ['La ce înălțime este marginea de jos a barei transversale?', '2,44 m', '2,40 m', '2,50 m', 'Se măsoară de la sol.'],
    ['Unde se află punctul de pedeapsă?', 'La 11 m de linia porții', 'La 9,15 m de linia porții', 'La 12 m de linia porții', 'Este centrat între stâlpi.'],
    ['Care este raza cercului de la centru?', '9,15 m', '11 m', '5,50 m', 'Adversarii respectă această distanță la lovitura de începere.'],
    ['Care este lățimea maximă a liniilor?', '12 cm', '10 cm', '15 cm', 'Liniile nu pot depăși 12 cm.'],
    ['Cât de departe în teren se întinde suprafața de poartă?', '5,50 m', '9,15 m', '16,50 m', 'Se măsoară de la linia porții.'],
    ['Cât de departe în teren se întinde suprafața de pedeapsă?', '16,50 m', '18 m', '11 m', 'Se măsoară de la linia porții.'],
    ['Care este raza arcului de colț?', '1 m', '0,5 m', '2 m', 'Arcul este trasat în interiorul terenului.'],
    ['Care este înălțimea minimă a stegulețului de colț?', '1,5 m', '1 m', '2 m', 'Stâlpul nu are vârf ascuțit.']
  ],
  2: [
    ['Ce formă trebuie să aibă mingea?', 'Sferică', 'Ovală', 'Orice formă aprobată de gazde', 'Legea 2 cere o minge sferică.'],
    ['Care este circumferința unei mingi de mărimea 5?', '68–70 cm', '63–66 cm', '70–73 cm', 'Intervalul este 68–70 cm.'],
    ['Ce greutate are mingea la începutul meciului?', '410–450 g', '350–390 g', '450–500 g', 'Greutatea se verifică la începutul meciului.'],
    ['Ce presiune trebuie să aibă mingea?', '0,6–1,1 atm', '0,2–0,5 atm', '1,5–2,0 atm', 'La nivelul mării.'],
    ['Mingea se sparge în joc. Cum se reia, de regulă?', 'Minge lăsată de arbitru', 'Lovitură de începere', 'Aruncare de la margine', 'Jocul se oprește și mingea se înlocuiește.'],
    ['Mingea devine defectă la o lovitură de la 11 m, înainte să atingă ceva. Ce se întâmplă?', 'Lovitura se repetă', 'Minge de arbitru', 'Lovitură de poartă', 'Se repetă cu o minge conformă.'],
    ['Cine poate aproba schimbarea mingii în timpul meciului?', 'Arbitrul', 'Căpitanul gazdelor', 'Antrenorul oaspeților', 'Nu se schimbă fără acordul arbitrului.'],
    ['O a doua minge intră în teren fără să deranjeze jocul. Ce faci?', 'Lași jocul să continue și o scoți cât mai curând', 'Oprești imediat jocul', 'Dai lovitură liberă', 'Se oprește doar dacă interferează.'],
    ['Pot fi folosite mingi de rezervă în jurul terenului?', 'Da, sub controlul arbitrului', 'Nu, niciodată', 'Doar în prelungiri', 'Trebuie să respecte Legea 2.'],
    ['Mingea se sparge lovind bara și intră direct în poartă. Decizia?', 'Gol nevalabil, minge de arbitru', 'Gol valabil', 'Lovitură de poartă', 'Mingea defectă oprește jocul.']
  ],
  3: [
    ['Câți jucători are cel mult o echipă în teren?', '11', '10', '12', 'Unul dintre ei este portar.'],
    ['Cu câți jucători minimum poate continua meciul?', '7', '8', '9', 'Sub 7 jucători meciul nu poate continua.'],
    ['Câte înlocuiri sunt permise, de regulă, în competițiile oficiale de nivel înalt?', 'Cel mult 5', 'Cel mult 3', 'Nelimitate', 'Regulamentul competiției stabilește detaliile.'],
    ['Pe unde intră înlocuitorul în teren?', 'Pe la linia de mijloc', 'Prin orice punct', 'Pe lângă poartă', 'Intră la o oprire, cu semnalul arbitrului.'],
    ['Când devine înlocuitorul jucător?', 'Când intră în teren', 'Când e trecut pe foaie', 'Când se ridică de pe bancă', 'Atunci cel înlocuit devine jucător înlocuit.'],
    ['Poate un jucător de câmp să schimbe locul cu portarul?', 'Da, la o oprire, cu arbitrul informat', 'Nu', 'Da, oricând fără anunț', 'Echipamentul trebuie să fie diferit.'],
    ['Un jucător este eliminat înainte de începerea jocului. Ce se poate face?', 'Îl înlocuiește un rezervist trecut pe foaie', 'Echipa începe obligatoriu în 10', 'Rămâne să joace', 'Rezervistul folosit nu se înlocuiește pe listă.'],
    ['Cine poartă banderola?', 'Căpitanul echipei', 'Portarul obligatoriu', 'Cel mai în vârstă', 'Căpitanul nu are un statut special.'],
    ['Un rezervist intră fără permisiune și împiedică un atac. Cum se reia?', 'Lovitură liberă directă sau de pedeapsă', 'Minge de arbitru', 'Lovitură liberă indirectă', 'Interferența unui rezervist se sancționează direct.'],
    ['Un jucător eliminat mai poate fi înlocuit după începerea meciului?', 'Nu', 'Da, imediat', 'Da, după pauză', 'Echipa rămâne în inferioritate.']
  ]
};

const shuffle = a => a.map(v => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map(p => p[1]);

function buildQuiz(number, dbQuestions) {
  const local = (BANK[number] || []).map(([q, ok, a, b, why]) => ({ q, why, options: [ok, a, b], ok }));
  const fromDb = dbQuestions
    .filter(x => Number(x.law_number) === number && Array.isArray(x.options))
    .map(x => ({ q: x.question_text, why: x.explanation, options: x.options, ok: x.options[Number(x.correct_index)] }));
  const unique = [...new Map([...fromDb, ...local].map(x => [x.q, x])).values()];
  return shuffle(unique).slice(0, 10).map(x => ({ ...x, options: shuffle(x.options) }));
}

export default function ModuleQuiz({ number, dbQuestions = [], done, onPass }) {
  const [quiz, setQuiz] = useState(null);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [wrong, setWrong] = useState([]);
  const [streak, setStreak] = useState(0);
  const available = buildQuiz(number, dbQuestions).length;

  const start = list => { setQuiz(list); setI(0); setPicked(null); setWrong([]); setStreak(0); };
  const box = 'bg-white p-5 rounded-2xl border border-slate-200 space-y-3';
  const btn = 'px-4 py-2 rounded-xl bg-[#F5B800] font-bold text-sm';

  if (!available) return <div className={box}>Întrebările pentru modulul {number} urmează.</div>;
  if (!quiz) return (
    <div className={box}>
      <h3 className="font-black">Verifică-ți cunoștințele: Modulul {number}</h3>
      <p className="text-sm text-slate-500">{available}/10 întrebări • promovare de la 80% {done && '• deja promovat'}</p>
      <button type="button" className={btn} onClick={() => start(buildQuiz(number, dbQuestions))}>Începe testul</button>
    </div>
  );

  const total = quiz.length;
  if (i >= total) {
    const score = total - wrong.length;
    const passed = score / total >= 0.8;
    return (
      <div className={box}>
        <h3 className="font-black text-xl">{score}/{total} {passed ? '🏆 Promovat' : 'Mai încearcă'}</h3>
        {wrong.map(w => <p key={w.q} className="text-sm"><b>{w.q}</b><br />Corect: {w.ok}</p>)}
        <div className="flex flex-wrap gap-2">
          {wrong.length > 0 && <button type="button" className={btn} onClick={() => start(wrong.map(w => ({ ...w, review: true })))}>Repetă greșelile</button>}
          <button type="button" className={btn} onClick={() => start(buildQuiz(number, dbQuestions))}>Test nou</button>
        </div>
      </div>
    );
  }

  const item = quiz[i];
  const answer = o => {
    setPicked(o);
    if (o === item.ok) setStreak(streak + 1);
    else { setStreak(0); setWrong([...wrong, item]); }
  };
  const next = () => {
    // XP doar pentru un test complet de 10, nu pentru repetarea greșelilor
    if (i + 1 === total && total === 10 && !item.review && !done && total - wrong.length >= 8) onPass();
    setI(i + 1);
    setPicked(null);
  };

  return (
    <div className={box}>
      <div className="flex justify-between text-xs font-bold text-slate-500"><span>Întrebarea {i + 1}/{total}</span><span>🔥 {streak}</span></div>
      <div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-[#16A34A] transition-all" style={{ width: `${(i / total) * 100}%` }} /></div>
      <p className="font-bold">{item.q}</p>
      {item.options.map(o => (
        <button type="button" key={o} disabled={picked !== null} onClick={() => answer(o)}
          className={`w-full text-left px-4 py-3 rounded-xl border text-sm ${picked === null ? 'border-slate-200 hover:border-[#F5B800]' : o === item.ok ? 'border-green-600 bg-green-50' : o === picked ? 'border-red-500 bg-red-50' : 'border-slate-200 opacity-60'}`}>
          {o}
        </button>
      ))}
      {picked !== null && (
        <div className="space-y-2" aria-live="polite">
          <p className="text-sm">{picked === item.ok ? '✅ Corect. ' : '❌ Greșit. '}{item.why}</p>
          <button type="button" className={btn} onClick={next}>{i + 1 === total ? 'Vezi rezultatul' : 'Următoarea'}</button>
        </div>
      )}
    </div>
  );
}
