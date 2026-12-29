// Giao diện Cẩm Nang Tổng Hợp VSTEP (9 đề): Tìm kiếm nhanh, nghe IPA, sao chép khung câu, checklist tương tác 60s
(() => {
  let csTab = 'vocab'; // 'rl' | 'vocab' | 'task1' | 'task2' | 'speaking' | 'checklist'
  let csQuery = '';
  let csTopicId = 'all';

  function getData() {
    return window.VSTEP_CHEATSHEET || null;
  }

  function ensureChecklistState() {
    if (!appState.vstepChecklist || typeof appState.vstepChecklist !== 'object') {
      appState.vstepChecklist = {};
    }
  }

  function matches(q, ...fields) {
    if (!q) return true;
    const low = q.toLowerCase();
    return fields.some(f => String(f || '').toLowerCase().includes(low));
  }

  function copyBtn(text, label = '📋 Sao chép') {
    const safe = escapeHtml(text).replace(/"/g, '&quot;');
    return `<button type="button" data-copy="${safe}" onclick="window.csCopy(this.dataset.copy)" class="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-700 text-[11px] font-bold transition whitespace-nowrap">${label}</button>`;
  }

  function sayBtn(word) {
    const clean = String(word || '').replace(/\(.*?\)/g, '').split('/')[0].trim();
    const safe = escapeHtml(clean).replace(/"/g, '&quot;');
    return `<button type="button" data-say="${safe}" onclick="speakText(this.dataset.say)" class="px-2.5 py-1.5 min-h-[34px] rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition shrink-0" title="Nghe phát âm">🔊</button>`;
  }

  function renderRL(d, q) {
    return d.readingListening.map(sec => {
      const items = sec.items.filter(it => matches(q, it.word, it.ipa, it.meaning, it.tip));
      if (!items.length) return '';
      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${sec.kind === 'reading' ? 'bg-indigo-50 text-indigo-700' : 'bg-sky-50 text-sky-700'}">${sec.kind === 'reading' ? 'Reading' : 'Listening'}</span>
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">${escapeHtml(sec.title)}</h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            ${items.map(it => `
              <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="font-extrabold text-slate-900">${escapeHtml(it.word)}</div>
                    ${it.ipa ? `<div class="font-mono text-[11px] text-indigo-600">${escapeHtml(it.ipa)}</div>` : ''}
                  </div>
                  ${sayBtn(it.word)}
                </div>
                <div class="font-bold text-emerald-700">${escapeHtml(it.meaning)}</div>
                ${it.tip ? `<p class="text-slate-600 leading-relaxed">💡 ${escapeHtml(it.tip)}</p>` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('') || `<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Không tìm thấy mục nào khớp "${escapeHtml(q)}".</div>`;
  }

  function renderVocab(d, q) {
    const topics = d.vocabTopics || [];
    const activeTopics = csTopicId === 'all' ? topics : topics.filter(t => t.id === csTopicId);
    const cardsHtml = activeTopics.map(t => {
      const items = t.items.filter(it => matches(q, it.word, it.ipa, it.meaning, it.tip, t.title));
      if (!items.length) return '';
      return `
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <h3 class="text-sm sm:text-base font-extrabold text-slate-900">🗂️ ${escapeHtml(t.title)} <span class="text-xs font-bold text-slate-400">(${items.length})</span></h3>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
            ${items.map(it => `
              <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                <div class="flex items-start justify-between gap-2">
                  <div>
                    <div class="font-extrabold text-slate-900">${escapeHtml(it.word)}</div>
                    ${it.ipa ? `<div class="font-mono text-[11px] text-indigo-600">${escapeHtml(it.ipa)}</div>` : ''}
                  </div>
                  ${sayBtn(it.word)}
                </div>
                <div class="font-bold text-emerald-700">${escapeHtml(it.meaning)}</div>
                ${it.tip ? `<p class="text-slate-600 leading-relaxed">${escapeHtml(it.tip)}</p>` : ''}
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="space-y-3">
        <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap">
          <button onclick="window.csPickTopic('all')" class="px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold whitespace-nowrap border transition ${csTopicId === 'all' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">Tất cả 6 chủ đề</button>
          ${topics.map(t => `<button onclick="window.csPickTopic('${t.id}')" class="px-3 py-1.5 min-h-[36px] rounded-full text-xs font-bold whitespace-nowrap border transition ${csTopicId === t.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-600 border-slate-200'}">${escapeHtml(t.title.split(',')[0])}</button>`).join('')}
        </div>
        ${cardsHtml || `<div class="bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Không tìm thấy từ vựng nào khớp "${escapeHtml(q)}".</div>`}
      </div>
    `;
  }

  function renderTask1(d, q) {
    const cmp = d.task1.compare.filter(r => matches(q, r.item, r.formal, r.informal));
    const tpls = d.task1.templates.filter(r => matches(q, r.type, r.template));
    return `
      <div class="space-y-4">
        ${cmp.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">1. Đối chiếu nhanh: Formal vs Informal</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              ${cmp.map(r => `
                <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1.5">
                  <div class="font-extrabold text-slate-900">${escapeHtml(r.item)}</div>
                  <div><span class="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold text-[10px]">FORMAL</span> ${escapeHtml(r.formal)}</div>
                  <div><span class="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">INFORMAL</span> ${escapeHtml(r.informal)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        ${tpls.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">2. Khung câu “tủ” theo 4 dạng thư (chạm để sao chép)</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${tpls.map(t => `
                <div class="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5 text-xs space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-extrabold text-emerald-900">${escapeHtml(t.type)}</span>
                    ${copyBtn(t.template)}
                  </div>
                  <p class="whitespace-pre-line text-slate-800 leading-relaxed">${escapeHtml(t.template)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderTask2(d, q) {
    const fws = d.task2.frameworks.filter(r => matches(q, r.type, r.template));
    const strs = d.task2.structures.filter(r => matches(q, r.formula, r.example, r.effect));
    return `
      <div class="space-y-4">
        ${fws.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">1. Khung Mở – Thân – Kết cho các dạng Essay</h3>
            <div class="space-y-2.5">
              ${fws.map(f => `
                <div class="rounded-xl border border-indigo-200 bg-indigo-50/50 p-3.5 text-xs space-y-2">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-extrabold text-indigo-900">${escapeHtml(f.type)}</span>
                    ${copyBtn(f.template)}
                  </div>
                  <p class="whitespace-pre-line text-slate-800 leading-relaxed">${escapeHtml(f.template)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        ${strs.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">2. 10 Cấu trúc câu phức “ăn điểm” Grammar</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
              ${strs.map(s => `
                <div class="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1.5">
                  <div class="flex items-start justify-between gap-2">
                    <span class="font-extrabold text-indigo-800">#${escapeHtml(s.no)} • ${escapeHtml(s.formula)}</span>
                    ${copyBtn(s.example, '📋')}
                  </div>
                  <p class="text-slate-800 italic leading-relaxed">"${escapeHtml(s.example)}"</p>
                  ${s.effect ? `<p class="text-emerald-700 font-semibold">✨ ${escapeHtml(s.effect)}</p>` : ''}
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderSpeakingCS(d, q) {
    const sp = d.speaking;
    return `
      <div class="space-y-4">
        ${sp.part1.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2">
            <h3 class="text-sm sm:text-base font-extrabold text-purple-800">Part 1 — Công thức A – R – E</h3>
            <div class="bg-purple-50/50 border border-purple-200 rounded-xl p-3.5 text-xs text-slate-800 space-y-1.5 leading-relaxed">
              ${sp.part1.filter(l => matches(q, l)).map(l => `<p>${escapeHtml(l)}</p>`).join('')}
            </div>
          </div>
        ` : ''}
        ${sp.part2Steps.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
            <h3 class="text-sm sm:text-base font-extrabold text-purple-800">Part 2 — Khung “1 CHỌN – 2 BỎ” (3C + B)</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              ${sp.part2Steps.filter(s => matches(q, s.step, s.template)).map(s => `
                <div class="rounded-xl border border-purple-200 bg-purple-50/40 p-3 text-xs space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-extrabold text-purple-900">${escapeHtml(s.step)}</span>
                    ${copyBtn(s.template, '📋')}
                  </div>
                  <p class="whitespace-pre-line text-slate-800 leading-relaxed">${escapeHtml(s.template)}</p>
                </div>
              `).join('')}
            </div>
            ${sp.part2Compare.length ? `
              <div class="pt-2 space-y-2">
                <div class="text-xs font-extrabold text-slate-800">Bảng cụm Khen (+) vs Chê (-) vạn năng:</div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  ${sp.part2Compare.filter(c => matches(q, c.criteria, c.good, c.bad)).map(c => `
                    <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                      <div class="font-extrabold text-slate-900">${escapeHtml(c.criteria)}</div>
                      <p class="text-emerald-700"><b>(+) Khen:</b> ${escapeHtml(c.good)}</p>
                      <p class="text-rose-700"><b>(-) Chê:</b> ${escapeHtml(c.bad)}</p>
                    </div>
                  `).join('')}
                </div>
              </div>
            ` : ''}
          </div>
        ` : ''}
        ${sp.part3.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2">
            <h3 class="text-sm sm:text-base font-extrabold text-purple-800">Part 3 — Khung “1 + 3 + 1”</h3>
            <div class="bg-purple-50/50 border border-purple-200 rounded-xl p-3.5 text-xs text-slate-800 space-y-1.5 leading-relaxed">
              ${sp.part3.filter(l => matches(q, l)).map(l => `<p>${escapeHtml(l)}</p>`).join('')}
            </div>
          </div>
        ` : ''}
        ${sp.followUp.length ? `
          <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-2.5">
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">Xử lý Follow-up Questions</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              ${sp.followUp.filter(f => matches(q, f.type, f.template)).map(f => `
                <div class="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs space-y-1">
                  <div class="font-extrabold text-indigo-800">${escapeHtml(f.type)}</div>
                  <p class="whitespace-pre-line text-slate-700 leading-relaxed">${escapeHtml(f.template)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderChecklist(d) {
    ensureChecklistState();
    const total = d.checklist.reduce((a, s) => a + s.checks.length, 0);
    const checked = d.checklist.reduce((a, s, si) => a + s.checks.filter((_, ci) => appState.vstepChecklist[`${si}-${ci}`]).length, 0);
    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 class="text-sm sm:text-base font-extrabold text-slate-900">✅ Checklist 60 giây trước khi nộp bài thi VSTEP</h3>
            <p class="text-xs text-slate-500">Chạm từng mục để đánh dấu đã soát (tiến độ: <b class="text-emerald-600">${checked}/${total}</b>).</p>
          </div>
          <button onclick="window.csResetChecklist()" class="px-3 py-2 min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">↺ Đặt lại</button>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${d.checklist.map((sec, si) => `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
              <div class="font-extrabold text-sm text-indigo-800">${escapeHtml(sec.skill)}</div>
              <div class="space-y-2">
                ${sec.checks.map((c, ci) => {
                  const key = `${si}-${ci}`;
                  const on = !!appState.vstepChecklist[key];
                  return `
                    <label class="flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition ${on ? 'bg-emerald-50 border-emerald-300 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-800'}">
                      <input type="checkbox" ${on ? 'checked' : ''} onchange="window.csToggleCheck('${key}')" class="mt-0.5 w-4 h-4 accent-emerald-600 shrink-0">
                      <span class="text-xs leading-relaxed ${on ? 'line-through opacity-80' : ''}">${escapeHtml(c)}</span>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  window.renderCheatsheet = function () {
    const d = getData();
    if (!d) return `<div class="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-600">Đang tải cẩm nang tổng hợp...</div>`;

    const tabs = [
      ['vocab', '🗂️ Từ vựng 6 chủ đề'],
      ['rl', '📖 Đọc & Nghe'],
      ['task1', '✉️ Khung Task 1'],
      ['task2', '📝 Khung Task 2'],
      ['speaking', '🎤 Khung Speaking'],
      ['checklist', '✅ Checklist 60s']
    ];

    let body = '';
    if (csTab === 'rl') body = renderRL(d, csQuery);
    else if (csTab === 'vocab') body = renderVocab(d, csQuery);
    else if (csTab === 'task1') body = renderTask1(d, csQuery);
    else if (csTab === 'task2') body = renderTask2(d, csQuery);
    else if (csTab === 'speaking') body = renderSpeakingCS(d, csQuery);
    else body = renderChecklist(d);

    return `
      <div class="space-y-4 animate-fade-in">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">📘 Cẩm Nang Tổng Hợp VSTEP (Từ 9 Đề Thực Chiến)</h2>
              <p class="text-xs text-slate-500 mt-0.5">Tra nhanh từ vựng IPA (có loa 🔊), sao chép khung câu tủ & tick checklist trước khi nộp bài.</p>
            </div>
            ${csTab !== 'checklist' ? `
              <div class="relative w-full md:w-72">
                <input id="cs-search-input" type="search" value="${escapeHtml(csQuery)}" oninput="window.csSearch(this.value)" placeholder="🔍 Tìm từ, nghĩa, cấu trúc..." class="w-full h-10 pl-3.5 pr-8 rounded-xl border border-slate-300 text-base sm:text-xs bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none">
                ${csQuery ? `<button type="button" onclick="window.csSearch('')" class="absolute right-2 top-2 w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold">✕</button>` : ''}
              </div>
            ` : ''}
          </div>
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap">
            ${tabs.map(([id, lbl]) => `<button onclick="window.csSwitchTab('${id}')" class="px-3 py-2 min-h-[38px] rounded-xl text-xs font-bold whitespace-nowrap border transition ${csTab === id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">${lbl}</button>`).join('')}
          </div>
        </div>
        ${body}
      </div>
    `;
  };

  window.csSwitchTab = (t) => { csTab = t; renderMainContent(); };
  window.csPickTopic = (id) => { csTopicId = id; renderMainContent(); };
  window.csSearch = (val) => {
    csQuery = val;
    renderMainContent();
    const el = document.getElementById('cs-search-input');
    if (el) { el.focus(); el.setSelectionRange(val.length, val.length); }
  };
  window.csCopy = (txt) => {
    navigator.clipboard?.writeText(txt).then(() => showToast('📋 Đã sao chép khung câu!', 'success')).catch(() => showToast('Không sao chép được.', 'error'));
  };
  window.csToggleCheck = (key) => {
    ensureChecklistState();
    appState.vstepChecklist[key] = !appState.vstepChecklist[key];
    saveState();
    renderMainContent();
  };
  window.csResetChecklist = () => {
    ensureChecklistState();
    appState.vstepChecklist = {};
    saveState();
    renderMainContent();
  };
  window.openCheatsheetTab = (subTab = 'vocab') => {
    csTab = subTab;
    switchTab('cheatsheet');
  };
})();
