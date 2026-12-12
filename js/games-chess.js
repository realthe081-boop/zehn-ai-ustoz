/* ================= Shaxmat ================= */
(function () {
  'use strict';
  const VAL = { P: 100, N: 320, B: 330, R: 500, Q: 900, K: 20000 };
  const GLYPH = { wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙', bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟' };
  const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
  const ALL8 = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
  const ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]];

  function pmoves(b, i) {
    const p = b[i]; if (!p) return [];
    const col = p[0], t = p[1], r = (i / 8) | 0, c = i % 8, out = [];
    const add = (rr, cc) => {
      if (rr < 0 || rr > 7 || cc < 0 || cc > 7) return false;
      const j = rr * 8 + cc, q = b[j];
      if (q && q[0] === col) return false;
      out.push(j);
      return !q;
    };
    if (t === 'P') {
      const d = col === 'w' ? -1 : 1, r1 = r + d;
      if (r1 >= 0 && r1 < 8 && !b[r1 * 8 + c]) {
        out.push(r1 * 8 + c);
        const start = col === 'w' ? 6 : 1;
        if (r === start && !b[(r + 2 * d) * 8 + c]) out.push((r + 2 * d) * 8 + c);
      }
      for (const dc of [-1, 1]) {
        const rr = r + d, cc = c + dc;
        if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const j = rr * 8 + cc;
          if (b[j] && b[j][0] !== col) out.push(j);
        }
      }
      return out;
    }
    if (t === 'N') {
      for (const [dr, dc] of KN) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const j = rr * 8 + cc;
          if (!b[j] || b[j][0] !== col) out.push(j);
        }
      }
      return out;
    }
    if (t === 'K') {
      for (const [dr, dc] of ALL8) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const j = rr * 8 + cc;
          if (!b[j] || b[j][0] !== col) out.push(j);
        }
      }
      return out;
    }
    const dirs = t === 'B' ? DIAG : t === 'R' ? ORTH : ALL8;
    for (const [dr, dc] of dirs) {
      let rr = r + dr, cc = c + dc;
      while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
        const j = rr * 8 + cc;
        if (!b[j]) out.push(j);
        else { if (b[j][0] !== col) out.push(j); break; }
        rr += dr; cc += dc;
      }
    }
    return out;
  }

  function inCheck(b, col) {
    const k = b.indexOf(col + 'K');
    if (k < 0) return false;
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (p && p[0] !== col && pmoves(b, i).includes(k)) return true;
    }
    return false;
  }

  function applyMove(b, m) {
    const nb = b.slice(), p = nb[m.from];
    let np = p;
    const r = (m.to / 8) | 0;
    if (p[1] === 'P' && (r === 0 || r === 7)) np = p[0] + 'Q';
    nb[m.to] = np; nb[m.from] = '';
    return nb;
  }

  function movesFor(b, col) {
    const list = [];
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (!p || p[0] !== col) continue;
      for (const to of pmoves(b, i)) {
        const m = { from: i, to };
        if (!inCheck(applyMove(b, m), col)) list.push(m);
      }
    }
    return list;
  }

  function posBonus(i, t) {
    const r = (i / 8) | 0, c = i % 8;
    const cd = Math.abs(3.5 - r) + Math.abs(3.5 - c);
    if (t === 'P') return (Math.abs(3.5 - c) < 1.5 ? 7 : 0) + (4 - Math.abs(3.5 - r)) * 3;
    if (t === 'N') return (7 - cd) * 5;
    if (t === 'B') return (7 - cd) * 3;
    if (t === 'R') return (7 - cd) * 2;
    if (t === 'Q') return (7 - cd) * 2;
    return -Math.max(0, 7 - cd) * 3;
  }

  function evalB(b) {
    let s = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p) continue;
      const v = VAL[p[1]] + posBonus(i, p[1]);
      s += p[0] === 'w' ? v : -v;
    }
    return s;
  }

  let nodes = 0;
  function capScore(b, m) {
    const q = b[m.to];
    return q ? VAL[q[1]] * 10 - VAL[b[m.from][1]] : 0;
  }
  function negamax(b, col, depth, alpha, beta) {
    nodes++;
    if (depth <= 0 || nodes > 160000) return col === 'w' ? evalB(b) : -evalB(b);
    const ms = movesFor(b, col);
    if (!ms.length) return inCheck(b, col) ? -100000 - depth : 0;
    ms.sort((a, z) => capScore(b, z) - capScore(b, a));
    let best = -1e9;
    for (const m of ms) {
      const nb = applyMove(b, m);
      const v = -negamax(nb, col === 'w' ? 'b' : 'w', depth - 1, -beta, -alpha);
      if (v > best) best = v;
      if (v > alpha) alpha = v;
      if (alpha >= beta) break;
    }
    return best;
  }

  function aiChoose(b, diff) {
    const ms = movesFor(b, 'b');
    if (!ms.length) return null;
    const depth = diff === 'easy' ? 1 : diff === 'medium' ? 2 : 3;
    let scored = ms.map(m => {
      nodes = 0;
      let v = -negamax(applyMove(b, m), 'w', depth - 1, -1e9, 1e9);
      if (diff === 'easy') v += rnd(180) - 90;
      else if (diff === 'medium') v += rnd(60) - 30;
      return { m, v };
    });
    scored.sort((a, z) => z.v - a.v);
    return scored[0].m;
  }

  reg({
    id: 'chess', name: 'Shaxmat', icon: '♟️', cat: 'Doska',
    desc: "Klassik shaxmat. Bot odamga o'xshab himoyalanadi.",
    how: [
      "Dona tanlash uchun bosing, keyin yashil nuqtali katakka bosing.",
      "Maqsad — raqib shohini «shoh mat» holatiga tushirish.",
      "Piyoda oxirgi qatorga yetsa, avtomatik farzin (queen) bo'ladi.",
      "«🤖 Bot» yoki «👥 Do'st» rejimini tanlang. Qiyinchilik: Oson / O'rta / Qiyin.",
      "Siz oq donalarni boshqarasiz va birinchi yurasiz."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="cStatus">Sizning yurishingiz (oq)</div>
          <div class="seg" id="cMode">
            <button data-m="bot" class="active">🤖 Bot</button>
            <button data-m="pvp">👥 Do'st</button>
          </div>
          <div class="seg" id="cDiff">
            <button data-d="easy">Oson</button>
            <button data-d="medium" class="active">O'rta</button>
            <button data-d="hard">Qiyin</button>
          </div>
        </div>
        <div class="board-wrap"><div class="board8" id="cBoard"></div></div>
        <p class="hint">Yashil nuqta — yurish mumkin. Qizil aylana — dona olish mumkin.</p>`;

      const boardEl = $('#cBoard', stage);
      const statusEl = $('#cStatus', stage);
      let b, turn, sel, legal, last, done, thinking, mode, diff;

      function reset() {
        b = new Array(64).fill('');
        const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
        for (let i = 0; i < 8; i++) {
          b[i] = 'b' + back[i].toUpperCase();
          b[8 + i] = 'bP';
          b[48 + i] = 'wP';
          b[56 + i] = 'w' + back[i].toUpperCase();
        }
        turn = 'w'; sel = -1; legal = []; last = null; done = false; thinking = false;
        render(); updateStatus();
      }

      function updateStatus(check) {
        if (done) return;
        let txt;
        if (mode === 'pvp') {
          txt = (turn === 'w' ? 'Oq' : 'Qora') + ' yurishi';
        } else if (turn === 'w') {
          txt = 'Sizning yurishingiz (oq)';
        } else {
          txt = thinking ? '🤔 Bot o‘ylayapti...' : 'Bot yurishi';
        }
        if (check || inCheck(b, turn)) txt += ' — <b class="bad-t">Shoh!</b>';
        statusEl.innerHTML = txt;
      }

      function render() {
        const isPlayerTurn = mode === 'pvp' || turn === 'w';
        legal = (sel >= 0 && isPlayerTurn && !done) ? movesFor(b, turn).filter(m => m.from === sel) : [];
        let html = '';
        for (let i = 0; i < 64; i++) {
          const r = (i / 8) | 0, c = i % 8, p = b[i];
          let cls = 'sq ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
          if (i === sel) cls += ' sel';
          if (last && (i === last.from || i === last.to)) cls += ' last';
          const lm = legal.find(m => m.to === i);
          if (lm) cls += p ? ' capture' : ' legal';
          const inner = p ? `<span class="pc ${p[0]}">${GLYPH[p] || ''}</span>` : '';
          html += `<button type="button" class="${cls}" data-i="${i}">${inner}</button>`;
        }
        boardEl.innerHTML = html;
      }

      function checkEnd() {
        const ms = movesFor(b, turn);
        if (ms.length) return false;
        done = true;
        const chk = inCheck(b, turn);
        if (mode === 'pvp') {
          const winner = turn === 'w' ? 'Qora' : 'Oq';
          api.end(chk ? {
            win: true, emoji: '🏆', title: `Shoh mat! ${winner} yutdi.`,
            text: 'Doskani qayta boshlash uchun «Yana o‘ynash» tugmasini bosing.'
          } : {
            win: false, emoji: '🤝', title: 'Pat — durang.',
            text: 'Yurish qolmadi, shoh mat emas. Bu durang hisoblanadi.'
          });
        } else {
          const playerLost = turn === 'w';
          if (chk) {
            api.sfx(playerLost ? 'lose' : 'win');
            api.end({
              win: !playerLost, emoji: playerLost ? '😵' : '🏆',
              title: playerLost ? 'Shoh mat! Bot yutdi.' : 'Shoh mat — siz yutdingiz!',
              text: playerLost ? "Tajriba orttiring: donalarni himoyasiz qoldirmang. Yana urinib ko'ring!" : "Zo'r o'yin! Botni mot qildingiz."
            });
          } else {
            api.end({ win: false, emoji: '🤝', title: 'Pat — durang.', text: "Yurish qolmadi, lekin shoh mat emas." });
          }
        }
        return true;
      }

      function doMove(m) {
        b = applyMove(b, m);
        last = m; sel = -1;
        turn = turn === 'w' ? 'b' : 'w';
        api.sfx('pop');
        if (!checkEnd()) {
          render();
          updateStatus();
          if (mode === 'bot' && turn === 'b') scheduleAI();
        }
      }

      function scheduleAI() {
        thinking = true;
        updateStatus();
        render();
        api.timer(() => {
          if (done) return;
          const m = aiChoose(b, diff);
          thinking = false;
          if (!m) { checkEnd(); return; }
          doMove(m);
        }, 420);
      }

      boardEl.addEventListener('click', e => {
        const sq = e.target.closest('.sq');
        if (!sq || done || thinking) return;
        if (mode === 'bot' && turn !== 'w') return;
        const i = +sq.dataset.i;
        const p = b[i];
        if (p && p[0] === turn) {
          sel = i; api.sfx('tap'); render(); return;
        }
        const m = legal.find(x => x.to === i);
        if (m) doMove(m);
        else if (sel >= 0) { sel = -1; render(); }
      });

      $('#cMode', stage).addEventListener('click', e => {
        const b2 = e.target.closest('button'); if (!b2) return;
        mode = b2.dataset.m;
        $$('#cMode button', stage).forEach(x => x.classList.toggle('active', x === b2));
        api.sfx('tap');
        reset();
      });
      $('#cDiff', stage).addEventListener('click', e => {
        const b2 = e.target.closest('button'); if (!b2) return;
        diff = b2.dataset.d;
        $$('#cDiff button', stage).forEach(x => x.classList.toggle('active', x === b2));
        api.sfx('tap');
        reset();
      });

      mode = 'bot'; diff = 'medium';
      reset();
      api.sub("Bot yoki do'st bilan");
    }
  });
})();
