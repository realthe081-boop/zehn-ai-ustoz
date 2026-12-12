/* ================= Mantiq o'yinlari ================= */
(function () {
  'use strict';

  /* ---------- Sudoku ---------- */
  function sdkOk(b, i, n) {
    const r = (i / 9) | 0, c = i % 9;
    for (let k = 0; k < 9; k++) {
      if (k !== c && b[r * 9 + k] === n) return false;
      if (k !== r && b[k * 9 + c] === n) return false;
    }
    const br = 3 * ((r / 3) | 0), bc = 3 * ((c / 3) | 0);
    for (let dr = 0; dr < 3; dr++) for (let dc = 0; dc < 3; dc++) {
      const j = (br + dr) * 9 + bc + dc;
      if (j !== i && b[j] === n) return false;
    }
    return true;
  }
  function sdkFill(b) {
    const i = b.indexOf(0);
    if (i < 0) return true;
    for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
      if (sdkOk(b, i, n)) { b[i] = n; if (sdkFill(b)) return true; b[i] = 0; }
    }
    return false;
  }
  function makeSudoku(blanks) {
    const sol = new Array(81).fill(0);
    sdkFill(sol);
    const p = sol.slice();
    const idx = shuffle(Array.from({ length: 81 }, (_, i) => i));
    for (let k = 0; k < blanks; k++) p[idx[k]] = 0;
    return { sol, p };
  }

  reg({
    id: 'sudoku', name: 'Sudoku', icon: '🔢', cat: 'Mantiq',
    desc: "9x9 katakni to'ldiring: har qatorda 1-9 takrorlanmasin.",
    how: [
      "Bo'sh katakni bosing, keyin pastdagi raqamni tanlang.",
      "Har bir qator, ustun va 3x3 kvadratda 1 dan 9 gacha raqamlar bir marta bo'lishi kerak.",
      "Xato raqam qizil bo'lib ko'rinadi — o'chirib qayta qo'ying.",
      "Darajani tanlang: Oson / O'rta / Qiyin.",
      "Vaqt ketadi, lekin bu shoshilish emas — mantiq muhim."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="sStatus">To'ldiring: 0/81</div>
          <div class="seg" id="sDiff">
            <button data-n="36" class="active">Oson</button>
            <button data-n="48">O'rta</button>
            <button data-n="56">Qiyin</button>
          </div>
          <div class="score-pill" id="sTime">⏱ 0:00</div>
        </div>
        <div class="center">
          <div class="sdk-grid" id="sGrid"></div>
          <div class="numpad" id="sPad"></div>
          <p class="hint">Katakni tanlang → raqam bosing. ⌫ — o'chirish.</p>
        </div>`;
      let sol, board, fixed, sel = -1, done = false, sec = 0;
      const gridEl = $('#sGrid', stage);

      function newGame(blanks) {
        const q = makeSudoku(blanks);
        sol = q.sol; board = q.p.slice();
        fixed = board.map(v => v > 0);
        sel = -1; done = false; sec = 0;
        $('#sTime', stage).textContent = '⏱ 0:00';
        render(); api.sub('Vaqt ketmoqda');
      }
      function render() {
        let filled = 0;
        let html = '';
        for (let i = 0; i < 81; i++) {
          const r = (i / 9) | 0, c = i % 9;
          const v = board[i];
          if (v) filled++;
          let cls = 'sdk-cell';
          if (fixed[i]) cls += ' fixed';
          if (i === sel) cls += ' sel';
          if ((c === 2 || c === 5)) cls += ' br';
          if ((r === 2 || r === 5)) cls += ' bb';
          if (!fixed[i] && v && v !== sol[i]) cls += ' bad';
          html += `<button type="button" class="${cls}" data-i="${i}">${v || ''}</button>`;
        }
        gridEl.innerHTML = html;
        $('#sStatus', stage).textContent = `To'ldiring: ${filled}/81`;
      }
      function win() {
        done = true;
        api.sfx('win');
        api.score(Math.max(10, 2000 - sec * 3));
        api.end({ win: true, emoji: '🏆', title: 'Sudoku yechildi!', text: `Vaqt: ${fmtTime(sec * 1000)}. Zo'r mantiq!` });
      }
      gridEl.addEventListener('click', e => {
        const c = e.target.closest('.sdk-cell');
        if (!c || done) return;
        sel = +c.dataset.i;
        api.sfx('tap');
        render();
      });
      $('#sPad', stage).innerHTML =
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="num-btn" data-n="${n}">${n}</button>`).join('') +
        `<button class="num-btn" data-n="0">⌫</button>`;
      $('#sPad', stage).addEventListener('click', e => {
        const btn = e.target.closest('.num-btn');
        if (!btn || done) return;
        if (sel < 0) { api.toast('Avval katakni tanlang'); return; }
        if (fixed[sel]) { api.toast('Bu katak berilgan — o‘zgartirilmaydi'); return; }
        const n = +btn.dataset.n;
        board[sel] = n;
        if (n && n !== sol[sel]) { api.sfx('no'); }
        else api.sfx('pop');
        render();
        if (board.every((v, i) => v && v === sol[i])) win();
      });
      $('#sDiff', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        $$('#sDiff button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap');
        newGame(+btn.dataset.n);
      });
      api.every(() => {
        if (done) return;
        sec++;
        $('#sTime', stage).textContent = '⏱ ' + fmtTime(sec * 1000);
      }, 1000);
      newGame(36);
    }
  });

  /* ---------- 2048 ---------- */
  reg({
    id: 'g2048', name: '2048', icon: '🧮', cat: 'Mantiq',
    desc: "Bir xil sonlarni qo'shib, 2048 ga yeting.",
    how: [
      "Strelka tugmalari yoki ekrandagi yo'nalish tugmalari bilan kataklarni suring.",
      "Bir xil ikki son qo'shilib, ikkilangan son hosil qiladi (2+2=4).",
      "Har yurishdan keyin yangi 2 yoki 4 paydo bo'ladi.",
      "2048 ga yetsangiz — g'alaba! Undan keyin ham o'ynash mumkin.",
      "Doska to'lib qolsa va yurish bo'lmasa — o'yin tugaydi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Ball <b id="gScore">0</b></span>
            <span class="score-pill">Rekord <b id="gBest">${getBest('g2048')}</b></span>
          </div>
          <button class="btn sm" id="gRestart">↻ Yangi o'yin</button>
        </div>
        <div class="center">
          <div class="g2048" id="gBoard"></div>
          <div class="dpad">
            <button class="up" data-d="up">▲</button>
            <button class="left" data-d="left">◀</button>
            <button class="down" data-d="down">▼</button>
            <button class="right" data-d="right">▶</button>
          </div>
          <p class="hint">Klaviatura strelkalari yoki tugmalar. Telefonda barmog'ingiz bilan suring.</p>
        </div>`;
      let b, score, done, won;
      const boardEl = $('#gBoard', stage);

      function addTile() {
        const empty = [];
        for (let i = 0; i < 16; i++) if (!b[i]) empty.push(i);
        if (!empty.length) return;
        b[pick(empty)] = Math.random() < .9 ? 2 : 4;
      }
      function reset() {
        b = new Array(16).fill(0);
        score = 0; done = false; won = false;
        addTile(); addTile();
        render();
      }
      function render() {
        boardEl.innerHTML = b.map(v => {
          const cls = v === 0 ? '' : v <= 2048 ? 'v' + v : 'vbig';
          return `<div class="t2048 ${cls}">${v || ''}</div>`;
        }).join('');
        $('#gScore', stage).textContent = score;
      }
      function slideLine(vals) {
        const a = vals.filter(v => v);
        const out = []; let gain = 0;
        for (let i = 0; i < a.length; i++) {
          if (a[i] === a[i + 1]) { out.push(a[i] * 2); gain += a[i] * 2; i++; }
          else out.push(a[i]);
        }
        while (out.length < 4) out.push(0);
        return { out, gain };
      }
      function move(dir) {
        if (done) return;
        const nb = new Array(16).fill(0);
        let gain = 0;
        for (let k = 0; k < 4; k++) {
          let line;
          if (dir === 'left') line = [0, 1, 2, 3].map(c => b[k * 4 + c]);
          else if (dir === 'right') line = [3, 2, 1, 0].map(c => b[k * 4 + c]);
          else if (dir === 'up') line = [0, 1, 2, 3].map(r => b[r * 4 + k]);
          else line = [3, 2, 1, 0].map(r => b[r * 4 + k]);
          const { out, gain: g } = slideLine(line);
          gain += g;
          for (let j = 0; j < 4; j++) {
            if (dir === 'left') nb[k * 4 + j] = out[j];
            else if (dir === 'right') nb[k * 4 + (3 - j)] = out[j];
            else if (dir === 'up') nb[j * 4 + k] = out[j];
            else nb[(3 - j) * 4 + k] = out[j];
          }
        }
        if (nb.every((v, i) => v === b[i])) return;
        b = nb; score += gain;
        if (gain) api.sfx('pop');
        if (!won && b.includes(2048)) {
          won = true;
          api.sfx('win');
          api.toast('🎉 2048! Davom eting yoki yangi o‘yin boshlang', 2600);
        }
        addTile();
        render();
        if (!canMove()) {
          done = true;
          api.score(score);
          setTimeout(() => {
            api.end({ win: false, emoji: '🧮', title: 'Yurish qolmadi!', text: `Ball: <b>${score}</b>. Yana urinib ko'ring — burchaklarda katta sonlarni saqlang.` });
          }, 250);
        }
      }
      function canMove() {
        if (b.includes(0)) return true;
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
          const i = r * 4 + c;
          if (c < 3 && b[i] === b[i + 1]) return true;
          if (r < 3 && b[i] === b[i + 4]) return true;
        }
        return false;
      }
      function onKey(e) {
        const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
        if (!map[e.key]) return;
        e.preventDefault();
        move(map[e.key]);
      }
      window.addEventListener('keydown', onKey);
      api.onExit(() => window.removeEventListener('keydown', onKey));
      boardEl.parentElement.addEventListener('click', e => {
        const btn = e.target.closest('[data-d]');
        if (btn) { move(btn.dataset.d); }
      });
      let sx = 0, sy = 0;
      boardEl.addEventListener('touchstart', e => { const t = e.touches[0]; sx = t.clientX; sy = t.clientY; }, { passive: true });
      boardEl.addEventListener('touchend', e => {
        const t = e.changedTouches[0];
        const dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) move(dx > 0 ? 'right' : 'left');
        else move(dy > 0 ? 'down' : 'up');
      }, { passive: true });
      $('#gRestart', stage).onclick = () => { api.sfx('tap'); reset(); };
      reset();
      api.sub('2048 ga yeting');
    }
  });

  /* ---------- 15 puzzle ---------- */
  reg({
    id: 'p15', name: 'Rasmni yig‘', icon: '🧩', cat: 'Mantiq',
    desc: "Surib, raqamlarni tartibga keltiring. 3x3 yoki 4x4.",
    how: [
      "Bo'sh katak yonidagi raqamni bosing — u bo'sh joyga suriladi.",
      "Maqsad: raqamlarni 1,2,3... tartibida joylashtirish.",
      "3x3 — oson, 4x4 — qiyin. Vaqt va yurishlar sanaladi.",
      "Kam yurish bilan yechish — eng yaxshi natija."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Yurish <b id="pMoves">0</b></span>
            <span class="score-pill" id="pTime">⏱ 0:00</span>
          </div>
          <div class="seg" id="pSize">
            <button data-n="3" class="active">3×3</button>
            <button data-n="4">4×4</button>
          </div>
          <button class="btn sm" id="pNew">↻ Aralashtirish</button>
        </div>
        <div class="center">
          <div class="p15" id="pBoard"></div>
          <p class="hint">Bo'sh katak yonidagi raqamni bosing.</p>
        </div>`;
      let n, arr, blank, moves, done, t0, timerId, sec = 0;
      const boardEl = $('#pBoard', stage);

      function reset(size) {
        n = size; blank = n * n - 1;
        arr = Array.from({ length: n * n }, (_, i) => i === blank ? 0 : i + 1);
        arr = arr.map((v, i) => i === blank ? 0 : i + 1);
        let prev = -1;
        for (let k = 0; k < 300; k++) {
          const movesList = neighbors(blank).filter(x => x !== prev);
          const nb = pick(movesList);
          arr[blank] = arr[nb]; arr[nb] = 0; prev = blank; blank = nb;
        }
        if (isSolved()) { const nb = pick(neighbors(blank)); arr[blank] = arr[nb]; arr[nb] = 0; blank = nb; }
        moves = 0; done = false; sec = 0;
        boardEl.style.gridTemplateColumns = `repeat(${n},1fr)`;
        render(); updateHud();
      }
      function neighbors(i) {
        const r = (i / n) | 0, c = i % n, out = [];
        if (r > 0) out.push(i - n);
        if (r < n - 1) out.push(i + n);
        if (c > 0) out.push(i - 1);
        if (c < n - 1) out.push(i + 1);
        return out;
      }
      function isSolved() {
        for (let i = 0; i < n * n - 1; i++) if (arr[i] !== i + 1) return false;
        return true;
      }
      function render() {
        boardEl.innerHTML = arr.map((v, i) => {
          if (!v) return '<div class="p15-tile blank"></div>';
          const ok = v === i + 1 ? ' ok' : '';
          return `<button class="p15-tile${ok}" data-i="${i}" style="font-size:${n === 3 ? 'clamp(22px,6vw,34px)' : 'clamp(17px,4.4vw,26px)'}">${v}</button>`;
        }).join('');
      }
      function updateHud() {
        $('#pMoves', stage).textContent = moves;
        $('#pTime', stage).textContent = '⏱ ' + fmtTime(sec * 1000);
      }
      function click(i) {
        if (done || !neighbors(blank).includes(+i)) return;
        const k = +i;
        arr[blank] = arr[k]; arr[k] = 0; blank = k;
        moves++; api.sfx('tap');
        render(); updateHud();
        if (isSolved()) {
          done = true;
          api.sfx('win');
          const pts = Math.max(10, (n === 3 ? 900 : 2500) - moves * 2 - sec);
          api.score(Math.round(pts));
          api.end({ win: true, emoji: '🧩', title: 'Yig‘ildi!', text: `Yurishlar: <b>${moves}</b>, vaqt: <b>${fmtTime(sec * 1000)}</b>.` });
        }
      }
      boardEl.addEventListener('click', e => {
        const t = e.target.closest('.p15-tile');
        if (!t || t.classList.contains('blank')) return;
        click(+t.dataset.i);
      });
      $('#pSize', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        $$('#pSize button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset(+btn.dataset.n);
      });
      $('#pNew', stage).onclick = () => { api.sfx('tap'); reset(n); };
      api.every(() => {
        if (done) return;
        sec++; updateHud();
      }, 1000);
      reset(3);
      api.sub('3×3 yoki 4×4');
    }
  });

  /* ---------- Labirint ---------- */
  reg({
    id: 'maze', name: 'Labirint', icon: '🌀', cat: 'Mantiq',
    desc: "Labirintdan chiqing — yo'lni toping, vaqt ketmoqda.",
    how: [
      "Strelka tugmalari, WASD yoki ekrandagi tugmalar bilan yuring.",
      "Devorlardan o'tib bo'lmaydi. Maqsad — 🏁 belgisi.",
      "Har yangi o'yinda labirint boshqacha bo'ladi.",
      "Kam yurish va tez chiqish — yaxshi natija."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Yurish <b id="mSteps">0</b></span>
            <span class="score-pill" id="mTime">⏱ 0:00</span>
          </div>
          <button class="btn sm" id="mNew">↻ Yangi labirint</button>
        </div>
        <div class="center">
          <div class="maze" id="mGrid"></div>
          <div class="dpad">
            <button class="up" data-d="up">▲</button>
            <button class="left" data-d="left">◀</button>
            <button class="down" data-d="down">▼</button>
            <button class="right" data-d="right">▶</button>
          </div>
          <p class="hint">Maqsad — pastki o'ngdagi 🏁.</p>
        </div>`;
      const SIZE = 15;
      let g, pr, pc, goal, steps, done, trail, sec = 0;
      const gridEl = $('#mGrid', stage);

      function reset() {
        g = Array.from({ length: SIZE }, () => new Array(SIZE).fill(1));
        (function carve(r, c) {
          g[r][c] = 0;
          for (const [dr, dc] of shuffle([[0, 2], [0, -2], [2, 0], [-2, 0]])) {
            const nr = r + dr, nc = c + dc;
            if (nr > 0 && nr < SIZE - 1 && nc > 0 && nc < SIZE - 1 && g[nr][nc] === 1) {
              g[r + dr / 2][c + dc / 2] = 0;
              carve(nr, nc);
            }
          }
        })(1, 1);
        pr = 1; pc = 1; goal = [SIZE - 2, SIZE - 2];
        steps = 0; done = false; trail = new Set(['1,1']); sec = 0;
        gridEl.style.gridTemplateColumns = `repeat(${SIZE},1fr)`;
        render(); updateHud();
      }
      function updateHud() {
        $('#mSteps', stage).textContent = steps;
        $('#mTime', stage).textContent = '⏱ ' + fmtTime(sec * 1000);
      }
      function render() {
        let html = '';
        for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
          let cls = 'mcell ' + (g[r][c] === 1 ? 'wall' : 'path');
          if (r === pr && c === pc) cls = 'mcell player';
          else if (r === goal[0] && c === goal[1]) cls = 'mcell goal';
          else if (trail.has(r + ',' + c)) cls += ' trail';
          let inner = '';
          if (r === pr && c === pc) inner = '🙂';
          else if (r === goal[0] && c === goal[1]) inner = '🏁';
          html += `<div class="${cls}">${inner}</div>`;
        }
        gridEl.innerHTML = html;
      }
      function go(dr, dc) {
        if (done) return;
        const nr = pr + dr, nc = pc + dc;
        if (nr < 0 || nr >= SIZE || nc < 0 || nc >= SIZE || g[nr][nc] === 1) { api.sfx('no'); return; }
        pr = nr; pc = nc; steps++;
        trail.add(nr + ',' + nc);
        api.sfx('tap');
        render(); updateHud();
        if (pr === goal[0] && pc === goal[1]) {
          done = true;
          api.sfx('win');
          const pts = Math.max(10, 1200 - steps - sec * 2);
          api.score(pts);
          api.end({ win: true, emoji: '🏁', title: 'Labirintdan chiqdingiz!', text: `Yurish: <b>${steps}</b>, vaqt: <b>${fmtTime(sec * 1000)}</b>.` });
        }
      }
      function onKey(e) {
        const map = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1], W: [-1, 0], S: [1, 0], A: [0, -1], D: [0, 1] };
        const v = map[e.key]; if (!v) return;
        e.preventDefault(); go(v[0], v[1]);
      }
      window.addEventListener('keydown', onKey);
      api.onExit(() => window.removeEventListener('keydown', onKey));
      gridEl.parentElement.addEventListener('click', e => {
        const btn = e.target.closest('[data-d]'); if (!btn) return;
        const d = btn.dataset.d;
        go(d === 'up' ? -1 : d === 'down' ? 1 : 0, d === 'left' ? -1 : d === 'right' ? 1 : 0);
      });
      $('#mNew', stage).onclick = () => { api.sfx('tap'); reset(); };
      api.every(() => { if (!done) { sec++; updateHud(); } }, 1000);
      reset();
      api.sub('🏁 ga yeting');
    }
  });

  /* ---------- Sokoban ---------- */
  const SOK_LEVELS = [
    [
      '#########',
      '#       #',
      '#  $ .  #',
      '#  @    #',
      '#       #',
      '#########'
    ],
    [
      '#########',
      '#       #',
      '#  @$   #',
      '#    .  #',
      '#       #',
      '#########'
    ],
    [
      '##########',
      '#        #',
      '#  .  .  #',
      '#  $  $  #',
      '#   @    #',
      '#        #',
      '##########'
    ],
    [
      '##########',
      '#        #',
      '#  @$    #',
      '#    .   #',
      '#        #',
      '##########'
    ]
  ];
  reg({
    id: 'sokoban', name: 'Sokoban', icon: '📦', cat: 'Mantiq',
    desc: "Qutilarni maqsad kataklarga suring. Har yurish muhim.",
    how: [
      "Strelka/WASD yoki ekrandagi tugmalar bilan yuring.",
      "Qutini surish uchun unga qarab yuring — orqangizda bo'sh joy bo'lsin.",
      "Barcha qutilarni yashil (maqsad) kataklarga joylashtiring.",
      "Xato bo'lsa «↶ Bekor qilish» yoki qaytadan boshlang.",
      "4 ta daraja — har biri oldingisidan qiyinroq."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="k2Status">Daraja 1 / 4</div>
          <div class="scorebar">
            <span class="score-pill">Yurish <b id="k2Moves">0</b></span>
          </div>
          <div class="row">
            <button class="btn sm" id="k2Undo">↶ Bekor qilish</button>
            <button class="btn sm" id="k2Reset">↻ Qayta</button>
          </div>
        </div>
        <div class="center">
          <div class="sok" id="k2Grid"></div>
          <div class="dpad">
            <button class="up" data-d="up">▲</button>
            <button class="left" data-d="left">◀</button>
            <button class="down" data-d="down">▼</button>
            <button class="right" data-d="right">▶</button>
          </div>
          <p class="hint">📦 — quti, 🟩 — maqsad, 🙂 — siz.</p>
        </div>`;
      const gridEl = $('#k2Grid', stage);
      let level, W, H, walls, goals, boxes, player, history, moves, done;

      function load(idx) {
        level = idx;
        const raw = SOK_LEVELS[idx];
        H = raw.length; W = Math.max(...raw.map(r => r.length));
        walls = new Set(); goals = new Set(); boxes = new Set(); history = []; moves = 0; done = false;
        for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
          const ch = raw[r][c] || ' ';
          const i = r * W + c;
          if (ch === '#') walls.add(i);
          else if (ch === '.') goals.add(i);
          else if (ch === '$') boxes.add(i);
          else if (ch === '*') { boxes.add(i); goals.add(i); }
          else if (ch === '@') player = i;
          else if (ch === '+') { player = i; goals.add(i); }
        }
        gridEl.style.gridTemplateColumns = `repeat(${W},1fr)`;
        $('#k2Status', stage).textContent = `Daraja ${idx + 1} / ${SOK_LEVELS.length}`;
        render();
      }
      function render() {
        let html = '';
        for (let i = 0; i < W * H; i++) {
          let cls = 'sok-cell floor';
          if (walls.has(i)) cls = 'sok-cell wall';
          else if (boxes.has(i)) cls = goals.has(i) ? 'sok-cell boxok' : 'sok-cell box';
          else if (goals.has(i)) cls = 'sok-cell goal';
          let inner = '';
          if (player === i) inner = '🙂';
          else if (boxes.has(i)) inner = '📦';
          else if (goals.has(i)) inner = '🟩';
          html += `<div class="${cls}">${inner}</div>`;
        }
        gridEl.innerHTML = html;
        $('#k2Moves', stage).textContent = moves;
      }
      function pushHistory() {
        history.push({ player, boxes: new Set(boxes), moves });
        if (history.length > 200) history.shift();
      }
      function move(dr, dc) {
        if (done) return;
        const r = (player / W) | 0, c = player % W;
        const nr = r + dr, nc = c + dc;
        if (nr < 0 || nr >= H || nc < 0 || nc >= W) return;
        const to = nr * W + nc;
        if (walls.has(to)) { api.sfx('no'); return; }
        if (boxes.has(to)) {
          const br = nr + dr, bc = nc + dc;
          if (br < 0 || br >= H || bc < 0 || bc >= W) return;
          const bt = br * W + bc;
          if (walls.has(bt) || boxes.has(bt)) { api.sfx('no'); return; }
          pushHistory();
          boxes.delete(to); boxes.add(bt);
          player = to; moves++;
          api.sfx('pop');
        } else {
          pushHistory();
          player = to; moves++;
          api.sfx('tap');
        }
        render();
        if ([...goals].every(g => boxes.has(g))) {
          done = true;
          api.sfx('level');
          if (level < SOK_LEVELS.length - 1) {
            api.modal(`<div class="end-center"><span class="end-emoji">📦</span>
              <h3 style="margin-right:0">Daraja yechildi!</h3>
              <p>Yurishlar: <b>${moves}</b>.</p>
              <div class="end-btns"><button class="btn primary" id="sokNext">Keyingi daraja →</button></div></div>`);
            $('#sokNext').onclick = () => { api.closeModal(); load(level + 1); };
          } else {
            api.score(500);
            api.end({ win: true, emoji: '🏆', title: 'Barcha darajalar yechildi!', text: 'Siz haqiqiy sokoban ustasisiz.' });
          }
        }
      }
      function onKey(e) {
        const map = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1], w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1], W: [-1, 0], S: [1, 0], A: [0, -1], D: [0, 1] };
        const v = map[e.key]; if (!v) return;
        e.preventDefault(); move(v[0], v[1]);
      }
      window.addEventListener('keydown', onKey);
      api.onExit(() => window.removeEventListener('keydown', onKey));
      gridEl.parentElement.addEventListener('click', e => {
        const btn = e.target.closest('[data-d]'); if (!btn) return;
        const d = btn.dataset.d;
        move(d === 'up' ? -1 : d === 'down' ? 1 : 0, d === 'left' ? -1 : d === 'right' ? 1 : 0);
      });
      $('#k2Undo', stage).onclick = () => {
        if (!history.length) return;
        const h = history.pop();
        player = h.player; boxes = new Set(h.boxes); moves = h.moves; done = false;
        api.sfx('tap'); render();
      };
      $('#k2Reset', stage).onclick = () => { api.sfx('tap'); load(level); };
      load(0);
      api.sub('4 daraja');
    }
  });

  /* ---------- Nim ---------- */
  reg({
    id: 'nim', name: 'Tosh o‘yini', icon: '🪨', cat: 'Mantiq',
    desc: "Nim: navbat bilan tosh oling. Oxirgi toshni olgan yutadi.",
    how: [
      "Uchta uyum bor. O'z navbatingizda bitta uyumdan istalgancha tosh oling.",
      "Oxirgi toshni olgan o'yinchi yutadi.",
      "Uyumni bosing, keyin nechta tosh olishni tanlang.",
      "Bot mantiqiy o'ynaydi — ba'zi holatlarda uni yutish uchun to'g'ri birinchi yurish kerak.",
      "Qiyinchilikni o'zgartirib ko'ring."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="nStatus">Sizning navbatingiz</div>
          <div class="seg" id="nDiff">
            <button data-d="easy">Oson</button>
            <button data-d="medium" class="active">O'rta</button>
            <button data-d="hard">Qiyin</button>
          </div>
          <button class="btn sm" id="nNew">↻ Yangi</button>
        </div>
        <div class="center">
          <div class="nim-piles" id="nPiles"></div>
          <div id="nPick" class="row"></div>
          <p class="hint">Uyumni bosing → nechta tosh olishni tanlang.</p>
        </div>`;
      let piles, sel, done, busy, diff;
      const pilesEl = $('#nPiles', stage), pickEl = $('#nPick', stage);

      function reset() {
        piles = [3, 4, 5];
        sel = -1; done = false; busy = false;
        render(); status('Sizning navbatingiz');
      }
      function status(t) { $('#nStatus', stage).innerHTML = t; }
      function render() {
        pilesEl.innerHTML = piles.map((n, i) => {
          let stones = '';
          for (let k = 0; k < n; k++) stones += '<div class="nim-stone"></div>';
          return `<button class="nim-pile ${sel === i ? 'sel' : ''}" data-p="${i}">
            ${stones || '<span class="muted" style="font-size:12px">bo‘sh</span>'}
            <span class="nim-count">${n}</span><span class="lbl">Uyum ${i + 1}</span>
          </button>`;
        }).join('');
        if (sel >= 0 && piles[sel] > 0) {
          let btns = '';
          for (let k = 1; k <= piles[sel]; k++) btns += `<button class="btn sm" data-take="${k}">${k} ta</button>`;
          pickEl.innerHTML = btns;
        } else pickEl.innerHTML = '';
      }
      function checkEnd(tookLast, who) {
        if (piles.every(p => p === 0)) {
          done = true;
          const playerWon = who === 0;
          api.sfx(playerWon ? 'win' : 'lose');
          api.end({
            win: playerWon, emoji: playerWon ? '🏆' : '😵',
            title: playerWon ? 'Siz yutdingiz!' : 'Bot yutdi.',
            text: playerWon ? 'Oxirgi toshni siz oldingiz.' : 'Bot oxirgi toshni oldi.'
          });
          return true;
        }
        return false;
      }
      function take(n) {
        if (done || busy || sel < 0) return;
        if (n > piles[sel]) return;
        piles[sel] -= n;
        api.sfx('pop');
        sel = -1;
        render();
        if (checkEnd(false, 0)) return;
        busy = true;
        status('🤔 Bot o‘ylayapti...');
        api.timer(botMove, 750);
      }
      function botMove() {
        if (done) return;
        const total = piles.reduce((a, b) => a + b, 0);
        let choice = null;
        const brain = piles.reduce((a, b) => a ^ b, 0);
        let optimal = null;
        for (let i = 0; i < 3; i++) {
          const target = piles[i] ^ brain;
          if (target < piles[i]) { optimal = { p: i, n: piles[i] - target }; break; }
        }
        if (diff === 'hard' && optimal) choice = optimal;
        else if (diff === 'medium' && optimal && Math.random() < .75) choice = optimal;
        if (!choice) {
          const avail = [];
          for (let i = 0; i < 3; i++) for (let k = 1; k <= piles[i]; k++) avail.push({ p: i, n: k });
          choice = pick(avail);
        }
        piles[choice.p] -= choice.n;
        busy = false;
        render();
        if (checkEnd(false, 1)) return;
        status('Sizning navbatingiz');
        api.toast(`Bot ${choice.n} ta tosh oldi`, 1100);
      }
      pilesEl.addEventListener('click', e => {
        const p = e.target.closest('.nim-pile');
        if (!p || done || busy) return;
        const i = +p.dataset.p;
        if (!piles[i]) return;
        sel = i; api.sfx('tap'); render(); status('Nechta tosh olasiz?');
      });
      pickEl.addEventListener('click', e => {
        const b = e.target.closest('[data-take]');
        if (b) take(+b.dataset.take);
      });
      $('#nDiff', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        diff = btn.dataset.d;
        $$('#nDiff button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });
      $('#nNew', stage).onclick = () => { api.sfx('tap'); reset(); };
      diff = 'medium';
      reset();
      api.sub('Oxirgi tosh — g‘alaba');
    }
  });
})();
