// ĐIỀN 2 DÒNG NÀY (Supabase → Project Settings). Chỉ dùng publishable/anon key, KHÔNG dùng secret key.
// Lưu ý bảo mật: đảm bảo đã bật Row Level Security (RLS) trên bảng `progress` với policy `auth.uid() = user_id`.
const SUPABASE_URL = 'https://rmxvgtekgpnecqwtstfq.supabase.co';
const SUPABASE_KEY = 'sb_publishable_hxjcpWmhMy5K5de3TY9Ifg_L2CKs5ex';

(() => {
const AUTH = 'vstep_sync_auth', META = 'vstep_sync_meta';
const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const stable = v => Array.isArray(v) ? '[' + v.map(stable).join(',') + ']'
  : v && typeof v === 'object' ? '{' + Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => JSON.stringify(k) + ':' + stable(v[k])).join(',') + '}'
  : JSON.stringify(v) ?? 'null';
// API key và tab đang mở giữ riêng trên từng máy
const payload = () => { const { aiApiKey, activeTab, lastDay, ...rest } = appState; return rest; };
let busy = false, timer = null, pendingRemoteRow = null;

function isUserTyping() {
  const el = document.activeElement;
  if (!el) return false;
  const tag = (el.tagName || '').toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
}

const box = document.createElement('div');
box.className = 'max-w-5xl w-full mx-auto px-4 pb-6 text-xs';
document.body.appendChild(box);

function show(msg = '') {
  const auth = read(AUTH);
  const input = 'px-3 py-2.5 rounded-xl border border-slate-300 text-base sm:text-xs bg-white';
  const btn = 'px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold min-h-[40px] sm:min-h-0 transition';
  const btnGhost = 'px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold min-h-[40px] sm:min-h-0 transition';

  const remoteNotice = pendingRemoteRow
    ? `<button id="sync-apply-remote" class="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold">↓ Tải bản mới từ đám mây</button>`
    : '';

  box.innerHTML = !SUPABASE_URL
    ? '<div class="rounded-2xl bg-slate-100 border border-slate-200 px-3.5 py-2.5 text-slate-600">Đồng bộ chưa bật: điền URL và key trong <code>sync.js</code>.</div>'
    : auth
      ? `<div class="rounded-2xl bg-white border border-slate-200 shadow-sm px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2 text-slate-700">
            <span class="inline-flex items-center gap-1 font-bold text-emerald-700">☁️ Đã kết nối</span>
            ${auth.email ? `<span class="text-slate-500">(${escapeHtml(auth.email)})</span>` : ''}
            ${msg ? `<span class="text-slate-500">• ${escapeHtml(msg)}</span>` : ''}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            ${remoteNotice}
            <button id="sync-now" class="${btn}">Đồng bộ ngay</button>
            <button id="sync-out" class="${btnGhost}">Đăng xuất</button>
          </div>
        </div>`
      : `<form id="sync-in" class="rounded-2xl bg-white border border-slate-200 shadow-sm p-3 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2">
          <span class="font-bold text-slate-700 sm:mr-1">☁️ Đồng bộ iPhone / iPad / Máy tính:</span>
          <input name="email" type="email" required autocomplete="email" placeholder="Email" class="${input} flex-1 min-w-[180px]">
          <input name="password" type="password" required autocomplete="current-password" placeholder="Mật khẩu" class="${input} flex-1 min-w-[150px]">
          <button class="${btn}">Đăng nhập đồng bộ</button>
          ${msg ? `<span class="text-rose-600 font-semibold">${escapeHtml(msg)}</span>` : ''}
        </form>`;

  box.querySelector?.('#sync-now')?.addEventListener('click', () => sync(true));
  box.querySelector?.('#sync-apply-remote')?.addEventListener('click', () => {
    if (pendingRemoteRow) applyPull(pendingRemoteRow);
  });
  box.querySelector?.('#sync-out')?.addEventListener('click', () => {
    localStorage.removeItem(AUTH);
    localStorage.removeItem(META);
    pendingRemoteRow = null;
    show();
  });
  box.querySelector?.('#sync-in')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target.elements;
    const email = f.email.value.trim();
    try {
      await login('password', { email, password: f.password.value }, email);
      show('đang đồng bộ...');
      sync(true);
    } catch {
      show('Sai email, mật khẩu hoặc cấu hình.');
    }
  });
}

async function login(grant, body, emailFallback) {
  const prev = read(AUTH);
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(res.status);
  const d = await res.json();
  write(AUTH, {
    access: d.access_token,
    refresh: d.refresh_token,
    email: d.user?.email || emailFallback || prev?.email || ''
  });
}

async function api(query, method = 'GET', body, retried) {
  const auth = read(AUTH);
  const res = await fetch(`${SUPABASE_URL}/rest/v1/progress${query}`, {
    method,
    body: body && JSON.stringify(body),
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${auth.access}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    }
  });
  if (res.status === 401 && !retried) {
    await login('refresh_token', { refresh_token: auth.refresh });
    return api(query, method, body, true);
  }
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

async function push(version) {
  const sent = stable(payload());
  const body = { data: JSON.parse(sent), updated_at: new Date().toISOString() };
  const rows = version
    ? await api(`?updated_at=eq.${encodeURIComponent(version)}`, 'PATCH', body)
    : await api('', 'POST', body);
  if (!rows.length) throw new Error('conflict');
  write(META, { version: rows[0].updated_at, base: sent });
}

function applyPull(row) {
  write(STORAGE_KEY, {
    ...row.data,
    aiApiKey: appState.aiApiKey,
    activeTab: appState.activeTab,
    lastDay: appState.lastDay
  });
  write(META, { version: row.updated_at, base: null });
  pendingRemoteRow = null;
  location.reload();
}

function pull(row, manual = false) {
  // Không tự reload khi người dùng đang gõ trên iPhone/iPad hoặc tab đang ẩn
  if (!manual && (isUserTyping() || document.visibilityState === 'hidden')) {
    pendingRemoteRow = row;
    show('có bản mới trên đám mây (bấm nút vàng để tải)');
    if (typeof showToast === 'function') {
      showToast('☁️ Có dữ liệu mới từ thiết bị khác. Kéo xuống cuối trang để tải.', 'info');
    }
    return;
  }
  applyPull(row);
}

async function sync(manual = false) {
  if (busy || !SUPABASE_URL || !read(AUTH)) return;
  busy = true;
  try {
    saveState();
    const local = stable(payload()), meta = read(META);
    if (meta && meta.base === null) { meta.base = local; write(META, meta); }
    const [row] = await api('?select=data,updated_at');
    const empty = !appState.history?.length && !appState.completedDays.length && !Object.keys(appState.quizScores).length;
    const ask = () => confirm('Dữ liệu trên máy này và trên đám mây khác nhau.\nOK: lấy bản đám mây.\nHủy: giữ bản máy này và ghi đè đám mây.');
    if (!row) {
      await push();
      pendingRemoteRow = null;
    } else {
      const remoteChanged = !meta || row.updated_at !== meta.version;
      const localChanged = !meta || local !== meta.base;
      if (remoteChanged && ((!meta && empty) || !localChanged || ask())) {
        return pull(row, manual);
      }
      if (localChanged) {
        await push(row.updated_at);
        pendingRemoteRow = null;
      }
    }
    show('đã lưu lúc ' + new Date().toLocaleTimeString('vi-VN'));
  } catch (e) {
    show('chưa đồng bộ được (mất mạng, project tạm dừng hoặc cần đăng nhập lại).');
  } finally {
    busy = false;
  }
}

window.onStateSaved = () => {
  if (!busy) {
    clearTimeout(timer);
    timer = setTimeout(() => sync(false), 3000);
  }
};
// iOS/iPadOS Safari dùng pagehide ổn định hơn beforeunload
window.addEventListener('pagehide', () => sync(false));
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') sync(false);
});
window.addEventListener('online', () => sync(false));
window.addEventListener('load', () => { show(); sync(false); });
})();
