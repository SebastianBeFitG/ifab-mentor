import React, { useState, useEffect, useMemo } from 'react';
import Legea1Exercitii from './Legea1Exercitii';
import {
  Play, Pause, RotateCcw, ChevronRight, Layers, Target,
  CheckCircle, XCircle, Award, Ruler, Compass, Sparkles
} from 'lucide-react';

const TERRAIN_ZONES = [
  {
    id: 'goal-line',
    name: 'Poarta & Linia de poartă',
    badge: 'Legea 1.10',
    metricSummary: '7,32 m lățime × 2,44 m înălțime • Linii max. 12 cm',
    imperialSummary: '8 yds lățime × 8 ft înălțime • Linii max. 5 in',
    ruleText:
      'Barele și bara transversală au aceeași lățime ca liniile de demarcare (cel mult 12 cm). Distanța interioară între bare este de 7,32 m, iar de la marginea inferioară a barei transversale până la sol este de 2,44 m.',
    tip: 'Truc: 7,32 m = 8 yarzi; 2,44 m = 8 picioare (poartă „8 × 8” în sistem imperial).'
  },
  {
    id: 'goal-area',
    name: 'Suprafața de poartă',
    badge: 'Legea 1.4',
    metricSummary: '5,5 m de la fiecare bară și 5,5 m spre interior',
    imperialSummary: '6 yds de la fiecare bară și 6 yds spre interior',
    ruleText:
      'Două linii perpendiculare pe linia de poartă se trasează la 5,5 m de interiorul fiecărei bare și pătrund 5,5 m în terenul de joc, fiind unite printr-o linie paralelă cu linia de poartă.',
    tip: 'Truc: „5,5 m” = 6 yarzi; se execută aici lovitura de poartă și loviturile libere indirecte ale apărării.'
  },
  {
    id: 'penalty-area',
    name: 'Suprafața de pedeapsă & Punctul de penalty',
    badge: 'Legea 1.5',
    metricSummary: '16,5 m zonă • Punctul la 11 m • Arc cerc raza 9,15 m',
    imperialSummary: '18 yds zonă • Punctul la 12 yds • Arc cerc raza 10 yds',
    ruleText:
      'Liniile de 16,5 m pornesc de la linia de poartă (la 16,5 m de interiorul fiecărei bare), se prelungesc 16,5 m în teren și se unesc. Punctul de penalty este la 11 m de mijlocul liniei de poartă, iar arcul de cerc din afara suprafeței are raza de 9,15 m.',
    tip: 'Truc: 16,5 m = 18 yarzi (3 × 6); 11 m = 12 yarzi; raza arcului = 9,15 m (10 yarzi).'
  },
  {
    id: 'center-circle',
    name: 'Linia de centru & Cercul de centru',
    badge: 'Legea 1.3',
    metricSummary: 'Împarte terenul în două • Punct centru • Raza 9,15 m',
    imperialSummary: 'Împarte terenul în două • Punct centru • Raza 10 yds',
    ruleText:
      'Terenul este împărțit în două jumătăți printr-o linie de centru care unește mijloacele liniilor de tușă. Punctul de centru este marcat la mijlocul liniei de centru, iar în jurul său se trasează un cerc cu raza de 9,15 m.',
    tip: 'Truc: Aceeași rază de 9,15 m (10 yarzi) ca la arcul suprafeței de pedeapsă și la distanța zidului.'
  },
  {
    id: 'corner-flag',
    name: 'Arcul de colț & Steagurile de colț',
    badge: 'Legea 1.2 / 1.6',
    metricSummary: 'Cadran raza 1 m • Steag min. 1,5 m înălțime, neascuțit',
    imperialSummary: 'Cadran raza 1 yd • Steag min. 5 ft înălțime, neascuțit',
    ruleText:
      'În fiecare colț se marchează un sfert de cerc cu raza de 1 m în interiorul terenului. La fiecare colț trebuie să existe un stâlp cu steag de cel puțin 1,5 m înălțime, cu vârf neascuțit.',
    tip: 'Truc: Arcul de colț are 1 m (1 yd), iar steagul are cel puțin 1,5 m (5 ft).'
  }
];

const FLASHCARDS = [
  {
    id: 'fc-12cm',
    front: '12 cm (max.)',
    category: 'Lățimea liniilor & barelor',
    back: 'Lățimea maximă a liniilor de demarcare, a barelor porții și a barei transversale.',
    mnemonic: 'Asociație: un riglar școlar de ~12 cm — linia nu trebuie să fie groasă cât o bandă lată.'
  },
  {
    id: 'fc-55m',
    front: '5,5 m (6 yds)',
    category: 'Suprafața de poartă',
    back: 'Distanța de la interiorul fiecărei bare și adâncimea suprafeței de poartă în teren.',
    mnemonic: 'Asociație: jumătate din 11 m este 5,5 m.'
  },
  {
    id: 'fc-165m',
    front: '16,5 m (18 yds)',
    category: 'Suprafața de pedeapsă',
    back: 'Distanța de la interiorul fiecărei bare și lungimea liniilor care pătrund în teren.',
    mnemonic: 'Asociație: 3 × 5,5 m = 16,5 m (sau 18 yarzi).'
  },
  {
    id: 'fc-11m',
    front: '11 m (12 yds)',
    category: 'Punctul de penalty',
    back: 'Distanța de la centrul punctului de penalty până la marginea exterioară a liniei de poartă.',
    mnemonic: 'Asociație: „11 metri” — reperul clasic al loviturii de pedeapsă.'
  },
  {
    id: 'fc-915m',
    front: '9,15 m (10 yds)',
    category: 'Cercul de centru & Arcul de pedeapsă',
    back: 'Raza cercului de centru și a arcului din afara suprafeței de pedeapsă (și distanța minimă la faze fixe).',
    mnemonic: 'Asociație: „9,15” = 10 yarzi, distanța standard de siguranță.'
  },
  {
    id: 'fc-goal',
    front: '7,32 m × 2,44 m',
    category: 'Dimensiunile porții',
    back: '7,32 m distanța între bare (interior) și 2,44 m înălțimea de la sol la marginea inferioară a barei transversale.',
    mnemonic: 'Asociație: 7,32 m = 8 yarzi lățime; 2,44 m = 8 picioare înălțime.'
  },
  {
    id: 'fc-corner',
    front: '1 m (1 yd)',
    category: 'Arcul de colț',
    back: 'Raza fiecărui sfert de cerc trasat în interiorul terenului la cele patru colțuri.',
    mnemonic: 'Asociație: „1 pas mare / 1 metru” în colțul terenului.'
  },
  {
    id: 'fc-flag',
    front: 'Min. 1,5 m (5 ft)',
    category: 'Steagurile de colț',
    back: 'Înălțimea minimă a stâlpului cu steag de la fiecare colț (vârf neascuțit).',
    mnemonic: 'Asociație: steagul este mai înalt decât un copil mic (~1,5 m / 5 ft).'
  }
];

const MINI_QUIZ = [
  {
    q: 'Care este lățimea maximă admisă pentru liniile de demarcare și pentru barele porții conform Legii 1?',
    options: ['8 cm', '12 cm', '15 cm', '20 cm'],
    correct: 1,
    explanation: 'Conform Legii 1, liniile de demarcare, barele porții și bara transversală au o lățime de cel mult 12 cm (5 in).'
  },
  {
    q: 'La ce distanță de linia de poartă este amplasat punctul de penalty?',
    options: ['9,15 m', '10 m', '11 m', '16,5 m'],
    correct: 2,
    explanation: 'Punctul de penalty este situat la 11 m (12 yarzi) de linia de poartă, la egală distanță de cele două bare.'
  },
  {
    q: 'Care sunt dimensiunile interioare standard ale porții (lățime × înălțime)?',
    options: ['7,32 m × 2,44 m', '8,00 m × 2,40 m', '7,00 m × 2,50 m', '7,32 m × 2,20 m'],
    correct: 0,
    explanation: 'Distanța dintre barele porții este de 7,32 m (8 yarzi), iar înălțimea de la sol la marginea inferioară a barei transversale este de 2,44 m (8 picioare).'
  },
  {
    q: 'Care este raza cercului de centru și a arcului din afara suprafeței de pedeapsă?',
    options: ['5,5 m', '7,32 m', '9,15 m', '11 m'],
    correct: 2,
    explanation: 'Atât cercul de centru, cât și arcul din afara suprafeței de pedeapsă au raza de 9,15 m (10 yarzi).'
  },
  {
    q: 'Ce dimensiuni are suprafața de poartă măsurată de la interiorul fiecărei bare și spre interiorul terenului?',
    options: ['3,5 m', '5,5 m', '9,15 m', '16,5 m'],
    correct: 1,
    explanation: 'Suprafața de poartă se trasează la 5,5 m (6 yarzi) de interiorul fiecărei bare și pătrunde 5,5 m în terenul de joc.'
  },
  {
    q: 'Care este raza fiecărui arc de colț trasat în interiorul terenului?',
    options: ['0,5 m', '1 m', '2 m', '5,5 m'],
    correct: 1,
    explanation: 'Arcul de colț este un sfert de cerc cu raza de 1 m (1 yd) în interiorul terenului.'
  },
  {
    q: 'Care este înălțimea minimă a stâlpului cu steag de la colțul terenului?',
    options: ['1 m', '1,2 m', '1,5 m', '2,44 m'],
    correct: 2,
    explanation: 'Steagurile de colț trebuie să aibă o înălțime de cel puțin 1,5 m (5 ft) și vârf neascuțit.'
  },
  {
    q: 'Când este GOL conform Legii 1 și Legii 10?',
    options: [
      'Când mingea atinge plasa din spate fără a depăși linia de poartă',
      'Când întreaga minge trece complet peste linia de poartă, între bare și pe sub bara transversală',
      'Când orice parte a mingii atinge linia de poartă',
      'Când portarul scapă mingea în spatele barei transversale'
    ],
    correct: 1,
    explanation: 'Golul este valabil doar când întreaga minge a trecut complet peste linia de poartă, între barele porții și pe sub bara transversală.'
  },
  {
    q: 'Ce dimensiune are suprafața de pedeapsă măsurată de la interiorul fiecărei bare și în adâncime în teren?',
    options: ['11 m', '14 m', '16,5 m', '18,5 m'],
    correct: 2,
    explanation: 'Liniile suprafeței de pedeapsă se trasează la 16,5 m (18 yarzi) de interiorul fiecărei bare și pătrund 16,5 m în teren.'
  },
  {
    q: 'Sunt obligatorii steagurile la cele două capete ale liniei de centru?',
    options: [
      'Da, sunt obligatorii la fiecare meci oficial',
      'Nu, sunt opționale (la cel puțin 1 m în afara liniei de tușă)',
      'Da, dar doar la competițiile de tineret',
      'Nu, sunt interzise de IFAB'
    ],
    correct: 1,
    explanation: 'Steagurile de la linia de centru sunt opționale; dacă se folosesc, se plasează la cel puțin 1 m în afara liniei de tușă.'
  }
];

export default function Legea1Module({
  onBack,
  onGoToSubscriptions,
  onCompleteLesson,
  completedLessons = [],
  lessonId = 'legea-1-terenul-de-joc'
}) {
  const [selectedZoneId, setSelectedZoneId] = useState(TERRAIN_ZONES[0].id);
  const [autoPlay, setAutoPlay] = useState(false);
  const [unitMode, setUnitMode] = useState('metric');

  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [viewedCards, setViewedCards] = useState(() => [FLASHCARDS[0].id]);

  const [ballPos, setBallPos] = useState(25);

  const [qIndex, setQIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizFinished, setQuizFinished] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(false);

  const currentZone = useMemo(
    () => TERRAIN_ZONES.find(z => z.id === selectedZoneId) || TERRAIN_ZONES[0],
    [selectedZoneId]
  );

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setSelectedZoneId(prev => {
        const idx = TERRAIN_ZONES.findIndex(z => z.id === prev);
        const nextIdx = (idx + 1) % TERRAIN_ZONES.length;
        return TERRAIN_ZONES[nextIdx].id;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [autoPlay]);

  const handleNextZone = () => {
    setAutoPlay(false);
    const idx = TERRAIN_ZONES.findIndex(z => z.id === selectedZoneId);
    const nextIdx = (idx + 1) % TERRAIN_ZONES.length;
    setSelectedZoneId(TERRAIN_ZONES[nextIdx].id);
  };

  const handleResetTerrain = () => {
    setAutoPlay(false);
    setSelectedZoneId(TERRAIN_ZONES[0].id);
    setUnitMode('metric');
  };

  const currentCard = FLASHCARDS[cardIndex];
  const handleFlipCard = () => {
    setFlipped(prev => !prev);
    setViewedCards(prev => (prev.includes(currentCard.id) ? prev : [...prev, currentCard.id]));
  };

  const handleNextCard = () => {
    const nextIdx = (cardIndex + 1) % FLASHCARDS.length;
    setCardIndex(nextIdx);
    setFlipped(false);
    setViewedCards(prev => (prev.includes(FLASHCARDS[nextIdx].id) ? prev : [...prev, FLASHCARDS[nextIdx].id]));
  };

  const isGoal = ballPos >= 56;

  const currentQuestion = MINI_QUIZ[qIndex];
  const chosenOption = selectedAnswers[qIndex];
  const hasAnsweredCurrent = chosenOption !== undefined;

  const correctCount = useMemo(() => {
    return MINI_QUIZ.reduce((acc, item, idx) => (selectedAnswers[idx] === item.correct ? acc + 1 : acc), 0);
  }, [selectedAnswers]);

  const earnedQuizXp = useMemo(() => {
    if (!quizFinished) return 0;
    return correctCount * 10 + (correctCount >= 7 ? 30 : 0);
  }, [quizFinished, correctCount]);

  const handleSelectQuizOption = (optIdx) => {
    if (quizFinished || hasAnsweredCurrent) return;
    setSelectedAnswers(prev => ({ ...prev, [qIndex]: optIdx }));
  };

  const handleAdvanceQuiz = () => {
    if (qIndex < MINI_QUIZ.length - 1) {
      setQIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
      const finalCorrect = MINI_QUIZ.reduce(
        (acc, item, idx) => (selectedAnswers[idx] === item.correct ? acc + 1 : acc),
        0
      );
      const xp = finalCorrect * 10 + (finalCorrect >= 7 ? 30 : 0);
      if (!xpAwarded && typeof onCompleteLesson === 'function') {
        setXpAwarded(true);
        onCompleteLesson(lessonId, xp, { score: finalCorrect, total: MINI_QUIZ.length });
      }
    }
  };

  const handleRestartMiniQuiz = () => {
    setSelectedAnswers({});
    setQIndex(0);
    setQuizFinished(false);
    setXpAwarded(false);
  };

  const isAlreadyCompleted = completedLessons.includes(lessonId);

  return (
    <div className="l1-root space-y-6 text-slate-900">
      <style>{`
        .l1-root {
          --l1-bg: #F8F9FA;
          --l1-card: #FFFFFF;
          --l1-border: #E5E7EB;
          --l1-navy: #0F172A;
          --l1-gold: #FBBF24;
          --l1-gold-deep: #F59E0B;
          --l1-gold-soft: #FEF3C7;
          --l1-green: #16A34A;
          --l1-green-deep: #15803D;
        }
        @keyframes l1PulseGlow {
          0%, 100% { filter: drop-shadow(0 0 0px rgba(251, 191, 36, 0.0)); }
          50% { filter: drop-shadow(0 0 8px rgba(251, 191, 36, 0.85)); }
        }
        .l1-zone-active {
          animation: l1PulseGlow 1.8s ease-in-out infinite;
        }
        .l1-card-surface {
          transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .l1-card-surface:hover {
          transform: translateY(-1px);
          box-shadow: 0 8px 20px -12px rgba(15, 23, 42, 0.22);
        }
      `}</style>

      <div className="bg-[#0F172A] text-white rounded-2xl p-5 sm:p-6 border border-slate-800 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FEF3C7] text-[#0F172A] text-xs font-black">
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              Legea 1 • Regulile Jocului IFAB
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">
              Legea 1 – Terenul de joc (Modul Interactiv)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
              Explorează zonele terenului pe harta SVG, memorează cifrele cheie, testează regula liniei de poartă și rezolvă mini-testul de 10 întrebări.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {isAlreadyCompleted && (
              <span className="px-3 py-1.5 rounded-xl bg-[#16A34A]/20 border border-[#16A34A] text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-[#16A34A]" /> Lecție parcursă
              </span>
            )}
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition"
            >
              ← Înapoi la Module
            </button>
          </div>
        </div>
      </div>

      <section className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-4">
          <div>
            <span className="text-[11px] font-black uppercase tracking-wider text-[#F59E0B]">
              Simulare Vizuală
            </span>
            <h3 className="text-lg font-black text-[#0F172A]">
              Teren SVG Interactiv — Zone & Dimensiuni IFAB
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-[#F8F9FA] p-1 border border-[#E5E7EB] text-xs font-bold">
              <button
                type="button"
                onClick={() => setUnitMode('metric')}
                className={`px-3 py-1 rounded-lg flex items-center gap-1 transition ${
                  unitMode === 'metric'
                    ? 'bg-[#FBBF24] text-[#0F172A] font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Ruler className="w-3.5 h-3.5" /> Metri (m)
              </button>
              <button
                type="button"
                onClick={() => setUnitMode('imperial')}
                className={`px-3 py-1 rounded-lg flex items-center gap-1 transition ${
                  unitMode === 'imperial'
                    ? 'bg-[#FBBF24] text-[#0F172A] font-black'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Compass className="w-3.5 h-3.5" /> Yarzi & ft
              </button>
            </div>

            <button
              type="button"
              onClick={handleNextZone}
              className="px-3.5 py-2 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] text-xs font-black flex items-center gap-1.5 transition"
            >
              Pas următor <ChevronRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => setAutoPlay(prev => !prev)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition ${
                autoPlay
                  ? 'bg-[#16A34A] border-[#15803D] text-white'
                  : 'bg-[#F8F9FA] border-[#E5E7EB] text-[#0F172A] hover:bg-slate-100'
              }`}
            >
              {autoPlay ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {autoPlay ? 'Pauză' : 'Redare automată'}
            </button>

            <button
              type="button"
              onClick={handleResetTerrain}
              className="px-3 py-2 rounded-xl bg-[#F8F9FA] hover:bg-slate-100 border border-[#E5E7EB] text-slate-700 text-xs font-bold flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {TERRAIN_ZONES.map(zone => {
            const active = zone.id === selectedZoneId;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setSelectedZoneId(zone.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  active
                    ? 'bg-[#0F172A] text-[#FBBF24] border-[#0F172A]'
                    : 'bg-[#F8F9FA] text-slate-700 border-[#E5E7EB] hover:bg-slate-100'
                }`}
              >
                {zone.name}
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-7 bg-[#F8F9FA] p-3 sm:p-4 rounded-2xl border border-[#E5E7EB]">
            <svg
              viewBox="0 0 680 420"
              className="w-full h-auto rounded-xl overflow-hidden shadow-xs select-none"
              role="img"
              aria-label="Diagramă interactivă teren de fotbal Legea 1 IFAB"
            >
              <rect x="0" y="0" width="680" height="420" fill="#16A34A" />
              <rect x="50" y="25" width="96" height="370" fill="#15803D" opacity="0.45" />
              <rect x="242" y="25" width="96" height="370" fill="#15803D" opacity="0.45" />
              <rect x="434" y="25" width="96" height="370" fill="#15803D" opacity="0.45" />

              <rect
                x="50"
                y="25"
                width="580"
                height="370"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.5"
              />

              <g
                onClick={() => {
                  setAutoPlay(false);
                  setSelectedZoneId('center-circle');
                }}
                className={`cursor-pointer ${selectedZoneId === 'center-circle' ? 'l1-zone-active' : ''}`}
              >
                <line x1="340" y1="25" x2="340" y2="395" stroke="#FFFFFF" strokeWidth="3" />
                <circle
                  cx="340"
                  cy="210"
                  r="64"
                  fill={selectedZoneId === 'center-circle' ? 'rgba(251, 191, 36, 0.28)' : 'rgba(255,255,255,0.04)'}
                  stroke={selectedZoneId === 'center-circle' ? '#FBBF24' : '#FFFFFF'}
                  strokeWidth={selectedZoneId === 'center-circle' ? '4.5' : '3'}
                />
                <circle cx="340" cy="210" r="4.5" fill="#FFFFFF" />
              </g>

              <g
                onClick={() => {
                  setAutoPlay(false);
                  setSelectedZoneId('penalty-area');
                }}
                className={`cursor-pointer ${selectedZoneId === 'penalty-area' ? 'l1-zone-active' : ''}`}
              >
                <rect
                  x="50"
                  y="98"
                  width="105"
                  height="224"
                  fill={selectedZoneId === 'penalty-area' ? 'rgba(251, 191, 36, 0.30)' : 'rgba(255,255,255,0.03)'}
                  stroke={selectedZoneId === 'penalty-area' ? '#FBBF24' : '#FFFFFF'}
                  strokeWidth={selectedZoneId === 'penalty-area' ? '4.5' : '3'}
                />
                <path
                  d="M 155 156 A 64 64 0 0 1 155 264"
                  fill="none"
                  stroke={selectedZoneId === 'penalty-area' ? '#FBBF24' : '#FFFFFF'}
                  strokeWidth={selectedZoneId === 'penalty-area' ? '4' : '3'}
                />
                <circle
                  cx="118"
                  cy="210"
                  r={selectedZoneId === 'penalty-area' ? '6.5' : '4.5'}
                  fill={selectedZoneId === 'penalty-area' ? '#FBBF24' : '#FFFFFF'}
                />
              </g>

              <g
                onClick={() => {
                  setAutoPlay(false);
                  setSelectedZoneId('goal-area');
                }}
                className={`cursor-pointer ${selectedZoneId === 'goal-area' ? 'l1-zone-active' : ''}`}
              >
                <rect
                  x="50"
                  y="156"
                  width="36"
                  height="108"
                  fill={selectedZoneId === 'goal-area' ? 'rgba(251, 191, 36, 0.36)' : 'rgba(255,255,255,0.04)'}
                  stroke={selectedZoneId === 'goal-area' ? '#FBBF24' : '#FFFFFF'}
                  strokeWidth={selectedZoneId === 'goal-area' ? '4.5' : '3'}
                />
              </g>

              <rect x="525" y="98" width="105" height="224" fill="none" stroke="#FFFFFF" strokeWidth="3" />
              <path d="M 525 156 A 64 64 0 0 0 525 264" fill="none" stroke="#FFFFFF" strokeWidth="3" />
              <circle cx="562" cy="210" r="4.5" fill="#FFFFFF" />
              <rect x="594" y="156" width="36" height="108" fill="none" stroke="#FFFFFF" strokeWidth="3" />

              <g
                onClick={() => {
                  setAutoPlay(false);
                  setSelectedZoneId('goal-line');
                }}
                className={`cursor-pointer ${selectedZoneId === 'goal-line' ? 'l1-zone-active' : ''}`}
              >
                <line
                  x1="50"
                  y1="178"
                  x2="50"
                  y2="242"
                  stroke={selectedZoneId === 'goal-line' ? '#FBBF24' : '#FFFFFF'}
                  strokeWidth="5"
                />
                <rect
                  x="22"
                  y="178"
                  width="28"
                  height="64"
                  fill={selectedZoneId === 'goal-line' ? 'rgba(251, 191, 36, 0.35)' : 'rgba(15, 23, 42, 0.25)'}
                  stroke={selectedZoneId === 'goal-line' ? '#FBBF24' : '#FFFFFF'}
                  strokeWidth="3"
                />
                <rect x="630" y="178" width="28" height="64" fill="rgba(15, 23, 42, 0.25)" stroke="#FFFFFF" strokeWidth="3" />
              </g>

              <g
                onClick={() => {
                  setAutoPlay(false);
                  setSelectedZoneId('corner-flag');
                }}
                className={`cursor-pointer ${selectedZoneId === 'corner-flag' ? 'l1-zone-active' : ''}`}
              >
                <path d="M 50 37 A 12 12 0 0 1 62 25" fill="none" stroke="#FBBF24" strokeWidth="3" />
                <path d="M 50 383 A 12 12 0 0 0 62 395" fill="none" stroke="#FBBF24" strokeWidth="3" />
                <path d="M 630 37 A 12 12 0 0 0 618 25" fill="none" stroke="#FBBF24" strokeWidth="3" />
                <path d="M 630 383 A 12 12 0 0 1 618 395" fill="none" stroke="#FBBF24" strokeWidth="3" />

                {[
                  { x: 50, y: 25 },
                  { x: 50, y: 395 },
                  { x: 630, y: 25 },
                  { x: 630, y: 395 }
                ].map((pt, idx) => (
                  <g key={idx}>
                    <line
                      x1={pt.x}
                      y1={pt.y}
                      x2={pt.x}
                      y2={pt.y - 16}
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                    <polygon
                      points={`${pt.x},${pt.y - 16} ${pt.x + 12},${pt.y - 12} ${pt.x},${pt.y - 8}`}
                      fill={selectedZoneId === 'corner-flag' ? '#FBBF24' : '#F59E0B'}
                    />
                  </g>
                ))}
              </g>
            </svg>
          </div>

          <div className="lg:col-span-5 bg-[#F8F9FA] rounded-2xl border border-[#E5E7EB] p-5 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-[#FEF3C7] text-[#0F172A] text-xs font-black">
                {currentZone.badge}
              </span>
              <span className="text-[11px] font-bold text-slate-500">
                {unitMode === 'metric' ? 'Sistem Metric' : 'Sistem Imperial'}
              </span>
            </div>

            <h4 className="text-lg font-black text-[#0F172A]">{currentZone.name}</h4>

            <div className="p-3 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] text-xs font-bold text-[#0F172A]">
              {unitMode === 'metric' ? currentZone.metricSummary : currentZone.imperialSummary}
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{currentZone.ruleText}</p>

            <div className="p-3 rounded-xl bg-[#FEF3C7]/70 border border-[#FBBF24]/60 text-xs text-[#0F172A] font-semibold">
              {currentZone.tip}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2.5">
            <Layers className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <h3 className="text-lg font-black text-[#0F172A]">Flashcards & Trucuri de Memorare</h3>
              <p className="text-xs text-slate-500">
                Apasă pe card pentru a vedea regula exactă și trucul de memorare.
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#FEF3C7] text-[#0F172A] text-xs font-black">
            Progres carduri: {viewedCards.length} / {FLASHCARDS.length}
          </span>
        </div>

        <div className="max-w-2xl mx-auto space-y-4">
          <div
            onClick={handleFlipCard}
            role="button"
            tabIndex={0}
            onKeyDown={e => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleFlipCard();
              }
            }}
            className={`l1-card-surface cursor-pointer rounded-2xl border-2 p-6 min-h-[190px] flex flex-col justify-between ${
              flipped
                ? 'bg-[#FEF3C7]/45 border-[#FBBF24]'
                : 'bg-[#F8F9FA] border-[#E5E7EB]'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-xs font-bold">
              <span className="text-slate-500">{currentCard.category}</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#FFFFFF] border border-[#E5E7EB] text-[#0F172A]">
                {flipped ? 'Verso • Explicație' : 'Față • Cifra cheie'}
              </span>
            </div>

            {!flipped ? (
              <div className="py-4 text-center space-y-1">
                <div className="text-2xl sm:text-3xl font-black text-[#0F172A]">{currentCard.front}</div>
                <div className="text-xs text-slate-500">Click pentru definiție și truc de memorare</div>
              </div>
            ) : (
              <div className="py-2 space-y-2.5">
                <div className="text-base font-black text-[#0F172A]">{currentCard.front}</div>
                <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">{currentCard.back}</p>
                <p className="text-xs font-semibold text-amber-900 bg-[#FEF3C7] p-2.5 rounded-xl border border-[#FBBF24]/50">
                  {currentCard.mnemonic}
                </p>
              </div>
            )}

            <div className="text-[11px] font-bold text-slate-500 flex justify-between">
              <span>Card {cardIndex + 1} din {FLASHCARDS.length}</span>
              <span>Întoarce cardul</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleFlipCard}
              className="px-4 py-2 rounded-xl bg-[#F8F9FA] hover:bg-slate-100 border border-[#E5E7EB] text-xs font-bold text-[#0F172A]"
            >
              {flipped ? 'Arată cifra' : 'Arată răspunsul'}
            </button>
            <button
              type="button"
              onClick={handleNextCard}
              className="px-4 py-2 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-xs font-black text-[#0F172A]"
            >
              Următorul card →
            </button>
          </div>
        </div>
      </section>

      <section className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Target className="w-5 h-5 text-[#16A34A]" />
            <div>
              <h3 className="text-lg font-black text-[#0F172A]">Simulator Linia de Poartă</h3>
              <p className="text-xs text-slate-500">
                Deplasează mingea: este GOL doar când întreaga minge a trecut complet peste linia de poartă.
              </p>
            </div>
          </div>

          <span
            className={`px-4 py-1.5 rounded-xl text-xs font-black tracking-wide ${
              isGoal
                ? 'bg-[#16A34A] text-white'
                : 'bg-[#FEF3C7] text-[#0F172A] border border-[#FBBF24]'
            }`}
          >
            {isGoal ? 'GOL' : 'NU E GOL'}
          </span>
        </div>

        <div className="bg-[#F8F9FA] rounded-2xl border border-[#E5E7EB] p-4 space-y-4">
          <svg viewBox="0 0 560 150" className="w-full h-auto rounded-xl bg-[#16A34A] select-none">
            <rect x="0" y="0" width="280" height="150" fill="#15803D" opacity="0.35" />
            <rect x="280" y="0" width="280" height="150" fill="#0F172A" opacity="0.22" />

            <line x1="280" y1="12" x2="280" y2="138" stroke="#FFFFFF" strokeWidth="6" />
            <text x="286" y="24" fill="#FFFFFF" fontSize="11" fontWeight="bold">
              LINIA DE POARTĂ
            </text>

            {(() => {
              const cx = 72 + (ballPos / 100) * 420;
              const r = 22;
              return (
                <g>
                  <circle
                    cx={cx}
                    cy="82"
                    r={r}
                    fill={isGoal ? '#FBBF24' : '#FFFFFF'}
                    stroke="#0F172A"
                    strokeWidth="3"
                  />
                  <circle cx={cx} cy="82" r="6" fill="#0F172A" />
                </g>
              );
            })()}
          </svg>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span>Înainte de linia de poartă</span>
              <span>Poziție minge: {ballPos}%</span>
              <span>Complet peste linie (în poartă)</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={ballPos}
              onChange={e => setBallPos(Number(e.target.value))}
              className="w-full accent-[#16A34A] cursor-pointer"
              aria-label="Poziția mingii față de linia de poartă"
            />
          </div>

          <div className="text-xs text-slate-700 bg-[#FFFFFF] p-3 rounded-xl border border-[#E5E7EB]">
            {isGoal ? (
              <span className="font-bold text-[#15803D]">
                ✓ GOL validat: întreaga circumferință a mingii a depășit complet linia de poartă.
              </span>
            ) : (
              <span className="font-semibold text-slate-700">
                • NU E GOL: o porțiune a mingii se află încă pe linia de poartă sau în fața acesteia.
              </span>
            )}
          </div>
        </div>
      </section>
<Legea1Exercitii />
      <section className="bg-[#FFFFFF] rounded-2xl border border-[#E5E7EB] p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] pb-3.5">
          <div className="flex items-center gap-2.5">
            <Award className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <h3 className="text-lg font-black text-[#0F172A]">Mini-test Legea 1 (10 Întrebări)</h3>
              <p className="text-xs text-slate-500">
                Feedback imediat și explicație la fiecare întrebare • +10 XP / răspuns corect (+30 XP bonus la min. 7/10).
              </p>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#F8F9FA] border border-[#E5E7EB] text-xs font-black text-[#0F172A]">
            Scor curent: {correctCount} / {MINI_QUIZ.length}
          </span>
        </div>

        {!quizFinished ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span>Întrebarea {qIndex + 1} din {MINI_QUIZ.length}</span>
              <span>{Math.round(((qIndex + (hasAnsweredCurrent ? 1 : 0)) / MINI_QUIZ.length) * 100)}% parcurs</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] font-bold text-sm text-[#0F172A]">
              {qIndex + 1}. {currentQuestion.q}
            </div>

            <div className="grid sm:grid-cols-2 gap-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isChosen = chosenOption === idx;
                const isRightOption = idx === currentQuestion.correct;
                let btnClass = 'bg-[#FFFFFF] border-[#E5E7EB] text-slate-800 hover:bg-slate-50';

                if (hasAnsweredCurrent) {
                  if (isRightOption) {
                    btnClass = 'bg-emerald-50 border-[#16A34A] text-[#15803D] font-black';
                  } else if (isChosen) {
                    btnClass = 'bg-red-50 border-red-400 text-red-700 font-bold';
                  } else {
                    btnClass = 'bg-[#F8F9FA] border-[#E5E7EB] text-slate-400';
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={hasAnsweredCurrent}
                    onClick={() => handleSelectQuizOption(idx)}
                    className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm transition flex items-center justify-between gap-2 ${btnClass}`}
                  >
                    <span>{opt}</span>
                    {hasAnsweredCurrent && isRightOption && (
                      <CheckCircle className="w-4 h-4 text-[#16A34A] shrink-0" />
                    )}
                    {hasAnsweredCurrent && isChosen && !isRightOption && (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {hasAnsweredCurrent && (
              <div
                className={`p-4 rounded-2xl border text-xs sm:text-sm space-y-1 ${
                  chosenOption === currentQuestion.correct
                    ? 'bg-emerald-50/80 border-[#16A34A]/40 text-emerald-950'
                    : 'bg-[#FEF3C7] border-[#FBBF24] text-[#0F172A]'
                }`}
              >
                <div className="font-black">
                  {chosenOption === currentQuestion.correct ? '✓ Răspuns corect!' : '✕ Răspuns incorect'}
                </div>
                <p className="leading-relaxed">{currentQuestion.explanation}</p>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <button
                type="button"
                disabled={!hasAnsweredCurrent}
                onClick={handleAdvanceQuiz}
                className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black transition ${
                  hasAnsweredCurrent
                    ? 'bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] cursor-pointer'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {qIndex < MINI_QUIZ.length - 1 ? 'Întrebarea următoare →' : 'Finalizează mini-testul'}
              </button>
            </div>
          </div>
        ) : (
          <div className="p-5 sm:p-6 rounded-2xl bg-[#F8F9FA] border border-[#E5E7EB] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-xl font-black text-[#0F172A]">
                  Rezultat Mini-test Legea 1: {correctCount} / {MINI_QUIZ.length}
                </h4>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  {correctCount >= 7
                    ? 'Felicitări! Ai stăpânit foarte bine regulile terenului de joc.'
                    : 'Mai exersează cifrele și zonele terenului pentru a trece de pragul de 7/10.'}
                </p>
              </div>
              <span className="px-4 py-2 rounded-xl bg-[#16A34A] text-white font-black text-sm">
                +{earnedQuizXp} XP câștigate
              </span>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleRestartMiniQuiz}
                className="px-4 py-2.5 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] font-black text-xs"
              >
                Reia mini-testul
              </button>
              <button
                type="button"
                onClick={onGoToSubscriptions}
                className="px-4 py-2.5 rounded-xl bg-[#0F172A] text-white font-bold text-xs"
              >
                Vezi Abonamentele
              </button>
              <button
                type="button"
                onClick={onBack}
                className="px-4 py-2.5 rounded-xl bg-[#FFFFFF] border border-[#E5E7EB] text-slate-800 font-bold text-xs"
              >
                Înapoi la Module
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
