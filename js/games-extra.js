/* ================= Qo'shimcha o'yinlar (8 ta bo'lim) ================= */
(function () {
  'use strict';

  /* ---------- Umumiy yordamchilar ---------- */
  function mkQ(q, correct, pool, emoji, exp) {
    const opts = [String(correct)];
    const rest = shuffle(pool.map(String).filter(v => v !== String(correct)));
    for (const v of rest) { if (opts.length >= 4) break; if (!opts.includes(v)) opts.push(v); }
    shuffle(opts);
    return { q, o: opts, a: opts.indexOf(String(correct)), e: exp || '', emoji: emoji || '❓' };
  }

  const howQuiz = [
    "Har savolda 4 ta javob bor — bittasini tanlang.",
    "To'g'ri javob yashil, xato javob qizil bo'lib ko'rinadi va izoh chiqadi.",
    "10 ta savol, har biri 10 ball. Oxirida foiz ko'rsatiladi.",
    "Har o'yinda savollar yangidan aralashadi — takrorlanmaydi.",
    "Qayta o'ynab, natijani yaxshilang."
  ];

  /* ---------- Bayroqlar ---------- */
  const FLAGS = [
    ['🇺🇿', "O'zbekiston"], ['🇰🇿', "Qozog'iston"], ['🇰🇬', 'Qirg‘iziston'], ['🇹🇯', 'Tojikiston'],
    ['🇹🇲', 'Turkmaniston'], ['🇹🇷', 'Turkiya'], ['🇷🇺', 'Rossiya'], ['🇨🇳', 'Xitoy'],
    ['🇯🇵', 'Yaponiya'], ['🇰🇷', 'Koreya'], ['🇮🇳', 'Hindiston'], ['🇵🇰', 'Pokiston'],
    ["🇦🇫", "Afg'oniston"], ['🇮🇷', 'Eron'], ['🇸🇦', 'Saudiya Arabistoni'], ['🇦🇪', 'BAA'],
    ['🇪🇬', 'Misr'], ['🇫🇷', 'Fransiya'], ['🇩🇪', 'Germaniya'], ['🇮🇹', 'Italiya'],
    ['🇪🇸', 'Ispaniya'], ['🇵🇹', 'Portugaliya'], ['🇬🇧', 'Buyuk Britaniya'], ['🇺🇸', 'AQSh'],
    ['🇨🇦', 'Kanada'], ['🇲🇽', 'Meksika'], ['🇧🇷', 'Braziliya'], ['🇦🇷', 'Argentina'],
    ['🇦🇺', 'Avstraliya'], ['🇳🇿', 'Yangi Zelandiya'], ['🇺🇦', 'Ukraina'], ['🇵🇱', 'Polsha'],
    ['🇳🇱', 'Niderlandiya'], ['🇧🇪', 'Belgiya'], ['🇸🇪', 'Shvetsiya'], ['🇳🇴', 'Norvegiya'],
    ['🇫🇮', 'Finlyandiya'], ['🇩🇰', 'Daniya'], ['🇨🇭', 'Shveytsariya'], ['🇬🇷', 'Gretsiya'],
    ['🇮🇩', 'Indoneziya'], ['🇹🇭', 'Tailand'], ['🇻🇳', 'Vyetnam'], ['🇲🇾', 'Malayziya'],
    ['🇿🇦', 'Janubiy Afrika'], ['🇳🇬', 'Nigeriya'], ['🇰🇪', 'Keniya'], ['🇸🇬', 'Singapur']
  ];
  reg({
    id: 'flags', name: 'Bayroqlar', icon: '🏳️', cat: 'Bilim',
    desc: "48 davlat bayrog'i — qaysi davlatniki ekanini toping.",
    how: howQuiz,
    init(stage, api) {
      const pool = FLAGS.map(f => f[1]);
      const qs = shuffle(FLAGS.slice()).slice(0, 10).map(f => mkQ(f[0] + " — bu qaysi davlat bayrog'i?", f[1], pool, f[0]));
      api.sub('10 savol • bayroqlar');
      startQuiz(stage, api, { qs });
    }
  });

  /* ---------- Poytaxtlar ---------- */
  const CAPITALS = [
    ["O'zbekiston", 'Toshkent'], ["Qozog'iston", 'Astana'], ['Qirg‘iziston', 'Bishkek'], ['Tojikiston', 'Dushanbe'],
    ['Turkmaniston', 'Ashxobod'], ['Turkiya', 'Ankara'], ['Rossiya', 'Moskva'], ['Xitoy', 'Pekin'],
    ['Yaponiya', 'Tokio'], ['Koreya', 'Seul'], ['Hindiston', 'Nyu-Delhi'], ['Pokiston', 'Islomobod'],
    ["Afg'oniston", 'Kobul'], ['Eron', 'Tehron'], ['Saudiya Arabistoni', 'Ar-Riyod'], ['Misr', 'Qohira'],
    ['Fransiya', 'Parij'], ['Germaniya', 'Berlin'], ['Italiya', 'Rim'], ['Ispaniya', 'Madrid'],
    ['Portugaliya', 'Lissabon'], ['Buyuk Britaniya', 'London'], ['AQSh', 'Vashington'], ['Kanada', 'Ottava'],
    ['Meksika', 'Mexiko'], ['Braziliya', 'Braziliya'], ['Argentina', 'Buenos-Ayres'], ['Avstraliya', 'Kanberra'],
    ['Ukraina', 'Kiyev'], ['Polsha', 'Varshava'], ['Niderlandiya', 'Amsterdam'], ['Belgiya', 'Bryussel'],
    ['Shvetsiya', 'Stokgolm'], ['Norvegiya', 'Oslo'], ['Finlyandiya', 'Xelsinki'], ['Daniya', 'Kopengagen'],
    ['Shveytsariya', 'Bern'], ['Gretsiya', 'Afina'], ['Indoneziya', 'Jakarta'], ['Tailand', 'Bangkok']
  ];
  reg({
    id: 'capitals', name: 'Poytaxtlar', icon: '🏙️', cat: 'Bilim',
    desc: '40 davlat va ularning poytaxtlari — test o‘yini.',
    how: howQuiz,
    init(stage, api) {
      const cs = CAPITALS.map(c => c[0]), cities = CAPITALS.map(c => c[1]);
      const qs = shuffle(CAPITALS.slice()).slice(0, 10).map(c => {
        if (Math.random() < 0.5) return mkQ(c[0] + ' poytaxti qaysi shahar?', c[1], cities, '🏙️');
        return mkQ(c[1] + ' shahri qaysi davlatning poytaxti?', c[0], cs, '🌍');
      });
      api.sub('10 savol • poytaxtlar');
      startQuiz(stage, api, { qs });
    }
  });

  /* ---------- Hayvonlar ---------- */
  const ANIMALS = [
    ['🐱', 'mushuk'], ['🐶', 'it'], ['🐺', "bo'ri"], ['🦊', 'tulki'], ['🐻', 'ayiq'], ['🐼', 'panda'],
    ['🐨', 'koala'], ['🐯', "yo'lbars"], ['🦁', 'sher'], ['🐮', 'sigir'], ['🐷', "cho'chqa"], ['🐴', 'ot'],
    ['🐑', "qo'y"], ['🐐', 'echki'], ['🐘', 'fil'], ['🦒', 'jirafa'], ['🦓', 'zebra'], ['🐒', 'maymun'],
    ['🐰', 'quyon'], ['🐭', 'sichqon'], ['🐸', 'qurbaqa'], ['🐍', 'ilon'], ['🐢', 'toshbaqa'], ['🦅', 'burgut'],
    ['🦉', 'boyqush'], ['🐔', 'tovuq'], ['🦆', "o'rdak"], ['🐝', 'asalari'], ['🦋', 'kapalak'], ['🐜', 'chumoli'],
    ['🕷️', "o'rgimchak"], ['🐟', 'baliq'], ['🐬', 'delfin'], ['🐋', 'kit'], ['🦈', 'akula'], ['🐙', 'sakkizoyoq'],
    ['🦀', 'qisqichbaqa'], ['🐪', 'tuya'], ['🦌', "bug'u"], ['🐧', 'pingvin'], ['🦘', 'kenguru'], ['🐿️', 'olmaxon']
  ];
  reg({
    id: 'animals', name: 'Hayvonlar', icon: '🐾', cat: 'Bilim',
    desc: 'Rasmga qarab hayvon nomini toping — 42 ta hayvon.',
    how: howQuiz,
    init(stage, api) {
      const pool = ANIMALS.map(a => a[1]);
      const qs = shuffle(ANIMALS.slice()).slice(0, 10).map(a => mkQ(a[0] + ' — qaysi hayvon?', a[1], pool, a[0]));
      api.sub('10 savol • hayvonlar');
      startQuiz(stage, api, { qs });
    }
  });

  /* ---------- Kimyoviy elementlar ---------- */
  const ELEMENTS = [
    ['H', 'vodorod'], ['O', 'kislorod'], ['C', 'uglerod'], ['N', 'azot'], ['Na', 'natriy'],
    ['Fe', 'temir'], ['Cu', 'mis'], ['Au', 'oltin'], ['Ag', 'kumush'], ['Ca', 'kaltsiy'],
    ['K', 'kaliy'], ['Mg', 'magniy'], ['Cl', 'xlor'], ['Zn', 'rux'], ['Pb', "qo'rg'oshin"],
    ['Hg', 'simob'], ['Al', 'alyuminiy'], ['Si', 'kremniy'], ['S', 'oltingugurt'], ['P', 'fosfor'],
    ['Ne', 'neon'], ['He', 'geliy'], ['Ar', 'argon'], ['Li', 'litiy'], ['F', 'ftor'],
    ['I', 'yod'], ['Ni', 'nikel'], ['Mn', 'marganets'], ['Cr', 'xrom'], ['Sn', 'qalay']
  ];
  reg({
    id: 'elements', name: 'Elementlar', icon: '⚗️', cat: 'Bilim',
    desc: '30 kimyoviy element: belgi va nomini juftlashtiring.',
    how: howQuiz,
    init(stage, api) {
      const names = ELEMENTS.map(e => e[1]), syms = ELEMENTS.map(e => e[0]);
      const qs = shuffle(ELEMENTS.slice()).slice(0, 10).map(e => {
        if (Math.random() < 0.5) return mkQ('«' + e[0] + '» belgisi qaysi element?', e[1], names, '🧪');
        return mkQ('«' + e[1] + '» elementining belgisi qaysi?', e[0], syms, '⚗️');
      });
      api.sub('10 savol • elementlar');
      startQuiz(stage, api, { qs });
    }
  });

  /* ---------- O'lchov birliklari ---------- */
  const UNITS = [
    ['km', 'm', 1000], ['m', 'sm', 100], ['kg', 'g', 1000], ['soat', 'minut', 60],
    ['minut', 'sekund', 60], ['sutka', 'soat', 24], ['litr', 'millilitr', 1000],
    ['tonna', 'kg', 1000], ['asr', 'yil', 100], ["yil", 'oy', 12], ['metr', 'mm', 1000]
  ];
  reg({
    id: 'units', name: "O'lchov birliklari", icon: '📏', cat: 'Bilim',
    desc: 'km→m, soat→minut, litr→ml — birliklarni almashtirish.',
    how: howQuiz,
    init(stage, api) {
      const qs = [];
      while (qs.length < 10) {
        const u = UNITS[rnd(UNITS.length)];
        const n = 2 + rnd(9);
        const ans = n * u[2];
        const opts = new Set([String(ans)]);
        [n * u[2] * 2, Math.round(ans / 2), ans + u[2], ans - u[2], ans + 10, ans - 10].forEach(v => {
          if (opts.size < 4 && v > 0) opts.add(String(v));
        });
        const arr = shuffle(Array.from(opts));
        if (arr.length < 4) continue;
        qs.push({
          q: `${n} ${u[0]} necha ${u[1]}?`, o: arr, a: arr.indexOf(String(ans)),
          e: `1 ${u[0]} = ${u[2]} ${u[1]}, demak ${n} × ${u[2]} = ${ans}.`, emoji: '📐'
        });
      }
      api.sub("10 savol • o'lchov birliklari");
      startQuiz(stage, api, { qs });
    }
  });

  /* ---------- Sonlar ketma-ketligi ---------- */
  function seqQ() {
    const t = rnd(4);
    let terms = [], ans = 0, rule = '';
    if (t === 0) {
      const a = 1 + rnd(20), d = 2 + rnd(9);
      for (let i = 0; i < 4; i++) terms.push(a + d * i);
      ans = a + d * 4; rule = 'har safar +' + d;
    } else if (t === 1) {
      const a = 1 + rnd(5), r = 2 + rnd(2);
      for (let i = 0; i < 4; i++) terms.push(a * Math.pow(r, i));
      ans = a * Math.pow(r, 4); rule = 'har safar ×' + r;
    } else if (t === 2) {
      let v = 1 + rnd(6);
      terms.push(v);
      for (let i = 1; i <= 3; i++) { v += i; terms.push(v); }
      ans = v + 4; rule = 'qo‘shiluvchi 1, 2, 3, 4 bo‘lib oshadi';
    } else {
      const s = 1 + rnd(3);
      for (let i = 0; i < 4; i++) terms.push((s + i) * (s + i));
      ans = (s + 4) * (s + 4); rule = 'ketma-ket sonlarning kvadratlari';
    }
    const opts = new Set([ans]);
    [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans + 5].forEach(v => {
      if (opts.size < 4 && v > 0 && !terms.includes(v)) opts.add(v);
    });
    while (opts.size < 4) opts.add(ans + 7 + opts.size);
    const arr = shuffle(Array.from(opts));
    return {
      q: 'Ketma-ketlikni davom ettiring: ' + terms.join(', ') + ', ?',
      o: arr.map(String), a: arr.indexOf(ans), e: 'Qonuniyat: ' + rule + '. Javob: ' + ans + '.', emoji: '🔢'
    };
  }
  reg({
    id: 'sequence', name: 'Ketma-ketlik', icon: '🔢', cat: 'Mantiq',
    desc: 'Sonlar qonuniyatini toping va keyingi sonni ayting.',
    how: [
      "Ekranda sonlar ketma-ketligi chiqadi, oxirgisi yashirin.",
      "Qonuniyatni toping: qo'shish, ko'paytirish yoki kvadratlar bo'lishi mumkin.",
      "4 variantdan keyingi sonni tanlang.",
      "10 ta savol — har biri 10 ball. Izohda qonuniyat tushuntiriladi."
    ],
    init(stage, api) {
      const qs = [];
      while (qs.length < 10) qs.push(seqQ());
      api.sub('10 savol • mantiq');
      startQuiz(stage, api, { qs });
    }
  });

  /* ---------- So'z izlash ---------- */
  const WS_WORDS = [
    'MAKTAB', 'KITOB', 'QALAM', 'DARAXT', 'OLMA', 'UZUM', 'ANOR', 'YULDUZ', 'QUYOSH', 'BULUT',
    'DARYO', 'DENGIZ', 'BALIQ', 'QUSH', 'SIGIR', 'ECHKI', 'QUYON', 'ASAL', 'SHIRIN', 'KATTA',
    'KICHIK', 'YAXSHI', 'OILA', 'DAFTAR', 'DOSKA', 'STOL', 'DERAZA', 'ESHIK', 'DEVOR', 'SHAMOL',
    'BAHOR', 'KOCHA', 'MEVA', 'TARVA', 'GILOS', 'QOVUN', 'TARVUZ', 'SABZI', 'PIYOZ', 'BODRING'
  ];

  function buildWS() {
    const N = 9, dirs = [[0, 1], [1, 0]];
    for (let attempt = 0; attempt < 30; attempt++) {
      const words = shuffle(WS_WORDS.filter(w => w.length >= 4 && w.length <= 7)).slice(0, 6);
      const grid = Array.from({ length: N }, () => Array(N).fill(''));
      const placed = [];
      words.forEach(w => {
        for (let tries = 0; tries < 240; tries++) {
          const dir = dirs[rnd(dirs.length)], r = rnd(N), c = rnd(N);
          const er = r + dir[0] * (w.length - 1), ec = c + dir[1] * (w.length - 1);
          if (er >= N || ec >= N) continue;
          let ok = true;
          for (let i = 0; i < w.length; i++) {
            const ch = grid[r + dir[0] * i][c + dir[1] * i];
            if (ch && ch !== w[i]) { ok = false; break; }
          }
          if (!ok) continue;
          for (let i = 0; i < w.length; i++) grid[r + dir[0] * i][c + dir[1] * i] = w[i];
          placed.push(w);
          break;
        }
      });
      if (placed.length >= 5) {
        const AB = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!grid[r][c]) grid[r][c] = AB[rnd(AB.length)];
        return { grid, words: placed };
      }
    }
    return null;
  }

  reg({
    id: 'wordsearch', name: 'So‘z izlash', icon: '🔎', cat: 'Zehn',
    desc: "Harflar ichidan yashiringan so'zlarni toping — 5 ta so'z.",
    how: [
      "Chapdagi ro'yxatda 5 ta so'z bor. Ular harflar ichida yashiringan.",
      "So'z harflarini tartib bilan bosing: avval birinchi harf, keyin ikkinchisi.",
      "So'z to'liq yig'ilsa — yashil bo'lib belgilanadi.",
      "Xato bossangiz tanlov nolga qaytadi. Shoshilmang.",
      "Hammasini topsangiz — g'alaba! Vaqt qancha kam bo'lsa, ball shuncha ko'p."
    ],
    init(stage, api) {
      const data = buildWS();
      if (!data) { api.end({ win: false, title: 'Xatolik', text: 'Jadval yasalmadi, qayta urinib ko‘ring.' }); return; }
      const N = 9, words = data.words, found = new Set();
      let selText = '', selEls = [], secs = 0, done = false;

      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Topildi <b id="wsScore">0/${words.length}</b></span>
          </div>
          <div class="score-pill" id="wsTime">⏱ 0:00</div>
        </div>
        <div class="wswords" id="wsWords">${words.map(w => `<span class="wschip" data-w="${w}">${w}</span>`).join('')}</div>
        <div class="wsgrid" id="wsGrid">
          ${data.grid.map((row, r) => row.map((ch, c) => `<button class="wscell" data-r="${r}" data-c="${c}" data-ch="${ch}">${ch}</button>`).join('')).join('')}
        </div>
        <p class="hint">So'z harflarini ketma-ket bosing. Gorizontal yoki vertikal joylashgan.</p>`;

      const gridEl = $('#wsGrid', stage), scoreEl = $('#wsScore', stage), timeEl = $('#wsTime', stage);

      function markFound(w) {
        found.add(w);
        const chip = $(`.wschip[data-w="${w}"]`, stage);
        if (chip) chip.classList.add('found');
        selEls.forEach(el => { el.classList.remove('sel'); el.classList.add('foundcell'); });
        selEls = []; selText = '';
        scoreEl.textContent = found.size + '/' + words.length;
        api.sfx('ok');
        if (found.size === words.length) finish();
      }
      function finish() {
        if (done) return;
        done = true;
        const score = Math.max(10, 120 - secs * 3);
        api.score(score);
        api.sfx('win');
        api.end({
          win: true, emoji: '🔎',
          title: 'Hammasi topildi!',
          text: `Vaqt: <b>${fmtTime(secs * 1000)}</b> • Ball: <b>${score}</b>`
        });
      }
      function resetSel() {
        selEls.forEach(el => el.classList.remove('sel'));
        selEls = []; selText = '';
      }
      gridEl.addEventListener('click', e => {
        const cell = e.target.closest('.wscell');
        if (!cell || done) return;
        const ch = cell.dataset.ch;
        const next = selText + ch;
        if (!selEls.length) { selText = ch; selEls = [cell]; cell.classList.add('sel'); api.sfx('tap'); return; }
        const hit = words.find(w => !found.has(w) && w === next);
        if (hit) { selEls.push(cell); cell.classList.add('sel'); markFound(hit); return; }
        const alive = words.some(w => !found.has(w) && w.indexOf(next) === 0);
        if (alive) { selText = next; selEls.push(cell); cell.classList.add('sel'); api.sfx('tap'); return; }
        resetSel();
        cell.classList.add('bad');
        api.sfx('no');
        setTimeout(() => cell.classList.remove('bad'), 300);
      });
      api.every(() => {
        if (done) return;
        secs++;
        timeEl.textContent = '⏱ ' + fmtTime(secs * 1000);
      }, 1000);
      api.sub(words.length + " so'z • jadval 9×9");
    }
  });

  /* ---------- Tez yozish ---------- */
  const TYPING_WORDS = [
    'maktab', 'kitob', 'qalam', 'daftar', 'doska', 'stol', 'stul', 'deraza', 'eshik', 'devor',
    'olma', 'uzum', 'anor', 'gilos', 'meva', 'sabzi', 'piyoz', 'kartoshka', 'pomidor', 'bodring',
    'qovun', 'tarvuz', 'non', 'choy', 'sut', 'suv', 'asal', 'shakar', 'tuz', 'palov',
    'somsa', 'bulut', 'yomgir', 'qor', 'shamol', 'quyosh', 'yulduz', 'osmon', 'daryo', 'dengiz',
    'tog', 'qishloq', 'shahar', 'talaba', 'ustoz', 'sinf', 'dars', 'ruchka', 'chizgich', 'oyna',
    'telefon', 'kompyuter', 'televizor', 'soat', 'kalit', 'pul', 'bank', 'bozor', 'oila', 'bola',
    'qalamdon', 'bayroq', 'yurt', 'baxt', 'quvonch', 'shirin', 'issiq', 'sovuq', 'yashil', 'qizil'
  ];
  reg({
    id: 'typing', name: 'Tez yozish', icon: '⌨️', cat: 'Zehn',
    desc: '45 soniyada imkon qadar ko‘p so‘zni xatosiz yozing!',
    how: [
      "Ekranda so'z chiqadi — uni klaviaturada yozing.",
      "So'z to'g'ri yozilishi bilan yangisi chiqadi va ball qo'shiladi.",
      "45 soniya ichida qancha ko'p so'z yozsangiz — shuncha ko'p ball.",
      "Katta-kichik harflar muhim emas. Apostrofli so'zlar yo'q.",
      "Xato bosilsa qizil ogohlantirish chiqadi, davom eting."
    ],
    init(stage, api) {
      const words = shuffle(TYPING_WORDS.slice());
      let idx = 0, score = 0, right = 0, wrong = 0, left = 45, done = false;

      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Ball <b id="tyScore">0</b></span>
            <span class="score-pill">So'z <b id="tyCount">0</b></span>
          </div>
          <div class="score-pill" id="tyTime">⏱ 45</div>
        </div>
        <div class="quiz">
          <div class="q-card" style="text-align:center">
            <p class="q-text" id="tyWord" style="font-size:clamp(30px,7vw,46px);letter-spacing:2px;margin-bottom:14px"></p>
            <input id="tyInput" class="name-input" style="max-width:380px;margin:0 auto;display:block;text-align:center;font-size:18px" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Shu yerni yozing...">
            <p class="hint" id="tyHint">Enter bilan tekshirish shart emas — to'g'ri yozilishi bilan o'tadi</p>
          </div>
        </div>`;

      const wordEl = $('#tyWord', stage), inputEl = $('#tyInput', stage), hintEl = $('#tyHint', stage);
      const scoreEl = $('#tyScore', stage), countEl = $('#tyCount', stage), timeEl = $('#tyTime', stage);

      function nextWord() {
        if (idx >= words.length) { idx = 0; shuffle(words); }
        wordEl.textContent = words[idx++];
        inputEl.value = '';
        inputEl.focus();
      }
      function finish() {
        if (done) return;
        done = true;
        inputEl.disabled = true;
        api.score(score);
        api.sfx(score >= 80 ? 'win' : 'tap');
        api.end({
          win: score >= 60, emoji: '⌨️',
          title: score >= 100 ? 'Klaviatura ustasi!' : score >= 60 ? 'Yaxshi tezlik!' : 'Vaqt tugadi!',
          text: `Ball: <b>${score}</b> • To'g'ri so'z: <b>${right}</b> • Xato: <b>${wrong}</b>`
        });
      }
      inputEl.addEventListener('input', () => {
        if (done) return;
        const cur = wordEl.textContent;
        const v = inputEl.value.trim().toLowerCase();
        if (v === cur) {
          right++;
          const pts = 5 + Math.min(15, cur.length * 2);
          score += pts;
          scoreEl.textContent = score;
          countEl.textContent = right;
          hintEl.textContent = '+' + pts + ' ball! Davom eting...';
          hintEl.style.color = '';
          api.sfx('ok');
          nextWord();
        } else if (v.length >= cur.length) {
          wrong++;
          hintEl.textContent = '❌ Belgi xato — qaytadan yozing';
          hintEl.style.color = 'var(--bad)';
          inputEl.value = '';
          api.sfx('no');
        } else if (cur.indexOf(v) === 0 && v) {
          hintEl.textContent = 'Davom eting...';
          hintEl.style.color = '';
        } else if (v.length > 0) {
          hintEl.textContent = 'Xato boshlandi — o\'chiring va qaytadan urinib ko\'ring';
          hintEl.style.color = 'var(--bad)';
        } else {
          hintEl.textContent = 'Enter bilan tekshirish shart emas — to\'g\'ri yozilishi bilan o\'tadi';
          hintEl.style.color = '';
        }
      });
      api.every(() => {
        if (done) return;
        left--;
        timeEl.textContent = '⏱ ' + left;
        if (left <= 0) finish();
      }, 1000);
      api.sub('45 soniya • tez yozish');
      nextWord();
    }
  });
})();
