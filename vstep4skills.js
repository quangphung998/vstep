// Module luyện 4 kỹ năng chuẩn B1 VSTEP — tối ưu bố cục 1 cột (iPhone) & 2 cột (iPad)
(() => {
  const READING_SETS = [
    {
      id: 'read-1',
      part: 'Part 1 • Thông báo / Email',
      title: 'Changes to the Community Sports Center',
      passage: `Dear Members,

We are pleased to announce that the swimming pool at the Community Sports Center will reopen on Monday, May 18, after three weeks of repairs. The water heating system has been replaced, so the pool will be much warmer during morning sessions.

Please note that from May 18 to May 31, the opening hours for the pool will be 6:00 AM to 8:00 PM instead of the usual 9:00 PM closing time. Members who want to join the free weekend swimming class must register at the front desk at least two days in advance. There is no extra fee for current monthly pass holders.

If you have any questions, please email us at info@communitysport.org or call the reception desk.

Best regards,
Management Team`,
      questions: [
        {
          q: 'Why was the swimming pool closed?',
          options: [
            'To train new swimming coaches',
            'To carry out repairs on the facility',
            'Because there were not enough members',
            'To reduce electricity costs in winter'
          ],
          answer: 1,
          explain: 'Đoạn 1: "after three weeks of repairs" → đóng cửa để sửa chữa.'
        },
        {
          q: 'What will change about the pool hours from May 18 to May 31?',
          options: [
            'It will open later in the morning.',
            'It will be closed on weekends.',
            'It will close one hour earlier than usual.',
            'It will stay open 24 hours a day.'
          ],
          answer: 2,
          explain: 'Đoạn 2: đóng lúc 8:00 PM thay vì 9:00 PM ("instead of the usual 9:00 PM closing time").'
        },
        {
          q: 'How can members join the free weekend swimming class?',
          options: [
            'By paying an extra fee online',
            'By registering at the front desk at least two days before',
            'By bringing a friend who is not a member',
            'By arriving one hour before the pool closes'
          ],
          answer: 1,
          explain: 'Đoạn 2: "must register at the front desk at least two days in advance".'
        }
      ]
    },
    {
      id: 'read-2',
      part: 'Part 2 • Bài đọc ngắn B1',
      title: 'Working from Home: Benefits and Challenges',
      passage: `Over the past few years, working from home has become much more common in many cities. Instead of spending an hour commuting every morning, employees can simply turn on their laptops and start working from their living room. Many people say this saves both time and money, and helps them spend more time with their families.

However, remote work is not always easy. Some workers find it hard to focus at home because of noise, housework, or family interruptions. Others miss talking face-to-face with their colleagues and feel lonely after several days without leaving the house.

To stay productive, experts recommend creating a quiet workspace and keeping a regular schedule. Taking short breaks and meeting coworkers online or in person once a week can also improve motivation and teamwork.`,
      questions: [
        {
          q: 'According to the passage, what is one benefit of working from home?',
          options: [
            'Employees always receive a higher salary.',
            'Workers save time and money on commuting.',
            'People never need to use a laptop.',
            'Offices become completely empty.'
          ],
          answer: 1,
          explain: 'Đoạn 1: "saves both time and money" nhờ không phải đi lại mỗi sáng.'
        },
        {
          q: 'What difficulty is mentioned in the second paragraph?',
          options: [
            'Internet connections are too expensive.',
            'Bosses do not allow short breaks.',
            'It can be difficult to focus and easy to feel lonely.',
            'Colleagues refuse to answer emails.'
          ],
          answer: 2,
          explain: 'Đoạn 2: "find it hard to focus at home" và "feel lonely after several days".'
        },
        {
          q: 'What do experts suggest to stay productive?',
          options: [
            'Working late at night every day',
            'Having a quiet workspace and a regular schedule',
            'Avoiding all online meetings',
            'Moving to a bigger city'
          ],
          answer: 1,
          explain: 'Đoạn 3: "creating a quiet workspace and keeping a regular schedule".'
        }
      ]
    }
  ];

  const LISTENING_SETS = [
    {
      id: 'lis-1',
      part: 'Part 1 • Thông báo ngắn',
      title: 'Train Platform Announcement',
      script: 'Attention passengers. The 9:15 train to Da Nang, originally scheduled to depart from Platform 3, will now leave from Platform 6 due to a technical check. The train is expected to depart 20 minutes late, at 9:35 AM. Passengers who need assistance with heavy luggage may contact our staff near the main entrance. Thank you for your patience.',
      questions: [
        {
          q: 'Which platform will the train to Da Nang leave from now?',
          options: ['Platform 2', 'Platform 3', 'Platform 6', 'Platform 9'],
          answer: 2,
          explain: 'Người thông báo nói: "will now leave from Platform 6".'
        },
        {
          q: 'What time is the train expected to depart?',
          options: ['9:15 AM', '9:20 AM', '9:35 AM', '9:45 AM'],
          answer: 2,
          explain: 'Chuyến tàu trễ 20 phút, khởi hành lúc 9:35 AM.'
        }
      ]
    },
    {
      id: 'lis-2',
      part: 'Part 2 • Hội thoại ngắn',
      title: 'Planning a Weekend Trip',
      script: 'Man: Are you still going to the beach this Saturday, Mai? Woman: Actually, the weather forecast says it will rain heavily on Saturday morning, so my family decided to visit a museum in the city center instead. Man: That sounds like a smart idea. What time are you leaving? Woman: Around ten o clock. We will have lunch at a small restaurant near the museum afterwards.',
      questions: [
        {
          q: 'Why did Mai change her weekend plan?',
          options: [
            'She has to work on Saturday.',
            'The weather forecast predicts heavy rain.',
            'The beach is closed for repairs.',
            'Her car broke down.'
          ],
          answer: 1,
          explain: '"the weather forecast says it will rain heavily on Saturday morning".'
        },
        {
          q: 'Where is Mai’s family going instead?',
          options: [
            'To the mountains',
            'To a shopping mall',
            'To a museum in the city center',
            'To her aunt’s house'
          ],
          answer: 2,
          explain: '"visit a museum in the city center instead".'
        }
      ]
    }
  ];

  const WRITING_TASKS = [
    {
      id: 'task-1',
      label: 'Task 1 • Thư / Email (120 từ)',
      minWords: 120,
      prompt: `Your English-speaking friend, Alex, is going to visit your hometown next month. He asked you for some advice. Write an email to Alex (about 120 words) to:
- say how happy you are about his visit,
- suggest the best way to travel around your city,
- recommend one place to visit and one local dish to try.`,
      outline: `1. Lời chào: Dear Alex, / Hi Alex,
2. Mở đầu (vui mừng): I am so happy to hear that you are coming to...
3. Thân bài (trả lời đủ 3 ý):
   - Di chuyển: The easiest way to get around is by... because...
   - Địa điểm: You should definitely visit..., where you can...
   - Món ăn: Do not miss..., it is delicious and affordable.
4. Kết thư: Let me know if you need any help. Best wishes, [Your Name]`
    },
    {
      id: 'task-2',
      label: 'Task 2 • Bài luận (250 từ)',
      minWords: 250,
      prompt: `Many people today prefer learning English online rather than attending traditional classes. What are the advantages and disadvantages of learning English online? Write an essay of about 250 words. Include reasons and examples from your own experience.`,
      outline: `1. Mở bài (Intro): Giới thiệu xu hướng học tiếng Anh online + nêu bố cục bài viết (ưu & nhược điểm).
2. Thân bài 1 (Advantages):
   - Linh hoạt thời gian và địa điểm (flexible schedule, study at home/on iPad/iPhone).
   - Tiết kiệm chi phí & thời gian đi lại (save money and commuting time).
3. Thân bài 2 (Disadvantages):
   - Dễ mất tập trung (easily distracted by social media / noise at home).
   - Thiếu tương tác trực tiếp (less face-to-face speaking practice).
4. Kết bài (Conclusion): Tóm tắt lại và nêu quan điểm cá nhân (kết hợp cả hai cách hoặc tự quản lý thời gian tốt).`
    }
  ];

  const SPEAKING_TASKS = [
    {
      id: 'spk-1',
      part: 'Part 1 • Social Interaction',
      prepSec: 30,
      talkSec: 90,
      title: 'Daily Routine & Free Time',
      prompts: [
        'What do you usually do in the evening after work or study?',
        'Do you prefer relaxing at home or going out with friends on weekends? Why?',
        'What new skill would you like to learn this year?'
      ],
      hints: 'Gợi ý: Nói trực tiếp câu trả lời → thêm 1 lý do (because...) → thêm 1 ví dụ ngắn (For example, ...).'
    },
    {
      id: 'spk-2',
      part: 'Part 2 • Solution Discussion',
      prepSec: 60,
      talkSec: 120,
      title: 'Choosing a Gift for a Friend',
      prompts: [
        'Your close friend is celebrating their birthday next week. You are considering three gifts: a book, a pair of headphones, or a dinner voucher.',
        'Which one is the best choice? Explain why you choose it and why you do not choose the other two.'
      ],
      hints: 'Khung mẫu: Among the three options, I think ___ is the best choice because... On the other hand, ___ might not be suitable because...'
    },
    {
      id: 'spk-3',
      part: 'Part 3 • Topic Development',
      prepSec: 60,
      talkSec: 180,
      title: 'Benefits of Regular Exercise',
      prompts: [
        'Topic: Regular exercise brings many benefits to our daily life.',
        'Ideas: (1) Better physical health  •  (2) Less stress  •  (3) Better sleep  •  (4) Your own idea.',
        'Follow-up: How can busy people find time to exercise?'
      ],
      hints: 'Khung mẫu: In my opinion, regular exercise is very important. First, ... Second, ... Finally, ... To conclude, ...'
    }
  ];

  // Runtime UI state
  let activeSkill = 'reading'; // 'reading' | 'listening' | 'writing' | 'speaking'
  let activeReadingId = 'read-1';
  let activeListeningId = 'lis-1';
  let activeWritingId = 'task-1';
  let activeSpeakingId = 'spk-1';
  let readingSelections = {};
  let readingSubmitted = {};
  let listeningSelections = {};
  let listeningSubmitted = {};
  let listeningShowScript = {};
  let writingShowOutline = {};
  let spkTimerInterval = null;
  let spkTimerLeft = 0;
  let spkTimerMode = 'idle'; // 'idle' | 'prep' | 'talk'

  function ensureSkillState() {
    if (!appState.vstepWritingDrafts || typeof appState.vstepWritingDrafts !== 'object') {
      appState.vstepWritingDrafts = {};
    }
    if (!appState.vstepSpeakingNotes || typeof appState.vstepSpeakingNotes !== 'object') {
      appState.vstepSpeakingNotes = {};
    }
  }

  function countWords(text) {
    const trimmed = String(text || '').trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }

  function stopSpkTimer() {
    if (spkTimerInterval) {
      clearInterval(spkTimerInterval);
      spkTimerInterval = null;
    }
    spkTimerMode = 'idle';
  }

  function startSpkTimer(mode, seconds) {
    stopSpkTimer();
    spkTimerMode = mode;
    spkTimerLeft = seconds;
    updateSpkTimerDisplay();
    spkTimerInterval = setInterval(() => {
      spkTimerLeft--;
      if (spkTimerLeft <= 0) {
        stopSpkTimer();
        spkTimerLeft = 0;
        updateSpkTimerDisplay();
        if (typeof showToast === 'function') {
          showToast(mode === 'prep' ? '⏱️ Hết giờ chuẩn bị! Bắt đầu nói nhé.' : '⏱️ Hết giờ nói! Rất tốt!', 'success');
        }
        return;
      }
      updateSpkTimerDisplay();
    }, 1000);
  }

  function updateSpkTimerDisplay() {
    const el = document.getElementById('spk-timer-readout');
    const lbl = document.getElementById('spk-timer-label');
    if (el) el.textContent = formatMMSS(Math.max(0, spkTimerLeft));
    if (lbl) {
      lbl.textContent = spkTimerMode === 'prep' ? 'Đang chuẩn bị'
        : spkTimerMode === 'talk' ? 'Đang nói'
        : 'Sẵn sàng';
    }
  }

  function renderMCQList(prefix, setId, questions, selectionsObj, submittedObj) {
    const sel = selectionsObj[setId] || {};
    const done = !!submittedObj[setId];
    const score = done ? questions.reduce((acc, q, idx) => acc + (sel[idx] === q.answer ? 1 : 0), 0) : 0;

    return `
      <div class="space-y-4">
        ${questions.map((item, qIdx) => `
          <div class="rounded-2xl border border-slate-200 bg-white p-4">
            <p class="text-sm font-bold text-slate-900 mb-3">${qIdx + 1}. ${escapeHtml(item.q)}</p>
            <div class="space-y-2">
              ${item.options.map((opt, optIdx) => {
                const picked = sel[qIdx] === optIdx;
                const isCorrect = item.answer === optIdx;
                let cls = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-indigo-50 hover:border-indigo-300';
                if (!done && picked) cls = 'bg-indigo-600 border-indigo-600 text-white';
                if (done) {
                  if (isCorrect) cls = 'bg-emerald-50 border-emerald-500 text-emerald-900';
                  else if (picked && !isCorrect) cls = 'bg-rose-50 border-rose-400 text-rose-900';
                  else cls = 'bg-slate-50 border-slate-200 text-slate-500';
                }
                return `<button type="button" ${done ? 'disabled' : ''} onclick="window.vstepSelectMCQ('${prefix}', '${setId}', ${qIdx}, ${optIdx})" class="w-full text-left px-3.5 py-2.5 min-h-[44px] rounded-xl border text-sm font-medium transition ${cls}">
                  <span class="font-bold mr-1.5">${String.fromCharCode(65 + optIdx)}.</span>${escapeHtml(opt)}
                </button>`;
              }).join('')}
            </div>
            ${done ? `<div class="mt-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900"><b>Giải thích:</b> ${escapeHtml(item.explain)}</div>` : ''}
          </div>
        `).join('')}

        <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
          ${done
            ? `<div class="text-sm font-extrabold text-emerald-700">Kết quả: ${score}/${questions.length} câu đúng</div>
               <button onclick="window.vstepResetMCQ('${prefix}', '${setId}')" class="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold">Làm lại</button>`
            : `<button onclick="window.vstepSubmitMCQ('${prefix}', '${setId}')" class="px-5 py-2.5 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm">Chấm điểm</button>`
          }
        </div>
      </div>
    `;
  }

  function renderReading() {
    const cur = READING_SETS.find(r => r.id === activeReadingId) || READING_SETS[0];
    return `
      <div class="flex flex-wrap gap-2 mb-4">
        ${READING_SETS.map(r => `<button onclick="window.vstepPickReading('${r.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-bold transition ${r.id === cur.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">${escapeHtml(r.part)}</button>`).join('')}
      </div>
      <!-- iPhone: 1 cột | iPad landscape: 2 cột song song đọc đề & trả lời -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-40">
          <div class="text-xs font-bold text-indigo-600 uppercase tracking-wide mb-1">${escapeHtml(cur.part)}</div>
          <h3 class="text-lg font-extrabold text-slate-900 mb-3">${escapeHtml(cur.title)}</h3>
          <div class="text-sm leading-relaxed text-slate-700 whitespace-pre-line">${escapeHtml(cur.passage)}</div>
        </div>
        <div>
          ${renderMCQList('reading', cur.id, cur.questions, readingSelections, readingSubmitted)}
        </div>
      </div>
    `;
  }

  function renderListening() {
    const cur = LISTENING_SETS.find(l => l.id === activeListeningId) || LISTENING_SETS[0];
    const showScript = !!listeningShowScript[cur.id];
    return `
      <div class="flex flex-wrap gap-2 mb-4">
        ${LISTENING_SETS.map(l => `<button onclick="window.vstepPickListening('${l.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-bold transition ${l.id === cur.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">${escapeHtml(l.part)}</button>`).join('')}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-40 space-y-3">
          <div class="text-xs font-bold text-emerald-600 uppercase tracking-wide">${escapeHtml(cur.part)}</div>
          <h3 class="text-lg font-extrabold text-slate-900">${escapeHtml(cur.title)}</h3>
          <p class="text-xs text-slate-500">Mẹo: Nghe trước 1–2 lần rồi mới mở transcript. Bạn có thể chỉnh tốc độ (0.75x / 0.9x / 1.0x) ở thanh phía trên.</p>
          <div class="flex flex-wrap gap-2 pt-1">
            <button onclick="window.vstepPlayListening('${cur.id}')" class="px-4 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold flex items-center gap-2">▶ Nghe bài này</button>
            <button onclick="window.vstepToggleScript('${cur.id}')" class="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">${showScript ? 'Ẩn transcript' : 'Hiện transcript'}</button>
          </div>
          ${showScript ? `<div class="mt-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm leading-relaxed text-slate-700">${escapeHtml(cur.script)}</div>` : ''}
        </div>
        <div>
          ${renderMCQList('listening', cur.id, cur.questions, listeningSelections, listeningSubmitted)}
        </div>
      </div>
    `;
  }

  function renderWriting() {
    ensureSkillState();
    const cur = WRITING_TASKS.find(w => w.id === activeWritingId) || WRITING_TASKS[0];
    const draft = appState.vstepWritingDrafts[cur.id] || '';
    const words = countWords(draft);
    const enough = words >= cur.minWords;
    const showOutline = !!writingShowOutline[cur.id];

    return `
      <div class="flex flex-wrap gap-2 mb-4">
        ${WRITING_TASKS.map(w => `<button onclick="window.vstepPickWriting('${w.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-bold transition ${w.id === cur.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">${escapeHtml(w.label)}</button>`).join('')}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div class="text-xs font-bold text-indigo-600 uppercase tracking-wide">${escapeHtml(cur.label)}</div>
          <div class="text-sm leading-relaxed text-slate-800 whitespace-pre-line font-medium">${escapeHtml(cur.prompt)}</div>
          <button onclick="window.vstepToggleOutline('${cur.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">${showOutline ? 'Ẩn dàn ý mẫu' : '💡 Xem dàn ý mẫu'}</button>
          ${showOutline ? `<pre class="whitespace-pre-wrap text-xs leading-relaxed bg-indigo-50 border border-indigo-200 text-indigo-900 rounded-xl p-3 font-sans">${escapeHtml(cur.outline)}</pre>` : ''}
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div class="flex items-center justify-between gap-2">
            <label for="vstep-writing-area" class="text-sm font-extrabold text-slate-900">Bài viết của bạn</label>
            <span id="vstep-word-count" class="text-xs font-bold px-2.5 py-1 rounded-full ${enough ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}">${words}/${cur.minWords} từ ${enough ? '✓' : ''}</span>
          </div>
          <textarea id="vstep-writing-area" rows="10" oninput="window.vstepOnWritingInput('${cur.id}', this.value)" placeholder="Nhập bài viết tiếng Anh của bạn tại đây (tự động lưu & đồng bộ)..." class="w-full rounded-xl border border-slate-300 p-3 text-base leading-relaxed focus:ring-2 focus:ring-indigo-500 outline-none">${escapeHtml(draft)}</textarea>
          <div class="flex flex-wrap gap-2">
            <button onclick="window.vstepGradeWriting('${cur.id}')" class="px-4 py-2.5 min-h-[44px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold">🤖 Nhờ AI chấm theo tiêu chí VSTEP</button>
            <button onclick="window.vstepCopyWriting('${cur.id}')" class="px-4 py-2.5 min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">Sao chép bài</button>
          </div>
        </div>
      </div>
    `;
  }

  function renderSpeaking() {
    ensureSkillState();
    const cur = SPEAKING_TASKS.find(s => s.id === activeSpeakingId) || SPEAKING_TASKS[0];
    const note = appState.vstepSpeakingNotes[cur.id] || '';
    const displayLeft = spkTimerMode === 'idle' ? cur.talkSec : spkTimerLeft;

    return `
      <div class="flex flex-wrap gap-2 mb-4">
        ${SPEAKING_TASKS.map(s => `<button onclick="window.vstepPickSpeaking('${s.id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl border text-xs font-bold transition ${s.id === cur.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'}">${escapeHtml(s.part)}</button>`).join('')}
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div class="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
          <div class="text-xs font-bold text-indigo-600 uppercase tracking-wide">${escapeHtml(cur.part)}</div>
          <h3 class="text-lg font-extrabold text-slate-900">${escapeHtml(cur.title)}</h3>
          <ul class="space-y-2 text-sm text-slate-800 list-disc pl-5">
            ${cur.prompts.map(p => `<li>${escapeHtml(p)}</li>`).join('')}
          </ul>
          <div class="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">${escapeHtml(cur.hints)}</div>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-3 bg-slate-50 rounded-xl border border-slate-200 p-3.5">
            <div>
              <div id="spk-timer-label" class="text-[11px] font-bold text-slate-500 uppercase">${spkTimerMode === 'prep' ? 'Đang chuẩn bị' : spkTimerMode === 'talk' ? 'Đang nói' : 'Đồng hồ phòng thi'}</div>
              <div id="spk-timer-readout" class="text-2xl font-mono font-extrabold text-slate-900">${formatMMSS(displayLeft)}</div>
            </div>
            <div class="flex flex-wrap gap-2">
              <button onclick="window.vstepStartSpk('prep', ${cur.prepSec})" class="px-3 py-2 min-h-[40px] rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold">Chuẩn bị (${cur.prepSec}s)</button>
              <button onclick="window.vstepStartSpk('talk', ${cur.talkSec})" class="px-3 py-2 min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold">Bắt đầu nói (${Math.round(cur.talkSec / 60 * 10) / 10}p)</button>
              <button onclick="window.vstepStopSpk()" class="px-3 py-2 min-h-[40px] rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold">Dừng</button>
            </div>
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">Ghi chú ý chính / Từ khóa (tự động lưu):</label>
            <textarea rows="6" oninput="window.vstepOnSpeakingNote('${cur.id}', this.value)" placeholder="Ghi nhanh 3–4 ý chính rồi bấm Bắt đầu nói..." class="w-full rounded-xl border border-slate-300 p-3 text-base focus:ring-2 focus:ring-indigo-500 outline-none">${escapeHtml(note)}</textarea>
          </div>
        </div>
      </div>
    `;
  }

  window.renderVstep4Skills = function () {
    const tabs = [
      ['reading', '📖 Reading'],
      ['listening', '🎧 Listening'],
      ['writing', '✍️ Writing'],
      ['speaking', '🎤 Speaking']
    ];
    let body = '';
    if (activeSkill === 'reading') body = renderReading();
    else if (activeSkill === 'listening') body = renderListening();
    else if (activeSkill === 'writing') body = renderWriting();
    else body = renderSpeaking();

    return `
      <div class="animate-fade-in space-y-4">
        <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">🎓 Luyện 4 Kỹ Năng Chuẩn B1 VSTEP</h2>
              <p class="text-xs text-slate-500 mt-0.5">Bố cục tự động: 1 cột gọn trên iPhone • 2 cột song song trên iPad & máy tính.</p>
            </div>
            <div class="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap">
              ${tabs.map(([id, label]) => `<button onclick="window.vstepSwitchSkill('${id}')" class="px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold whitespace-nowrap border transition ${activeSkill === id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'}">${label}</button>`).join('')}
            </div>
          </div>
        </div>
        ${body}
      </div>
    `;
  };

  window.vstepSwitchSkill = (id) => { stopSpkTimer(); activeSkill = id; renderMainContent(); };
  window.vstepPickReading = (id) => { activeReadingId = id; renderMainContent(); };
  window.vstepPickListening = (id) => { activeListeningId = id; renderMainContent(); };
  window.vstepPickWriting = (id) => { activeWritingId = id; renderMainContent(); };
  window.vstepPickSpeaking = (id) => { stopSpkTimer(); activeSpeakingId = id; renderMainContent(); };

  window.vstepSelectMCQ = (prefix, setId, qIdx, optIdx) => {
    const map = prefix === 'reading' ? readingSelections : listeningSelections;
    if (!map[setId]) map[setId] = {};
    map[setId][qIdx] = optIdx;
    renderMainContent();
  };

  window.vstepSubmitMCQ = (prefix, setId) => {
    const sub = prefix === 'reading' ? readingSubmitted : listeningSubmitted;
    sub[setId] = true;
    if (typeof recordStudyActivity === 'function') recordStudyActivity();
    saveState();
    updateProgressUI();
    renderMainContent();
  };

  window.vstepResetMCQ = (prefix, setId) => {
    const sel = prefix === 'reading' ? readingSelections : listeningSelections;
    const sub = prefix === 'reading' ? readingSubmitted : listeningSubmitted;
    delete sel[setId];
    delete sub[setId];
    renderMainContent();
  };

  window.vstepPlayListening = (id) => {
    const cur = LISTENING_SETS.find(l => l.id === id);
    if (cur && typeof speakText === 'function') speakText(cur.script);
  };

  window.vstepToggleScript = (id) => {
    listeningShowScript[id] = !listeningShowScript[id];
    renderMainContent();
  };

  window.vstepToggleOutline = (id) => {
    writingShowOutline[id] = !writingShowOutline[id];
    renderMainContent();
  };

  window.vstepOnWritingInput = (id, val) => {
    ensureSkillState();
    appState.vstepWritingDrafts[id] = val;
    if (typeof recordStudyActivity === 'function') recordStudyActivity();
    saveState();
    const cur = WRITING_TASKS.find(w => w.id === id);
    const words = countWords(val);
    const badge = document.getElementById('vstep-word-count');
    if (badge && cur) {
      const enough = words >= cur.minWords;
      badge.textContent = `${words}/${cur.minWords} từ ${enough ? '✓' : ''}`;
      badge.className = `text-xs font-bold px-2.5 py-1 rounded-full ${enough ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`;
    }
  };

  window.vstepCopyWriting = (id) => {
    ensureSkillState();
    const text = appState.vstepWritingDrafts[id] || '';
    navigator.clipboard?.writeText(text).then(() => showToast('Đã sao chép bài viết!', 'success')).catch(() => showToast('Không sao chép được.', 'error'));
  };

  window.vstepGradeWriting = (id) => {
    ensureSkillState();
    const cur = WRITING_TASKS.find(w => w.id === id);
    const text = (appState.vstepWritingDrafts[id] || '').trim();
    if (!text) return showToast('Bạn hãy nhập bài viết trước khi nhờ AI chấm nhé.', 'info');
    const prompt = `Hãy chấm bài viết B1 VSTEP (${cur.label}) theo đúng 4 tiêu chí VSTEP (Task Fulfillment, Organization, Vocabulary, Grammar), ước tính điểm tổng trên thang 10, chỉ ra lỗi ngữ pháp/từ vựng quan trọng và viết lại phiên bản B1–B2 mượt hơn.\n\nĐề bài:\n${cur.prompt}\n\nBài viết của tôi:\n${text}`;
    if (typeof sendQuickChatMessage === 'function') {
      if (typeof toggleQuickChat === 'function') {
        const panel = document.getElementById('quick-chat-panel');
        if (panel && panel.classList.contains('hidden')) toggleQuickChat();
      }
      sendQuickChatMessage(prompt);
    }
  };

  window.vstepStartSpk = (mode, sec) => startSpkTimer(mode, sec);
  window.vstepStopSpk = () => { stopSpkTimer(); updateSpkTimerDisplay(); };

  window.vstepOnSpeakingNote = (id, val) => {
    ensureSkillState();
    appState.vstepSpeakingNotes[id] = val;
    if (typeof recordStudyActivity === 'function') recordStudyActivity();
    saveState();
  };
})();
