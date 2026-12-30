import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  BookOpen, CheckCircle, Clock, Award, CreditCard, Shield, Users,
  MessageSquare, Calendar, LogOut, FileText, Send, RefreshCw, Trophy, Lock
} from 'lucide-react';
import { supabase, PDF_BUCKET } from './supabase';
import { COUNTIES, COMPETITIONS, PLANS, SEED_LESSONS, SEED_QUESTIONS } from './data';
import Legea1Module from './components/Legea1Module';

function Logo() {
  return (
    <div className="flex items-center select-none">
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

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [authMode, setAuthMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [fullName, setFullName] = useState('');
  const [category, setCategory] = useState('Liga 4 / AJF');
  const [authMsg, setAuthMsg] = useState('');

  const [tab, setTab] = useState('dashboard');
  const [lessons, setLessons] = useState(SEED_LESSONS);
  const [completedIds, setCompletedIds] = useState([]);
  const [notes, setNotes] = useState({});
  const [pdfUrl, setPdfUrl] = useState('');
  const [selectedModule, setSelectedModule] = useState(null);
  const [questions, setQuestions] = useState(SEED_QUESTIONS);

  // Selectare test ("Test 1", "Test 2", etc.)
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
  const [restrictedLaw1Notice, setRestrictedLaw1Notice] = useState(false);
  const [moduleBonusXp, setModuleBonusXp] = useState(0);
  const [newModule, setNewModule] = useState({ order_index: 1, title: '', content: '' });
  const [editingModule, setEditingModule] = useState(null);

  const messagesEndRef = useRef(null);
  const tabRef = useRef(tab);
  const userIdRef = useRef(null);

  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);

  useEffect(() => {
    userIdRef.current = user?.id || null;
  }, [user]);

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

  const [messages, setMessages] = useState([]);
  const [chatChannel, setChatChannel] = useState('general');
  const [chatText, setChatText] = useState('');
  const [supportMsg, setSupportMsg] = useState('');
  const [chatPopup, setChatPopup] = useState(null);

  const [allUsers, setAllUsers] = useState([]);
  const [newLesson, setNewLesson] = useState({ law_number: 11, title: '', content: '' });
  const [newQ, setNewQ] = useState({ law_number: 11, question_text: '', o0: '', o1: '', o2: '', o3: '', correct_index: 0, explanation: '' });

  const isAdmin = profile?.role === 'admin' || user?.email === 'gsebastianbefit@gmail.com';
  const pendingRequests = allUsers.filter(u => u.requested_plan);
  const daysLeft = profile?.plan_expires_at ? Math.max(0, Math.ceil((new Date(profile.plan_expires_at) - new Date()) / (1000 * 60 * 60 * 24))) : null;
  const isPaid = isAdmin || profile?.subscription_plan === 'Standard' || profile?.subscription_plan === 'Premium';

  const normalizedPlan = String(profile?.subscription_plan || profile?.plan || 'basic').toLowerCase();
  const maxAllowedModules = isAdmin || normalizedPlan === 'premium'
    ? 18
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
      'Protocolul VAR & Analiza fazelor cheie'
    ];

    return Array.from({ length: 18 }, (_, idx) => {
      const moduleNumber = idx + 1;
      const fromDb = modulesList.find(m => Number(m.order_index) === moduleNumber);
      return {
        id: fromDb?.id || `mod-${moduleNumber}`,
        order_index: moduleNumber,
        title: fromDb?.title || baseTitles[idx],
        content:
          fromDb?.content ||
          `Modulul ${moduleNumber} din programa IFAB Mentor. Parcurge principiile cheie, situațiile practice de arbitraj și pregătește-te pentru evaluările teoretice.`,
        isLaw1: moduleNumber === 1
      };
    });
  }, [modulesList]);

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
    setSelectedModuleNumber(mod.order_index);
    const allowedByPlan = mod.order_index <= maxAllowedModules;

    if (!allowedByPlan) {
      if (mod.isLaw1) {
        setShowLegea1Interactive(false);
        setRestrictedLaw1Notice(true);
        setActiveModule(null);
        return;
      }
      setRestrictedLaw1Notice(false);
      navigateTo('subs');
      return;
    }

    setRestrictedLaw1Notice(false);
    if (mod.isLaw1) {
      setActiveModule(null);
      setShowLegea1Interactive(true);
    } else {
      setShowLegea1Interactive(false);
      setActiveModule(mod);
    }
  }

  const progressPct = Math.round((completedIds.length / Math.max(lessons.length, 1)) * 100);
  const avgScore = history.length ? (history.reduce((a, b) => a + b.score, 0) / history.length).toFixed(1) : '0.0';

  // Calcul echilibrat al experienței (XP) din teste + activitate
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
    m => m.user_id === user?.id && !m.channel?.startsWith('support')
  ).length;
  const chatXp = Math.min(ownChatMessagesCount * 8, 120);

  const totalXp = testXp + lessonsXp + modulesXp + matchesXp + chatXp + moduleBonusXp;
  const unlockedAwards = VIRTUAL_AWARDS.filter(a => totalXp >= a.xpRequired);
  const nextAward = VIRTUAL_AWARDS.find(a => totalXp < a.xpRequired) || null;
  const prevThreshold = nextAward
    ? (unlockedAwards.length > 0 ? unlockedAwards[unlockedAwards.length - 1].xpRequired : 0)
    : VIRTUAL_AWARDS[VIRTUAL_AWARDS.length - 1].xpRequired;
  const nextAwardProgressPct = nextAward
    ? Math.max(0, Math.min(100, Math.round(((totalXp - prevThreshold) / Math.max(nextAward.xpRequired - prevThreshold, 1)) * 100)))
    : 100;

  const testPresets = [
    { id: 1, label: 'Test 1', subtitle: 'Simulare completă 20 întrebări IFAB', requiresPaid: false },
    { id: 2, label: 'Test 2', subtitle: 'Faze de joc & aplicare regulamentară', requiresPaid: true },
    { id: 3, label: 'Test 3', subtitle: 'Evaluare avansată promovare lot', requiresPaid: true }
  ];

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

  // Abonament Realtime pentru mesaje fără dubluri + pop-up când nu ești pe tab-ul chat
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

          const isPrivateSupport = incoming.channel?.startsWith('support-reply-') || incoming.channel === 'support';
          const isFromOtherUser = incoming.user_id && incoming.user_id !== userIdRef.current;

          if (!isPrivateSupport && isFromOtherUser && tabRef.current !== 'chat') {
            setChatPopup({
              id: incoming.id || Date.now(),
              sender: incoming.sender_name || 'Arbitru',
              channel: incoming.channel || 'general',
              content: incoming.content || ''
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
    const timer = setTimeout(() => setChatPopup(null), 6000);
    return () => clearTimeout(timer);
  }, [chatPopup]);

  // Derulare automată la finalul listei de mesaje
  useEffect(() => {
    if (tab !== 'chat') return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatChannel, tab]);

  async function handleUpdatePassword(e) {
    e.preventDefault();
    if (newPassword.length < 6) return alert('Parola trebuie să aibă minim 6 caractere.');
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) return alert(error.message);
    alert('Parola a fost actualizată cu succes!');
    setResettingPassword(false);
    setNewPassword('');
  }

  useEffect(() => {
    if (!quizActive) return;
    if (timeLeft <= 0) {
      finishQuiz();
      return;
    }
    const t = setInterval(() => setTimeLeft(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [quizActive, timeLeft]);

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
      if (prof.role === 'admin') {
        const { data: usersList } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
        if (usersList) setAllUsers(usersList);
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
    if (dbQ?.length) setQuestions(dbQ);

    const tenDaysAgo = new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString();
    await supabase.from('test_results').delete().eq('user_id', u.id).lt('completed_at', tenDaysAgo);

    const { data: dbRes } = await supabase.from('test_results').select('*').eq('user_id', u.id).order('completed_at', { ascending: false });
    if (dbRes) setHistory(dbRes);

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
    if (authMode === 'signup') {
      if (password !== confirmPass) return setAuthMsg('Parolele nu coincid.');
      const { error } = await supabase.auth.signUp({
        email, password, options: { data: { full_name: fullName, category } }
      });
      if (error) return setAuthMsg(error.message);
      setAuthMsg('Cont creat! Verifică emailul sau conectează-te.');
    } else if (authMode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthMsg('Email sau parolă incorectă.');
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) return setAuthMsg(error.message);
      setAuthMsg('Link de resetare trimis pe email!');
    }
  }

  function startQuiz(testNumber = selectedTestNumber) {
    const chosenTest = testPresets.find(t => t.id === testNumber) || testPresets[0];
    setSelectedTestNumber(chosenTest.id);

    if (chosenTest.requiresPaid && !isPaid) {
      alert(`${chosenTest.label} este disponibil de la abonamentul Standard / Premium. Alege un plan pentru deblocare.`);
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

    const rotatedPool = [...questions];
    if (rotatedPool.length > 1) {
      const offset = ((chosenTest.id - 1) * 5) % rotatedPool.length;
      for (let i = 0; i < offset; i++) {
        rotatedPool.push(rotatedPool.shift());
      }
    }
    const shuffled = rotatedPool.sort(() => Math.random() - 0.5);
    const list = Array.from({ length: 20 }, (_, i) => shuffled[i % shuffled.length]);
    setQuizList(list);
    setAnswers({});
    setTimeLeft(1800);
    setQuizResult(null);
    setQuizActive(true);
  }

  async function finishQuiz() {
    setQuizActive(false);
    let score = 0;
    quizList.forEach((q, idx) => {
      if (answers[idx] === q.correct_index) score++;
    });
    const passed = score >= 15;
    const res = {
      score,
      total_questions: 20,
      passed,
      test_label: `Test ${selectedTestNumber}`,
      completed_at: new Date().toISOString()
    };
    setQuizResult(res);
    setHistory([res, ...history]);
    if (user) {
      await supabase.from('test_results').insert({ user_id: user.id, score, total_questions: 20, passed });
    }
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
      const fileName = doc.pdf_url.split('/').pop();
      await supabase.storage.from(PDF_BUCKET).remove([fileName]);
    }
    if (doc.id) {
      await supabase.from('lessons').delete().eq('id', doc.id);
    }
    setLessons(lessons.filter(x => x.id !== doc.id));
  }

  async function addMatch(e) {
    e.preventDefault();
    if (!newMatch.match_title) return;
    const item = { ...newMatch, county: selectedCounty, user_id: user?.id };
    setMatches([item, ...matches]);
    setNewMatch({ ...newMatch, match_title: '' });
    if (user) await supabase.from('matches').insert(item);
  }

  async function syncFederation() {
    const demoSync = [
      { user_id: user?.id, match_date: '2027-01-09', match_time: '14:00', competition: 'Liga 3', county: selectedCounty, match_title: 'CSM Vaslui vs. Știința Miroslava', role: 'Arbitru', fee: '450' },
      { user_id: user?.id, match_date: '2027-01-12', match_time: '12:00', competition: 'Liga de Tineret', county: selectedCounty, match_title: 'FC Rapid U19 vs. Farul U19', role: 'Arbitru asistent', fee: '300' }
    ];
    setMatches([...demoSync, ...matches]);
    if (user) await supabase.from('matches').insert(demoSync);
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

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: '15fb2e80-ff00-4c5f-8b54-ff49bfaa58f7',
        subject: `Suport Prioritar Premium - ${profile?.full_name || user?.email}`,
        from_name: 'IFAB Mentor',
        Arbitru: profile?.full_name || 'Nespecificat',
        Email_Arbitru: user?.email,
        Intrebare: textToSend
      })
    }).catch(() => {});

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

  async function requestPlan(planName) {
    if (!user) return;
    await supabase.from('profiles').update({ requested_plan: planName }).eq('id', user.id);
    setProfile({ ...profile, requested_plan: planName });

    fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        access_key: '15fb2e80-ff00-4c5f-8b54-ff49bfaa58f7',
        subject: `Cerere Abonament ${planName} - ${profile?.full_name || user?.email}`,
        from_name: 'IFAB Mentor',
        Arbitru: profile?.full_name || 'Nespecificat',
        Email_Arbitru: user?.email,
        Abonament_Solicitat: planName
      })
    }).catch(() => {});

    alert(`Cererea pentru planul ${planName} a fost trimisă! Administratorul a fost notificat pe email.`);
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
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <form onSubmit={handleUpdatePassword} className="w-full max-w-md bg-white p-6 rounded-2xl border border-slate-200 space-y-4 shadow-xl">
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
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full p-8">
          <div className="flex justify-center mb-6"><Logo /></div>
          <div className="flex bg-slate-100 p-1 rounded-xl mb-6 text-sm font-semibold">
            {['login', 'signup', 'reset'].map(m => (
              <button key={m} onClick={() => { setAuthMode(m); setAuthMsg(''); }}
                className={`flex-1 py-2 rounded-lg transition ${authMode === m ? 'bg-[#F5B800] text-slate-900 shadow' : 'text-slate-600'}`}>
                {m === 'login' ? 'Log In' : m === 'signup' ? 'Sign Up' : 'Ai uitat parola?'}
              </button>
            ))}
          </div>
          {authMsg && <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-sm">{authMsg}</div>}
          <form onSubmit={handleAuth} className="space-y-4">
            {authMode === 'signup' && (
              <>
                <input required placeholder="Nume complet" value={fullName} onChange={e => setFullName(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300" />
                <select value={category} onChange={e => setCategory(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white">
                  <option>Stagiar / Școală Arbitri</option><option>Liga 4 / Liga 5 (AJF)</option><option>Liga 3 (Lot C)</option><option>Liga 2 (Lot B)</option><option>SuperLiga (Lot A)</option>
                </select>
              </>
            )}
            <input required type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300" />
            {authMode !== 'reset' && (
              <input required type="password" placeholder="Parolă" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300" />
            )}
            {authMode === 'signup' && (
              <input required type="password" placeholder="Confirmă parola" value={confirmPass} onChange={e => setConfirmPass(e.target.value)} className="w-full px-4 py-2.5 rounded-xl border border-slate-300" />
            )}
            <button type="submit" className="w-full py-3 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-900 font-bold transition">
              {authMode === 'login' ? 'Intră în platformă' : authMode === 'signup' ? 'Creează cont arbitru' : 'Trimite link resetare'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: 'dashboard', label: 'Panou Arbitru', icon: Shield },
    { id: 'lessons', label: 'Legile Jocului', icon: BookOpen },
    { id: 'modules', label: 'Modul', icon: BookOpen },
    { id: 'quiz', label: 'Test 30 Min', icon: Clock },
    { id: 'progress', label: 'Progres & Premii', icon: Award },
    { id: 'matches', label: 'Meciuri FRF/AJF', icon: Calendar },
    { id: 'chat', label: 'Chat Arbitri', icon: MessageSquare },
    { id: 'subs', label: 'Abonamente', icon: CreditCard },
    ...(isAdmin ? [{ id: 'admin', label: pendingRequests.length > 0 ? `Admin (${pendingRequests.length} cereri)` : 'Admin', icon: Users }] : [])
  ];

  const visibleChannelMessages = messages.filter(m => m.channel === chatChannel);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Pop-up mesaj nou când utilizatorul nu este pe pagina Chat */}
      {chatPopup && tab !== 'chat' && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-amber-400/60 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-black text-[#F5B800]">
              Mesaj nou în #{chatPopup.channel}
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
                setChatChannel(chatPopup.channel);
                navigateTo('chat');
              }}
              className="px-3 py-1.5 rounded-xl bg-[#F5B800] text-slate-950 font-black text-xs"
            >
              Deschide Chat
            </button>
          </div>
        </div>
      )}

      <header className="bg-white border-b border-slate-200 px-4 py-3 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900">
              Plan: {profile?.subscription_plan || 'Basic'} {daysLeft !== null && profile?.subscription_plan !== 'Basic' ? `(${daysLeft} zile rămase)` : ''}
            </span>
            <span className="text-xs font-black px-3 py-1 rounded-full bg-slate-900 text-[#F5B800]">
              {totalXp} XP
            </span>
            <span className="text-sm font-semibold text-slate-700 hidden sm:inline">{profile?.full_name || user.email}</span>
            <button onClick={() => supabase.auth.signOut()} className="p-2 rounded-xl bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
        <nav className="max-w-7xl mx-auto flex gap-1.5 overflow-x-auto pt-3 mt-3 border-t border-slate-100">
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => navigateTo(item.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${tab === item.id ? 'bg-[#F5B800] text-slate-900' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>
                <Icon className="w-4 h-4" /> {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="max-w-7xl w-full mx-auto p-4 sm:p-6 flex-1">
        {daysLeft !== null && daysLeft <= 5 && profile?.subscription_plan !== 'Basic' && (
          <div className="mb-6 p-4 rounded-2xl bg-amber-100 border border-amber-400 text-amber-950 flex flex-wrap items-center justify-between gap-3">
            <div className="text-sm font-bold">
              ⚠️ Abonamentul tău <span className="underline">{profile.subscription_plan}</span> expiră în {daysLeft === 0 ? 'mai puțin de 24 de ore' : `${daysLeft} zile`}!
            </div>
            <button onClick={() => navigateTo('subs')} className="px-4 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-bold">
              Prelungește acum
            </button>
          </div>
        )}

        {tab === 'dashboard' && (
          <div className="space-y-6">
            <div className="bg-slate-900 text-white rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h1 className="text-2xl font-black">Bun venit, {profile?.full_name || 'Arbitru'}!</h1>
                <p className="text-slate-300 text-sm mt-1">
                  Categorie: {profile?.category || 'Liga 4 / AJF'} • Experiență: <strong className="text-[#F5B800]">{totalXp} XP</strong> • Premii deblocate: <strong>{unlockedAwards.length}/{VIRTUAL_AWARDS.length}</strong>
                </p>
              </div>
              <button onClick={() => { navigateTo('quiz'); startQuiz(selectedTestNumber); }} className="px-5 py-3 rounded-xl bg-[#F5B800] text-slate-900 font-bold text-sm">
                Începe {testPresets.find(t => t.id === selectedTestNumber)?.label || 'Test 1'} (20 Întrebări)
              </button>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Lecții Finalizate</div>
                <div className="text-3xl font-black text-[#16A34A] mt-1">{progressPct}%</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Media Testelor ({history.length})</div>
                <div className="text-3xl font-black text-slate-900 mt-1">{avgScore} / 20</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Meciuri Înregistrate</div>
                <div className="text-3xl font-black text-[#F5B800] mt-1">{matches.length}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'lessons' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <div>
                <h2 className="font-black text-lg">Documente Oficiale — Legile Jocului & Ghiduri (PDF)</h2>
                <p className="text-sm text-slate-500">Consultă și descarcă documentele oficiale încărcate de administrator.</p>
              </div>
              {lessons.filter(x => x.pdf_url).length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-3">
                  {lessons.filter(x => x.pdf_url).map(doc => (
                    <a key={doc.id || doc.pdf_url} href={doc.pdf_url} target="_blank" rel="noreferrer"
                      className="p-3.5 rounded-xl bg-amber-50 hover:bg-[#F5B800] border border-amber-200 text-slate-900 font-bold text-sm flex items-center justify-between gap-2 transition">
                      <span className="flex items-center gap-2 truncate">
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
            <div className="space-y-4">
              {lessons.filter(l => !l.pdf_url).map((l, idx) => {
                const isLocked = !isPaid && idx >= 3;
                const done = completedIds.includes(l.id);

                if (isLocked) {
                  return (
                    <div key={l.id} className="bg-slate-100/80 p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-slate-500">
                          <Lock className="w-4 h-4" />
                        </div>
                        <div>
                          <h3 className="font-bold text-sm text-slate-700">{l.title}</h3>
                          <p className="text-xs text-slate-500">Lecție blocată pe planul Basic (primele 3 sunt gratuite) • Necesită Standard sau Premium</p>
                        </div>
                      </div>
                      <button onClick={() => navigateTo('subs')} className="px-3.5 py-1.5 rounded-xl bg-slate-900 text-white font-bold text-xs">
                        Solicită acces
                      </button>
                    </div>
                  );
                }

                return (
                  <div key={l.id} className="bg-white p-6 rounded-2xl border border-slate-200 space-y-3">
                    <div className="flex justify-between items-start gap-3">
                      <h3 className="font-bold text-lg text-slate-900">{l.title}</h3>
                      <button onClick={() => toggleLessonDone(l.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 ${done ? 'bg-[#16A34A] text-white' : 'bg-slate-100 text-slate-700'}`}>
                        <CheckCircle className="w-4 h-4" /> {done ? 'Finalizat' : 'Marchează finalizat'}
                      </button>
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed">{l.content}</p>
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
          <div className="bg-[#F8F9FA] rounded-2xl p-4 sm:p-6 border border-[#E5E7EB] space-y-5">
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
            ) : (
              <>
                <div className="bg-[#FFFFFF] p-5 rounded-2xl border border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-black text-lg text-[#0F172A]">
                      Module de Pregătire IFAB (18 Module)
                    </h2>
                    <p className="text-xs text-slate-600">
                      Plan activ: <strong className="uppercase">{normalizedPlan}</strong> •{' '}
                      {maxAllowedModules === 18
                        ? 'Ai acces la toate cele 18 module (inclusiv Legea 1 interactivă).'
                        : maxAllowedModules === 5
                        ? 'Planul Standard permite deschiderea primelor 5 module (inclusiv Legea 1).'
                        : 'Planul Basic permite accesul la primele 3 module.'}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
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
                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#E5E7EB] space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
                      <div>
                        <span className="text-xs font-black uppercase text-[#F59E0B]">
                          Modulul {activeModule.order_index} / 18
                        </span>
                        <h3 className="font-black text-xl text-[#0F172A] mt-0.5">{activeModule.title}</h3>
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
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {catalogModules.map(mod => {
                      const isUnlocked = mod.order_index <= maxAllowedModules;
                      const isDone = completedIds.includes(mod.id) || (mod.isLaw1 && completedIds.includes('legea-1-terenul-de-joc'));
                      const isSelected = selectedModuleNumber === mod.order_index;

                      return (
                        <div
                          key={mod.id}
                          onClick={() => setSelectedModuleNumber(mod.order_index)}
                          className={`relative bg-[#FFFFFF] p-5 rounded-2xl border flex flex-col justify-between gap-3 cursor-pointer transition ${
                            isSelected ? 'border-[#F59E0B] ring-2 ring-[#FEF3C7]' : 'border-[#E5E7EB]'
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
                            <h3 className="font-black text-sm text-[#0F172A]">{mod.title}</h3>
                            <p className="text-xs text-slate-600 line-clamp-2">{mod.content}</p>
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
                              className="w-full py-2 rounded-xl bg-[#FBBF24] hover:bg-[#F59E0B] text-[#0F172A] font-black text-xs transition"
                            >
                              {mod.isLaw1 ? 'Deschide Modulul Interactiv →' : `Deschide Modulul ${mod.order_index} →`}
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

        {tab === 'quiz' && (
          <div
            onContextMenu={e => e.preventDefault()}
            onCopy={e => e.preventDefault()}
            className="bg-white p-6 rounded-2xl border border-slate-200 select-none relative"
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

                {/* Selector Test 1, Test 2, Test 3 în funcție de abonament */}
                <div className="grid sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
                  {testPresets.map(preset => {
                    const lockedByPlan = preset.requiresPaid && !isPaid;
                    const isSelected = selectedTestNumber === preset.id;
                    return (
                      <div
                        key={preset.id}
                        className={`p-4 rounded-2xl border-2 flex flex-col justify-between gap-3 transition ${
                          lockedByPlan
                            ? 'bg-slate-50 border-slate-200 opacity-80'
                            : isSelected
                            ? 'bg-amber-50/70 border-[#F5B800]'
                            : 'bg-white border-slate-200'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-black text-base text-slate-900">{preset.label}</span>
                            {lockedByPlan ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                                <Lock className="w-3 h-3" /> Standard+
                              </span>
                            ) : (
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                Disponibil
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600">{preset.subtitle}</p>
                        </div>

                        {lockedByPlan ? (
                          <button
                            type="button"
                            onClick={() => navigateTo('subs')}
                            className="w-full py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                          >
                            Deblochează abonamentul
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
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-xl sticky top-20 z-10">
                  <span className="font-bold text-sm">
                    Test {selectedTestNumber} • Întrebări răspunse: {Object.keys(answers).length} / 20
                  </span>
                  <span className={`font-mono font-black text-lg ${timeLeft < 180 ? 'text-red-400' : 'text-[#F5B800]'}`}>
                    {Math.floor(timeLeft / 60)}:{String(timeLeft % 60).padStart(2, '0')}
                  </span>
                </div>
                {quizList.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 space-y-3">
                    <div className="font-bold text-sm">{idx + 1}. {q.question_text}</div>
                    <div className="grid sm:grid-cols-2 gap-2">
                      {q.options.map((opt, oIdx) => (
                        <button key={oIdx} onClick={() => setAnswers({ ...answers, [idx]: oIdx })}
                          className={`p-3 rounded-xl text-left text-xs font-semibold border transition ${answers[idx] === oIdx ? 'bg-amber-50 border-[#F5B800] text-slate-900' : 'border-slate-200 hover:bg-slate-50'}`}>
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
                  <div className="text-2xl font-black">
                    {quizResult.test_label || `Test ${selectedTestNumber}`} • {quizResult.passed ? 'ADMIS — Pregătit de promovare!' : 'RESPINS — Mai exersează!'}
                  </div>
                  <div className="text-sm mt-1">
                    Scor obținut: {quizResult.score} / 20 ({quizResult.score * 5}%) • Experiență acumulata: {totalXp} XP
                  </div>
                </div>
                {quizList.map((q, idx) => (
                  <div key={idx} className="p-4 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="font-bold text-sm">{idx + 1}. {q.question_text}</div>
                    <div className={answers[idx] === q.correct_index ? 'text-[#16A34A] font-bold' : 'text-red-600 font-bold'}>
                      Răspunsul tău: {q.options[answers[idx]] || 'Neselectat'} | Corect: {q.options[q.correct_index]}
                    </div>
                    <div className="text-slate-600">{q.explanation}</div>
                  </div>
                ))}
                <div className="flex flex-wrap gap-3">
                  <button onClick={() => startQuiz(selectedTestNumber)} className="px-5 py-2.5 rounded-xl bg-[#F5B800] text-slate-900 font-bold text-sm">
                    Reia Test {selectedTestNumber}
                  </button>
                  <button onClick={() => setQuizResult(null)} className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-bold text-sm">
                    Alege alt test (Test 1 / Test 2 / Test 3)
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'progress' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-4">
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
                <div className="flex justify-between text-xs font-semibold text-slate-600">
                  <span>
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
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Din Teste</div>
                  <div className="font-black text-base text-slate-900 mt-0.5">+{testXp} XP</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Din Lecții</div>
                  <div className="font-black text-base text-slate-900 mt-0.5">+{lessonsXp} XP</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Din Meciuri</div>
                  <div className="font-black text-base text-slate-900 mt-0.5">+{matchesXp} XP</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="text-slate-500">Din Activitate & Chat</div>
                  <div className="font-black text-base text-slate-900 mt-0.5">+{modulesXp + chatXp + moduleBonusXp} XP</div>
                </div>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {VIRTUAL_AWARDS.map(award => {
                const earned = totalXp >= award.xpRequired;
                const pct = Math.max(0, Math.min(100, Math.round((totalXp / award.xpRequired) * 100)));
                return (
                  <div
                    key={award.id}
                    className={`p-5 rounded-2xl border-2 flex flex-col justify-between gap-3 transition ${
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
                      <div className="font-black text-sm text-slate-900">{award.title}</div>
                      <p className="text-xs text-slate-600 leading-relaxed">{award.description}</p>
                    </div>

                    <div className="space-y-1.5 pt-2 border-t border-slate-100">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className={earned ? 'text-[#16A34A]' : 'text-slate-500'}>
                          {earned ? 'OBȚINUT' : `${totalXp} / ${award.xpRequired} XP`}
                        </span>
                        <span className="text-slate-600">{pct}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full transition-all ${earned ? 'bg-[#16A34A]' : 'bg-slate-400'}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {isPaid ? (
              <div className="bg-gradient-to-br from-amber-50 via-white to-amber-50 p-6 rounded-2xl border-2 border-[#F5B800] space-y-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 pb-3">
                  <div>
                    <span className="text-[11px] font-black uppercase tracking-wider text-amber-800">IFAB Mentor • Certificat Oficial</span>
                    <h3 className="font-black text-xl text-slate-900">Certificat Digital Virtual de Pregătire</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs"
                  >
                    Salvează / Printează PDF
                  </button>
                </div>
                <div className="py-2 space-y-2">
                  <p className="text-xs text-slate-600">Se acordă prezentul certificat digital virtual domnului / doamnei arbitru:</p>
                  <div className="text-2xl font-black text-slate-950">{profile?.full_name || user?.email}</div>
                  <p className="text-xs text-slate-700">
                    Pentru parcurgerea programului de pregătire teoretică conform Legilor Jocului IFAB, cu{' '}
                    <strong>{history.filter(h => h.passed).length} teste promovate</strong>,{' '}
                    <strong>{totalXp} XP acumulați</strong> și{' '}
                    <strong>{matches.length} meciuri arbitrate</strong> înregistrate pe platformă.
                  </p>
                </div>
                <div className="flex flex-wrap justify-between items-center text-[11px] text-slate-500 pt-2 border-t border-amber-200">
                  <span>Plan activ: <strong>{profile?.subscription_plan || 'Standard'}</strong></span>
                  <span>Data emiterii: <strong>{new Date().toLocaleDateString('ro-RO')}</strong></span>
                </div>
              </div>
            ) : (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">Certificat Digital Virtual cu numele tău</div>
                  <p className="text-xs text-slate-500">Treci la abonamentul Standard sau Premium pentru a-ți genera certificatul personalizat.</p>
                </div>
                <button onClick={() => navigateTo('subs')} className="px-4 py-2 rounded-xl bg-[#F5B800] font-bold text-xs text-slate-950">
                  Vezi Abonamentele
                </button>
              </div>
            )}

            {(profile?.subscription_plan === 'Premium' || isAdmin) ? (
              <div className="bg-white p-6 rounded-2xl border border-emerald-300 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-black text-base text-slate-900">Raport de Promovare (Exclusiv Premium)</h3>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs">
                    {history.length === 0
                      ? 'Fără teste încă'
                      : Math.round((history.reduce((acc, h) => acc + h.score, 0) / (history.length * 20)) * 100) >= 80
                      ? '✅ Pregătit pentru Promovare'
                      : '⚠️ Necesită pregătire suplimentară'}
                  </span>
                </div>
                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">Media generală la teste</div>
                    <div className="font-black text-lg text-slate-900 mt-0.5">
                      {history.length > 0 ? `${(history.reduce((acc, h) => acc + h.score, 0) / history.length).toFixed(1)} / 20` : '0 / 20'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">Rata de promovare</div>
                    <div className="font-black text-lg text-emerald-700 mt-0.5">
                      {history.length > 0 ? `${Math.round((history.filter(h => h.passed).length / history.length) * 100)}%` : '0%'}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="text-slate-500">Experiență meciuri</div>
                    <div className="font-black text-lg text-slate-900 mt-0.5">{matches.length} partide</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="font-bold text-sm text-slate-900">Rapoarte de Promovare (Premium)</div>
                  <p className="text-xs text-slate-500">Disponibile exclusiv pentru membrii cu abonament Premium.</p>
                </div>
                <button onClick={() => navigateTo('subs')} className="px-4 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs">
                  Upgrade la Premium
                </button>
              </div>
            )}

            {history.length > 0 && (
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <h3 className="font-bold text-sm mb-3">Istoric Teste Susținute (ultimele 10 zile)</h3>
                <div className="space-y-2 text-xs">
                  {history.map((h, i) => (
                    <div key={i} className="flex justify-between p-2.5 rounded-xl bg-slate-50">
                      <span>
                        {h.test_label ? `${h.test_label} • ` : ''}
                        {new Date(h.completed_at).toLocaleDateString('ro-RO')}
                      </span>
                      <span className="font-bold">{h.score} / 20 ({h.score * 5}%)</span>
                      <span className={h.passed ? 'text-[#16A34A] font-bold' : 'text-red-600 font-bold'}>{h.passed ? 'ADMIS' : 'RESPINS'}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'matches' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold">Asociație (FRF / CCA / AJF):</span>
                <select value={selectedCounty} onChange={e => setSelectedCounty(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                  {COUNTIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <button onClick={syncFederation} className="px-4 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs flex items-center gap-2">
                <RefreshCw className="w-4 h-4" /> Sincronizează Meciuri FRF / AJF
              </button>
            </div>
            <form onSubmit={addMatch} className="bg-white p-5 rounded-2xl border border-slate-200 grid sm:grid-cols-6 gap-3">
              <input type="date" value={newMatch.match_date} onChange={e => setNewMatch({ ...newMatch, match_date: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <input type="time" value={newMatch.match_time} onChange={e => setNewMatch({ ...newMatch, match_time: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <select value={newMatch.competition} onChange={e => setNewMatch({ ...newMatch, competition: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                {COMPETITIONS.map(c => <option key={c}>{c}</option>)}
              </select>
              <input required placeholder="Meciul (ex. FC Botoșani vs. Poli Iași)" value={newMatch.match_title} onChange={e => setNewMatch({ ...newMatch, match_title: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <select value={newMatch.role} onChange={e => setNewMatch({ ...newMatch, role: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white">
                <option>Arbitru</option><option>Arbitru asistent</option><option>Observator</option>
              </select>
              <div className="flex gap-2">
                <input type="number" placeholder="Barem (lei)" value={newMatch.fee} onChange={e => setNewMatch({ ...newMatch, fee: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] font-bold text-sm">Adaugă</button>
              </div>
            </form>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-100 text-xs uppercase">
                  <tr><th className="p-3">Data & Ora</th><th className="p-3">Competiție</th><th className="p-3">Meci</th><th className="p-3">Rol</th><th className="p-3">Barem</th></tr>
                </thead>
                <tbody>
                  {matches.map((m, i) => (
                    <tr key={i} className="border-t border-slate-100">
                      <td className="p-3">{m.match_date} {m.match_time}</td>
                      <td className="p-3 font-semibold">{m.competition} ({m.county})</td>
                      <td className="p-3">{m.match_title}</td>
                      <td className="p-3">{m.role}</td>
                      <td className="p-3 font-bold text-[#16A34A]">{m.fee} lei</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'chat' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex gap-2">
              {['general', 'analiza-faze', 'delegari-ajf'].map(ch => (
                <button key={ch} onClick={() => setChatChannel(ch)} className={`px-3 py-1.5 rounded-xl text-xs font-bold ${chatChannel === ch ? 'bg-slate-900 text-white' : 'bg-slate-100'}`}>#{ch}</button>
              ))}
            </div>
            <div className="h-72 overflow-y-auto space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
              {visibleChannelMessages.map((m, i) => (
                <div key={getMessageKey(m) || i} className="bg-white p-2.5 rounded-xl border border-slate-100 text-xs">
                  <span className="font-bold text-slate-900">{m.sender_name}: </span>
                  <span className="text-slate-700">{m.content}</span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
            <form onSubmit={sendMessage} className="flex gap-2">
              <input placeholder="Scrie un mesaj colegilor arbitri..." value={chatText} onChange={e => setChatText(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#F5B800] font-bold text-sm flex items-center gap-1.5"><Send className="w-4 h-4" /> Trimite</button>
            </form>
          </div>
        )}

        {tab === 'subs' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border-2 border-[#F5B800] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-black text-lg">Suport Prioritar - Întreabă Mentorul IFAB</h3>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-100 text-amber-900">Exclusiv Premium</span>
              </div>
              {profile?.subscription_plan === 'Premium' || isAdmin ? (
                <>
                  <form onSubmit={sendPrioritySupport} className="space-y-3">
                    <p className="text-xs text-slate-600">Ai o nelămurire legată de o fază de joc sau o lege IFAB? Scrie-ne direct și primești răspuns prioritar.</p>
                    <textarea required rows={3} placeholder="Descrie faza sau întrebarea ta aici..." value={supportMsg}
                      onChange={e => setSupportMsg(e.target.value)}
                      className="w-full p-3 rounded-xl border border-slate-300 text-sm" />
                    <button type="submit" className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2">
                      <Send className="w-3.5 h-3.5" /> Trimite întrebarea prioritară
                    </button>
                  </form>
                  {messages.filter(m => (m.channel === 'support' && m.user_id === user?.id) || m.channel === 'support-reply-' + user?.id).length > 0 && (
                    <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                      <div className="text-xs font-bold text-slate-500 uppercase">Conversația ta privată cu Mentorul (se șterge automat după 4 zile):</div>
                      {messages.filter(m => (m.channel === 'support' && m.user_id === user?.id) || m.channel === 'support-reply-' + user?.id).map((m, idx) => (
                        <div key={getMessageKey(m) || idx} className={`p-3 rounded-xl text-xs space-y-1 ${m.channel.startsWith('support-reply-') ? 'bg-emerald-50 border border-emerald-200' : 'bg-slate-50 border border-slate-200'}`}>
                          <div className="font-bold text-slate-900">{m.sender_name} • <span className="font-normal text-slate-500">{new Date(m.created_at).toLocaleString('ro-RO')}</span></div>
                          <p className="text-slate-800">{m.content}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" /> Disponibil doar pentru abonații <strong>Premium</strong>. Trimite întrebări directe despre faze litigioase și primește răspuns dedicat.
                </p>
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {PLANS.map(p => {
                const isCurrent = (profile?.subscription_plan || 'Basic') === p.name;
                return (
                  <div key={p.name} className={`bg-white p-6 rounded-2xl border-2 flex flex-col justify-between ${p.name === 'Standard' ? 'border-[#F5B800]' : 'border-slate-200'}`}>
                    <div>
                      <div className="text-lg font-black">{p.name}</div>
                      <div className="text-3xl font-black mt-2">{p.price} <span className="text-xs font-normal text-slate-500">{p.period}</span></div>
                      <ul className="mt-4 space-y-2 text-xs text-slate-700">
                        {p.features.map((f, i) => <li key={i} className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#16A34A]" /> {f}</li>)}
                      </ul>
                    </div>
                    {isCurrent ? (
                      <div className="mt-6 w-full py-2.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-xs text-center">Plan Activ Curent</div>
                    ) : p.name === 'Basic' ? (
                      <button onClick={async () => {
                        if (user) await supabase.from('profiles').update({ subscription_plan: 'Basic' }).eq('id', user.id);
                        setProfile({ ...profile, subscription_plan: 'Basic' });
                      }} className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs">
                        Treci la Basic (Gratuit)
                      </button>
                    ) : profile?.requested_plan === p.name ? (
                      <div className="mt-6 w-full py-2.5 rounded-xl bg-amber-100 text-amber-900 font-bold text-xs text-center">
                        ⏳ Cerere trimisă (în așteptare activare)
                      </div>
                    ) : (
                      <button onClick={() => requestPlan(p.name)}
                        className="mt-6 w-full py-2.5 rounded-xl bg-[#F5B800] hover:bg-amber-500 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 transition">
                        <Lock className="w-3.5 h-3.5" /> Solicită Activare {p.name} ({p.price})
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'admin' && isAdmin && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Total Arbitri</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{allUsers.length}</div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Abonamente Standard</div>
                <div className="text-2xl font-black text-amber-600 mt-1">
                  {allUsers.filter(u => u.subscription_plan === 'Standard' && u.role !== 'admin').length}
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Abonamente Premium</div>
                <div className="text-2xl font-black text-emerald-600 mt-1">
                  {allUsers.filter(u => u.subscription_plan === 'Premium' && u.role !== 'admin').length}
                </div>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200">
                <div className="text-xs font-bold text-slate-500 uppercase">Total Întrebări Grilă</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{questions.length}</div>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 overflow-x-auto">
              <h3 className="font-bold">1. Gestiune Arbitri & Aprobare Abonamente Plătite</h3>
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 uppercase">
                  <tr><th className="p-2.5">Nume</th><th className="p-2.5">Email</th><th className="p-2.5">Plan Curent</th><th className="p-2.5">Activează Plan</th></tr>
                </thead>
                <tbody>
                  {allUsers.map(u => (
                    <tr key={u.id} className="border-t border-slate-100">
                      <td className="p-2.5 font-semibold">{u.full_name}</td>
                      <td className="p-2.5">{u.email}</td>
                      <td className="p-2.5">
                        <div className="font-bold text-amber-700">
                          {u.subscription_plan || 'Basic'}
                          {u.plan_expires_at && u.subscription_plan !== 'Basic' && (
                            <span className="ml-1 text-[11px] font-normal text-slate-500">
                              ({Math.max(0, Math.ceil((new Date(u.plan_expires_at) - new Date()) / (1000 * 60 * 60 * 24)))} zile)
                            </span>
                          )}
                        </div>
                        {u.requested_plan && (
                          <div className="mt-1 inline-block px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold text-[11px]">
                            🔔 Cere: {u.requested_plan}
                          </div>
                        )}
                      </td>
                      <td className="p-2.5 flex gap-1.5">
                        {['Basic', 'Standard', 'Premium'].map(pl => (
                          <button key={pl} onClick={() => adminApprovePlan(u.id, pl)}
                            className={`px-2.5 py-1 rounded-lg font-bold ${u.subscription_plan === pl ? 'bg-[#16A34A] text-white' : 'bg-slate-200 text-slate-800'}`}>
                            {pl}
                          </button>
                        ))}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold">2. Încarcă PDF Oficial Legile Jocului (Bucket: Pdfs)</h3>
              <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="text-sm" />
              {lessons.filter(x => x.pdf_url).length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  <div className="text-xs font-bold text-slate-500 uppercase">Documente PDF încărcate:</div>
                  {lessons.filter(x => x.pdf_url).map(doc => (
                    <div key={doc.id || doc.pdf_url} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 text-xs">
                      <span className="font-semibold text-slate-800 truncate">{doc.title}</span>
                      <button type="button" onClick={() => deletePdf(doc)} className="px-3 py-1 rounded-lg bg-red-100 hover:bg-red-600 text-red-700 hover:text-white font-bold transition">
                        Șterge
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={addLessonAdmin} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold">3. Adaugă Lecție Nouă</h3>
              <input required placeholder="Titlu lecție" value={newLesson.title} onChange={e => setNewLesson({ ...newLesson, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <textarea required placeholder="Conținut și explicații faze..." value={newLesson.content} onChange={e => setNewLesson({ ...newLesson, content: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] font-bold text-xs">Salvează Lecția</button>
            </form>

            <form onSubmit={addQuestionAdmin} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold">4. Adaugă Întrebare în Bancă</h3>
              <input required placeholder="Enunț întrebare" value={newQ.question_text} onChange={e => setNewQ({ ...newQ, question_text: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <div className="grid sm:grid-cols-2 gap-2">
                <input required placeholder="Varianta 0" value={newQ.o0} onChange={e => setNewQ({ ...newQ, o0: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required placeholder="Varianta 1" value={newQ.o1} onChange={e => setNewQ({ ...newQ, o1: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required placeholder="Varianta 2" value={newQ.o2} onChange={e => setNewQ({ ...newQ, o2: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
                <input required placeholder="Varianta 3" value={newQ.o3} onChange={e => setNewQ({ ...newQ, o3: e.target.value })} className="px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              </div>
              <input required placeholder="Explicație regulamentară" value={newQ.explanation} onChange={e => setNewQ({ ...newQ, explanation: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#16A34A] text-white font-bold text-xs">Adaugă Întrebarea</button>
            </form>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold">Gestiune Întrebări Grilă ({questions.length})</h3>
              <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
                {questions.map((q, idx) => (
                  <div key={q.id || idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <span className="font-bold text-amber-700">Legea {q.law_number} • </span>
                      <span className="font-semibold text-slate-800">{q.question_text}</span>
                    </div>
                    {q.id && (
                      <button
                        type="button"
                        onClick={() => deleteQuestionAdmin(q.id)}
                        className="px-2.5 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 font-bold shrink-0"
                      >
                        Șterge
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-4">
              <h3 className="font-bold">Gestiune Module (Adaugă, Editează, Șterge)</h3>
              <form onSubmit={addModuleAdmin} className="space-y-2.5">
                <div className="grid sm:grid-cols-4 gap-2">
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="Nr. Modul"
                    value={newModule.order_index}
                    onChange={e => setNewModule({ ...newModule, order_index: e.target.value })}
                    className="p-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                  <input
                    required
                    placeholder="Titlu modul (ex. Poziționarea arbitrului în careu)"
                    value={newModule.title}
                    onChange={e => setNewModule({ ...newModule, title: e.target.value })}
                    className="sm:col-span-3 p-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
                <textarea
                  required
                  rows={5}
                  placeholder="Scrie paragrafele modulului aici (apasă Enter pentru fiecare paragraf nou)..."
                  value={newModule.content}
                  onChange={e => setNewModule({ ...newModule, content: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] font-bold text-xs text-slate-950">
                  Adaugă Modul Nou
                </button>
              </form>

              {editingModule && (
                <form onSubmit={saveEditedModule} className="p-4 rounded-xl bg-amber-50 border border-amber-300 space-y-2.5">
                  <div className="font-bold text-xs text-amber-950">Editează Modulul {editingModule.order_index}:</div>
                  <div className="grid sm:grid-cols-4 gap-2">
                    <input
                      type="number"
                      min={1}
                      required
                      value={editingModule.order_index}
                      onChange={e => setEditingModule({ ...editingModule, order_index: e.target.value })}
                      className="p-2 rounded-lg border border-amber-300 bg-white text-xs"
                    />
                    <input
                      required
                      value={editingModule.title}
                      onChange={e => setEditingModule({ ...editingModule, title: e.target.value })}
                      className="sm:col-span-3 p-2 rounded-lg border border-amber-300 bg-white text-xs"
                    />
                  </div>
                  <textarea
                    required
                    rows={6}
                    value={editingModule.content}
                    onChange={e => setEditingModule({ ...editingModule, content: e.target.value })}
                    className="w-full p-2 rounded-lg border border-amber-300 bg-white text-xs"
                  />
                  <div className="flex gap-2">
                    <button type="submit" className="px-3.5 py-1.5 rounded-lg bg-emerald-600 text-white font-bold text-xs">
                      Salvează modificările
                    </button>
                    <button type="button" onClick={() => setEditingModule(null)} className="px-3.5 py-1.5 rounded-lg bg-slate-200 text-slate-800 font-bold text-xs">
                      Anulează
                    </button>
                  </div>
                </form>
              )}

              {modulesList.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <div className="text-xs font-bold text-slate-500 uppercase">Module existente ({modulesList.length}):</div>
                  {modulesList.map(mod => (
                    <div key={mod.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="font-bold text-amber-700">Modulul {mod.order_index}: </span>
                        <span className="font-semibold text-slate-900">{mod.title}</span>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setEditingModule(mod)}
                          className="px-2.5 py-1 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold"
                        >
                          Editează
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteModuleAdmin(mod.id)}
                          className="px-2.5 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-700 font-bold"
                        >
                          Șterge
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-bold">5. Mesaje Suport Prioritar (Membri Premium)</h3>
                <span className="text-[11px] text-slate-500">Se șterg automat după 4 zile</span>
              </div>
              {messages.filter(m => m.channel === 'support').length === 0 ? (
                <p className="text-xs text-slate-500">Nicio întrebare nouă de la membrii Premium.</p>
              ) : (
                <div className="space-y-3">
                  {messages.filter(m => m.channel === 'support').map((m, i) => {
                    const userReplies = messages.filter(
                      r => r.channel === 'support-reply-' + m.user_id && new Date(r.created_at) >= new Date(m.created_at)
                    );
                    const isAnswered = userReplies.length > 0;
                    return (
                      <div key={getMessageKey(m) || i} className={`p-3.5 rounded-xl border text-xs space-y-2 ${isAnswered ? 'bg-emerald-50 border-emerald-300' : 'bg-red-50 border-red-300'}`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-bold text-slate-900">
                            {m.sender_name} • <span className="font-normal text-slate-500">{new Date(m.created_at).toLocaleString('ro-RO')}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-full font-bold text-[11px] ${isAnswered ? 'bg-emerald-200 text-emerald-900' : 'bg-red-200 text-red-900'}`}>
                            {isAnswered ? '✅ Răspuns trimis' : '⚠️ Fără răspuns'}
                          </span>
                        </div>
                        <p className="text-slate-800 font-medium">{m.content}</p>
                        {isAnswered && (
                          <div className="p-2.5 rounded-lg bg-white/80 border border-emerald-200 text-emerald-950 space-y-1">
                            <div className="font-bold text-[11px] text-emerald-700">Răspunsul tău:</div>
                            {userReplies.map((r, rIdx) => (
                              <p key={getMessageKey(r) || rIdx}>{r.content}</p>
                            ))}
                          </div>
                        )}
                        <div className="flex gap-2 pt-1">
                          <input
                            placeholder={isAnswered ? 'Adaugă o completare la răspuns...' : 'Scrie răspunsul privat pentru acest membru...'}
                            value={replyTexts[i] || ''}
                            onChange={e => setReplyTexts({ ...replyTexts, [i]: e.target.value })}
                            className={`flex-1 px-3 py-1.5 rounded-lg border bg-white text-xs ${isAnswered ? 'border-emerald-300' : 'border-red-300'}`}
                          />
                          <button type="button" onClick={() => replyPrioritySupport(m.user_id, i)}
                            className="px-3.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold text-xs">
                            Trimite răspuns
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
