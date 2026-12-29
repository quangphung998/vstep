// Không gian học Mindmap 14 chủ đề VSTEP B1–B2 (5 mô-đun tương tác, tối ưu iPhone & iPad)
(() => {
  let mmSection = 'tree'; // 'tree' | 'image' | 'frames' | 'plan' | 'errors'
  let mmGroupId = 'group_1';
  let mmQuery = '';
  let mmBlurSub = false; // Chế độ Active Recall: Che nhánh con - Nói 60s
  let mmRevealed = {};   // { [branchKey]: true }
  let mmCollapsed = {};  // { [topicId]: bool }
  let mmFrameIdx = 0;
  let mmLightboxSrc = null;

  // Timer 60s / 120s cho Active Recall Speaking
  let mmTimerInt = null;
  let mmTimerLeft = 60;
  let mmTimerRun = false;

  const ICONS = {
    car: '🚗', building: '🏙️', tree: '🌾', home: '🏠',
    heart: '💚', palette: '🎨', plane: '✈️', user: '👤',
    briefcase: '💼', globe: '🌍', cpu: '💻', settings: '⚙️',
    leaf: '🌿', shield: '🛡️'
  };

  function getData() {
    return window.VSTEP_MINDMAP_DATA || null;
  }

  function ensurePlanState() {
    if (!Array.isArray(appState.mindmapPlanDone)) appState.mindmapPlanDone = [];
  }

  function stopTimer() {
    if (mmTimerInt) { clearInterval(mmTimerInt); mmTimerInt = null; }
    mmTimerRun = false;
  }

  function updateTimerDOM() {
    const el = document.getElementById('mm-timer-val');
    const btn = document.getElementById('mm-timer-btn');
    if (el) el.textContent = formatMMSS(Math.max(0, mmTimerLeft));
    if (btn) btn.textContent = mmTimerRun ? 'Dừng' : 'Bắt đầu';
  }

  function matches(q, ...fields) {
    if (!q) return true;
    const low = q.toLowerCase();
    return fields.some(f => String(f || '').toLowerCase().includes(low));
  }

  function renderTree(d) {
    const groups = d.groups || [];
    const curGroup = groups.find(g => g.group_id === mmGroupId) || groups[0];
    if (!curGroup) return '';

    const searchActive = mmQuery.trim().length > 0;
    const topicsToShow = searchActive
      ? groups.flatMap(g => g.topics.map(t => ({ ...t, _group: g }))).filter(t =>
          matches(mmQuery, t.name, t.name_vi, t.sample_sentence,
            ...t.branches.flatMap(b => [b.label, ...b.items.flatMap(i => [i.text, ...(i.sub || [])])]))
        )
      : curGroup.topics.map(t => ({ ...t, _group: curGroup }));

    return `
      <div class="space-y-4">
        <!-- Chọn 4 cụm Mindmap -->
        ${!searchActive ? `
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap">
            ${groups.map(g => {
              const act = g.group_id === curGroup.group_id;
              return `<button onclick="window.mmPickGroup('${g.group_id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap border transition ${act ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">${escapeHtml(g.code)} ${escapeHtml(g.name_vi)}</button>`;
            }).join('')}
          </div>
          ${curGroup.cross_links ? `
            <div class="rounded-2xl bg-indigo-50 border border-indigo-200 px-4 py-3 text-xs text-indigo-900 leading-relaxed">
              <b>🔗 Liên kết nhớ nhanh (${escapeHtml(curGroup.name_en)}):</b> ${escapeHtml(curGroup.cross_links)}
            </div>
          ` : ''}
        ` : `<div class="text-xs font-bold text-slate-500 px-1">Đang tìm "${escapeHtml(mmQuery)}" — ${topicsToShow.length} chủ đề khớp</div>`}

        <!-- Thanh công cụ Active Recall (Che nhánh - Nói 60 giây) -->
        <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-2.5">
          <div class="flex flex-wrap items-center gap-2">
            <button onclick="window.mmToggleBlur()" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition ${mmBlurSub ? 'bg-amber-500 text-white border-amber-500 shadow-sm' : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'}">${mmBlurSub ? '👁 Đang CHE nhánh con (bấm để hiện)' : '🙈 Che nhánh con – Nói 60s'}</button>
            <button onclick="window.mmExpandAll(false)" class="px-3 py-2 min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Mở hết</button>
            <button onclick="window.mmExpandAll(true)" class="px-3 py-2 min-h-[38px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Thu gọn</button>
          </div>
          <div class="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 min-h-[40px]">
            <span class="text-xs">⏱️</span>
            <span id="mm-timer-val" class="font-mono text-xs sm:text-sm font-bold text-slate-800 w-12 text-center">${formatMMSS(mmTimerLeft)}</span>
            <button id="mm-timer-btn" onclick="window.mmToggleTimer()" class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">${mmTimerRun ? 'Dừng' : 'Bắt đầu'}</button>
            <button onclick="window.mmSetTimer(60)" class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-bold">60s</button>
            <button onclick="window.mmSetTimer(120)" class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-[11px] font-bold">120s</button>
          </div>
        </div>

        <!-- Lưới cây Mindmap (iPhone 1 cột / iPad 2 cột) -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          ${topicsToShow.length === 0 ? `<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-6 text-center text-sm text-slate-500">Không tìm thấy chủ đề nào khớp từ khóa.</div>` : ''}
          ${topicsToShow.map(topic => {
            const collapsed = !!mmCollapsed[topic.id];
            const emoji = ICONS[topic.icon] || '📌';
            return `
              <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" style="border-top: 4px solid ${topic.color || '#4f46e5'}">
                <button type="button" onclick="window.mmToggleCollapse('${topic.id}')" class="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition">
                  <div class="flex items-center gap-2.5">
                    <span class="w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0" style="background:${topic.color || '#4f46e5'}1A">${emoji}</span>
                    <div>
                      <div class="text-sm sm:text-base font-extrabold text-slate-900">${String(topic.number).padStart(2, '0')}. ${escapeHtml(topic.name)}</div>
                      <div class="text-xs font-medium text-slate-500">${escapeHtml(topic.name_vi)}</div>
                    </div>
                  </div>
                  <span class="text-xs font-bold text-slate-400">${collapsed ? '▼ Mở' : '▲ Gọn'}</span>
                </button>

                ${!collapsed ? `
                  <div class="px-4 pb-4 space-y-3 border-t border-slate-100 pt-3">
                    ${topic.branches.map((br, bi) => {
                      const bKey = `${topic.id}-b${bi}`;
                      const hidden = mmBlurSub && !mmRevealed[bKey];
                      return `
                        <div class="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
                          <div class="flex items-center justify-between gap-2 mb-1.5">
                            <span class="text-xs font-extrabold uppercase tracking-wide" style="color:${topic.color || '#4f46e5'}">● ${escapeHtml(br.label)}</span>
                            ${mmBlurSub ? `<button type="button" onclick="window.mmToggleReveal('${bKey}')" class="px-2 py-0.5 rounded-lg text-[11px] font-bold bg-white border border-slate-300 text-slate-700">${hidden ? '👁 Xem ý' : '🙈 Ẩn lại'}</button>` : ''}
                          </div>
                          ${hidden
                            ? `<div onclick="window.mmToggleReveal('${bKey}')" class="cursor-pointer rounded-lg bg-slate-200/70 border border-dashed border-slate-300 px-3 py-3 text-center text-xs font-bold text-slate-500">Đã che ${br.items.length} ý — Tự nói trong 60s rồi chạm để kiểm tra!</div>`
                            : `<ul class="space-y-1.5 text-xs text-slate-800">
                                ${br.items.map(it => `
                                  <li class="leading-relaxed">
                                    <span class="font-bold">• ${escapeHtml(it.text)}</span>
                                    ${it.sub && it.sub.length ? `<span class="text-slate-600"> → ${escapeHtml(it.sub.join('; '))}</span>` : ''}
                                  </li>
                                `).join('')}
                              </ul>`
                          }
                        </div>
                      `;
                    }).join('')}

                    ${topic.sample_sentence ? `
                      <div class="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3 text-xs space-y-1.5">
                        <div class="flex items-center justify-between gap-2">
                          <span class="font-extrabold text-emerald-800">✨ Câu mẫu B1–B2</span>
                          <div class="flex gap-1.5">
                            <button type="button" data-say="${escapeHtml(topic.sample_sentence)}" onclick="speakText(this.dataset.say)" class="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-700 font-bold">🔊 Nghe</button>
                            <button type="button" data-copy="${escapeHtml(topic.sample_sentence)}" onclick="window.mmCopy(this.dataset.copy)" class="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-emerald-700 font-bold">📋</button>
                          </div>
                        </div>
                        <p class="text-slate-800 italic leading-relaxed">"${escapeHtml(topic.sample_sentence)}"</p>
                      </div>
                    ` : ''}
                  </div>
                ` : ''}
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderImages(d) {
    const groups = d.groups || [];
    return `
      <div class="space-y-4">
        <div class="text-xs text-slate-500 px-1">Chạm vào bất kỳ sơ đồ nào để <b>phóng to toàn màn hình</b> (rất nét khi xem ngang trên iPad hoặc zoom bằng 2 ngón trên iPhone).</div>
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          ${groups.map(g => `
            <div class="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div class="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-2">
                <div>
                  <div class="text-sm font-extrabold text-slate-900">Sơ đồ ${escapeHtml(g.code)}: ${escapeHtml(g.name_en)}</div>
                  <div class="text-xs text-slate-500">${escapeHtml(g.name_vi)}</div>
                </div>
                <button onclick="window.mmOpenLightbox('${g.image}')" class="px-3 py-1.5 min-h-[36px] rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold whitespace-nowrap">🔍 Phóng to</button>
              </div>
              <button type="button" onclick="window.mmOpenLightbox('${g.image}')" class="block w-full bg-slate-50">
                <img src="${g.image}" alt="${escapeHtml(g.name_en)}" loading="lazy" class="w-full h-auto object-contain">
              </button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  function renderFrames(d) {
    const frames = d.sentence_frames || [];
    const cur = frames[mmFrameIdx] || frames[0];
    if (!cur) return '';
    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <h3 class="text-base font-extrabold text-slate-900">✍️ Trình ghép câu Writing P.E.E.L & Khung câu tủ</h3>
          <div class="flex flex-wrap gap-2">
            ${frames.map((f, i) => `<button onclick="window.mmPickFrame(${i})" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold border transition ${i === mmFrameIdx ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">${escapeHtml(f.category)}</button>`).join('')}
          </div>
        </div>
        <div class="bg-white rounded-2xl border border-indigo-200 p-5 shadow-sm space-y-4">
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-xs font-extrabold text-indigo-700 uppercase">Khung câu mẫu (${escapeHtml(cur.category)})</span>
              <button data-copy="${escapeHtml(cur.template)}" onclick="window.mmCopy(this.dataset.copy)" class="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">📋 Sao chép khung</button>
            </div>
            <div class="rounded-xl bg-indigo-50/70 border border-indigo-200 p-4 text-sm sm:text-base font-bold text-slate-900 leading-relaxed">${escapeHtml(cur.template)}</div>
          </div>
          <div>
            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="text-xs font-extrabold text-emerald-700 uppercase">Ví dụ chuẩn B1–B2</span>
              <button data-say="${escapeHtml(cur.example)}" onclick="speakText(this.dataset.say)" class="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">🔊 Nghe ví dụ</button>
            </div>
            <div class="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4 text-sm text-slate-800 italic leading-relaxed">"${escapeHtml(cur.example)}"</div>
          </div>
        </div>
      </div>
    `;
  }

  function renderPlan(d) {
    ensurePlanState();
    const plan = d.study_plan_7_days || [];
    const doneCount = plan.filter(p => appState.mindmapPlanDone.includes(p.day)).length;
    const pct = plan.length ? Math.round((doneCount / plan.length) * 100) : 0;

    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-base font-extrabold text-slate-900">📅 Lộ trình ôn 14 chủ đề trong 7 ngày</h3>
            <span class="text-xs font-extrabold text-emerald-700">${doneCount}/${plan.length} ngày (${pct}%)</span>
          </div>
          <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div class="h-full bg-gradient-to-r from-indigo-600 to-emerald-500 transition-all duration-300" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${plan.map(item => {
            const done = appState.mindmapPlanDone.includes(item.day);
            return `
              <label class="bg-white rounded-2xl border p-4 shadow-sm flex items-start gap-3 cursor-pointer transition ${done ? 'border-emerald-300 bg-emerald-50/50' : 'border-slate-200 hover:bg-slate-50'}">
                <input type="checkbox" ${done ? 'checked' : ''} onchange="window.mmTogglePlan(${item.day})" class="mt-1 w-5 h-5 accent-emerald-600 shrink-0">
                <div class="space-y-1 flex-1">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="text-sm font-extrabold ${done ? 'text-emerald-800 line-through' : 'text-slate-900'}">Ngày ${item.day} — ${escapeHtml(item.group)}</span>
                    <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">⏱ ${item.duration_min} phút</span>
                  </div>
                  <div class="text-xs font-bold text-indigo-700">${escapeHtml((item.topics || []).join(' • '))}</div>
                  <p class="text-xs text-slate-700 leading-relaxed">${escapeHtml(item.task)}</p>
                </div>
              </label>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderErrors(d) {
    const errs = d.error_corrections || [];
    return `
      <div class="space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 class="text-base font-extrabold text-slate-900">⚠️ Góc “Bẫy lỗi cần tránh” (Sai → Đúng)</h3>
          <p class="text-xs text-slate-500 mt-1">Tổng hợp ${errs.length} lỗi chính tả/ngữ pháp hay mất điểm oan đã hiệu chỉnh từ tài liệu gốc.</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          ${errs.map(e => `
            <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2 text-xs">
              <span class="inline-block px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold text-[10px]">${escapeHtml(e.topic)}</span>
              <div class="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-rose-800 font-semibold">❌ Sai: <span class="line-through">${escapeHtml(e.wrong)}</span></div>
              <div class="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-emerald-800 font-bold">✅ Đúng: ${escapeHtml(e.correct)}</div>
              ${e.note ? `<p class="text-slate-600 leading-relaxed">💡 ${escapeHtml(e.note)}</p>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  window.renderMindmapSpace = function () {
    const d = getData();
    if (!d) return `<div class="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-600">Đang tải Mindmap 14 chủ đề...</div>`;

    const tabs = [
      ['tree', '🌳 Sơ đồ cây'],
      ['image', '🖼️ 4 Ảnh 16:9'],
      ['frames', '✍️ Ghép câu P.E.E.L'],
      ['plan', '📅 Lộ trình 7 ngày'],
      ['errors', '⚠️ Bẫy lỗi']
    ];

    let body = '';
    if (mmSection === 'tree') body = renderTree(d);
    else if (mmSection === 'image') body = renderImages(d);
    else if (mmSection === 'frames') body = renderFrames(d);
    else if (mmSection === 'plan') body = renderPlan(d);
    else body = renderErrors(d);

    const lightbox = mmLightboxSrc ? `
      <div onclick="window.mmCloseLightbox()" class="fixed inset-0 z-50 bg-slate-950/90 flex items-center justify-center p-2 sm:p-6">
        <button onclick="window.mmCloseLightbox()" class="absolute top-4 right-4 px-3.5 py-2 rounded-xl bg-white/90 text-slate-900 text-xs font-extrabold">✕ Đóng</button>
        <img src="${mmLightboxSrc}" onclick="event.stopPropagation()" class="max-w-full max-h-[92vh] rounded-xl object-contain shadow-2xl">
      </div>
    ` : '';

    return `
      <div class="space-y-4 animate-fade-in">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">🧠 Mindmap 14 Chủ Đề Trọng Tâm VSTEP B1–B2</h2>
              <p class="text-xs text-slate-500 mt-0.5">4 cụm sơ đồ • Active Recall che nhánh nói 60s • Khung ghép câu • Lộ trình 7 ngày.</p>
            </div>
            ${mmSection === 'tree' ? `
              <div class="relative w-full md:w-72">
                <input id="mm-search-input" type="search" value="${escapeHtml(mmQuery)}" oninput="window.mmSearch(this.value)" placeholder="🔍 Tìm chủ đề hoặc từ khóa..." class="w-full h-10 pl-3.5 pr-8 rounded-xl border border-slate-300 text-base sm:text-xs bg-slate-50 focus:bg-white focus:border-indigo-500 outline-none">
                ${mmQuery ? `<button type="button" onclick="window.mmSearch('')" class="absolute right-2 top-2 w-6 h-6 rounded-full bg-slate-200 text-slate-600 text-xs font-bold">✕</button>` : ''}
              </div>
            ` : ''}
          </div>
          <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap">
            ${tabs.map(([id, lbl]) => `<button onclick="window.mmSwitchSection('${id}')" class="px-3.5 py-2 min-h-[38px] rounded-xl text-xs font-bold whitespace-nowrap border transition ${mmSection === id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">${lbl}</button>`).join('')}
          </div>
        </div>
        ${body}
        ${lightbox}
      </div>
    `;
  };

  window.mmSwitchSection = (s) => { stopTimer(); mmSection = s; renderMainContent(); };
  window.mmPickGroup = (id) => { mmGroupId = id; mmQuery = ''; renderMainContent(); };
  window.mmSearch = (val) => {
    mmQuery = val;
    renderMainContent();
    const el = document.getElementById('mm-search-input');
    if (el) { el.focus(); el.setSelectionRange(val.length, val.length); }
  };
  window.mmToggleBlur = () => { mmBlurSub = !mmBlurSub; mmRevealed = {}; renderMainContent(); };
  window.mmToggleReveal = (k) => { mmRevealed[k] = !mmRevealed[k]; renderMainContent(); };
  window.mmToggleCollapse = (id) => { mmCollapsed[id] = !mmCollapsed[id]; renderMainContent(); };
  window.mmExpandAll = (collapse) => {
    const d = getData();
    if (!d) return;
    d.groups.forEach(g => g.topics.forEach(t => { mmCollapsed[t.id] = collapse; }));
    renderMainContent();
  };
  window.mmSetTimer = (sec) => { stopTimer(); mmTimerLeft = sec; updateTimerDOM(); };
  window.mmToggleTimer = () => {
    if (mmTimerRun) { stopTimer(); updateTimerDOM(); return; }
    if (mmTimerLeft <= 0) mmTimerLeft = 60;
    mmTimerRun = true;
    updateTimerDOM();
    mmTimerInt = setInterval(() => {
      mmTimerLeft--;
      if (mmTimerLeft <= 0) {
        stopTimer();
        mmTimerLeft = 0;
        updateTimerDOM();
        if (typeof showToast === 'function') showToast('⏱️ Hết giờ nói! Hãy bấm hiện nhánh con để tự kiểm tra nhé.', 'success');
        return;
      }
      updateTimerDOM();
    }, 1000);
  };
  window.mmPickFrame = (i) => { mmFrameIdx = i; renderMainContent(); };
  window.mmTogglePlan = (day) => {
    ensurePlanState();
    const i = appState.mindmapPlanDone.indexOf(day);
    if (i >= 0) appState.mindmapPlanDone.splice(i, 1);
    else { appState.mindmapPlanDone.push(day); if (typeof recordStudyActivity === 'function') recordStudyActivity(); }
    saveState();
    renderMainContent();
  };
  window.mmCopy = (txt) => {
    navigator.clipboard?.writeText(txt).then(() => showToast('📋 Đã sao chép!', 'success')).catch(() => showToast('Không sao chép được.', 'error'));
  };
  window.mmOpenLightbox = (src) => { mmLightboxSrc = src; renderMainContent(); };
  window.mmCloseLightbox = () => { mmLightboxSrc = null; renderMainContent(); };
})();
