import React, { useState, useEffect } from 'react';
import {
  BookOpen, CheckCircle, Clock, Award, CreditCard, Shield, Users,
  MessageSquare, Calendar, LogOut, FileText, Plus, Trash2, Upload,
  AlertCircle, Trophy, ChevronRight, Lock, Mail, User, Send, RefreshCw
} from 'lucide-react';
import { supabase, PDF_BUCKET } from './supabase';
import { COUNTIES, COMPETITIONS, PLANS, SEED_LESSONS, SEED_QUESTIONS } from './data';

function Logo() {
  return (
    <div className="flex items-center gap-3 select-none">
      <svg width="46" height="52" viewBox="0 0 100 115" fill="none">
        <path d="M50 4L50 14M28 10L33 18M72 10L67 18" stroke="#F5B800" strokeWidth="4" strokeLinecap="round" />
        <path d="M16 24H84V58C84 82 50 106 50 106C50 106 16 82 16 58V24Z" fill="#111827" stroke="#F5B800" strokeWidth="4" />
        <path d="M50 26V102" stroke="#F5B800" strokeWidth="2.5" />
        <rect x="38" y="30" width="24" height="10" rx="5" fill="#F5B800" />
        <path d="M24 50H44V74H24V50Z" fill="#1F2937" stroke="#F5B800" strokeWidth="2" />
        <path d="M29 58L33 62L40 55M29 67L33 71L40 64" stroke="#F5B800" strokeWidth="2.5" strokeLinecap="round" />
        <rect x="56" y="50" width="20" height="24" stroke="#16A34A" strokeWidth="2.5" fill="#064E3B" />
        <circle cx="66" cy="62" r="3" stroke="#16A34A" strokeWidth="1.5" />
        <path d="M72 48V60L75 57L78 60V48H72Z" fill="#F5B800" />
        <circle cx="50" cy="88" r="8" fill="#FFFFFF" stroke="#F5B800" strokeWidth="2" />
      </svg>
      <div>
        <div className="text-2xl font-black italic tracking-tight leading-none">
          <span className="text-slate-900">IFAB</span>{' '}
          <span className="text-[#F5B800]">Mentor</span>
        </div>
        <div className="flex gap-1 mt-1">
          <div className="h-1 w-14 bg-slate-900 rounded" />
          <div className="h-1 w-8 bg-[#F5B800] rounded" />
        </div>
      </div>
    </div>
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
  const [category, setCategory] = useState('Liga 4 / AJF');
  const [authMsg, setAuthMsg] = useState('');

  const [tab, setTab] = useState('dashboard');
  const [lessons, setLessons] = useState(SEED_LESSONS);
  const [completedIds, setCompletedIds] = useState([]);
  const [notes, setNotes] = useState({});
  const [pdfUrl, setPdfUrl] = useState('');

  const [questions, setQuestions] = useState(SEED_QUESTIONS);
  const [quizActive, setQuizActive] = useState(false);
  const [quizList, setQuizList] = useState([]);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(1800);
  const [quizResult, setQuizResult] = useState(null);
  const [history, setHistory] = useState([]);

  const [matches, setMatches] = useState([]);
  const [selectedCounty, setSelectedCounty] = useState('AMFB București');
  const [newMatch, setNewMatch] = useState({
    match_date: '2026-12-30', match_time: '15:00', competition: 'Liga 3',
    match_title: '', role: 'Arbitru', fee: '350'
  });

  const [messages, setMessages] = useState([]);
  const [chatChannel, setChatChannel] = useState('general');
  const [chatText, setChatText] = useState('');

  const [newLesson, setNewLesson] = useState({ law_number: 11, title: '', content: '' });
  const [newQ, setNewQ] = useState({ law_number: 11, question_text: '', o0: '', o1: '', o2: '', o3: '', correct_index: 0, explanation: '' });
  const [planPrices, setPlanPrices] = useState({ Basic: '0 lei', Standard: '29,99 lei', Premium: '49,99 lei' });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) loadUserData(session.user);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_ev, session) => {
      if (session?.user) loadUserData(session.user);
      else { setUser(null); setProfile(null); }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!quizActive) return;
    if (timeLeft <= 0) { finishQuiz(); return; }
    const t = setInterval(() => setTimeLeft(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [quizActive, timeLeft]);

  async function loadUserData(u) {
    setUser(u);
    const { data: prof } = await supabase.from('profiles').select('*').eq('id', u.id).single();
    if (prof) setProfile(prof);
    const { data: dbLessons } = await supabase.from('lessons').select('*').order('order_index');
    if (dbLessons?.length) setLessons(dbLessons);
    const { data: dbQ } = await supabase.from('questions').select('*');
    if (dbQ?.length) setQuestions(dbQ);
    const { data: dbRes } = await supabase.from('test_results').select('*').eq('user_id', u.id).order('completed_at', { ascending: false });
    if (dbRes) setHistory(dbRes);
    const { data: dbMatches } = await supabase.from('matches').select('*').eq('user_id', u.id).order('match_date', { ascending: false });
    if (dbMatches) setMatches(dbMatches);
    const { data: dbMsgs } = await supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(50);
    if (dbMsgs) setMessages(dbMsgs);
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

  function startQuiz() {
    const pool = [...questions].sort(() => Math.random() - 0.5);
    const list = Array.from({ length: 20 }, (_, i) => pool[i % pool.length]);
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
    const res = { score, total_questions: 20, passed, completed_at: new Date().toISOString() };
    setQuizResult(res);
    setHistory([res, ...history]);
    if (user) {
      await supabase.from('test_results').insert({ user_id: user.id, score, total_questions: 20, passed });
    }
  }

  async function handlePdfUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fileName = `regulament-${Date.now()}.pdf`;
    const { error } = await supabase.storage.from(PDF_BUCKET).upload(fileName, file, { upsert: true });
    if (!error) {
      const { data } = supabase.storage.from(PDF_BUCKET).getPublicUrl(fileName);
      setPdfUrl(data.publicUrl);
      alert('PDF încărcat cu succes în bucket-ul Pdfs!');
    } else {
      alert('Eroare upload: ' + error.message);
    }
  }

  async function addMatch(e) {
    e.preventDefault();
    if (!newMatch.match_title) return;
    const item = { ...newMatch, county: selectedCounty, user_id: user?.id };
    setMatches([item, ...matches]);
    setNewMatch({ ...newMatch, match_title: '' });
    if (user) await supabase.from('matches').insert(item);
  }

  function syncFederation() {
    const demoSync = [
      { match_date: '2027-01-09', match_time: '14:00', competition: 'Liga 3', county: selectedCounty, match_title: 'CSM Vaslui vs. Știința Miroslava', role: 'Arbitru', fee: '450' },
      { match_date: '2027-01-12', match_time: '12:00', competition: 'Liga de Tineret', county: selectedCounty, match_title: 'FC Rapid U19 vs. Farul U19', role: 'Arbitru asistent', fee: '300' }
    ];
    setMatches([...demoSync, ...matches]);
    alert(`Sincronizat cu platforma FRF / CCA / AJF ${selectedCounty}!`);
  }

  async function sendMessage(e) {
    e.preventDefault();
    if (!chatText.trim()) return;
    const msg = {
      user_id: user?.id,
      sender_name: profile?.full_name || user?.email || 'Arbitru',
      channel: chatChannel,
      content: chatText,
      created_at: new Date().toISOString()
    };
    setMessages([...messages, msg]);
    setChatText('');
    if (user) await supabase.from('messages').insert(msg);
  }

  async function addLessonAdmin(e) {
    e.preventDefault();
    if (!newLesson.title) return;
    const item = { ...newLesson, id: `l-${Date.now()}`, key_points: ['Punct cheie adăugat de Admin'] };
    setLessons([...lessons, item]);
    setNewLesson({ law_number: 11, title: '', content: '' });
    await supabase.from('lessons').insert({ law_number: item.law_number, title: item.title, content: item.content, pdf_url: pdfUrl });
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
            {quizActive && (
              <div className="space-y-6">
                <div className="flex justify-between items-center bg-slate-900 text-white p-4 rounded-xl sticky top-20 z-10">
                  <span className="font-bold text-sm">Întrebări răspunse: {Object.keys(answers).length} / 20</span>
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
                <button onClick={finishQuiz} className="w-full py-3.5 rounded-xl bg-[#16A34A] text-white font-bold">
                  Trimite și Corectează Testul
                </button>
              </div>
            )}
            {quizResult && (
              <div className="space-y-6">
                <div className={`p-6 rounded-2xl text-white ${quizResult.passed ? 'bg-[#16A34A]' : 'bg-red-600'}`}>
                  <div className="text-2xl font-black">{quizResult.passed ? 'ADMIS — Pregătit de promovare!' : 'RESPINS — Mai exersează!'}</div>
                  <div className="text-sm mt-1">Scor obținut: {quizResult.score} / 20 ({quizResult.score * 5}%)</div>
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
                <button onClick={startQuiz} className="px-5 py-2.5 rounded-xl bg-[#F5B800] text-slate-900 font-bold text-sm">
                  Susține un nou test
                </button>
              </div>
            )}
          </div>
        )}

        {tab === 'progress' && (
          <div className="grid sm:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-2">
              <Trophy className="w-10 h-10 text-[#F5B800] mx-auto" />
              <div className="font-bold">Insigna „Cunoscător al Legilor”</div>
              <div className="text-xs text-slate-500">{completedIds.length > 0 ? 'DEBLOCAT' : 'Finalizează prima lecție'}</div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-2">
              <Award className="w-10 h-10 text-[#16A34A] mx-auto" />
              <div className="font-bold">Certificat Promovare Lot</div>
              <div className="text-xs text-slate-500">{history.some(h => h.passed) ? `Acordat lui ${profile?.full_name || 'Arbitru'}` : 'Promovează un test de 20 întrebări'}</div>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-2">
              <Shield className="w-10 h-10 text-slate-900 mx-auto" />
              <div className="font-bold">Arbitru Activ CCA / AJF</div>
              <div className="text-xs text-slate-500">{matches.length} delegări înregistrate</div>
            </div>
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
              {messages.filter(m => m.channel === chatChannel).map((m, i) => (
                <div key={i} className="bg-white p-2.5 rounded-xl border border-slate-100 text-xs">
                  <span className="font-bold text-slate-900">{m.sender_name}: </span>
                  <span className="text-slate-700">{m.content}</span>
                </div>
              ))}
            </div>
            <form onSubmit={sendMessage} className="flex gap-2">
              <input placeholder="Scrie un mesaj colegilor arbitri..." value={chatText} onChange={e => setChatText(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#F5B800] font-bold text-sm flex items-center gap-1.5"><Send className="w-4 h-4" /> Trimite</button>
            </form>
          </div>
        )}

        {tab === 'subs' && (
          <div className="grid md:grid-cols-3 gap-6">
            {PLANS.map(p => (
              <div key={p.name} className={`bg-white p-6 rounded-2xl border-2 flex flex-col justify-between ${p.name === 'Standard' ? 'border-[#F5B800]' : 'border-slate-200'}`}>
                <div>
                  <div className="text-lg font-black">{p.name}</div>
                  <div className="text-3xl font-black mt-2">{planPrices[p.name]} <span className="text-xs font-normal text-slate-500">{p.period}</span></div>
                  <ul className="mt-4 space-y-2 text-xs text-slate-700">
                    {p.features.map((f, i) => <li key={i} className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-[#16A34A]" /> {f}</li>)}
                  </ul>
                </div>
                <button onClick={async () => {
                  if (user) await supabase.from('profiles').update({ subscription_plan: p.name }).eq('id', user.id);
                  setProfile({ ...profile, subscription_plan: p.name });
                  alert(`Abonamentul ${p.name} a fost activat!`);
                }} className="mt-6 w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs">Activează {p.name}</button>
              </div>
            ))}
          </div>
        )}

        {tab === 'admin' && (
          <div className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200"><div className="text-xs text-slate-500">Total Întrebări Bancă</div><div className="text-2xl font-black">{questions.length}</div></div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200"><div className="text-xs text-slate-500">Total Lecții Active</div><div className="text-2xl font-black">{lessons.length}</div></div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200"><div className="text-xs text-slate-500">Încasări Abonamente</div><div className="text-2xl font-black text-[#16A34A]">2.489,50 lei</div></div>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold">1. Încarcă PDF Oficial Legile Jocului (Bucket: Pdfs)</h3>
              <input type="file" accept="application/pdf" onChange={handlePdfUpload} className="text-sm" />
            </div>
            <form onSubmit={addLessonAdmin} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold">2. Adaugă Lecție Nouă</h3>
              <input required placeholder="Titlu lecție" value={newLesson.title} onChange={e => setNewLesson({ ...newLesson, title: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <textarea required placeholder="Conținut și explicații faze..." value={newLesson.content} onChange={e => setNewLesson({ ...newLesson, content: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#F5B800] font-bold text-xs">Salvează Lecția</button>
            </form>
            <form onSubmit={addQuestionAdmin} className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3">
              <h3 className="font-bold">3. Adaugă Întrebare în Bancă</h3>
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
          </div>
        )}
      </main>
    </div>
  );
}


