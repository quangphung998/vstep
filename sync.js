// ĐIỀN 2 DÒNG NÀY (Supabase → Project Settings). Chỉ dùng publishable/anon key, KHÔNG dùng secret key.
const SUPABASE_URL = 'https://rmxvgtekgpnecqwtstfq.supabase.co/rest/v1/';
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
let busy = false, timer = null;

const box = document.createElement('div');
box.className = 'max-w-5xl w-full mx-auto px-4 pb-6 text-xs';
document.body.appendChild(box);
function show(msg = '') {
  const input = 'px-3 py-2 rounded-xl border border-slate-300', btn = 'px-3 py-2 rounded-xl bg-indigo-600 text-white font-bold';
  box.innerHTML = !SUPABASE_URL ? 'Đồng bộ chưa bật: điền URL và key trong sync.js.'
    : read(AUTH) ? `<b>Đồng bộ:</b> ${msg} <button id="sync-now" class="${btn}">Đồng bộ ngay</button> <button id="sync-out" class="${input}">Đăng xuất</button>`
    : `<form id="sync-in" class="flex flex-wrap gap-2"><input name="email" type="email" required placeholder="Email" class="${input}"><input name="password" type="password" required placeholder="Mật khẩu" class="${input}"><button class="${btn}">Đăng nhập để đồng bộ</button><span>${msg}</span></form>`;
  box.querySelector?.('#sync-now')?.addEventListener('click', sync);
  box.querySelector?.('#sync-out')?.addEventListener('click', () => { localStorage.removeItem(AUTH); localStorage.removeItem(META); show(); });
  box.querySelector?.('#sync-in')?.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target.elements;
    try { await login('password', { email: f.email.value, password: f.password.value }); sync(); }
    catch { show('Sai email, mật khẩu hoặc cấu hình.'); }
  });
}

async function login(grant, body) {
  const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=${grant}`, { method: 'POST', headers: { apikey: SUPABASE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  if (!res.ok) throw new Error(res.status);
  const d = await res.json();
  write(AUTH, { access: d.access_token, refresh: d.refresh_token });
}

async function api(query, method = 'GET', body, retried) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/progress${query}`, { method, body: body && JSON.stringify(body),
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${read(AUTH).access}`, 'Content-Type': 'application/json', Prefer: 'return=representation' } });
  if (res.status === 401 && !retried) { await login('refresh_token', { refresh_token: read(AUTH).refresh }); return api(query, method, body, true); }
  if (!res.ok) throw new Error(res.status);
  return res.json();
}

async function push(version) {
  const sent = stable(payload());
  const body = { data: JSON.parse(sent), updated_at: new Date().toISOString() };
  const rows = version ? await api(`?updated_at=eq.${encodeURIComponent(version)}`, 'PATCH', body) : await api('', 'POST', body);
  if (!rows.length) throw new Error('conflict'); // máy khác vừa ghi, lần đồng bộ sau sẽ hỏi lại
  write(META, { version: rows[0].updated_at, base: sent });
}

function pull(row) {
  write(STORAGE_KEY, { ...row.data, aiApiKey: appState.aiApiKey, activeTab: appState.activeTab, lastDay: appState.lastDay });
  write(META, { version: row.updated_at, base: null });
  location.reload();
}

async function sync() {
  if (busy || !SUPABASE_URL || !read(AUTH)) return;
  busy = true;
  try {
    saveState();
    const local = stable(payload()), meta = read(META);
    if (meta && meta.base === null) { meta.base = local; write(META, meta); }
    const [row] = await api('?select=data,updated_at');
    const empty = !appState.history?.length && !appState.completedDays.length && !Object.keys(appState.quizScores).length;
    const ask = () => confirm('Dữ liệu trên máy này và trên đám mây khác nhau.\nOK: lấy bản đám mây.\nHủy: giữ bản máy này và ghi đè đám mây.');
    if (!row) await push();
    else {
      const remoteChanged = !meta || row.updated_at !== meta.version;
      const localChanged = !meta || local !== meta.base;
      if (remoteChanged && ((!meta && empty) || !localChanged || ask())) return pull(row);
      if (localChanged) await push(row.updated_at);
    }
    show('đã lưu lúc ' + new Date().toLocaleTimeString('vi-VN'));
  } catch (e) {
    show('chưa đồng bộ được (mất mạng, project tạm dừng hoặc cần đăng nhập lại).');
  } finally {
    busy = false;
  }
}

window.onStateSaved = () => { if (!busy) { clearTimeout(timer); timer = setTimeout(sync, 3000); } };
document.addEventListener('visibilitychange', sync);
window.addEventListener('online', sync);
window.addEventListener('load', () => { show(); sync(); });
})();
