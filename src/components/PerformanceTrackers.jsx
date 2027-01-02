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
  const [description, setDescription] = useState('');
  const [expectedDecision, setExpectedDecision] = useState('Lovitură liberă directă (Fără cartonaș)');
  const [explanation, setExplanation] = useState('');
  const [editingId, setEditingId] = useState(null);

  const [draftAnswers, setDraftAnswers] = useState({});

  if (!isPremium && !isAdmin) {
    return <PremiumLockedNotice title="Teste Video — Exclusiv Abonament Premium" onGoSubs={onGoSubs} />;
  }

  const decisionOptions = [
    'Jocul continuă (Fără abatere)',
    'Avantaj acordat',
    'Lovitură liberă directă (Fără cartonaș)',
    'Lovitură liberă directă + Cartonaș Galben (CG)',
    'Lovitură liberă directă + Cartonaș Roșu (CR)',
    'Lovitură liberă indirectă',
    'Lovitură de pedeapsă (Penalty)',
    'Lovitură de pedeapsă + CG / CR',
    'Ofsaid (Lovitură liberă indirectă)',
    'Lovitură de colț / Lovitură de poartă / Margine'
  ];

  function resetForm() {
    setEditingId(null);
    setTitle('');
    setLawNumber('12');
    setVideoUrl('');
    setDescription('');
    setExpectedDecision('Lovitură liberă directă (Fără cartonaș)');
    setExplanation('');
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!isAdmin) return;
    if (!title.trim() || !videoUrl.trim()) return;

    const payload = {
      title: title.trim(),
      lawNumber: Number(lawNumber) || 12,
      videoUrl: videoUrl.trim(),
      description: description.trim(),
      expectedDecision: expectedDecision.trim(),
      explanation: explanation.trim()
    };

    if (editingId) {
      const updated = videos.map(v => (v.id === editingId ? { ...v, ...payload } : v));
      onSave(updated);
      resetForm();
      return;
    }

    const item = {
      id: `vtest-${Date.now()}`,
      ...payload,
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
    setExpectedDecision(item.expectedDecision || 'Lovitură liberă directă (Fără cartonaș)');
    setExplanation(item.explanation || '');
  }

  function handleDelete(id) {
    if (!isAdmin) return;
    onSave(videos.filter(v => v.id !== id));
    if (editingId === id) resetForm();
  }

  function handleUserAnswerSubmit(e, item) {
    e.preventDefault();
    const existing = responses[item.id] || {};
    const chosenDecision =
      draftAnswers[item.id]?.decision ??
      existing.decision ??
      decisionOptions[2];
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
            Exclusiv Premium
          </span>
          <h2 className="font-black text-xl text-slate-900 flex items-center gap-2">
            <PlaySquare className="w-5 h-5 text-[#F5B800]" /> Teste Video
          </h2>
          <p className="text-xs text-slate-600">
            Vizionează fazele direct în pagină, trimite decizia ta regulamentară — rezultatele intră automat în Raportul de Promovare.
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
          <div className="grid sm:grid-cols-2 gap-3">
            <select
              value={expectedDecision}
              onChange={e => setExpectedDecision(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
            >
              {decisionOptions.map(opt => (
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
              decisionOptions[2];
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
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-blue-100 text-blue-800'
                      }`}>
                        {savedResp.isCorrect === true
                          ? 'În raport • Corect'
                          : savedResp.isCorrect === false
                          ? 'În raport • Diferă de barem'
                          : 'Salvat în raport'}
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
                    {decisionOptions.map(opt => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>

                  <input
                    placeholder="Argumentare scurtă (opțional, intră în Raportul de Promovare)..."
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
                    {savedResp ? 'Actualizează Decizia în Raport' : 'Trimite Decizia în Raport'}
                  </button>

                  {savedResp && (savedResp.expectedDecision || savedResp.explanation) && (
                    <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-700 space-y-1">
                      {savedResp.expectedDecision && (
                        <div><strong>Decizie de referință:</strong> {savedResp.expectedDecision}</div>
                      )}
                      {savedResp.explanation && (
                        <div><strong>Explicație:</strong> {savedResp.explanation}</div>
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
