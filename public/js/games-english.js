/* =========================================================
   INGLIZ TILI PAKETI — 3 ta o'yin
   1) So'z tarjimasi (test)   2) Harflardan so'z yig'ish
   3) Emoji ↔ so'z juftlari (xotira)
   ========================================================= */

const EN_WORDS = [
  /* Oson — A1 */
  [
    { e: "🐱", en: "cat", uz: "mushuk" },
    { e: "🐶", en: "dog", uz: "it" },
    { e: "🍎", en: "apple", uz: "olma" },
    { e: "📖", en: "book", uz: "kitob" },
    { e: "🏠", en: "house", uz: "uy" },
    { e: "💧", en: "water", uz: "suv" },
    { e: "☀️", en: "sun", uz: "quyosh" },
    { e: "🌳", en: "tree", uz: "daraxt" },
    { e: "🚗", en: "car", uz: "mashina" },
    { e: "🐦", en: "bird", uz: "qush" },
    { e: "🥛", en: "milk", uz: "sut" },
    { e: "🍞", en: "bread", uz: "non" },
    { e: "🏫", en: "school", uz: "maktab" },
    { e: "🤝", en: "friend", uz: "do'st" },
    { e: "👨‍👩‍👧", en: "family", uz: "oila" },
    { e: "🐟", en: "fish", uz: "baliq" },
    { e: "🌸", en: "flower", uz: "gul" },
    { e: "🚪", en: "door", uz: "eshik" },
    { e: "✋", en: "hand", uz: "qo'l" },
    { e: "👁️", en: "eye", uz: "ko'z" }
  ],
  /* O'rta — A2 */
  [
    { e: "🍳", en: "kitchen", uz: "oshxona" },
    { e: "🌉", en: "bridge", uz: "ko'prik" },
    { e: "🌦️", en: "weather", uz: "ob-havo" },
    { e: "🏖️", en: "holiday", uz: "dam olish" },
    { e: "📚", en: "library", uz: "kutubxona" },
    { e: "🛒", en: "market", uz: "bozor" },
    { e: "🩺", en: "doctor", uz: "shifokor" },
    { e: "👩‍🏫", en: "teacher", uz: "o'qituvchi" },
    { e: "⛰️", en: "mountain", uz: "tog'" },
    { e: "🏞️", en: "river", uz: "daryo" },
    { e: "🥞", en: "breakfast", uz: "nonushta" },
    { e: "🌆", en: "evening", uz: "kechqurun" },
    { e: "👕", en: "clothes", uz: "kiyim" },
    { e: "🎫", en: "ticket", uz: "chipta" },
    { e: "🧳", en: "journey", uz: "sayohat" },
    { e: "💬", en: "message", uz: "xabar" },
    { e: "❓", en: "question", uz: "savol" },
    { e: "✅", en: "answer", uz: "javob" },
    { e: "💪", en: "healthy", uz: "sog'lom" },
    { e: "⚠️", en: "dangerous", uz: "xavfli" }
  ],
  /* Qiyin — B1 */
  [
    { e: "🌍", en: "environment", uz: "atrof-muhit" },
    { e: "🏛️", en: "government", uz: "hukumat" },
    { e: "🚪", en: "opportunity", uz: "imkoniyat" },
    { e: "🎓", en: "experience", uz: "tajriba" },
    { e: "🧠", en: "knowledge", uz: "bilim" },
    { e: "🤝", en: "agreement", uz: "kelishuv" },
    { e: "📣", en: "encourage", uz: "rag'batlantirmoq" },
    { e: "📈", en: "improve", uz: "yaxshilamoq" },
    { e: "💎", en: "valuable", uz: "qimmatli" },
    { e: "🏺", en: "ancient", uz: "qadimiy" },
    { e: "🧍", en: "ordinary", uz: "oddiy" },
    { e: "🔑", en: "possible", uz: "mumkin" },
    { e: "🛡️", en: "responsibility", uz: "mas'uliyat" },
    { e: "👥", en: "population", uz: "aholi" },
    { e: "💻", en: "technology", uz: "texnologiya" },
    { e: "🗣️", en: "describe", uz: "tasvirlamoq" },
    { e: "⭐", en: "prefer", uz: "afzal ko'rmoq" },
    { e: "🚧", en: "avoid", uz: "qochmoq" },
    { e: "🏆", en: "achieve", uz: "erishmoq" },
    { e: "📞", en: "communicate", uz: "muloqot qilmoq" }
  ]
];

function enSpeak(text) {
  if (!('speechSynthesis' in window)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-US';
    u.rate = 0.9;
    speechSynthesis.speak(u);
  } catch (e) { /* ovoz yo'q bo'lsa jim o'tadi */ }
}

function enStopSpeak() {
  if ('speechSynthesis' in window) { try { speechSynthesis.cancel(); } catch (e) {} }
}

/* ---------- 1. So'z tarjimasi ---------- */
reg({
  id: 'enquiz', name: "So'z tarjimasi", icon: '🇬🇧', cat: 'Ingliz tili',
  desc: "Inglizcha so'zning tarjimasini toping — 3 daraja.",
  how: [
    "Savol chiqadi: inglizcha so'z yoki o'zbekcha tarjima.",
    "4 variantdan to'g'risini tanlang.",
    "Xato qilsangiz «❌ Xato!» chiqadi va to'g'ri javob ko'rsatiladi.",
    "Har to'g'ri javob 10 ball. Bir turda 10 ta savol bor.",
    "«🔊 Talaffuz» tugmasi inglizcha so'zni ovoz bilan o'qiydi."
  ],
  init(stage, api) {
    stage.innerHTML = `
      <div class="hud">
        <div class="status" id="enStatus">Tarjimani tanlang</div>
        <div class="seg" id="enDiff">
          <button data-n="0" class="active">Oson</button>
          <button data-n="1">O'rta</button>
          <button data-n="2">Qiyin</button>
        </div>
        <div class="scorebar">
          <span class="score-pill">Savol <b id="enNum">1/10</b></span>
          <span class="score-pill">Ball <b id="enScore">0</b></span>
        </div>
      </div>
      <div class="quiz">
        <div class="q-card">
          <span class="q-emoji" id="enEmoji"></span>
          <p class="q-text" id="enQ"></p>
          <div class="q-opts" id="enOpts"></div>
          <div class="q-result" id="enRes"></div>
          <div class="q-foot" style="justify-content:space-between;align-items:center">
            <button class="pill-btn" id="enSpeak">🔊 Talaffuz</button>
            <button class="btn primary" id="enNext" hidden>Keyingi →</button>
          </div>
        </div>
      </div>`;

    const optsEl = $('#enOpts', stage), resEl = $('#enRes', stage), nextBtn = $('#enNext', stage);
    const speakBtn = $('#enSpeak', stage);
    if (!('speechSynthesis' in window)) speakBtn.hidden = true;
    let level = 0, idx = 0, score = 0, qs = [], item = null, locked = false, done = false;

    function build() {
      const pool = EN_WORDS[level];
      qs = shuffle(pool.slice()).slice(0, Math.min(10, pool.length)).map(q => {
        const en2uz = Math.random() < 0.5;
        const key = en2uz ? 'uz' : 'en';
        const others = shuffle(pool.filter(w => w.en !== q.en)).slice(0, 3).map(w => w[key]);
        return {
          q, en2uz,
          opts: shuffle([q[key], ...others])
        };
      });
      idx = 0; score = 0; done = false; locked = false;
      $('#enScore', stage).textContent = '0';
      draw();
    }

    function draw() {
      locked = false;
      item = qs[idx];
      $('#enNum', stage).textContent = (idx + 1) + '/10';
      $('#enEmoji', stage).textContent = item.q.e;
      $('#enQ', stage).textContent = item.en2uz
        ? `“${item.q.en}” so'zining tarjimasi?`
        : `“${item.q.uz}” — inglizchada?`;
      resEl.className = 'q-result';
      resEl.innerHTML = '';
      nextBtn.hidden = true;
      nextBtn.textContent = idx === 9 ? 'Natija →' : 'Keyingi →';
      optsEl.innerHTML = item.opts.map((t, i) =>
        `<button class="q-opt" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${esc(t)}</span></button>`).join('');
      api.sfx('tap');
    }

    optsEl.addEventListener('click', e => {
      if (locked || done) return;
      const btn = e.target.closest('.q-opt');
      if (!btn) return;
      locked = true;
      const pick = item.opts[+btn.dataset.i];
      const right = item.q[item.en2uz ? 'uz' : 'en'];
      const good = pick === right;
      $$('.q-opt', optsEl).forEach((b, i) => {
        b.disabled = true;
        if (item.opts[i] === right) b.classList.add('correct');
      });
      if (good) {
        score += 10;
        api.sfx('ok');
        resEl.className = 'q-result ok show';
        resEl.innerHTML = `<b>✅ To'g'ri!</b> <b>${esc(item.q.en)}</b> — ${esc(item.q.uz)}`;
      } else {
        btn.classList.add('wrong');
        api.sfx('no');
        resEl.className = 'q-result no show';
        resEl.innerHTML = `<b>❌ Xato!</b> To'g'ri javob: <b>${esc(right)}</b><br><b>${esc(item.q.en)}</b> — ${esc(item.q.uz)}`;
      }
      $('#enScore', stage).textContent = score;
      nextBtn.hidden = false;
    });

    nextBtn.onclick = () => {
      if (idx >= 9) { finish(); return; }
      idx++;
      draw();
    };

    function finish() {
      done = true;
      api.score(score);
      api.sfx(score >= 60 ? 'win' : 'tap');
      api.end({
        win: score >= 60,
        emoji: score >= 90 ? '🏆' : '🇬🇧',
        title: score >= 90 ? "Ajoyib natija!" : score >= 60 ? "Yaxshi boshlanish!" : "Yana mashq qiling",
        text: `Ball: <b>${score}</b> / 100. Har kuni 10 ta so'z — bir oyda 300 ta so'z.`
      });
    }

    speakBtn.onclick = () => { if (item) enSpeak(item.q.en); };

    $('#enDiff', stage).addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('#enDiff button', stage).forEach(x => x.classList.toggle('active', x === b));
      level = +b.dataset.n;
      api.sfx('tap');
      build();
    });

    api.onExit(enStopSpeak);
    build();
    api.sub('10 savol');
  }
});

/* ---------- 2. Harflardan so'z yig'ish ---------- */
reg({
  id: 'enspell', name: "So'z yig'", icon: '🔤', cat: 'Ingliz tili',
  desc: "Harflarni tartibga solib, inglizcha so'zni yozing.",
  how: [
    "Rasm va o'zbekcha ma'nosi ko'rsatiladi.",
    "Pastdagi harflarni bosib, inglizcha so'zni yig'ing.",
    "«⌫ O'chirish» — oxirgi harfni olib tashlaydi.",
    "«Tekshirish» bilan javobni tekshiring. Xato bo'lsa «❌ Xato!» chiqadi.",
    "Bir turda 10 ta so'z. Har to'g'ri so'z 10 ball."
  ],
  init(stage, api) {
    stage.innerHTML = `
      <div class="hud">
        <div class="status" id="esStatus">So'zni yig'ing</div>
        <div class="seg" id="esDiff">
          <button data-n="0" class="active">Oson</button>
          <button data-n="1">O'rta</button>
          <button data-n="2">Qiyin</button>
        </div>
        <div class="scorebar">
          <span class="score-pill">So'z <b id="esNum">1/10</b></span>
          <span class="score-pill">Ball <b id="esScore">0</b></span>
        </div>
      </div>
      <div class="ana-wrap">
        <div class="q-emoji" id="esEmoji">🍎</div>
        <p class="q-text" id="esHint" style="margin-bottom:14px"></p>
        <div class="ana-slots" id="esSlots"></div>
        <div class="ana-bank" id="esBank"></div>
        <p id="esFeed" class="hint" style="min-height:22px"></p>
        <div class="row" style="justify-content:center">
          <button class="btn sm" id="esDel">⌫ O'chirish</button>
          <button class="btn primary sm" id="esCheck">Tekshirish</button>
        </div>
        <p class="hint">Harflarni bosib so'zni yig'ing, keyin «Tekshirish»ni bosing.</p>
      </div>`;

    const slotsEl = $('#esSlots', stage), bankEl = $('#esBank', stage), feedEl = $('#esFeed', stage);
    let level = 0, round = 0, score = 0, word = null, letters = [], picked = [], locked = false, done = false;

    function pickWord() {
      const pool = EN_WORDS[level];
      let w = pick(pool);
      let tries = 0;
      while (word && w.en === word.en && tries++ < 8) w = pick(pool);
      return w;
    }

    function build() {
      word = pickWord();
      letters = word.en.split('');
      for (let i = 0; i < 4; i++) {
        letters = shuffle(letters);
        if (letters.join('') !== word.en) break;
      }
      picked = [];
      locked = false;
      feedEl.textContent = '';
      feedEl.className = 'hint';
      $('#esEmoji', stage).textContent = word.e;
      $('#esHint', stage).textContent = `“${word.uz}” — inglizcha so'zni yig'ing`;
      $('#esNum', stage).textContent = (round + 1) + '/10';
      $('#esStatus', stage).textContent = 'Harflarni tartibga soling';
      render();
    }

    function render() {
      slotsEl.innerHTML = word.en.split('').map((ch, i) =>
        `<div class="ana-slot ${i < picked.length ? 'filled' : ''}">${i < picked.length ? esc(letters[picked[i]]) : ''}</div>`).join('');
      bankEl.innerHTML = letters.map((ch, i) =>
        `<button class="ana-tile ${picked.includes(i) ? 'used' : ''}" data-i="${i}">${esc(ch)}</button>`).join('');
    }

    bankEl.addEventListener('click', e => {
      const b = e.target.closest('[data-i]');
      if (!b || locked || done) return;
      const i = +b.dataset.i;
      if (picked.includes(i) || picked.length >= letters.length) return;
      picked.push(i);
      api.sfx('tap');
      render();
    });

    $('#esDel', stage).onclick = () => {
      if (locked || done || !picked.length) return;
      picked.pop();
      api.sfx('tap');
      render();
    };

    $('#esCheck', stage).onclick = () => {
      if (locked || done) return;
      if (picked.length < letters.length) { api.toast('Avval barcha harflarni tanlang'); return; }
      const ans = picked.map(i => letters[i]).join('');
      if (ans === word.en) {
        locked = true;
        score += 10;
        $('#esScore', stage).textContent = score;
        feedEl.className = 'q-result ok show';
        feedEl.innerHTML = `<b>✅ To'g'ri!</b> ${esc(word.en)} — ${esc(word.uz)}`;
        api.sfx('ok');
        enSpeak(word.en);
        api.timer(() => {
          round++;
          if (round >= 10) finish();
          else build();
        }, 900);
      } else {
        api.sfx('no');
        feedEl.className = 'q-result no show';
        feedEl.innerHTML = `<b>❌ Xato!</b> Yana urinib ko'ring.`;
        api.toast('❌ Xato!');
      }
    };

    function finish() {
      done = true;
      api.score(score);
      api.sfx(score >= 60 ? 'win' : 'tap');
      api.end({
        win: score >= 60,
        emoji: score >= 90 ? '🏆' : '🔤',
        title: score >= 90 ? "So'z boyligingiz zo'r!" : score >= 60 ? "Yaxshi natija!" : "Yana mashq qiling",
        text: `Ball: <b>${score}</b> / 100. 10 ta so'zning ${score / 10} tasini to'g'ri yozdingiz.`
      });
    }

    $('#esDiff', stage).addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('#esDiff button', stage).forEach(x => x.classList.toggle('active', x === b));
      level = +b.dataset.n;
      round = 0; score = 0; done = false;
      $('#esScore', stage).textContent = '0';
      api.sfx('tap');
      build();
    });

    api.onExit(enStopSpeak);
    build();
    api.sub("10 so'z");
  }
});

/* ---------- 3. Emoji ↔ so'z juftlari ---------- */
reg({
  id: 'enmatch', name: "So'z juftlari", icon: '🧩', cat: 'Ingliz tili',
  desc: "Emoji va inglizcha so'zni juftlab, xotirani mashq qiling.",
  how: [
    "Kartochkalarni ochib, emoji va inglizcha so'z juftini toping.",
    "Ikki karta mos kelsa — ular ochiq qoladi va so'z talaffuzi eshitiladi.",
    "Mos kelmasa, kartalar yopiladi. Yurishlar sanaladi.",
    "8 ta juftni toping. Yurish va vaqt qancha kam bo'lsa, ball shuncha yuqori.",
    "Darajani Oson / O'rta / Qiyin qilib o'zgartirish mumkin."
  ],
  init(stage, api) {
    stage.innerHTML = `
      <div class="hud">
        <div class="status" id="emStatus">Juftlarni toping</div>
        <div class="seg" id="emDiff">
          <button data-n="0" class="active">Oson</button>
          <button data-n="1">O'rta</button>
          <button data-n="2">Qiyin</button>
        </div>
        <div class="scorebar">
          <span class="score-pill">Topildi <b id="emFound">0/8</b></span>
          <span class="score-pill">Yurish <b id="emMoves">0</b></span>
          <span class="score-pill" id="emTime">⏱ 0:00</span>
        </div>
      </div>
      <div class="mem-grid en" id="emGrid"></div>
      <p class="hint">Emoji va inglizcha so'zni juftlang. Juft topilganda talaffuz eshitiladi.</p>`;

    const grid = $('#emGrid', stage);
    let level = 0, deck = [], cards = [], first = -1, lock = false, moves = 0, found = 0, done = false, sec = 0;

    function build() {
      const words = shuffle(EN_WORDS[level].slice()).slice(0, 8);
      deck = [];
      words.forEach(w => {
        deck.push({ key: w.en, kind: 'e', text: w.e });
        deck.push({ key: w.en, kind: 'w', text: w.en });
      });
      deck = shuffle(deck);
      grid.innerHTML = deck.map((c, i) =>
        `<button class="mem-card" data-i="${i}">
          <span class="back">?</span>
          <span class="face ${c.kind === 'w' ? 'word' : ''}" hidden>${esc(c.text)}</span>
        </button>`).join('');
      cards = $$('.mem-card', grid);
      first = -1; lock = false; moves = 0; found = 0; done = false; sec = 0;
      $('#emMoves', stage).textContent = '0';
      $('#emFound', stage).textContent = '0/8';
      $('#emTime', stage).textContent = '⏱ 0:00';
      $('#emStatus', stage).textContent = 'Juftlarni toping';
    }

    function openCard(card) {
      card.classList.add('open');
      card.querySelector('.back').hidden = true;
      card.querySelector('.face').hidden = false;
    }
    function closeCard(card) {
      card.classList.remove('open');
      card.querySelector('.back').hidden = false;
      card.querySelector('.face').hidden = true;
    }

    grid.addEventListener('click', e => {
      const card = e.target.closest('.mem-card');
      if (!card || lock || done || card.classList.contains('open') || card.classList.contains('done')) return;
      const i = +card.dataset.i;
      openCard(card);
      api.sfx('flip');
      if (first < 0) { first = i; return; }
      moves++;
      $('#emMoves', stage).textContent = moves;
      if (deck[first].key === deck[i].key) {
        cards[first].classList.add('done');
        cards[i].classList.add('done');
        found++;
        $('#emFound', stage).textContent = found + '/8';
        api.sfx('ok');
        enSpeak(deck[i].key);
        first = -1;
        if (found === 8) finish();
      } else {
        lock = true;
        const a = cards[first], b = card;
        api.timer(() => {
          closeCard(a); closeCard(b);
          first = -1; lock = false;
        }, 780);
      }
    });

    function finish() {
      done = true;
      const pts = Math.max(20, 1200 - moves * 12 - sec * 2);
      api.score(pts);
      api.sfx('win');
      api.end({
        win: pts >= 500,
        emoji: pts >= 800 ? '🏆' : '🧩',
        title: pts >= 800 ? "Xotirangiz zo'r!" : "Barcha juftlar topildi!",
        text: `Yurish: <b>${moves}</b> • Vaqt: <b>${fmtTime(sec * 1000)}</b> • Ball: <b>${pts}</b>`
      });
    }

    api.every(() => {
      if (done) return;
      sec++;
      $('#emTime', stage).textContent = '⏱ ' + fmtTime(sec * 1000);
    }, 1000);

    $('#emDiff', stage).addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('#emDiff button', stage).forEach(x => x.classList.toggle('active', x === b));
      level = +b.dataset.n;
      api.sfx('tap');
      build();
    });

    api.onExit(enStopSpeak);
    build();
    api.sub('8 juft');
  }
});
