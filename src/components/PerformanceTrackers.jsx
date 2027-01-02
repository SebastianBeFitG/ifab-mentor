import React, { useMemo, useState } from 'react';
import {
  Activity,
  Video,
  PlaySquare,
  ClipboardCheck,
  Plus,
  Edit3,
  Trash2,
  Lock,
  CheckCircle,
  Upload,
  Clock,
  Award
} from 'lucide-react';

const FITNESS_BENCHMARKS = {
  'SDS': {
    label: 'Single-Double Sprint (SDS)',
    standards: [
      { level: 'Lot A / SuperLiga', target: 'SDS ≤ 5.65s (timp limită lot elită)' },
      { level: 'Lot B / Liga 2', target: 'SDS ≤ 5.85s' },
      { level: 'Lot C / Liga 3', target: 'SDS ≤ 6.05s' },
      { level: 'AJF / Stagiar', target: 'SDS ≤ 6.35s' }
    ]
  },
  'Cooper': {
    label: 'Testul Cooper (alergare continuă 12 minute)',
    standards: [
      { level: 'Lot A / SuperLiga', target: '≥ 3.100 m în 12 min' },
      { level: 'Lot B / Liga 2', target: '2.900 – 3.100 m în 12 min' },
      { level: 'Lot C / Liga 3', target: '2.700 – 2.900 m în 12 min' },
      { level: 'AJF / Stagiar', target: '2.400 – 2.700 m în 12 min' }
    ]
  },
  'Yo-Yo': {
    label: 'Yo-Yo Intermittent Recovery (IR1 / IR2)',
    standards: [
      { level: 'Lot A / SuperLiga', target: 'IR1 ≥ 19.4 / IR2 ≥ 21.0' },
      { level: 'Lot B / Liga 2', target: 'IR1 ≥ 18.6 / IR2 ≥ 20.0' },
      { level: 'Lot C / Liga 3', target: 'IR1 ≥ 17.8 / IR2 ≥ 19.0' },
      { level: 'AJF / Stagiar', target: 'IR1 ≥ 16.5 / IR2 ≥ 18.0' }
    ]
  },
  'ARIET': {
    label: 'ARIET (Referee Intermittent Endurance Test)',
    standards: [
      { level: 'Lot A / SuperLiga', target: 'Nivel ≥ 17.5 (ritm ridicat)' },
      { level: 'Lot B / Liga 2', target: 'Nivel ≥ 16.5' },
      { level: 'Lot C / Liga 3', target: 'Nivel ≥ 15.5' },
      { level: 'AJF / Stagiar', target: 'Nivel ≥ 14.0' }
    ]
  },
  'Sprint 6x40': {
    label: '6 × 40m Sprinturi cu recuperare',
    standards: [
      { level: 'Lot A / SuperLiga', target: 'Media ≤ 5.55s (max 5.70s)' },
      { level: 'Lot B / Liga 2', target: 'Media ≤ 5.75s (max 5.90s)' },
      { level: 'Lot C / Liga 3', target: 'Media ≤ 5.95s (max 6.15s)' },
      { level: 'AJF / Stagiar', target: 'Media ≤ 6.25s (max 6.45s)' }
    ]
  },
  'Anduranță / Intervale': {
    label: 'Test Intervale (75m alergare / 25m mers)',
    standards: [
      { level: 'Lot A / SuperLiga', target: '40 ture (15s alergare / 18s mers)' },
      { level: 'Lot B / Liga 2', target: '36–40 ture (ritm constant)' },
      { level: 'Lot C / Liga 3', target: '32–36 ture (fără abandon)' },
      { level: 'AJF / Stagiar', target: '28–32 ture (bază aerobică)' }
    ]
  },
  'Mobilitate & Refacere': {
    label: 'Mobilitate Articulară & Refacere Post-Meci',
    standards: [
      { level: 'Standard zilnic', target: '15–20 min mobilitate șold/gleznă/spate' },
      { level: 'Post-meci (24–48h)', target: 'Rulaj ușor + stretching + somn ≥ 8h' },
      { level: 'Prevenție leziuni', target: 'Exerciții excentrice ischiogambieri & abductori' }
    ]
  }
};

const DECISION_OPTIONS = [
  'Jocul continuă (Fără abatere)',
  'Avantaj acordat',
  'Avantaj acordat la DOGSO / SPA',
  'Minge de arbitru (Legea 8 / Legea 9)',
  'Lovitură liberă directă (Fără cartonaș)',
  'Lovitură liberă directă + Cartonaș Galben (CG)',
  'Lovitură liberă directă + Cartonaș Roșu (CR)',
  'DOGSO — Penalty + Cartonaș Galben (CG)',
  'DOGSO — Cartonaș Roșu (CR)',
  'SPA — Cartonaș Galben (CG)',
  'Henț — Lovitură liberă directă / Penalty',
  'Henț + Cartonaș Galben (CG) / Cartonaș Roșu (CR)',
  'Fault grosolan — Cartonaș Roșu (CR)',
  'Comportament violent — Cartonaș Roșu (CR)',
  'Ofsaid — Participare activă (Lovitură liberă indirectă)',
  'Lovitură liberă indirectă',
  'Lovitură de pedeapsă (Penalty)',
  'Lovitură de pedeapsă + CG / CR',
  'Lovitură de colț / Lovitură de poartă / Margine',
  'Conduită bancă tehnică — Avertisment / CG / CR'
];

function PremiumLockedNotice({ title = 'Funcționalitate Premium', onGoSubs }) {
  return (
    <div className="bg-white p-6 rounded-2xl border-2 border-amber-300 text-center space-y-3 max-w-xl mx-auto">
      <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mx-auto">
        <Lock className="w-5 h-5" />
      </div>
      <h3 className="font-black text-lg text-slate-900">{title}</h3>
      <p className="text-xs text-slate-600">
        Această secțiune este disponibilă pentru utilizatorii cu abonament Premium.
      </p>
      {onGoSubs && (
        <button
          type="button"
          onClick={onGoSubs}
          className="px-4 py-2.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs"
        >
          Vezi Abonamentele
        </button>
      )}
    </div>
  );
}

function getEmbedOrVideoSource(rawUrl = '') {
  const url = String(rawUrl || '').trim();
  if (!url) return { type: 'none', src: '' };

  if (url.startsWith('data:video/') || url.startsWith('blob:')) {
    return { type: 'video', src: url };
  }

  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return { type: 'iframe', src: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }

  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return { type: 'iframe', src: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }

  return { type: 'video', src: url };
}

function readVideoFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Nu s-a putut citi fișierul video.'));
    reader.readAsDataURL(file);
  });
}

export function FitnessTracker({ logs = [], onSave }) {
  const [testType, setTestType] = useState('SDS');
  const [lotLevel, setLotLevel] = useState('Lot C / Liga 3');
  const [resultValue, setResultValue] = useState('');
  const [metricDetail, setMetricDetail] = useState('');
  const [status, setStatus] = useState('Promovat');
  const [notesText, setNotesText] = useState('');

  const activeBenchmark = FITNESS_BENCHMARKS[testType] || FITNESS_BENCHMARKS['SDS'];

  function handleAdd(e) {
    e.preventDefault();
    if (!resultValue.trim()) return;
    const entry = {
      id: `fit-${Date.now()}`,
      testType,
      lotLevel,
      resultValue: resultValue.trim(),
      metricDetail: metricDetail.trim(),
      status,
      notes: notesText.trim(),
      date: new Date().toISOString().slice(0, 10)
    };
    onSave?.([entry, ...logs]);
    setResultValue('');
    setMetricDetail('');
    setNotesText('');
  }

  function handleRemove(id) {
    onSave?.(logs.filter(item => item.id !== id));
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-1">
        <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
          <Activity className="w-5 h-5 text-[#F5B800]" /> Pregătire Fizică & Bareme
        </h2>
        <p className="text-xs text-slate-600">
          Selectează testul pentru a vedea baremele pe loturi și înregistrează rezultatele detaliate.
        </p>
      </div>

      <div className="bg-amber-50/70 p-5 rounded-2xl border-2 border-[#F5B800] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase text-amber-900">
            Bareme Orientative • {activeBenchmark.label}
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white border border-amber-300 text-slate-800">
            Test selectat: {testType}
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {activeBenchmark.standards.map(st => (
            <div key={st.level} className="bg-white p-3 rounded-xl border border-amber-200 space-y-1">
              <div className="text-[11px] font-black text-slate-900">{st.level}</div>
              <div className="text-xs font-semibold text-emerald-700">{st.target}</div>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <div className="text-xs font-black uppercase text-slate-700">Adaugă Înregistrare Fizică Detaliată</div>
        <div className="grid sm:grid-cols-4 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Tip Test</label>
            <select
              value={testType}
              onChange={e => setTestType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
            >
              {Object.keys(FITNESS_BENCHMARKS).map(k => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Lot / Nivel Țintă</label>
            <select
              value={lotLevel}
              onChange={e => setLotLevel(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
            >
              <option value="Lot A / SuperLiga">Lot A / SuperLiga</option>
              <option value="Lot B / Liga 2">Lot B / Liga 2</option>
              <option value="Lot C / Liga 3">Lot C / Liga 3</option>
              <option value="AJF / Stagiar">AJF / Stagiar</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Rezultat / Scor</label>
            <input
              required
              placeholder="ex. 5.82s / 2.950m / Nivel 18.8"
              value={resultValue}
              onChange={e => setResultValue(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Statut Test</label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-bold"
            >
              <option value="Promovat">Promovat</option>
              <option value="În progres">În progres</option>
              <option value="Nepromovat">Nepromovat</option>
            </select>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <input
            placeholder="Detaliu suplimentar (ex. FC max 188 bpm, recuperare bună)"
            value={metricDetail}
            onChange={e => setMetricDetail(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            placeholder="Observații antrenament / condiții meteo..."
            value={notesText}
            onChange={e => setNotesText(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Salvează Înregistrarea Fizică
        </button>
      </form>

      <div className="space-y-2.5">
        {logs.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            Nu există încă înregistrări la pregătirea fizică.
          </div>
        ) : (
          logs.map((item, idx) => (
            <div
              key={item.id || idx}
              className="bg-white p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-black text-slate-900">
                    {item.testType || 'Test Fizic'} • <span className="text-emerald-700">{item.resultValue || item.text}</span>
                  </span>
                  {item.lotLevel && (
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                      {item.lotLevel}
                    </span>
                  )}
                  {item.status && (
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-black ${
                      item.status === 'Promovat'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'Nepromovat'
                        ? 'bg-red-100 text-red-700'
                        : 'bg-amber-100 text-amber-900'
                    }`}>
                      {item.status}
                    </span>
                  )}
                </div>
                <div className="text-slate-500">
                  {item.date || ''}
                  {item.metricDetail ? ` • ${item.metricDetail}` : ''}
                  {item.notes ? ` • ${item.notes}` : ''}
                </div>
              </div>
              {item.id && (
                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                  title="Șterge"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function VideoClipsTracker({ logs = [], onSave, isPremium = false, onGoSubs }) {
  const [title, setTitle] = useState('');
  const [law, setLaw] = useState('12');
  const [videoUrl, setVideoUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [decision, setDecision] = useState(DECISION_OPTIONS[4]);
  const [decisionTimeSec, setDecisionTimeSec] = useState('2.4');
  const [isCorrect, setIsCorrect] = useState('corecta');
  const [notesText, setNotesText] = useState('');
  const [uploadError, setUploadError] = useState('');

  if (!isPremium) {
    return <PremiumLockedNotice title="Faze Video — Exclusiv Abonament Premium" onGoSubs={onGoSubs} />;
  }

  const stats = useMemo(() => {
    const evaluated = logs.filter(l => l.isCorrect === 'corecta' || l.isCorrect === 'gresita' || typeof l.isCorrect === 'boolean');
    const correctCount = logs.filter(l => l.isCorrect === 'corecta' || l.isCorrect === true).length;
    const accuracyPct = evaluated.length > 0 ? Math.round((correctCount / evaluated.length) * 100) : 0;
    const times = logs.map(l => Number(l.decisionTimeSec)).filter(n => !Number.isNaN(n) && n > 0);
    const avgSec = times.length > 0 ? (times.reduce((a, b) => a + b, 0) / times.length).toFixed(1) : '0.0';
    return { total: logs.length, correctCount, accuracyPct, avgSec };
  }, [logs]);

  async function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('Fișierul este prea mare pentru salvare locală (max. 25 MB). Folosește un clip mai scurt sau un link.');
      return;
    }
    try {
      const dataUrl = await readVideoFileAsDataUrl(file);
      setVideoUrl(dataUrl);
      setUploadedFileName(file.name);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
    } catch (err) {
      setUploadError(err.message || 'Eroare la încărcarea fișierului.');
    }
  }

  function handleAdd(e) {
    e.preventDefault();
    if (!title.trim()) return;
    const clip = {
      id: `clip-${Date.now()}`,
      title: title.trim(),
      law: Number(law) || 12,
      videoUrl: videoUrl.trim(),
      fileName: uploadedFileName || '',
      decision,
      decisionTimeSec: Number(decisionTimeSec) || 0,
      isCorrect,
      notes: notesText.trim(),
      date: new Date().toISOString().slice(0, 10)
    };
    onSave?.([clip, ...logs]);
    setTitle('');
    setVideoUrl('');
    setUploadedFileName('');
    setNotesText('');
  }

  function handleDelete(id) {
    onSave?.(logs.filter(item => item.id !== id));
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[11px] font-black">
            Exclusiv Premium • Intrare în Raport de Promovare
          </span>
          <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
            <Video className="w-5 h-5 text-[#F5B800]" /> Faze Video Personale
          </h2>
          <p className="text-xs text-slate-600">
            Încarcă din telefon sau adaugă un link, notează decizia, timpul de reacție, dacă a fost corectă sau greșită și observațiile.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 text-[#F5B800] text-xs font-black flex items-center gap-1">
            <Award className="w-3.5 h-3.5" /> Acuratețe: {stats.accuracyPct}% ({stats.correctCount}/{stats.total})
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-slate-900 text-xs font-bold flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-700" /> Timp mediu: {stats.avgSec}s
          </span>
        </div>
      </div>

      <form onSubmit={handleAdd} className="bg-white p-5 rounded-2xl border-2 border-[#F5B800] space-y-3">
        <div className="text-xs font-black uppercase text-slate-800">Adaugă Fazǎ Video Nouă</div>

        <div className="grid sm:grid-cols-4 gap-3">
          <input
            required
            placeholder="Titlu fază (ex. Henț careu min. 64)"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="number"
            min={1}
            max={17}
            value={law}
            onChange={e => setLaw(e.target.value)}
            placeholder="Legea (1-17)"
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <label className="px-3 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <span className="truncate">{uploadedFileName || 'Din Telefon / Fișier'}</span>
            <input type="file" accept="video/*" onChange={handleFileChange} className="hidden" />
          </label>
        </div>

        <input
          placeholder="Sau lipește un link video (YouTube, Vimeo, .mp4)..."
          value={videoUrl.startsWith('data:') ? '' : videoUrl}
          onChange={e => {
            setVideoUrl(e.target.value);
            setUploadedFileName('');
          }}
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
        />
        {uploadError && <p className="text-xs font-bold text-red-600">{uploadError}</p>}

        <div className="grid sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Decizia luată</label>
            <select
              value={decision}
              onChange={e => setDecision(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
            >
              {DECISION_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Timp decizie (secunde)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={decisionTimeSec}
              onChange={e => setDecisionTimeSec(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">Evaluare decizie</label>
            <select
              value={isCorrect}
              onChange={e => setIsCorrect(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-bold"
            >
              <option value="corecta">Corectă</option>
              <option value="gresita">Greșită</option>
            </select>
          </div>
        </div>

        <input
          placeholder="Observații / argumentare..."
          value={notesText}
          onChange={e => setNotesText(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
        />

        <button
          type="submit"
          className="px-4 py-2.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" /> Salvează Faza & Trimite în Raport
        </button>
      </form>

      <div className="grid md:grid-cols-2 gap-4">
        {logs.map((item, idx) => {
          const media = getEmbedOrVideoSource(item.videoUrl);
          const ok = item.isCorrect === 'corecta' || item.isCorrect === true;
          return (
            <div key={item.id || idx} className="bg-white rounded-2xl border border-slate-200 overflow-hidden space-y-3 min-w-0">
              {media.type !== 'none' && (
                <div className="aspect-video w-full bg-slate-950">
                  {media.type === 'iframe' ? (
                    <iframe
                      src={media.src}
                      title={item.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <video src={media.src} controls className="w-full h-full object-contain bg-black" />
                  )}
                </div>
              )}
              <div className="p-4 space-y-2 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-black uppercase text-amber-700">Legea {item.law || 12}</span>
                    <h3 className="font-black text-sm text-slate-900">{item.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                      ok ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                    }`}>
                      {ok ? 'Corectă' : 'Greșită'}
                    </span>
                    {item.id && (
                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Șterge"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="font-semibold text-slate-800">Decizie: {item.decision}</div>
                <div className="text-slate-500">
                  Timp decizie: <strong>{item.decisionTimeSec || 0}s</strong> • {item.date || ''}
                </div>
                {item.notes && <p className="text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">{item.notes}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function VideoTestsSection({
  videos = [],
  onSave,
  responses = {},
  onSaveResponses,
  isAdmin = false,
  isPremium = false,
  onGoSubs
}) {
  const [title, setTitle] = useState('');
  const [lawNumber, setLawNumber] = useState('12');
  const [videoUrl, setVideoUrl] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [description, setDescription] = useState('');
  const [expectedDecision, setExpectedDecision] = useState(DECISION_OPTIONS[4]);
  const [explanation, setExplanation] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [draftAnswers, setDraftAnswers] = useState({});
  const [adminUploadMsg, setAdminUploadMsg] = useState('');

  if (!isPremium && !isAdmin) {
    return <PremiumLockedNotice title="Teste Video — Exclusiv Abonament Premium" onGoSubs={onGoSubs} />;
  }

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setLawNumber('12');
    setVideoUrl('');
    setUploadedFileName('');
    setDescription('');
    setExpectedDecision(DECISION_OPTIONS[4]);
    setExplanation('');
    setAdminUploadMsg('');
  }

  async function handleAdminDeviceFile(e) {
    const file = e.target.files?.[0];
    if (!file || !isAdmin) return;
    setAdminUploadMsg('');
    if (file.size > 25 * 1024 * 1024) {
      setAdminUploadMsg('Fișierul depășește 25 MB. Alege un fișier mai mic sau introdu un link video.');
      return;
    }
    try {
      const dataUrl = await readVideoFileAsDataUrl(file);
      setVideoUrl(dataUrl);
      setUploadedFileName(file.name);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
      setAdminUploadMsg(`Fișier încărcat din dispozitiv: ${file.name}`);
    } catch (err) {
      setAdminUploadMsg(err.message || 'Eroare la încărcarea fișierului.');
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isAdmin) return;
    if (!title.trim() || !videoUrl.trim()) return;

    const payload = {
      title: title.trim(),
      lawNumber: Number(lawNumber) || 12,
      videoUrl: videoUrl.trim(),
      fileName: uploadedFileName || '',
      description: description.trim(),
      expectedDecision: expectedDecision.trim(),
      explanation: explanation.trim()
    };

    if (editingId) {
      const updated = videos.map(v => (v.id === editingId ? { ...v, ...payload } : v));
      onSave?.(updated);
      resetForm();
      return;
    }

    const item = {
      id: `vtest-${Date.now()}`,
      ...payload,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    onSave?.([item, ...videos]);
    resetForm();
  }

  function handleEdit(item) {
    if (!isAdmin) return;
    setEditingId(item.id);
    setTitle(item.title || '');
    setLawNumber(String(item.lawNumber || 12));
    setVideoUrl(item.videoUrl || '');
    setUploadedFileName(item.fileName || '');
    setDescription(item.description || '');
    setExpectedDecision(item.expectedDecision || DECISION_OPTIONS[4]);
    setExplanation(item.explanation || '');
  }

  function handleDelete(id) {
    if (!isAdmin) return;
    onSave?.(videos.filter(v => v.id !== id));
    if (editingId === id) resetForm();
  }

  function handleUserAnswerSubmit(e, item) {
    e.preventDefault();
    const existing = responses[item.id] || {};
    const chosenDecision =
      draftAnswers[item.id]?.decision ??
      existing.decision ??
      DECISION_OPTIONS[4];
    const chosenNote =
      draftAnswers[item.id]?.note !== undefined
        ? draftAnswers[item.id].note
        : (existing.note || '');

    const hasExpected = Boolean(item.expectedDecision && String(item.expectedDecision).trim());
    const isCorrect = hasExpected
      ? String(chosenDecision).trim().toLowerCase() === String(item.expectedDecision).trim().toLowerCase()
      : null;

    const updatedResponses = {
      ...responses,
      [item.id]: {
        videoId: item.id,
        title: item.title,
        lawNumber: item.lawNumber || 12,
        decision: chosenDecision,
        expectedDecision: item.expectedDecision || '',
        isCorrect,
        note: String(chosenNote || '').trim(),
        explanation: item.explanation || '',
        answeredAt: new Date().toISOString()
      }
    };

    onSaveResponses?.(updatedResponses);
  }

  const answeredCount = videos.filter(v => Boolean(responses?.[v.id]?.decision)).length;

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[11px] font-black">
            Exclusiv Premium • Scor în Raportul de Promovare
          </span>
          <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
            <PlaySquare className="w-5 h-5 text-[#F5B800]" /> Teste Video
          </h2>
          <p className="text-xs text-slate-600">
            {isAdmin
              ? 'Ca administrator, poți încărca fișiere video din dispozitiv sau linkuri, edita și șterge testele video.'
              : 'Vizionează testele video și trimite decizia ta — răspunsul tău calculează scorul din Raportul de Promovare.'}
          </p>
        </div>
        {videos.length > 0 && (
          <span className="px-3 py-1.5 rounded-xl bg-slate-900 text-[#F5B800] text-xs font-black">
            Răspunsuri trimise: {answeredCount} / {videos.length}
          </span>
        )}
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
              placeholder="Link video sau fișier încărcat..."
              value={videoUrl.startsWith('data:') ? `[Fișier încărcat: ${uploadedFileName || 'video'}]` : videoUrl}
              onChange={e => {
                setVideoUrl(e.target.value);
                setUploadedFileName('');
              }}
              className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-sm"
            />
            <label className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
              <Upload className="w-3.5 h-3.5 text-[#F5B800] shrink-0" />
              <span className="truncate">Încarcă Fișier</span>
              <input type="file" accept="video/*" onChange={handleAdminDeviceFile} className="hidden" />
            </label>
          </div>

          {adminUploadMsg && (
            <div className="text-xs font-bold text-emerald-700">{adminUploadMsg}</div>
          )}

          <input
            placeholder="Întrebare / Indicație pentru arbitru..."
            value={description}
            onChange={e => setDescription(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <div className="grid sm:grid-cols-2 gap-3">
            <select
              value={expectedDecision}
              onChange={e => setExpectedDecision(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
            >
              {DECISION_OPTIONS.map(opt => (
                <option key={opt} value={opt}>Decizie așteptată: {opt}</option>
              ))}
            </select>
            <input
              placeholder="Explicație regulamentară oficială (opțional)..."
              value={explanation}
              onChange={e => setExplanation(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
            />
          </div>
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
            const savedResp = responses?.[item.id] || null;
            const currentDecision =
              draftAnswers[item.id]?.decision ??
              savedResp?.decision ??
              DECISION_OPTIONS[4];
            const currentNote =
              draftAnswers[item.id]?.note !== undefined
                ? draftAnswers[item.id].note
                : (savedResp?.note || '');

            return (
              <div key={item.id} className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between min-w-0">
                <div>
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

                  <div className="p-4 space-y-2 border-b border-slate-100">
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

                <form onSubmit={e => handleUserAnswerSubmit(e, item)} className="p-4 bg-slate-50/70 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-black text-slate-800">Decizia ta regulamentară:</label>
                    {savedResp && (
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                        savedResp.isCorrect === true
                          ? 'bg-emerald-100 text-emerald-800'
                          : savedResp.isCorrect === false
                          ? 'bg-red-100 text-red-800'
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {savedResp.isCorrect === true
                          ? 'CORECT • Contribuie la scor'
                          : savedResp.isCorrect === false
                          ? 'GREȘIT • Contribuie la scor'
                          : 'Evaluat'}
                      </span>
                    )}
                  </div>

                  <select
                    value={currentDecision}
                    onChange={e =>
                      setDraftAnswers(prev => ({
                        ...prev,
                        [item.id]: { ...prev[item.id], decision: e.target.value }
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-900"
                  >
                    {DECISION_OPTIONS.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>

                  <input
                    placeholder="Argumentare scurtă (opțional)..."
                    value={currentNote}
                    onChange={e =>
                      setDraftAnswers(prev => ({
                        ...prev,
                        [item.id]: { ...prev[item.id], note: e.target.value }
                      }))
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs"
                  />

                  <button
                    type="submit"
                    className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition"
                  >
                    {savedResp ? 'Actualizează Răspunsul & Scorul' : 'Trimite Răspunsul pentru Scor'}
                  </button>

                  {savedResp && (
                    <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-black">Rezultatul tău:</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                            savedResp.isCorrect === true
                              ? 'bg-emerald-100 text-emerald-800'
                              : savedResp.isCorrect === false
                              ? 'bg-red-100 text-red-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {savedResp.isCorrect === true
                            ? 'CORECT'
                            : savedResp.isCorrect === false
                            ? 'GREȘIT'
                            : 'FĂRĂ BAREM'}
                        </span>
                      </div>
                      {savedResp.note && (
                        <div className="text-slate-600">
                          <strong>Argumentele tale:</strong> {savedResp.note}
                        </div>
                      )}
                      {savedResp.expectedDecision && (
                        <div>
                          <strong>Răspunsul oficial / Decizia așteptată:</strong> {savedResp.expectedDecision}
                        </div>
                      )}
                      {savedResp.explanation && (
                        <div className="text-slate-600">
                          <strong>Explicație regulamentară:</strong> {savedResp.explanation}
                        </div>
                      )}
                    </div>
                  )}
                </form>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function EvaluationsTracker({ logs = [], matches = [], onSave }) {
  const [observerName, setObserverName] = useState('');
  const [matchName, setMatchName] = useState('');
  const [grade, setGrade] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [feedback, setFeedback] = useState('');
  const [editingId, setEditingId] = useState(null);

  function resetForm() {
    setEditingId(null);
    setObserverName('');
    setMatchName('');
    setGrade('');
    setDate(new Date().toISOString().slice(0, 10));
    setFeedback('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!observerName.trim() && !matchName.trim() && !grade.trim() && !feedback.trim()) {
      return;
    }

    const payload = {
      observerName: observerName.trim() || 'Observator',
      matchName: matchName.trim(),
      grade: grade.trim(),
      date: date || new Date().toISOString().slice(0, 10),
      feedback: feedback.trim()
    };

    if (editingId) {
      const updated = logs.map(item =>
        item.id === editingId ? { ...item, ...payload } : item
      );
      onSave?.(updated);
      resetForm();
      return;
    }

    const newItem = {
      id: `eval-${Date.now()}`,
      ...payload
    };
    onSave?.([newItem, ...logs]);
    resetForm();
  }

  function handleEdit(item) {
    setEditingId(item.id);
    setObserverName(item.observerName || '');
    setMatchName(item.matchName || '');
    setGrade(item.grade || '');
    setDate(item.date || new Date().toISOString().slice(0, 10));
    setFeedback(item.feedback || '');
  }

  function handleDelete(id) {
    onSave?.(logs.filter(item => item.id !== id));
    if (editingId === id) {
      resetForm();
    }
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#F5B800]" /> Evaluări & Rapoarte Observatori
          </h2>
          <p className="text-xs text-slate-600">
            Adaugă, editează sau șterge liber numele observatorului, meciul, nota și observațiile ({matches.length} meciuri înregistrate).
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
        <div className="text-xs font-black uppercase text-slate-700">
          {editingId ? 'Editează Evaluarea' : 'Adaugă Evaluare Nouă'}
        </div>

        <div className="grid sm:grid-cols-4 gap-3">
          <input
            placeholder="Nume observator"
            value={observerName}
            onChange={e => setObserverName(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            placeholder="Meci (ex. FC A - FC B)"
            value={matchName}
            onChange={e => setMatchName(e.target.value)}
            list="evaluations-matches-list"
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            placeholder="Notă / Calificativ (ex. 8.4)"
            value={grade}
            onChange={e => setGrade(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
          <input
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs"
          />
        </div>

        {matches.length > 0 && (
          <datalist id="evaluations-matches-list">
            {matches.map((m, i) => {
              const label = m.title || m.matchName || [m.homeTeam, m.awayTeam].filter(Boolean).join(' - ');
              return label ? <option key={m.id || i} value={label} /> : null;
            })}
          </datalist>
        )}

        <input
          placeholder="Feedback / Aspecte de îmbunătățit..."
          value={feedback}
          onChange={e => setFeedback(e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5"
          >
            {editingId ? <Edit3 className="w-4 h-4" /> : <CheckCircle className="w-4 h-4" />}
            {editingId ? 'Salvează Modificările' : 'Salvează Evaluarea'}
          </button>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs"
            >
              Anulează
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2.5">
        {logs.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            Nu există încă evaluări salvate.
          </div>
        ) : (
          logs.map((item, idx) => {
            const itemId = item.id || `eval-idx-${idx}`;
            return (
              <div
                key={itemId}
                className="bg-white p-4 rounded-2xl border border-slate-200 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-black text-slate-900">
                    <span>{item.observerName || 'Evaluare'}</span>
                    {item.matchName && (
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                        {item.matchName}
                      </span>
                    )}
                    {item.grade && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-950 text-[11px] font-black">
                        Notă: {item.grade}
                      </span>
                    )}
                    {item.date && (
                      <span className="text-[11px] font-semibold text-slate-500">
                        {item.date}
                      </span>
                    )}
                  </div>
                  {item.feedback && <p className="text-slate-600">{item.feedback}</p>}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEdit({ ...item, id: itemId })}
                    title="Editează"
                    className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(itemId)}
                    title="Șterge"
                    className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
