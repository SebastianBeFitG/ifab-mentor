import React, { useMemo } from 'react';
import { Award, Printer, Activity, Video, ClipboardCheck, BookOpen } from 'lucide-react';

export function computeCombinedPromotionAverage({
  videoTestsAccuracyPct = 0,
  hasVideoTests = false,
  otherScoresOn10 = []
}) {
  const scores = [...otherScoresOn10.filter(n => typeof n === 'number' && !Number.isNaN(n))];
  if (hasVideoTests) {
    scores.push(Number(((videoTestsAccuracyPct / 100) * 10).toFixed(2)));
  }
  if (scores.length === 0) return 0;
  const sum = scores.reduce((acc, val) => acc + val, 0);
  return Number((sum / scores.length).toFixed(2));
}

export default function PromotionReport({
  profile,
  history = [],
  matches = [],
  completedCount = 0,
  totalLessons = 1,
  onNavigate
}) {
  const notes = profile?.user_notes || {};
  const fitnessLogs = Array.isArray(notes.fitness_logs) ? notes.fitness_logs : [];
  const videoLogs = Array.isArray(notes.video_logs) ? notes.video_logs : [];
  const evalLogs = Array.isArray(notes.evaluation_logs) ? notes.evaluation_logs : [];

  const videoTestResponsesObj =
    notes.video_test_responses && typeof notes.video_test_responses === 'object'
      ? notes.video_test_responses
      : {};
  const videoTestResponseList = Object.values(videoTestResponsesObj).filter(
    r => r && (r.decision || r.title)
  );

  // Combinăm fazele video salvate manual cu deciziile trimise de utilizator la Teste Video
  const combinedVideoEntries = useMemo(() => {
    const fromManual = videoLogs.map(v => ({
      id: v.id || `vlog-${Math.random()}`,
      title: v.title || v.category || 'Fază video',
      category: v.category || 'Altele',
      decision: v.decision || '',
      note: v.note || '',
      isCorrect: typeof v.isCorrect === 'boolean' ? v.isCorrect : null,
      source: 'manual'
    }));

    const fromVideoTests = videoTestResponseList.map(r => ({
      id: r.videoId || `vtest-${Math.random()}`,
      title: r.title || 'Test Video',
      category: r.lawNumber ? `Legea ${r.lawNumber}` : 'Teste Video',
      decision: r.decision || '',
      note: r.note || '',
      isCorrect: typeof r.isCorrect === 'boolean' ? r.isCorrect : null,
      source: 'video_test'
    }));

    return [...fromManual, ...fromVideoTests];
  }, [videoLogs, videoTestResponseList]);

  const gradedVideoEntries = useMemo(
    () => combinedVideoEntries.filter(v => typeof v.isCorrect === 'boolean'),
    [combinedVideoEntries]
  );

  const stats = useMemo(() => {
    const rulesScore = history.length > 0
      ? Math.round((history.reduce((sum, h) => sum + (Number(h.score) || 0), 0) / (history.length * 20)) * 100)
      : 0;

    const fitnessScore = fitnessLogs.length > 0
      ? Math.round((fitnessLogs.filter(f => f.passed).length / fitnessLogs.length) * 100)
      : 0;

    const videoScore = gradedVideoEntries.length > 0
      ? Math.round((gradedVideoEntries.filter(v => v.isCorrect).length / gradedVideoEntries.length) * 100)
      : 0;

    const evalAvg = evalLogs.length > 0
      ? evalLogs.reduce((sum, e) => sum + (Number(e.grade) || 0), 0) / evalLogs.length
      : 0;
    const evalScore = evalLogs.length > 0 ? Math.min(100, Math.round((evalAvg / 9) * 100)) : 0;

    const activityScore = Math.min(
      100,
      Math.round((completedCount / Math.max(totalLessons, 1)) * 60 + Math.min(matches.length, 8) * 5)
    );

    const activePillars = [
      { key: 'rules', label: 'Regulament', value: rulesScore, hasData: history.length > 0 },
      { key: 'fitness', label: 'Fizic', value: fitnessScore, hasData: fitnessLogs.length > 0 },
      { key: 'video', label: 'Video', value: videoScore, hasData: gradedVideoEntries.length > 0 },
      { key: 'eval', label: 'Evaluări', value: evalScore, hasData: evalLogs.length > 0 },
      { key: 'activity', label: 'Activitate', value: activityScore, hasData: completedCount > 0 || matches.length > 0 }
    ];

    const withData = activePillars.filter(p => p.hasData);
    const otherScoresOn10 = activePillars
      .filter(p => p.key !== 'video' && p.hasData)
      .map(p => Number(((p.value / 100) * 10).toFixed(2)));

    const combinedAvgOutOf10 = computeCombinedPromotionAverage({
      videoTestsAccuracyPct: videoScore,
      hasVideoTests: gradedVideoEntries.length > 0,
      otherScoresOn10
    });

    const readinessIndex = withData.length > 0
      ? Math.round(withData.reduce((s, p) => s + p.value, 0) / withData.length)
      : 0;

    const videoByCat = {};
    for (const v of gradedVideoEntries) {
      const cat = v.category || 'Altele';
      if (!videoByCat[cat]) videoByCat[cat] = { total: 0, errors: 0 };
      videoByCat[cat].total += 1;
      if (!v.isCorrect) videoByCat[cat].errors += 1;
    }
    const videoBreakdown = Object.entries(videoByCat)
      .map(([cat, d]) => ({
        cat,
        total: d.total,
        errors: d.errors,
        acc: Math.round(((d.total - d.errors) / d.total) * 100)
      }))
      .sort((a, b) => a.acc - b.acc);

    return {
      rulesScore,
      fitnessScore,
      videoScore,
      evalAvg,
      evalScore,
      activityScore,
      readinessIndex,
      combinedAvgOutOf10,
      pillars: activePillars,
      videoBreakdown
    };
  }, [history, fitnessLogs, gradedVideoEntries, evalLogs, matches, completedCount, totalLessons]);

  const targetThreshold = 80;
  const cx = 130;
  const cy = 120;
  const maxR = 85;
  const radarPoints = stats.pillars.map((p, i) => {
    const angle = (Math.PI * 2 * i) / stats.pillars.length - Math.PI / 2;
    const r = (Math.max(p.value, 5) / 100) * maxR;
    return `${cx + r * Math.cos(angle)},${cy + r * Math.sin(angle)}`;
  }).join(' ');

  return (
    <div className="bg-white p-5 sm:p-7 rounded-2xl border-2 border-[#F5B800] space-y-6 shadow-sm min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1">
          <span className="inline-block px-3 py-0.5 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
            Exclusiv Premium • Date Reale
          </span>
          <h3 className="text-xl sm:text-2xl font-black text-slate-900">
            Raport de Promovare — {profile?.full_name || 'Arbitru'}
          </h3>
          <p className="text-xs text-slate-600">
            Categorie actuală: <strong>{profile?.category || 'Nesetat'}</strong> • Data raportului: <strong>{new Date().toLocaleDateString('ro-RO')}</strong>
          </p>
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 print:hidden"
        >
          <Printer className="w-4 h-4 text-[#F5B800]" /> Exportă / Printează PDF
        </button>
      </div>

      <div className="grid md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-5 p-5 rounded-2xl bg-slate-900 text-white space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-[#F5B800] uppercase">
            <Award className="w-4 h-4" /> Scor Real de Promovare
          </div>
          <div className="text-5xl font-black tabular-nums">
            {stats.readinessIndex}<span className="text-xl text-slate-400"> / 100</span>
          </div>
          <div className="text-xs font-bold text-amber-300">
            Medie combinată (1–10): {stats.combinedAvgOutOf10.toFixed(2)} / 10
          </div>
          <div className="w-full h-3 rounded-full bg-slate-700 overflow-hidden">
            <div
              className={`h-full transition-all ${stats.readinessIndex >= targetThreshold ? 'bg-emerald-500' : 'bg-[#F5B800]'}`}
              style={{ width: `${stats.readinessIndex}%` }}
            />
          </div>
          <p className="text-xs text-slate-300">
            Prag recomandat pentru promovare: <strong>{targetThreshold}/100</strong>.{' '}
            {stats.readinessIndex === 0
              ? 'Completează teste, faze video, fizic sau evaluări pentru calcul.'
              : stats.readinessIndex >= targetThreshold
              ? 'Nivel solid pentru pasul spre următorul eșalon.'
              : `Mai ai nevoie de +${targetThreshold - stats.readinessIndex} puncte pentru pragul recomandat.`}
          </p>
        </div>

        <div className="md:col-span-7 flex flex-col items-center bg-slate-50 rounded-2xl border border-slate-200 p-4">
          <div className="text-xs font-black uppercase text-slate-600 mb-2">Profil Real Arbitru (Radar)</div>
          <svg viewBox="0 0 260 240" className="w-full max-w-[260px] h-auto">
            {[0.25, 0.5, 0.75, 1].map(lvl => (
              <polygon
                key={lvl}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="1"
                points={stats.pillars.map((_, i) => {
                  const angle = (Math.PI * 2 * i) / stats.pillars.length - Math.PI / 2;
                  return `${cx + maxR * lvl * Math.cos(angle)},${cy + maxR * lvl * Math.sin(angle)}`;
                }).join(' ')}
              />
            ))}
            <polygon
              points={radarPoints}
              fill="rgba(245, 184, 0, 0.35)"
              stroke="#d97706"
              strokeWidth="2.5"
            />
            {stats.pillars.map((p, i) => {
              const angle = (Math.PI * 2 * i) / stats.pillars.length - Math.PI / 2;
              const tx = cx + (maxR + 22) * Math.cos(angle);
              const ty = cy + (maxR + 22) * Math.sin(angle);
              return (
                <text key={p.key} x={tx} y={ty} textAnchor="middle" className="fill-slate-800 text-[10px] font-bold">
                  {p.label} ({p.hasData ? `${p.value}%` : '—'})
                </text>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="font-bold text-slate-500 flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> Teste Regulament</div>
          <div className="text-2xl font-black text-slate-900">{history.length > 0 ? `${stats.rulesScore}%` : 'Fără date'}</div>
          <div className="text-slate-600">{history.length} teste susținute</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="font-bold text-slate-500 flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> Teste Fizice</div>
          <div className="text-2xl font-black text-slate-900">{fitnessLogs.length > 0 ? `${stats.fitnessScore}%` : 'Fără date'}</div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">{fitnessLogs.length} intrări</span>
            {onNavigate && <button type="button" onClick={() => onNavigate('fitness')} className="text-amber-700 font-bold hover:underline print:hidden">Adaugă →</button>}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="font-bold text-slate-500 flex items-center gap-1.5"><Video className="w-3.5 h-3.5" /> Faze & Teste Video</div>
          <div className="text-2xl font-black text-slate-900">
            {gradedVideoEntries.length > 0
              ? `${stats.videoScore}%`
              : combinedVideoEntries.length > 0
              ? `${combinedVideoEntries.length} trimise`
              : 'Fără date'}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">{combinedVideoEntries.length} faze analizate</span>
            {onNavigate && <button type="button" onClick={() => onNavigate('video-tests')} className="text-amber-700 font-bold hover:underline print:hidden">Teste Video →</button>}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="font-bold text-slate-500 flex items-center gap-1.5"><ClipboardCheck className="w-3.5 h-3.5" /> Evaluări Observatori</div>
          <div className="text-2xl font-black text-slate-900">{evalLogs.length > 0 ? stats.evalAvg.toFixed(1) : 'Fără date'}</div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">{evalLogs.length} note salvate</span>
            {onNavigate && <button type="button" onClick={() => onNavigate('evaluations')} className="text-amber-700 font-bold hover:underline print:hidden">Adaugă →</button>}
          </div>
        </div>
      </div>

      {stats.videoBreakdown.length > 0 && (
        <div className="p-4 rounded-2xl border border-slate-200 space-y-2.5">
          <div className="text-xs font-black uppercase text-slate-700">Acuratețe reală pe categorii / legi video</div>
          {stats.videoBreakdown.map(item => (
            <div key={item.cat} className="space-y-1 text-xs">
              <div className="flex justify-between font-bold">
                <span>{item.cat} ({item.total} faze, {item.errors} greșeli)</span>
                <span>{item.acc}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className={`h-full ${item.acc >= 80 ? 'bg-emerald-500' : item.acc >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                  style={{ width: `${item.acc}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {videoTestResponseList.length > 0 && (
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div className="text-xs font-black uppercase text-slate-700">
            Decizii date la Teste Video ({videoTestResponseList.length})
          </div>
          <div className="space-y-2 text-xs">
            {videoTestResponseList.map((r, idx) => (
              <div key={r.videoId || idx} className="p-3 rounded-xl bg-white border border-slate-200 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-slate-900">
                    {r.lawNumber ? `Legea ${r.lawNumber} • ` : ''}{r.title || 'Test Video'}
                  </span>
                  <span
                    className={`font-black ${
                      r.isCorrect === true
                        ? 'text-emerald-700'
                        : r.isCorrect === false
                        ? 'text-amber-700'
                        : 'text-slate-700'
                    }`}
                  >
                    {r.decision}
                    {r.isCorrect === true ? ' (Corect)' : r.isCorrect === false ? ' (Diferă)' : ''}
                  </span>
                </div>
                {r.note && <p className="text-slate-600">Argumentare: {r.note}</p>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
