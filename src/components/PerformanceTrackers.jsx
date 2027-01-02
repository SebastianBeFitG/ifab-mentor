import React, { useState } from 'react';
import { Activity, Video, ClipboardCheck, Trash2, Plus } from 'lucide-react';

export function FitnessTracker({ logs = [], onSave }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [testType, setTestType] = useState('SDS');
  const [resultValue, setResultValue] = useState('');
  const [unit, setUnit] = useState('secunde');
  const [passed, setPassed] = useState(true);
  const [notes, setNotes] = useState('');

  function handleAdd(e) {
    e.preventDefault();
    if (!resultValue.trim()) return;
    const entry = {
      id: `fit-${Date.now()}`,
      date,
      testType,
      resultValue: Number(resultValue),
      unit,
      passed,
      notes: notes.trim()
    };
    onSave([entry, ...logs]);
    setResultValue('');
    setNotes('');
  }

  function handleDelete(id) {
    onSave(logs.filter(item => item.id !== id));
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
        <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#F5B800]" /> Pregătire Fizică & Teste
        </h2>
        <p className="text-xs text-slate-600">
          Înregistrează rezultatele reale la testele fizice (SDS, Yo-Yo, Sprint 40m, Distanță meci). Aceste date alimentează direct Raportul de Promovare.
        </p>
      </div>

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 grid sm:grid-cols-6 gap-3">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <select value={testType} onChange={e => setTestType(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="SDS">Test SDS</option>
          <option value="Yo-Yo">Test Yo-Yo</option>
          <option value="Sprint 40m">Sprint 40m</option>
          <option value="6x40m">Sprinturi 6×40m</option>
          <option value="Distanță">Distanță alergată</option>
        </select>
        <input
          type="number"
          step="0.01"
          required
          placeholder="Valoare (ex. 6.2)"
          value={resultValue}
          onChange={e => setResultValue(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <select value={unit} onChange={e => setUnit(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="secunde">secunde</option>
          <option value="nivel">nivel</option>
          <option value="km">km</option>
          <option value="metri">metri</option>
        </select>
        <select value={passed ? 'admis' : 'respins'} onChange={e => setPassed(e.target.value === 'admis')} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="admis">Admis / În barem</option>
          <option value="respins">Sub barem</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Adaugă Test
        </button>
        <input
          placeholder="Observații (ex. vânt puternic, suprafață umedă, timp recuperare...)"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="sm:col-span-6 px-3 py-2 rounded-xl border border-slate-300 text-xs"
        />
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        {logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nu ai încă niciun test fizic înregistrat. Adaugă primul rezultat mai sus pentru a popula raportul real.
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-xs uppercase">
              <tr>
                <th className="p-3">Data</th>
                <th className="p-3">Test</th>
                <th className="p-3">Rezultat</th>
                <th className="p-3">Status</th>
                <th className="p-3">Observații</th>
                <th className="p-3">Șterge</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(item => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="p-3 whitespace-nowrap">{item.date}</td>
                  <td className="p-3 font-bold">{item.testType}</td>
                  <td className="p-3 font-black">{item.resultValue} {item.unit}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${item.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                      {item.passed ? 'Admis' : 'Sub barem'}
                    </span>
                  </td>
                  <td className="p-3 text-xs text-slate-600">{item.notes || '—'}</td>
                  <td className="p-3">
                    <button type="button" onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function VideoClipsTracker({ logs = [], onSave }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Fault tactic');
  const [isCorrect, setIsCorrect] = useState(true);
  const [reactionSec, setReactionSec] = useState('2.0');
  const [videoUrl, setVideoUrl] = useState('');
  const [notes, setNotes] = useState('');

  function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const entry = {
      id: `vid-${Date.now()}`,
      date,
      title: title.trim(),
      category,
      isCorrect,
      reactionSec: Number(reactionSec) || 0,
      videoUrl: videoUrl.trim(),
      notes: notes.trim()
    };
    onSave([entry, ...logs]);
    setTitle('');
    setVideoUrl('');
    setNotes('');
  }

  function handleDelete(id) {
    onSave(logs.filter(item => item.id !== id));
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
        <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
          <Video className="w-5 h-5 text-[#F5B800]" /> Analiză Faze Video
        </h2>
        <p className="text-xs text-slate-600">
          Înregistrează fazele video analizate din meciuri sau pregătire, decizia luată și timpul de reacție. Aceste date generează graficul de acuratețe și analiza erorilor.
        </p>
      </div>

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 grid sm:grid-cols-6 gap-3">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input required placeholder="Denumire fază (ex. Min 64 - Henț în careu)" value={title} onChange={e => setTitle(e.target.value)} className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <select value={category} onChange={e => setCategory(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option>Fault tactic</option>
          <option>Henț în careu</option>
          <option>Ofsaid</option>
          <option>Simulare</option>
          <option>DOGSO / SPA</option>
          <option>Poziționare</option>
          <option>Cartonașe / Disciplină</option>
        </select>
        <select value={isCorrect ? 'corect' : 'gresit'} onChange={e => setIsCorrect(e.target.value === 'corect')} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="corect">Decizie Corectă</option>
          <option value="gresit">Decizie Greșită / Ezitare</option>
        </select>
        <input
          type="number"
          step="0.1"
          min="0"
          placeholder="Timp (sec)"
          value={reactionSec}
          onChange={e => setReactionSec(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <input
          placeholder="Link video (opțional)"
          value={videoUrl}
          onChange={e => setVideoUrl(e.target.value)}
          className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs"
        />
        <input
          placeholder="Concluzie / Explicație regulamentară..."
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300 text-xs"
        />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Salvează Faza
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        {logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nu ai încă faze video salvate. Adaugă prima fază mai sus pentru a construi statistica reală.
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-xs uppercase">
              <tr>
                <th className="p-3">Data</th>
                <th className="p-3">Faza</th>
                <th className="p-3">Categorie</th>
                <th className="p-3">Decizie</th>
                <th className="p-3">Reacție</th>
                <th className="p-3">Șterge</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(item => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="p-3 whitespace-nowrap">{item.date}</td>
                  <td className="p-3">
                    <div className="font-bold text-slate-900">{item.title}</div>
                    {item.notes && <div className="text-xs text-slate-500">{item.notes}</div>}
                    {item.videoUrl && (
                      <a href={item.videoUrl} target="_blank" rel="noreferrer" className="text-xs text-amber-700 font-bold hover:underline">
                        Deschide clip ↗
                      </a>
                    )}
                  </td>
                  <td className="p-3 font-semibold">{item.category}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${item.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'}`}>
                      {item.isCorrect ? 'Corectă' : 'Greșită'}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-xs">{item.reactionSec ? `${item.reactionSec}s` : '—'}</td>
                  <td className="p-3">
                    <button type="button" onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export function EvaluationsTracker({ logs = [], matches = [], onSave }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [matchName, setMatchName] = useState('');
  const [observerName, setObserverName] = useState('');
  const [grade, setGrade] = useState('8.2');
  const [weakness, setWeakness] = useState('');
  const [notes, setNotes] = useState('');

  function handleAdd(e) {
    e.preventDefault();
    if (!matchName.trim() || !grade) return;
    const entry = {
      id: `eval-${Date.now()}`,
      date,
      matchName: matchName.trim(),
      observerName: observerName.trim() || 'Autoevaluare',
      grade: Number(grade),
      weakness: weakness.trim(),
      notes: notes.trim()
    };
    onSave([entry, ...logs]);
    setMatchName('');
    setObserverName('');
    setWeakness('');
    setNotes('');
  }

  function handleDelete(id) {
    onSave(logs.filter(item => item.id !== id));
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
        <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
          <ClipboardCheck className="w-5 h-5 text-[#F5B800]" /> Evaluări & Note Observatori
        </h2>
        <p className="text-xs text-slate-600">
          Adaugă notele primite după meciuri (sau autoevaluări). Media lor și evoluția în timp intră automat în Raportul de Promovare.
        </p>
      </div>

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 grid sm:grid-cols-6 gap-3">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input
          list="recent-matches-list"
          required
          placeholder="Meci (ex. CSM Vaslui vs. Iași)"
          value={matchName}
          onChange={e => setMatchName(e.target.value)}
          className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <datalist id="recent-matches-list">
          {matches.map((m, idx) => (
            <option key={m.id || idx} value={m.match_title} />
          ))}
        </datalist>
        <input placeholder="Observator (opțional)" value={observerName} onChange={e => setObserverName(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <input
          type="number"
          step="0.1"
          min="1"
          max="10"
          required
          placeholder="Notă (1–10)"
          value={grade}
          onChange={e => setGrade(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Salvează Nota
        </button>
        <input
          placeholder="Punct de îmbunătățit (ex. poziționare la cornere)"
          value={weakness}
          onChange={e => setWeakness(e.target.value)}
          className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300 text-xs"
        />
        <input
          placeholder="Observații / Recomandări..."
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300 text-xs"
        />
      </form>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        {logs.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nu ai încă evaluări salvate. Adaugă prima notă de la un meci pentru a calcula media reală.
          </div>
        ) : (
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100 text-xs uppercase">
              <tr>
                <th className="p-3">Data</th>
                <th className="p-3">Meci</th>
                <th className="p-3">Observator</th>
                <th className="p-3">Nota</th>
                <th className="p-3">Recomandări</th>
                <th className="p-3">Șterge</th>
              </tr>
            </thead>
            <tbody>
              {logs.map(item => (
                <tr key={item.id} className="border-t border-slate-100">
                  <td className="p-3 whitespace-nowrap">{item.date}</td>
                  <td className="p-3 font-bold">{item.matchName}</td>
                  <td className="p-3 text-xs text-slate-600">{item.observerName}</td>
                  <td className="p-3 font-black text-emerald-700">{Number(item.grade).toFixed(1)}</td>
                  <td className="p-3 text-xs text-slate-600">{item.weakness || item.notes || '—'}</td>
                  <td className="p-3">
                    <button type="button" onClick={() => handleDelete(item.id)} className="p-1.5 rounded-lg text-red-600 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
