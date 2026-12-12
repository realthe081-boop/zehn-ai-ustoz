/* ================= Premium obuna — umumiy modul =================
   Har bir sayt index.html ichida window.PREMIUM_CONFIG ni e'lon qiladi:
   { site:'Z'|'A'|'O', prefix:'zp_', freeIds:[], freeChat:0, unlocks:[],
     paymeLink:'', contact:'', siteName:'' }
   Kod formati: [S][P][6 belgi][2 nazorat] = 10 belgi, masalan Z1ABCDEF??
   S — sayt harfi, P — reja: 1 (30 kun), 3 (90 kun), Y (365 kun).
*/
(function () {
  'use strict';
  if (window.Premium) return;

  const CFG = Object.assign({
    site: 'Z',
    siteName: 'Sayt',
    prefix: 'pr_',
    freeIds: [],
    freeChat: 0,
    unlocks: [],
    paymeLink: '',
    contact: '',
    plans: [
      { id: 'm1', name: '1 oy', days: 30, price: 19000, tag: '' },
      { id: 'm3', name: '3 oy', days: 90, price: 49000, tag: 'Tejamkor' },
      { id: 'y1', name: '1 yil', days: 365, price: 129000, tag: 'Eng foydali' }
    ]
  }, window.PREMIUM_CONFIG || {});

  const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const KEYS = {
    code: CFG.prefix + 'code',
    until: CFG.prefix + 'until',
    plan: CFG.prefix + 'plan',
    day: CFG.prefix + 'day',
    n: CFG.prefix + 'n'
  };
  const DAY = 86400000;

  const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
  const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const money = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const norm = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const planDays = p => p === 30 || p === 90 || p === 365 ? p : 0;
  const planChar = d => d === 30 ? '1' : d === 90 ? '3' : 'Y';
  const planName = d => { const p = CFG.plans.find(x => x.days === d); return p ? p.name : '1 oy'; };

  function chk(body) {
    let h = 7;
    for (let i = 0; i < body.length; i++) h = (h * 33 + ALPHA.indexOf(body[i]) + 1) % 1024;
    return ALPHA[Math.floor(h / 32)] + ALPHA[h % 32];
  }

  function state() {
    const until = +get(KEYS.until, 0) || 0;
    return { on: until > Date.now(), until, days: +get(KEYS.plan, 0) || 0, code: get(KEYS.code, '') || '' };
  }

  function daysLeft() {
    const st = state();
    return st.on ? Math.max(0, Math.ceil((st.until - Date.now()) / DAY)) : 0;
  }

  function isFree(id) { return CFG.freeIds.indexOf(id) >= 0; }

  function today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }

  function chatLeft() {
    if (!CFG.freeChat || state().on) return Infinity;
    const n = get(KEYS.day, '') === today() ? (+get(KEYS.n, 0) || 0) : 0;
    return Math.max(0, CFG.freeChat - n);
  }

  function countChat() {
    if (!CFG.freeChat || state().on) return;
    const n = get(KEYS.day, '') === today() ? (+get(KEYS.n, 0) || 0) : 0;
    set(KEYS.day, today());
    set(KEYS.n, n + 1);
  }

  function activate(raw) {
    const c = norm(raw);
    if (c.length !== 10) return { ok: false, msg: 'Kod 10 ta belgidan iborat. Masalan: Z1AB-CDEF-K7' };
    if (c[0] !== CFG.site) return { ok: false, msg: 'Bu kod boshqa saytga tegishli.' };
    const days = planDays(c[1] === '1' ? 30 : c[1] === '3' ? 90 : c[1] === 'Y' ? 365 : 0);
    if (!days) return { ok: false, msg: 'Kod turi noto\'g\'ri.' };
    if (chk(c.slice(0, 8)) !== c.slice(8)) return { ok: false, msg: 'Kod xato — belgilarni tekshirib qayta kiriting.' };
    const st = state();
    const until = Math.max(Date.now(), st.until || 0) + days * DAY;
    set(KEYS.until, until);
    set(KEYS.plan, days);
    set(KEYS.code, c);
    sync();
    document.dispatchEvent(new CustomEvent('premium:change'));
    return { ok: true, msg: planName(days) + ' faollashtirildi!', until };
  }

  /* ---------- Modal ---------- */
  let modal = null, sel = CFG.plans[0].days;

  function ensure() {
    if (modal) return;
    const style = document.createElement('style');
    style.textContent = [
      '.prm-modal{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:16px;background:rgba(2,6,23,.74);backdrop-filter:blur(5px)}',
      '.prm-modal[hidden]{display:none}',
      '.prm-card{position:relative;width:min(520px,100%);max-height:90vh;overflow:auto;background:#101a33;border:1px solid rgba(148,163,184,.24);border-radius:18px;padding:22px;box-shadow:0 30px 80px rgba(0,0,0,.6);color:#eef3ff}',
      '.prm-card h3{margin:0 0 6px;font-size:21px}',
      '.prm-sub{color:#96a4c2;font-size:14px;line-height:1.55;margin:0 0 14px}',
      '.prm-plans{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}',
      '.prm-plan{border:1px solid rgba(148,163,184,.24);background:rgba(255,255,255,.04);border-radius:12px;padding:12px 8px;color:#eef3ff;text-align:center;cursor:pointer;transition:.15s}',
      '.prm-plan b{display:block;font-size:15px;margin-bottom:4px}',
      '.prm-plan span{font-size:12.5px;color:#96a4c2}',
      '.prm-plan .prm-price{display:block;margin-top:6px;font-size:13px;color:#fbbf24;font-weight:700}',
      '.prm-plan.on{border-color:#f59e0b;background:rgba(245,158,11,.14);box-shadow:0 0 0 1px rgba(245,158,11,.4)}',
      '.prm-ul{margin:0 0 14px;padding-left:20px;color:#d7e4f5;font-size:14px;line-height:1.7}',
      '.prm-label{font-size:12px;letter-spacing:.6px;color:#96a4c2;text-transform:uppercase;margin:14px 0 7px}',
      '.prm-pay{display:flex;flex-direction:column;gap:8px;padding:13px;border-radius:12px;background:rgba(20,184,166,.08);border:1px solid rgba(45,212,191,.3);font-size:14px;line-height:1.55;color:#d7e4f5}',
      '.prm-pay a.btn{display:inline-block;text-align:center;text-decoration:none;background:linear-gradient(135deg,#34d399,#2dd4bf);color:#062a26;font-weight:700;border-radius:11px;padding:11px 14px}',
      '.prm-pay small{color:#96a4c2}',
      '.prm-coderow{display:flex;gap:8px;flex-wrap:wrap}',
      '.prm-coderow input{flex:1;min-width:170px;padding:12px 14px;border-radius:11px;border:1px solid rgba(148,163,184,.24);background:rgba(0,0,0,.3);color:#eef3ff;font-size:15px;letter-spacing:1.5px;text-transform:uppercase;outline:none}',
      '.prm-coderow input:focus{border-color:#14b8a6}',
      '.prm-btn{border:0;border-radius:11px;padding:11px 15px;font-size:14px;font-weight:700;cursor:pointer;background:rgba(255,255,255,.08);color:#eef3ff}',
      '.prm-btn.pri{background:linear-gradient(135deg,#f59e0b,#f97316);color:#221305}',
      '.prm-msg{font-size:13.5px;line-height:1.5;margin:10px 0 0}',
      '.prm-msg.ok{color:#34d399}.prm-msg.no{color:#f87171}',
      '.prm-state{font-size:15px;line-height:1.6;margin:0 0 12px;padding:12px 14px;border-radius:12px;background:rgba(52,211,153,.1);border:1px solid rgba(52,211,153,.35);color:#d1fae5}',
      '.prm-x{position:absolute;right:12px;top:12px;border:0;background:rgba(255,255,255,.07);color:#eef3ff;width:32px;height:32px;border-radius:9px;font-size:14px;cursor:pointer}',
      '@media(max-width:520px){.prm-plans{grid-template-columns:1fr}}'
    ].join('');
    document.head.appendChild(style);

    modal = document.createElement('div');
    modal.className = 'prm-modal';
    modal.id = 'prmModal';
    modal.hidden = true;
    modal.innerHTML = '<div class="prm-card"><button class="prm-x" type="button" aria-label="Yopish">✕</button><div id="prmBody"></div></div>';
    document.body.appendChild(modal);
    modal.querySelector('.prm-x').onclick = close;
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
  }

  function unlockList() {
    return (CFG.unlocks || []).map(u => '<li>' + u + '</li>').join('');
  }

  function payHtml(plan) {
    const price = money(plan.price) + ' so\'m';
    if (CFG.paymeLink) {
      const href = CFG.paymeLink.replace('{amount}', plan.price * 100).replace('{plan}', plan.id);
      return '<div class="prm-pay"><b>To\'lov: ' + price + '</b>' +
        '<a class="btn" href="' + href + '" target="_blank" rel="noopener">💳 Payme orqali to\'lash</a>' +
        '<small>To\'lovdan keyin chekni yuboring — sizga faollashtirish kodi beriladi.</small></div>';
    }
    if (CFG.contact) {
      return '<div class="prm-pay"><b>To\'lov: ' + price + '</b>' +
        '<span>Payme/Click orqali o\'tkazma qiling, chekni yuboring — kod olasiz.</span>' +
        '<b>Bog\'lanish: ' + CFG.contact + '</b></div>';
    }
    return '<div class="prm-pay"><b>To\'lov: ' + price + '</b>' +
      '<span>Onlayn to\'lov hali ulanmagan. Kodni sayt egasidan oling.</span></div>';
  }

  function render() {
    ensure();
    const st = state();
    const body = modal.querySelector('#prmBody');
    const active = st.on
      ? '<div class="prm-state">✅ Premium faol — <b>' + planName(st.days) + '</b>, qoldi <b>' + daysLeft() + ' kun</b>.' +
        (st.code ? '<br><small style="color:#96a4c2">Kod: ' + st.code.slice(0, 2) + '-' + st.code.slice(2, 8) + '-' + st.code.slice(8) + '</small>' : '') + '</div>'
      : '';
    const plan = CFG.plans.find(p => p.days === sel) || CFG.plans[0];
    body.innerHTML =
      '<h3>💎 Premium obuna</h3>' +
      '<p class="prm-sub">' + CFG.siteName + ' — bepul va premium reja. Obuna shu qurilmada saqlanadi.</p>' +
      active +
      '<div class="prm-plans">' + CFG.plans.map(p =>
        '<button type="button" class="prm-plan' + (p.days === sel ? ' on' : '') + '" data-days="' + p.days + '">' +
        '<b>' + p.name + '</b><span>' + (p.tag || '&nbsp;') + '</span>' +
        '<span class="prm-price">' + money(p.price) + ' so\'m</span></button>').join('') + '</div>' +
      '<ul class="prm-ul">' + unlockList() + '</ul>' +
      payHtml(plan) +
      '<div class="prm-label">Kodim bor</div>' +
      '<div class="prm-coderow"><input id="prmCode" maxlength="14" placeholder="Z1AB-CDEF-K7" autocomplete="off">' +
      '<button type="button" class="prm-btn pri" id="prmAct">Faollashtirish</button></div>' +
      '<p class="prm-msg" id="prmMsg"></p>';

    body.querySelectorAll('.prm-plan').forEach(b => {
      b.onclick = () => { sel = +b.dataset.days; render(); };
    });
    body.querySelector('#prmAct').onclick = () => {
      const res = activate(body.querySelector('#prmCode').value);
      const msg = body.querySelector('#prmMsg');
      msg.textContent = res.msg;
      msg.className = 'prm-msg ' + (res.ok ? 'ok' : 'no');
      if (res.ok) {
        setTimeout(() => { render(); }, 900);
        toast(res.msg);
      }
    };
    body.querySelector('#prmCode').addEventListener('keydown', e => {
      if (e.key === 'Enter') body.querySelector('#prmAct').click();
    });
  }

  function toast(msg) {
    const box = document.getElementById('toastBox');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, 3000);
  }

  function open() { render(); modal.hidden = false; }
  function close() { if (modal) modal.hidden = true; }

  function sync() {
    const b = document.getElementById('premBtn');
    if (!b) return;
    const st = state();
    b.textContent = st.on ? '💎 Premium ✓' : '💎 Premium';
    b.title = st.on ? 'Premium faol — ' + daysLeft() + ' kun qoldi' : 'Premium obuna';
  }

  window.Premium = {
    on: () => state().on,
    state,
    daysLeft,
    isFree,
    open,
    close,
    activate,
    chatLeft,
    countChat,
    sync
  };

  document.addEventListener('DOMContentLoaded', () => {
    ensure();
    const b = document.getElementById('premBtn');
    if (b) b.onclick = open;
    sync();
  });
  document.addEventListener('premium:change', sync);
})();
