import React, { useMemo } from 'react';
import { Award, Printer, Activity, Video, ClipboardCheck, BookOpen } from 'lucide-react';

export const VIDEO_TEST_POINTS_PER_CORRECT = 0.5;
export const PASSING_GRADE_THRESHOLD = 7;

const PILLAR_WEIGHTS = {
  eval: 0.3,
  rules: 0.25,
  video: 0.25,
  fitness: 0.2
};

export function computeVideoTestGrade(correctCount = 0) {
  const safeCorrect = Math.max(0, Number(correctCount) || 0);
  return Number(Math.min(10, safeCorrect * VIDEO_TEST_POINTS_PER_CORRECT).toFixed(2));
}

export function computeCombinedPromotionAverage({
  videoTestsAccuracyPct = 0,
  videoTestGrade = null,
  hasVideoTests = false,
  otherScoresOn10 = []
}) {
  const scores = [...otherScoresOn10.filter(n => typeof n === 'number' && !Number.isNaN(n))];
  if (hasVideoTests) {
    const resolvedVideoGrade =
      typeof videoTestsAccuracyPct === 'number' && !Number.isNaN(videoTestsAccuracyPct)
        ? Number(((videoTestsAccuracyPct / 100) * 10).toFixed(2))
        : typeof videoTestGrade === 'number' && !Number.isNaN(videoTestGrade)
        ? Number(videoTestGrade.toFixed(2))
        : 0;
    scores.push(resolvedVideoGrade);
  }
  if (scores.length === 0) return 0;
  const sum = scores.reduce((acc, val) => acc + val, 0);
  return Number((sum / scores.length).toFixed(2));
}

function getPromotionChancesLabel(scoreOutOf100, combinedAvgOutOf10, hasAnyData) {
  if (!hasAnyData) {
    return {
      label: 'FĂRĂ DATE',
      description: 'Adaugă teste de teorie, faze/teste video, teste fizice sau evaluări de la observatori.'
    };
  }
  if (combinedAvgOutOf10 >= PASSING_GRADE_THRESHOLD && scoreOutOf100 >= PASSING_GRADE_THRESHOLD * 10) {
    return {
      label: 'ȘANSE RIDICATE • PROMOVAT',
      description: 'Ai atins pragul minim de 7.00 (70/100) pe baza rezultatelor actuale.'
    };
  }
  if (scoreOutOf100 >= 55 || combinedAvgOutOf10 >= 5.5) {
    return {
      label: 'ȘANSE MODERATE • ÎN PROGRES',
      description: 'Bază bună, dar mai este nevoie de creștere la teorie, video sau evaluări pentru a trece de 7.00.'
    };
  }
  return {
    label: 'ȘANSE SCĂZUTE • NEPROMOVAT',
    description: 'Scorul actual este sub pragul de promovare (7.00 / 70%). Concentrează-te pe capitolele cu procentaj mic.'
  };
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
    r => r && typeof r.isCorrect === 'boolean'
  );

  const videoTestCorrectCount = useMemo(() => {
    return videoTestResponseList.filter(r => r.isCorrect === true).length;
  }, [videoTestResponseList]);

  const videoTestGrade = useMemo(() => {
    return computeVideoTestGrade(videoTestCorrectCount);
  }, [videoTestCorrectCount]);

  // Răspunsurile la Teste Video contribuie doar la scor/procent/medie, fără să fie listate ca „înregistrate”
  const combinedVideoEntries = useMemo(() => {
    const fromManual = videoLogs
      .filter(v => typeof v.isCorrect === 'boolean')
      .map(v => ({
        id: v.id || `vlog-${Math.random()}`,
        category: v.category || 'Altele',
        isCorrect: v.isCorrect
      }));

    const fromVideoTests = videoTestResponseList.map(r => ({
      id: r.videoId || `vtest-${Math.random()}`,
      category: r.lawNumber ? `Legea ${r.lawNumber}` : 'Teste Video',
      isCorrect: r.isCorrect
    }));

    return [...fromManual, ...fromVideoTests];
  }, [videoLogs, videoTestResponseList]);

  const stats = useMemo(() => {
    const rulesScore = history.length > 0
      ? Math.max(
          0,
          Math.min(
            100,
            Math.round((history.reduce((sum, h) => sum + (Number(h.score) || 0), 0) / (history.length * 20)) * 100)
          )
        )
      : 0;

    const fitnessScore = fitnessLogs.length > 0
      ? Math.round(
          (fitnessLogs.filter(f => f.passed || f.status === 'Promovat').length / fitnessLogs.length) * 100
        )
      : 0;

    const hasAnyVideoData = combinedVideoEntries.length > 0;
    const videoCorrectTotal = combinedVideoEntries.filter(v => v.isCorrect).length;
    const videoScore = hasAnyVideoData
      ? Math.round((videoCorrectTotal / combinedVideoEntries.length) * 100)
      : 0;

    const numericGrades = evalLogs
      .map(e => Number(String(e.grade ?? '').replace(',', '.')))
      .filter(n => !Number.isNaN(n) && n > 0);

    const evalAvg = numericGrades.length > 0
      ? numericGrades.reduce((sum, g) => sum + g, 0) / numericGrades.length
      : 0;
    const evalScore = numericGrades.length > 0
      ? Math.min(100, Math.round((evalAvg / 10) * 100))
      : 0;

    const activityScore = Math.min(
      100,
      Math.round((completedCount / Math.max(totalLessons, 1)) * 60 + Math.min(matches.length, 8) * 5)
    );

    const weightedPillars = [
      { key: 'eval', label: 'Evaluări', value: evalScore, weight: PILLAR_WEIGHTS.eval, hasData: numericGrades.length > 0 },
      { key: 'rules', label: 'Regulament', value: rulesScore, weight: PILLAR_WEIGHTS.rules, hasData: history.length > 0 },
      { key: 'video', label: 'Video', value: videoScore, weight: PILLAR_WEIGHTS.video, hasData: hasAnyVideoData },
      { key: 'fitness', label: 'Fizic', value: fitnessScore, weight: PILLAR_WEIGHTS.fitness, hasData: fitnessLogs.length > 0 }
    ];

    const activeWeighted = weightedPillars.filter(p => p.hasData);
    const totalActiveWeight = activeWeighted.reduce((sum, p) => sum + p.weight, 0);

    const readinessIndex = totalActiveWeight > 0
      ? Math.round(
          activeWeighted.reduce((sum, p) => sum + p.value * (p.weight / totalActiveWeight), 0)
        )
      : 0;

    const combinedAvgOutOf10 = Number((readinessIndex / 10).toFixed(2));
    const isPromoted = activeWeighted.length > 0 && combinedAvgOutOf10 >= PASSING_GRADE_THRESHOLD;
    const chanceInfo = getPromotionChancesLabel(readinessIndex, combinedAvgOutOf10, activeWeighted.length > 0);

    const radarPillars = [
      { key: 'rules', label: 'Regulament', value: rulesScore, hasData: history.length > 0 },
      { key: 'fitness', label: 'Fizic', value: fitnessScore, hasData: fitnessLogs.length > 0 },
      { key: 'video', label: 'Video', value: videoScore, hasData: hasAnyVideoData },
      { key: 'eval', label: 'Evaluări', value: evalScore, hasData: numericGrades.length > 0 },
      { key: 'activity', label: 'Activitate', value: activityScore, hasData: completedCount > 0 || matches.length > 0 }
    ];

    const videoByCat = {};
    for (const v of combinedVideoEntries) {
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
      videoTestGrade,
      videoTestCorrectCount,
      evalAvg,
      evalScore,
      activityScore,
      readinessIndex,
      combinedAvgOutOf10,
      isPromoted,
      chanceInfo,
      hasAnyData: activeWeighted.length > 0,
      pillars: radarPillars,
      videoBreakdown
    };
  }, [
    history,
    fitnessLogs,
    combinedVideoEntries,
    videoTestGrade,
    videoTestCorrectCount,
    evalLogs,
    matches,
    completedCount,
    totalLessons
  ]);

  const targetThreshold = PASSING_GRADE_THRESHOLD * 10;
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
            Raport de Promovare — IFAB Mentor
          </h3>
          <p className="text-xs text-slate-600">
            Arbitru: <strong>{profile?.full_name || 'Arbitru'}</strong> • Categorie actuală: <strong>{profile?.category || 'Nesetat'}</strong> • Data raportului: <strong>{new Date().toLocaleDateString('ro-RO')}</strong>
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
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-bold text-[#F5B800] uppercase">
              <Award className="w-4 h-4" /> Scor Real de Promovare
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                !stats.hasAnyData
                  ? 'bg-slate-700 text-slate-300'
                  : stats.isPromoted
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-red-500/20 text-red-300 border border-red-400/40'
              }`}
            >
              {stats.chanceInfo.label}
            </span>
          </div>
          <div className="text-5xl font-black tabular-nums">
            {stats.readinessIndex}<span className="text-xl text-slate-400"> / 100</span>
          </div>
          <div className="text-xs font-bold text-amber-300">
            Medie combinată (1–10): {stats.combinedAvgOutOf10.toFixed(2)} / 10 (Minim {PASSING_GRADE_THRESHOLD}.00)
          </div>
          <div className="w-full h-3 rounded-full bg-slate-700 overflow-hidden">
            <div
              className={`h-full transition-all ${stats.isPromoted ? 'bg-emerald-500' : 'bg-[#F5B800]'}`}
              style={{ width: `${stats.readinessIndex}%` }}
            />
          </div>
          <p className="text-xs text-slate-300">
            Prag minim pentru promovare: <strong>nota {PASSING_GRADE_THRESHOLD}.00 ({targetThreshold}/100)</strong>.{' '}
            {stats.chanceInfo.description}{' '}
            {stats.hasAnyData && !stats.isPromoted
              ? `Mai ai nevoie de +${Math.max(0, Number((PASSING_GRADE_THRESHOLD - stats.combinedAvgOutOf10).toFixed(2)))} puncte la medie.`
              : ''}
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
          <div className="text-slate-600">{history.length} teste susținute • pondere 25%</div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="font-bold text-slate-500 flex items-center gap-1.5"><Activity className="w-3.5 h-3.5" /> Teste Fizice</div>
          <div className="text-2xl font-black text-slate-900">{fitnessLogs.length > 0 ? `${stats.fitnessScore}%` : 'Fără date'}</div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">{fitnessLogs.length} intrări • pondere 20%</span>
            {onNavigate && <button type="button" onClick={() => onNavigate('fitness')} className="text-amber-700 font-bold hover:underline print:hidden">Adaugă →</button>}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="font-bold text-slate-500 flex items-center gap-1.5"><Video className="w-3.5 h-3.5" /> Faze & Teste Video</div>
          <div className="text-2xl font-black text-slate-900">
            {combinedVideoEntries.length > 0 ? `${stats.videoScore}%` : 'Fără date'}
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">
              {videoTestResponseList.length > 0
                ? `${stats.videoTestCorrectCount} corecte (${stats.videoTestGrade.toFixed(1)} pct) • pondere 25%`
                : `${combinedVideoEntries.length} faze evaluate • pondere 25%`}
            </span>
            {onNavigate && <button type="button" onClick={() => onNavigate('video-tests')} className="text-amber-700 font-bold hover:underline print:hidden">Teste Video →</button>}
          </div>
        </div>
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
          <div className="font-bold text-slate-500 flex items-center gap-1.5"><ClipboardCheck className="w-3.5 h-3.5" /> Evaluări Observatori</div>
          <div className="text-2xl font-black text-slate-900">{evalLogs.length > 0 ? stats.evalAvg.toFixed(1) : 'Fără date'}</div>
          <div className="flex justify-between items-center">
            <span className="text-slate-600">{evalLogs.length} note salvate • pondere 30%</span>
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
    </div>
  );
}
