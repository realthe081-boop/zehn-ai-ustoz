/* ================= Zehn O'yinlari — yadro ================= */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtTime = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

const GAMES = [];
function reg(g) { GAMES.push(g); }

const LS = {
  get(k, d) { try { const v = localStorage.getItem('zo_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('zo_' + k, JSON.stringify(v)); } catch (e) { } }
};

function getBest(id) { return LS.get('best_' + id, 0) || 0; }
function setBest(id, v) { LS.set('best_' + id, v); }

/* ---------- Ovoz ---------- */
let soundOn = LS.get('sound', true);
let actx = null;
function sfx(name) {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime;
    const tone = (f, at, dur, type = 'sine', vol = .12) => {
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + at);
      g.gain.exponentialRampToValueAtTime(vol, t + at + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + at + dur);
      o.connect(g); g.connect(actx.destination);
      o.start(t + at); o.stop(t + at + dur + .02);
    };
    switch (name) {
      case 'tap': tone(520, 0, .06, 'triangle', .09); break;
      case 'flip': tone(420, 0, .08, 'sine', .1); tone(620, .06, .09, 'sine', .08); break;
      case 'ok': tone(660, 0, .09, 'sine', .12); tone(880, .08, .14, 'sine', .12); break;
      case 'no': tone(200, 0, .18, 'sawtooth', .1); tone(150, .12, .2, 'sawtooth', .08); break;
      case 'win': [523, 659, 784, 1046].forEach((f, i) => tone(f, i * .1, .22, 'triangle', .12)); break;
      case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, i * .12, .26, 'triangle', .1)); break;
      case 'pop': tone(700, 0, .05, 'square', .06); break;
      case 'level': [523, 784, 1046].forEach((f, i) => tone(f, i * .07, .18, 'sine', .1)); break;
    }
  } catch (e) { }
}

/* ---------- Toast / modal ---------- */
const modal = $('#modal'), modalCard = $('#modalCard'), modalBody = $('#modalBody'), modalX = $('#modalX');
let modalLock = false;

function openModal(html, { wide = false, lock = false } = {}) {
  modalBody.innerHTML = html;
  modalCard.classList.toggle('wide', wide);
  modalLock = lock;
  modalX.style.display = lock ? 'none' : '';
  modal.hidden = false;
  return modalCard;
}
function closeModal() {
  modal.hidden = true;
  modalBody.innerHTML = '';
  modalLock = false;
}
function toast(msg, ms = 1900) {
  const box = $('#toastBox');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, ms);
}

/* ---------- O'yin sessiyasi ---------- */
let activeGame = null;
let timers = [], intervals = [], rafStops = [], exits = [];

/* Dars taymeri "yumshoq qulfi": vaqt tugamaguncha ichkaridan chiqib bo'lmaydi */
let studyLock = null;
function setStudyLock(until, msg) {
  studyLock = until && until > Date.now() ? { until, msg: msg || "Dars tugamaguncha chiqib bo'lmaydi ⏳" } : null;
  try { if (studyLock) LS.set('studyLock', studyLock); else localStorage.removeItem('zo_studyLock'); } catch (e) { }
}
function studyLocked() { return !!(studyLock && Date.now() < studyLock.until); }
function studyLockLeft() { return studyLock ? Math.max(0, studyLock.until - Date.now()) : 0; }

function clearSession() {
  timers.forEach(t => clearTimeout(t));
  intervals.forEach(t => clearInterval(t));
  rafStops.forEach(fn => { try { fn(); } catch (e) { } });
  timers = []; intervals = []; rafStops = [];
  exits.forEach(fn => { try { fn(); } catch (e) { } });
  exits = [];
}

function apiFor(g) {
  return {
    timer(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; },
    every(fn, ms) { const id = setInterval(fn, ms); intervals.push(id); return id; },
    raf(fn) {
      let id, running = true;
      const loop = t => { if (!running) return; id = requestAnimationFrame(loop); fn(t); };
      id = requestAnimationFrame(loop);
      const stop = () => { running = false; cancelAnimationFrame(id); };
      rafStops.push(stop);
      return stop;
    },
    onExit(fn) { exits.push(fn); },
    score(v) { const b = getBest(g.id); if (v > b) { setBest(g.id, v); toast('🏆 Yangi rekord: ' + v); } },
    sub(t) { $('#gSub').textContent = t || ''; },
    toast, sfx,
    modal: openModal, closeModal,
    end(opts) {
      const win = opts.win;
      openModal(`<div class="end-center">
        <span class="end-emoji">${opts.emoji || (win ? '🏆' : '💡')}</span>
        <h3 style="margin-right:0">${esc(opts.title || (win ? 'Barakalla!' : "O'yin tugadi"))}</h3>
        <p>${opts.text || ''}</p>
        ${opts.extra || ''}
        <div class="end-btns">
          <button class="btn primary" id="endAgain">↻ Yana o'ynash</button>
          <button class="btn" id="endHome">🏠 Bosh sahifa</button>
        </div>
      </div>`);
      $('#endAgain').onclick = () => { closeModal(); openGame(g.id); };
      $('#endHome').onclick = () => { closeModal(); goHome(); };
    }
  };
}

function gameLocked() { return false; }

function openGame(id) {
  const g = GAMES.find(x => x.id === id);
  if (!g) return;
  closeModal();
  clearSession();
  activeGame = g;
  $('#home').hidden = true;
  $('#gameView').hidden = false;
  $('#gIcon').textContent = g.icon;
  $('#gTitle').textContent = g.name;
  $('#gSub').textContent = g.cat;
  const stage = $('#stage');
  stage.innerHTML = '';
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });

  const played = LS.get('played', []);
  if (!played.includes(id)) { played.push(id); LS.set('played', played); renderStats(); }

  try { g.init(stage, apiFor(g)); }
  catch (err) {
    console.error(err);
    stage.innerHTML = '<div class="center"><p class="bad-t">Xatolik yuz berdi: ' + esc(err.message) + '</p><button class="btn" id="errHome">Bosh sahifa</button></div>';
    $('#errHome') && ($('#errHome').onclick = goHome);
  }
}

function goHome() {
  if (studyLocked()) {
    sfx('no');
    const left = fmtTime(studyLockLeft());
    toast(`⏳ Dars tugamaguncha chiqib bo'lmaydi. Qoldi: ${left}`);
    return;
  }
  closeModal();
  clearSession();
  activeGame = null;
  $('#gameView').hidden = true;
  $('#home').hidden = false;
  window.scrollTo(0, 0);
}

/* ---------- Bosh sahifa ---------- */
const CATS = ['Hammasi', 'Ustoz', 'Doska', 'Mantiq', 'Bilim', 'Ingliz tili', 'Zehn', 'Xotira', 'Arkada'];
let curCat = 'Hammasi', curQuery = '';

function renderStats() {
  const played = LS.get('played', []);
  $('#statGames').textContent = GAMES.length;
  $('#statPlayed').textContent = played.length;
  $('#statBest').textContent = GAMES.filter(g => getBest(g.id) > 0).length;
}

function renderGames() {
  const grid = $('#gameGrid');
  const q = curQuery.trim().toLowerCase();
  const list = GAMES.filter(g =>
    (curCat === 'Hammasi' || g.cat === curCat) &&
    (!q || (g.name + ' ' + g.desc + ' ' + g.cat).toLowerCase().includes(q))
  );
  $('#emptyNote').hidden = list.length > 0;
  grid.innerHTML = list.map(g => {
    const b = getBest(g.id);
    return `<button class="gcard" data-id="${g.id}">
      <span class="gi">${g.icon}</span>
      <h3>${esc(g.name)}</h3>
      <p>${esc(g.desc)}</p>
      <span class="meta"><span class="cat">${g.cat}</span><span class="best">${b > 0 ? '🏆 ' + b : '▶ O\'ynash'}</span></span>
    </button>`;
  }).join('');
}

function initHome() {
  const cats = $('#cats');
  cats.innerHTML = CATS.map(c => `<button class="chip${c === curCat ? ' active' : ''}" data-cat="${c}">${c}</button>`).join('');
  cats.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    curCat = b.dataset.cat;
    $$('.chip', cats).forEach(x => x.classList.toggle('active', x === b));
    renderGames(); sfx('tap');
  });
  $('#searchInput').addEventListener('input', e => { curQuery = e.target.value; renderGames(); });
  $('#gameGrid').addEventListener('click', e => {
    const c = e.target.closest('.gcard'); if (!c) return;
    sfx('tap');
    openGame(c.dataset.id);
  });
  $('#logoBtn').onclick = goHome;
  $('#backBtn').onclick = goHome;
  $('#restartBtn').onclick = () => { if (activeGame) openGame(activeGame.id); };
  $('#howBtn').onclick = () => {
    if (!activeGame) return;
    openModal(`<h3>${activeGame.icon} ${esc(activeGame.name)} — qanday o'ynaladi</h3>
      <ul>${activeGame.how.map(h => `<li>${h}</li>`).join('')}</ul>
      <p class="muted" style="font-size:13px">Maslahat: qiyinchilikni o'yin ichida o'zgartirishingiz mumkin.</p>`);
  };
  $('#soundBtn').onclick = () => {
    soundOn = !soundOn; LS.set('sound', soundOn);
    $('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
    if (soundOn) sfx('ok');
  };
  $('#soundBtn').textContent = soundOn ? '🔊' : '🔇';
  $('#helpBtn').onclick = () => openModal(`<h3>ℹ️ Qanday ishlaydi</h3>
    <p>Bu — 44 ta bo'limli sayt. Hamma bo'limlar bepul va internetsiz ham ishlaydi.</p>
    <ul>
      <li><b>O'yin tanlash</b> — kartochkani bosing yoki qidiruvdan toping.</li>
      <li><b>Qoidalar</b> — har o'yinda yuqoridagi «📖 Qoidalar» tugmasi bor.</li>
      <li><b>AI Ustoz</b> — ingliz tili va boshqa fanlardan AI o'qituvchi, video darslar va dars taymeri. Buning uchun internet va Gemini kaliti kerak.</li>
      <li><b>Botlar</b> — odamga o'xshab o'ynaydi: himoya qiladi, reja tuzadi. Qiyinchilikni o'zingiz tanlaysiz.</li>
      <li><b>Do'st bilan</b> — shaxmat, shashka, X/O kabi doska o'yinlarida bitta qurilmada ikki kishi o'ynaydi.</li>
      <li><b>Rekordlar</b> — shu qurilmada saqlanadi, internetga yuborilmaydi.</li>
    </ul>
    <p class="muted" style="font-size:13px">Eslatma: haqiqiy internetdagi boshqa odam bilan o'ynash uchun server kerak. Bu yerda botlar va bitta qurilmadagi 2 o'yinchi bor.</p>`);
  $('#nameInput').value = LS.get('name', '');
  $('#nameInput').addEventListener('input', e => LS.set('name', e.target.value.trim()));
  $('#randomBtn').onclick = () => {
    if (!GAMES.length) return;
    const pool = GAMES.filter(g => g.id !== (activeGame && activeGame.id));
    openGame(pick(pool).id);
  };
}

/* ---------- Global hodisalar ---------- */
modal.addEventListener('click', e => {
  if (modalLock) return;
  if (e.target === modal) closeModal();
});
modalX.onclick = () => { if (!modalLock) closeModal(); };
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !modal.hidden && !modalLock) closeModal();
});
if ('serviceWorker' in navigator) { /* file:// da kerak emas */ }

document.addEventListener('DOMContentLoaded', () => {
  applyBrand();
  const savedLock = LS.get('studyLock', null);
  if (savedLock && savedLock.until > Date.now()) studyLock = savedLock;
  else { try { localStorage.removeItem('zo_studyLock'); } catch (e) { } }
  initHome();
  renderStats();
  renderGames();
});
