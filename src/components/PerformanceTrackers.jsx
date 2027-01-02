import React, { useState, useEffect } from 'react';
import { Activity, Video, ClipboardCheck, Trash2, Plus, Lock, Edit3, PlaySquare } from 'lucide-react';

const FITNESS_BENCHMARKS = {
  SDS: 'Barem orientativ SDS: 6 runde / 40m cu recuperare standard conform categoriei (timp tipic sub ~6.5–7.5s/rundă în funcție de lot).',
  'Yo-Yo': 'Barem orientativ Yo-Yo IR1: nivel 17–19+ pentru loturile superioare, nivel 15–16+ pentru eșaloanele județene/stagii.',
  Cooper: 'Barem orientativ Cooper (12 min): peste 2.800–3.200 m pentru loturi de performanță, 2.400–2.750 m pentru nivel mediu/județean.',
  'Sprint 40m': 'Barem orientativ Sprint 40m: sub 5.20–5.60 secunde în funcție de categorie și vârstă.',
  '6x40m': 'Barem orientativ 6×40m: medie pe sprint ~5.40–6.00 secunde cu pauză de recuperare reglementată.',
  'Distanță': 'Barem orientativ Meci: 9,5–12,5 km alergați total (cu sprinturi și intensitate mare adaptate categoriei).'
};

function getEmbedOrVideoSource(url = '') {
  const clean = String(url || '').trim();
  if (!clean) return { type: 'none', src: '' };

  const ytMatch =
    clean.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/) ||
    clean.match(/youtube\.com\/shorts\/([A-Za-z0-9_-]{6,})/);
  if (ytMatch && ytMatch[1]) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }

  const vimeoMatch = clean.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return { type: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  return { type: 'video', src: clean };
}

function PremiumLockedNotice({ title, onGoSubs }) {
  return (
    <div className="bg-white rounded-2xl border-2 border-[#F5B800] p-6 sm:p-8 text-center space-y-4 shadow-sm min-w-0">
      <div className="w-12 h-12 rounded-2xl bg-amber-100 text-slate-900 flex items-center justify-center mx-auto">
        <Lock className="w-6 h-6 text-amber-600" />
      </div>
      <div className="space-y-1.5 max-w-lg mx-auto">
        <span className="inline-block px-3 py-0.5 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
          Exclusiv Abonament Premium
        </span>
        <h3 className="text-xl font-black text-slate-900">{title}</h3>
        <p className="text-xs sm:text-sm text-slate-600">
          Această secțiune este disponibilă exclusiv pentru membrii cu abonament <strong>Premium</strong>.
        </p>
      </div>
      {onGoSubs && (
        <button
          type="button"
          onClick={onGoSubs}
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm"
        >
          Upgrade la Premium
        </button>
      )}
    </div>
  );
}

export function FitnessTracker({ logs = [], onSave }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [testType, setTestType] = useState('Cooper');
  const [resultValue, setResultValue] = useState('');
  const [unit, setUnit] = useState('metri');
  const [passed, setPassed] = useState(true);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (testType === 'Cooper') setUnit('metri');
    else if (testType === 'Yo-Yo') setUnit('nivel');
    else if (testType === 'Distanță') setUnit('km');
    else setUnit('secunde');
  }, [testType]);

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
      notes: notes.trim(),
      benchmark: FITNESS_BENCHMARKS[testType] || ''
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
          Înregistrează rezultatele reale la testele fizice (SDS, Yo-Yo, Cooper, Sprint 40m, 6×40m, Distanță meci). Baremele apar automat sub observații la selectarea testului.
        </p>
      </div>

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 grid sm:grid-cols-6 gap-3">
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
        <select value={testType} onChange={e => setTestType(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white font-semibold">
          <option value="SDS">Test SDS</option>
          <option value="Yo-Yo">Test Yo-Yo</option>
          <option value="Cooper">Test Cooper (12 min)</option>
          <option value="Sprint 40m">Sprint 40m</option>
          <option value="6x40m">Sprinturi 6×40m</option>
          <option value="Distanță">Distanță alergată</option>
        </select>
        <input
          type="number"
          step="0.01"
          required
          placeholder={testType === 'Cooper' ? 'Distanță (ex. 2950)' : 'Valoare (ex. 6.2)'}
          value={resultValue}
          onChange={e => setResultValue(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
        />
        <select value={unit} onChange={e => setUnit(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="metri">metri</option>
          <option value="secunde">secunde</option>
          <option value="nivel">nivel</option>
          <option value="km">km</option>
        </select>
        <select value={passed ? 'admis' : 'respins'} onChange={e => setPassed(e.target.value === 'admis')} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
          <option value="admis">Admis / În barem</option>
          <option value="respins">Sub barem</option>
        </select>
        <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Adaugă Test
        </button>

        <div className="sm:col-span-6 space-y-2">
          <input
            placeholder="Observații (ex. ritm constant, suprafață tartan, puls final...)"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950">
            <strong>Barem ({testType}):</strong> {FITNESS_BENCHMARKS[testType]}
          </div>
        </div>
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
                <th className="p-3">Observații & Barem</th>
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
                  <td className="p-3 text-xs text-slate-600 space-y-1">
                    <div>{item.notes || '—'}</div>
                    <div className="text-[11px] text-amber-900 font-semibold">
                      {item.benchmark || FITNESS_BENCHMARKS[item.testType] || ''}
                    </div>
                  </td>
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

export function VideoClipsTracker({ logs = [], onSave, isPremium = false, onGoSubs }) {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Fault tactic');
  const [isCorrect, setIsCorrect] = useState(true);
  const [reactionSec, setReactionSec] = useState('2.0');
  const [notes, setNotes] = useState('');

  if (!isPremium) {
    return <PremiumLockedNotice title="Faze Video — Exclusiv Abonament Premium" onGoSubs={onGoSubs} />;
  }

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
      notes: notes.trim()
    };
    onSave([entry, ...logs]);
    setTitle('');
    setNotes('');
  }

  function handleDelete(id) {
    onSave(logs.filter(item => item.id !== id));
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[11px] font-black">
          Exclusiv Premium
        </span>
        <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
          <Video className="w-5 h-5 text-[#F5B800]" /> Analiză Faze Video
        </h2>
        <p className="text-xs text-slate-600">
          Înregistrează fazele video analizate din meciuri sau pregătire, decizia luată și timpul de reacție.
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
          placeholder="Concluzie / Explicație regulamentară..."
          value={notes}
          onChange={e => setNotes(e.target.value)}
          className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-300 text-xs"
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

export function VideoTestsSection({ videos = [], onSave, isAdmin = false, isPremium = false, onGoSubs }) {
  const [title, setTitle] = useState('');
  const [lawNumber, setLawNumber] = useState('12');
  const [videoUrl, setVideoUrl] = useState('');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState(null);

  if (!isPremium && !isAdmin) {
    return <PremiumLockedNotice title="Teste Video — Exclusiv Abonament Premium" onGoSubs={onGoSubs} />;
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setLawNumber('12');
    setVideoUrl('');
    setDescription('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isAdmin) return;
    if (!title.trim() || !videoUrl.trim()) return;

    if (editingId) {
      const updated = videos.map(v =>
        v.id === editingId
          ? {
              ...v,
              title: title.trim(),
              lawNumber: Number(lawNumber) || 12,
              videoUrl: videoUrl.trim(),
              description: description.trim()
            }
          : v
      );
      onSave(updated);
      resetForm();
      return;
    }

    const item = {
      id: `vtest-${Date.now()}`,
      title: title.trim(),
      lawNumber: Number(lawNumber) || 12,
      videoUrl: videoUrl.trim(),
      description: description.trim(),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    onSave([item, ...videos]);
    resetForm();
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setTitle(item.title || '');
    setLawNumber(String(item.lawNumber || 12));
    setVideoUrl(item.videoUrl || '');
    setDescription(item.description || '');
  }

  function handleDelete(id) {
    if (!isAdmin) return;
    onSave(videos.filter(v => v.id !== id));
    if (editingId === id) resetForm();
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[11px] font-black">
          Exclusiv Premium
        </span>
        <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
          <PlaySquare className="w-5 h-5 text-[#F5B800]" /> Teste Video
        </h2>
        <p className="text-xs text-slate-600">
          Videoclipurile se redau direct în pagină (YouTube, Vimeo sau fișier video), fără a părăsi aplicația.
        </p>
      </div>

      {isAdmin && (
        <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border-2 border-[#F5B800] space-y-3">
          <div className="text-xs font-black uppercase text-slate-800">
            {editingId ? 'Editează Test Video (Admin)' : 'Adaugă Test Video Nou (Admin)'}
          </div>
          <div className="grid sm:grid-cols-6 gap-3">
            <input
              required
              placeholder="Titlu test video (ex. Test Video 1 - Henț & DOGSO)"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              type="number"
              min={1}
              max={17}
              value={lawNumber}
              onChange={e => setLawNumber(e.target.value)}
              placeholder="Legea (1-17)"
              className="px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <input
              required
              placeholder="Link video (YouTube, Vimeo sau .mp4)"
              value={videoUrl}
              onChange={e => setVideoUrl(e.target.value)}
              className="sm:col-span-3 px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
          </div>
          <input
            placeholder="Întrebare / Indicație pentru arbitru..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <div className="flex flex-wrap gap-2">
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1.5">
              <Plus className="w-4 h-4" /> {editingId ? 'Salvează Modificările' : 'Adaugă Video'}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="px-4 py-2 rounded-xl bg-slate-100 text-slate-800 font-bold text-xs">
                Anulează
              </button>
            )}
          </div>
        </form>
      )}

      {videos.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-sm text-slate-500">
          Nu există încă teste video adăugate.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {videos.map(item => {
            const media = getEmbedOrVideoSource(item.videoUrl);
            return (
              <div key={item.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between min-w-0">
                <div className="aspect-video w-full bg-slate-950">
                  {media.type === 'iframe' ? (
                    <iframe
                      src={media.src}
                      title={item.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : media.type === 'video' ? (
                    <video src={media.src} controls className="w-full h-full object-contain bg-black" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-slate-400">
                      Link video invalid
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-black uppercase text-amber-700">Legea {item.lawNumber || 12}</span>
                      <h3 className="font-black text-base text-slate-900">{item.title}</h3>
                    </div>
                    {isAdmin && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleEdit(item)}
                          title="Editează"
                          className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          title="Șterge"
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                  {item.description && <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>}
                </div>
              </div>
            );
          })}
        </div>
      )}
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
