import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  BookOpen, CheckCircle, Clock, Award, CreditCard, Shield, Users,
  MessageSquare, Calendar, LogOut, FileText, Send, RefreshCw, Trophy, Lock,
  Sparkles, Play, RotateCcw, CheckCircle2, XCircle, Tv, Layers, Plus, Trash2, Edit3, Bell,
  Activity, Video, ClipboardCheck, PlaySquare, ShieldCheck, AlertCircle
} from 'lucide-react';
import { supabase, PDF_BUCKET } from './supabase';
import { COUNTIES, COMPETITIONS, PLANS, SEED_LESSONS, SEED_QUESTIONS } from './data';
import Legea1Module from './components/Legea1Module';
import ModuleQuiz from './components/ModuleQuiz';
import AuthPhoto from './components/AuthPhoto';
import ProgressExtras from './components/ProgressExtras';
import Awards from './components/Awards';
import ProfileEditor, { Avatar } from './components/ProfileEditor';
import PromotionReport from './components/PromotionReport';
import { VideoClipsTracker, VideoTestsSection, EvaluationsTracker } from './components/PerformanceTrackers';

const CUSTOM_TESTS_STORAGE_KEY = 'ifab_mentor_custom_tests_v1';
const WEB3FORMS_ACCESS_KEY = '15fb2e80-ff00-4c5f-8b54-ff49bfaa58f7';
const BANK_IBAN = 'RO38REVO0000168762886038';
const SITE_ORIGIN = typeof window !== 'undefined' && window.location?.origin ? window.location.origin : 'https://www.ifabmentor.ro';
const BRAND_LOGO_URL = `${SITE_ORIGIN}/logo.png`;

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  '10minutemail.com',
  'guerrillamail.com',
  'throwaway.email',
  'yopmail.com'
]);

const FITNESS_PROTOCOLS = [
  {
    id: 'cooper',
    shortName: 'Cooper',
    title: 'Testul Cooper (12 Minute)',
    unitLabel: 'Distanță (m)',
    placeholder: 'ex. 2950',
    higherIsBetter: true,
    methodology:
      'Alergare continuă pe durata a 12 minute, măsurând distanța totală parcursă. În literatura de specialitate sportivă, servește ca reper orientativ de capacitate aerobă generală.',
    benchmarks: [
      { tier: 'Lot A / SuperLiga', target: '≥ 3.100 m', threshold: 3100 },
      { tier: 'Lot B / Liga 2', target: '≥ 2.950 m', threshold: 2950 },
      { tier: 'Lot C / Liga 3', target: '≥ 2.800 m', threshold: 2800 },
      { tier: 'AJF / Stagiar', target: '≥ 2.600 m', threshold: 2600 }
    ]
  },
  {
    id: 'sds',
    shortName: 'SDS',
    title: 'Single-Double-Single (SDS)',
    unitLabel: 'Timp mediu / segment (s)',
    placeholder: 'ex. 5.85',
    higherIsBetter: false,
    methodology:
      'Protocol interval de intensitate mare cu alergări single și double (cu întoarcere) și pauze scurte/serii, utilizat pentru eforturi intermitente intense specifice arbitrajului.',
    benchmarks: [
      { tier: 'Lot A / SuperLiga', target: '≤ 5.70 s', threshold: 5.7 },
      { tier: 'Lot B / Liga 2', target: '≤ 5.90 s', threshold: 5.9 },
      { tier: 'Lot C / Liga 3', target: '≤ 6.10 s', threshold: 6.1 },
      { tier: 'AJF / Stagiar', target: '≤ 6.40 s', threshold: 6.4 }
    ]
  },
  {
    id: 'ariet',
    shortName: 'ARIET',
    title: 'ARIET (Arbitru Intermitent)',
    unitLabel: 'Nivel atins',
    placeholder: 'ex. 18.4',
    higherIsBetter: true,
    methodology:
      'Test intermitent progresiv conceput pentru cerințele de alergare ale arbitrilor (accelerări, decelerații și alternarea ritmurilor de joc până la epuizare voluntară sau ratarea ritmului).',
    benchmarks: [
      { tier: 'Lot A / SuperLiga', target: '≥ Nivel 19.0', threshold: 19.0 },
      { tier: 'Lot B / Liga 2', target: '≥ Nivel 18.0', threshold: 18.0 },
      { tier: 'Lot C / Liga 3', target: '≥ Nivel 17.0', threshold: 17.0 },
      { tier: 'AJF / Stagiar', target: '≥ Nivel 15.5', threshold: 15.5 }
    ]
  },
  {
    id: 'yoyo',
    shortName: 'Yo-Yo',
    title: 'Yo-Yo Intermittent Recovery',
    unitLabel: 'Distanță (m) / Nivel',
    placeholder: 'ex. 2000',
    higherIsBetter: true,
    methodology:
      'Test pe navetă (2 × 20 m) cu faze scurte de recuperare activă între alergări, evaluând capacitatea de a repeta eforturi intense și de a recupera rapid.',
    benchmarks: [
      { tier: 'Lot A / SuperLiga', target: '≥ 2.200 m', threshold: 2200 },
      { tier: 'Lot B / Liga 2', target: '≥ 2.000 m', threshold: 2000 },
      { tier: 'Lot C / Liga 3', target: '≥ 1.760 m', threshold: 1760 },
      { tier: 'AJF / Stagiar', target: '≥ 1.520 m', threshold: 1520 }
    ]
  },
  {
    id: 'sprinturi',
    shortName: 'Sprinturi',
    title: 'Sprinturi Repetate (RSA)',
    unitLabel: 'Timp mediu sprint (s)',
    placeholder: 'ex. 6.02',
    higherIsBetter: false,
    methodology:
      'Serie de sprinturi scurte repetate (ex. 6 × 40 m cu recuperare controlată), măsurând viteza de deplasare și rezistența la oboseală pe parcursul repetărilor.',
    benchmarks: [
      { tier: 'Lot A / SuperLiga', target: '≤ 6.00 s', threshold: 6.0 },
      { tier: 'Lot B / Liga 2', target: '≤ 6.10 s', threshold: 6.1 },
      { tier: 'Lot C / Liga 3', target: '≤ 6.20 s', threshold: 6.2 },
      { tier: 'AJF / Stagiar', target: '≤ 6.45 s', threshold: 6.45 }
    ]
  }
];

function evaluateFitnessAgainstTier(protocol, tierName, rawValue) {
  const numeric = parseFloat(String(rawValue || '').replace(',', '.'));
  const tierSpec = protocol.benchmarks.find(b => b.tier === tierName) || protocol.benchmarks[2];
  if (Number.isNaN(numeric)) {
    return { status: 'Înregistrat', passed: null, targetText: tierSpec.target };
  }
  const passed = protocol.higherIsBetter ? numeric >= tierSpec.threshold : numeric <= tierSpec.threshold;
  return {
    status: passed ? 'Îndeplinit' : 'Sub barem',
    passed,
    targetText: tierSpec.target
  };
}

function RefereeFitnessSuite({ logs = [], onSave }) {
  const [selectedTestId, setSelectedTestId] = useState('cooper');
  const [selectedTier, setSelectedTier] = useState('Lot C / Liga 3');
  const [scoreInput, setScoreInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 10));

  const activeProtocol = useMemo(
    () => FITNESS_PROTOCOLS.find(p => p.id === selectedTestId) || FITNESS_PROTOCOLS[0],
    [selectedTestId]
  );

  const liveEvaluation = useMemo(
    () => evaluateFitnessAgainstTier(activeProtocol, selectedTier, scoreInput),
    [activeProtocol, selectedTier, scoreInput]
  );

  const visibleLogs = useMemo(() => {
    const list = Array.isArray(logs) ? logs : [];
    return list.filter(item => item && item.test_id === selectedTestId);
  }, [logs, selectedTestId]);

  function handleAddFitnessLog(e) {
    e.preventDefault();
    const cleanScore = scoreInput.trim();
    if (!cleanScore) return;
    const evalRes = evaluateFitnessAgainstTier(activeProtocol, selectedTier, cleanScore);
    const entry = {
      id: `fit-${Date.now()}`,
      test_id: activeProtocol.id,
      test_name: activeProtocol.shortName,
      tier: selectedTier,
      result: cleanScore,
      unit: activeProtocol.unitLabel,
      status: evalRes.status,
      passed: evalRes.passed,
      notes: notesInput.trim(),
      date: dateInput || new Date().toISOString().slice(0, 10)
    };
    const nextLogs = [entry, ...(Array.isArray(logs) ? logs : [])];
    onSave?.(nextLogs);
    setScoreInput('');
    setNotesInput('');
  }

  function handleDeleteFitnessLog(logId) {
    const nextLogs = (Array.isArray(logs) ? logs : []).filter(item => item.id !== logId);
    onSave?.(nextLogs);
  }

  return (
    <div className="space-y-6 min-w-0">
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-amber-700">
              Metodologie & Evaluare Fizică
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-0.5">
              Pregătire Fizică & Bareme (Cooper, SDS, ARIET, Yo-Yo, Sprinturi)
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Selectează testul pentru a consulta metodologia, reperele orientative pe loturi și a salva rezultatele tale.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-100 text-amber-950">
            Test activ: {activeProtocol.shortName}
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {FITNESS_PROTOCOLS.map(proto => {
            const active = proto.id === selectedTestId;
            return (
              <button
                key={proto.id}
                type="button"
                onClick={() => setSelectedTestId(proto.id)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                  active
                    ? 'bg-[#F5B800] text-slate-950 shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {proto.shortName}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-[#F5B800] space-y-4 min-w-0">
        <div className="space-y-1">
          <div className="text-xs font-black uppercase text-amber-700">
            Bareme Orientative • {activeProtocol.title}
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {activeProtocol.methodology}
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {activeProtocol.benchmarks.map(b => {
            const isTierSelected = selectedTier === b.tier;
            return (
              <button
                key={b.tier}
                type="button"
                onClick={() => setSelectedTier(b.tier)}
                className={`p-4 rounded-2xl border text-left transition space-y-1 min-w-0 ${
                  isTierSelected
                    ? 'bg-amber-50 border-[#F5B800] ring-2 ring-amber-200'
                    : 'bg-slate-50/70 border-slate-200 hover:bg-white'
                }`}
              >
                <div className="text-xs font-black text-slate-900">{b.tier}</div>
                <div className="text-sm font-black text-[#16A34A]">{b.target}</div>
                <div className="text-[11px] text-slate-500">Click pentru lotul țintă</div>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleAddFitnessLog} className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-4 min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-black text-base text-slate-900">
            Adaugă Înregistrare Fizică — {activeProtocol.shortName}
          </h3>
          {scoreInput.trim() !== '' && (
            <span
              className={`text-xs font-black px-3 py-1 rounded-full ${
                liveEvaluation.passed === true
                  ? 'bg-emerald-100 text-emerald-900'
                  : liveEvaluation.passed === false
                  ? 'bg-amber-100 text-amber-950'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Estimare ({selectedTier}): {liveEvaluation.status} (Țintă: {liveEvaluation.targetText})
            </span>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Protocol Test</label>
            <select
              value={selectedTestId}
              onChange={e => setSelectedTestId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white font-semibold"
            >
              {FITNESS_PROTOCOLS.map(p => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Lot / Categorie</label>
            <select
              value={selectedTier}
              onChange={e => setSelectedTier(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white font-semibold"
            >
              {activeProtocol.benchmarks.map(b => (
                <option key={b.tier} value={b.tier}>{b.tier}</option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">{activeProtocol.unitLabel}</label>
            <input
              required
              placeholder={activeProtocol.placeholder}
              value={scoreInput}
              onChange={e => setScoreInput(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Data</label>
            <input
              type="date"
              value={dateInput}
              onChange={e => setDateInput(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm bg-white"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <input
            placeholder="Observații (ex. pistă tartan, condiții meteo, puls, senzații)..."
            value={notesInput}
            onChange={e => setNotesInput(e.target.value)}
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm min-w-0"
          />
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs sm:text-sm shrink-0"
          >
            Salvează Rezultatul
          </button>
        </div>
      </form>

      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 space-y-3 min-w-0">
        <h3 className="font-black text-base text-slate-900">
          Istoric {activeProtocol.shortName} ({visibleLogs.length})
        </h3>
        {visibleLogs.length === 0 ? (
          <p className="text-xs text-slate-500">
            Nu există încă înregistrări pentru testul {activeProtocol.shortName}. Adaugă primul rezultat mai sus.
          </p>
        ) : (
          <div className="space-y-2">
            {visibleLogs.map(item => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs min-w-0"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-bold text-slate-900">
                    {item.date} • {item.tier} • <span className="text-slate-950">{item.result}</span>
                  </div>
                  {item.notes && <div className="text-slate-600 break-words">{item.notes}</div>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`px-2.5 py-1 rounded-full font-black ${
                      item.passed === true
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.passed === false
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {item.status || 'Înregistrat'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteFitnessLog(item.id)}
                    className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                    title="Șterge înregistrarea"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function validateStrictEmail(rawEmail = '') {
  const normalized = String(rawEmail || '').trim().toLowerCase();
  if (!normalized) {
    return { valid: false, email: '', error: 'Introdu o adresă de email.' };
  }
  if (!EMAIL_REGEX.test(normalized)) {
    return {
      valid: false,
      email: normalized,
      error: 'Adresă de email invalidă (ex: nume@domeniu.com). Nu sunt permise texte incomplete precum "alex@g".'
    };
  }
  const [, domain = ''] = normalized.split('@');
  if (domain.startsWith('.') || domain.endsWith('.') || domain.includes('..')) {
    return { valid: false, email: normalized, error: 'Domeniul adresei de email nu este valid.' };
  }
  if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
    return { valid: false, email: normalized, error: 'Adresele de email temporare nu sunt permise.' };
  }
  return { valid: true, email: normalized, error: '' };
}

function createBotChallenge() {
  const a = Math.floor(Math.random() * 8) + 2;
  const b = Math.floor(Math.random() * 7) + 1;
  return { a, b, answer: a + b };
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBrandEmailHtml({
  subject = 'Notificare IFAB Mentor',
  badgeBg = '#16a34a',
  badgeIcon = '✓',
  heading = 'Notificare IFAB Mentor',
  userName = 'Arbitru',
  paragraph1 = '',
  paragraph2 = '',
  calloutIcon = '🛡️',
  calloutText = '',
  ctaText = 'Accesează platforma →',
  ctaUrl = 'https://www.ifabmentor.ro',
  secondaryNote = 'Mulțumim că faci parte din comunitatea IFAB Mentor!'
}) {
  const safeName = escapeHtml(userName || 'Arbitru');
  const safeHeading = escapeHtml(heading);
  const safeP1 = escapeHtml(paragraph1);
  const safeP2 = escapeHtml(paragraph2);
  const safeCalloutIcon = escapeHtml(calloutIcon);
  const safeCalloutText = escapeHtml(calloutText);
  const safeCtaText = escapeHtml(ctaText);
  const safeCtaUrl = escapeHtml(ctaUrl || 'https://www.ifabmentor.ro');
  const safeNote = escapeHtml(secondaryNote);
  const safeSubject = escapeHtml(subject);

  return `<!DOCTYPE html>
<html lang="ro">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeSubject}</title>
</head>
<body style="margin:0; padding:16px; background-color:#eef1f5; font-family: Arial, Helvetica, sans-serif; color:#111827;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px; background-color:#ffffff; border-radius:14px; overflow:hidden; box-shadow:0 8px 24px rgba(0,0,0,0.12);">
          <tr>
            <td style="background-color:#111317; padding:18px 24px; border-bottom:4px solid #facc15;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td width="110" valign="middle">
                    <img src="${BRAND_LOGO_URL}" alt="IFAB Mentor" width="96" style="display:block; max-width:96px; height:auto; border:0; background-color:#ffffff; padding:6px; border-radius:10px;" />
                  </td>
                  <td valign="middle" style="padding-left:14px; border-left:2px solid #facc15;">
                    <div style="color:#ffffff; font-size:24px; font-weight:800; line-height:1.15; letter-spacing:0.2px;">IFAB Mentor</div>
                    <div style="color:#e5e7eb; font-size:12px; line-height:1.4; margin-top:4px;">
                      Învață regulamentul. Controlează jocul.<br />
                      Evoluează în carieră.
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <tr>
            <td style="padding:26px 28px 20px 28px; text-align:left; background-color:#ffffff;">
              <div style="text-align:center; margin-bottom:14px;">
                <span style="display:inline-block; width:54px; height:54px; line-height:54px; border-radius:50%; background-color:${escapeHtml(badgeBg)}; color:#ffffff; font-size:26px; font-weight:bold; box-shadow:0 3px 10px rgba(0,0,0,0.12);">
                  ${escapeHtml(badgeIcon)}
                </span>
              </div>

              <h1 style="margin:0 0 18px 0; text-align:center; font-size:26px; line-height:1.25; font-weight:800; color:#111827;">
                ${safeHeading}
              </h1>

              <p style="margin:0 0 12px 0; font-size:15px; line-height:1.5; font-weight:700; color:#111827;">
                Salut, ${safeName}!
              </p>

              ${safeP1 ? `<p style="margin:0 0 12px 0; font-size:15px; line-height:1.55; color:#1f2937;">${safeP1}</p>` : ''}
              ${safeP2 ? `<p style="margin:0 0 20px 0; font-size:15px; line-height:1.55; color:#1f2937;">${safeP2}</p>` : ''}

              ${safeCalloutText ? `
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#fef3c7; border-radius:10px; margin-bottom:22px;">
                <tr>
                  <td width="46" valign="middle" align="center" style="padding:14px 6px 14px 14px; font-size:22px;">
                    ${safeCalloutIcon}
                  </td>
                  <td valign="middle" style="padding:14px 16px 14px 6px; font-size:14px; line-height:1.45; color:#111827; font-weight:600;">
                    ${safeCalloutText}
                  </td>
                </tr>
              </table>` : ''}

              ${safeCtaText ? `
              <div style="text-align:center; margin:18px 0 20px 0;">
                <a href="${safeCtaUrl}" style="display:inline-block; background-color:#facc15; color:#111827; text-decoration:none; font-weight:800; font-size:15px; padding:13px 30px; border-radius:999px; box-shadow:0 3px 10px rgba(250,204,21,0.35);">
                  ${safeCtaText}
                </a>
              </div>` : ''}

              ${safeNote ? `
              <p style="margin:0 0 20px 0; text-align:center; font-size:14px; line-height:1.5; font-weight:700; color:#111827;">
                ${safeNote}
              </p>` : ''}

              <div style="border-left:3px solid #facc15; padding-left:12px; margin-top:8px;">
                <div style="font-size:13px; color:#374151; font-style:italic;">Cu respect,</div>
                <div style="font-size:15px; font-weight:800; color:#111827; margin-top:2px;">Echipa IFAB Mentor</div>
                <div style="font-size:13px; color:#111827; font-style:italic; margin-top:2px;">Împreună pentru performanță!</div>
              </div>
            </td>
          </tr>

          <tr>
            <td style="background-color:#111317; padding:16px 24px; border-top:4px solid #facc15;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td valign="middle" style="color:#ffffff; font-size:14px;">
                    <a href="https://www.ifabmentor.ro" style="color:#ffffff; text-decoration:none; margin-right:12px;">🌐</a>
                    <a href="https://www.ifabmentor.ro" style="color:#ffffff; text-decoration:none; margin-right:12px; font-weight:800;">f</a>
                    <a href="https://www.ifabmentor.ro" style="color:#ffffff; text-decoration:none; margin-right:12px;">▶</a>
                    <a href="https://www.ifabmentor.ro" style="color:#ffffff; text-decoration:none;">◎</a>
                  </td>
                  <td valign="middle" align="right">
                    <a href="https://www.ifabmentor.ro" style="color:#ffffff; font-size:14px; font-weight:800; text-decoration:none;">
                      www.ifabmentor.ro
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function dispatchBrandedEmail({ toEmail, userName, subject, emailPayload }) {
  if (!toEmail) return { ok: false, error: 'Lipsește adresa de email a destinatarului.' };

  const finalSubject = subject || emailPayload?.subject || 'Notificare IFAB Mentor';
  const recipientName = userName || 'Arbitru';
  const html = buildBrandEmailHtml({
    ...emailPayload,
    subject: finalSubject,
    userName: recipientName
  });
  const plainText = `${emailPayload?.heading || ''}\n\nSalut, ${recipientName}!\n\n${emailPayload?.paragraph1 || ''}\n${emailPayload?.paragraph2 || ''}\n\n${emailPayload?.calloutText || ''}\n\nLink: ${emailPayload?.ctaUrl || 'https://www.ifabmentor.ro'}\n\nCu respect,\nEchipa IFAB Mentor`;

  let deliveredToRecipient = false;
  if (supabase?.functions?.invoke) {
    try {
      const { data, error } = await supabase.functions.invoke('send-branded-email', {
        body: {
          to: toEmail,
          recipientName,
          subject: finalSubject,
          html,
          text: plainText
        }
      });
      if (!error && !data?.error) {
        deliveredToRecipient = true;
      }
    } catch {
      // ignoră
    }
  }

  try {
    await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `${finalSubject} [Destinatar: ${toEmail}]`,
        from_name: 'IFAB Mentor',
        recipient_email: toEmail,
        recipient_name: recipientName,
        message: `Destinatar intenționat: ${toEmail} (${recipientName})\n\n${plainText}`
      })
    });
  } catch {
    // ignoră
  }

  return {
    ok: deliveredToRecipient,
    deliveredToRecipient,
    warning: deliveredToRecipient
      ? ''
      : 'Edge Function „send-branded-email” nu este încă activă în Supabase — clientul va primi emailul direct după configurarea funcției de trimitere SMTP/Resend.'
  };
}

function redirectToBankingAppWithIban(iban = BANK_IBAN, planName = '', amountLabel = '') {
  const cleanIban = String(iban || BANK_IBAN).replace(/\s+/g, '');
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(cleanIban).catch(() => {});
  }

  const revolutUrl = `revolut://pay?iban=${encodeURIComponent(cleanIban)}${
    amountLabel ? `&note=${encodeURIComponent(`Abonament IFAB Mentor ${planName} - ${amountLabel}`)}` : ''
  }`;

  if (typeof window !== 'undefined') {
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
    if (isMobile) {
      window.location.href = revolutUrl;
    }
  }
}

async function triggerDeviceNotification({ title, body, targetTab = 'chat', channel = 'general', tag = 'ifab-mentor-notif' }) {
  if (typeof window === 'undefined') return;
  try {
    if ('Notification' in window && Notification.permission === 'granted') {
      const options = {
        body: String(body || ''),
        icon: BRAND_LOGO_URL,
        badge: BRAND_LOGO_URL,
        tag,
        renotify: true,
        data: { targetTab, channel }
      };

      if ('serviceWorker' in navigator && navigator.serviceWorker.ready) {
        const reg = await navigator.serviceWorker.ready;
        if (reg?.showNotification) {
          await reg.showNotification(String(title || 'IFAB Mentor'), options);
          return;
        }
      }

      const notif = new Notification(String(title || 'IFAB Mentor'), options);
      notif.onclick = () => {
        window.focus();
        if (typeof window.__ifabOpenNotificationTarget === 'function') {
          window.__ifabOpenNotificationTarget(targetTab, channel);
        }
        notif.close();
      };
    }
  } catch {
    // ignoră
  }
}

function isAdminNotificationChannel(ch = '') {
  return String(ch || '').startsWith('admin-notif');
}

function isAdminNotificationForUser(msg, currentUserId) {
  if (!msg || !currentUserId) return false;
  const ch = String(msg.channel || '');
  if (ch === 'admin-notif-all') return true;
  if (ch === `admin-notif-user-${currentUserId}`) return true;
  if (ch === 'admin-notif' && Array.isArray(msg.target_user_ids)) {
    return msg.target_user_ids.includes(currentUserId);
  }
  return false;
}

function buildTwentyQuestionSlots(existingQuestions = [], fallbackPool = SEED_QUESTIONS) {
  const pool = existingQuestions.length > 0
    ? existingQuestions
    : (fallbackPool.length > 0 ? fallbackPool : SEED_QUESTIONS);

  return Array.from({ length: 20 }, (_, idx) => {
    const src = existingQuestions[idx] || pool[idx % pool.length] || {
      law_number: 11,
      question_text: `Întrebarea ${idx + 1} – Completează enunțul regulamentar`,
      options: ['Varianta A', 'Varianta B', 'Varianta C', 'Varianta D'],
      correct_index: 0,
      explanation: 'Explicație regulamentară conform Legilor Jocului IFAB.'
    };
    const opts = Array.isArray(src.options) && src.options.length === 4
      ? [...src.options]
      : [src.o0 || 'Varianta A', src.o1 || 'Varianta B', src.o2 || 'Varianta C', src.o3 || 'Varianta D'];
    const rawCorrect = Number(src.correct_index ?? 0);
    const safeCorrect = [0, 1, 2, 3].includes(rawCorrect) ? rawCorrect : 0;

    return {
      id: src.id || `q-slot-${idx + 1}-${Date.now()}`,
      law_number: Number(src.law_number) || 11,
      question_text: src.question_text || '',
      options: opts,
      correct_index: safeCorrect,
      explanation: src.explanation || ''
    };
  });
}

function canUserAccessTestPreset(preset, { isAdmin, subscriptionPlan, isPaid }) {
  if (isAdmin) return true;
  const plan = String(subscriptionPlan || 'Basic');
  const requiredPlan = preset?.requiredPlan || (preset?.requiresPaid ? 'Standard' : 'Basic');
  if (requiredPlan === 'Basic' && !preset?.requiresPaid) return true;
  if (requiredPlan === 'Premium') return plan === 'Premium';
  return isPaid || plan === 'Standard' || plan === 'Premium';
}

function Logo() {
  return (
    <div className="flex items-center select-none shrink-0">
      <img
        src="/logo.png"
        alt="IFAB Mentor"
        className="h-14 w-auto object-contain"
      />
    </div>
  );
}

function getMessageKey(m) {
  if (m?.id !== undefined && m?.id !== null) return `id-${m.id}`;
  return `${m?.user_id || ''}|${m?.channel || ''}|${m?.sender_name || ''}|${m?.content || ''}|${m?.created_at || ''}`;
}

function mergeUniqueMessages(existingList, incomingList) {
  const map = new Map();
  for (const item of existingList || []) {
    if (!item) continue;
    map.set(getMessageKey(item), item);
  }
  for (const item of incomingList || []) {
    if (!item) continue;
    const key = getMessageKey(item);
    const prev = map.get(key);
    map.set(key, prev ? { ...prev, ...item } : item);
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(a?.created_at || 0).getTime() - new Date(b?.created_at || 0).getTime()
  );
}

const VIRTUAL_AWARDS = [
  {
    id: 'debutant-teren',
    title: 'Insigna „Debutant pe Teren”',
    xpRequired: 100,
    badgeLabel: 'Bronz • Nivel 1',
    description: 'Primul pas solid pe gazon: ai acumulat experiență inițială prin studiu, teste sau activitate.'
  },
  {
    id: 'tactician-ifab',
    title: 'Trofeul „Tactician IFAB”',
    xpRequired: 250,
    badgeLabel: 'Argint • Nivel 2',
    description: 'Demonstrezi stăpânire bună a regulamentului și consecvență în pregătirea săptămânală.'
  },
  {
    id: 'arbitru-lot',
    title: 'Medalia „Arbitru de Lot”',
    xpRequired: 500,
    badgeLabel: 'Aur • Nivel 3',
    description: 'Ritmul tău constant la teste, lecții și meciuri arată pregătire pentru un lot superior.'
  },
  {
    id: 'maestru-fluier',
    title: 'Coroana „Maestru al Fluierului”',
    xpRequired: 850,
    badgeLabel: 'Platină • Nivel 4',
    description: 'Experiență completă acumulată prin teste promovate și implicare activă în comunitate.'
  }
];

const LAWS_DETAILED_CATALOG = [
  {
    lawNumber: 1,
    title: 'Legea 1 – Terenul de joc',
    subtitle: 'Dimensiuni, marcaje, suprafețe, porți, zone tehnice și protocoale vizuale IFAB.',
    detailedSections: [
      {
        heading: 'Dimensiuni și suprafață',
        points: [
          'Terenul este dreptunghiular; linia de poartă este mai scurtă decât liniile de margine. La meciurile internaționale: lungime 100–110 m, lățime 64–75 m.',
          'Suprafața de joc trebuie să fie continuă, plană și sigură (gazon natural sau artificial omologat FIFA Quality PRO / Quality).',
          'Toate liniile au aceeași lățime (maximum 12 cm) și fac parte din suprafețele pe care le delimitează.'
        ]
      },
      {
        heading: 'Porți, suprafețe și steaguri',
        points: [
          'Distanța între stâlpii porții este de 7,32 m, iar înălțimea de la sol la marginea inferioară a barei transversale este de 2,44 m.',
          'Suprafața de poartă (5,5 m de la interiorul fiecărui stâlp și 5,5 m în teren) și suprafața de pedeapsă (16,5 m, cu punctul de pedeapsă la 11 m și arcul de cerc de 9,15 m) sunt marcate clar.',
          'Steagurile de colț au minimum 1,5 m înălțime, vârf neascuțit și sunt plasate în fiecare colț.'
        ]
      }
    ],
    simulation: {
      prompt: 'Comută între configurarea standard și verificarea marcajelor / zonei tehnice.',
      actionLabel: 'Simulează inspecție marcaje & porți',
      resetLabel: 'Resetează terenul',
      countdownSec: null,
      normalText: 'Dimensiuni conforme: poartă 7,32 m × 2,44 m, punct penalty la 11 m, linii ≤ 12 cm.',
      activeText: 'Inspecție completă: stâlpi/bară fixe, plase asigurate, arcuri de colț de 1 m și zonă tehnică delimitată.'
    },
    scenario: {
      question: 'Un stâlp al porții se dislocă ușor și nu poate fi reparat rapid înainte de începerea meciului. Ce decizie se impune conform Legii 1?',
      options: [
        'Meciul începe și se remediază la pauză',
        'Meciul nu începe / se oprește până când poarta este reparată sau înlocuită în siguranță',
        'Se marchează gol doar pe cealaltă poartă'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 1.10, dacă bara transversală este dislocată sau ruptă și nu poate fi reparată, jocul se oprește până la remediere sau înlocuire.'
    }
  },
  {
    lawNumber: 2,
    title: 'Legea 2 – Mingea',
    subtitle: 'Specificații tehnice, presiune, înlocuirea mingii deteriorate și mingi suplimentare.',
    detailedSections: [
      {
        heading: 'Calități și dimensiuni obligatorii',
        points: [
          'Mingea este sferică, dintr-un material adecvat, cu circumferința de 68–70 cm și greutatea de 410–450 g la începutul meciului.',
          'Presiunea aerului este cuprinsă între 0,6 și 1,1 atmosfere (600–1.100 g/cm²) la nivelul mării.',
          'Poate purta sigla competiției sau marcaje aprobate, fără a afecta vizibilitatea sau siguranța.'
        ]
      },
      {
        heading: 'Mingea deteriorată și reluarea jocului',
        points: [
          'Dacă mingea se sparge sau se deteriorează în timpul jocului, jocul este oprit și reluat printr-o minge de arbitru.',
          'Dacă mingea se deteriorează la lovitura de începere, lovitura de poartă, lovitura de colț, lovitură liberă sau lovitură de pedeapsă (înainte de contactul cu jucătorul/bara/stâlpii), reluarea se repetă.',
          'Mingile suplimentare amplasate în jurul terenului fac parte din echipamentul de joc și sunt supuse controlului arbitrului.'
        ]
      }
    ],
    simulation: {
      prompt: 'Testează detecția unei mingi deteriorate în timpul fazei de joc.',
      actionLabel: 'Simulează minge deteriorată',
      resetLabel: 'Revino la minge regulamentară',
      countdownSec: null,
      normalText: 'Minge regulamentară (68–70 cm, 410–450 g, 0,6–1,1 atm) în joc normal.',
      activeText: 'Defecțiune la minge! Joc oprit imediat și reluat prin minge de arbitru (sau repetare la reluări directe).'
    },
    scenario: {
      question: 'La executarea unei lovituri de pedeapsă, mingea se dezumflă/deteriorează după ce lovește bara transversală și intră în poartă. Ce decizi?',
      options: [
        'Gol valabil',
        'Lovitură liberă indirectă în apărare',
        'Se repetă lovitura de pedeapsă'
      ],
      correctIndex: 2,
      explanation: 'Conform Legii 2.2, dacă mingea se deteriorează la lovitura de pedeapsă înainte de a atinge un jucător, bara sau stâlpii (sau dacă se sparge în timpul execuției), lovitura se repetă.'
    }
  },
  {
    lawNumber: 3,
    title: 'Legea 3 – Jucătorii',
    subtitle: 'Numărul de jucători, limita de 10 secunde la înlocuire, efectiv minim și căpitanul.',
    detailedSections: [
      {
        heading: 'Efectivul echipei și efectivul minim',
        points: [
          'Un meci se dispută între două echipe formate din maximum 11 jucători fiecare, dintre care unul este portar.',
          'Meciul nu poate începe și nu poate continua dacă oricare dintre echipe are mai puțin de 7 jucători.',
          'Fiecare echipă are un căpitan pe teren care poartă o banderolă de identificare.'
        ]
      },
      {
        heading: 'Înlocuiri, limita de 10 secunde și abateri',
        points: [
          'Jucătorul înlocuit are la dispoziție 10 secunde pentru a părăsi terenul; dacă întârzie nejustificat (fără motiv medical/de siguranță), rezerva intră abia la prima oprire după 1 minut de joc.',
          'Rezerva intră pe teren doar după ce jucătorul înlocuit a ieșit, prin dreptul liniei mediane, după semnalul arbitrului.',
          'Dacă o persoană neautorizată / jucător suplimentar intră pe teren și interferează cu jocul, se acordă lovitură liberă directă sau minge de arbitru conform Legii 3.7.'
        ]
      }
    ],
    simulation: {
      prompt: 'Pornește cronometrul de 10 secunde pentru ieșirea jucătorului înlocuit.',
      actionLabel: 'Pornește cronometru ieșire (10s)',
      resetLabel: 'Resetează cronometrul',
      countdownSec: 10,
      normalText: 'Jucătorul iese pe la cea mai apropiată linie sau linia mediană; rezerva așteaptă semnalul.',
      activeText: 'Timpul de 10s a expirat! Rezerva așteaptă până la prima oprire după 1 minut de joc efectiv.'
    },
    scenario: {
      question: 'Care este numărul minim de jucători necesar pentru ca un meci să poată continua regulamentar?',
      options: ['6 jucători', '7 jucători', '8 jucători'],
      correctIndex: 1,
      explanation: 'Conform Legii 3.1, un meci nu poate începe și nu poate continua dacă oricare dintre echipe are mai puțin de 7 jucători.'
    }
  },
  {
    lawNumber: 4,
    title: 'Legea 4 – Echipamentul jucătorilor',
    subtitle: 'Echipamentul obligatoriu, accesorii acoperite, obiecte interzise și pierderea accidentală.',
    detailedSections: [
      {
        heading: 'Echipament obligatoriu și culori',
        points: [
          'Echipamentul de bază obligatoriu: tricou cu mâneci, șort, jambiere, apărători pentru tibie și ghete.',
          'Apărătorile pentru tibie trebuie să fie acoperite în întregime de jambiere, fabricate dintr-un material adecvat și să ofere protecție rezonabilă.',
          'Portarul poartă echipament care îl diferențiază clar de ceilalți jucători și de arbitri.'
        ]
      },
      {
        heading: 'Obiecte periculoase și pierderea accidentală',
        points: [
          'Sunt interzise bijuteriile, lanțurile, inelele, brățările, ceasurile sau orice obiect care prezintă pericol; nu este permisă acoperirea lor cu bandă adezivă.',
          'Accesoriile nepericuloase (ex. protecții de cap, măști moi, ochelari sport) sunt permise dacă sunt sigure.',
          'Dacă un jucător își pierde accidental o gheată sau o apărătoare și joacă mingea / marchează înainte de a o reface, golul este valabil.'
        ]
      }
    ],
    simulation: {
      prompt: 'Verifică respectarea echipamentului și a regulii privind pierderea accidentală.',
      actionLabel: 'Simulează control echipament',
      resetLabel: 'Resetează controlul',
      countdownSec: null,
      normalText: 'Apărători acoperite complet de jambiere; fără bijuterii sau obiecte periculoase.',
      activeText: 'Echipament neconform detectat! Jucătorul părăsește terenul pentru remediere înainte de a reintra.'
    },
    scenario: {
      question: 'Un atacant își pierde accidental o gheată în alergare și, imediat, înscrie un gol. Ce decide arbitrul?',
      options: [
        'Anulează golul pentru echipament incomplet',
        'Golul este valabil (pierderea a fost accidentală)',
        'Repetă faza de la centrul terenului'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 4.2, dacă un jucător își pierde accidental o gheată sau o apărătoare și joacă mingea / marchează imediat, nu este o abatere și golul este valabil.'
    }
  },
  {
    lawNumber: 5,
    title: 'Legea 5 – Arbitrul',
    subtitle: 'Autoritate, aplicarea avantajului, regula de 1 minut la accidentări și tehnologia pe teren.',
    detailedSections: [
      {
        heading: 'Competențe și decizii',
        points: [
          'Arbitrul are autoritatea deplină de a aplica Legile Jocului în legătură cu meciul pentru care a fost desemnat.',
          'Deciziile arbitrului privind faptele legate de joc (inclusiv dacă este gol și rezultatul meciului) sunt definitive.',
          'Arbitrul poate acorda avantaj și atunci când o reluare a jocului este efectuată incorect, dacă avantajează echipa nevinovată.'
        ]
      },
      {
        heading: 'Accidentări, protocolul de 1 minut și tehnologie',
        points: [
          'Jucătorul de câmp evaluat/tratat pe teren (sau care întrerupe jocul prin accidentare) iese și stă în afara terenului 1 minut după reluare (cu excepțiile prevăzute de Legea 5).',
          'Arbitrul ține evidența timpului, sancționează abaterile disciplinare (CG / CR) și poate utiliza sistemele de comunicare și tehnologia (VAR, GLT, SAOT).',
          'Arbitrul poate modifica o decizie doar până la reluarea jocului sau până la fluierul de final al reprizei/meciului.'
        ]
      }
    ],
    simulation: {
      prompt: 'Simulează semnalul de avantaj / protocolul de 1 minut în afara terenului.',
      actionLabel: 'Activează semnal Avantaj / 1 min',
      resetLabel: 'Revino la poziția de bază',
      countdownSec: null,
      normalText: 'Arbitrul menține unghiul diagonal și contactul vizual cu mingea și jucătorii.',
      activeText: 'Avantaj acordat / Jucător în afara terenului (regula de 1 minut după reluare).'
    },
    scenario: {
      question: 'Până când poate arbitrul să își modifice o decizie anterioară dacă își dă seama că este incorectă?',
      options: [
        'Oricând, chiar și după fluierul de final al meciului',
        'Până la reluarea jocului (sau până la finalul reprizei/meciului)',
        'Doar după consultarea căpitanilor'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 5.2, arbitrul nu poate modifica o decizie după ce a reluat jocul sau a fluierat finalul reprizei/meciului (cu excepția unor situații speciale de repunere/penalty la final).'
    }
  },
  {
    lawNumber: 6,
    title: 'Legea 6 – Alți oficiali de meci',
    subtitle: 'Arbitri asistenți, al 4-lea oficial, arbitri asistenți suplimentari și echipa VAR/AVAR.',
    detailedSections: [
      {
        heading: 'Arbitrii asistenți (AA1 / AA2)',
        points: [
          'Semnalizează depășirea în întregime a liniilor de margine și de poartă, echipa care are dreptul la reluare, poziția de ofsaid, înlocuirile și abaterile din afara câmpului vizual al arbitrului.',
          'Ajută la controlul poziției portarului pe linia porții la loviturile de pedeapsă.'
        ]
      },
      {
        heading: 'Al 4-lea oficial și VAR / AVAR',
        points: [
          'Al 4-lea oficial gestionează procedura de înlocuire, verificarea echipamentului, mingile de rezervă, tabela de prelungiri și conduita în suprafața tehnică.',
          'VAR și AVAR asistă arbitrul în caz de eroare clară și evidentă sau incident grav neobservat la gol/fără gol, penalty, cartonaș roșu direct și confuzie de identitate.'
        ]
      }
    ],
    simulation: {
      prompt: 'Testează semnalizarea fanionului de către arbitrul asistent.',
      actionLabel: 'Ridică fanionul (AA)',
      resetLabel: 'Coboară fanionul',
      countdownSec: null,
      normalText: 'AA este pe linie, pregătit să urmărească ofsaidul și ieșirile mingii.',
      activeText: 'Semnal cu fanionul ridicat! AA menține semnalul până când arbitrul îl observă și îl confirmă.'
    },
    scenario: {
      question: 'Cine are întotdeauna decizia finală atunci când există o analiză VAR sau o semnalizare a arbitrului asistent?',
      options: [
        'Arbitrul asistent',
        'Arbitrul principal',
        'Arbitrul VAR'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 6, ceilalți oficiali sprijină desfășurarea meciului, dar decizia finală îi aparține întotdeauna arbitrului.'
    }
  },
  {
    lawNumber: 7,
    title: 'Legea 7 – Durata meciului',
    subtitle: 'Reprize de 45 de minute, pauze, prelungiri pentru timp pierdut și lovituri de pedeapsă.',
    detailedSections: [
      {
        heading: 'Durata regulamentară și pauzele',
        points: [
          'Meciul constă în două reprize egale de câte 45 de minute, dacă nu s-a convenit altfel conform regulamentului competiției.',
          'Jucătorii au dreptul la o pauză la jumătatea meciului, de maximum 15 minute (scurtă pauză de hidratare/răcorire dacă este prevăzută).'
        ]
      },
      {
        heading: 'Prelungirile și finalul reprizei',
        points: [
          'Arbitrul adaugă timp la finalul fiecărei reprize pentru a compensa timpul pierdut (înlocuiri, evaluări/accidentări, tragere de timp, sancțiuni, VAR, celebrări).',
          'Durata prelungirilor poate fi mărită de arbitru, dar nu micșorată după anunțare.',
          'Dacă o lovitură de pedeapsă trebuie executată sau repetată, repriza se prelungește până la finalizarea ei.'
        ]
      }
    ],
    simulation: {
      prompt: 'Simulează adăugarea minutelor de prelungire pentru opririle din repriză.',
      actionLabel: 'Afișează prelungiri (+4 min)',
      resetLabel: 'Resetează cronometrul',
      countdownSec: null,
      normalText: 'Timp regulamentar în desfășurare (2 × 45 min).',
      activeText: 'Prelungiri afișate (+4 min): reprezintă durata minimă; arbitrul o poate prelungi dacă mai apar opriri.'
    },
    scenario: {
      question: 'S-au afișat 3 minute de prelungire, dar în minutul 90+2 are loc o accidentare cu întrerupere de 2 minute. Ce face arbitrul?',
      options: [
        'Fluiere finalul exact la 90+3',
        'Poate mări prelungirile pentru a compensa timpul pierdut suplimentar',
        'Anulează prelungirile'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 7.3, prelungirea indicată este minimă; arbitrul o poate mări (dar nu micșora) pentru a compensa timpul pierdut.'
    }
  },
  {
    lawNumber: 8,
    title: 'Legea 8 – Începerea și reluarea jocului',
    subtitle: 'Lovitura de începere și mingea de arbitru (posesie, suprafața de pedeapsă și interferențe).',
    detailedSections: [
      {
        heading: 'Lovitura de începere',
        points: [
          'Se execută la începutul fiecărei reprize, la începutul reprizelor de prelungiri (unde este cazul) și după fiecare gol marcat.',
          'Toți jucătorii (cu excepția celui care execută) se află în propria jumătate de teren; adversarii echipei care execută stau la minimum 9,15 m de minge.',
          'Mingea este în joc când este lovită și se mișcă în mod clar; se poate înscrie direct gol împotriva adversarului.'
        ]
      },
      {
        heading: 'Mingea de arbitru',
        points: [
          'Mingea este în joc în momentul în care atinge solul.',
          'În afara suprafeței de pedeapsă, mingea de arbitru se acordă echipei care a păstrat / ar fi păstrat sau câștigat posesia (inclusiv după o reluare), sau ultimei echipe care a atins mingea.',
          'Dacă mingea atinge un oficial de meci sau agent extern, reluarea se face din locul în care s-a produs contactul.'
        ]
      }
    ],
    simulation: {
      prompt: 'Execută o lovitură de începere de la centrul terenului.',
      actionLabel: 'Execută lovitura de începere',
      resetLabel: 'Resetează centrul',
      countdownSec: null,
      normalText: 'Mingea este nemișcată pe punctul central; jucătorii în jumătatea proprie.',
      activeText: 'Mingea a fost lovită și se mișcă în mod clar — mingea este în joc!'
    },
    scenario: {
      question: 'În ce moment intră mingea în joc la o minge de arbitru?',
      options: [
        'Când arbitrul o lasă să cadă din mână',
        'În momentul în care atinge solul',
        'Când este atinsă de primul jucător'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 8.2, mingea este în joc în momentul în care atinge solul.'
    }
  },
  {
    lawNumber: 9,
    title: 'Legea 9 – Mingea în joc și afară din joc',
    subtitle: 'Depășirea completă a liniilor, ricoșeuri și contactul mingii cu oficialii de meci.',
    detailedSections: [
      {
        heading: 'Când este mingea afară din joc',
        points: [
          'Mingea este afară din joc când a depășit în întregime linia de poartă sau linia de margine, pe sol sau în aer.',
          'Mingea este afară din joc și când jocul a fost oprit de arbitru.'
        ]
      },
      {
        heading: 'Când este mingea în joc',
        points: [
          'Mingea este în joc în toate celelalte momente, inclusiv când ricoșează din stâlpii porții, bara transversală sau steagul de colț și rămâne în teren.',
          'Dacă mingea lovește un oficial de meci și rămâne în teren, jocul continuă, cu excepția cazului în care oficialul împiedică un atac promițător, mingea intră direct în poartă sau se schimbă posesia — situații în care se reia cu minge de arbitru.'
        ]
      }
    ],
    simulation: {
      prompt: 'Testează diferența dintre mingea pe linie și depășirea completă a liniei.',
      actionLabel: 'Depășește linia în întregime',
      resetLabel: 'Revino pe linie / în teren',
      countdownSec: null,
      normalText: 'Mingea se află încă parțial pe linie sau în teren: ÎN JOC.',
      activeText: 'Mingea a depășit în întregime linia: AFARĂ DIN JOC!'
    },
    scenario: {
      question: 'Mingea este în aer, dar proiecția ei pe sol se află pe linia de margine. Este mingea afară din joc?',
      options: [
        'Da, este afară din joc',
        'Nu, mingea este în joc cât timp nu a depășit în întregime linia',
        'Depinde de decizia arbitrului asistent'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 9.1, mingea este afară din joc doar când a depășit în întregime linia de poartă sau linia de margine, pe sol sau în aer.'
    }
  },
  {
    lawNumber: 10,
    title: 'Legea 10 – Stabilirea rezultatului unui meci',
    subtitle: 'Înscrierea golului, departajarea echipelor și regulile loviturilor de departajare.',
    detailedSections: [
      {
        heading: 'Gol marcat regulamentar',
        points: [
          'Un gol este marcat când mingea depășește în întregime linia porții, între stâlpi și sub bara transversală, cu condiția să nu fi fost comisă nicio abatere de către echipa care a înscris.',
          'Echipa care marchează mai multe goluri în timpul meciului câștigă; dacă scorul este egal, regulamentul competiției poate prevedea prelungiri și/sau lovituri de departajare.'
        ]
      },
      {
        heading: 'Lovituri de departajare (penalty-uri)',
        points: [
          'Executantul atinge mingea o singură dată; dubla atingere accidentală: dacă mingea intră în poartă se repetă, dacă nu intră este ratată.',
          'Dacă atât portarul, cât și executantul comit o abatere simultan la loviturile de departajare, execuția este înregistrată ca ratată și executantul primește cartonaș galben.'
        ]
      }
    ],
    simulation: {
      prompt: 'Simulează trecerea mingii peste linia porții între stâlpi și sub bară.',
      actionLabel: 'Simulează GOL regulamentar',
      resetLabel: 'Resetează faza de poartă',
      countdownSec: null,
      normalText: 'Mingea nu a depășit complet linia porții — jocul continuă.',
      activeText: 'GOL! Mingea a depășit în întregime linia porții între stâlpi și sub bara transversală.'
    },
    scenario: {
      question: 'La loviturile de departajare, executantul lovește accidental mingea cu ambele picioare simultan și mingea intră în poartă. Ce se decide?',
      options: [
        'Gol valabil',
        'Se repetă lovitura de departajare',
        'Lovitura este ratată'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 10.3, la loviturile de departajare, o dublă atingere accidentală se repetă dacă mingea intră în poartă.'
    }
  },
  {
    lawNumber: 11,
    title: 'Legea 11 – Ofsaidul',
    subtitle: 'Poziția de ofsaid, participarea activă la joc și excepțiile directe.',
    detailedSections: [
      {
        heading: 'Poziția de ofsaid',
        points: [
          'Un jucător este în poziție de ofsaid dacă orice parte a capului, trunchiului sau picioarelor se află în jumătatea adversă și mai aproape de linia porții adverse decât atât mingea, cât și penultimul adversar.',
          'Mâinile și brațele tuturor jucătorilor (inclusiv portarii) nu se iau în considerare la stabilirea poziției de ofsaid.'
        ]
      },
      {
        heading: 'Abatere și excepții',
        points: [
          'Poziția de ofsaid devine abatere doar dacă jucătorul participă activ la joc (intervine în joc, intervine asupra unui adversar sau obține un avantaj jucând o minge respinsă/deviată).',
          'Nu este ofsaid dacă jucătorul primește mingea direct din lovitură de poartă, aruncare de la margine sau lovitură de colț.'
        ]
      }
    ],
    simulation: {
      prompt: 'Verifică poziția atacantului față de linia penultimului adversar.',
      actionLabel: 'Simulează poziție de ofsaid',
      resetLabel: 'Revino în poziție regulamentară',
      countdownSec: null,
      normalText: 'Atacantul este pe linie sau în spatele penultimului adversar — fără ofsaid.',
      activeText: 'Poziție de ofsaid! Se sancționează cu lovitură liberă indirectă doar dacă participă activ.'
    },
    scenario: {
      question: 'Un atacant se află în poziție de ofsaid când un coechipier execută o lovitură de colț și mingea ajunge direct la el. Este ofsaid?',
      options: [
        'Da, este ofsaid',
        'Nu, nu este ofsaid la primirea directă din lovitură de colț',
        'Doar dacă joacă mingea cu piciorul'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 11.3, nu există abatere de ofsaid când un jucător primește mingea direct dintr-o lovitură de colț, aruncare de la margine sau lovitură de poartă.'
    }
  },
  {
    lawNumber: 12,
    title: 'Legea 12 – Faulturi și comportament nesportiv',
    subtitle: 'Lovituri libere directe/indirecte, regula de 8 secunde la portar, DOGSO și cartonașe.',
    detailedSections: [
      {
        heading: 'Gradul abaterilor și loviturile libere',
        points: [
          'Neglijența nu atrage sancțiune disciplinară; imprudența atrage cartonaș galben (CG); folosirea forței excesive atrage cartonaș roșu (CR).',
          'Lovitură liberă directă se acordă pentru intrări imprudente/cu forță excesivă, ținere, scuipare, mușcare sau henț intenționat/nejustificat.'
        ]
      },
      {
        heading: 'Regula de 8 secunde la portar și DOGSO',
        points: [
          'Portarul care controlează mingea cu mâna/brațele în propria suprafață de pedeapsă are maximum 8 secunde (arbitrul arată vizibil ultimele 5s); depășirea aduce lovitură de colț.',
          'La o abatere DOGSO în care arbitrul acordă avantaj și se marchează gol, jucătorul care a comis abaterea nu primește cartonaș.'
        ]
      }
    ],
    simulation: {
      prompt: 'Simulează controlul mingii de către portar și limita de 8 secunde.',
      actionLabel: 'Pornește cronometru portar (8s)',
      resetLabel: 'Eliberează mingea la timp',
      countdownSec: 8,
      normalText: 'Portarul controlează mingea și o repune în joc în maximum 8 secunde.',
      activeText: '8 secunde depășite! Se acordă lovitură de colț echipei adverse.'
    },
    scenario: {
      question: 'Ce sancțiune se acordă dacă portarul ține mingea cu mâna/brațele mai mult de 8 secunde în propria suprafață de pedeapsă?',
      options: [
        'Lovitură de colț pentru echipa adversă',
        'Lovitură de pedeapsă',
        'Lovitură liberă directă de la marginea careului'
      ],
      correctIndex: 0,
      explanation: 'Conform Legii 12.3 și Legii 17, depășirea limitei de 8 secunde de control al mingii de către portar se sancționează cu lovitură de colț.'
    }
  },
  {
    lawNumber: 13,
    title: 'Legea 13 – Loviturile libere',
    subtitle: 'Directe vs. indirecte, semnalul brațului ridicat, distanța de 9,15 m și zidul.',
    detailedSections: [
      {
        heading: 'Directe și indirecte',
        points: [
          'Din lovitură liberă directă se poate înscrie direct gol în poarta adversă; din lovitură liberă indirectă golul este valabil doar dacă mingea atinge un alt jucător înainte de a intra în poartă.',
          'La lovitura liberă indirectă, arbitrul menține brațul ridicat vertical până când mingea este lovită și atinge un alt jucător sau iese din joc.'
        ]
      },
      {
        heading: 'Distanța de 9,15 m și zidul apărătorilor',
        points: [
          'Adversarii stau la minimum 9,15 m de minge până când aceasta este în joc (cu excepția celor de pe propria linie de poartă).',
          'Dacă 3 sau mai mulți apărători formează un zid, atacanții trebuie să stea la minimum 1 m distanță de zid până când mingea este în joc.'
        ]
      }
    ],
    simulation: {
      prompt: 'Comută între lovitura liberă directă și semnalul de lovitură liberă indirectă.',
      actionLabel: 'Ridică brațul (Lovitură indirectă)',
      resetLabel: 'Lovitură liberă directă',
      countdownSec: null,
      normalText: 'Lovitură liberă directă: golul direct în poarta adversă este valid.',
      activeText: 'Lovitură liberă indirectă: brațul rămâne ridicat vertical până la atingerea altui jucător.'
    },
    scenario: {
      question: 'La ce distanță de un zid format din 3 sau mai mulți apărători trebuie să stea jucătorii echipei în atac?',
      options: ['Minimum 1 m', 'Minimum 2 m', 'Minimum 9,15 m'],
      correctIndex: 0,
      explanation: 'Conform Legii 13.2, dacă există un zid format din cel puțin 3 apărători, jucătorii atacanți trebuie să stea la minimum 1 m de zid.'
    }
  },
  {
    lawNumber: 14,
    title: 'Legea 14 – Lovitura de pedeapsă',
    subtitle: 'Execuție, poziția portarului pe linie, dubla atingere accidentală și abateri.',
    detailedSections: [
      {
        heading: 'Poziționare și execuție',
        points: [
          'Mingea este așezată pe punctul de pedeapsă (11 m) și lovită spre înainte; jucătorii (cu excepția executantului și a portarului) stau în afara suprafeței de pedeapsă și la cel puțin 9,15 m de punctul de pedeapsă.',
          'În momentul în care mingea este lovită, cel puțin o parte a unui picior al portarului apărător trebuie să atingă linia porții, să fie deasupra ei sau în spatele ei.'
        ]
      },
      {
        heading: 'Dubla atingere accidentală și abateri simultane',
        points: [
          'Dacă executantul atinge accidental mingea de două ori înainte ca aceasta să atingă alt jucător: dacă mingea intră în poartă se repetă; dacă nu intră, lovitură liberă indirectă.',
          'Dacă portarul și executantul încalcă legea în același timp, executantul primește cartonaș galben și se acordă lovitură liberă indirectă în apărare.'
        ]
      }
    ],
    simulation: {
      prompt: 'Simulează executarea unei lovituri de pedeapsă de la 11 m.',
      actionLabel: 'Execută lovitura de pedeapsă',
      resetLabel: 'Resetează punctul de pedeapsă',
      countdownSec: null,
      normalText: 'Mingea pe punctul de pedeapsă; portarul pe linia porții; ceilalți jucători în afara careului.',
      activeText: 'Lovitură de pedeapsă executată! Se verifică poziția portarului și eventualele intrări premature.'
    },
    scenario: {
      question: 'La o lovitură de pedeapsă, executantul atinge accidental mingea de două ori și mingea nu intră în poartă. Ce se decide?',
      options: [
        'Se repetă lovitura de pedeapsă',
        'Lovitură liberă indirectă pentru echipa în apărare',
        'Lovitură de poartă'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 14.2, la o dublă atingere accidentală înainte ca mingea să fie în joc, dacă mingea nu intră în poartă, se acordă lovitură liberă indirectă.'
    }
  },
  {
    lawNumber: 15,
    title: 'Legea 15 – Aruncarea de la margine',
    subtitle: 'Procedura de aruncare, distanța de 2 m și numărătoarea de 5 secunde la întârziere.',
    detailedSections: [
      {
        heading: 'Execuția regulamentară',
        points: [
          'Se acordă adversarilor ultimului jucător care a atins mingea înainte ca aceasta să depășească în întregime linia de margine.',
          'La momentul aruncării, executantul are fața spre teren, are cel puțin o parte din fiecare picior pe linia de margine sau în afara ei și folosește ambele mâini din spate și pe deasupra capului.'
        ]
      },
      {
        heading: 'Gol direct, distanța de 2 m și 5 secunde',
        points: [
          'Nu se poate înscrie direct gol dintr-o aruncare de la margine (dacă intră direct în poartă fără a atinge alt jucător, se acordă lovitură de poartă sau corner).',
          'Adversarii stau la minimum 2 m; dacă execuția este întârziată nejustificat, arbitrul pornește numărătoarea de 5 secunde, iar la expirare aruncarea trece la adversar.'
        ]
      }
    ],
    simulation: {
      prompt: 'Simulează o aruncare de la margine sau cronometrul de 5 secunde la întârziere.',
      actionLabel: 'Pornește cronometru întârziere (5s)',
      resetLabel: 'Execută aruncarea normal',
      countdownSec: 5,
      normalText: 'Executantul folosește ambele mâini deasupra capului; adversarii la ≥ 2 m.',
      activeText: '5 secunde expirate! Aruncarea de la margine se acordă echipei adverse.'
    },
    scenario: {
      question: 'Se poate înscrie direct gol în poarta adversă dintr-o aruncare de la margine?',
      options: [
        'Da, dacă este executată corect',
        'Nu, mingea trebuie să atingă un alt jucător pentru a se marca gol',
        'Doar dacă este aruncată din suprafața de pedeapsă'
      ],
      correctIndex: 1,
      explanation: 'Conform Legii 15.1, nu se poate înscrie direct gol dintr-o aruncare de la margine.'
    }
  },
  {
    lawNumber: 16,
    title: 'Legea 16 – Lovitura de poartă',
    subtitle: 'Execuția din suprafața de poartă, poziția adversarilor și cronometrul de 5 secunde.',
    detailedSections: [
      {
        heading: 'Procedura de lovitură de poartă',
        points: [
          'Se acordă când mingea depășește în întregime linia de poartă, pe sol sau în aer, după ultimul contact cu un atacant și fără a se marca gol.',
          'Mingea este lovită cu piciorul din orice punct al suprafeței de poartă de către un jucător al echipei în apărare (inclusiv portarul).'
        ]
      },
      {
        heading: 'Adversari, gol direct și limita de 5 secunde',
        points: [
          'Adversarii trebuie să rămână în afara suprafeței de pedeapsă până când mingea este în joc (lovită și mișcată clar).',
          'Se poate înscrie direct gol împotriva adversarilor; dacă întârzie nejustificat și expiră cronometrul vizual de 5 secunde, se acordă lovitură de colț echipei adverse.'
        ]
      }
    ],
    simulation: {
      prompt: 'Testează lovitura de poartă și cronometrul de 5 secunde pentru întârziere.',
      actionLabel: 'Pornește cronometru întârziere (5s)',
      resetLabel: 'Execută lovitura de poartă',
      countdownSec: 5,
      normalText: 'Mingea este lovită din suprafața de poartă; adversarii sunt în afara suprafeței de pedeapsă.',
      activeText: '5 secunde expirate! Se acordă lovitură de colț echipei adverse.'
    },
    scenario: {
      question: 'Ce sancțiune se acordă dacă o echipă întârzie nejustificat lovitura de poartă și depășește cronometrul de 5 secunde?',
      options: [
        'Lovitură de colț pentru echipa adversă',
        'Minge de arbitru',
        'Aruncare de la margine'
      ],
      correctIndex: 0,
      explanation: 'Conform Legii 16.2 și Legii 17, dacă lovitura de la poartă nu este executată în cele 5 secunde, se acordă lovitură de colț echipei adverse.'
    }
  },
  {
    lawNumber: 17,
    title: 'Legea 17 – Lovitura de colț',
    subtitle: 'Situațiile de acordare, arcul de colț, distanța de 9,15 m și golul direct.',
    detailedSections: [
      {
        heading: 'Când se acordă lovitura de colț',
        points: [
          'Când mingea depășește în întregime linia de poartă, pe sol sau în aer, după ce a atins ultima dată un jucător al echipei în apărare (fără gol).',
          'De asemenea, se acordă când portarul depășește limita de 8 secunde de control al mingii sau când lovitura de poartă este întârziată peste 5 secunde.'
        ]
      },
      {
        heading: 'Execuție și distanță',
        points: [
          'Mingea se așază în arcul de colț cel mai apropiat; steagul de colț nu se mișcă.',
          'Adversarii stau la minimum 9,15 m de arcul de colț până când mingea este în joc; se poate înscrie direct gol împotriva echipei adverse.'
        ]
      }
    ],
    simulation: {
      prompt: 'Simulează executarea unei lovituri de colț din arcul de cerc.',
      actionLabel: 'Execută lovitura de colț',
      resetLabel: 'Resetează colțul terenului',
      countdownSec: null,
      normalText: 'Mingea este în arcul de colț; adversarii stau la minimum 9,15 m.',
      activeText: 'Lovitură de colț executată! Mingea este în joc și poate intra direct în poarta adversă.'
    },
    scenario: {
      question: 'La ce distanță de arcul de colț trebuie să rămână adversarii la executarea unei lovituri de colț?',
      options: ['Minimum 5,5 m', 'Minimum 9,15 m', 'Minimum 11 m'],
      correctIndex: 1,
      explanation: 'Conform Legii 17.1, jucătorii echipei adverse trebuie să rămână la minimum 9,15 m de arcul de colț până când mingea este în joc.'
    }
  }
];

const VAR_MODULE_SECTIONS = [
  {
    heading: 'Principiile & Categoriile Revizuibile (2026/27)',
    points: [
      'VAR intervine numai în cazul unei „erori clare și evidente” sau al „neobservării unui incident grav” (cu excepția opțiunii de revizuire rapidă a loviturii de colț).',
      'a) Validarea sau nu a unui gol / fazei premergătoare (APP); b) Acordarea sau nu a unei lovituri de pedeapsă.',
      'c) Cartonaș roșu direct — inclusiv pentru un al doilea avertisment acordat în mod clar greșit (DOGSO, fault grosolan/imprudență, comportament violent/mușcare/scuipare, gesturi agresive/ofensatoare/ireverențioase, al doilea CG clar greșit).',
      'd) Identificare greșită (CG sau CR): se analizează doar identificarea jucătorului sancționat greșit; abaterea în sine nu se revizuiește decât dacă este gol, penalty sau CR direct.'
    ]
  },
  {
    heading: 'Lovitura de Colț & Semnalul TV',
    points: [
      'e) Lovitură de colț acordată clar incorect (inclusiv când mingea a ieșit peste linia de margine): poate fi schimbată imediat și fără a întârzia reluarea jocului (opțiune a competiției).',
      'Dacă lovitura de colț este executată rapid, decizia nu mai poate fi schimbată.',
      '„Semnalul TV” este obligatoriu dacă decizia de pe teren este schimbată după informațiile primite de la VAR; decizia finală aparține întotdeauna arbitrului.'
    ]
  }
];

const VAR_CASES = [
  {
    id: 'var-c1',
    title: 'Cazul 1: Al doilea cartonaș galben clar greșit',
    situation: 'Un jucător care are deja un cartonaș galben primește al doilea CG pentru un atac, dar reluarea video arată clar că nu a existat nicio abatere.',
    verdict: 'VAR poate semnala eroarea clară și evidentă (al doilea avertisment acordat în mod clar greșit) și se face Semnalul TV.',
    isReviewable: true
  },
  {
    id: 'var-c2',
    title: 'Cazul 2: Identificare greșită la cartonaș galben',
    situation: 'Arbitrul fluieră o abatere nepenalizabilă/non-CR, dar arată cartonașul galben jucătorului greșit din echipa vinovată.',
    verdict: 'Revizuibil în 2026/27: se corectează doar identificarea jucătorului sancționat; abaterea în sine nu se rejudecă.',
    isReviewable: true
  },
  {
    id: 'var-c3',
    title: 'Cazul 3: Corner executat rapid',
    situation: 'Echipa în atac execută rapid o lovitură de colț acordată discutabil, iar jocul este deja reluat.',
    verdict: 'Decizia nu mai poate fi schimbată deoarece lovitura de colț a fost executată rapid.',
    isReviewable: false
  }
];

function VarAnalysisModule({ onBack, onGoToSubscriptions, onEarnXp, completedIds }) {
  const [activeTab, setActiveTab] = useState(0);
  const [selectedCaseId, setSelectedCaseId] = useState(VAR_CASES[0].id);
  const [tvSignalOn, setTvSignalOn] = useState(false);
  const [quizChoice, setQuizChoice] = useState(null);
  const [xpAwarded, setXpAwarded] = useState(false);

  const currentCase = VAR_CASES.find(c => c.id === selectedCaseId) || VAR_CASES[0];
  const isDone = completedIds?.includes('modul-18-var-interactiv');

  function handleAnswer(idx) {
    setQuizChoice(idx);
    if (idx === 1 && !xpAwarded) {
      setXpAwarded(true);
      onEarnXp?.('modul-18-var-interactiv', 25);
    }
  }

  return (
    <div className="bg-white rounded-2xl border-2 border-[#F5B800] p-5 sm:p-7 space-y-6 shadow-sm min-w-0 max-w-full">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
              Modulul 18 / 19 • Protocol VAR & Analiza Fazelor Cheie
            </span>
            {isDone && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Finalizat
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900">Protocolul VAR & Analiza Fazelor Cheie (IFAB 2026/27)</h2>
          <p className="text-sm text-slate-600">
            Învață rapid categoriile revizuibile, eroarea clară și evidentă, omisiunea gravă, lovitura de colț și semnalul TV.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {onGoToSubscriptions && (
            <button
              type="button"
              onClick={onGoToSubscriptions}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-amber-950"
            >
              Abonamente
            </button>
          )}
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
            >
              ← Înapoi la Module
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {VAR_MODULE_SECTIONS.map((sec, idx) => (
            <button
              key={sec.heading}
              type="button"
              onClick={() => setActiveTab(idx)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition ${
                activeTab === idx ? 'bg-[#F5B800] text-slate-950' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {idx + 1}. {sec.heading}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {VAR_MODULE_SECTIONS.map((sec, idx) => (
            <div
              key={sec.heading}
              onClick={() => setActiveTab(idx)}
              className={`p-4 rounded-2xl border cursor-pointer transition min-w-0 ${
                activeTab === idx ? 'bg-amber-50/50 border-[#F5B800]' : 'bg-slate-50 border-slate-200'
              }`}
            >
              <h3 className="font-black text-sm text-slate-900 mb-2">{sec.heading}</h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {sec.points.map((pt, i) => (
                  <li key={i} className="leading-relaxed break-words">{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-amber-300 bg-amber-50/40 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Tv className="w-4 h-4 text-amber-700" />
            <h3 className="font-black text-sm text-slate-900">Simulator Interactiv Faze VAR</h3>
          </div>
          <button
            type="button"
            onClick={() => setTvSignalOn(prev => !prev)}
            className={`px-3 py-1 rounded-full text-xs font-black transition ${
              tvSignalOn ? 'bg-slate-900 text-[#F5B800]' : 'bg-white border border-slate-300 text-slate-700'
            }`}
          >
            {tvSignalOn ? '📺 Semnal TV: ACTIV' : '📺 Simulează Semnal TV'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {VAR_CASES.map(c => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCaseId(c.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                selectedCaseId === c.id ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {c.title}
            </button>
          ))}
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="font-black text-sm text-slate-900">{currentCase.title}</span>
            <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black shrink-0 ${
              currentCase.isReviewable ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
            }`}>
              {currentCase.isReviewable ? 'Poate fi analizat VAR' : 'Nu se mai modifică'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-700 break-words">{currentCase.situation}</p>
          <p className="text-xs font-bold text-slate-900 bg-slate-50 p-3 rounded-xl border border-slate-100 break-words">
            Decizie: {currentCase.verdict}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-amber-700">Verificare Rapidă VAR (+25 XP)</span>
          {xpAwarded && <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">+25 XP</span>}
        </div>
        <p className="font-bold text-sm text-slate-900">
          Care dintre situațiile de mai jos face parte din modificările Protocolului VAR 2026/27?
        </p>
        <div className="space-y-2">
          {[
            'Revizuirea oricărui fault ușor de la mijlocul terenului',
            'Cartonașul roșu rezultat dintr-un al doilea cartonaș galben acordat clar în mod incorect și identificarea greșită la CG/CR',
            'Schimbarea deciziei după ce lovitura de colț a fost deja executată rapid'
          ].map((opt, idx) => {
            const chosen = quizChoice === idx;
            const ok = idx === 1;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleAnswer(idx)}
                className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition ${
                  chosen
                    ? ok
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold'
                      : 'border-red-400 bg-red-50 text-red-950 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <span className="break-words">{opt}</span>
                {chosen && (ok ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <XCircle className="w-4 h-4 text-red-600 shrink-0" />)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const AMENDMENTS_2026_27_THEORY = [
  {
    id: 'legea-3',
    category: 'Legi Principale',
    lawLabel: 'Legea 3 – Jucătorii',
    title: 'Înlocuiri în amicale seniori „A” & Protocolul de 10 secunde',
    summary: 'Până la 8 rezerve folosite din 15 nominalizate (maximum 11 prin acordul ambelor echipe, în max. 3 oportunități) la amicale seniori „A”. Jucătorul înlocuit iese în 10 secunde; dacă depășește 10s (fără motiv de siguranță/accidentare), rezerva intră abia la prima oprire după 1 minut continuu de joc după reluare (CG doar la întârziere excesivă după reluare).',
    simLabel: 'Simulează depășirea celor 10s la înlocuire',
    simResult: 'Jucătorul iese în continuare, înlocuirea nu se anulează, iar rezerva așteaptă prima oprire după 1 minut continuu de la reluare.'
  },
  {
    id: 'legea-4',
    category: 'Legi Principale',
    lawLabel: 'Legea 4 – Echipamentul jucătorilor',
    title: 'Obiecte periculoase vs. accesorii nepericuloase acoperite',
    summary: 'Obiectele periculoase și bijuteriile interzise trebuie îndepărtate și nu se acoperă cu bandă adezivă. Accesoriile nepericuloase (inclusiv din motive culturale, religioase, medicale sau personale) sunt permise dacă sunt acoperite în mod sigur și securizat.',
    simLabel: 'Simulează control echipament & accesorii',
    simResult: 'Obiectele periculoase se scot fără bandă adezivă; accesoriile nepericuloase acoperite sigur sunt permise.'
  },
  {
    id: 'legea-5-6',
    category: 'Legi Principale',
    lawLabel: 'Legile 5 & 6 – Arbitrul și Oficialii VAR',
    title: 'Tehnologia, Avantajul la reluări incorecte, 1 minut accidentări & Camere corporale',
    summary: 'Competițiile pot folosi VAR, GLT și SAOT. Avantajul se aplică și la reluări incorecte dacă mingea este în joc și avantajează adversarul. Jucătorul tratat/evaluat pe teren (sau care oprește jocul prin accidentare) iese 1 minut după reluare (excepții: portar, accidentare din abatere fizică sancționată cu CG/CR, examinare rapidă). Camerele corporale pot fi purtate dacă sunt furnizate/controlate de organizator; comunicarea cu VAR nu se difuzează.',
    simLabel: 'Simulează regula de 1 minut la accidentare',
    simResult: 'Jucătorul părăsește terenul pentru 1 minut efectiv după reluare (cu excepția portarului sau a faultului sancționat cu CG/CR).'
  },
  {
    id: 'legea-8-10',
    category: 'Legi Principale',
    lawLabel: 'Legile 8 & 10 – Mingea de arbitru & Penalty-uri departajare',
    title: 'Mingea de arbitru și dubla atingere accidentală',
    summary: 'În afara careului, mingea de arbitru merge la echipa care a păstrat / ar fi păstrat sau câștigat posesia (inclusiv la reluare), altfel la ultimul care a atins mingea; la contact cu oficial/agent extern, se reia din locul contactului. La loviturile de departajare, o dublă atingere accidentală se repetă dacă mingea intră în poartă și este ratată dacă nu intră (eliminată avertizarea automată a executantului la abatere simultană cu portarul).',
    simLabel: 'Simulează dublă atingere accidentală la departajare',
    simResult: 'Dacă mingea intră în poartă: se repetă. Dacă nu intră: lovitura este înregistrată ca ratată.'
  },
  {
    id: 'legea-12',
    category: 'Legi Principale',
    lawLabel: 'Legea 12 – Faulturi și comportament nesportiv',
    title: 'Avantaj la DOGSO/SPA, întârzierea reluării și analiza DOGSO',
    summary: 'Dacă arbitrul dă avantaj la o abatere DOGSO și se marchează gol, nu se acordă nici CG și nici CR; la SPA cu avantaj nu se acordă CG. La analiza DOGSO se iau în calcul și poziția și numărul atacanților. Întârzierea aruncării de la margine (5s) sau a loviturii de poartă (5s) se sancționează cu schimbarea reluării / corner, iar CG se dă doar la întârziere excesivă după acordare sau acțiune extremă.',
    simLabel: 'Simulează avantaj la DOGSO cu gol marcat',
    simResult: 'Golul este valid și jucătorul care a comis abaterea DOGSO nu primește nici cartonaș galben, nici roșu.'
  },
  {
    id: 'legea-14-15-16-17',
    category: 'Cronometre & Reluări',
    lawLabel: 'Legile 14, 15, 16 & 17 – Penalty, Margine, Poartă, Colț',
    title: 'Cronometrul vizual de 5s (margine și poartă), dubla atingere la penalty și cornerul',
    summary: 'La aruncarea de la margine (Legea 15) și lovitura de poartă (Legea 16) întârziate incorect, arbitrul fluieră, ridică mâna și numără vizibil 5 secunde: la expirare, aruncarea trece la adversar (Legea 15) sau se acordă corner (Legea 16 & Legea 17). La lovitura de pedeapsă (Legea 14), dubla atingere accidentală se repetă dacă intră gol și aduce lovitură liberă indirectă dacă nu intră; atingerea deliberată a doua oară aduce lovitură liberă indirectă (sau directă la henț).',
    simLabel: 'Pornește cronometrul vizual de 5 secunde',
    simResult: '5... 4... 3... 2... 1... Timp expirat: reluarea trece la adversar (margine) sau se acordă corner (lovitură de poartă).'
  },
  {
    id: 'var-editorial',
    category: 'VAR & Modificări Editoriale',
    lawLabel: 'Protocol VAR, IAAP, Semnale & Tabel Legea 14.3',
    title: 'Protocol VAR actualizat, IAAP, semnale noi și tabelul de la Legea 14.3',
    summary: 'VAR include al doilea CG clar greșit la CR, identificarea greșită la CG/CR și opțiunea de revizuire rapidă a loviturii de colț (cu Semnal TV). Implementarea VAR respectă IAAP FIFA. Modificări editoriale: nou semnal pentru aruncarea de la margine, imagini actualizate la penalty (cu fluier) și corner (fără fluier), plus tabelul rezumativ actualizat la Legea 14.3.',
    simLabel: 'Verifică regula Semnalului TV VAR',
    simResult: 'Orice decizie schimbată de arbitru în urma informațiilor VAR este însoțită de Semnalul TV.'
  },
  {
    id: 'glosar',
    category: 'Glosar 2026/27',
    lawLabel: 'Glosar – Termeni Fotbalistici Actualizați',
    title: 'Avantaj, Imprudență, Poziția la reluarea jocului și SAOT',
    summary: '• Avantaj: lăsarea jocului să continue la o abatere sau reluare incorectă când mingea e în joc și aduce beneficiu echipei adverse. • Imprudență: lipsă de precauție sau atenție față de adversar. • Poziția la reluarea jocului: picioarele/părțile în contact cu solul (sau proiecția lor dacă jucătorul e în aer, cu excepția Legii 11). • SAOT: tehnologie semiautomatizată care trimite imediat informații de ofsaid către VAR (și, în versiune avansată, direct arbitrilor asistenți).',
    simLabel: 'Simulează alertă SAOT către VAR / AA',
    simResult: 'SAOT transmite imediat datele de poziție pentru verificarea ofsaidului.'
  }
];

function Amendments2026Module({ onBack, onGoToSubscriptions, onEarnXp, completedIds }) {
  const [selectedCategory, setSelectedCategory] = useState('Toate');
  const [selectedItemId, setSelectedItemId] = useState(AMENDMENTS_2026_27_THEORY[0].id);
  const [simTriggered, setSimTriggered] = useState(false);
  const [ansIndex, setAnsIndex] = useState(null);
  const [xpGiven, setXpGiven] = useState(false);

  const categories = ['Toate', 'Legi Principale', 'Cronometre & Reluări', 'VAR & Modificări Editoriale', 'Glosar 2026/27'];

  const visibleItems = selectedCategory === 'Toate'
    ? AMENDMENTS_2026_27_THEORY
    : AMENDMENTS_2026_27_THEORY.filter(x => x.category === selectedCategory);

  const activeTheory =
    AMENDMENTS_2026_27_THEORY.find(x => x.id === selectedItemId) || visibleItems[0] || AMENDMENTS_2026_27_THEORY[0];

  const isCompleted = completedIds?.includes('modul-19-modificari-2026-2027');

  function handleQuiz(idx) {
    setAnsIndex(idx);
    if (idx === 2 && !xpGiven) {
      setXpGiven(true);
      onEarnXp?.('modul-19-modificari-2026-2027', 25);
    }
  }

  return (
    <div className="bg-white rounded-2xl border-2 border-[#F5B800] p-5 sm:p-7 space-y-6 shadow-sm min-w-0 max-w-full">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
              Modulul 19 / 19 • Ediția IFAB 2026/27
            </span>
            {isCompleted && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Finalizat
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900">Modificările Esențiale Legile Jocului (2026/27)</h2>
          <p className="text-sm text-slate-600">
            Teorie completă și interactivă din documentul oficial de modificări IFAB 2026/27.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {onGoToSubscriptions && (
            <button
              type="button"
              onClick={onGoToSubscriptions}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-amber-950"
            >
              Abonamente
            </button>
          )}
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
            >
              ← Înapoi la Module
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              setSelectedCategory(cat);
              setSimTriggered(false);
              const firstInCat = cat === 'Toate'
                ? AMENDMENTS_2026_27_THEORY[0]
                : AMENDMENTS_2026_27_THEORY.find(x => x.category === cat);
              if (firstInCat) setSelectedItemId(firstInCat.id);
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-black transition ${
              selectedCategory === cat
                ? 'bg-[#F5B800] text-slate-950'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-2 max-h-96 overflow-y-auto pr-1 min-w-0">
          {visibleItems.map(item => {
            const active = activeTheory.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSelectedItemId(item.id);
                  setSimTriggered(false);
                }}
                className={`w-full p-3.5 rounded-2xl border text-left transition space-y-1 ${
                  active ? 'bg-amber-50 border-[#F5B800] shadow-xs' : 'bg-slate-50 border-slate-200 hover:bg-white'
                }`}
              >
                <div className="text-[11px] font-black uppercase text-amber-700">{item.lawLabel}</div>
                <div className="font-bold text-xs sm:text-sm text-slate-900 break-words">{item.title}</div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-7 p-5 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-4 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
              {activeTheory.lawLabel}
            </span>
            <span className="text-xs font-semibold text-slate-500">{activeTheory.category}</span>
          </div>

          <h3 className="font-black text-lg text-slate-900 break-words">{activeTheory.title}</h3>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed break-words">{activeTheory.summary}</p>

          <div className="p-4 rounded-xl bg-white border border-amber-300 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-600" /> Simulator Teorie 2026/27
              </span>
              <button
                type="button"
                onClick={() => setSimTriggered(prev => !prev)}
                className="px-3 py-1.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs"
              >
                {simTriggered ? 'Resetează' : activeTheory.simLabel}
              </button>
            </div>
            <p className="text-xs text-slate-700 font-semibold break-words">
              {simTriggered ? `✅ ${activeTheory.simResult}` : 'Apasă butonul de simulare pentru a vedea aplicarea practică a acestei modificări.'}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black uppercase text-amber-700">Mini-Test Modificări 2026/27 (+25 XP)</span>
          {xpGiven && <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">+25 XP</span>}
        </div>
        <p className="font-bold text-sm text-slate-900">
          Ce se întâmplă dacă un jucător întârzie incorect o aruncare de la margine și expiră numărătoarea vizuală de 5 secunde?
        </p>
        <div className="space-y-2">
          {[
            'Se acordă lovitură de colț echipei adverse',
            'Se repetă aruncarea fără nicio consecință',
            'Aruncarea de la margine se acordă echipei adverse (CG doar la întârziere excesivă după acordare)'
          ].map((opt, idx) => {
            const chosen = ansIndex === idx;
            const ok = idx === 2;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleQuiz(idx)}
                className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition ${
                  chosen
                    ? ok
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold'
                      : 'border-red-400 bg-red-50 text-red-950 font-bold'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-800'
                }`}
              >
                <span className="break-words">{opt}</span>
                {chosen && (ok ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> : <XCircle className="w-4 h-4 text-red-600 shrink-0" />)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function InteractiveLawExplorer({ lawNumber, onEarnXp, completedIds, onBack, onGoToSubscriptions }) {
  const law = LAWS_DETAILED_CATALOG.find(item => item.lawNumber === Number(lawNumber)) || LAWS_DETAILED_CATALOG[0];
  const [simActive, setSimActive] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [selectedAns, setSelectedAns] = useState(null);
  const [xpClaimed, setXpClaimed] = useState(false);
  const [activeSectionIdx, setActiveSectionIdx] = useState(0);

  useEffect(() => {
    setSimActive(false);
    setCountdown(null);
    setSelectedAns(null);
    setXpClaimed(false);
    setActiveSectionIdx(0);
  }, [lawNumber]);

  useEffect(() => {
    if (countdown === null || countdown <= 0) return;
    const t = setTimeout(() => {
      if (countdown === 1) {
        setCountdown(0);
        setSimActive(true);
      } else {
        setCountdown(c => c - 1);
      }
    }, 550);
    return () => clearTimeout(t);
  }, [countdown]);

  function triggerSimulation() {
    if (law.simulation.countdownSec) {
      setCountdown(law.simulation.countdownSec);
      setSimActive(false);
    } else {
      setSimActive(prev => !prev);
    }
  }

  function resetSimulation() {
    setCountdown(null);
    setSimActive(false);
  }

  function handleAnswer(idx) {
    setSelectedAns(idx);
    if (idx === law.scenario.correctIndex && !xpClaimed) {
      setXpClaimed(true);
      onEarnXp?.(`lege-${law.lawNumber}-interactiv`, 25);
    }
  }

  const isCompleted = completedIds?.includes(`lege-${law.lawNumber}-interactiv`);

  return (
    <div className="bg-white rounded-2xl border-2 border-[#F5B800] p-5 sm:p-7 space-y-6 shadow-sm min-w-0 max-w-full">
      <style>{`
        @keyframes ifabBallGlide {
          0% { transform: translateX(0px) rotate(0deg); }
          100% { transform: translateX(120px) rotate(360deg); }
        }
        @keyframes ifabPulseSoft {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .ifab-ball-glide { animation: ifabBallGlide 0.75s ease-out forwards; }
        .ifab-pulse-soft { animation: ifabPulseSoft 1.4s ease-in-out infinite; }
      `}</style>

      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-950 text-xs font-black">
              Legea {law.lawNumber} / 17 • Modul Interactiv
            </span>
            {isCompleted && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Parcurs & Salvat
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-900 break-words">{law.title}</h2>
          <p className="text-sm text-slate-600 break-words">{law.subtitle}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {onGoToSubscriptions && (
            <button
              type="button"
              onClick={onGoToSubscriptions}
              className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300 text-xs font-bold text-amber-950"
            >
              Abonamente
            </button>
          )}
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold"
            >
              ← Înapoi la Module
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {law.detailedSections.map((sec, idx) => (
            <button
              key={sec.heading}
              type="button"
              onClick={() => setActiveSectionIdx(idx)}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition ${
                activeSectionIdx === idx
                  ? 'bg-[#F5B800] text-slate-950'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {idx + 1}. {sec.heading}
            </button>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {law.detailedSections.map((sec, idx) => (
            <div
              key={sec.heading}
              onClick={() => setActiveSectionIdx(idx)}
              className={`p-4 rounded-2xl border transition cursor-pointer min-w-0 ${
                activeSectionIdx === idx
                  ? 'bg-amber-50/50 border-[#F5B800]'
                  : 'bg-slate-50 border-slate-200'
              }`}
            >
              <h3 className="font-black text-sm text-slate-900 mb-2">{sec.heading}</h3>
              <ul className="space-y-2 text-xs sm:text-sm text-slate-700 list-disc pl-5">
                {sec.points.map((pt, pIdx) => (
                  <li key={pIdx} className="leading-relaxed break-words">{pt}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-amber-300 bg-amber-50/40 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <h3 className="font-black text-sm text-slate-900">Simulator Interactiv & Animat</h3>
          </div>
          {countdown !== null && (
            <span className="px-3 py-1 rounded-full bg-slate-900 text-[#F5B800] font-mono text-xs font-black">
              Cronometru: {countdown}s
            </span>
          )}
        </div>

        <p className="text-xs sm:text-sm text-slate-700 break-words">{law.simulation.prompt}</p>

        <div className="rounded-2xl bg-gradient-to-r from-emerald-800 via-emerald-700 to-emerald-800 p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-inner">
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-full bg-white text-slate-950 flex items-center justify-center text-2xl shadow-md ${
                simActive ? 'ifab-ball-glide' : 'ifab-pulse-soft'
              }`}
            >
              ⚽
            </div>
            <div className="px-3 py-1.5 rounded-xl bg-black/25 text-xs font-black tracking-wide uppercase">
              Legea {law.lawNumber} • {simActive ? 'Activ / Decizie' : 'Pregătit'}
            </div>
          </div>

          <div className="text-xs sm:text-sm font-semibold text-emerald-50 max-w-md text-center sm:text-right break-words">
            {simActive ? law.simulation.activeText : law.simulation.normalText}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={triggerSimulation}
            className="px-4 py-2.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1.5 transition"
          >
            <Play className="w-3.5 h-3.5" /> {law.simulation.actionLabel}
          </button>
          <button
            type="button"
            onClick={resetSimulation}
            className="px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center gap-1.5 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" /> {law.simulation.resetLabel}
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 p-5 space-y-3 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-black uppercase text-amber-700">
            Scenariu Practic de Arbitraj (+25 XP)
          </span>
          {xpClaimed && (
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
              +25 XP acordate
            </span>
          )}
        </div>

        <p className="font-bold text-sm text-slate-900">{law.scenario.question}</p>

        <div className="space-y-2">
          {law.scenario.options.map((opt, idx) => {
            const isChosen = selectedAns === idx;
            const isRight = idx === law.scenario.correctIndex;
            let cls = 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';
            if (isChosen) {
              cls = isRight
                ? 'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold'
                : 'border-red-400 bg-red-50 text-red-950 font-bold';
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleAnswer(idx)}
                className={`w-full p-3 rounded-xl border text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition ${cls}`}
              >
                <span className="break-words">{opt}</span>
                {isChosen && (
                  isRight
                    ? <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    : <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {selectedAns !== null && (
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed break-words">
            <strong>Explicație regulamentară:</strong> {law.scenario.explanation}
          </div>
        )}
      </div>
    </div>
  );
}

function UniversalFooter() {
  return (
    <footer className="w-full bg-slate-900 text-slate-300 border-t border-slate-800 px-4 py-3.5 mt-auto">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-center sm:text-left">
        <span>
          <strong className="font-bold text-white">IFAB</strong>
          <strong className="font-bold text-[#F5B800]">Mentor</strong>
          <span className="font-semibold text-white"> - Aplicatie Educațională</span>
        </span>
        <span className="text-slate-400">
          © <strong className="font-semibold text-slate-200">2027 Toate Drepturile Rezervate</strong>
        </span>
      </div>
    </footer>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [fullName, setFullName] = useState('');
  const [category, setCategory] = useState('Stagiar / Școală Arbitri');
  const [authMsg, setAuthMsg] = useState('');
  const [botChallenge, setBotChallenge] = useState(() => createBotChallenge());
  const [botAnswerInput, setBotAnswerInput] = useState('');
  const [botHoneypot, setBotHoneypot] = useState('');

  const isBotVerified =
    botHoneypot.trim() === '' &&
    botAnswerInput.trim() !== '' &&
    Number(botAnswerInput.trim()) === botChallenge.answer;

  const refreshBotChallenge = useCallback(() => {
    setBotChallenge(createBotChallenge());
    setBotAnswerInput('');
    setBotHoneypot('');
  }, []);

  const [tab, setTab] = useState('dashboard');
  const [lessons, setLessons] = useState(SEED_LESSONS);
  const [completedIds, setCompletedIds] = useState([]);
  const [notes, setNotes] = useState({});
  const [pdfUrl, setPdfUrl] = useState('');
  const [selectedModule, setSelectedModule] = useState(null);
  const [questions, setQuestions] = useState(SEED_QUESTIONS);

  const [customTests, setCustomTests] = useState(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_TESTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignoră
    }
    return [
      {
        id: 'test-20-default-1',
        testNumber: 101,
        label: 'Test 101 (20 Întrebări)',
        subtitle: 'Simulare completă 20 întrebări IFAB • Acces gratuit',
        requiredPlan: 'Basic',
        requiresPaid: false,
        questions: buildTwentyQuestionSlots(SEED_QUESTIONS, SEED_QUESTIONS)
      },
      {
        id: 'test-20-default-2',
        testNumber: 102,
        label: 'Test 102 (20 Întrebări)',
        subtitle: 'Faze de joc & aplicare regulamentară • Standard / Premium',
        requiredPlan: 'Standard',
        requiresPaid: true,
        questions: buildTwentyQuestionSlots(SEED_QUESTIONS.slice().reverse(), SEED_QUESTIONS)
      }
    ];
  });

  const [draftTest, setDraftTest] = useState(() => ({
    id: `test-20-${Date.now()}`,
    testNumber: 103,
    label: 'Test Nou (20 Întrebări)',
    subtitle: 'Set personalizat de 20 întrebări IFAB',
    requiredPlan: 'Standard',
    questions: buildTwentyQuestionSlots([], SEED_QUESTIONS)
  }));
  const [editingTestId, setEditingTestId] = useState(null);
  const [activeDraftQuestionIdx, setActiveDraftQuestionIdx] = useState(0);
  const [autoSaveStatus, setAutoSaveStatus] = useState('Salvat automat');

  const [selectedTestNumber, setSelectedTestNumber] = useState(1);
  const [quizActive, setQuizActive] = useState(false);
  const [quizList, setQuizList] = useState([]);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(1800);
  const [quizResult, setQuizResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [screenBlocked, setScreenBlocked] = useState(false);
  const [modulesList, setModulesList] = useState([]);
  const [activeModule, setActiveModule] = useState(null);
  const [selectedModuleNumber, setSelectedModuleNumber] = useState(1);
  const [showLegea1Interactive, setShowLegea1Interactive] = useState(false);
  const [showVarInteractive, setShowVarInteractive] = useState(false);
  const [showAmendments2026Interactive, setShowAmendments2026Interactive] = useState(false);
  const [interactiveLawNumber, setInteractiveLawNumber] = useState(null);
  const [selectedLawFilter, setSelectedLawFilter] = useState('all');
  const [restrictedLaw1Notice, setRestrictedLaw1Notice] = useState(false);
  const [restrictedLawNotice, setRestrictedLawNotice] = useState(null);
  const [moduleBonusXp, setModuleBonusXp] = useState(0);
  const [newModule, setNewModule] = useState({ order_index: 1, title: '', content: '' });
  const [editingModule, setEditingModule] = useState(null);

  const [bankTransferNotice, setBankTransferNotice] = useState(null);

  const [deviceNotifPermission, setDeviceNotifPermission] = useState(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );
  const [adminNotifTitle, setAdminNotifTitle] = useState('');
  const [adminNotifBody, setAdminNotifBody] = useState('');
  const [adminNotifScope, setAdminNotifScope] = useState('all');
  const [adminSelectedUserIds, setAdminSelectedUserIds] = useState([]);
  const [adminNotifStatus, setAdminNotifStatus] = useState('');
  const [adminNotifSending, setAdminNotifSending] = useState(false);
  const [adminUserSearch, setAdminUserSearch] = useState('');
  const [adminPlanFilter, setAdminPlanFilter] = useState('all');

  const messagesEndRef = useRef(null);
  const tabRef = useRef(tab);
  const userIdRef = useRef(null);
  const isFirstDraftSyncRef = useRef(true);
  const finishQuizRef = useRef(null);

  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);

  useEffect(() => {
    userIdRef.current = user?.id || null;
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_TESTS_STORAGE_KEY, JSON.stringify(customTests));
    } catch {
      // ignoră
    }
  }, [customTests]);

  useEffect(() => {
    if (isFirstDraftSyncRef.current) {
      isFirstDraftSyncRef.current = false;
      return;
    }
    const normalizedDraft = {
      ...draftTest,
      testNumber: Number(draftTest.testNumber) || 100,
      label: draftTest.label?.trim() || `Test ${draftTest.testNumber || 100} (20 Întrebări)`,
      subtitle: draftTest.subtitle || 'Set de 20 întrebări IFAB',
      requiredPlan: draftTest.requiredPlan || 'Standard',
      requiresPaid: (draftTest.requiredPlan || 'Standard') !== 'Basic',
      questions: buildTwentyQuestionSlots(draftTest.questions, questions)
    };

    setCustomTests(prev => {
      const existsIdx = prev.findIndex(t => t.id === normalizedDraft.id);
      if (existsIdx >= 0) {
        const copy = [...prev];
        copy[existsIdx] = normalizedDraft;
        return copy;
      }
      if (editingTestId === normalizedDraft.id) {
        return [...prev, normalizedDraft];
      }
      return prev;
    });
    setAutoSaveStatus(`Salvat automat la ${new Date().toLocaleTimeString('ro-RO')}`);
  }, [draftTest, editingTestId, questions]);

  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && quizActive) setScreenBlocked(true);
    };
    const handleBlur = () => {
      if (quizActive) setScreenBlocked(true);
    };
    const handleKeyDown = (e) => {
      if (quizActive && (e.key === 'PrintScreen' || (e.metaKey && e.shiftKey) || (e.ctrlKey && e.shiftKey))) {
        setScreenBlocked(true);
        navigator.clipboard?.writeText('');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [quizActive]);

  const [resettingPassword, setResettingPassword] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const [matches, setMatches] = useState([]);
  const [selectedCounty, setSelectedCounty] = useState('AMFB București');
  const [newMatch, setNewMatch] = useState({
    match_date: '2026-12-30', match_time: '15:00', competition: 'Liga 3',
    match_title: '', role: 'Arbitru', fee: '350'
  });
  const [editingMatch, setEditingMatch] = useState(null);

  const [messages, setMessages] = useState([]);
  const [chatChannel, setChatChannel] = useState('general');
  const [chatText, setChatText] = useState('');
  const [supportMsg, setSupportMsg] = useState('');
  const [chatPopup, setChatPopup] = useState(null);

  const [allUsers, setAllUsers] = useState([]);
  const [newLesson, setNewLesson] = useState({ law_number: 11, title: '', content: '' });
  const [newQ, setNewQ] = useState({ law_number: 11, question_text: '', o0: '', o1: '', o2: '', o3: '', correct_index: 0, explanation: '' });

  const isAdmin = profile?.role === 'admin' || user?.email === 'gsebastianbefit@gmail.com';
  const isPremiumUser = profile?.subscription_plan === 'Premium' || isAdmin;
  const pendingRequests = allUsers.filter(u => u.requested_plan);
  const daysLeft = profile?.plan_expires_at ? Math.max(0, Math.ceil((new Date(profile.plan_expires_at) - new Date()) / (1000 * 60 * 60 * 24))) : null;
  const isPaid = isAdmin || profile?.subscription_plan === 'Standard' || profile?.subscription_plan === 'Premium';

  const filteredAdminUsers = useMemo(() => {
    const q = adminUserSearch.trim().toLowerCase();
    return allUsers.filter(u => {
      const plan = u.subscription_plan || 'Basic';
      const matchesPlan =
        adminPlanFilter === 'all' ||
        (adminPlanFilter === 'pending' && Boolean(u.requested_plan)) ||
        plan.toLowerCase() === adminPlanFilter.toLowerCase();
      if (!matchesPlan) return false;
      if (!q) return true;
      const haystack = `${u.full_name || ''} ${u.email || ''} ${u.category || ''} ${plan}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [allUsers, adminUserSearch, adminPlanFilter]);

  const normalizedPlan = String(profile?.subscription_plan || profile?.plan || 'basic').toLowerCase();
  const maxAllowedModules = isAdmin || normalizedPlan === 'premium'
    ? 19
    : normalizedPlan === 'standard'
    ? 5
    : 3;

  const maxAllowedLaws = isAdmin || normalizedPlan === 'premium'
    ? 17
    : normalizedPlan === 'standard'
    ? 5
    : 3;

  const catalogModules = useMemo(() => {
    const baseTitles = [
      'Legea 1 – Terenul de joc (Interactiv IFAB)',
      'Legea 2 – Mingea și standardele IFAB',
      'Legea 3 – Numărul de jucători și înlocuirile',
      'Legea 4 – Echipamentul jucătorilor',
      'Legea 5 – Arbitrul și autoritatea pe teren',
      'Legea 6 – Ceilalți oficiali ai meciului',
      'Legea 7 – Durata meciului și prelungirile',
      'Legea 8 – Începerea și reluarea jocului',
      'Legea 9 – Mingea în joc și afară din joc',
      'Legea 10 – Stabilirea rezultatului unui meci',
      'Legea 11 – Ofsaidul și poziția de ofsaid',
      'Legea 12 – Faulturi și comportament nesportiv',
      'Legea 13 – Loviturile libere',
      'Legea 14 – Lovitura de pedeapsă (Penalty)',
      'Legea 15 – Aruncarea de la margine',
      'Legea 16 – Lovitura de poartă',
      'Legea 17 – Lovitura de colț',
      'Protocolul VAR & Analiza fazelor cheie',
      'Modificările Esențiale Legile Jocului (2026/27)'
    ];

    return Array.from({ length: 19 }, (_, idx) => {
      const moduleNumber = idx + 1;
      const fromDb = modulesList.find(m => Number(m.order_index) === moduleNumber);
      const lawDetail = LAWS_DETAILED_CATALOG.find(l => l.lawNumber === moduleNumber);
      const lawSummaryText = lawDetail
        ? lawDetail.detailedSections
            .map(s => `${s.heading}: ${s.points.join(' ')}`)
            .join('\n')
        : null;

      return {
        id: fromDb?.id || `mod-${moduleNumber}`,
        order_index: moduleNumber,
        lawNumber: moduleNumber <= 17 ? moduleNumber : null,
        title: fromDb?.title || baseTitles[idx],
        content:
          fromDb?.content ||
          lawSummaryText ||
          (moduleNumber === 18
            ? 'Protocolul VAR și analiza fazelor cheie (ediția IFAB 2026/27): incidente revizuibile, eroarea clară și evidentă, identificarea greșită și lovitura de colț.'
            : moduleNumber === 19
            ? 'Modificările Esențiale Legile Jocului (2026/27): toate modificările Legilor 3–17, VAR, camere corporale, cronometre de 5s/10s, modificări editoriale și Glosar.'
            : `Modulul ${moduleNumber} din programa IFAB Mentor. Parcurge principiile cheie, situațiile practice de arbitraj și pregătește-te pentru evaluările teoretice.`),
        isLaw1: moduleNumber === 1,
        isVarModule: moduleNumber === 18,
        isAmendments2026: moduleNumber === 19
      };
    });
  }, [modulesList]);

  function handleSelectLawNumber(lawNum) {
    const num = Number(lawNum) || 1;
    if (num > maxAllowedLaws) {
      setRestrictedLawNotice({
        lawNumber: num,
        requiredPlanLabel: num <= 5 ? 'Standard sau Premium' : 'Premium'
      });
      return;
    }
    setRestrictedLawNotice(null);
    setInteractiveLawNumber(num);
  }

  async function handleCompleteModuleOrLaw1(itemId, earnedXp = 25, meta = null) {
    setModuleBonusXp(prev => prev + earnedXp);
    const updatedCompleted = completedIds.includes(itemId)
      ? completedIds
      : [...completedIds, itemId];
    setCompletedIds(updatedCompleted);

    const updatedNotes = meta
      ? { ...notes, [itemId]: `Mini-test Legea 1: ${meta.score}/${meta.total} (+${earnedXp} XP)` }
      : notes;
    if (meta) setNotes(updatedNotes);

    if (user) {
      await supabase
        .from('profiles')
        .update({
          completed_lessons: updatedCompleted,
          ...(meta ? { user_notes: updatedNotes } : {})
        })
        .eq('id', user.id);
    }
  }

  function handleSelectModuleCard(mod) {
    setSelectedModule(mod);
    setSelectedModuleNumber(mod.order_index);
    const allowedByPlan = mod.order_index <= maxAllowedModules;

    if (!allowedByPlan) {
      if (mod.isLaw1) {
        setShowLegea1Interactive(false);
        setShowVarInteractive(false);
        setShowAmendments2026Interactive(false);
        setInteractiveLawNumber(null);
        setRestrictedLaw1Notice(true);
        setActiveModule(null);
        return;
      }
      setRestrictedLaw1Notice(false);
      navigateTo('subs');
      return;
    }

    setRestrictedLaw1Notice(false);
    setActiveModule(null);
    setShowLegea1Interactive(false);
    setShowVarInteractive(false);
    setShowAmendments2026Interactive(false);
    setInteractiveLawNumber(null);

    if (mod.isLaw1) {
      setShowLegea1Interactive(true);
    } else if (mod.isVarModule) {
      setShowVarInteractive(true);
    } else if (mod.isAmendments2026) {
      setShowAmendments2026Interactive(true);
    } else if (mod.lawNumber && mod.lawNumber >= 2 && mod.lawNumber <= 17) {
      setInteractiveLawNumber(mod.lawNumber);
    } else {
      setActiveModule(mod);
    }
  }

  const progressPct = Math.round((completedIds.length / Math.max(lessons.length, 1)) * 100);
  const avgScore = history.length ? (history.reduce((a, b) => a + b.score, 0) / history.length).toFixed(1) : '0.0';

  const testXp = history.reduce((sum, h) => {
    const baseAttempt = 25;
    const passBonus = h.passed ? 40 : 0;
    const accuracyBonus = (Number(h.score) || 0) * 3;
    return sum + baseAttempt + passBonus + accuracyBonus;
  }, 0);

  const lessonsXp = completedIds.length * 35;
  const modulesXp = (activeModule ? 1 : 0) * 20;
  const matchesXp = matches.length * 45;
  const ownChatMessagesCount = messages.filter(
    m => m.user_id === user?.id && !m.channel?.startsWith('support') && !isAdminNotificationChannel(m.channel)
  ).length;
  const chatXp = Math.min(ownChatMessagesCount * 8, 120);

  const totalXp = testXp + lessonsXp + modulesXp + matchesXp + chatXp + moduleBonusXp;
  const unlockedAwards = isAdmin ? VIRTUAL_AWARDS : VIRTUAL_AWARDS.filter(a => totalXp >= a.xpRequired);
  const nextAward = isAdmin ? null : VIRTUAL_AWARDS.find(a => totalXp < a.xpRequired) || null;
  const prevThreshold = nextAward
    ? (unlockedAwards.length > 0 ? unlockedAwards[unlockedAwards.length - 1].xpRequired : 0)
    : VIRTUAL_AWARDS[VIRTUAL_AWARDS.length - 1].xpRequired;
  const nextAwardProgressPct = nextAward
    ? Math.max(0, Math.min(100, Math.round(((totalXp - prevThreshold) / Math.max(nextAward.xpRequired - prevThreshold, 1)) * 100)))
    : 100;

  const testPresets = useMemo(() => {
    const basePresets = [
      { id: 1, label: 'Test 1', subtitle: 'Simulare completă 20 întrebări IFAB', requiredPlan: 'Basic', requiresPaid: false },
      { id: 2, label: 'Test 2', subtitle: 'Faze de joc & aplicare regulamentară', requiredPlan: 'Standard', requiresPaid: true },
      { id: 3, label: 'Test 3', subtitle: 'Evaluare avansată promovare lot', requiredPlan: 'Premium', requiresPaid: true }
    ];

    const extraPresets = customTests.map((ct, idx) => {
      const reqPlan = ct.requiredPlan || (ct.requiresPaid ? 'Standard' : 'Basic');
      const planBadgeText = reqPlan === 'Basic' ? 'Acces gratuit' : reqPlan === 'Premium' ? 'Doar Premium' : 'Standard / Premium';
      return {
        id: Number(ct.testNumber) || (100 + idx),
        customTestId: ct.id,
        label: ct.label || `Test ${ct.testNumber || (100 + idx)}`,
        subtitle: `${ct.subtitle || 'Test de 20 întrebări IFAB'} • ${planBadgeText}`,
        requiredPlan: reqPlan,
        requiresPaid: reqPlan !== 'Basic',
        customQuestions: buildTwentyQuestionSlots(ct.questions, questions)
      };
    });

    return [...basePresets, ...extraPresets];
  }, [customTests, questions]);

  async function persistCustomTestsToSupabase(nextList) {
    if (!user || !supabase?.from) return;
    try {
      for (const item of nextList) {
        await supabase.from('custom_tests').upsert({
          id: item.id,
          test_number: Number(item.testNumber),
          label: item.label,
          subtitle: item.subtitle,
          required_plan: item.requiredPlan || 'Standard',
          questions: buildTwentyQuestionSlots(item.questions, questions),
          updated_at: new Date().toISOString()
        });
      }
    } catch {
      // ignoră
    }
  }

  function createNewTwentyQuestionTest() {
    const maxNum = testPresets.reduce((m, t) => Math.max(m, Number(t.id) || 0), 100);
    const nextNum = maxNum + 1;
    const newId = `test-20-${Date.now()}`;
    const fresh = {
      id: newId,
      testNumber: nextNum,
      label: `Test ${nextNum} (20 Întrebări)`,
      subtitle: 'Set nou de 20 întrebări IFAB',
      requiredPlan: 'Standard',
      requiresPaid: true,
      questions: buildTwentyQuestionSlots([], questions)
    };
    setEditingTestId(newId);
    setDraftTest(fresh);
    setActiveDraftQuestionIdx(0);
    setCustomTests(prev => {
      const next = [...prev, fresh];
      persistCustomTestsToSupabase(next);
      return next;
    });
    setAutoSaveStatus('Test nou creat și salvat automat');
  }

  function startEditingTest(testItem) {
    const normalized = {
      ...testItem,
      requiredPlan: testItem.requiredPlan || (testItem.requiresPaid ? 'Standard' : 'Basic'),
      questions: buildTwentyQuestionSlots(testItem.questions, questions)
    };
    setEditingTestId(normalized.id);
    setDraftTest(normalized);
    setActiveDraftQuestionIdx(0);
    setAutoSaveStatus(`În editare: ${normalized.label}`);
  }

  function updateDraftQuestion(qIdx, updater) {
    setDraftTest(prev => {
      const slots = buildTwentyQuestionSlots(prev.questions, questions);
      const currentQ = slots[qIdx];
      const nextQ = typeof updater === 'function' ? updater(currentQ) : { ...currentQ, ...updater };
      slots[qIdx] = nextQ;
      const updatedTest = { ...prev, questions: slots };
      setCustomTests(curr => {
        const nextList = curr.map(item => (item.id === updatedTest.id ? updatedTest : item));
        persistCustomTestsToSupabase(nextList);
        return nextList;
      });
      return updatedTest;
    });
  }

  function fillDraftQuestionsFromBank() {
    setDraftTest(prev => {
      const filled = buildTwentyQuestionSlots(questions, SEED_QUESTIONS).map((slot, idx) => ({
        ...slot,
        id: prev.questions?.[idx]?.id || `q-slot-${idx + 1}-${Date.now()}`
      }));
      const updatedTest = { ...prev, questions: filled };
      setCustomTests(curr => {
        const nextList = curr.map(item => (item.id === updatedTest.id ? updatedTest : item));
        persistCustomTestsToSupabase(nextList);
        return nextList;
      });
      return updatedTest;
    });
    setAutoSaveStatus('20 întrebări completate din bancă și salvate automat');
  }

  async function deleteCustomTest(testId) {
    if (!window.confirm('Sigur vrei să ștergi acest test de 20 de întrebări?')) return;
    const filtered = customTests.filter(t => t.id !== testId);
    setCustomTests(filtered);
    try {
      localStorage.setItem(CUSTOM_TESTS_STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // ignoră
    }
    if (user && supabase?.from) {
      try {
        await supabase.from('custom_tests').delete().eq('id', testId);
      } catch {
        // ignoră
      }
    }
    if (editingTestId === testId) {
      setEditingTestId(null);
    }
  }

  async function requestDeviceNotificationPermission() {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Dispozitivul sau browserul actual nu suportă notificările native.');
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      setDeviceNotifPermission(perm);
      if (perm === 'granted') {
        await triggerDeviceNotification({
          title: 'IFAB Mentor • Notificări Activate',
          body: 'Vei primi notificări pe telefon, tabletă și PC pentru mesaje noi și anunțuri de la admin.',
          targetTab: 'chat',
          channel: 'general',
          tag: 'ifab-notif-enabled'
        });
      }
    } catch {
      // ignoră
    }
  }

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.__ifabOpenNotificationTarget = (targetTab, channel) => {
      if (channel && !isAdminNotificationChannel(channel) && !String(channel).startsWith('support')) {
        setChatChannel(channel);
      }
      if (targetTab) {
        setTab(targetTab);
        if (targetTab === 'chat') setChatPopup(null);
        if (window.location.hash !== '#' + targetTab) {
          window.history.pushState({ tab: targetTab }, '', '#' + targetTab);
        }
      }
    };
    return () => {
      delete window.__ifabOpenNotificationTarget;
    };
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) loadUserData(session.user);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_ev, session) => {
      if (_ev === 'PASSWORD_RECOVERY') setResettingPassword(true);
      if (session?.user) loadUserData(session.user);
      else {
        setUser(null);
        setProfile(null);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user || !supabase?.channel) return;
    const channel = supabase
      .channel('ifab-mentor-messages-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const incoming = payload?.new;
          if (!incoming) return;
          setMessages(prev => mergeUniqueMessages(prev, [incoming]));

          const currentUid = userIdRef.current;
          const isFromOtherUser = incoming.user_id && incoming.user_id !== currentUid;

          if (isAdminNotificationChannel(incoming.channel)) {
            if (isAdminNotificationForUser(incoming, currentUid)) {
              const notifTitle = incoming.sender_name || 'Notificare Admin • IFAB Mentor';
              const notifBody = incoming.content || '';
              if (tabRef.current !== 'chat') {
                setChatPopup({
                  id: incoming.id || Date.now(),
                  sender: notifTitle,
                  channel: incoming.channel,
                  content: notifBody,
                  targetTab: 'dashboard',
                  isAdminAlert: true
                });
              }
              triggerDeviceNotification({
                title: notifTitle,
                body: notifBody,
                targetTab: 'dashboard',
                channel: incoming.channel,
                tag: `ifab-admin-${incoming.id || Date.now()}`
              });
            }
            return;
          }

          const isPrivateSupport = incoming.channel?.startsWith('support-reply-') || incoming.channel === 'support';
          if (!isPrivateSupport && isFromOtherUser) {
            if (tabRef.current !== 'chat') {
              setChatPopup({
                id: incoming.id || Date.now(),
                sender: incoming.sender_name || 'Arbitru',
                channel: incoming.channel || 'general',
                content: incoming.content || '',
                targetTab: 'chat',
                isAdminAlert: false
              });
            }
            triggerDeviceNotification({
              title: `Mesaj nou în #${incoming.channel || 'general'} • ${incoming.sender_name || 'Arbitru'}`,
              body: incoming.content || '',
              targetTab: 'chat',
              channel: incoming.channel || 'general',
              tag: `ifab-chat-${incoming.channel || 'general'}`
            });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  useEffect(() => {
    if (!chatPopup) return;
    const timer = setTimeout(() => setChatPopup(null), 6500);
    return () => clearTimeout(timer);
  }, [chatPopup]);

  useEffect(() => {
    if (tab !== 'chat') return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatChannel, tab]);

  async function handleUpdatePassword(e) {
    e.preventDefault();
    if (newPassword.length < 6) return alert('Parola trebuie să aibă minim 6 caractere.');
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return alert(error.message);
    if (user?.email) {
      await dispatchBrandedEmail({
        toEmail: user.email,
        userName: profile?.full_name || 'Arbitru',
        subject: 'Parolă actualizată — IFAB Mentor',
        emailPayload: {
          badgeBg: '#16a34a',
          badgeIcon: '✓',
          heading: 'Parolă Actualizată cu Succes!',
          paragraph1: 'Parola contului tău pe platforma IFAB Mentor a fost schimbată cu succes.',
          paragraph2: 'Te poți autentifica oricând folosind noua parolă pentru a continua pregătirea.',
          calloutIcon: '🛡️',
          calloutText: 'Dacă nu ai efectuat tu această modificare, contactează imediat echipa IFAB Mentor.',
          ctaText: 'Intră în cont →',
          ctaUrl: SITE_ORIGIN,
          secondaryNote: 'Mulțumim că faci parte din comunitatea IFAB Mentor!'
        }
      });
    }
    alert('Parola a fost actualizată cu succes!');
    setResettingPassword(false);
    setNewPassword('');
  }

  const finishQuiz = useCallback(async () => {
    setQuizActive(false);
    let score = 0;
    quizList.forEach((q, idx) => {
      if (answers[idx] === q.correct_index) score++;
    });
    const passed = score >= 15;
    const chosenPreset = testPresets.find(t => Number(t.id) === Number(selectedTestNumber));
    const testLabelText = chosenPreset?.label || `Test ${selectedTestNumber}`;
    const res = {
      score,
      total_questions: 20,
      passed,
      test_label: testLabelText,
      completed_at: new Date().toISOString()
    };
    setQuizResult(res);
    setHistory(prev => [res, ...prev]);
    if (user) {
      await supabase.from('test_results').insert({ user_id: user.id, score, total_questions: 20, passed, completed_at: res.completed_at });
    }
  }, [quizList, answers, testPresets, selectedTestNumber, user]);

  useEffect(() => {
    finishQuizRef.current = finishQuiz;
  }, [finishQuiz]);

  useEffect(() => {
    if (!quizActive) return;
    if (timeLeft <= 0) {
      finishQuizRef.current?.();
      return;
    }
    const t = setInterval(() => {
      setTimeLeft(s => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [quizActive, timeLeft]);

  function getMatchCutoffDate() {
    const now = new Date();
    const lastDayPrevMonth = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    const d = new Date(now.getFullYear(), now.getMonth() - 1, Math.min(now.getDate(), lastDayPrevMonth));
    const pad = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }

  async function loadUserData(u) {
    setUser(u);
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', u.id).single();
    if (prof) {
      if (prof.plan_expires_at && new Date(prof.plan_expires_at) < new Date() && prof.subscription_plan !== 'Basic') {
        await supabase.from('profiles').update({ subscription_plan: 'Basic', plan_expires_at: null }).eq('id', u.id);
        prof.subscription_plan = 'Basic';
        prof.plan_expires_at = null;
      }
      setProfile(prof);
      if (Array.isArray(prof.completed_lessons)) setCompletedIds(prof.completed_lessons);
      if (prof.user_notes && typeof prof.user_notes === 'object') setNotes(prof.user_notes);
      if (prof.role === 'admin' || u.email === 'gsebastianbefit@gmail.com') {
        const { data: usersList } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
        if (usersList) {
          setAllUsers(usersList);
          setAdminSelectedUserIds(prev => (prev.length > 0 ? prev : usersList.map(item => item.id).filter(Boolean)));
        }
      }
    }

    const { data: dbLessons } = await supabase.from('lessons').select('*').order('order_index');
    if (dbLessons?.length) {
      setLessons(dbLessons);
      const foundPdf = dbLessons.find(x => x.pdf_url)?.pdf_url;
      if (foundPdf) setPdfUrl(foundPdf);
    }

    const { data: dbModules } = await supabase.from('modules').select('*').order('order_index', { ascending: true });
    if (dbModules) setModulesList(dbModules);

    const { data: dbQ } = await supabase.from('questions').select('*');
    const activeQuestionPool = dbQ?.length ? dbQ : SEED_QUESTIONS;
    if (dbQ?.length) setQuestions(dbQ);

    try {
      const { data: dbCustomTests } = await supabase.from('custom_tests').select('*').order('test_number', { ascending: true });
      if (Array.isArray(dbCustomTests) && dbCustomTests.length > 0) {
        const mapped = dbCustomTests.map(item => ({
          id: item.id,
          testNumber: Number(item.test_number),
          label: item.label,
          subtitle: item.subtitle,
          requiredPlan: item.required_plan || 'Standard',
          requiresPaid: (item.required_plan || 'Standard') !== 'Basic',
          questions: buildTwentyQuestionSlots(item.questions, activeQuestionPool)
        }));
        setCustomTests(mapped);
        localStorage.setItem(CUSTOM_TESTS_STORAGE_KEY, JSON.stringify(mapped));
      }
    } catch {
      // ignoră
    }

    const twoMonthsAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString();
    await supabase.from('test_results').delete().eq('user_id', u.id).lt('completed_at', twoMonthsAgo);

    const { data: dbRes } = await supabase.from('test_results').select('*').eq('user_id', u.id).order('completed_at', { ascending: false });
    if (dbRes) setHistory(dbRes);

    const matchCutoff = getMatchCutoffDate();
    const { error: matchCleanupError } = await supabase.from('matches').delete().eq('user_id', u.id).lt('match_date', matchCutoff);
    if (matchCleanupError) console.warn('Curățarea meciurilor vechi a eșuat:', matchCleanupError.message);

    const { data: dbMatches } = await supabase.from('matches').select('*').eq('user_id', u.id).order('match_date', { ascending: false });
    if (dbMatches) setMatches(dbMatches);

    const fourDaysAgo = new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString();
    await supabase.from('messages').delete().like('channel', 'support%').lt('created_at', fourDaysAgo);
    const twoDaysAgo = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
    await supabase.from('messages').delete().not('channel', 'like', 'support%').lt('created_at', twoDaysAgo);

    const { data: dbMsgs } = await supabase.from('messages').select('*').order('created_at', { ascending: true });
    if (dbMsgs) setMessages(prev => mergeUniqueMessages(prev, dbMsgs));
  }

  async function toggleLessonDone(id) {
    const updated = completedIds.includes(id) ? completedIds.filter(x => x !== id) : [...completedIds, id];
    setCompletedIds(updated);
    if (user) {
      await supabase.from('profiles').update({ completed_lessons: updated }).eq('id', user.id);
    }
  }

  const [editProfile, setEditProfile] = useState(false);

  async function saveProfile(changes) {
    const { data, error } = await supabase.from('profiles').update(changes).eq('id', user.id).select();
    if (error || !data?.length) {
      alert('Profilul nu a putut fi salvat. Verifică politica UPDATE pentru tabelul profiles în Supabase.');
      return false;
    }
    setProfile(prev => ({ ...prev, ...changes }));
    setAllUsers(prev => prev.map(u => (u.id === user.id ? { ...u, ...changes } : u)));
    return true;
  }

  const notesRef = useRef(notes);
  notesRef.current = notes;

  async function saveProgress(patch) {
    const updated = { ...notesRef.current, ...patch };
    notesRef.current = updated;
    setNotes(updated);
    if (user) {
      await supabase.from('profiles').update({ user_notes: updated }).eq('id', user.id);
    }
  }

  async function saveNote(id, text) {
    const updated = { ...notes, [id]: text };
    setNotes(updated);
    if (user) {
      await supabase.from('profiles').update({ user_notes: updated }).eq('id', user.id);
    }
  }

  async function handleAuth(e) {
    e.preventDefault();
    setAuthMsg('');

    const emailCheck = validateStrictEmail(email);
    if (!emailCheck.valid) {
      return setAuthMsg(emailCheck.error);
    }
    const cleanEmail = emailCheck.email;

    if (!isBotVerified) {
      return setAuthMsg('Completează verificarea anti-boți înainte de a continua.');
    }

    if (authMode === 'signup') {
      if (!fullName.trim()) return setAuthMsg('Introdu numele complet.');
      if (password !== confirmPass) return setAuthMsg('Parolele nu coincid.');
      const { error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          emailRedirectTo: SITE_ORIGIN,
          data: { full_name: fullName.trim(), category }
        }
      });
      if (error) {
        refreshBotChallenge();
        return setAuthMsg(error.message);
      }

      await dispatchBrandedEmail({
        toEmail: cleanEmail,
        userName: fullName.trim() || cleanEmail.split('@')[0],
        subject: 'Confirmare Cont & Bun Venit — IFAB Mentor',
        emailPayload: {
          badgeBg: '#16a34a',
          badgeIcon: '✓',
          heading: 'Confirmare Email & Cont Creat!',
          paragraph1: 'Contul tău pe platforma IFAB Mentor a fost înregistrat.',
          paragraph2: 'Confirmă adresa de email din mesajul de verificare pentru a activa autentificarea completă.',
          calloutIcon: '🛡️',
          calloutText: 'Contul tău îți oferă acces la lecții, teste cronometrate, statistici, meciuri și comunitatea arbitrilor.',
          ctaText: 'Accesează platforma →',
          ctaUrl: SITE_ORIGIN,
          secondaryNote: 'Mulțumim că faci parte din comunitatea IFAB Mentor!'
        }
      });

      refreshBotChallenge();
      setAuthMsg('Cont creat! Verifică emailul pentru confirmare sau conectează-te.');
    } else if (authMode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) {
        refreshBotChallenge();
        setAuthMsg('Email sau parolă incorectă.');
      }
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: SITE_ORIGIN
      });
      if (error) {
        refreshBotChallenge();
        return setAuthMsg(error.message);
      }

      await dispatchBrandedEmail({
        toEmail: cleanEmail,
        userName: cleanEmail.split('@')[0],
        subject: 'Recuperare Parolă — IFAB Mentor',
        emailPayload: {
          badgeBg: '#eab308',
          badgeIcon: '🔑',
          heading: 'Resetare Parolă Cont',
          paragraph1: 'Am primit o solicitare de resetare a parolei pentru contul tău asociat acestei adrese de email.',
          paragraph2: 'Folosește linkul trimis de sistem pentru a seta o parolă nouă și a-ți securiza contul.',
          calloutIcon: '🛡️',
          calloutText: 'Dacă nu ai solicitat tu resetarea parolei, poți ignora acest mesaj în siguranță.',
          ctaText: 'Deschide IFAB Mentor →',
          ctaUrl: SITE_ORIGIN,
          secondaryNote: 'Împreună pentru performanță!'
        }
      });

      refreshBotChallenge();
      setAuthMsg('Link de resetare trimis pe email!');
    }
  }

  function startQuiz(testNumber = selectedTestNumber) {
    const chosenTest = testPresets.find(t => Number(t.id) === Number(testNumber)) || testPresets[0];
    setSelectedTestNumber(chosenTest.id);

    const hasAccess = canUserAccessTestPreset(chosenTest, {
      isAdmin,
      subscriptionPlan: profile?.subscription_plan || 'Basic',
      isPaid
    });

    if (!hasAccess) {
      const reqLabel = chosenTest.requiredPlan === 'Premium' ? 'Premium' : 'Standard / Premium';
      alert(`${chosenTest.label} este disponibil pentru abonamentul ${reqLabel}. Alege un plan pentru deblocare.`);
      setTab('subs');
      return;
    }

    const currentPlan = profile?.subscription_plan || 'Basic';
    if (!isAdmin && currentPlan !== 'Premium') {
      const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      const testsLast7Days = history.filter(
        h => new Date(h.completed_at).getTime() >= sevenDaysAgo
      ).length;
      const weeklyLimit = currentPlan === 'Standard' ? 8 : 3;
      if (testsLast7Days >= weeklyLimit) {
        alert(`Ai atins limita de ${weeklyLimit} teste pe săptămână pentru planul ${currentPlan}. Fă upgrade pentru mai multe teste!`);
        setTab('subs');
        return;
      }
    }

    let list = [];
    if (Array.isArray(chosenTest.customQuestions) && chosenTest.customQuestions.length === 20) {
      list = buildTwentyQuestionSlots(chosenTest.customQuestions, questions);
    } else {
      const rotatedPool = [...questions];
      if (rotatedPool.length > 1) {
        const offset = ((Number(chosenTest.id) - 1) * 5) % rotatedPool.length;
        for (let i = 0; i < offset; i++) {
          rotatedPool.push(rotatedPool.shift());
        }
      }
      const shuffled = rotatedPool.sort(() => Math.random() - 0.5);
      list = Array.from({ length: 20 }, (_, i) => shuffled[i % shuffled.length]);
    }

    setScreenBlocked(false);
    setQuizList(list);
    setAnswers({});
    setTimeLeft(1800);
    setQuizResult(null);
    setQuizActive(true);
  }

  async function handlePdfUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const cleanTitle = file.name.replace(/\.pdf$/i, '');
    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const { error } = await supabase.storage.from(PDF_BUCKET).upload(fileName, file, { upsert: true });
    if (!error) {
      const { data } = supabase.storage.from(PDF_BUCKET).getPublicUrl(fileName);
      setPdfUrl(data.publicUrl);
      const newDoc = {
        law_number: 0,
        title: cleanTitle,
        content: 'Document oficial încărcat de administrator.',
        pdf_url: data.publicUrl
      };
      const { data: inserted } = await supabase.from('lessons').insert(newDoc).select().single();
      setLessons([inserted || { ...newDoc, id: `pdf-${Date.now()}` }, ...lessons]);
      alert(`Documentul „${cleanTitle}” a fost încărcat și adăugat în listă!`);
    } else {
      alert('Eroare upload: ' + error.message);
    }
  }

  async function deletePdf(doc) {
    if (!window.confirm(`Sigur vrei să ștergi documentul „${doc.title}”?`)) return;
    if (doc.pdf_url) {
      try {
        const parsedUrl = new URL(doc.pdf_url, SITE_ORIGIN);
        const rawName = parsedUrl.pathname.split('/').pop() || '';
        const fileName = decodeURIComponent(rawName);
        if (fileName) {
          await supabase.storage.from(PDF_BUCKET).remove([fileName]);
        }
      } catch {
        const fileName = doc.pdf_url.split('/').pop()?.split('?')[0];
        if (fileName) {
          await supabase.storage.from(PDF_BUCKET).remove([fileName]);
        }
      }
    }
    if (doc.id) {
      await supabase.from('lessons').delete().eq('id', doc.id);
    }
    setLessons(lessons.filter(x => x.id !== doc.id));
  }

  const isSameMatch = (a, b) => (a.id ? a.id === b.id : a === b);

  function resetMatchForm() {
    setEditingMatch(null);
    setNewMatch(prev => ({ ...prev, match_title: '' }));
  }

  function startEditMatch(m) {
    setEditingMatch(m);
    if (m.county) setSelectedCounty(m.county);
    setNewMatch({
      match_date: m.match_date || '', match_time: m.match_time || '', competition: m.competition || '',
      match_title: m.match_title || '', role: m.role || 'Arbitru', fee: String(m.fee ?? '')
    });
  }

  async function deleteMatch(m) {
    if (!window.confirm(`Ștergi meciul „${m.match_title}” din ${m.match_date}?`)) return;
    if (user && m.id) {
      const { data, error } = await supabase.from('matches').delete().eq('id', m.id).select();
      if (error || !data?.length) {
        alert('Meciul nu a putut fi șters. Verifică politica DELETE pentru tabelul matches în Supabase.');
        return;
      }
    }
    setMatches(prev => prev.filter(x => !isSameMatch(x, m)));
    if (editingMatch && isSameMatch(editingMatch, m)) resetMatchForm();
  }

  async function addMatch(e) {
    e.preventDefault();
    if (!newMatch.match_title) return;
    if (newMatch.match_date && newMatch.match_date < getMatchCutoffDate()) {
      alert('Meciul este mai vechi de 1 lună și ar fi șters automat. Alege o dată mai recentă.');
      return;
    }
    const item = { ...newMatch, county: selectedCounty, user_id: user?.id };

    if (editingMatch) {
      let saved = { ...editingMatch, ...item };
      if (user && editingMatch.id) {
        const { data, error } = await supabase.from('matches').update(item).eq('id', editingMatch.id).select();
        if (error || !data?.length) {
          alert('Modificarea nu a putut fi salvată. Verifică politica UPDATE pentru tabelul matches în Supabase.');
          return;
        }
        saved = data[0];
      }
      setMatches(prev => prev.map(x => (isSameMatch(x, editingMatch) ? saved : x)));
      resetMatchForm();
      return;
    }

    let saved = item;
    if (user) {
      const { data, error } = await supabase.from('matches').insert(item).select();
      if (error) {
        alert('Meciul nu a putut fi salvat: ' + error.message);
        return;
      }
      if (data?.length) saved = data[0];
    }
    setMatches(prev => [saved, ...prev]);
    setNewMatch(prev => ({ ...prev, match_title: '' }));
  }

  async function syncFederation() {
    const demoSync = [
      { user_id: user?.id, match_date: '2027-01-09', match_time: '14:00', competition: 'Liga 3', county: selectedCounty, match_title: 'CSM Vaslui vs. Știința Miroslava', role: 'Arbitru', fee: '450' },
      { user_id: user?.id, match_date: '2027-01-12', match_time: '12:00', competition: 'Liga de Tineret', county: selectedCounty, match_title: 'FC Rapid U19 vs. Farul U19', role: 'Arbitru asistent', fee: '300' }
    ];
    let added = demoSync.filter(m => m.match_date >= getMatchCutoffDate());
    if (user && added.length) {
      const { data, error } = await supabase.from('matches').insert(added).select();
      if (error) {
        alert('Sincronizarea a eșuat: ' + error.message);
        return;
      }
      if (data?.length) added = data;
    }
    setMatches(prev => [...added, ...prev]);
    alert(`Sincronizat cu platforma FRF / CCA / AJF ${selectedCounty}!`);
  }

  async function sendMessage(e) {
    e.preventDefault();
    const cleanText = chatText.trim();
    if (!cleanText) return;
    const msg = {
      user_id: user?.id,
      sender_name: profile?.full_name || user?.email || 'Arbitru',
      channel: chatChannel,
      content: cleanText,
      created_at: new Date().toISOString()
    };
    setChatText('');
    setMessages(prev => mergeUniqueMessages(prev, [msg]));

    if (user) {
      const { data: inserted } = await supabase
        .from('messages')
        .insert(msg)
        .select()
        .single();
      if (inserted) {
        setMessages(prev =>
          mergeUniqueMessages(
            prev.filter(item => getMessageKey(item) !== getMessageKey(msg)),
            [inserted]
          )
        );
      }
    }
  }

  function toggleAdminTargetUser(targetId) {
    setAdminSelectedUserIds(prev =>
      prev.includes(targetId) ? prev.filter(id => id !== targetId) : [...prev, targetId]
    );
  }

  async function handleSendAdminNotification(e) {
    e.preventDefault();
    if (!isAdmin) return;
    const cleanTitle = adminNotifTitle.trim() || 'Notificare Oficială • IFAB Mentor';
    const cleanBody = adminNotifBody.trim();
    if (!cleanBody) {
      setAdminNotifStatus('Introdu mesajul notificării înainte de trimitere.');
      return;
    }

    let recipients = [];
    if (adminNotifScope === 'all') {
      recipients = allUsers.filter(u => u?.id);
    } else if (adminNotifScope === 'single') {
      const firstId = adminSelectedUserIds[0] || allUsers[0]?.id;
      recipients = allUsers.filter(u => u?.id === firstId);
    } else {
      recipients = allUsers.filter(u => u?.id && adminSelectedUserIds.includes(u.id));
    }

    if (adminNotifScope !== 'all' && recipients.length === 0) {
      setAdminNotifStatus('Selectează cel puțin un utilizator pentru notificare.');
      return;
    }

    setAdminNotifSending(true);
    setAdminNotifStatus('');

    const nowIso = new Date().toISOString();
    const payloadRows = adminNotifScope === 'all'
      ? [{
          user_id: user?.id,
          sender_name: cleanTitle,
          channel: 'admin-notif-all',
          content: cleanBody,
          created_at: nowIso
        }]
      : recipients.map(rec => ({
          user_id: user?.id,
          sender_name: cleanTitle,
          channel: `admin-notif-user-${rec.id}`,
          content: cleanBody,
          created_at: nowIso
        }));

    setMessages(prev => mergeUniqueMessages(prev, payloadRows));

    if (user && supabase?.from) {
      try {
        const { data: insertedRows } = await supabase
          .from('messages')
          .insert(payloadRows)
          .select();
        if (Array.isArray(insertedRows) && insertedRows.length > 0) {
          setMessages(prev => mergeUniqueMessages(prev, insertedRows));
        }
      } catch {
        // ignoră
      }
    }

    if (
      adminNotifScope === 'all' ||
      recipients.some(r => r.id === user?.id)
    ) {
      await triggerDeviceNotification({
        title: cleanTitle,
        body: cleanBody,
        targetTab: 'dashboard',
        channel: adminNotifScope === 'all' ? 'admin-notif-all' : `admin-notif-user-${user?.id}`,
        tag: `ifab-admin-send-${Date.now()}`
      });
    }

    setAdminNotifBody('');
    setAdminNotifSending(false);
    setAdminNotifStatus(
      adminNotifScope === 'all'
        ? `Notificarea „${cleanTitle}” a fost trimisă către TOȚI utilizatorii (${allUsers.length} conturi).`
        : `Notificarea „${cleanTitle}” a fost trimisă către ${recipients.length} ${recipients.length === 1 ? 'utilizator' : 'utilizatori'}.`
    );
  }

  async function sendPrioritySupport(e) {
    e.preventDefault();
    const cleanSupport = supportMsg.trim();
    if (!cleanSupport) return;
    const msg = {
      user_id: user?.id,
      sender_name: `${profile?.full_name || user?.email} (PREMIUM)`,
      channel: 'support',
      content: cleanSupport,
      created_at: new Date().toISOString()
    };
    setMessages(prev => mergeUniqueMessages(prev, [msg]));
    const textToSend = cleanSupport;
    setSupportMsg('');
    if (user) {
      const { data: inserted } = await supabase.from('messages').insert(msg).select().single();
      if (inserted) {
        setMessages(prev =>
          mergeUniqueMessages(
            prev.filter(item => getMessageKey(item) !== getMessageKey(msg)),
            [inserted]
          )
        );
      }
    }

    await dispatchBrandedEmail({
      toEmail: 'gsebastianbefit@gmail.com',
      userName: profile?.full_name || user?.email || 'Arbitru Premium',
      subject: `Suport Prioritar Premium - ${profile?.full_name || user?.email}`,
      emailPayload: {
        badgeBg: '#eab308',
        badgeIcon: '★',
        heading: 'Întrebare Nouă — Suport Prioritar',
        paragraph1: `Arbitrul ${profile?.full_name || user?.email} (${user?.email}) a trimis o întrebare prioritară.`,
        paragraph2: textToSend,
        calloutIcon: '🛡️',
        calloutText: 'Răspunde din panoul Admin -> Mesaje Suport Prioritar.',
        ctaText: 'Deschide Platforma →',
        ctaUrl: SITE_ORIGIN,
        secondaryNote: 'IFAB Mentor — Suport Prioritar'
      }
    });

    alert('Întrebarea ta prioritară a fost trimisă către mentor! Vei primi răspuns în cel mai scurt timp.');
  }

  const [replyTexts, setReplyTexts] = useState({});

  async function replyPrioritySupport(targetUserId, msgIndex) {
    const text = replyTexts[msgIndex];
    if (!text?.trim() || !targetUserId) return;
    const replyMsg = {
      user_id: user?.id,
      sender_name: 'Mentor IFAB (Admin)',
      channel: 'support-reply-' + targetUserId,
      content: text.trim(),
      created_at: new Date().toISOString()
    };
    setMessages(prev => mergeUniqueMessages(prev, [replyMsg]));
    setReplyTexts({ ...replyTexts, [msgIndex]: '' });
    if (user) {
      const { data: inserted } = await supabase.from('messages').insert(replyMsg).select().single();
      if (inserted) {
        setMessages(prev =>
          mergeUniqueMessages(
            prev.filter(item => getMessageKey(item) !== getMessageKey(replyMsg)),
            [inserted]
          )
        );
      }
    }
    alert('Răspunsul privat a fost trimis și va fi vizibil doar pentru acest membru (timp de 4 zile)!');
  }

  async function addLessonAdmin(e) {
    e.preventDefault();
    if (!newLesson.title) return;
    const item = { ...newLesson, id: `l-${Date.now()}` };
    setLessons([...lessons, item]);
    setNewLesson({ law_number: 11, title: '', content: '' });
    await supabase.from('lessons').insert({ law_number: item.law_number, title: item.title, content: item.content, pdf_url: pdfUrl });
  }

  const [editingLesson, setEditingLesson] = useState(null);

  async function saveEditedLesson(e) {
    e.preventDefault();
    if (!editingLesson) return;
    const { error } = await supabase
      .from('lessons')
      .update({
        law_number: Number(editingLesson.law_number),
        title: editingLesson.title,
        content: editingLesson.content
      })
      .eq('id', editingLesson.id);
    if (error) return alert('Eroare la editare: ' + error.message);
    setLessons(lessons.map(l => (l.id === editingLesson.id ? editingLesson : l)));
    setEditingLesson(null);
    alert('Lecția a fost actualizată!');
  }

  async function deleteLessonAdmin(lessonId) {
    if (!window.confirm('Sigur vrei să ștergi definitiv această lecție?')) return;
    const { error } = await supabase.from('lessons').delete().eq('id', lessonId);
    if (error) return alert('Eroare la ștergere: ' + error.message);
    setLessons(lessons.filter(l => l.id !== lessonId));
  }

  async function addQuestionAdmin(e) {
    e.preventDefault();
    if (!newQ.question_text) return;
    const item = {
      id: `q-${Date.now()}`, law_number: Number(newQ.law_number), question_text: newQ.question_text,
      options: [newQ.o0, newQ.o1, newQ.o2, newQ.o3], correct_index: Number(newQ.correct_index), explanation: newQ.explanation
    };
    setQuestions([...questions, item]);
    setNewQ({ law_number: 11, question_text: '', o0: '', o1: '', o2: '', o3: '', correct_index: 0, explanation: '' });
    await supabase.from('questions').insert({
      law_number: item.law_number, question_text: item.question_text, options: item.options,
      correct_index: item.correct_index, explanation: item.explanation
    });
  }

  async function deleteQuestionAdmin(questionId) {
    if (!window.confirm('Sigur vrei să ștergi definitiv această întrebare din baza de date?')) return;
    const { error } = await supabase.from('questions').delete().eq('id', questionId);
    if (error) return alert('Eroare la ștergere: ' + error.message);
    setQuestions(questions.filter(q => q.id !== questionId));
  }

  async function addModuleAdmin(e) {
    e.preventDefault();
    if (!newModule.title.trim() || !newModule.content.trim()) return;
    const { data, error } = await supabase
      .from('modules')
      .insert({
        order_index: Number(newModule.order_index) || modulesList.length + 1,
        title: newModule.title,
        content: newModule.content
      })
      .select()
      .single();
    if (error) return alert('Eroare la adăugare modul: ' + error.message);
    if (data) {
      const updated = [...modulesList, data].sort((a, b) => a.order_index - b.order_index);
      setModulesList(updated);
      setNewModule({ order_index: updated.length + 1, title: '', content: '' });
      alert('Modulul a fost adăugat!');
    }
  }

  async function saveEditedModule(e) {
    e.preventDefault();
    if (!editingModule) return;
    const { error } = await supabase
      .from('modules')
      .update({
        order_index: Number(editingModule.order_index),
        title: editingModule.title,
        content: editingModule.content
      })
      .eq('id', editingModule.id);
    if (error) return alert('Eroare la editare modul: ' + error.message);
    const updated = modulesList
      .map(m => (m.id === editingModule.id ? { ...editingModule, order_index: Number(editingModule.order_index) } : m))
      .sort((a, b) => a.order_index - b.order_index);
    setModulesList(updated);
    if (activeModule?.id === editingModule.id) setActiveModule(editingModule);
    setEditingModule(null);
    alert('Modulul a fost actualizat!');
  }

  async function deleteModuleAdmin(moduleId) {
    if (!window.confirm('Sigur vrei să ștergi definitiv acest modul?')) return;
    const { error } = await supabase.from('modules').delete().eq('id', moduleId);
    if (error) return alert('Eroare la ștergere: ' + error.message);
    setModulesList(modulesList.filter(m => m.id !== moduleId));
    if (activeModule?.id === moduleId) setActiveModule(null);
  }

  async function requestPlan(planName, planPrice = '') {
    if (!user) return;
    await supabase.from('profiles').update({ requested_plan: planName }).eq('id', user.id);
    setProfile({ ...profile, requested_plan: planName });

    redirectToBankingAppWithIban(BANK_IBAN, planName, planPrice);
    setBankTransferNotice({
      planName,
      planPrice,
      iban: BANK_IBAN
    });

    await dispatchBrandedEmail({
      toEmail: 'gsebastianbefit@gmail.com',
      userName: 'Administrator',
      subject: `Cerere Abonament ${planName} - ${profile?.full_name || user?.email}`,
      emailPayload: {
        badgeBg: '#eab308',
        badgeIcon: '★',
        heading: `Cerere Activare Plan ${planName}`,
        paragraph1: `Utilizatorul ${profile?.full_name || user?.email} (${user?.email}) a solicitat planul ${planName}${planPrice ? ` (${planPrice})` : ''}.`,
        paragraph2: `IBAN transfer: ${BANK_IBAN}. Intră în panoul Admin pentru a aproba și seta perioada de valabilitate.`,
        calloutIcon: '🛡️',
        calloutText: `Plan solicitat: ${planName} • IBAN: ${BANK_IBAN}`,
        ctaText: 'Deschide Panoul Admin →',
        ctaUrl: `${SITE_ORIGIN}/#admin`,
        secondaryNote: 'IFAB Mentor — Notificare Sistem'
      }
    });

    await dispatchBrandedEmail({
      toEmail: user.email,
      userName: profile?.full_name || 'Arbitru',
      subject: `Cerere Abonament ${planName} Înregistrată — IFAB Mentor`,
      emailPayload: {
        badgeBg: '#eab308',
        badgeIcon: '★',
        heading: `Cererea ta pentru ${planName} a fost trimisă!`,
        paragraph1: `Am înregistrat solicitarea ta pentru abonamentul ${planName}${planPrice ? ` (${planPrice})` : ''} pe platforma IFAB Mentor.`,
        paragraph2: `Efectuează transferul în aplicația bancară către IBAN ${BANK_IBAN}, iar accesul va fi activat după confirmare.`,
        calloutIcon: '🛡️',
        calloutText: `IBAN plată: ${BANK_IBAN}`,
        ctaText: 'Vezi Abonamentele →',
        ctaUrl: `${SITE_ORIGIN}/#subs`,
        secondaryNote: 'Mulțumim că faci parte din comunitatea IFAB Mentor!'
      }
    });

    alert(`Cererea pentru planul ${planName} a fost trimisă! IBAN-ul ${BANK_IBAN} a fost copiat și s-a inițiat deschiderea aplicației bancare.`);
  }

  async function adminApprovePlan(targetUserId, planName) {
    let expiresAt = null;
    if (planName !== 'Basic') {
      const inputDays = window.prompt(`Pentru câte zile activezi planul ${planName}?`, '30');
      if (inputDays === null) return;
      const days = Math.max(1, parseInt(inputDays, 10) || 30);
      expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString();
    }
    await supabase.from('profiles').update({
      subscription_plan: planName,
      requested_plan: null,
      plan_expires_at: expiresAt
    }).eq('id', targetUserId);
    setAllUsers(allUsers.map(u => u.id === targetUserId ? { ...u, subscription_plan: planName, requested_plan: null, plan_expires_at: expiresAt } : u));
    if (targetUserId === user?.id) setProfile({ ...profile, subscription_plan: planName, requested_plan: null, plan_expires_at: expiresAt });
    alert(`Planul ${planName} a fost activat și salvat în baza de date!`);
  }

  const navigateTo = (tabId) => {
    setTab(tabId);
    if (tabId === 'chat') setChatPopup(null);
    if (window.location.hash !== '#' + tabId) {
      window.history.pushState({ tab: tabId }, '', '#' + tabId);
    }
  };

  useEffect(() => {
    const handlePopState = (event) => {
      const tabFromState = event.state?.tab;
      const tabFromHash = window.location.hash.replace('#', '');
      setTab(tabFromState || tabFromHash || 'dashboard');
    };

    const initialTab = window.location.hash.replace('#', '') || 'dashboard';
    window.history.replaceState({ tab: initialTab }, '', '#' + initialTab);
    setTab(initialTab);

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  if (resettingPassword) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col overflow-x-hidden">
        <div className="flex-1 flex items-center justify-center p-4">
          <form onSubmit={handleUpdatePassword} className="w-full max-w-md bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xl min-w-0">
            <div className="flex justify-center"><Logo /></div>
            <h2 className="font-black text-xl text-slate-900">Setează noua parolă</h2>
            <p className="text-xs text-slate-500">Introdu noua parolă pentru contul tău IFAB Mentor (minim 6 caractere).</p>
            <input
              type="password"
              required
              minLength={6}
              placeholder="Noua parolă..."
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-300 text-sm"
            />
            <button type="submit" className="w-full py-3 rounded-xl bg-[#F5B800] font-black text-sm text-slate-950">
              Salvează parola nouă
            </button>
          </form>
        </div>
        <UniversalFooter />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col overflow-x-hidden">
        <div className="flex-1 flex items-center justify-center p-4">
          <AuthPhoto mode={authMode} />
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-8 min-w-0">
            <div className="flex justify-center mb-6"><Logo /></div>
            <div className="flex bg-slate-100 p-1 rounded-xl mb-6 text-sm font-semibold">
              {['login', 'signup', 'reset'].map(m => (
                <button
                  type="button"
                  key={m}
                  onClick={() => {
                    setAuthMode(m);
                    setAuthMsg('');
                    refreshBotChallenge();
                  }}
                  className={`flex-1 py-2 rounded-lg transition ${authMode === m ? 'bg-[#F5B800] text-slate-900 shadow' : 'text-slate-600'}`}
                >
                  {m === 'login' ? 'Log In' : m === 'signup' ? 'Sign Up' : 'Ai uitat parola?'}
                </button>
              ))}
            </div>
            {authMsg && (
              <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold flex items-start gap-2 break-words">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{authMsg}</span>
              </div>
            )}
            <form onSubmit={handleAuth} className="space-y-4">
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={botHoneypot}
                onChange={e => setBotHoneypot(e.target.value)}
                aria-hidden="true"
                className="hidden"
              />
              {authMode === 'signup' && (
                <>
                  <input required placeholder="Nume complet" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300" />
                  <select value={category} onChange={e => setCategory(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white">
                    <option>Stagiar / Școală Arbitri</option><option>Liga 4 / Liga 5 (AJF)</option><option>Liga 3 (Lot C)</option><option>Liga 2 (Lot B)</option><option>SuperLiga (Lot A)</option><option>Arbitru FIFA</option>
                  </select>
                </>
              )}
              <input
                required
                type="email"
                pattern="[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}"
                title="Introdu o adresă de email validă (ex: nume@domeniu.com)"
                placeholder="Email (ex: nume@domeniu.com)"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300"
              />
              {authMode !== 'reset' && (
                <input required type="password" placeholder="Parolă" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300" />
              )}
              {authMode === 'signup' && (
                <input required type="password" placeholder="Confirmă parola" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300" />
              )}

              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                    Verificare anti-boți: Cât face {botChallenge.a} + {botChallenge.b}?
                  </span>
                  <button
                    type="button"
                    onClick={refreshBotChallenge}
                    className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200/70"
                    title="Generează alt calcul"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    required
                    placeholder="Introdu rezultatul..."
                    value={botAnswerInput}
                    onChange={e => setBotAnswerInput(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold"
                  />
                  <span className={`px-2.5 py-1.5 rounded-lg text-[11px] font-black shrink-0 ${
                    isBotVerified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                  }`}>
                    {isBotVerified ? 'Verificat' : 'Necesită verificare'}
                  </span>
                </div>
              </div>

              <button type="submit" className="w-full py-3 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-900 font-bold transition">
                {authMode === 'login' ? 'Intră în platformă' : authMode === 'signup' ? 'Creează cont arbitru' : 'Trimite link resetare'}
              </button>
            </form>
          </div>
        </div>
        <UniversalFooter />
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Panou Arbitru', icon: Shield },
    { id: 'lessons', label: 'Legile Jocului', icon: BookOpen },
    { id: 'modules', label: 'Modul', icon: BookOpen },
    { id: 'quiz', label: 'Test 30 Min', icon: Clock },
    { id: 'fitness', label: 'Fizic', icon: Activity },
    { id: 'video', label: 'Faze Video', icon: Video },
    { id: 'video-tests', label: 'Teste Video', icon: PlaySquare },
    { id: 'evaluations', label: 'Evaluări', icon: ClipboardCheck },
    { id: 'progress', label: 'Progres & Premii', icon: Award },
    { id: 'matches', label: 'Meciuri FRF/AJF', icon: Calendar },
    { id: 'chat', label: 'Chat Arbitri', icon: MessageSquare },
    { id: 'subs', label: 'Abonamente', icon: CreditCard },
    ...(isAdmin ? [{ id: 'admin', label: pendingRequests.length > 0 ? `Admin (${pendingRequests.length} cereri)` : 'Admin', icon: Users }] : [])
  ];

  const visibleChannelMessages = messages.filter(m => m.channel === chatChannel);
  const receivedAdminNotifications = messages.filter(m => isAdminNotificationForUser(m, user?.id));
  const filteredLessons = lessons.filter(l => {
    if (l.pdf_url) return false;
    if (selectedLawFilter === 'all') return true;
    return Number(l.law_number) === Number(selectedLawFilter);
  });

  const draftSlots = buildTwentyQuestionSlots(draftTest.questions, questions);
  const currentDraftQ = draftSlots[activeDraftQuestionIdx] || draftSlots[0];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col overflow-x-hidden max-w-full">
      {chatPopup && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-amber-400/60 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[#F5B800]">
              {chatPopup.isAdminAlert ? '🔔 Notificare de la Admin' : `Mesaj nou în #${chatPopup.channel}`}
            </span>
            <button
              type="button"
              onClick={() => setChatPopup(null)}
              className="text-xs text-slate-400 hover:text-white font-bold"
            >
              ✕
            </button>
          </div>
          <div className="text-xs font-bold text-slate-100">{chatPopup.sender}</div>
          <p className="text-xs text-slate-300 line-clamp-2">{chatPopup.content}</p>
          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={() => {
                if (!chatPopup.isAdminAlert && chatPopup.channel) {
                  setChatChannel(chatPopup.channel);
                }
                navigateTo(chatPopup.targetTab || 'chat');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs"
            >
              {chatPopup.isAdminAlert ? 'Vezi Notificările' : 'Deschide Chat'}
            </button>
          </div>
        </div>
      )}

      {editProfile && (
        <ProfileEditor profile={profile} seed={user.id} onSave={saveProfile} onClose={() => setEditProfile(false)} />
      )}

      <header className="bg-white border-b border-slate-200 px-3 sm:px-4 py-3 sticky top-0 z-20 max-w-full overflow-x-hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2 sm:gap-3 min-w-0">
          <Logo />
          <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900 whitespace-nowrap">
              Plan: {profile?.subscription_plan || 'Basic'} {daysLeft !== null && profile?.subscription_plan !== 'Basic' ? `(${daysLeft} zile rămase)` : ''}
            </span>
            <span className="text-xs font-black px-3 py-1 rounded-full bg-slate-900 text-[#F5B800] whitespace-nowrap">
              {totalXp} XP
            </span>
            {deviceNotifPermission !== 'unsupported' && deviceNotifPermission !== 'granted' && (
              <button
                type="button"
                onClick={requestDeviceNotificationPermission}
                className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 hover:bg-amber-100 border border-slate-300 text-slate-800 flex items-center gap-1 whitespace-nowrap"
                title="Activează notificările pe telefon, tabletă și PC"
              >
                <Bell className="w-3.5 h-3.5 text-amber-600" /> Activează Notificări
              </button>
            )}
            <button type="button" onClick={() => setEditProfile(true)} title="Editează profilul" className="flex items-center gap-2 min-w-0">
              <Avatar seed={user.id} name={profile?.full_name || user.email} />
              <span className="text-sm font-semibold text-slate-700 hidden sm:inline truncate max-w-[180px]">{profile?.full_name || user.email}</span>
              <Edit3 className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>
            <button onClick={() => supabase.auth.signOut()} className="p-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 shrink-0">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto flex gap-1.5 overflow-x-auto pt-3 mt-3 border-t border-slate-100">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => navigateTo(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition ${tab === item.id ? 'bg-[#F5B800] text-slate-900' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl w-full mx-auto p-3 sm:p-6 flex-1 min-w-0 overflow-x-hidden">
        {daysLeft !== null && daysLeft <= 5 && profile?.subscription_plan !== 'Basic' && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-100 border border-amber-400 text-amber-950 flex flex-wrap items-center justify-between gap-3 min-w-0">
            <div className="text-sm font-bold break-words">
              ⚠️ Abonamentul tău <span className="underline">{profile.subscription_plan}</span> expiră în {daysLeft === 0 ? 'mai puțin de 24 de ore' : `${daysLeft} zile`}!
            </div>
            <button onClick={() => navigateTo('subs')} className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
              Prelungește acum
            </button>
          </div>
        )}

        {tab === 'dashboard' && (
          <div className="space-y-6 min-w-0">
            <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 min-w-0">
              <div className="min-w-0">
                <h1 className="text-2xl font-black break-words">Bun venit, {profile?.full_name || 'Arbitru'}!</h1>
                <p className="text-slate-300 text-sm mt-1 break-words">
                  Categorie: {profile?.category || 'Liga 4 / AJF'} • Experiență: <strong className="text-[#F5B800]">{totalXp} XP</strong> • Premii deblocate: <strong>{unlockedAwards.length}/{VIRTUAL_AWARDS.length}</strong>
                </p>
              </div>
              <button onClick={() => { navigateTo('quiz'); startQuiz(selectedTestNumber); }} className="px-5 py-3 rounded-xl bg-[#F5B800] text-slate-900 font-bold text-sm shrink-0">
                Începe {testPresets.find(t => Number(t.id) === Number(selectedTestNumber))?.label || 'Test 1'} (20 Întrebări)
              </button>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="text-xs font-bold text-slate-500 uppercase">Lecții Finalizate</div>
                <div className="text-3xl font-black text-[#16A34A] mt-1">{progressPct}%</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="text-xs font-bold text-slate-500 uppercase">Media Testelor ({history.length})</div>
                <div className="text-3xl font-black text-slate-900 mt-1">{avgScore} / 20</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 min-w-0">
                <div className="text-xs font-bold text-slate-500 uppercase">Meciuri Înregistrate</div>
                <div className="text-3xl font-black text-[#F5B800] mt-1">{matches.length}</div>
              </div>
            </div>

            {receivedAdminNotifications.length > 0 && (
              <div className="bg-white p-5 rounded-2xl border-2 border-[#F5B800] space-y-3 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-black text-base text-slate-900 flex items-center gap-2">
                    <Bell className="w-4 h-4 text-amber-600" /> Notificări de la Admin ({receivedAdminNotifications.length})
                  </h2>
                  {deviceNotifPermission !== 'granted' && deviceNotifPermission !== 'unsupported' && (
                    <button
                      type="button"
                      onClick={requestDeviceNotificationPermission}
                      className="px-3 py-1 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs"
                    >
                      Activează alerte pe Telefon / Tabletă / PC
                    </button>
                  )}
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                  {receivedAdminNotifications.slice().reverse().map((n, idx) => (
                    <div key={getMessageKey(n) || idx} className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1 text-xs min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-black text-slate-900 break-words">{n.sender_name || 'Notificare Admin'}</span>
                        <span className="text-slate-500">{new Date(n.created_at).toLocaleString('ro-RO')}</span>
                      </div>
                      <p className="text-slate-800 whitespace-pre-wrap break-words">{n.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'lessons' && (
          <div className="space-y-6 min-w-0">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-black text-lg text-slate-900">Explorator Interactiv Legile Jocului (Legile 1–17)</h2>
                  <p className="text-xs text-slate-600">
                    Plan activ: <strong className="uppercase">{normalizedPlan}</strong> •{' '}
                    {maxAllowedLaws === 17
                      ? 'Ai acces la toate cele 17 legi (L1–L17).'
                      : maxAllowedLaws === 5
                      ? 'Ai acces la primele 5 legi (L1–L5) — la fel ca la secțiunea Modul.'
                      : 'Ai acces la primele 3 legi (L1–L3) — la fel ca la secțiunea Modul.'}
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5 max-w-full">
                  {LAWS_DETAILED_CATALOG.map(item => {
                    const allowed = item.lawNumber <= maxAllowedLaws;
                    const active = !restrictedLawNotice && (interactiveLawNumber || 1) === item.lawNumber;
                    return (
                      <button
                        key={item.lawNumber}
                        type="button"
                        onClick={() => handleSelectLawNumber(item.lawNumber)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-black transition flex items-center gap-1 ${
                          active
                            ? 'bg-[#F5B800] text-slate-950'
                            : allowed
                            ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            : 'bg-slate-100/80 text-slate-400 border border-slate-200'
                        }`}
                      >
                        <span>L{item.lawNumber}</span>
                        {!allowed && <Lock className="w-3 h-3 text-amber-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {restrictedLawNotice ? (
                <div className="bg-[#FFFFFF] rounded-2xl border-2 border-[#FBBF24] p-6 sm:p-8 max-w-xl mx-auto text-center space-y-4 shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#0F172A] flex items-center justify-center mx-auto">
                    <Lock className="w-6 h-6 text-[#F59E0B]" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-block px-3 py-0.5 rounded-full bg-[#FEF3C7] text-[#0F172A] text-xs font-black">
                      Acces Restricționat • Plan curent: {normalizedPlan}
                    </span>
                    <h3 className="text-xl font-black text-[#0F172A]">
                      Legea {restrictedLawNotice.lawNumber} este disponibilă doar pentru abonamentul {restrictedLawNotice.requiredPlanLabel}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600">
                      {normalizedPlan === 'basic'
                        ? 'Planul Basic include accesul la primele 3 legi (L1–L3), la fel ca la secțiunea Modul. Activează abonamentul Standard sau Premium pentru a debloca restul legilor.'
                        : 'Planul Standard include accesul la primele 5 legi (L1–L5). Activează abonamentul Premium pentru acces la toate cele 17 legi.'}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setRestrictedLawNotice(null);
                        navigateTo('subs');
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] font-black text-xs sm:text-sm transition"
                    >
                      Mergi la Abonamente
                    </button>
                    <button
                      type="button"
                      onClick={() => setRestrictedLawNotice(null)}
                      className="px-5 py-2.5 rounded-xl bg-[#0F172A] text-white font-bold text-xs sm:text-sm transition"
                    >
                      Înapoi la Legea {interactiveLawNumber || 1}
                    </button>
                  </div>
                </div>
              ) : (
                <InteractiveLawExplorer
                  lawNumber={interactiveLawNumber || 1}
                  onEarnXp={handleCompleteModuleOrLaw1}
                  completedIds={completedIds}
                  onGoToSubscriptions={() => navigateTo('subs')}
                />
              )}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <div>
                <h2 className="font-black text-lg">Documente Oficiale — Legile Jocului & Ghiduri (PDF)</h2>
                <p className="text-sm text-slate-500">Consultă și descarcă documentele oficiale încărcate de administrator.</p>
              </div>
              {lessons.filter(x => x.pdf_url).length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  {lessons.filter(x => x.pdf_url).map(doc => (
                    <a key={doc.id || doc.pdf_url} href={doc.pdf_url} target="_blank" rel="noreferrer"
                      className="p-3.5 rounded-xl bg-amber-50 hover:bg-[#F5B800] border border-amber-200 text-slate-900 font-bold text-sm flex items-center justify-between gap-2 transition min-w-0">
                      <span className="flex items-center gap-2 truncate min-w-0">
                        <FileText className="w-4 h-4 shrink-0 text-amber-700" />
                        <span className="truncate">{doc.title}</span>
                      </span>
                      <span className="text-xs px-2.5 py-1 rounded-lg bg-white/80 shrink-0">Deschide PDF</span>
                    </a>
                  ))}
                </div>
              ) : (
                <span className="inline-block text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600">
                  Încarcă documente PDF din panoul Admin
                </span>
              )}
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 min-w-0">
              <span className="text-xs font-black uppercase text-slate-600">Filtrează lecțiile după lege:</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedLawFilter('all')}
                  className={`px-3 py-1 rounded-xl text-xs font-bold ${
                    selectedLawFilter === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  Toate
                </button>
                {LAWS_DETAILED_CATALOG.map(item => {
                  const allowed = item.lawNumber <= maxAllowedLaws;
                  return (
                    <button
                      key={item.lawNumber}
                      type="button"
                      onClick={() => {
                        if (!allowed) {
                          setRestrictedLawNotice({
                            lawNumber: item.lawNumber,
                            requiredPlanLabel: item.lawNumber <= 5 ? 'Standard sau Premium' : 'Premium'
                          });
                          return;
                        }
                        setRestrictedLawNotice(null);
                        setSelectedLawFilter(item.lawNumber);
                      }}
                      className={`px-2.5 py-1 rounded-xl text-xs font-bold flex items-center gap-1 ${
                        Number(selectedLawFilter) === item.lawNumber
                          ? 'bg-[#F5B800] text-slate-950'
                          : allowed
                          ? 'bg-slate-100 text-slate-700'
                          : 'bg-slate-100/80 text-slate-400'
                      }`}
                    >
                      <span>L{item.lawNumber}</span>
                      {!allowed && <Lock className="w-3 h-3 text-amber-600 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {filteredLessons.map((l, idx) => {
                const lawNum = Number(l.law_number);
                const isLockedByOrder = lawNum >= 1 && lawNum <= 17
                  ? lawNum > maxAllowedLaws
                  : (!isPaid && idx >= maxAllowedLaws);
                const done = completedIds.includes(l.id);

                if (isLockedByOrder) {
                  const reqPlanText = (lawNum > 5 && lawNum <= 17) ? 'Doar Premium' : 'Standard / Premium';
                  return (
                    <div key={l.id} className="bg-slate-100/80 p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3 min-w-0">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500 shrink-0">
                          <Lock className="w-4 h-4 text-[#F59E0B]" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-bold text-sm text-slate-700 break-words">{l.title}</h3>
                          <p className="text-xs text-slate-500 break-words">
                            Restricționat pe planul {normalizedPlan} (accesibil de la primele {maxAllowedLaws} lecții) • {reqPlanText}
                          </p>
                        </div>
                      </div>
                      <button onClick={() => navigateTo('subs')} className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white font-bold text-xs shrink-0">
                        Deblochează
                      </button>
                    </div>
                  );
                }

                return (
                  <div key={l.id} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 min-w-0">
                    <div className="flex flex-wrap justify-between items-start gap-3">
                      <h3 className="font-bold text-lg text-slate-900 break-words">{l.title}</h3>
                      <div className="flex flex-wrap items-center gap-2">
                        {l.law_number >= 1 && l.law_number <= 17 && (
                          <button
                            type="button"
                            onClick={() => handleSelectLawNumber(l.law_number)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-100 hover:bg-[#F5B800] text-slate-950 transition"
                          >
                            Simulare Legea {l.law_number}
                          </button>
                        )}
                        <button onClick={() => toggleLessonDone(l.id)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${done ? 'bg-[#16A34A] text-white' : 'bg-slate-100 text-slate-700'}`}>
                          <CheckCircle className="w-4 h-4" /> {done ? 'Finalizat' : 'Marchează finalizat'}
                        </button>
                      </div>
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed break-words">{l.content}</p>
                    <textarea placeholder="Notițele tale personale (se salvează automat)..." value={notes[l.id] || ''}
                      onChange={e => saveNote(l.id, e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-200 text-xs bg-slate-50" rows={2} />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'modules' && (
          <div className="bg-[#F8F9FA] rounded-2xl p-4 sm:p-6 border border-[#E5E7EB] space-y-5 min-w-0 max-w-full">
            {restrictedLaw1Notice ? (
              <div className="bg-[#FFFFFF] rounded-2xl border-2 border-[#FBBF24] p-6 sm:p-8 max-w-xl mx-auto text-center space-y-4 shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-[#FEF3C7] text-[#0F172A] flex items-center justify-center mx-auto">
                  <Lock className="w-6 h-6 text-[#F59E0B]" />
                </div>
                <div className="space-y-1.5">
                  <span className="inline-block px-3 py-0.5 rounded-full bg-[#FEF3C7] text-[#0F172A] text-xs font-black">
                    Acces Restricționat • Plan curent: {normalizedPlan}
                  </span>
                  <h2 className="text-xl font-black text-[#0F172A]">
                    Legea 1 – Terenul de joc este disponibilă doar pentru abonamentele Standard și Premium
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Planul Basic include accesul la primele 3 module. Activează abonamentul Standard sau Premium pentru a deschide modulul interactiv Legea 1 și a salva progresul.
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRestrictedLaw1Notice(false);
                      navigateTo('subs');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] font-black text-xs sm:text-sm transition"
                  >
                    Mergi la Abonamente
                  </button>
                  <button
                    type="button"
                    onClick={() => setRestrictedLaw1Notice(false)}
                    className="px-5 py-2.5 rounded-xl bg-[#0F172A] text-white font-bold text-xs sm:text-sm transition"
                  >
                    Înapoi la Module
                  </button>
                </div>
              </div>
            ) : showLegea1Interactive ? (
              <Legea1Module
                onBack={() => setShowLegea1Interactive(false)}
                onGoToSubscriptions={() => {
                  setShowLegea1Interactive(false);
                  navigateTo('subs');
                }}
                onCompleteLesson={handleCompleteModuleOrLaw1}
                completedLessons={completedIds}
              />
            ) : showVarInteractive ? (
              <VarAnalysisModule
                onBack={() => setShowVarInteractive(false)}
                onGoToSubscriptions={() => {
                  setShowVarInteractive(false);
                  navigateTo('subs');
                }}
                onEarnXp={handleCompleteModuleOrLaw1}
                completedIds={completedIds}
              />
            ) : showAmendments2026Interactive ? (
              <Amendments2026Module
                onBack={() => setShowAmendments2026Interactive(false)}
                onGoToSubscriptions={() => {
                  setShowAmendments2026Interactive(false);
                  navigateTo('subs');
                }}
                onEarnXp={handleCompleteModuleOrLaw1}
                completedIds={completedIds}
              />
            ) : interactiveLawNumber ? (
              <InteractiveLawExplorer
                lawNumber={interactiveLawNumber}
                onEarnXp={handleCompleteModuleOrLaw1}
                completedIds={completedIds}
                onBack={() => setInteractiveLawNumber(null)}
                onGoToSubscriptions={() => {
                  setInteractiveLawNumber(null);
                  navigateTo('subs');
                }}
              />
            ) : (
              <>
                <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3 min-w-0">
                  <div className="min-w-0">
                    <h2 className="font-black text-lg text-[#0F172A]">
                      Module de Pregătire IFAB (19 Module)
                    </h2>
                    <p className="text-xs text-slate-600 break-words">
                      Plan activ: <strong className="uppercase">{normalizedPlan}</strong> •{' '}
                      {maxAllowedModules === 19
                        ? 'Ai acces la toate cele 19 module (inclusiv VAR 2026/27 și Modificările Esențiale 2026/27).'
                        : maxAllowedModules === 5
                        ? 'Planul Standard permite deschiderea primelor 5 module (inclusiv Legea 1).'
                        : 'Planul Basic permite accesul la primele 3 module.'}
                      {selectedModule ? ` • Selectat: Modulul ${selectedModule.order_index}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const target = catalogModules.find(m => m.order_index === selectedModuleNumber) || catalogModules[0];
                        handleSelectModuleCard(target);
                      }}
                      className="px-4 py-2 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] font-black text-xs"
                    >
                      Deschide Modulul {selectedModuleNumber}
                    </button>
                    {activeModule && (
                      <button
                        type="button"
                        onClick={() => setActiveModule(null)}
                        className="px-3.5 py-2 rounded-xl bg-[#F8F9FA] hover:bg-slate-100 border border-[#E5E7EB] text-xs font-bold text-[#0F172A]"
                      >
                        ← Toate modulele
                      </button>
                    )}
                  </div>
                </div>

                {activeModule ? (
                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#E5E7EB] space-y-4 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
                      <div className="min-w-0">
                        <span className="text-xs font-black uppercase text-[#F59E0B]">
                          Modulul {activeModule.order_index} / 19
                        </span>
                        <h3 className="font-black text-xl text-[#0F172A] mt-0.5 break-words">{activeModule.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCompleteModuleOrLaw1(activeModule.id, 25)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 ${
                          completedIds.includes(activeModule.id)
                            ? 'bg-[#16A34A] text-white'
                            : 'bg-[#FEF3C7] text-[#0F172A]'
                        }`}
                      >
                        <CheckCircle className="w-4 h-4" />
                        {completedIds.includes(activeModule.id) ? 'Progres salvat' : 'Salvează progresul (+25 XP)'}
                      </button>
                    </div>
                    <div className="space-y-3 text-sm text-slate-700 leading-relaxed">
                      {activeModule.content.split('\n').filter(p => p.trim() !== '').map((paragraph, pIdx) => (
                        <p key={pIdx} className="break-words">{paragraph}</p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {catalogModules.map(mod => {
                      const isUnlocked = mod.order_index <= maxAllowedModules;
                      const isDone =
                        completedIds.includes(mod.id) ||
                        completedIds.includes(`lege-${mod.order_index}-interactiv`) ||
                        (mod.isLaw1 && completedIds.includes('legea-1-terenul-de-joc')) ||
                        (mod.isVarModule && completedIds.includes('modul-18-var-interactiv')) ||
                        (mod.isAmendments2026 && completedIds.includes('modul-19-modificari-2026-2027'));
                      const isSelected = selectedModuleNumber === mod.order_index;

                      return (
                        <div
                          key={mod.id}
                          onClick={() => {
                            setSelectedModule(mod);
                            setSelectedModuleNumber(mod.order_index);
                          }}
                          className={`relative bg-[#FFFFFF] p-5 rounded-2xl border flex flex-col justify-between gap-3 cursor-pointer transition min-w-0 ${
                            isSelected ? 'border-[#F5B800] ring-2 ring-[#FEF3C7]' : 'border-[#E5E7EB]'
                          }`}
                        >
                          <div className={!isUnlocked ? 'blur-[2px] select-none space-y-2' : 'space-y-2'}>
                            <div className="flex items-center justify-between gap-2">
                              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#0F172A] text-[11px] font-black">
                                Modulul {mod.order_index}
                              </span>
                              {isDone && (
                                <span className="text-[11px] font-bold text-[#15803D] flex items-center gap-1">
                                  <CheckCircle className="w-3.5 h-3.5 text-[#16A34A]" /> Finalizat
                                </span>
                              )}
                            </div>
                            <h3 className="font-black text-sm text-[#0F172A] break-words">{mod.title}</h3>
                            <p className="text-xs text-slate-600 line-clamp-2 break-words">{mod.content}</p>
                          </div>

                          {!isUnlocked ? (
                            <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1">
                                <Lock className="w-3.5 h-3.5 text-[#F59E0B]" />
                                {mod.order_index <= 5 ? 'Standard / Premium' : 'Doar Premium'}
                              </span>
                              <button
                                type="button"
                                onClick={e => {
                                  e.stopPropagation();
                                  handleSelectModuleCard(mod);
                                }}
                                className="px-3 py-1.5 rounded-xl bg-[#0F172A] text-white font-bold text-xs"
                              >
                                {mod.isLaw1 ? 'Vezi acces' : 'Deblochează'}
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={e => {
                                e.stopPropagation();
                                handleSelectModuleCard(mod);
                              }}
                              className="w-full py-2 rounded-xl bg-[#FBBF24] hover:bg-[#F5B80B] text-[#0F172A] font-black text-xs transition"
                            >
                              {mod.isLaw1 || mod.isVarModule || mod.isAmendments2026
                                ? 'Deschide Modulul Interactiv →'
                                : `Deschide Modulul ${mod.order_index} →`}
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'modules' && !restrictedLaw1Notice && (() => {
          const n = showLegea1Interactive ? 1 : showVarInteractive ? 18 : showAmendments2026Interactive ? 19
            : Number(interactiveLawNumber || activeModule?.order_index || 0);
          if (!n || n > maxAllowedModules) return null;
          const quizId = `quiz-modul-${n}`;
          return (
            <ModuleQuiz key={n} number={n} dbQuestions={questions} done={completedIds.includes(quizId)}
              onPass={() => handleCompleteModuleOrLaw1(quizId, 25)} />
          );
        })()}

        {tab === 'quiz' && (
          <div
            onContextMenu={e => e.preventDefault()}
            onCopy={e => e.preventDefault()}
            className="bg-white p-4 sm:p-6 rounded-2xl border border-slate-200 select-none relative min-w-0 max-w-full"
          >
            {screenBlocked && quizActive && (
              <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-6 text-center">
                <div className="max-w-md bg-white p-6 rounded-2xl space-y-4">
                  <div className="text-3xl">🛡️</div>
                  <h3 className="font-black text-lg text-slate-900">Protecție Anti-Captură Activă</h3>
                  <p className="text-xs text-slate-600">
                    Ai părăsit fereastra testului sau ai încercat o captură de ecran. Conținutul întrebărilor este protejat și marcat cu datele contului tău.
                  </p>
                  <button
                    onClick={() => setScreenBlocked(false)}
                    className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs"
                  >
                    Revino la test
                  </button>
                </div>
              </div>
            )}

            {quizActive && !isAdmin && (
              <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden opacity-[0.06]">
                <div className="rotate-[-25deg] text-slate-900 font-black text-2xl sm:text-4xl whitespace-nowrap">
                  {profile?.full_name || user?.email} • {user?.email} • IFAB MENTOR
                </div>
              </div>
            )}

            {!quizActive && !quizResult && (
              <div className="py-6 space-y-6">
                <div className="text-center space-y-2">
                  <Clock className="w-12 h-12 text-[#F5B800] mx-auto" />
                  <h2 className="text-2xl font-black">Examinare Cronometrată IFAB</h2>
                  <p className="text-slate-600 text-sm max-w-md mx-auto">
                    Alege testul dorit • 20 de întrebări • Timp limită: 30 de minute • Prag de promovare: 15 răspunsuri corecte (75%).
                  </p>
                </div>

                <div className="grid sm:grid-cols-3 gap-4 max-w-5xl mx-auto">
                  {testPresets.map(preset => {
                    const hasAccess = canUserAccessTestPreset(preset, {
                      isAdmin,
                      subscriptionPlan: profile?.subscription_plan || 'Basic',
                      isPaid
                    });
                    const lockedByPlan = !hasAccess;
                    const isSelected = Number(selectedTestNumber) === Number(preset.id);
                    const badgeLabel = preset.requiredPlan === 'Premium'
                      ? 'Premium'
                      : (preset.requiresPaid || preset.requiredPlan === 'Standard')
                      ? 'Standard+'
                      : 'Gratuit';

                    return (
                      <div
                        key={preset.id}
                        className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 transition min-w-0 ${
                          lockedByPlan
                            ? 'bg-slate-50 border-slate-200 opacity-85'
                            : isSelected
                            ? 'bg-amber-50/70 border-[#F5B800]'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-black text-base text-slate-900 break-words">{preset.label}</span>
                            {lockedByPlan ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 shrink-0">
                                <Lock className="w-3 h-3" /> {badgeLabel}
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 shrink-0">
                                Disponibil
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 break-words">{preset.subtitle}</p>
                        </div>

                        {lockedByPlan ? (
                          <button
                            type="button"
                            onClick={() => navigateTo('subs')}
                            className="w-full py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                          >
                            Deblochează abonamentul ({badgeLabel})
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTestNumber(preset.id);
                              startQuiz(preset.id);
                            }}
                            className="w-full py-2.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs transition"
                          >
                            Pornește {preset.label}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {quizActive && (
              <div className="space-y-4 sm:space-y-6 pb-6">
                <div className="flex items-center justify-between gap-2 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-sm">
                  <span className="font-bold text-xs sm:text-sm truncate">
                    {testPresets.find(t => Number(t.id) === Number(selectedTestNumber))?.label || `Test ${selectedTestNumber}`} • Întrebări răspunse: {Object.keys(answers).length} / 20
                  </span>
                  <span className={`font-mono font-black text-sm sm:text-lg shrink-0 ${timeLeft < 180 ? 'text-red-400' : 'text-[#F5B800]'}`}>
                    {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                  </span>
                </div>
                {quizList.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-3 min-w-0">
                    <div className="font-bold text-sm break-words">{idx + 1}. {q.question_text}</div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <button key={oIdx} onClick={() => setAnswers({ ...answers, [idx]: oIdx })}
                          className={`p-3 rounded-xl text-left text-xs font-semibold border transition break-words ${answers[idx] === oIdx ? 'bg-amber-50 border-[#F5B800] text-slate-900' : 'border-slate-200 hover:bg-slate-50'}`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <button onClick={finishQuiz} className="w-full py-3.5 rounded-xl bg-[#16A34A] text-white font-bold">Trimite și Corectează Testul</button>
              </div>
            )}

            {quizResult && (
              <div className="space-y-6">
                <div className={`p-6 rounded-2xl text-white ${quizResult.passed ? 'bg-[#16A34A]' : 'bg-red-600'}`}>
                  <div className="text-2xl font-black break-words">
                    {quizResult.test_label || `Test ${selectedTestNumber}`} • {quizResult.passed ? 'ADMIS — Pregătit de promovare!' : 'RESPINS — Mai exersează!'}
                  </div>
                  <div className="text-sm mt-1">
                    Scor obținut: {quizResult.score} / 20 ({quizResult.score * 5}%) • Experiență acumulata: {totalXp} XP
                  </div>
                </div>
                {quizList.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 text-xs space-y-1 min-w-0">
                    <div className="font-bold text-sm break-words">{idx + 1}. {q.question_text}</div>
                    <div className={`break-words ${answers[idx] === q.correct_index ? 'text-[#16A34A] font-bold' : 'text-red-600 font-bold'}`}>
                      Răspunsul tău: {q.options[answers[idx]] || 'Neselectat'} | Corect: {q.options[q.correct_index]}
                    </div>
                    <div className="text-slate-600 break-words">{q.explanation}</div>
                  </div>
                ))}
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => startQuiz(selectedTestNumber)} className="px-5 py-2.5 rounded-xl bg-[#F5B800] text-slate-900 font-bold text-sm">
                    Reia {testPresets.find(t => Number(t.id) === Number(selectedTestNumber))?.label || `Test ${selectedTestNumber}`}
                  </button>
                  <button onClick={() => setQuizResult(null)} className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm">
                    Alege alt test
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'fitness' && (
          <RefereeFitnessSuite
            logs={Array.isArray(notes.fitness_logs) ? notes.fitness_logs : []}
            onSave={fitness_logs => saveProgress({ fitness_logs })}
          />
        )}

        {tab === 'video' && (
          <VideoClipsTracker
            logs={Array.isArray(notes.video_logs) ? notes.video_logs : []}
            onSave={video_logs => saveProgress({ video_logs })}
            isPremium={isPremiumUser}
            onGoSubs={() => navigateTo('subs')}
          />
        )}

        {tab === 'video-tests' && (
          <VideoTestsSection
            videos={Array.isArray(notes.video_tests) ? notes.video_tests : []}
            responses={notes.video_test_responses && typeof notes.video_test_responses === 'object' ? notes.video_test_responses : {}}
            onSave={video_tests => saveProgress({ video_tests })}
            onSaveResponses={video_test_responses => saveProgress({ video_test_responses })}
            isAdmin={isAdmin}
            isPremium={isPremiumUser}
            onGoSubs={() => navigateTo('subs')}
          />
        )}

        {tab === 'evaluations' && (
          <EvaluationsTracker
            logs={Array.isArray(notes.evaluation_logs) ? notes.evaluation_logs : []}
            matches={matches}
            onSave={evaluation_logs => saveProgress({ evaluation_logs })}
          />
        )}

        <ProgressExtras show={tab === 'progress'} history={history} category={profile?.category} isAdmin={isAdmin} />
        <Awards show={tab === 'progress'} ready={!!profile} isAdmin={isAdmin} history={history} matches={matches}
          messages={messages.filter(m => m.user_id === user?.id && !m.channel?.startsWith('support') && !isAdminNotificationChannel(m.channel))}
          completed={completedIds.length} xp={totalXp} saved={notes.awards_stats} onSave={stats => saveProgress({ awards_stats: stats })} />

        {tab === 'progress' && (
          <div className="space-y-6 min-w-0">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-black uppercase tracking-wider text-amber-700">Experiență & Premii Virtuale</span>
                  <h2 className="text-xl font-black text-slate-900 mt-0.5">
                    Total Experiență: <span className="text-[#16A34A]">{totalXp} XP</span>
                  </h2>
                </div>
                <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-100 text-amber-950">
                  {unlockedAwards.length} / {VIRTUAL_AWARDS.length} premii deblocate
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap justify-between gap-2 text-xs font-semibold text-slate-600">
                  <span className="break-words">
                    {nextAward
                      ? `Următorul premiu: ${nextAward.title} (${nextAward.xpRequired} XP)`
                      : 'Ai deblocat toate premiile virtuale disponibile!'}
                  </span>
                  <span>{nextAwardProgressPct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                  <div
                    className="h-full bg-[#F5B800] transition-all duration-300"
                    style={{ width: `${nextAwardProgressPct}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
                  <div className="text-slate-500">Din Teste</div>
                  <div className="font-black text-base text-slate-900 mt-0.5">+{testXp} XP</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
                  <div className="text-slate-500">Din Lecții</div>
                  <div className="font-black text-base text-slate-900 mt-0.5">+{lessonsXp} XP</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
                  <div className="text-slate-500">Din Meciuri</div>
                  <div className="font-black text-base text-slate-900 mt-0.5">+{matchesXp} XP</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 min-w-0">
                  <div className="text-slate-500">Din Activitate & Chat</div>
                  <div className="font-black text-base text-slate-900 mt-0.5">+{modulesXp + chatXp + moduleBonusXp} XP</div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {VIRTUAL_AWARDS.map(award => {
                const earned = isAdmin || totalXp >= award.xpRequired;
                const pct = earned ? 100 : Math.max(0, Math.min(100, Math.round((totalXp / award.xpRequired) * 100)));
                return (
                  <div
                    key={award.id}
                    className={`p-5 rounded-2xl border-2 flex flex-col justify-between gap-3 transition min-w-0 ${
                      earned
                        ? 'bg-amber-50/60 border-[#F5B800] shadow-sm'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-black px-2.5 py-0.5 rounded-full ${
                          earned ? 'bg-[#16A34A] text-white' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {award.badgeLabel}
                        </span>
                        {earned ? (
                          <Trophy className="w-5 h-5 text-[#F5B800] shrink-0" />
                        ) : (
                          <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                        )}
                      </div>
                      <div className="font-black text-sm text-slate-900 break-words">{award.title}</div>
                      <p className="text-xs text-slate-600 leading-relaxed break-words">{award.description}</p>
                    </div>

                    <div className="space-y-1 pt-2 border-t border-slate-100">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className={earned ? 'text-[#16A34A]' : 'text-slate-500'}>
                          {earned ? 'Deblocat' : `Necesar: ${award.xpRequired} XP`}
                        </span>
                        <span className="text-slate-700">{pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${earned ? 'bg-[#16A34A]' : 'bg-[#F5B800]'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {tab === 'progress' && (
          <PromotionReport profile={profile} history={history} matches={matches} completed={completedIds.length} totalLessons={lessons.length} />
        )}

        {tab === 'matches' && (
          <div className="space-y-6 min-w-0">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4 min-w-0">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                <span className="text-sm font-bold">Asociație / Județ:</span>
                <select value={selectedCounty} onChange={e => setSelectedCounty(e.target.value)} className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-semibold max-w-full">
                  {COUNTIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <button onClick={syncFederation} className="px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center gap-2 shrink-0">
                <RefreshCw className="w-4 h-4 text-[#F5B800]" /> Sincronizează Meciuri FRF / CCA / AJF
              </button>
            </div>
            <form onSubmit={addMatch} className="bg-white p-6 rounded-2xl border border-slate-200 grid sm:grid-cols-6 gap-3 min-w-0">
              <input type="date" required value={newMatch.match_date} onChange={e => setNewMatch({ ...newMatch, match_date: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input type="time" value={newMatch.match_time} onChange={e => setNewMatch({ ...newMatch, match_time: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <select value={newMatch.competition} onChange={e => setNewMatch({ ...newMatch, competition: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
                {COMPETITIONS.map(c => <option key={c}>{c}</option>)}
              </select>
              <input required placeholder="Meci (ex: Gazdele vs Oaspeții)" value={newMatch.match_title} onChange={e => setNewMatch({ ...newMatch, match_title: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input placeholder="Barem (RON)" value={newMatch.fee} onChange={e => setNewMatch({ ...newMatch, fee: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <div className="flex gap-2">
                <button type="submit" className="flex-1 bg-[#F5B800] text-slate-900 font-bold rounded-xl text-sm py-2">
                  {editingMatch ? 'Salvează' : '+ Adaugă'}
                </button>
                {editingMatch && (
                  <button type="button" onClick={resetMatchForm} className="px-3 bg-slate-200 text-slate-800 font-bold rounded-xl text-xs py-2">
                    Anulează
                  </button>
                )}
              </div>
            </form>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm text-left min-w-[600px]">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr><th className="p-4">Data</th><th className="p-4">Competiție</th><th className="p-4">Meci</th><th className="p-4">Județ/AJF</th><th className="p-4">Barem</th><th className="p-4 text-right">Acțiuni</th></tr>
                </thead>
                <tbody>
                  {matches.map((m, i) => (
                    <tr key={m.id || i} className="border-b border-slate-100">
                      <td className="p-4 whitespace-nowrap">{m.match_date} {m.match_time}</td>
                      <td className="p-4 font-semibold whitespace-nowrap">{m.competition}</td>
                      <td className="p-4 font-bold">{m.match_title}</td>
                      <td className="p-4 text-slate-500 whitespace-nowrap">{m.county}</td>
                      <td className="p-4 font-bold text-[#16A34A] whitespace-nowrap">{m.fee} RON</td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button type="button" onClick={() => startEditMatch(m)} className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-amber-100 text-slate-800 text-xs font-bold inline-flex items-center gap-1">
                            <Edit3 className="w-3.5 h-3.5" /> Editează
                          </button>
                          <button type="button" onClick={() => deleteMatch(m)} className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold inline-flex items-center gap-1">
                            <Trash2 className="w-3.5 h-3.5" /> Șterge
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'chat' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-6 space-y-4 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                {['general', 'ofsaid', 'faulturi', 'promovare'].map(ch => (
                  <button key={ch} onClick={() => setChatChannel(ch)} className={`px-4 py-1.5 rounded-xl text-xs font-bold uppercase ${chatChannel === ch ? 'bg-slate-900 text-[#F5B800]' : 'bg-slate-100 text-slate-700'}`}>
                    #{ch}
                  </button>
                ))}
              </div>
              {deviceNotifPermission !== 'unsupported' && deviceNotifPermission !== 'granted' && (
                <button
                  type="button"
                  onClick={requestDeviceNotificationPermission}
                  className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Bell className="w-3.5 h-3.5 text-amber-700" /> Activează notificările pe dispozitiv
                </button>
              )}
            </div>
            <div className="h-80 overflow-y-auto space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
              {visibleChannelMessages.map((m, i) => (
                <div key={getMessageKey(m) || i} className="bg-white p-3 rounded-xl border border-slate-100 text-sm min-w-0">
                  <div className="flex justify-between gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-bold text-slate-900 truncate">{m.sender_name}</span>
                    <span className="shrink-0">{new Date(m.created_at).toLocaleTimeString('ro-RO')}</span>
                  </div>
                  <p className="text-slate-700 break-words">{m.content}</p>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={sendMessage} className="flex gap-2 min-w-0">
              <input value={chatText} onChange={e => setChatText(e.target.value)} placeholder={`Scrie în #${chatChannel}...`} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm min-w-0" />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#F5B800] text-slate-900 font-bold text-sm flex items-center gap-2 shrink-0">
                <Send className="w-4 h-4" /> Trimite
              </button>
            </form>

            {profile?.subscription_plan === 'Premium' && !isAdmin && (
              <div className="mt-6 pt-6 border-t border-slate-200 space-y-4 min-w-0">
                <div className="bg-amber-50 border border-amber-300 p-5 rounded-2xl space-y-3">
                  <h3 className="font-black text-slate-900 text-sm flex items-center gap-2">
                    ⭐ Suport Prioritar Dedicat (Beneficiu Exclusiv Premium)
                  </h3>
                  <p className="text-xs text-slate-600">
                    Trimite o întrebare directă către mentorul IFAB. Primești răspuns personalizat și prioritar.
                  </p>
                  <form onSubmit={sendPrioritySupport} className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={supportMsg}
                      onChange={e => setSupportMsg(e.target.value)}
                      placeholder="Scrie întrebarea ta prioritară pentru mentor..."
                      className="flex-1 px-4 py-2.5 rounded-xl border border-amber-300 bg-white text-sm min-w-0"
                    />
                    <button type="submit" className="px-5 py-2.5 rounded-xl bg-slate-900 text-[#F5B800] font-bold text-sm shrink-0">
                      Trimite Prioritar
                    </button>
                  </form>
                </div>

                {messages.filter(m => m.channel === 'support-reply-' + user?.id).length > 0 && (
                  <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl space-y-2">
                    <h4 className="font-bold text-xs uppercase text-emerald-800">Răspunsuri Private de la Mentor (vizibile 4 zile)</h4>
                    {messages.filter(m => m.channel === 'support-reply-' + user?.id).map((r, idx) => (
                      <div key={idx} className="bg-white p-3 rounded-xl border border-emerald-100 text-xs space-y-1">
                        <div className="flex justify-between text-[11px] text-slate-500">
                          <span className="font-bold text-emerald-700">{r.sender_name}</span>
                          <span>{new Date(r.created_at).toLocaleString('ro-RO')}</span>
                        </div>
                        <p className="text-slate-800 font-medium break-words">{r.content}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'subs' && (
          <div className="space-y-4 min-w-0">
            {bankTransferNotice && (
              <div className="bg-amber-50 border-2 border-[#F5B800] p-5 rounded-2xl space-y-2 text-xs sm:text-sm min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-black text-slate-900">
                    🏦 Detalii Transfer Bancar — Plan {bankTransferNotice.planName} {bankTransferNotice.planPrice ? `(${bankTransferNotice.planPrice})` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={() => setBankTransferNotice(null)}
                    className="text-xs font-bold text-slate-600 hover:text-slate-900"
                  >
                    Închide
                  </button>
                </div>
                <p className="text-slate-700 break-words">
                  IBAN-ul <strong>{bankTransferNotice.iban}</strong> a fost copiat în clipboard. Dacă aplicația bancară nu s-a deschis automat, lipește IBAN-ul în aplicația ta (Revolut / bancă) și menționează numele tău și planul <strong>{bankTransferNotice.planName}</strong>.
                </p>
              </div>
            )}

            <div className="grid md:grid-cols-3 gap-6">
              {PLANS.map(p => {
                const isCurrent = (profile?.subscription_plan || 'Basic') === p.name;
                return (
                  <div key={p.name} className={`bg-white p-6 rounded-2xl border-2 flex flex-col justify-between min-w-0 ${p.popular ? 'border-[#F5B800]' : 'border-slate-200'}`}>
                    <div>
                      <div className="flex justify-between items-center gap-2">
                        <h3 className="font-black text-xl">{p.name}</h3>
                        {isCurrent && <span className="text-xs bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold shrink-0">Activ</span>}
                      </div>
                      <div className="text-3xl font-black my-4">{p.price} <span className="text-xs font-normal text-slate-500">{p.period}</span></div>
                      <ul className="space-y-2 text-sm text-slate-600 mb-6">
                        {p.features.map(f => <li key={f} className="break-words">✓ {f}</li>)}
                      </ul>
                    </div>
                    <button onClick={() => requestPlan(p.name, p.price)} disabled={isCurrent || profile?.requested_plan === p.name}
                      className={`w-full py-3 rounded-xl font-bold text-sm ${isCurrent ? 'bg-slate-100 text-slate-400' : profile?.requested_plan === p.name ? 'bg-amber-100 text-amber-800' : 'bg-[#F5B800] text-slate-900'}`}>
                      {isCurrent ? 'Planul tău actual' : profile?.requested_plan === p.name ? 'Cerere în așteptare...' : `Alege ${p.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'admin' && isAdmin && (
          <div className="space-y-6 min-w-0">
            <div className="bg-white p-6 rounded-2xl border-2 border-[#F5B800] space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-black text-lg text-slate-900 flex items-center gap-2">
                    <Bell className="w-5 h-5 text-amber-600" /> Trimite Notificări Către Utilizatori
                  </h3>
                  <p className="text-xs text-slate-600">
                    Trimite anunțuri sau notificări către toți utilizatorii, către un singur utilizator sau către un grup selectat.
                  </p>
                </div>
                {deviceNotifPermission !== 'unsupported' && deviceNotifPermission !== 'granted' && (
                  <button
                    type="button"
                    onClick={requestDeviceNotificationPermission}
                    className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs"
                  >
                    Activează notificările pe dispozitivul tău
                  </button>
                )}
              </div>

              <form onSubmit={handleSendAdminNotification} className="space-y-4">
                <div className="grid sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Destinatari</label>
                    <select
                      value={adminNotifScope}
                      onChange={e => setAdminNotifScope(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold"
                    >
                      <option value="all">Toți utilizatorii ({allUsers.length})</option>
                      <option value="single">Un singur utilizator</option>
                      <option value="selected">Utilizatori selectați ({adminSelectedUserIds.length})</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-slate-700">Titlu Notificare</label>
                    <input
                      value={adminNotifTitle}
                      onChange={e => setAdminNotifTitle(e.target.value)}
                      placeholder="ex: Anunț Test Arbitraj / Actualizare Regulament IFAB"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>
                </div>

                {adminNotifScope === 'single' && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Alege utilizatorul</label>
                    <select
                      value={adminSelectedUserIds[0] || allUsers[0]?.id || ''}
                      onChange={e => setAdminSelectedUserIds(e.target.value ? [e.target.value] : [])}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
                    >
                      {allUsers.map(u => (
                        <option key={u.id} value={u.id}>
                          {u.full_name || u.email} ({u.email}) — {u.subscription_plan || 'Basic'}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {adminNotifScope === 'selected' && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 max-h-48 overflow-y-auto">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">Bifează utilizatorii țintă:</span>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setAdminSelectedUserIds(allUsers.map(u => u.id).filter(Boolean))}
                          className="text-amber-700 font-bold hover:underline"
                        >
                          Selectează toți
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminSelectedUserIds([])}
                          className="text-slate-600 font-bold hover:underline"
                        >
                          Deselectează toți
                        </button>
                      </div>
                    </div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {allUsers.map(u => {
                        const checked = adminSelectedUserIds.includes(u.id);
                        return (
                          <label key={u.id} className="flex items-center gap-2 p-2 rounded-lg bg-white border border-slate-200 text-xs cursor-pointer min-w-0">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleAdminTargetUser(u.id)}
                              className="rounded border-slate-300 shrink-0"
                            />
                            <span className="truncate font-semibold text-slate-800">
                              {u.full_name || u.email} <span className="text-slate-500 font-normal">({u.subscription_plan || 'Basic'})</span>
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Mesaj Notificare</label>
                  <textarea
                    required
                    rows={3}
                    value={adminNotifBody}
                    onChange={e => setAdminNotifBody(e.target.value)}
                    placeholder="Scrie mesajul pe care vrei să îl primească utilizatorii..."
                    className="w-full p-3 rounded-xl border border-slate-300 text-xs sm:text-sm"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="submit"
                    disabled={adminNotifSending}
                    className="px-5 py-2.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs sm:text-sm flex items-center gap-2 disabled:opacity-60"
                  >
                    <Send className="w-4 h-4" />
                    {adminNotifSending ? 'Se trimite...' : 'Trimite Notificarea'}
                  </button>
                  {adminNotifStatus && (
                    <span className="text-xs font-bold text-emerald-700 break-words">{adminNotifStatus}</span>
                  )}
                </div>
              </form>
            </div>

            <div className="bg-white p-6 rounded-2xl border-2 border-[#F5B800] space-y-5 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="min-w-0">
                  <span className="text-xs font-black uppercase text-amber-700">Constructor Teste 20 Întrebări</span>
                  <h3 className="font-black text-lg text-slate-900">
                    Creare & Editare Teste de 20 Întrebări (Salvare Automată)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{autoSaveStatus}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={createNewTwentyQuestionTest}
                    className="px-4 py-2 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-950 font-black text-xs flex items-center gap-1.5"
                  >
                    <Plus className="w-4 h-4" /> Test Nou (20 Întrebări)
                  </button>
                  <button
                    type="button"
                    onClick={fillDraftQuestionsFromBank}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                  >
                    Populează 20 din Bancă
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {testPresets.map(preset => {
                  const isCustom = Boolean(preset.customTestId);
                  const isEditingThis = editingTestId === (preset.customTestId || preset.id);
                  return (
                    <div
                      key={`${preset.id}-${preset.customTestId || 'base'}`}
                      className={`p-3.5 rounded-xl border flex flex-col justify-between gap-2 min-w-0 ${
                        isEditingThis ? 'bg-amber-50 border-[#F5B800]' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-black text-sm text-slate-900 truncate">{preset.label}</div>
                        <div className="text-xs text-slate-500 truncate">{preset.subtitle}</div>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            startEditingTest(
                              isCustom
                                ? customTests.find(c => c.id === preset.customTestId)
                                : {
                                    id: `test-20-slot-${preset.id}`,
                                    testNumber: preset.id,
                                    label: preset.label,
                                    subtitle: preset.subtitle,
                                    requiredPlan: preset.requiredPlan || (preset.requiresPaid ? 'Standard' : 'Basic'),
                                    requiresPaid: Boolean(preset.requiresPaid),
                                    questions: buildTwentyQuestionSlots(questions, SEED_QUESTIONS)
                                  }
                            )
                          }
                          className="px-3 py-1 rounded-lg bg-white hover:bg-amber-100 border border-slate-300 text-xs font-bold text-slate-900 flex items-center gap-1"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Editează 20 Întrebări
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => deleteCustomTest(preset.customTestId)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                            title="Șterge test"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-4 min-w-0">
                <div className="grid sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Număr Test</label>
                    <input
                      type="number"
                      value={draftTest.testNumber}
                      onChange={e => setDraftTest(prev => ({ ...prev, testNumber: Number(e.target.value) || 1 }))}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs font-bold text-slate-700">Titlu Test</label>
                    <input
                      value={draftTest.label}
                      onChange={e => setDraftTest(prev => ({ ...prev, label: e.target.value }))}
                      placeholder="ex: Test 103 (20 Întrebări)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Nivel Acces</label>
                    <select
                      value={draftTest.requiredPlan || 'Standard'}
                      onChange={e => {
                        const planVal = e.target.value;
                        setDraftTest(prev => ({
                          ...prev,
                          requiredPlan: planVal,
                          requiresPaid: planVal !== 'Basic'
                        }));
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold"
                    >
                      <option value="Basic">Gratuit (Basic)</option>
                      <option value="Standard">Standard & Premium</option>
                      <option value="Premium">Doar Premium</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Descriere scurtă</label>
                  <input
                    value={draftTest.subtitle}
                    onChange={e => setDraftTest(prev => ({ ...prev, subtitle: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-black uppercase text-slate-600">
                    Selectează întrebarea de editat (1 – 20):
                  </div>
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-1.5">
                    {draftSlots.map((slot, idx) => {
                      const hasText = Boolean(slot.question_text && slot.question_text.trim());
                      const isCurrent = activeDraftQuestionIdx === idx;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveDraftQuestionIdx(idx)}
                          className={`py-2 rounded-xl text-xs font-black border transition ${
                            isCurrent
                              ? 'bg-[#F5B800] text-slate-950 border-amber-500'
                              : hasText
                              ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                              : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          Î{idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-white border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-black text-sm text-slate-900">
                      Întrebarea {activeDraftQuestionIdx + 1} din 20
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={activeDraftQuestionIdx === 0}
                        onClick={() => setActiveDraftQuestionIdx(i => Math.max(0, i - 1))}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-bold disabled:opacity-40"
                      >
                        ← Precedenta
                      </button>
                      <button
                        type="button"
                        disabled={activeDraftQuestionIdx === 19}
                        onClick={() => setActiveDraftQuestionIdx(i => Math.min(19, i + 1))}
                        className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-bold disabled:opacity-40"
                      >
                        Următoarea →
                      </button>
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-6 gap-2">
                    <input
                      type="number"
                      min={1}
                      max={17}
                      value={currentDraftQ.law_number}
                      onChange={e => updateDraftQuestion(activeDraftQuestionIdx, { law_number: Number(e.target.value) || 11 })}
                      placeholder="Legea"
                      className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm font-bold"
                    />
                    <input
                      value={currentDraftQ.question_text}
                      onChange={e => updateDraftQuestion(activeDraftQuestionIdx, { question_text: e.target.value })}
                      placeholder={`Enunțul întrebării ${activeDraftQuestionIdx + 1}...`}
                      className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-2">
                    {[0, 1, 2, 3].map(oIdx => (
                      <input
                        key={oIdx}
                        value={currentDraftQ.options[oIdx] || ''}
                        onChange={e =>
                          updateDraftQuestion(activeDraftQuestionIdx, prevQ => {
                            const nextOpts = [...(prevQ.options || ['', '', '', ''])];
                            nextOpts[oIdx] = e.target.value;
                            return { ...prevQ, options: nextOpts };
                          })
                        }
                        placeholder={`Varianta ${oIdx + 1}`}
                        className="px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                      />
                    ))}
                  </div>

                  <div className="grid sm:grid-cols-3 gap-2">
                    <select
                      value={currentDraftQ.correct_index}
                      onChange={e => updateDraftQuestion(activeDraftQuestionIdx, { correct_index: Number(e.target.value) })}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-bold"
                    >
                      <option value={0}>Răspuns corect: Varianta 1</option>
                      <option value={1}>Răspuns corect: Varianta 2</option>
                      <option value={2}>Răspuns corect: Varianta 3</option>
                      <option value={3}>Răspuns corect: Varianta 4</option>
                    </select>
                    <input
                      value={currentDraftQ.explanation || ''}
                      onChange={e => updateDraftQuestion(activeDraftQuestionIdx, { explanation: e.target.value })}
                      placeholder="Explicația regulamentară IFAB..."
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black text-lg">Gestionare Utilizatori & Cereri Abonamente ({allUsers.length})</h3>
                <span className="text-xs font-semibold text-slate-500">
                  Afișați: {filteredAdminUsers.length} / {allUsers.length}
                </span>
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <input
                  value={adminUserSearch}
                  onChange={e => setAdminUserSearch(e.target.value)}
                  placeholder="Caută după nume, email, categorie sau plan..."
                  className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm"
                />
                <select
                  value={adminPlanFilter}
                  onChange={e => setAdminPlanFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm font-semibold"
                >
                  <option value="all">Toate planurile</option>
                  <option value="pending">Cereri în așteptare ({pendingRequests.length})</option>
                  <option value="Basic">Basic</option>
                  <option value="Standard">Standard</option>
                  <option value="Premium">Premium</option>
                </select>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left min-w-[680px]">
                  <thead className="bg-slate-50 border-b text-xs uppercase text-slate-500">
                    <tr><th className="p-3">Utilizator</th><th className="p-3">Categorie</th><th className="p-3">Plan Activ</th><th className="p-3">Cerere Nouă</th><th className="p-3">Acțiuni</th></tr>
                  </thead>
                  <tbody>
                    {filteredAdminUsers.map(u => (
                      <tr key={u.id} className="border-b border-slate-100">
                        <td className="p-3"><div className="font-bold">{u.full_name || 'Fără nume'}</div><div className="text-xs text-slate-500">{u.email}</div></td>
                        <td className="p-3 text-xs">{u.category}</td>
                        <td className="p-3"><span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100">{u.subscription_plan || 'Basic'}</span></td>
                        <td className="p-3">{u.requested_plan ? <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900">Solicită {u.requested_plan}</span> : <span className="text-xs text-slate-400">—</span>}</td>
                        <td className="p-3 flex flex-wrap gap-1.5">
                          {['Basic', 'Standard', 'Premium'].map(pl => (
                            <button key={pl} onClick={() => adminApprovePlan(u.id, pl)} className="px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-[#F5B800] hover:text-slate-900">
                              Activează {pl}
                            </button>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <h3 className="font-black text-lg">Mesaje Suport Prioritar (Membri Premium)</h3>
              {messages.filter(m => m.channel === 'support').length === 0 ? (
                <p className="text-xs text-slate-500">Nu există mesaje de suport prioritar momentan.</p>
              ) : (
                <div className="space-y-3">
                  {messages.filter(m => m.channel === 'support').map((m, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs min-w-0">
                      <div className="flex justify-between text-slate-500">
                        <span className="font-bold text-slate-900">{m.sender_name}</span>
                        <span>{new Date(m.created_at).toLocaleString('ro-RO')}</span>
                      </div>
                      <p className="text-slate-800 text-sm break-words">{m.content}</p>
                      <div className="flex gap-2 pt-1">
                        <input
                          value={replyTexts[idx] || ''}
                          onChange={e => setReplyTexts({ ...replyTexts, [idx]: e.target.value })}
                          placeholder="Scrie răspunsul privat pentru acest membru..."
                          className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-xs min-w-0"
                        />
                        <button
                          type="button"
                          onClick={() => replyPrioritySupport(m.user_id, idx)}
                          className="px-4 py-2 rounded-xl bg-slate-900 text-[#F5B800] font-bold text-xs shrink-0"
                        >
                          Răspunde Privat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <h3 className="font-black text-lg">Încarcă Document PDF Oficial (Legile Jocului)</h3>
              <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 hover:bg-[#F5B800] text-slate-900 font-bold text-xs cursor-pointer border border-amber-200">
                <FileText className="w-4 h-4" /> Alege fișier PDF
                <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="hidden" />
              </label>
              {lessons.filter(x => x.pdf_url).length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold text-slate-500 uppercase">PDF-uri încărcate:</div>
                  {lessons.filter(x => x.pdf_url).map(doc => (
                    <div key={doc.id || doc.pdf_url} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs min-w-0">
                      <a href={doc.pdf_url} target="_blank" rel="noreferrer" className="font-bold text-slate-800 hover:underline truncate">
                        {doc.title}
                      </a>
                      <button type="button" onClick={() => deletePdf(doc)} className="px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 font-bold shrink-0">
                        Șterge PDF
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <form onSubmit={addLessonAdmin} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 min-w-0">
                <h3 className="font-black">Adaugă Lecție Nouă</h3>
                <input type="number" min={1} max={17} value={newLesson.law_number} onChange={e => setNewLesson({ ...newLesson, law_number: e.target.value })} placeholder="Nr. Lege (1-17)" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required value={newLesson.title} onChange={e => setNewLesson({ ...newLesson, title: e.target.value })} placeholder="Titlu lecție" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <textarea required value={newLesson.content} onChange={e => setNewLesson({ ...newLesson, content: e.target.value })} placeholder="Conținut lecție..." rows={4} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-[#F5B800] font-bold text-sm">Salvează Lecția</button>
              </form>

              <form onSubmit={addQuestionAdmin} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 min-w-0">
                <h3 className="font-black">Adaugă Întrebare în Banca de Teste</h3>
                <input type="number" min={1} max={17} value={newQ.law_number} onChange={e => setNewQ({ ...newQ, law_number: e.target.value })} placeholder="Nr. Lege" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required value={newQ.question_text} onChange={e => setNewQ({ ...newQ, question_text: e.target.value })} placeholder="Enunțul întrebării" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <div className="grid grid-cols-2 gap-2">
                  {[0, 1, 2, 3].map(i => (
                    <input key={i} required value={newQ['o' + i]} onChange={e => setNewQ({ ...newQ, ['o' + i]: e.target.value })} placeholder={`Varianta ${i + 1}`} className="px-3 py-2 rounded-xl border border-slate-300 text-xs" />
                  ))}
                </div>
                <select value={newQ.correct_index} onChange={e => setNewQ({ ...newQ, correct_index: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm">
                  <option value={0}>Varianta 1 este corectă</option><option value={1}>Varianta 2 este corectă</option><option value={2}>Varianta 3 este corectă</option><option value={3}>Varianta 4 este corectă</option>
                </select>
                <input value={newQ.explanation} onChange={e => setNewQ({ ...newQ, explanation: e.target.value })} placeholder="Explicația regulamentară" className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-sm">Adaugă în Bancă</button>
              </form>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <h3 className="font-black text-lg">Gestionare Module de Pregătire ({modulesList.length})</h3>
              <form onSubmit={addModuleAdmin} className="grid sm:grid-cols-6 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <input
                  type="number"
                  min={1}
                  value={newModule.order_index}
                  onChange={e => setNewModule({ ...newModule, order_index: e.target.value })}
                  placeholder="Nr. modul"
                  className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  required
                  value={newModule.title}
                  onChange={e => setNewModule({ ...newModule, title: e.target.value })}
                  placeholder="Titlu modul (ex: Modulul 1 - Legea 1)"
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <input
                  required
                  value={newModule.content}
                  onChange={e => setNewModule({ ...newModule, content: e.target.value })}
                  placeholder="Conținut / descriere modul..."
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                />
                <button type="submit" className="bg-[#F5B800] text-slate-900 font-bold rounded-xl text-sm py-2">
                  + Adaugă Modul
                </button>
              </form>

              {editingModule && (
                <form onSubmit={saveEditedModule} className="bg-amber-50 p-4 rounded-xl border border-amber-300 space-y-3">
                  <div className="text-xs font-bold uppercase text-amber-900">Editează Modulul #{editingModule.order_index}</div>
                  <div className="grid sm:grid-cols-6 gap-3">
                    <input
                      type="number"
                      min={1}
                      value={editingModule.order_index}
                      onChange={e => setEditingModule({ ...editingModule, order_index: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <input
                      required
                      value={editingModule.title}
                      onChange={e => setEditingModule({ ...editingModule, title: e.target.value })}
                      className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={editingModule.content}
                    onChange={e => setEditingModule({ ...editingModule, content: e.target.value })}
                    className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">
                      Salvează modificările
                    </button>
                    <button type="button" onClick={() => setEditingModule(null)} className="px-4 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold">
                      Anulează
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {modulesList.map(m => (
                  <div key={m.id} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs min-w-0">
                    <div className="space-y-1 min-w-0">
                      <div className="font-bold text-slate-900 break-words">
                        #{m.order_index} • {m.title}
                      </div>
                      <p className="text-slate-600 line-clamp-2 break-words">{m.content}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingModule({ ...m })}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-slate-200 text-slate-800 font-bold"
                      >
                        Editează
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteModuleAdmin(m.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Șterge modul"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4 min-w-0">
              <h3 className="font-black text-lg">Gestionare Lecții ({lessons.filter(x => !x.pdf_url).length})</h3>
              {editingLesson && (
                <form onSubmit={saveEditedLesson} className="bg-amber-50 p-4 rounded-xl border border-amber-300 space-y-3">
                  <div className="text-xs font-bold uppercase text-amber-900">Editează Lecția #{editingLesson.id}</div>
                  <div className="grid sm:grid-cols-6 gap-3">
                    <input
                      type="number"
                      min={1}
                      max={17}
                      value={editingLesson.law_number}
                      onChange={e => setEditingLesson({ ...editingLesson, law_number: e.target.value })}
                      className="px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                    <input
                      required
                      value={editingLesson.title}
                      onChange={e => setEditingLesson({ ...editingLesson, title: e.target.value })}
                      className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={editingLesson.content}
                    onChange={e => setEditingLesson({ ...editingLesson, content: e.target.value })}
                    className="w-full p-3 rounded-xl border border-slate-300 bg-white text-sm"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">
                      Salvează modificările
                    </button>
                    <button type="button" onClick={() => setEditingLesson(null)} className="px-4 py-2 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold">
                      Anulează
                    </button>
                  </div>
                </form>
              )}
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {lessons.filter(x => !x.pdf_url).map(l => (
                  <div key={l.id} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs min-w-0">
                    <div className="space-y-1 min-w-0">
                      <div className="font-bold text-slate-900 break-words">
                        {l.law_number ? `Legea ${l.law_number} • ` : ''}{l.title}
                      </div>
                      <p className="text-slate-600 line-clamp-2 break-words">{l.content}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingLesson({ ...l })}
                        className="px-2.5 py-1 rounded-lg bg-white hover:bg-amber-100 border border-slate-200 text-slate-800 font-bold"
                      >
                        Editează
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteLessonAdmin(l.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                        title="Șterge lecție"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3 min-w-0">
              <h3 className="font-black text-lg">Întrebări în Banca de Teste ({questions.length})</h3>
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {questions.map((q, idx) => (
                  <div key={q.id || idx} className="flex items-start justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs min-w-0">
                    <div className="space-y-1 min-w-0">
                      <div className="font-bold text-slate-900 break-words">
                        {idx + 1}. [Legea {q.law_number}] {q.question_text}
                      </div>
                      <div className="text-emerald-700 font-semibold break-words">
                        Corect: {Array.isArray(q.options) ? q.options[q.correct_index] : ''}
                      </div>
                    </div>
                    {q.id && (
                      <button
                        type="button"
                        onClick={() => deleteQuestionAdmin(q.id)}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 shrink-0"
                        title="Șterge întrebarea"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
      <UniversalFooter />
    </div>
  );
}
