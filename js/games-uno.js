/* ================= UNO ================= */
(function () {
  'use strict';
  const COLOR_NAMES = { r: 'Qizil', y: 'Sariq', g: 'Yashil', b: "Ko'k" };
  const SYM = { skip: '⊘', rev: '⇄', d2: '+2', wild: '🎨', w4: '+4' };
  const PLAYERS = [
    { name: 'Siz', av: '🙂' },
    { name: 'Aziz', av: '🧑' },
    { name: 'Dilnoza', av: '👩' }
  ];

  function buildDeck() {
    const d = []; let id = 0;
    for (const c of ['r', 'y', 'g', 'b']) {
      d.push({ c, v: '0', id: id++ });
      for (let n = 1; n <= 9; n++) {
        d.push({ c, v: String(n), id: id++ });
        d.push({ c, v: String(n), id: id++ });
      }
      for (const v of ['skip', 'rev', 'd2']) {
        d.push({ c, v, id: id++ });
        d.push({ c, v, id: id++ });
      }
    }
    for (let i = 0; i < 4; i++) {
      d.push({ c: 'w', v: 'wild', id: id++ });
      d.push({ c: 'w', v: 'w4', id: id++ });
    }
    return d;
  }

  function cardHTML(c) {
    const face = c.v === 'wild' ? '🎨' : c.v === 'w4' ? '+4' : (SYM[c.v] || c.v);
    const corner = c.v === 'wild' ? 'W' : c.v === 'w4' ? '+4' : (SYM[c.v] || c.v);
    const center = c.c === 'w' ? `<span class="zw">${face}</span>` : face;
    return `<div class="uno-card ${c.c}">
      <span class="corner">${corner}</span>
      <span class="center-sym">${center}</span>
      <span class="corner b">${corner}</span>
    </div>`;
  }

  reg({
    id: 'uno', name: 'UNO', icon: '🃏', cat: 'Doska',
    desc: "2 botga qarshi kartali jang. Rang yoki raqamni moslashtiring.",
    how: [
      "Qo'lingizdagi karta stol ustidagi karta bilan bir xil rang yoki bir xil raqam/belgi bo'lsa o'ynaladi.",
      "Mos karta yo'q bo'lsa «🃏 Karta olish» tugmasini bosing. Olgan kartangiz mos kelsa — o'ynang.",
      "«+2» — keyingi o'yinchi 2 karta oladi va navbatni o'tkazadi. «+4» — 4 karta oladi.",
      "«⊘» — keyingi o'yinchini o'tkazib yuboradi. «⇄» — yo'nalishni teskari qiladi.",
      "Rangli karta (🎨) o'ynaganda yangi rangni o'zingiz tanlaysiz.",
      "Birinchi bo'lib qo'lingizni bo'shatgan g'olib bo'ladi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="uno-wrap">
          <div class="uno-bots" id="uBots"></div>
          <div class="uno-table">
            <div class="uno-pile" id="uDeck" title="Karta olish"><div class="uno-back"></div></div>
            <div class="uno-pile" id="uDiscard"></div>
            <div class="uno-color" id="uColor" title="Joriy rang"></div>
          </div>
          <div class="uno-turn" id="uTurn"></div>
          <div class="uno-hand" id="uHand"></div>
          <div class="uno-actions">
            <button class="btn" id="uDraw">🃏 Karta olish</button>
            <button class="btn ghost" id="uPass" disabled>⏭ Navbatni o'tkazish</button>
          </div>
          <p class="hint">Yonib turgan karta — o'ynash mumkin degani. Xira kartalar mos emas.</p>
        </div>`;

      const botsEl = $('#uBots', stage), handEl = $('#uHand', stage), discEl = $('#uDiscard', stage);
      const colorEl = $('#uColor', stage), turnEl = $('#uTurn', stage);
      let pile, discard, hands, curColor, turn, dir, done, busy, canPass;

      const top = () => discard[discard.length - 1];
      const next = who => (who + dir + 3) % 3;
      const canPlay = c => c.c === 'w' || c.c === curColor || c.v === top().v;

      function refill() {
        if (discard.length < 2) return;
        const t = discard.pop();
        const rest = discard.splice(0, discard.length);
        shuffle(rest);
        pile.push(...rest);
        discard.push(t);
      }
      function draw(who, n) {
        for (let k = 0; k < n; k++) {
          if (!pile.length) refill();
          if (!pile.length) break;
          hands[who].push(pile.pop());
        }
      }

      function start() {
        pile = shuffle(buildDeck());
        discard = [];
        hands = [[], [], []];
        for (let k = 0; k < 7; k++) for (let p = 0; p < 3; p++) hands[p].push(pile.pop());
        let first;
        do { first = pile.pop(); } while (first.v.length > 1 && first.v !== '0' || !/^[0-9]$/.test(first.v));
        discard.push(first);
        curColor = first.c;
        turn = 0; dir = 1; done = false; busy = false; canPass = false;
        render(); updateTurn();
      }

      function render() {
        botsEl.innerHTML = [1, 2].map(i => `
          <div class="uno-bot ${turn === i && !done ? 'turn' : ''}">
            <div class="av">${PLAYERS[i].av}</div>
            <div><div class="nm">${PLAYERS[i].name}</div><div class="cnt">${hands[i].length} karta</div></div>
          </div>`).join('');

        handEl.innerHTML = hands[0].map((c, i) => {
          const ok = canPlay(c) && turn === 0 && !done && !busy;
          return `<button class="uno-card ${c.c} ${ok ? 'playable' : 'dim'}" data-i="${i}" title="${ok ? 'O‘ynash' : 'Mos emas'}">
            ${cardHTML(c).replace(/^<div class="uno-card[^>]*>/, '').replace(/<\/div>$/, '')}
          </button>`;
        }).join('');

        discEl.innerHTML = cardHTML(top());
        colorEl.className = 'uno-color ' + (curColor || 'r');
        colorEl.textContent = curColor === 'w' ? '?' : '';
        $('#uDraw', stage).disabled = !(turn === 0 && !busy && !done);
        $('#uPass', stage).disabled = !(turn === 0 && canPass && !busy && !done);
      }

      function updateTurn() {
        if (done) return;
        if (turn === 0) turnEl.innerHTML = busy ? '⏳ Kutib turing...' : '<b>Sizning navbatingiz</b> — karta tanlang';
        else turnEl.innerHTML = `${PLAYERS[turn].av} <b>${PLAYERS[turn].name}</b> o'ylayapti...`;
      }

      function botColor(who) {
        const cnt = { r: 0, y: 0, g: 0, b: 0 };
        hands[who].forEach(c => { if (c.c !== 'w') cnt[c.c]++; });
        let best = 'r';
        for (const k of ['y', 'g', 'b']) if (cnt[k] > cnt[best]) best = k;
        return best;
      }

      function botPick(who) {
        const opts = hands[who].map((c, i) => ({ c, i })).filter(x => canPlay(x.c));
        if (!opts.length) return null;
        const nextLen = hands[next(who)].length;
        let best = null, bestScore = -1e9;
        for (const o of opts) {
          let s = 5;
          if (o.c.v === 'd2') s = 26 + (nextLen <= 2 ? 30 : 0);
          else if (o.c.v === 'skip') s = 22 + (nextLen <= 2 ? 26 : 0);
          else if (o.c.v === 'rev') s = 14;
          else if (o.c.v === 'w4') s = 18 + (nextLen <= 2 ? 34 : -10);
          else if (o.c.v === 'wild') s = 10 + (nextLen <= 2 ? 24 : -6);
          else s = 4 + (o.c.c === curColor ? 3 : 0);
          s += Math.random() * 4;
          if (s > bestScore) { bestScore = s; best = o; }
        }
        return best;
      }

      function doPlay(who, idx, chosenColor) {
        const c = hands[who][idx];
        if (!c || done) return;
        hands[who].splice(idx, 1);
        discard.push(c);
        curColor = c.c === 'w' ? (chosenColor || botColor(who)) : c.c;
        api.sfx('ok');
        render();
        if (hands[who].length === 1) api.toast(PLAYERS[who].name + ' — UNO!', 1200);
        if (hands[who].length === 0) { finish(who); return; }
        let ni = next(who);
        if (c.v === 'rev') { dir = -dir; ni = next(who); }
        if (c.v === 'skip') {
          api.toast(PLAYERS[ni].name + ' navbatni o‘tkazdi', 1200);
          turn = next(ni);
        } else if (c.v === 'd2' || c.v === 'w4') {
          const n = c.v === 'd2' ? 2 : 4;
          draw(ni, n);
          api.toast(PLAYERS[ni].name + ' ' + n + ' karta oldi', 1200);
          turn = next(ni);
        } else {
          turn = ni;
        }
        beginTurn();
      }

      function finish(winner) {
        done = true;
        render();
        const won = winner === 0;
        api.sfx(won ? 'win' : 'lose');
        if (won) api.score(100);
        api.end({
          win: won, emoji: won ? '🎉' : '😵',
          title: won ? 'UNO! Siz yutdingiz!' : PLAYERS[winner].name + ' yutdi.',
          text: won ? "Qo'lingizni birinchi bo'lib bo'shatdingiz. Ajoyib!" : "Bot tezroq qo'lini bo'shatdi. Yana urinib ko'ring!"
        });
      }

      function beginTurn() {
        if (done) return;
        canPass = false;
        if (turn === 0) { busy = false; render(); updateTurn(); return; }
        busy = true; updateTurn(); render();
        api.timer(botAct, 850);
      }

      function botAct() {
        if (done || turn === 0) return;
        const who = turn;
        const pickCard = botPick(who);
        if (pickCard) {
          doPlay(who, pickCard.i);
        } else {
          draw(who, 1);
          api.sfx('tap');
          render();
          api.timer(() => {
            if (done) return;
            turn = next(who);
            beginTurn();
          }, 520);
        }
      }

      function askColor(onPick) {
        api.modal(`<h3>🎨 Rang tanlang</h3>
          <div class="row" style="gap:12px;margin-top:14px">
            ${['r', 'y', 'g', 'b'].map(c => `<button class="uno-color ${c}" data-c="${c}" style="width:72px;height:72px">${COLOR_NAMES[c]}</button>`).join('')}
          </div>
          <p class="muted" style="text-align:center;margin-top:12px;font-size:13px">Yopmoqchi bo'lsangiz ✕ ni bosing — karta o'ynalmaydi.</p>`);
        $$('[data-c]', $('#modalBody')).forEach(btn => {
          btn.onclick = () => { api.closeModal(); onPick(btn.dataset.c); };
        });
      }

      handEl.addEventListener('click', e => {
        const btn = e.target.closest('[data-i]');
        if (!btn || done || busy || turn !== 0) return;
        const idx = +btn.dataset.i;
        const c = hands[0][idx];
        if (!c) return;
        if (!canPlay(c)) {
          api.sfx('no');
          api.toast("❌ Xato — bu karta rangga ham, raqamga ham mos emas");
          return;
        }
        if (c.c === 'w') {
          askColor(col => doPlay(0, idx, col));
        } else {
          doPlay(0, idx);
        }
      });

      $('#uDraw', stage).onclick = () => {
        if (done || busy || turn !== 0) return;
        draw(0, 1);
        api.sfx('flip');
        const c = hands[0][hands[0].length - 1];
        if (c && canPlay(c)) {
          canPass = true;
          api.toast('Karta mos keldi — o‘ynang yoki navbatni o‘tkazing');
          render();
        } else {
          api.toast('Mos karta yo‘q — navbat o‘tdi');
          turn = next(0);
          beginTurn();
        }
      };
      $('#uPass', stage).onclick = () => {
        if (!canPass || done) return;
        turn = next(0);
        beginTurn();
      };
      $('#uDeck', stage).onclick = () => $('#uDraw', stage).click();

      start();
      api.sub('3 o‘yinchi • 2 bot');
    }
  });
})();
