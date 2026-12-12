/* ================= Shashka ================= */
(function () {
  'use strict';
  const UP = [[-1, -1], [-1, 1]];
  const DOWN = [[1, -1], [1, 1]];
  const ALL = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const dirs = p => (p === 'W' || p === 'B') ? ALL : (p === 'w' ? UP : DOWN);
  const isWhite = p => p === 'w' || p === 'W';
  const isKing = p => p === 'W' || p === 'B';

  function captureSeqs(b, from, seen) {
    const p = b[from]; if (!p) return [];
    const r = (from / 8) | 0, c = from % 8, res = [];
    for (const [dr, dc] of dirs(p)) {
      const mr = r + dr, mc = c + dc, tr = r + 2 * dr, tc = c + 2 * dc;
      if (tr < 0 || tr > 7 || tc < 0 || tc > 7) continue;
      const mid = mr * 8 + mc, to = tr * 8 + tc, q = b[mid];
      if (!q || isWhite(q) === isWhite(p)) continue;
      if (seen.has(mid) || b[to]) continue;
      const nb = b.slice();
      nb[from] = ''; nb[mid] = ''; nb[to] = p;
      let promo = false;
      if (p === 'w' && to < 8) { nb[to] = 'W'; promo = true; }
      if (p === 'b' && to >= 56) { nb[to] = 'B'; promo = true; }
      const step = { from, to, cap: mid };
      if (promo) {
        res.push([step]);
      } else {
        const deeper = captureSeqs(nb, to, new Set([...seen, mid]));
        if (deeper.length) { for (const d of deeper) res.push([step, ...d]); }
        else res.push([step]);
      }
    }
    return res;
  }

  function simpleMoves(b, from) {
    const p = b[from]; if (!p) return [];
    const r = (from / 8) | 0, c = from % 8, res = [];
    for (const [dr, dc] of dirs(p)) {
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
      const to = rr * 8 + cc;
      if (!b[to]) res.push({ from, to });
    }
    return res;
  }

  function actionsFor(b, col) {
    const caps = [];
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (p && (p[0] === col)) {
        for (const seq of captureSeqs(b, i, new Set())) caps.push({ type: 'cap', seq });
      }
    }
    if (caps.length) return caps;
    const out = [];
    for (let i = 0; i < 64; i++) {
      const p = b[i];
      if (p && p[0] === col) for (const s of simpleMoves(b, i)) out.push({ type: 'move', seq: [s] });
    }
    return out;
  }

  function applySeq(b, seq) {
    for (const s of seq) {
      b[s.cap] = '';
      b[s.to] = b[s.from];
      b[s.from] = '';
    }
    const last = seq[seq.length - 1], p = b[last.to];
    if (p === 'w' && last.to < 8) b[last.to] = 'W';
    if (p === 'b' && last.to >= 56) b[last.to] = 'B';
    return b;
  }

  function evalSide(b) {
    let s = 0;
    for (let i = 0; i < 64; i++) {
      const p = b[i]; if (!p) continue;
      const w = isWhite(p), king = isKing(p), r = (i / 8) | 0;
      let v = king ? 180 : 100;
      v += (w ? (7 - r) : r) * 3;
      if (!king && ((w && r === 7) || (!w && r === 0))) v += 7;
      s += w ? -v : v;
    }
    return s;
  }

  function aiChoose(b, diff) {
    const acts = actionsFor(b, 'b');
    if (!acts.length) return null;
    if (diff === 'easy') {
      const caps = acts.filter(a => a.type === 'cap');
      if (caps.length && Math.random() < .7) {
        caps.sort((a, z) => z.seq.length - a.seq.length);
        return caps[0];
      }
      return pick(acts);
    }
    let scored = acts.map(a => {
      const nb = applySeq(b.slice(), a.seq);
      let score;
      if (diff === 'medium') {
        score = evalSide(nb);
        for (const oa of actionsFor(nb, 'w')) {
          if (oa.type === 'cap') score -= oa.seq.length * 28;
        }
        score += rnd(30) - 15;
      } else {
        const opp = actionsFor(nb, 'w');
        if (!opp.length) score = 9999;
        else {
          let worst = 1e9;
          for (const oa of opp) {
            const nn = applySeq(nb.slice(), oa.seq);
            worst = Math.min(worst, evalSide(nn));
          }
          score = worst;
        }
      }
      return { a, score };
    });
    scored.sort((x, y) => y.score - x.score);
    if (diff === 'medium' && scored.length > 2 && Math.random() < .15) return scored[1].a;
    return scored[0].a;
  }

  reg({
    id: 'checkers', name: 'Shashka', icon: '🔴', cat: 'Doska',
    desc: "Urish majburiy! Bot tuzoq qo'yadi, ehtiyot bo'ling.",
    how: [
      "Dona tanlang, keyin ko'k nuqtali katakka bosing.",
      "Raqib donasini sakrab olish uchun uning ustidan o'ting — bu «urish».",
      "Agar urish imkoni bo'lsa, oddiy yurish taqiqlanadi (majburiy urish).",
      "Oxirgi qatorga yetgan dona «damka» bo'ladi va har tomonga yuradi.",
      "Raqibning hamma donasi yo'qolsa yoki yura olmasa — siz yutdingiz.",
      "«👥 Do'st» rejimida ikki kishi bitta qurilmada o'ynaydi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="kStatus">Sizning yurishingiz (oq)</div>
          <div class="seg" id="kMode">
            <button data-m="bot" class="active">🤖 Bot</button>
            <button data-m="pvp">👥 Do'st</button>
          </div>
          <div class="seg" id="kDiff">
            <button data-d="easy">Oson</button>
            <button data-d="medium" class="active">O'rta</button>
            <button data-d="hard">Qiyin</button>
          </div>
        </div>
        <div class="board-wrap"><div class="board8" id="kBoard"></div></div>
        <p class="hint">Qizil halqa — urish, ko'k nuqta — oddiy yurish.</p>`;

      const boardEl = $('#kBoard', stage);
      const statusEl = $('#kStatus', stage);
      let b, turn, sel, acts, mustCap, last, done, thinking, mode, diff;

      function reset() {
        b = new Array(64).fill('');
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            if ((r + c) % 2 !== 1) continue;
            if (r < 3) b[r * 8 + c] = 'b';
            if (r > 4) b[r * 8 + c] = 'w';
          }
        }
        turn = 'w'; sel = -1; last = null; done = false; thinking = false;
        acts = actionsFor(b, turn);
        mustCap = acts.length > 0 && acts[0].type === 'cap';
        render(); updateStatus();
      }

      function updateStatus(check) {
        if (done) return;
        let txt;
        if (mode === 'pvp') txt = (turn === 'w' ? 'Oq' : 'Qora') + ' yurishi';
        else if (turn === 'w') txt = 'Sizning yurishingiz (oq)';
        else txt = thinking ? '🤔 Bot o‘ylayapti...' : 'Bot yurishi';
        if (mustCap && (mode === 'pvp' || turn === 'w')) txt += ' — <b class="gold-t">urish majburiy!</b>';
        statusEl.innerHTML = txt;
      }

      function pieceHTML(p) {
        const w = isWhite(p), k = isKing(p);
        return `<div class="chk ${w ? 'w' : 'b'}">${k ? '♛' : ''}</div>`;
      }

      function render() {
        const isPlayer = mode === 'pvp' || turn === 'w';
        let targets = [];
        if (sel >= 0 && isPlayer && !done) {
          for (const a of acts) {
            if (a.seq[0].from === sel) targets.push({ to: a.seq[0].to, cap: a.type === 'cap' });
          }
        }
        let html = '';
        for (let i = 0; i < 64; i++) {
          const r = (i / 8) | 0, c = i % 8, p = b[i];
          let cls = 'sq ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
          if (i === sel) cls += ' sel';
          if (last && (i === last.from || i === last.to)) cls += ' last';
          const t = targets.find(x => x.to === i);
          if (t) cls += t.cap ? ' capture' : ' legal';
          html += `<button type="button" class="${cls}" data-i="${i}">${p ? pieceHTML(p) : ''}</button>`;
        }
        boardEl.innerHTML = html;
      }

      function endCheck() {
        const has = b.some(p => p && p[0] === turn);
        const list = actionsFor(b, turn);
        if (has && list.length) return false;
        done = true;
        const winnerIsWhite = turn === 'b';
        if (mode === 'pvp') {
          api.end({
            win: true, emoji: '🏆', title: (winnerIsWhite ? 'Oq' : 'Qora') + ' yutdi!',
            text: 'Raqibning donalari tugadi yoki yura olmaydi.'
          });
        } else {
          api.sfx(winnerIsWhite ? 'win' : 'lose');
          api.end({
            win: winnerIsWhite, emoji: winnerIsWhite ? '🏆' : '😵',
            title: winnerIsWhite ? 'Siz yutdingiz!' : 'Bot yutdi.',
            text: winnerIsWhite ? "Ajoyib! Endi qiyinroq darajani sinab ko'ring." : "Majburiy urishni unutmang — bot shundan foydalandi."
          });
        }
        return true;
      }

      function finishTurn() {
        sel = -1;
        turn = turn === 'w' ? 'b' : 'w';
        acts = actionsFor(b, turn);
        mustCap = acts.length > 0 && acts[0].type === 'cap';
        if (endCheck()) return;
        render(); updateStatus();
        if (mode === 'bot' && turn === 'b') scheduleAI();
      }

      function scheduleAI() {
        thinking = true; updateStatus();
        api.timer(() => {
          if (done) return;
          const a = aiChoose(b, diff);
          thinking = false;
          if (!a) { endCheck(); return; }
          applySeq(b, a.seq);
          last = { from: a.seq[0].from, to: a.seq[a.seq.length - 1].to };
          api.sfx('pop');
          finishTurn();
        }, 520);
      }

      boardEl.addEventListener('click', e => {
        const sq = e.target.closest('.sq');
        if (!sq || done || thinking) return;
        if (mode === 'bot' && turn !== 'w') return;
        const i = +sq.dataset.i, p = b[i];
        if (p && p[0] === turn) {
          const mine = acts.filter(a => a.seq[0].from === i);
          if (!mine.length) {
            api.toast(mustCap ? 'Urish majburiy — boshqa donani tanlang' : "Bu dona yura olmaydi");
            api.sfx('no');
            return;
          }
          sel = i; api.sfx('tap'); render(); return;
        }
        const options = acts.filter(a => a.seq[0].from === sel && a.seq[0].to === i);
        if (options.length) {
          options.sort((a, z) => z.seq.length - a.seq.length);
          const a = options[0];
          applySeq(b, a.seq);
          last = { from: a.seq[0].from, to: a.seq[a.seq.length - 1].to };
          api.sfx(a.type === 'cap' ? 'ok' : 'pop');
          finishTurn();
        } else if (sel >= 0) {
          sel = -1; render();
        }
      });

      $('#kMode', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        mode = btn.dataset.m;
        $$('#kMode button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });
      $('#kDiff', stage).addEventListener('click', e => {
        const btn = e.target.closest('button'); if (!btn) return;
        diff = btn.dataset.d;
        $$('#kDiff button', stage).forEach(x => x.classList.toggle('active', x === btn));
        api.sfx('tap'); reset();
      });

      mode = 'bot'; diff = 'medium';
      reset();
      api.sub('Bot yoki do‘st bilan');
    }
  });
})();
