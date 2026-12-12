/* ================= Marafon — cheksiz avtomatik darajalar ================= */
(function () {
  'use strict';

  function mkQ(q, correct, pool, emoji, exp) {
    const opts = [String(correct)];
    const rest = shuffle(pool.map(String).filter(v => v !== String(correct)));
    for (const v of rest) { if (opts.length >= 4) break; if (!opts.includes(v)) opts.push(v); }
    shuffle(opts);
    return { q, o: opts, a: opts.indexOf(String(correct)), e: exp || '', emoji: emoji || '❓' };
  }

  function near(ans, extra) {
    const set = new Set([String(ans)]);
    (extra || []).forEach(v => { if (set.size < 4) set.add(String(v)); });
    let k = 1;
    while (set.size < 4) { set.add(String(ans + (k % 2 ? k : -k))); k++; }
    return Array.from(set);
  }

  /* ---------- Generatorlar (har chaqiruvda yangi savol) ---------- */
  function genArith(lv) {
    const big = 10 + lv * 12;
    const op = pick(['+', '-', '×', '÷']);
    let a, b, ans;
    if (op === '+') { a = rnd(big) + 5; b = rnd(big) + 5; ans = a + b; }
    else if (op === '-') { a = rnd(big) + 20; b = rnd(big) + 5; if (b > a) [a, b] = [b, a]; ans = a - b; }
    else if (op === '×') { a = 2 + rnd(Math.min(12, 3 + lv)); b = 2 + rnd(Math.min(12, 3 + lv)); ans = a * b; }
    else { b = 2 + rnd(9); ans = 2 + rnd(big / 3 + 5); a = b * ans; }
    return mkQ(a + ' ' + op + ' ' + b + ' = ?', ans, near(ans, [ans + 10, ans - 10, ans + 1, ans - 1]), '🧮', a + ' ' + op + ' ' + b + ' = ' + ans);
  }

  function genPercent(lv) {
    const amt = (2 + rnd(8 + lv)) * 1000, pct = pick([10, 20, 25, 50, 5]);
    const ans = Math.round(amt * pct / 100);
    return mkQ(amt + " so'mning " + pct + ' foizi qancha?', ans,
      near(ans, [ans * 2, Math.round(amt - ans), Math.round(ans / 2)]), '💯',
      amt + ' × ' + pct + ' ÷ 100 = ' + ans);
  }

  function genSeq(lv) {
    if (ran(2)) {
      const a = 1 + rnd(9 + lv), d = 2 + rnd(4 + lv);
      const seq = [a, a + d, a + 2 * d, a + 3 * d], ans = a + 4 * d;
      return mkQ(seq.join(', ') + ', ... keyingi son?', ans, near(ans, [ans + d, ans - d, ans + 1]), '🔢', 'Har safar +' + d + ' — keyingi ' + ans);
    }
    const a = 1 + rnd(3), r = 2 + rnd(2);
    const seq = [a, a * r, a * r * r], ans = a * r * r * r;
    return mkQ(seq.join(', ') + ', ... keyingi son?', ans, near(ans, [ans * r, ans - 1, ans + r]), '🔢', 'Har safar ×' + r + ' — keyingi ' + ans);
  }

  const ODD = [
    ['olma', 'nok', 'banan', 'sabzi'], ['mushuk', 'it', 'sigir', 'stol'],
    ['qizil', "ko'k", 'yashil', 'kub'], ['dushanba', 'seshanba', 'yoz', 'juma'],
    ['kvadrat', 'aylana', 'uchburchak', 'kitob'], ['bug‘doy', 'guruch', 'paxta', 'televizor'],
    ['gitara', 'baraban', 'skripka', 'qalam'], ['yurak', 'o‘pka', 'buyrak', 'telefon'],
    ['traktor', 'avtobus', 'velosiped', 'daraxt'], ['qish', 'bahor', 'yoz', 'stol']
  ];
  function genOdd() {
    const g = pick(ODD);
    const ans = g[3];
    return mkQ('Qaysi so‘z ortiqcha: ' + g.join(', ') + '?', ans, g.slice(0, 3), '🧩', '«' + ans + '» boshqalariga to‘g‘ri kelmaydi.');
  }

  const UNITS = [
    ['1 km necha metr?', '1000 m', ['100 m', '10 m', '10000 m'], '📏'],
    ['1 soat necha daqiqa?', '60 daqiqa', ['30 daqiqa', '100 daqiqa', '90 daqiqa'], '⏰'],
    ['1 kg necha gramm?', '1000 g', ['100 g', '10 g', '10000 g'], '⚖️'],
    ['1 sutka necha soat?', '24 soat', ['12 soat', '48 soat', '60 soat'], '🌙'],
    ['1 metr necha santimetr?', '100 sm', ['10 sm', '1000 sm', '50 sm'], '📐'],
    ['1 yil necha oy?', '12 oy', ['10 oy', '24 oy', '6 oy'], '📅'],
    ['1 tonna necha kilogramm?', '1000 kg', ['100 kg', '10 kg', '10000 kg'], '🏋️'],
    ['1 daqiqa necha sekund?', '60 s', ['30 s', '100 s', '90 s'], '⏱']
  ];
  function genUnit() {
    const u = pick(UNITS);
    return mkQ(u[0], u[1], u[2], u[3], u[0] + ' — ' + u[1]);
  }

  function genSquare(lv) {
    const n = 2 + rnd(8 + lv);
    if (ran(2)) {
      const ans = n * n;
      return mkQ(n + ' ning kvadrati nechaga teng?', ans, near(ans, [n * 2, ans + n, ans - n]), '✖️', n + ' × ' + n + ' = ' + ans);
    }
    const ans = n * n * n;
    return mkQ(n + ' ning kubi nechaga teng?', ans, near(ans, [n * n, ans + n, ans - n]), '🧊', n + ' × ' + n + ' × ' + n + ' = ' + ans);
  }

  function genGeometry() {
    const a = 3 + rnd(12), b = 3 + rnd(12);
    if (ran(2)) {
      const ans = a * b;
      return mkQ("To'g'ri to'rtburchak tomonlari " + a + ' va ' + b + '. Yuzi qancha?', ans,
        near(ans, [2 * (a + b), a + b, ans + a]), '📐', 'Yuz = a × b = ' + a + ' × ' + b + ' = ' + ans);
    }
    const ans = 2 * (a + b);
    return mkQ("To'g'ri to'rtburchak tomonlari " + a + ' va ' + b + '. Perimetri qancha?', ans,
      near(ans, [a * b, a + b, ans + 2]), '📏', 'Perimetr = 2 × (' + a + ' + ' + b + ') = ' + ans);
  }

  function genTime() {
    const h1 = 6 + rnd(10), m1 = pick([0, 15, 30, 45]);
    const add = 15 + rnd(46);
    let total = h1 * 60 + m1 + add;
    const h2 = Math.floor(total / 60) % 24, m2 = total % 60;
    const pad = n => String(n).padStart(2, '0');
    const ans = add + ' daqiqa';
    return mkQ('Soat ' + h1 + ':' + pad(m1) + ' dan ' + h2 + ':' + pad(m2) + ' gacha necha daqiqa o‘tadi?', ans,
      near(add, [add + 15, add - 15, add + 30]), '⏰',
      h1 + ':' + pad(m1) + ' → ' + h2 + ':' + pad(m2) + ' = ' + ans);
  }

  function genMoney(lv) {
    const price = (1 + rnd(9 + lv)) * 1000, qty = 2 + rnd(5), paid = price * qty + (1 + rnd(5)) * 1000;
    const ans = paid - price * qty;
    return mkQ(qty + ' ta mahsulot ' + price + " so'mdan. " + paid + " so'm to'landi. Qaytim qancha?", ans,
      near(ans, [ans + 1000, ans - 1000, price]), '💵',
      'Jami: ' + price * qty + " so'm; qaytim: " + paid + ' − ' + price * qty + ' = ' + ans);
  }

  function genWord(lv) {
    const boxes = 3 + rnd(6 + Math.min(lv, 6)), per = 4 + rnd(8);
    const ans = boxes * per;
    return mkQ(boxes + " quti bor, har birida " + per + " ta olma. Jami nechta olma?", ans,
      near(ans, [boxes + per, ans + per, ans - boxes]), '🍎',
      boxes + ' × ' + per + ' = ' + ans);
  }

  const GENS = [genArith, genPercent, genSeq, genOdd, genUnit, genSquare, genGeometry, genTime, genMoney, genWord];
  const ran = n => Math.random() < 1 / n;
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function levelQuestions(lv) {
    const out = [], used = new Set();
    let guard = 0;
    while (out.length < 10 && guard++ < 200) {
      const q = pick(GENS)(lv);
      if (used.has(q.q)) continue;
      used.add(q.q);
      out.push(q);
    }
    return out;
  }

  reg({
    id: 'marathon', name: 'Marafon', icon: '🚀', cat: 'Bilim',
    desc: 'Cheksiz darajalar: har daraja yangi 10 savol. 10 milliondan ortiq kombinatsiya!',
    how: [
      "Har darajada 10 ta avtomatik savol beriladi — savollar hech qachon tugamaydi.",
      "To'g'ri javob +10 ball, qiyin savol ko'proq foyda beradi.",
      "10 savol tugagach keyingi daraja ochiladi va savollar yanada qiyinlashadi.",
      "Darajangiz shu qurilmada saqlanadi — qaytganingizda davom etasiz.",
      "Cheksiz mashq: matematika, mantiq, foiz, geometriya, pul va vaqt."
    ],
    init(stage, api) {
      let level = Math.max(1, +LS.get('marathon_level', 1) || 1);
      let qs, idx, score = 0, locked = false;
      const totalBest = +LS.get('best_marathon', 0) || 0;

      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Daraja <b id="mrLv">1</b></span>
            <span class="score-pill">Savol <b id="mrIdx">1/10</b></span>
            <span class="score-pill">Ball <b id="mrScore">0</b></span>
          </div>
          <div class="score-pill" id="mrBest">🏆 ${totalBest}</div>
        </div>
        <div class="quiz">
          <div class="progressbar"><i id="mrProg"></i></div>
          <div class="q-card">
            <span class="q-emoji" id="mrEmoji">🚀</span>
            <p class="q-text" id="mrText"></p>
            <div class="q-opts" id="mrOpts"></div>
            <div class="q-result" id="mrRes"></div>
            <div class="q-foot"><button class="btn primary" id="mrNext" hidden>Keyingi →</button></div>
          </div>
        </div>`;

      const optsEl = $('#mrOpts', stage), resEl = $('#mrRes', stage), nextBtn = $('#mrNext', stage);

      function startLevel() {
        qs = levelQuestions(level);
        idx = 0; locked = false;
        $('#mrLv').textContent = level;
        draw();
      }

      function draw() {
        locked = false;
        const q = qs[idx];
        $('#mrIdx').textContent = (idx + 1) + '/10';
        $('#mrProg').style.width = (idx / 10 * 100) + '%';
        $('#mrEmoji').textContent = q.emoji;
        $('#mrText').textContent = q.q;
        resEl.className = 'q-result';
        resEl.innerHTML = '';
        nextBtn.hidden = true;
        nextBtn.textContent = idx === 9 ? 'Daraja tugadi →' : 'Keyingi →';
        optsEl.innerHTML = q.o.map((t, i) =>
          '<button class="q-opt" data-i="' + i + '"><span class="k">' + 'ABCD'[i] + '</span><span>' + esc(t) + '</span></button>').join('');
      }

      optsEl.addEventListener('click', e => {
        const btn = e.target.closest('.q-opt');
        if (!btn || locked) return;
        locked = true;
        const q = qs[idx], pickI = +btn.dataset.i, good = pickI === q.a;
        $$('.q-opt', optsEl).forEach((b, i) => {
          b.disabled = true;
          if (i === q.a) b.classList.add('correct');
        });
        if (good) {
          score += 10;
          api.sfx('ok');
          resEl.className = 'q-result ok show';
          resEl.innerHTML = '<b>✅ To‘g‘ri!</b><br>' + (q.e ? esc(q.e) : '');
        } else {
          btn.classList.add('wrong');
          api.sfx('no');
          resEl.className = 'q-result no show';
          resEl.innerHTML = '<b>❌ Xato!</b> To‘g‘ri javob: <b>' + esc(q.o[q.a]) + '</b><br>' + (q.e ? esc(q.e) : '');
        }
        $('#mrScore').textContent = score;
        nextBtn.hidden = false;
      });

      nextBtn.addEventListener('click', () => {
        idx++;
        if (idx >= 10) {
          const bonus = level * 5;
          score += bonus;
          $('#mrScore').textContent = score;
          LS.set('marathon_level', level + 1);
          api.score(score);
          api.sfx('level');
          const s = api.modal(`<div class="end-center">
            <span class="end-emoji">🚀</span>
            <h3>${level}-daraja tugadi!</h3>
            <p>Ball: <b>${score}</b> • Daraja bonusi: <b>+${bonus}</b></p>
            <p class="muted" style="font-size:13px">${level + 1}-daraja ochildi — savollar yanada qiyinlashadi.</p>
            <div class="end-btns">
              <button class="btn primary" id="mrGo">▶ ${level + 1}-darajaga</button>
              <button class="btn" id="mrHome">🏠 Bosh sahifa</button>
            </div>
          </div>`);
          $('#mrGo').onclick = () => { api.closeModal(); level++; startLevel(); };
          $('#mrHome').onclick = () => { api.closeModal(); const b = $('#backBtn'); if (b) b.click(); else location.reload(); };
          return;
        }
        draw();
      });

      api.sub('cheksiz • daraja ' + level);
      startLevel();
    }
  });
})();
