/* ================= X/O, 4 qator, Reversi ================= */
(function () {
  'use strict';

  /* ---------- X / O ---------- */
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  function winLine(b) {
    for (const L of LINES) if (b[L[0]] && b[L[0]] === b[L[1]] && b[L[0]] === b[L[2]]) return L;
    return null;
  }
  function xoMini(b, p, depth) {
    const L = winLine(b);
    if (L) return b[L[0]] === 'O' ? 12 - depth : depth - 12;
    if (b.every(Boolean)) return 0;
    let best = p === 'O' ? -99 : 99;
    for (let i = 0; i < 9; i++) {
      if (b[i]) continue;
      b[i] = p;
      const v = xoMini(b, p === 'O' ? 'X' : 'O', depth + 1);
      b[i] = '';
      best = p === 'O' ? Math.max(best, v) : Math.min(best, v);
    }
    return best;
  }
  function xoAI(b, diff) {
    const empty = [];
    for (let i = 0; i < 9; i++) if (!b[i]) empty.push(i);
    if (!empty.length) return -1;
    const scored = empty.map(i => {
      b[i] = 'O';
      const v = xoMini(b, 'X', 1);
      b[i] = '';
      return { i, v };
    });
    scored.sort((a, z) => z.v - a.v);
    if (diff === 'easy') return Math.random() < .55 ? pick(empty) : scored[0].i;
    if (diff === 'medium') return Math.random() < .35 ? scored[Math.min(1, scored.length - 1)].i : scored[0].i;
    return scored[0].i;
  }

  reg({
    id: 'xo', name: 'X va O', icon: '⭕', cat: 'Doska',
    desc: 'Uchta bir qatorga terish — eng qadimiy mantiq o‘yini.',
    how: [
      "Siz «X» bilan o'ynaysiz, bot «O» bilan.",
      "Katakchani bosing — navbat bilan belgi qo'yiladi.",
      "Kim birinchi bo'lib 3 tasini yonma-yon (gorizontal, vertikal yoki diagonal) tersa — yutadi.",
      "Bot mantiq bilan o'ynaydi: tahdidni to'sadi va o'z yurishini rejalaydi.",
      "«👥 Do'st» rejimida navbat bilan bitta qurilmada o'ynaysiz."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="xoStatus">Sizning navbatingiz (X)</div>
          <div class="seg" id="xoMode">
            <button data-m="bot" class="active">🤖 Bot</button>
            <button data-m="pvp">👥 Do'st</button>
          </div>
          <div class="seg" id="xoDiff">
            <button data-d="easy">Oson</button>
            <button data-d="medium" class="active">O'rta</button>
            <button data-d="hard">Qiyin</button>
          </div>
        </div>
        <div class="center">
          <div class="scorebar" id="xoScore"></div>
          <div class="xo-board" id="xoBoard"></div>
          <p class="hint">Uchta bir qator — g'alaba. Bot hiyla qilmaydi, faqat mantiq.</p>
        </div>`;
      const boardEl = $('#xoBoard', stage), statusEl = $('#xoStatus', stage);
      let b, turn, done, busy, mode, diff, score = { w: 0, d: 0, l: 0 };

      function reset() {
        b = new Array(9).fill('');
        turn = 'X'; done = false; busy = false;
        render(); updateStatus();
      }
      function updateStatus() {
        if (done) return;
        let t = mode === 'pvp' ? (turn === 'X' ? 'Oq (X) navbati' : 'Qora (O) navbati') : (turn === 'X' ? 'Sizning navbatingiz (X)' : '🤔 Bot o‘ylayapti...');
        statusEl.innerHTML = t;
      }
      function render() {
        boardEl.innerHTML = b.map((v, i) =>
          `<button class="xo-cell ${v === 'X' ? 'x' : v === 'O' ? 'o' : ''}" data-i="${i}">${v}</button>`).join('');
        $('#xoScore', stage).innerHTML =
          `<span class="score-pill">G'alaba <b class="good-t">${score.w}</b></span>
           <span class="score-pill">Durang <b>${score.d}</b></span>
           <span class="score-pill">Mag'lub <b class="bad-t">${score.l}</b></span>`;
      }
      function over(L) {
        done = true;
        const winner = L ? b[L[0]] : '';
        render();
        if (winner === 'X') { score.w++; api.sfx('win'); }
        else if (winner === 'O') { score.l++; api.sfx('lose'); }
        else { score.d++; api.sfx('tap'); }
        render();
        const pvp = mode === 'pvp';
        api.end({
          win: winner === 'X' || (!winner && pvp),
          emoji: winner ? (winner === 'X' ? '🎉' : '😵') : '🤝',
          title: winner === 'X' ? (pvp ? 'X (Oq) yutdi!' : 'Siz yutdingiz!') : winner === 'O' ? (pvp ? 'O (Qora) yutdi!' : 'Bot yutdi.') : 'Durang!',
          text: winner ? 'Uchta belgi bir qatorda.' : "Hamma katak to'ldi, g'olib yo'q."
        });
      }
      function aiTurn() {
        busy = true; updateStatus();
        api.timer(() => {
          if (done) return;
          const i = xoAI(b, diff);
          busy = false;
          if (i < 0) return;
          b[i] = 'O';
          api.sfx('pop');
          const L = winLine(b);
          if (L || b.every(Boolean)) { over(L); return; }
          turn = 'X'; render(); updateStatus();
        }, 430);
      }
      boardEl.addEventListener('click', e => {
        const c = e.target.closest('.xo-cell');
        if (!c || done || busy || b[+c.dataset.i]) return;
        if (mode === 'bot' && turn !== 'X') return;
        const i = +c.dataset.i;
        b[i] = turn;
        api.sfx('pop');
        const L = winLine(b);
        if (L || b.every(Boolean)) { over(L); return; }
        turn = turn === 'X' ? 'O' : 'X';
        render(); updateStatus();
        if (mode === 'bot' && turn === 'O') aiTurn();
      });
      $('#xoMode', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        mode = btn.dataset.m;
        $$('#xoMode button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });
      $('#xoDiff', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        diff = btn.dataset.d;
        $$('#xoDiff button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });
      mode = 'bot'; diff = 'medium';
      reset();
      api.sub('Bot yoki do‘st bilan');
    }
  });

  /* ---------- 4 qator ---------- */
  function c4Win(b, p) {
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
      if (b[r * 7 + c] !== p) continue;
      if (c <= 3 && b[r * 7 + c + 1] === p && b[r * 7 + c + 2] === p && b[r * 7 + c + 3] === p) return true;
      if (r <= 2 && b[(r + 1) * 7 + c] === p && b[(r + 2) * 7 + c] === p && b[(r + 3) * 7 + c] === p) return true;
      if (r <= 2 && c <= 3 && b[(r + 1) * 7 + c + 1] === p && b[(r + 2) * 7 + c + 2] === p && b[(r + 3) * 7 + c + 3] === p) return true;
      if (r >= 3 && c <= 3 && b[(r - 1) * 7 + c + 1] === p && b[(r - 2) * 7 + c + 2] === p && b[(r - 3) * 7 + c + 3] === p) return true;
    }
    return false;
  }
  function c4Drop(b, col, p) {
    for (let r = 5; r >= 0; r--) if (!b[r * 7 + col]) { const nb = b.slice(); nb[r * 7 + col] = p; return nb; }
    return null;
  }
  function c4Valid(b) { const v = []; for (let c = 0; c < 7; c++) if (!b[c]) v.push(c); return v; }
  const C4_WINS = (() => {
    const arr = [];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) {
      if (c <= 3) arr.push([r * 7 + c, r * 7 + c + 1, r * 7 + c + 2, r * 7 + c + 3]);
      if (r <= 2) arr.push([r * 7 + c, (r + 1) * 7 + c, (r + 2) * 7 + c, (r + 3) * 7 + c]);
      if (r <= 2 && c <= 3) arr.push([r * 7 + c, (r + 1) * 7 + c + 1, (r + 2) * 7 + c + 2, (r + 3) * 7 + c + 3]);
      if (r >= 3 && c <= 3) arr.push([r * 7 + c, (r - 1) * 7 + c + 1, (r - 2) * 7 + c + 2, (r - 3) * 7 + c + 3]);
    }
    return arr;
  })();
  function c4Eval(b) {
    let s = 0;
    for (const w of C4_WINS) {
      let bot = 0, man = 0, empty = 0;
      for (const i of w) { const v = b[i]; if (v === 2) bot++; else if (v === 1) man++; else empty++; }
      if (bot && man) continue;
      if (bot === 3 && empty === 1) s += 60;
      else if (bot === 2 && empty === 2) s += 8;
      else if (bot === 4) s += 100000;
      if (man === 3 && empty === 1) s -= 70;
      else if (man === 2 && empty === 2) s -= 9;
      else if (man === 4) s -= 100000;
    }
    for (let r = 0; r < 6; r++) { const v = b[r * 7 + 3]; if (v === 2) s += 5; else if (v === 1) s -= 5; }
    return s;
  }
  function c4MM(b, depth, alpha, beta, max) {
    if (c4Win(b, 2)) return 100000 + depth;
    if (c4Win(b, 1)) return -100000 - depth;
    const v = c4Valid(b);
    if (depth === 0 || !v.length) return c4Eval(b);
    if (max) {
      let best = -1e9;
      for (const c of v) {
        const nb = c4Drop(b, c, 2);
        best = Math.max(best, c4MM(nb, depth - 1, alpha, beta, false));
        alpha = Math.max(alpha, best);
        if (alpha >= beta) break;
      }
      return best;
    }
    let best = 1e9;
    for (const c of v) {
      const nb = c4Drop(b, c, 1);
      best = Math.min(best, c4MM(nb, depth - 1, alpha, beta, true));
      beta = Math.min(beta, best);
      if (alpha >= beta) break;
    }
    return best;
  }
  function c4AI(b, diff) {
    const v = c4Valid(b);
    if (!v.length) return -1;
    if (diff === 'easy') {
      for (const c of v) if (c4Win(c4Drop(b, c, 2), 2)) return c;
      for (const c of v) if (c4Win(c4Drop(b, c, 1), 1)) return c;
      return Math.random() < .35 ? Math.abs(v[0] - 3) < Math.abs(v[v.length - 1] - 3) ? v[0] : v[v.length - 1] : pick(v);
    }
    const depth = diff === 'medium' ? 2 : 4;
    const scored = v.map(c => ({ c, s: c4MM(c4Drop(b, c, 2), depth, -1e9, 1e9, false) }));
    scored.sort((a, z) => z.s - a.s);
    return scored[0].c;
  }

  reg({
    id: 'connect4', name: "To'rt qator", icon: '🔵', cat: 'Doska',
    desc: 'To‘rtta diskni bir qatorga ter. Bot 4 yurishni oldindan ko‘radi.',
    how: [
      "Ustunni bosing — diskingiz eng pastdagi bo'sh katakka tushadi.",
      "Maqsad: 4 ta diskni gorizontal, vertikal yoki diagonal bir qatorga terish.",
      "Bot oldindan rejalaydi: sizning 3 talik tahdidlaringizni to'sadi.",
      "Qiyinchilikni oshirsangiz, bot 4 yurishgacha hisoblaydi.",
      "«👥 Do'st» rejimida ikki kishi navbat bilan o'ynaydi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="c4Status">Sizning navbatingiz (sariq)</div>
          <div class="seg" id="c4Mode">
            <button data-m="bot" class="active">🤖 Bot</button>
            <button data-m="pvp">👥 Do'st</button>
          </div>
          <div class="seg" id="c4Diff">
            <button data-d="easy">Oson</button>
            <button data-d="medium" class="active">O'rta</button>
            <button data-d="hard">Qiyin</button>
          </div>
        </div>
        <div class="center">
          <div class="c4" id="c4Board"></div>
          <p class="hint">Ustun ustiga bosing. 4 ta bir qatorda — g'alaba.</p>
        </div>`;
      const boardEl = $('#c4Board', stage), statusEl = $('#c4Status', stage);
      let b, turn, done, busy, mode, diff;

      function reset() {
        b = new Array(42).fill(0); turn = 1; done = false; busy = false;
        render(); updateStatus();
      }
      function updateStatus() {
        if (done) return;
        statusEl.innerHTML = mode === 'pvp'
          ? (turn === 1 ? 'Sariq navbati' : "Qizil navbati")
          : (turn === 1 ? 'Sizning navbatingiz (sariq)' : '🤔 Bot o‘ylayapti...');
      }
      function render() {
        boardEl.innerHTML = b.map((v, i) =>
          `<button class="c4-cell ${v === 1 ? 'w' : v === 2 ? 'b' : ''}" data-c="${i % 7}"></button>`).join('');
      }
      function over(p) {
        done = true; render();
        if (p === 1) { api.sfx('win'); api.score(1); }
        else api.sfx('lose');
        api.end({
          win: p === 1,
          emoji: p === 1 ? '🎉' : p === 2 ? '😵' : '🤝',
          title: p === 1 ? (mode === 'pvp' ? 'Sariq yutdi!' : 'Siz yutdingiz!') : p === 2 ? (mode === 'pvp' ? 'Qizil yutdi!' : 'Bot yutdi.') : 'Durang!',
          text: p ? 'To‘rtta disk bir qatorda.' : "Doska to'ldi — g'olib yo'q."
        });
      }
      function place(col) {
        const nb = c4Drop(b, col, turn);
        if (!nb) return false;
        b = nb; api.sfx('pop');
        if (c4Win(b, turn)) { over(turn); return true; }
        if (!c4Valid(b).length) { over(0); return true; }
        turn = turn === 1 ? 2 : 1;
        render(); updateStatus();
        if (mode === 'bot' && turn === 2) botTurn();
        return true;
      }
      function botTurn() {
        busy = true; updateStatus();
        api.timer(() => {
          if (done) return;
          busy = false;
          const c = c4AI(b, diff);
          if (c < 0) { over(0); return; }
          place(c);
        }, 480);
      }
      boardEl.addEventListener('click', e => {
        const cell = e.target.closest('.c4-cell');
        if (!cell || done || busy) return;
        if (mode === 'bot' && turn !== 1) return;
        place(+cell.dataset.c);
      });
      $('#c4Mode', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        mode = btn.dataset.m;
        $$('#c4Mode button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });
      $('#c4Diff', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        diff = btn.dataset.d;
        $$('#c4Diff button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });
      mode = 'bot'; diff = 'medium';
      reset(); api.sub('Bot yoki do‘st bilan');
    }
  });

  /* ---------- Reversi ---------- */
  const R_DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  function rLegal(b, p) {
    const out = [];
    for (let i = 0; i < 64; i++) {
      if (b[i]) continue;
      const r = (i / 8) | 0, c = i % 8;
      let ok = false;
      for (const [dr, dc] of R_DIRS) {
        let rr = r + dr, cc = c + dc, seen = 0;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const j = rr * 8 + cc;
          if (!b[j]) break;
          if (b[j] === p) { if (seen > 0) ok = true; break; }
          seen++; rr += dr; cc += dc;
        }
      }
      if (ok) out.push(i);
    }
    return out;
  }
  function rApply(b, i, p) {
    const nb = b.slice(), r = (i / 8) | 0, c = i % 8;
    nb[i] = p;
    for (const [dr, dc] of R_DIRS) {
      let rr = r + dr, cc = c + dc; const line = [];
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const j = rr * 8 + cc;
        if (b[j] === p) { for (const k of line) nb[k] = p; break; }
        if (!b[j]) break;
        line.push(j); rr += dr; cc += dc;
      }
    }
    return nb;
  }
  const R_W = (() => {
    const w = new Array(64).fill(3);
    for (let i = 0; i < 64; i++) {
      const r = (i / 8) | 0, c = i % 8;
      if ((r === 0 || r === 7) && (c === 0 || c === 7)) w[i] = 60;
      else if (r === 0 || r === 7 || c === 0 || c === 7) w[i] = 12;
      else if ((r === 1 || r === 6) && (c === 1 || c === 6)) w[i] = -14;
    }
    return w;
  })();
  function rEval(b) {
    let s = 0;
    for (let i = 0; i < 64; i++) if (b[i] === 2) s += R_W[i]; else if (b[i] === 1) s -= R_W[i];
    s += (rLegal(b, 2).length - rLegal(b, 1).length) * 4;
    return s;
  }
  function rAI(b, diff) {
    const ms = rLegal(b, 2);
    if (!ms.length) return -1;
    if (diff === 'easy') {
      let best = null, bs = -1e9;
      for (const m of ms) { const nb = rApply(b, m, 2); let s = rEval(nb) + rnd(70) - 35; if (s > bs) { bs = s; best = m; } }
      return best;
    }
    let scored = ms.map(m => {
      const nb = rApply(b, m, 2);
      let s;
      if (diff === 'medium') s = rEval(nb) + rnd(20) - 10;
      else {
        const pm = rLegal(nb, 1);
        if (!pm.length) s = rEval(nb) + 500;
        else {
          let worst = 1e9;
          for (const q of pm) worst = Math.min(worst, rEval(rApply(nb, q, 1)));
          s = worst;
        }
      }
      return { m, s };
    });
    scored.sort((a, z) => z.s - a.s);
    return scored[0].m;
  }

  reg({
    id: 'reversi', name: 'Reversi', icon: '⚫', cat: 'Doska',
    desc: 'Raqib donalarini aylantirib, taxtani egalla.',
    how: [
      "Bo'sh katakka qo'ying — raqib donalari ikki tomoningizda qolsa, ular sizning rangingizga aylanadi.",
      "Ko'k nuqtalar — yurish mumkin bo'lgan kataklar.",
      "Burchaklarni egallash juda muhim: ularni hech qachon aylantirib bo'lmaydi.",
      "Yurish imkoni bo'lmasa, navbat avtomatik o'tadi.",
      "Doska to'lganda ko'p donasi bo'lgan o'yinchi yutadi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="rStatus">Sizning yurishingiz (oq)</div>
          <div class="seg" id="rMode">
            <button data-m="bot" class="active">🤖 Bot</button>
            <button data-m="pvp">👥 Do'st</button>
          </div>
          <div class="seg" id="rDiff">
            <button data-d="easy">Oson</button>
            <button data-d="medium" class="active">O'rta</button>
            <button data-d="hard">Qiyin</button>
          </div>
        </div>
        <div class="center">
          <div class="scorebar" id="rScore"></div>
          <div class="board8" id="rBoard"></div>
          <p class="hint">Ko'k nuqta — yurish mumkin. Burchaklarni oling!</p>
        </div>`;
      const boardEl = $('#rBoard', stage), statusEl = $('#rStatus', stage);
      let b, turn, done, busy, mode, diff, scoreEl;

      function reset() {
        b = new Array(64).fill(0);
        b[27] = 1; b[28] = 2; b[35] = 2; b[36] = 1;
        turn = 1; done = false; busy = false;
        render(); updateStatus();
      }
      function counts() {
        let w = 0, k = 0;
        b.forEach(v => { if (v === 1) w++; else if (v === 2) k++; });
        return [w, k];
      }
      function updateStatus() {
        if (done) return;
        const [w, k] = counts();
        statusEl.innerHTML = (mode === 'pvp' ? (turn === 1 ? 'Oq' : 'Qora') + ' yurishi' : (turn === 1 ? 'Sizning yurishingiz (oq)' : '🤔 Bot o‘ylayapti...'));
        scoreEl.innerHTML = `<span class="score-pill">⚪ Siz <b>${w}</b></span><span class="score-pill">⚫ Bot <b>${k}</b></span>`;
      }
      function render() {
        const lm = (turn === 1 || mode === 'pvp') && !done ? rLegal(b, turn) : [];
        let html = '';
        for (let i = 0; i < 64; i++) {
          const r = (i / 8) | 0, c = i % 8, v = b[i];
          let cls = 'sq ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
          let inner = '';
          if (v === 1) inner = '<div class="disc w"></div>';
          else if (v === 2) inner = '<div class="disc b"></div>';
          if (lm.includes(i)) cls += ' legal';
          html += `<button type="button" class="${cls}" data-i="${i}">${inner}</button>`;
        }
        boardEl.innerHTML = html;
      }
      function finish() {
        done = true;
        const [w, k] = counts();
        let win = w > k;
        if (w === k) {
          api.sfx('tap');
          api.end({ win: true, emoji: '🤝', title: 'Durang!', text: `Oq: ${w}, qora: ${k}. Mukammal tenglik.` });
        } else {
          api.sfx(win ? 'win' : 'lose');
          api.end({
            win, emoji: win ? '🏆' : '😵',
            title: win ? 'Siz yutdingiz!' : 'Bot yutdi.',
            text: `Hisob — oq ${w} : qora ${k}.`
          });
        }
      }
      function advance() {
        if (done) return;
        if (!rLegal(b, turn).length) {
          api.toast((turn === 1 ? 'Siz' : 'Bot') + ' yura olmaydi — navbat o‘tkazildi');
          turn = turn === 1 ? 2 : 1;
          render(); updateStatus();
          if (!rLegal(b, turn).length) { finish(); return; }
        }
        if (turn === 2 && mode === 'bot') {
          busy = true; updateStatus();
          api.timer(() => {
            if (done) return;
            const m = rAI(b, diff);
            busy = false;
            if (m < 0) { advance(); return; }
            b = rApply(b, m, 2);
            api.sfx('flip');
            if (b.every(Boolean) || (!rLegal(b, 1).length && !rLegal(b, 2).length)) { render(); updateStatus(); finish(); return; }
            turn = 1; render(); updateStatus(); advance();
          }, 520);
        }
      }
      boardEl.addEventListener('click', e => {
        const cell = e.target.closest('.sq');
        if (!cell || done || busy) return;
        if (mode === 'bot' && turn !== 1) return;
        const i = +cell.dataset.i;
        if (!rLegal(b, turn).includes(i)) {
          if (!b[i]) { api.sfx('no'); api.toast('Bu katakka yurish mumkin emas'); }
          return;
        }
        b = rApply(b, i, turn);
        api.sfx('flip');
        turn = turn === 1 ? 2 : 1;
        if (b.every(Boolean) || (!rLegal(b, 1).length && !rLegal(b, 2).length)) { render(); updateStatus(); finish(); return; }
        render(); updateStatus(); advance();
      });
      $('#rMode', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        mode = btn.dataset.m;
        $$('#rMode button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });
      $('#rDiff', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        diff = btn.dataset.d;
        $$('#rDiff button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });
      mode = 'bot'; diff = 'medium';
      scoreEl = $('#rScore', stage);
      reset(); api.sub('Bot yoki do‘st bilan');
    }
  });
})();
