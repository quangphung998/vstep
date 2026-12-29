// Giao diện Luyện Giải Đề Reading & Writing VSTEP B1 (tối ưu iPhone 1 cột & iPad 2 cột, đồng bộ qua appState.examHistory)
(() => {
  let activeExamId = 'exam-1';
  let examMode = 'list'; // 'list' | 'reading' | 'listening' | 'writing' | 'speaking' | 'tips'
  let listFilter = 'all'; // 'all' | 'reading' | 'listening' | 'writing' | 'speaking'
  let activePassageIdx = 0;
  let activeListeningIdx = 0;
  let activeWritingIdx = 0;
  let activeSpeakingIdx = 0;
  let mobilePane = 'passage'; // 'passage' | 'questions' (chỉ dùng trên iPhone / màn nhỏ)
  let readingFontSize = 15; // px (cho phép A- / A+)
  let reviewFilter = 'all'; // 'all' | 'wrong' | 'flagged'

  // Runtime state cho lượt làm hiện tại
  let curSelections = {}; // { [passageId]: { [qNum]: optIdx } }
  let curFlags = {};      // { [passageId]: { [qNum]: true } }
  let curSubmitted = {};  // { [passageId]: true }
  let curOnlyWrong = {};  // { [passageId]: [qNum, ...] }
  let showLisTranscript = {}; // { [qKey]: bool }
  let showSpkSample = {}; // { [key]: bool }

  // Timer
  let examTimerInterval = null;
  let examTimerLeft = 0;
  let examTimerRunning = false;

  // Collapsibles cho Writing
  let showOutline = {};
  let showVocab = {};
  let showSample = {};

  function getExams() {
    return Array.isArray(window.VSTEP_MOCK_EXAMS) ? window.VSTEP_MOCK_EXAMS : [];
  }

  function ensureHistory() {
    if (!appState.examHistory || typeof appState.examHistory !== 'object') {
      appState.examHistory = { reading: {}, listening: {}, writing: {}, speaking: {} };
    }
    if (!appState.examHistory.reading) appState.examHistory.reading = {};
    if (!appState.examHistory.listening) appState.examHistory.listening = {};
    if (!appState.examHistory.writing) appState.examHistory.writing = {};
    if (!appState.examHistory.speaking) appState.examHistory.speaking = {};
  }

  function countWords(text) {
    const t = String(text || '').trim();
    return t ? t.split(/\s+/).length : 0;
  }

  function stopExamTimer() {
    if (examTimerInterval) {
      clearInterval(examTimerInterval);
      examTimerInterval = null;
    }
    examTimerRunning = false;
  }

  function setExamTimer(minutes) {
    stopExamTimer();
    examTimerLeft = minutes * 60;
    updateTimerUI();
  }

  function toggleExamTimer() {
    if (examTimerRunning) {
      stopExamTimer();
      updateTimerUI();
      return;
    }
    if (examTimerLeft <= 0) examTimerLeft = 15 * 60;
    examTimerRunning = true;
    updateTimerUI();
    examTimerInterval = setInterval(() => {
      examTimerLeft--;
      if (examTimerLeft <= 0) {
        stopExamTimer();
        examTimerLeft = 0;
        updateTimerUI();
        if (typeof showToast === 'function') showToast('⏱️ Hết giờ làm bài! Hãy bấm Nộp bài để xem đáp án nhé.', 'info');
        return;
      }
      updateTimerUI();
    }, 1000);
  }

  function updateTimerUI() {
    const el = document.getElementById('exam-timer-val');
    const btn = document.getElementById('exam-timer-btn');
    if (el) el.textContent = formatMMSS(Math.max(0, examTimerLeft));
    if (btn) btn.textContent = examTimerRunning ? 'Tạm dừng' : 'Bắt đầu';
  }

  function scoreBandText(pct) {
    if (pct >= 82.5) return { label: 'C1 (Bậc 5)', cls: 'bg-purple-50 text-purple-700 border-purple-200' };
    if (pct >= 57.5) return { label: 'B2 (Bậc 4)', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
    if (pct >= 40) return { label: 'Đạt B1 (Bậc 3)', cls: 'bg-blue-50 text-blue-700 border-blue-200' };
    return { label: 'Chưa đạt B1', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
  }

  function renderList() {
    ensureHistory();
    const exams = getExams();
    if (!exams.length) {
      return `<div class="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-600">Chưa có dữ liệu đề thi.</div>`;
    }

    const filtered = exams.filter(e => {
      if (listFilter === 'reading') return (e.passages || []).length > 0;
      if (listFilter === 'listening') return (e.listening || []).length > 0;
      if (listFilter === 'writing') return (e.writing || []).length > 0;
      if (listFilter === 'speaking') return (e.speaking || []).length > 0;
      return true;
    });
    const filterTabs = [
      ['all', `Tất cả (${exams.length})`],
      ['reading', `📖 Reading (${exams.filter(e => (e.passages || []).length).length})`],
      ['listening', `🎧 Listening (${exams.filter(e => (e.listening || []).length).length})`],
      ['writing', `✍️ Writing (${exams.filter(e => (e.writing || []).length).length})`],
      ['speaking', `🎤 Speaking (${exams.filter(e => (e.speaking || []).length).length})`]
    ];

    return `
      <div class="space-y-4 animate-fade-in">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
          <div>
            <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">📝 Luyện Giải Đề VSTEP (4 Kỹ Năng)</h2>
            <p class="text-xs text-slate-500 mt-1">Gồm ${exams.length} bộ đề kèm đáp án, giải thích chi tiết, bài mẫu, audio Drive & mẹo nhớ.</p>
          </div>
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap">
            ${filterTabs.map(([id, lbl]) => `<button onclick="window.examSetListFilter('${id}')" class="px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold whitespace-nowrap border transition ${listFilter === id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">${lbl}</button>`).join('')}
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${filtered.map(exam => {
            const passages = exam.passages || [];
            const listenings = exam.listening || [];
            const writings = exam.writing || [];
            const speakings = exam.speaking || [];
            const pDone = passages.filter(p => appState.examHistory.reading[p.id]).length;
            const totalCorrect = passages.reduce((acc, p) => acc + (appState.examHistory.reading[p.id]?.bestCorrect || 0), 0);
            const totalQs = passages.reduce((acc, p) => acc + p.questions.length, 0);
            const lDone = listenings.filter(l => appState.examHistory.listening[l.id]).length;
            const lBest = listenings.reduce((acc, l) => acc + (appState.examHistory.listening[l.id]?.bestCorrect || 0), 0);
            const lTotal = listenings.reduce((acc, l) => acc + l.questions.length, 0);
            const wDone = writings.filter(w => countWords(appState.examHistory.writing[w.id]?.draft || '') >= 30).length;

            const statParts = [];
            if (passages.length) statParts.push(`${pDone}/${passages.length} đọc`);
            if (listenings.length) statParts.push(`${lDone}/${listenings.length} nghe`);
            if (writings.length) statParts.push(`${wDone}/${writings.length} viết`);
            if (speakings.length) statParts.push(`${speakings.length} nói`);

            const btnCount = [listenings.length, passages.length, writings.length, speakings.length].filter(Boolean).length;

            return `
              <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between gap-4">
                <div>
                  <div class="flex items-center justify-between gap-2 mb-2">
                    <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">VSTEP B1</span>
                    <span class="text-[11px] font-bold text-slate-500">${statParts.join(' • ')}</span>
                  </div>
                  <h3 class="text-lg font-extrabold text-slate-900">${escapeHtml(exam.title)}</h3>
                  <p class="text-xs text-slate-600 mt-1 leading-relaxed">${escapeHtml(exam.subtitle)}</p>
                  <div class="mt-3 flex flex-wrap gap-1.5">
                    ${pDone > 0 ? `<div class="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-2.5 py-1">Reading: ${totalCorrect}/${totalQs}</div>` : ''}
                    ${lDone > 0 ? `<div class="text-xs font-bold text-sky-700 bg-sky-50 border border-sky-200 rounded-xl px-2.5 py-1">Listening: ${lBest}/${lTotal}</div>` : ''}
                  </div>
                </div>
                <div class="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
                  ${listenings.length ? `<button onclick="window.examOpen('${exam.id}', 'listening', 0)" class="px-3 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition ${btnCount === 1 ? 'col-span-2' : ''}">🎧 Giải Listening</button>` : ''}
                  ${passages.length ? `<button onclick="window.examOpen('${exam.id}', 'reading', 0)" class="px-3 py-2.5 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition ${btnCount === 1 ? 'col-span-2' : ''}">📖 Giải Reading</button>` : ''}
                  ${writings.length ? `<button onclick="window.examOpen('${exam.id}', 'writing', 0)" class="px-3 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition ${btnCount === 1 ? 'col-span-2' : ''}">✍️ Giải Writing</button>` : ''}
                  ${speakings.length ? `<button onclick="window.examOpen('${exam.id}', 'speaking', 0)" class="px-3 py-2.5 min-h-[44px] rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold transition ${btnCount === 1 ? 'col-span-2' : ''}">🎤 Giải Speaking</button>` : ''}
                  <button onclick="window.examOpen('${exam.id}', 'tips', 0)" class="col-span-2 px-3 py-2 min-h-[40px] rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold transition">💡 Mẹo nhớ hay & Từ vựng tủ</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderReading() {
    ensureHistory();
    const exam = getExams().find(e => e.id === activeExamId) || getExams()[0];
    if (!exam) return renderList();
    const p = exam.passages[activePassageIdx] || exam.passages[0];
    const sel = curSelections[p.id] || {};
    const flags = curFlags[p.id] || {};
    const isSubmitted = !!curSubmitted[p.id];
    const saved = appState.examHistory.reading[p.id];
    const onlyWrongList = curOnlyWrong[p.id] || null;

    const visibleQuestions = onlyWrongList
      ? p.questions.filter(q => onlyWrongList.includes(q.num))
      : p.questions.filter(q => {
          if (!isSubmitted || reviewFilter === 'all') return true;
          if (reviewFilter === 'wrong') return sel[q.num] !== q.answer;
          if (reviewFilter === 'flagged') return !!flags[q.num];
          return true;
        });

    const answeredCount = p.questions.filter(q => sel[q.num] !== undefined).length;
    const correctCount = isSubmitted ? p.questions.reduce((acc, q) => acc + (sel[q.num] === q.answer ? 1 : 0), 0) : 0;
    const pct = p.questions.length ? (correctCount / p.questions.length) * 100 : 0;
    const band = scoreBandText(pct);

    return `
      <div class="space-y-4 animate-fade-in">
        <!-- Thanh điều hướng trên cùng -->
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <button onclick="window.examBackToList()" class="px-3 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">← Danh sách đề</button>
              <span class="text-sm sm:text-base font-extrabold text-slate-900">${escapeHtml(exam.title)} — Reading</span>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <div class="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 min-h-[40px]">
                <span class="text-xs">⏱️</span>
                <span id="exam-timer-val" class="font-mono text-xs sm:text-sm font-bold text-slate-800 w-12 text-center">${formatMMSS(examTimerLeft)}</span>
                <button id="exam-timer-btn" onclick="window.examToggleTimer()" class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">${examTimerRunning ? 'Tạm dừng' : 'Bắt đầu'}</button>
                <button onclick="window.examResetTimer(15)" class="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold" title="Đặt 15 phút">↺</button>
              </div>
              <div class="flex items-center gap-1 bg-slate-100 px-1.5 py-1 rounded-xl border border-slate-200">
                <button onclick="window.examChangeFont(-1)" class="px-2 py-1 text-xs font-bold text-slate-700 hover:bg-white rounded-lg">A-</button>
                <button onclick="window.examChangeFont(1)" class="px-2 py-1 text-xs font-bold text-slate-700 hover:bg-white rounded-lg">A+</button>
              </div>
            </div>
          </div>

          <!-- Chọn Passage 1-4 -->
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap">
            ${exam.passages.map((ps, idx) => {
              const hist = appState.examHistory.reading[ps.id];
              const act = idx === activePassageIdx;
              return `<button onclick="window.examPickPassage(${idx})" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap border transition ${act ? 'bg-indigo-600 text-white border-indigo-600' : hist ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">${escapeHtml(ps.part)}${hist ? ` (${hist.bestCorrect}/${ps.questions.length})` : ''}</button>`;
            }).join('')}
            <button onclick="window.examOpen('${exam.id}', 'tips', 0)" class="px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap bg-amber-50 text-amber-800 border border-amber-200">💡 Mẹo nhớ</button>
          </div>
        </div>

        <!-- Nút chuyển nhanh Bài đọc / Câu hỏi trên iPhone -->
        <div class="grid grid-cols-2 gap-2 lg:hidden">
          <button onclick="window.examSetMobilePane('passage')" class="py-2.5 min-h-[44px] rounded-xl text-xs font-bold border transition ${mobilePane === 'passage' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}">📖 Bài đọc</button>
          <button onclick="window.examSetMobilePane('questions')" class="py-2.5 min-h-[44px] rounded-xl text-xs font-bold border transition ${mobilePane === 'questions' ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'}">📝 Câu hỏi (${answeredCount}/${p.questions.length})</button>
        </div>

        <!-- Bố cục 1 cột (iPhone) / 2 cột song song (iPad ngang & máy tính) -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <!-- Cột trái: Bài đọc -->
          <div class="${mobilePane === 'questions' ? 'hidden lg:block' : ''} bg-white rounded-2xl border border-slate-200 p-5 shadow-sm vstep-sticky-panel lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto">
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-bold">${escapeHtml(p.part)}</span>
              <span class="text-[11px] font-semibold text-slate-500">${escapeHtml(p.level)}</span>
            </div>
            <h3 class="text-lg font-extrabold text-slate-900 mb-3">${escapeHtml(p.title)}</h3>
            <div class="space-y-3 text-slate-800 leading-relaxed" style="font-size:${readingFontSize}px">
              ${p.paragraphs.map(para => `<p>${escapeHtml(para)}</p>`).join('')}
            </div>
            <div class="mt-4 lg:hidden">
              <button onclick="window.examSetMobilePane('questions')" class="w-full py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">Chuyển sang làm câu hỏi (${answeredCount}/${p.questions.length}) →</button>
            </div>
          </div>

          <!-- Cột phải: Câu hỏi -->
          <div class="${mobilePane === 'passage' ? 'hidden lg:block' : ''} space-y-3.5">
            ${isSubmitted ? `
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="text-base font-extrabold text-slate-900">Kết quả: ${correctCount}/${p.questions.length} câu đúng (${((correctCount / p.questions.length) * 10).toFixed(1)}/10)</div>
                    ${saved ? `<div class="text-[11px] text-slate-500">Kỷ lục bài này: ${saved.bestCorrect}/${p.questions.length}</div>` : ''}
                  </div>
                  <span class="px-3 py-1 rounded-full text-xs font-extrabold border ${band.cls}">${band.label}</span>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <button onclick="window.examSetReviewFilter('all')" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${reviewFilter === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">Tất cả</button>
                  <button onclick="window.examSetReviewFilter('wrong')" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${reviewFilter === 'wrong' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-600 border-slate-200'}">Chỉ câu sai (${p.questions.length - correctCount})</button>
                  <button onclick="window.examSetReviewFilter('flagged')" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${reviewFilter === 'flagged' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-200'}">🚩 Đã gắn cờ</button>
                </div>
                <div class="flex flex-wrap gap-2">
                  ${p.questions.length - correctCount > 0 ? `<button onclick="window.examRetryWrong('${p.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold">↺ Chỉ làm lại câu sai</button>` : ''}
                  <button onclick="window.examResetPassage('${p.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Làm lại cả bài</button>
                </div>
              </div>
            ` : ''}

            ${visibleQuestions.length === 0 ? `<div class="bg-white rounded-2xl border border-slate-200 p-5 text-center text-sm text-slate-500">Không có câu hỏi nào trong bộ lọc này.</div>` : ''}

            ${visibleQuestions.map(item => {
              const picked = sel[item.num];
              const flagged = !!flags[item.num];
              return `
                <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div class="flex items-start justify-between gap-2 mb-3">
                    <p class="text-sm font-bold text-slate-900 whitespace-pre-line"><span class="text-indigo-600">Q${item.num}.</span> ${escapeHtml(item.q)}</p>
                    <button type="button" onclick="window.examToggleFlag('${p.id}', ${item.num})" class="shrink-0 px-2 py-1 rounded-lg text-xs font-bold border ${flagged ? 'bg-amber-100 border-amber-400 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-600'}" title="Đánh dấu xem lại">🚩</button>
                  </div>
                  <div class="space-y-2">
                    ${item.options.map((opt, oi) => {
                      const isPicked = picked === oi;
                      const isRight = item.answer === oi;
                      let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-indigo-50 hover:border-indigo-300';
                      if (!isSubmitted && isPicked) cls = 'bg-indigo-600 border-indigo-600 text-white';
                      if (isSubmitted) {
                        if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                        else if (isPicked && !isRight) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                        else cls = 'bg-slate-50 border-slate-200 text-slate-500';
                      }
                      return `<button type="button" ${isSubmitted ? 'disabled' : ''} onclick="window.examSelectOpt('${p.id}', ${item.num}, ${oi})" class="w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium transition ${cls}">
                        <span class="font-bold mr-1.5">${'ABCD'[oi]}.</span>${escapeHtml(opt)}
                      </button>`;
                    }).join('')}
                  </div>
                  ${isSubmitted ? `
                    <div class="mt-3 p-3 rounded-xl border text-xs space-y-1.5 ${picked === item.answer ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-rose-50/70 border-rose-200 text-rose-900'}">
                      <p><b>${picked === item.answer ? '✅ Đúng' : `❌ Sai (Đáp án đúng: ${'ABCD'[item.answer]})`}:</b> ${escapeHtml(item.explain)}</p>
                      ${item.vocab ? `<p class="text-indigo-800 bg-white/80 rounded-lg px-2.5 py-1.5 border border-indigo-100"><b>📚 Từ vựng:</b> ${escapeHtml(item.vocab)}</p>` : ''}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}

            ${!isSubmitted ? `
              <div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                <span class="text-xs font-bold text-slate-600">Đã trả lời: <b>${answeredCount}/${p.questions.length}</b> câu</span>
                <button onclick="window.examSubmitPassage('${p.id}')" class="px-6 py-3 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm">✅ Nộp bài & Xem giải thích</button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function renderWriting() {
    ensureHistory();
    const exam = getExams().find(e => e.id === activeExamId) || getExams()[0];
    if (!exam) return renderList();
    const w = exam.writing[activeWritingIdx] || exam.writing[0];
    const draft = appState.examHistory.writing[w.id]?.draft || '';
    const words = countWords(draft);
    const enough = words >= w.minWords;

    return `
      <div class="space-y-4 animate-fade-in">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <button onclick="window.examBackToList()" class="px-3 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">← Danh sách đề</button>
              <span class="text-sm sm:text-base font-extrabold text-slate-900">${escapeHtml(exam.title)} — Writing</span>
            </div>
            <div class="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 min-h-[40px]">
              <span class="text-xs">⏱️</span>
              <span id="exam-timer-val" class="font-mono text-xs sm:text-sm font-bold text-slate-800 w-12 text-center">${formatMMSS(examTimerLeft)}</span>
              <button id="exam-timer-btn" onclick="window.examToggleTimer()" class="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold">${examTimerRunning ? 'Tạm dừng' : 'Bắt đầu'}</button>
              <button onclick="window.examResetTimer(${w.minutes})" class="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">↺</button>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            ${exam.writing.map((t, idx) => `<button onclick="window.examPickWriting(${idx})" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition ${idx === activeWritingIdx ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">${escapeHtml(t.task)}: ${escapeHtml(t.title)}</button>`).join('')}
            <button onclick="window.examOpen('${exam.id}', 'tips', 0)" class="px-3 py-2 min-h-[40px] rounded-xl text-xs font-bold bg-amber-50 text-amber-800 border border-amber-200">💡 Khung nhớ Writing</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <!-- Cột trái: Đề bài + Gợi ý/Bài mẫu ẩn hiện -->
          <div class="space-y-3">
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <div class="flex items-center gap-2 mb-2">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">${escapeHtml(w.task)} • Tối thiểu ${w.minWords} từ</span>
                <span class="text-[11px] font-semibold text-slate-500">Gợi ý: ${w.minutes} phút</span>
              </div>
              <h3 class="text-base font-extrabold text-slate-900 mb-2">${escapeHtml(w.title)}</h3>
              <div class="text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-200">${escapeHtml(w.prompt)}</div>
            </div>

            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <div class="flex flex-wrap gap-2">
                <button onclick="window.examToggleBox('outline', '${w.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">${showOutline[w.id] ? 'Ẩn dàn ý' : '💡 Dàn ý gợi ý'}</button>
                <button onclick="window.examToggleBox('vocab', '${w.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">${showVocab[w.id] ? 'Ẩn từ vựng' : '📚 Cụm từ ăn điểm'}</button>
                <button onclick="window.examToggleBox('sample', '${w.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold">${showSample[w.id] ? 'Ẩn bài mẫu' : '📄 Bài mẫu & phân tích'}</button>
              </div>

              ${showOutline[w.id] ? `<div class="p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200 text-xs text-slate-800 space-y-1.5 leading-relaxed">${w.outline.map(o => `<p>${escapeHtml(o)}</p>`).join('')}</div>` : ''}
              ${showVocab[w.id] ? `<div class="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 text-xs text-slate-800 space-y-1.5">${w.vocab.map(v => `<p><b>${escapeHtml(v.phrase)}:</b> ${escapeHtml(v.meaning)}</p>`).join('')}</div>` : ''}
              ${showSample[w.id] ? `
                <div class="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-3">
                  <div class="text-xs font-extrabold text-emerald-800 uppercase">Bài mẫu tham khảo (B1–B2)</div>
                  <div class="text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-white p-3.5 rounded-xl border border-emerald-100">${escapeHtml(w.sample)}</div>
                  ${w.analysis ? `<div class="text-xs text-emerald-900 leading-relaxed"><b>Phân tích chấm điểm:</b> ${escapeHtml(w.analysis)}</div>` : ''}
                </div>
              ` : ''}
            </div>
          </div>

          <!-- Cột phải: Ô viết bài -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 vstep-sticky-panel">
            <div class="flex items-center justify-between gap-2">
              <label for="exam-writing-area" class="text-sm font-extrabold text-slate-900">Bài làm của bạn (tự động lưu & đồng bộ)</label>
              <span id="exam-writing-wc" class="text-xs font-bold px-2.5 py-1 rounded-full border ${enough ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}">${words}/${w.minWords} từ ${enough ? '✓' : ''}</span>
            </div>
            <textarea id="exam-writing-area" rows="13" oninput="window.examOnWritingInput('${w.id}', this.value, ${w.minWords})" placeholder="Viết bài tiếng Anh của bạn tại đây..." class="w-full rounded-xl border-2 border-slate-300 focus:border-emerald-500 p-3.5 text-base leading-relaxed outline-none">${escapeHtml(draft)}</textarea>
            <div class="flex flex-wrap gap-2">
              <button onclick="window.examGradeWriting('${w.id}')" class="px-4 py-2.5 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">🤖 Nhờ AI chấm theo 4 tiêu chí VSTEP</button>
              <button onclick="window.examCopyDraft('${w.id}')" class="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Sao chép bài</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderListening() {
    ensureHistory();
    const exam = getExams().find(e => e.id === activeExamId) || getExams()[0];
    const listenings = exam?.listening || [];
    if (!exam || !listenings.length) return renderList();
    const l = listenings[activeListeningIdx] || listenings[0];
    const sel = curSelections[l.id] || {};
    const flags = curFlags[l.id] || {};
    const isSubmitted = !!curSubmitted[l.id];
    const saved = appState.examHistory.listening[l.id];
    const onlyWrongList = curOnlyWrong[l.id] || null;

    const visibleQuestions = onlyWrongList
      ? l.questions.filter(q => onlyWrongList.includes(q.num))
      : l.questions.filter(q => {
          if (!isSubmitted || reviewFilter === 'all') return true;
          if (reviewFilter === 'wrong') return sel[q.num] !== q.answer;
          if (reviewFilter === 'flagged') return !!flags[q.num];
          return true;
        });

    const answeredCount = l.questions.filter(q => sel[q.num] !== undefined).length;
    const correctCount = isSubmitted ? l.questions.reduce((acc, q) => acc + (sel[q.num] === q.answer ? 1 : 0), 0) : 0;
    const pct = l.questions.length ? (correctCount / l.questions.length) * 100 : 0;
    const band = scoreBandText(pct);
    const previewUrl = l.audioDriveId ? `https://drive.google.com/file/d/${l.audioDriveId}/preview` : '';

    return `
      <div class="space-y-4 animate-fade-in">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <button onclick="window.examBackToList()" class="px-3 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">← Danh sách đề</button>
              <span class="text-sm sm:text-base font-extrabold text-slate-900">${escapeHtml(exam.title)} — ${escapeHtml(l.part)}</span>
            </div>
            <div class="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 min-h-[40px]">
              <span class="text-xs">⏱️</span>
              <span id="exam-timer-val" class="font-mono text-xs sm:text-sm font-bold text-slate-800 w-12 text-center">${formatMMSS(examTimerLeft)}</span>
              <button id="exam-timer-btn" onclick="window.examToggleTimer()" class="px-2.5 py-1 rounded-lg bg-sky-600 text-white text-xs font-bold">${examTimerRunning ? 'Tạm dừng' : 'Bắt đầu'}</button>
              <button onclick="window.examResetTimer(10)" class="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 text-xs font-bold">↺</button>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            ${(exam.passages || []).length ? `<button onclick="window.examOpen('${exam.id}', 'reading', 0)" class="px-3 py-2 min-h-[40px] rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">📖 Chuyển sang Reading</button>` : ''}
            <button onclick="window.examOpen('${exam.id}', 'tips', 0)" class="px-3 py-2 min-h-[40px] rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">💡 Mẹo nhớ</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <!-- Cột trái: Trình phát Audio Google Drive -->
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm vstep-sticky-panel space-y-3">
            <div class="flex items-center gap-2">
              <span class="px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 text-[11px] font-bold">${escapeHtml(l.part)}</span>
              <span class="text-[11px] font-semibold text-slate-500">${escapeHtml(l.level)}</span>
            </div>
            <h3 class="text-lg font-extrabold text-slate-900">${escapeHtml(l.title)}</h3>
            <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(l.directions || '')}</p>
            ${previewUrl ? `
              <div class="rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                <iframe src="${previewUrl}" class="w-full h-24 sm:h-28" allow="autoplay" title="Audio Listening"></iframe>
              </div>
              <div class="flex flex-wrap gap-2">
                <a href="${escapeHtml(l.audioUrl)}" target="_blank" rel="noopener" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center gap-1.5">↗ Mở Audio trên Google Drive</a>
              </div>
              <p class="text-[11px] text-slate-500">Mẹo trên iPhone/iPad: Nếu khung phát bên trên chưa lên tiếng, bấm <b>Mở Audio trên Google Drive</b> hoặc nghe lại từng câu bằng nút <b>🔊 Nghe transcript</b> sau khi nộp bài.</p>
            ` : ''}
          </div>

          <!-- Cột phải: Câu hỏi Listening -->
          <div class="space-y-3.5">
            ${isSubmitted ? `
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div class="text-base font-extrabold text-slate-900">Kết quả: ${correctCount}/${l.questions.length} câu đúng (${((correctCount / l.questions.length) * 10).toFixed(1)}/10)</div>
                    ${saved ? `<div class="text-[11px] text-slate-500">Kỷ lục bài này: ${saved.bestCorrect}/${l.questions.length}</div>` : ''}
                  </div>
                  <span class="px-3 py-1 rounded-full text-xs font-extrabold border ${band.cls}">${band.label}</span>
                </div>
                <div class="flex flex-wrap gap-1.5">
                  <button onclick="window.examSetReviewFilter('all')" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${reviewFilter === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">Tất cả</button>
                  <button onclick="window.examSetReviewFilter('wrong')" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${reviewFilter === 'wrong' ? 'bg-rose-600 text-white border-rose-600' : 'bg-white text-slate-600 border-slate-200'}">Chỉ câu sai (${l.questions.length - correctCount})</button>
                  <button onclick="window.examSetReviewFilter('flagged')" class="px-3 py-1.5 rounded-lg text-xs font-bold border ${reviewFilter === 'flagged' ? 'bg-amber-500 text-white border-amber-500' : 'bg-white text-slate-600 border-slate-200'}">🚩 Đã gắn cờ</button>
                </div>
                <div class="flex flex-wrap gap-2">
                  ${l.questions.length - correctCount > 0 ? `<button onclick="window.examRetryWrongLis('${l.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold">↺ Chỉ làm lại câu sai</button>` : ''}
                  <button onclick="window.examResetLis('${l.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Làm lại cả bài</button>
                </div>
              </div>
            ` : ''}

            ${visibleQuestions.map(item => {
              const picked = sel[item.num];
              const flagged = !!flags[item.num];
              const tKey = `${l.id}-${item.num}`;
              const showT = !!showLisTranscript[tKey] || isSubmitted;
              return `
                <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <div class="flex items-start justify-between gap-2 mb-3">
                    <p class="text-sm font-bold text-slate-900"><span class="text-sky-600">Q${item.num}.</span> ${escapeHtml(item.q)}</p>
                    <button type="button" onclick="window.examToggleFlag('${l.id}', ${item.num})" class="shrink-0 px-2 py-1 rounded-lg text-xs font-bold border ${flagged ? 'bg-amber-100 border-amber-400 text-amber-800' : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-amber-600'}">🚩</button>
                  </div>
                  <div class="space-y-2">
                    ${item.options.map((opt, oi) => {
                      const isPicked = picked === oi;
                      const isRight = item.answer === oi;
                      let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-sky-50 hover:border-sky-300';
                      if (!isSubmitted && isPicked) cls = 'bg-sky-600 border-sky-600 text-white';
                      if (isSubmitted) {
                        if (isRight) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                        else if (isPicked && !isRight) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                        else cls = 'bg-slate-50 border-slate-200 text-slate-500';
                      }
                      return `<button type="button" ${isSubmitted ? 'disabled' : ''} onclick="window.examSelectOpt('${l.id}', ${item.num}, ${oi})" class="w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium transition ${cls}">
                        <span class="font-bold mr-1.5">${'ABCD'[oi]}.</span>${escapeHtml(opt)}
                      </button>`;
                    }).join('')}
                  </div>
                  ${item.transcript ? `
                    <div class="mt-2.5 flex flex-wrap gap-2">
                      <button type="button" data-say="${escapeHtml(item.transcript)}" onclick="speakText(this.dataset.say)" class="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold">🔊 Nghe câu này (TTS)</button>
                      ${!isSubmitted ? `<button type="button" onclick="window.examToggleLisTranscript('${tKey}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">${showT ? 'Ẩn transcript' : 'Xem transcript'}</button>` : ''}
                    </div>
                  ` : ''}
                  ${showT && item.transcript ? `<div class="mt-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 italic leading-relaxed">"${escapeHtml(item.transcript)}"</div>` : ''}
                  ${isSubmitted ? `
                    <div class="mt-2.5 p-3 rounded-xl border text-xs ${picked === item.answer ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900' : 'bg-rose-50/70 border-rose-200 text-rose-900'}">
                      <b>${picked === item.answer ? '✅ Đúng' : `❌ Sai (Đáp án đúng: ${'ABCD'[item.answer]})`}:</b> ${escapeHtml(item.explain)}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}

            ${!isSubmitted ? `
              <div class="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-2 shadow-sm">
                <span class="text-xs font-bold text-slate-600">Đã trả lời: <b>${answeredCount}/${l.questions.length}</b> câu</span>
                <button onclick="window.examSubmitListening('${l.id}')" class="px-6 py-3 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold shadow-sm">✅ Nộp bài & Xem đáp án</button>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function renderSpeaking() {
    ensureHistory();
    const exam = getExams().find(e => e.id === activeExamId) || getExams()[0];
    const speakings = exam?.speaking || [];
    if (!exam || !speakings.length) return renderList();
    const s = speakings[activeSpeakingIdx] || speakings[0];
    const noteKey = `${exam.id}-${s.part}`;
    const note = appState.examHistory.speaking[noteKey] || '';
    const sampleVisible = !!showSpkSample[noteKey];

    return `
      <div class="space-y-4 animate-fade-in">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2 flex-wrap">
              <button onclick="window.examBackToList()" class="px-3 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">← Danh sách đề</button>
              <span class="text-sm sm:text-base font-extrabold text-slate-900">${escapeHtml(exam.title)} — Speaking</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 min-h-[40px]">
              <span class="text-xs">⏱️</span>
              <span id="exam-timer-val" class="font-mono text-xs sm:text-sm font-bold text-slate-800 w-12 text-center">${formatMMSS(examTimerLeft)}</span>
              <button id="exam-timer-btn" onclick="window.examToggleTimer()" class="px-2.5 py-1 rounded-lg bg-purple-600 text-white text-xs font-bold">${examTimerRunning ? 'Tạm dừng' : 'Bắt đầu'}</button>
              ${s.prepSec ? `<button onclick="window.examResetTimer(${Math.round(s.prepSec/60)})" class="px-2 py-1 rounded-lg bg-amber-100 text-amber-800 text-[11px] font-bold">CB ${s.prepSec}s</button>` : ''}
              <button onclick="window.examResetTimer(${Math.round(s.talkSec/60)})" class="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 text-[11px] font-bold">Nói ${Math.round(s.talkSec/60)}p</button>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            ${speakings.map((sp, idx) => `<button onclick="window.examPickSpeaking(${idx})" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition ${idx === activeSpeakingIdx ? 'bg-purple-600 text-white border-purple-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">${escapeHtml(sp.part)}</button>`).join('')}
            ${(exam.writing || []).length ? `<button onclick="window.examOpen('${exam.id}', 'writing', 0)" class="px-3 py-2 min-h-[40px] rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">✍️ Writing</button>` : ''}
            <button onclick="window.examOpen('${exam.id}', 'tips', 0)" class="px-3 py-2 min-h-[40px] rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold">💡 Từ vựng tủ</button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <div class="space-y-3">
            <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
              <span class="inline-block px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-bold">${escapeHtml(s.part)} • Gợi ý: ${Math.round(s.talkSec/60)} phút</span>
              <h3 class="text-base sm:text-lg font-extrabold text-slate-900">${escapeHtml(s.title)}</h3>
              ${s.tip ? `<div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed"><b>💡 Mẹo giải:</b> ${escapeHtml(s.tip)}</div>` : ''}
            </div>

            ${s.items && s.items.length ? `
              <div class="space-y-2.5">
                ${s.items.map((it, idx) => {
                  const ik = `${noteKey}-q${idx}`;
                  const open = !!showSpkSample[ik];
                  return `
                    <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2">
                      <p class="text-sm font-bold text-slate-900">${escapeHtml(it.q)}</p>
                      ${it.keywords ? `<p class="text-[11px] font-semibold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-lg inline-block">Từ khóa: ${escapeHtml(it.keywords)}</p>` : ''}
                      <div class="flex flex-wrap gap-2">
                        <button onclick="window.examToggleSpkSample('${ik}')" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">${open ? 'Ẩn câu mẫu' : '📄 Xem câu mẫu'}</button>
                        ${it.answer ? `<button data-say="${escapeHtml(it.answer)}" onclick="speakText(this.dataset.say)" class="px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold">🔊 Nghe mẫu</button>` : ''}
                      </div>
                      ${open && it.answer ? `<p class="text-xs sm:text-sm text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-xl p-3">${escapeHtml(it.answer)}</p>` : ''}
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `
              <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
                <div class="flex flex-wrap gap-2">
                  <button onclick="window.examToggleSpkSample('${noteKey}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-purple-50 text-purple-700 border border-purple-200 text-xs font-bold">${sampleVisible ? 'Ẩn bài nói mẫu' : '📄 Xem bài nói mẫu hoàn chỉnh'}</button>
                  ${s.sample ? `<button data-say="${escapeHtml(s.sample)}" onclick="speakText(this.dataset.say)" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">🔊 Nghe bài mẫu</button>` : ''}
                </div>
                ${sampleVisible && s.sample ? `<div class="text-sm text-slate-800 whitespace-pre-line leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">${escapeHtml(s.sample)}</div>` : ''}
                ${sampleVisible && s.followUp && s.followUp.length ? `
                  <div class="pt-2 border-t border-slate-100 space-y-2">
                    <div class="text-xs font-extrabold text-slate-800">Câu hỏi mở rộng (Follow-up Questions):</div>
                    ${s.followUp.map(fu => `<p class="text-xs text-slate-700 leading-relaxed bg-purple-50/50 border border-purple-100 rounded-xl p-2.5">${escapeHtml(fu)}</p>`).join('')}
                  </div>
                ` : ''}
              </div>
            `}
          </div>

          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 vstep-sticky-panel">
            <label for="exam-spk-note" class="block text-sm font-extrabold text-slate-900">Ghi chú ý chính / Từ khóa của bạn (tự lưu)</label>
            <textarea id="exam-spk-note" rows="10" oninput="window.examOnSpkNote('${noteKey}', this.value)" placeholder="Ghi nhanh 3–4 ý chính, từ nối, ví dụ rồi bấm Bắt đầu để tập nói thành tiếng..." class="w-full rounded-xl border-2 border-slate-300 focus:border-purple-500 p-3.5 text-base leading-relaxed outline-none">${escapeHtml(note)}</textarea>
            <p class="text-[11px] text-slate-500">Mẹo: Tập nói trôi chảy theo đúng khung thời gian, sau đó mới mở bài mẫu để so sánh cách dùng từ nối & collocations.</p>
          </div>
        </div>
      </div>
    `;
  }

  function renderTips() {
    const exam = getExams().find(e => e.id === activeExamId) || getExams()[0];
    if (!exam || !exam.tips) return renderList();
    const t = exam.tips;

    return `
      <div class="space-y-4 animate-fade-in">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2 flex-wrap">
            <button onclick="window.examBackToList()" class="px-3 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">← Danh sách đề</button>
            <span class="text-sm sm:text-base font-extrabold text-slate-900">💡 Mẹo nhớ hay — ${escapeHtml(exam.title)}</span>
          </div>
          <div class="flex flex-wrap gap-2">
            ${(exam.listening || []).length ? `<button onclick="window.examOpen('${exam.id}', 'listening', 0)" class="px-3 py-2 min-h-[40px] rounded-xl bg-sky-600 text-white text-xs font-bold">🎧 Listening</button>` : ''}
            ${(exam.passages || []).length ? `<button onclick="window.examOpen('${exam.id}', 'reading', 0)" class="px-3 py-2 min-h-[40px] rounded-xl bg-indigo-600 text-white text-xs font-bold">📖 Reading</button>` : ''}
            ${(exam.writing || []).length ? `<button onclick="window.examOpen('${exam.id}', 'writing', 0)" class="px-3 py-2 min-h-[40px] rounded-xl bg-emerald-600 text-white text-xs font-bold">✍️ Writing</button>` : ''}
            ${(exam.speaking || []).length ? `<button onclick="window.examOpen('${exam.id}', 'speaking', 0)" class="px-3 py-2 min-h-[40px] rounded-xl bg-purple-600 text-white text-xs font-bold">🎤 Speaking</button>` : ''}
          </div>
        </div>

        ${t.vocabMnemonics.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 class="text-base font-extrabold text-slate-900">1. Mẹo chiết tự & Từ vựng tủ</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${t.vocabMnemonics.map(m => `
                <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
                  <div class="font-extrabold text-indigo-800">${escapeHtml(m.word)} — <span class="text-emerald-700">${escapeHtml(m.meaning)}</span></div>
                  <p class="text-slate-700 leading-relaxed">${escapeHtml(m.trick)}</p>
                  ${m.phrase ? `<p class="text-slate-500 italic">Ghim nhớ: "${escapeHtml(m.phrase)}"</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${t.paraphraseMap.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 class="text-base font-extrabold text-slate-900">2. Bản đồ “Bẫy Paraphrase” (Bài đọc ↔ Đáp án đúng)</h3>
            <div class="space-y-2">
              ${t.paraphraseMap.map(p => `
                <div class="rounded-xl border border-amber-200 bg-amber-50/50 p-3 text-xs space-y-1">
                  <div><b>Trong bài:</b> ${escapeHtml(p.passage)} <span class="mx-1 text-amber-700 font-bold">↔</span> <b>Đáp án đúng:</b> <span class="text-emerald-800 font-semibold">${escapeHtml(p.answer)}</span></div>
                  <p class="text-slate-600">💡 ${escapeHtml(p.tip)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${t.readingFormulas.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2">
            <h3 class="text-base font-extrabold text-slate-900">3. Công thức giải nhanh</h3>
            ${t.readingFormulas.map(r => `<p class="text-xs text-slate-700 leading-relaxed bg-indigo-50/50 border border-indigo-100 rounded-xl p-3">${escapeHtml(r)}</p>`).join('')}
          </div>
        ` : ''}

        ${t.writingFormulas.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-1.5">
            <h3 class="text-base font-extrabold text-slate-900">4. Khung nhớ Writing “1 lần dùng cho nhiều đề”</h3>
            <div class="bg-emerald-50/50 border border-emerald-200 rounded-xl p-3.5 text-xs text-slate-800 space-y-1.5 leading-relaxed">
              ${t.writingFormulas.map(w => `<p>${escapeHtml(w)}</p>`).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  window.renderMockExams = function () {
    if (examMode === 'reading') return renderReading();
    if (examMode === 'listening') return renderListening();
    if (examMode === 'writing') return renderWriting();
    if (examMode === 'speaking') return renderSpeaking();
    if (examMode === 'tips') return renderTips();
    return renderList();
  };

  window.examOpen = (examId, mode, idx = 0) => {
    stopExamTimer();
    activeExamId = examId;
    examMode = mode;
    reviewFilter = 'all';
    if (mode === 'reading') {
      activePassageIdx = idx;
      mobilePane = 'passage';
      examTimerLeft = 15 * 60;
    } else if (mode === 'listening') {
      activeListeningIdx = idx;
      examTimerLeft = 10 * 60;
    } else if (mode === 'speaking') {
      activeSpeakingIdx = idx;
      const exam = getExams().find(e => e.id === examId);
      examTimerLeft = exam?.speaking?.[idx]?.talkSec || 180;
    } else if (mode === 'writing') {
      activeWritingIdx = idx;
      const exam = getExams().find(e => e.id === examId);
      const mins = exam?.writing?.[idx]?.minutes || 20;
      examTimerLeft = mins * 60;
    }
    renderMainContent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.examBackToList = () => {
    stopExamTimer();
    examMode = 'list';
    renderMainContent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.examPickPassage = (idx) => {
    stopExamTimer();
    activePassageIdx = idx;
    reviewFilter = 'all';
    mobilePane = 'passage';
    examTimerLeft = 15 * 60;
    renderMainContent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.examPickWriting = (idx) => {
    stopExamTimer();
    activeWritingIdx = idx;
    const exam = getExams().find(e => e.id === activeExamId);
    examTimerLeft = (exam?.writing?.[idx]?.minutes || 20) * 60;
    renderMainContent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.examSetMobilePane = (pane) => {
    mobilePane = pane;
    renderMainContent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.examChangeFont = (delta) => {
    readingFontSize = Math.min(20, Math.max(13, readingFontSize + delta));
    renderMainContent();
  };

  window.examToggleTimer = toggleExamTimer;
  window.examResetTimer = setExamTimer;

  window.examSelectOpt = (pId, qNum, optIdx) => {
    if (!curSelections[pId]) curSelections[pId] = {};
    curSelections[pId][qNum] = optIdx;
    renderMainContent();
  };

  window.examToggleFlag = (pId, qNum) => {
    if (!curFlags[pId]) curFlags[pId] = {};
    curFlags[pId][qNum] = !curFlags[pId][qNum];
    renderMainContent();
  };

  window.examSubmitPassage = (pId) => {
    ensureHistory();
    stopExamTimer();
    const exam = getExams().find(e => e.id === activeExamId);
    const p = exam?.passages.find(x => x.id === pId);
    if (!p) return;
    const sel = curSelections[pId] || {};
    const correct = p.questions.reduce((acc, q) => acc + (sel[q.num] === q.answer ? 1 : 0), 0);
    const prevBest = appState.examHistory.reading[pId]?.bestCorrect || 0;
    appState.examHistory.reading[pId] = {
      bestCorrect: Math.max(prevBest, correct),
      lastCorrect: correct,
      total: p.questions.length,
      updatedAt: new Date().toISOString()
    };
    curSubmitted[pId] = true;
    curOnlyWrong[pId] = null;
    if (typeof recordStudyActivity === 'function') recordStudyActivity();
    saveState();
    updateProgressUI();
    renderMainContent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.examResetPassage = (pId) => {
    curSelections[pId] = {};
    curSubmitted[pId] = false;
    curOnlyWrong[pId] = null;
    reviewFilter = 'all';
    setExamTimer(15);
    renderMainContent();
  };

  window.examRetryWrong = (pId) => {
    const exam = getExams().find(e => e.id === activeExamId);
    const p = exam?.passages.find(x => x.id === pId);
    if (!p) return;
    const sel = curSelections[pId] || {};
    const wrongNums = p.questions.filter(q => sel[q.num] !== q.answer).map(q => q.num);
    if (!wrongNums.length) return;
    curOnlyWrong[pId] = wrongNums;
    wrongNums.forEach(qn => { if (curSelections[pId]) delete curSelections[pId][qn]; });
    curSubmitted[pId] = false;
    reviewFilter = 'all';
    renderMainContent();
  };

  window.examSetReviewFilter = (f) => {
    reviewFilter = f;
    renderMainContent();
  };

  window.examToggleBox = (kind, id) => {
    if (kind === 'outline') showOutline[id] = !showOutline[id];
    else if (kind === 'vocab') showVocab[id] = !showVocab[id];
    else if (kind === 'sample') showSample[id] = !showSample[id];
    renderMainContent();
  };

  window.examOnWritingInput = (wId, val, minWords) => {
    ensureHistory();
    appState.examHistory.writing[wId] = { draft: val, updatedAt: new Date().toISOString() };
    if (typeof recordStudyActivity === 'function') recordStudyActivity();
    saveState();
    const wc = countWords(val);
    const badge = document.getElementById('exam-writing-wc');
    if (badge) {
      const ok = wc >= minWords;
      badge.textContent = `${wc}/${minWords} từ ${ok ? '✓' : ''}`;
      badge.className = `text-xs font-bold px-2.5 py-1 rounded-full border ${ok ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`;
    }
  };

  window.examCopyDraft = (wId) => {
    ensureHistory();
    const txt = appState.examHistory.writing[wId]?.draft || '';
    navigator.clipboard?.writeText(txt).then(() => showToast('Đã sao chép bài viết!', 'success')).catch(() => showToast('Không sao chép được.', 'error'));
  };

  window.examGradeWriting = (wId) => {
    ensureHistory();
    const exam = getExams().find(e => e.id === activeExamId);
    const w = exam?.writing.find(x => x.id === wId);
    const draft = (appState.examHistory.writing[wId]?.draft || '').trim();
    if (!w) return;
    if (!draft) return showToast('Bạn hãy gõ bài viết trước khi nhờ AI chấm nhé.', 'info');
    const prompt = `Hãy chấm bài viết VSTEP B1 (${w.task}: ${w.title}) theo đúng 4 tiêu chí VSTEP (Task Fulfillment, Organization, Vocabulary, Grammar), ước tính điểm tổng trên thang 10, chỉ ra lỗi ngữ pháp/từ vựng quan trọng và gợi ý sửa từng câu ngắn gọn.\n\nĐề bài:\n${w.prompt}\n\nBài viết của tôi:\n${draft}`;
    if (typeof sendQuickChatMessage === 'function') {
      const panel = document.getElementById('quick-chat-panel');
      if (panel && panel.classList.contains('hidden') && typeof toggleQuickChat === 'function') toggleQuickChat();
      sendQuickChatMessage(prompt);
    }
  };

  window.examToggleLisTranscript = (tKey) => {
    showLisTranscript[tKey] = !showLisTranscript[tKey];
    renderMainContent();
  };

  window.examSubmitListening = (lId) => {
    ensureHistory();
    stopExamTimer();
    const exam = getExams().find(e => e.id === activeExamId);
    const l = (exam?.listening || []).find(x => x.id === lId);
    if (!l) return;
    const sel = curSelections[lId] || {};
    const correct = l.questions.reduce((acc, q) => acc + (sel[q.num] === q.answer ? 1 : 0), 0);
    const prevBest = appState.examHistory.listening[lId]?.bestCorrect || 0;
    appState.examHistory.listening[lId] = {
      bestCorrect: Math.max(prevBest, correct),
      lastCorrect: correct,
      total: l.questions.length,
      updatedAt: new Date().toISOString()
    };
    curSubmitted[lId] = true;
    curOnlyWrong[lId] = null;
    if (typeof recordStudyActivity === 'function') recordStudyActivity();
    saveState();
    updateProgressUI();
    renderMainContent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.examResetLis = (lId) => {
    curSelections[lId] = {};
    curSubmitted[lId] = false;
    curOnlyWrong[lId] = null;
    reviewFilter = 'all';
    setExamTimer(10);
    renderMainContent();
  };

  window.examRetryWrongLis = (lId) => {
    const exam = getExams().find(e => e.id === activeExamId);
    const l = (exam?.listening || []).find(x => x.id === lId);
    if (!l) return;
    const sel = curSelections[lId] || {};
    const wrongNums = l.questions.filter(q => sel[q.num] !== q.answer).map(q => q.num);
    if (!wrongNums.length) return;
    curOnlyWrong[lId] = wrongNums;
    wrongNums.forEach(qn => { if (curSelections[lId]) delete curSelections[lId][qn]; });
    curSubmitted[lId] = false;
    reviewFilter = 'all';
    renderMainContent();
  };

  window.examSetListFilter = (f) => {
    listFilter = f;
    renderMainContent();
  };

  window.examPickSpeaking = (idx) => {
    stopExamTimer();
    activeSpeakingIdx = idx;
    const exam = getExams().find(e => e.id === activeExamId);
    examTimerLeft = exam?.speaking?.[idx]?.talkSec || 180;
    renderMainContent();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.examToggleSpkSample = (key) => {
    showSpkSample[key] = !showSpkSample[key];
    renderMainContent();
  };

  window.examOnSpkNote = (key, val) => {
    ensureHistory();
    appState.examHistory.speaking[key] = val;
    if (typeof recordStudyActivity === 'function') recordStudyActivity();
    saveState();
  };
})();
