/* ================= Bilim o'yinlari ================= */
(function () {
  'use strict';

  /* ---------- Umumiy test dvigateli ---------- */
  function prep(qs, per) {
    return shuffle(qs.slice()).slice(0, per).map(q => {
      const opts = q.o.map((t, i) => ({ t, ok: i === q.a }));
      shuffle(opts);
      return { q: q.q, e: q.e, emoji: q.emoji || '', opts, a: opts.findIndex(x => x.ok) };
    });
  }

  function startQuiz(stage, api, cfg) {
    const per = Math.min(cfg.per || 10, cfg.qs.length);
    const qs = prep(cfg.qs, per);
    let idx = 0, score = 0, locked = false;

    stage.innerHTML = `
      <div class="quiz">
        <div class="progressbar"><i id="qProg"></i></div>
        <div class="q-meta"><span id="qNum"></span><span id="qPts"></span></div>
        <div class="q-card">
          <span class="q-emoji" id="qEmoji"></span>
          <p class="q-text" id="qText"></p>
          <div class="q-opts" id="qOpts"></div>
          <div class="q-result" id="qRes"></div>
          <div class="q-foot"><button class="btn primary" id="qNext" hidden>Keyingi →</button></div>
        </div>
      </div>`;

    const optsEl = $('#qOpts', stage), resEl = $('#qRes', stage), nextBtn = $('#qNext', stage);

    function draw() {
      locked = false;
      const item = qs[idx];
      $('#qProg', stage).style.width = ((idx) / per * 100) + '%';
      $('#qNum', stage).textContent = `Savol ${idx + 1} / ${per}`;
      $('#qPts', stage).textContent = `Ball: ${score}`;
      $('#qEmoji', stage).textContent = item.emoji;
      $('#qText', stage).textContent = item.q;
      resEl.className = 'q-result';
      resEl.innerHTML = '';
      nextBtn.hidden = true;
      nextBtn.textContent = idx === per - 1 ? 'Natija →' : 'Keyingi →';
      optsEl.innerHTML = item.opts.map((o, i) =>
        `<button class="q-opt" data-i="${i}"><span class="k">${'ABCD'[i]}</span><span>${esc(o.t)}</span></button>`).join('');
    }

    optsEl.addEventListener('click', e => {
      const btn = e.target.closest('.q-opt');
      if (!btn || locked) return;
      locked = true;
      const item = qs[idx], pickI = +btn.dataset.i;
      const good = pickI === item.a;
      $$('.q-opt', optsEl).forEach((b, i) => {
        b.disabled = true;
        if (i === item.a) b.classList.add('correct');
      });
      if (good) {
        score += 10;
        api.sfx('ok');
        resEl.className = 'q-result ok show';
        resEl.innerHTML = `<b>✅ To'g'ri!</b><br>${esc(item.e || '')}`;
      } else {
        btn.classList.add('wrong');
        api.sfx('no');
        resEl.className = 'q-result no show';
        resEl.innerHTML = `<b>❌ Xato!</b> To'g'ri javob: <b>${esc(item.opts[item.a].t)}</b><br>${esc(item.e || '')}`;
      }
      $('#qPts', stage).textContent = `Ball: ${score}`;
      nextBtn.hidden = false;
    });

    nextBtn.addEventListener('click', () => {
      idx++;
      if (idx >= per) {
        const pct = Math.round(score / (per * 10) * 100);
        api.score(pct);
        api.sfx(pct >= 70 ? 'win' : pct >= 50 ? 'tap' : 'lose');
        const grade = pct >= 90 ? 'Ajoyib! 🥇' : pct >= 70 ? 'Yaxshi! 👍' : pct >= 50 ? "O'rtacha — yana mashq qiling" : "Boshlanish — xafa bo'lmang!";
        api.end({
          win: pct >= 50, emoji: pct >= 70 ? '🎓' : '📚',
          title: `${pct}% — ${grade}`,
          text: `${per} savoldan <b>${score / 10}</b> tasiga to'g'ri javob berdingiz.`,
          extra: `<p class="muted" style="font-size:13px">Xato qilgan savollaringizni eslab qolish — o'rganishning eng tez yo'li.</p>`
        });
        return;
      }
      draw();
    });

    draw();
  }
  window.startQuiz = startQuiz;

  const howQuiz = [
    "Har savolda 4 ta javob bor — bittasini tanlang.",
    "To'g'ri javob yashil, xato javob qizil bo'lib ko'rinadi va izoh chiqadi.",
    "10 ta savol, har biri 10 ball. Oxirida foiz ko'rsatiladi.",
    "Xato qilsangiz — «❌ Xato!» degan xabar chiqadi va to'g'ri javob aytiladi.",
    "Qayta o'ynab, natijani yaxshilang."
  ];

  /* ---------- Fizika ---------- */
  const PHYS = [
    { q: 'Avtomobil 2 soatda 120 km yurdi. Uning o‘rtacha tezligi qancha?', o: ['40 km/soat', '50 km/soat', '60 km/soat', '80 km/soat'], a: 2, e: 'v = s / t = 120 / 2 = 60 km/soat.', emoji: '🚗' },
    { q: 'Nyutonning ikkinchi qonuni qanday ifodalanadi?', o: ['F = m·v', 'F = m·a', 'F = m/a', 'F = a/m'], a: 1, e: 'Kuch = massa × tezlanish (F = ma).', emoji: '🍏' },
    { q: 'Kuch qanday birlikda o‘lchanadi?', o: ['Joul', 'Vatt', 'Nyuton', 'Paskal'], a: 2, e: 'Kuch birligi — nyuton (N).', emoji: '💪' },
    { q: 'Erkin tushish tezlanishi taxminan qancha?', o: ['3,8 m/s²', '9,8 m/s²', '19,6 m/s²', '1,6 m/s²'], a: 1, e: 'Yer yuzasida g ≈ 9,8 m/s².', emoji: '🪂' },
    { q: 'Ish formulasi qaysi?', o: ['A = F / s', 'A = F · s', 'A = F / t', 'A = m · v'], a: 1, e: 'Ish = kuch × yo‘l (A = F·s).', emoji: '🏋️' },
    { q: 'Quvvat qanday birlikda o‘lchanadi?', o: ['Nyuton', 'Joul', 'Vatt', 'Paskal'], a: 2, e: 'Quvvat birligi — vatt (W).', emoji: '⚡' },
    { q: 'Om qonuniga ko‘ra tok kuchi nimaga teng?', o: ['I = U · R', 'I = R / U', 'I = U / R', 'I = U + R'], a: 2, e: 'Om qonuni: I = U / R.', emoji: '🔌' },
    { q: 'Zichlik formulasi qaysi?', o: ['ρ = V / m', 'ρ = m / V', 'ρ = m · V', 'ρ = m + V'], a: 1, e: 'Zichlik = massa / hajm (ρ = m/V).', emoji: '🧱' },
    { q: 'Bosim qanday birlikda o‘lchanadi?', o: ['Nyuton', 'Paskal', 'Joul', 'Vatt'], a: 1, e: 'Bosim birligi — paskal (Pa).', emoji: '🎈' },
    { q: 'Yorug‘likning vakuumdagi tezligi taxminan qancha?', o: ['300 km/s', '3 000 km/s', '300 000 km/s', '3 000 000 km/s'], a: 2, e: 'Yorug‘lik tezligi ≈ 300 000 km/s.', emoji: '💡' },
    { q: 'Kinetik energiya formulasi qaysi?', o: ['E = m·g·h', 'E = m·v²/2', 'E = F·s', 'E = m·v'], a: 1, e: 'Kinetik energiya E = mv²/2.', emoji: '🏃' },
    { q: 'Tutqich muvozanat qoidasi qanday?', o: ['F₁·l₁ = F₂·l₂', 'F₁ + F₂ = l₁ + l₂', 'F₁/l₁ = F₂/l₂', 'F₁·F₂ = l₁·l₂'], a: 0, e: 'Kuch yelkaga teskari proporsional: F₁l₁ = F₂l₂.', emoji: '⚖️' }
  ];
  reg({
    id: 'physics', name: 'Fizika', icon: '🔬', cat: 'Bilim',
    desc: 'Tezlik, kuch, energiya, elektr — 10 savolli test.',
    how: howQuiz,
    init(stage, api) {
      api.sub('10 savol • fizika');
      startQuiz(stage, api, { qs: PHYS });
    }
  });

  /* ---------- Biologiya ---------- */
  const BIO = [
    { q: 'Hujayraning «energiya stansiyasi» nima deb ataladi?', o: ['Yadro', 'Mitoxondriya', 'Ribosoma', 'Vakuola'], a: 1, e: 'Mitoxondriyada energiya hosil bo‘ladi.', emoji: '🔋' },
    { q: 'Fotosintez qaysi organoidda sodir bo‘ladi?', o: ['Mitoxondriya', 'Xloroplast', 'Yadro', 'Lizosoma'], a: 1, e: 'Xloroplast xlorofill saqlaydi va fotosintez qiladi.', emoji: '🌿' },
    { q: 'DNK ning asosiy vazifasi nima?', o: ['Energiya ishlab chiqarish', 'Irsiy axborotni saqlash', 'Oqsil hazm qilish', 'Suv tashish'], a: 1, e: 'DNK irsiy axborotni saqlaydi va avlodga uzatadi.', emoji: '🧬' },
    { q: 'Qonda kislorod tashiydigan hujayralar qanday ataladi?', o: ['Leykotsitlar', 'Eritrotsitlar', 'Trombotsitlar', 'Neyronlar'], a: 1, e: 'Eritrotsitlar gemoglobin yordamida kislorod tashiydi.', emoji: '🩸' },
    { q: 'Sog‘lom odamda xromosomalar soni nechta?', o: ['23', '44', '46', '48'], a: 2, e: 'Odamda 23 juft, ya’ni 46 ta xromosoma bor.', emoji: '🧬' },
    { q: 'Yurak nechta bo‘limdan iborat?', o: ['2', '3', '4', '6'], a: 2, e: 'Ikki bo‘lmacha va ikki qorinchadan — jami 4 ta.', emoji: '❤️' },
    { q: 'Asosiy nafas olish organi qaysi?', o: ['Jigar', 'O‘pka', 'Buyrak', 'Oshqozon'], a: 1, e: 'O‘pkada gaz almashinuvi sodir bo‘ladi.', emoji: '🫁' },
    { q: 'Inson tanasidagi eng katta organ qaysi?', o: ['Jigar', 'Teri', 'Miya', 'Mushaklar'], a: 1, e: 'Teri — eng katta organ, u tanani qoplaydi.', emoji: '🧴' },
    { q: 'O‘simlik hujayrasida bor, hayvon hujayrasida yo‘q nima?', o: ['Yadro', 'Xloroplast', 'Sitoplazma', 'Membrana'], a: 1, e: 'Xloroplast faqat o‘simlik hujayrasida bo‘ladi.', emoji: '🌱' },
    { q: 'C vitamini yetishmasa qanday kasallik kelib chiqadi?', o: ['Raxit', 'Singa (skorbut)', 'Diabet', 'Anemiya'], a: 1, e: 'C vitamini yetishmasligi singa kasalligiga olib keladi.', emoji: '🍊' },
    { q: 'Qonni filtirlab, siydik hosil qiladigan organ qaysi?', o: ['Jigar', 'Buyrak', 'Taloq', 'O‘pka'], a: 1, e: 'Buyraklar qonni filtrlaydi.', emoji: '🫘' },
    { q: 'Inson tanasining taxminan qancha qismi suvdan iborat?', o: ['25-30%', '40-45%', '60-70%', '90-95%'], a: 2, e: 'Kattalar tanasining 60-70% i suv.', emoji: '💧' }
  ];
  reg({
    id: 'biology', name: 'Biologiya', icon: '🧬', cat: 'Bilim',
    desc: 'Hujayra, qon, organlar va genetika haqida test.',
    how: howQuiz,
    init(stage, api) {
      api.sub('10 savol • biologiya');
      startQuiz(stage, api, { qs: BIO });
    }
  });

  /* ---------- Kimyo ---------- */
  const CHEM = [
    { q: 'Suvning kimyoviy formulasi qaysi?', o: ['CO₂', 'H₂O', 'O₂', 'NaCl'], a: 1, e: 'Suv — ikki vodorod va bir kislorod: H₂O.', emoji: '💧' },
    { q: 'Kislorodning kimyoviy belgisi nima?', o: ['O', 'K', 'Os', 'Ox'], a: 0, e: 'Kislorod — O.', emoji: '🌬️' },
    { q: 'Davriy jadvalni kim yaratgan?', o: ['Nyuton', 'Mendeleev', 'Eynshteyn', 'Lavuazye'], a: 1, e: 'Dmitriy Mendeleev elementlar davriy qonunini yaratgan.', emoji: '📋' },
    { q: 'Osh tuzining formulasi qaysi?', o: ['NaCl', 'KCl', 'CaCO₃', 'NaOH'], a: 0, e: 'Osh tuzi — natriy xlorid, NaCl.', emoji: '🧂' },
    { q: 'CO₂ qanday modda?', o: ['Kislorod', 'Karbonat angidrid', 'Uglerod oksidi', 'Suv bug‘i'], a: 1, e: 'CO₂ — karbonat angidrid gazi.', emoji: '🫧' },
    { q: 'Eng yengil kimyoviy element qaysi?', o: ['Geliy', 'Vodorod', 'Litiy', 'Kislorod'], a: 1, e: 'Vodorod (H) — eng yengil element.', emoji: '🎈' },
    { q: 'pH = 7 bo‘lsa, muhit qanday?', o: ['Kislotali', 'Ishqoriy', 'Neytral', 'Tuzli'], a: 2, e: 'pH 7 — neytral muhit (masalan, toza suv).', emoji: '⚗️' },
    { q: 'Temirning kimyoviy belgisi qaysi?', o: ['Fe', 'Te', 'Ir', 'F'], a: 0, e: 'Temir — Fe (ferrum).', emoji: '🔩' },
    { q: 'Atom yadrosi nimalardan tashkil topgan?', o: ['Elektron va proton', 'Proton va neytron', 'Faqat elektron', 'Faqat neytron'], a: 1, e: 'Yadroda proton va neytronlar bor.', emoji: '⚛️' },
    { q: 'Oltinning kimyoviy belgisi qaysi?', o: ['Ag', 'Au', 'Al', 'Ar'], a: 1, e: 'Oltin — Au (aurum).', emoji: '🥇' },
    { q: 'Normal bosimda suv necha gradusda qaynaydi?', o: ['50°C', '80°C', '100°C', '120°C'], a: 2, e: 'Suv 100°C da qaynaydi.', emoji: '♨️' },
    { q: 'Kimyoviy reaksiyalarda qaysi qonun bajariladi?', o: ['Massa saqlanish qonuni', 'Tezlik saqlanish qonuni', 'Rang saqlanish qonuni', 'Hajm saqlanish qonuni'], a: 0, e: 'Reaksiyadan oldin va keyin moddalar massasi teng.', emoji: '⚖️' }
  ];
  reg({
    id: 'chemistry', name: 'Kimyo', icon: '⚗️', cat: 'Bilim',
    desc: 'Formulalar, elementlar va reaksiyalar haqida test.',
    how: howQuiz,
    init(stage, api) {
      api.sub('10 savol • kimyo');
      startQuiz(stage, api, { qs: CHEM });
    }
  });

  /* ---------- Geografiya ---------- */
  const GEO = [
    { q: 'O‘zbekistonning poytaxti qaysi shahar?', o: ['Samarqand', 'Buxoro', 'Toshkent', 'Namangan'], a: 2, e: 'O‘zbekiston poytaxti — Toshkent.', emoji: '🇺🇿' },
    { q: 'Eng katta okean qaysi?', o: ['Atlantika', 'Hind', 'Tinch (Buyuk)', 'Shimoliy Muz'], a: 2, e: 'Tinch okeani eng katta va eng chuqur okean.', emoji: '🌊' },
    { q: 'Eng uzun daryo qaysi?', o: ['Amazonka', 'Nil', 'Yantszi', 'Missisipi'], a: 1, e: 'Nil taxminan 6 650 km — eng uzun daryo.', emoji: '🏞️' },
    { q: 'Sahroi Kabir qaysi qit‘ada joylashgan?', o: ['Osiyo', 'Afrika', 'Avstraliya', 'Janubiy Amerika'], a: 1, e: 'Sahroi Kabir — Afrikaning shimolida.', emoji: '🐪' },
    { q: 'Dunyodagi eng baland cho‘qqi qaysi?', o: ['Elbrus', 'Kilimanjaro', 'Everest', 'Montblan'], a: 2, e: 'Everest — 8 848 m.', emoji: '🏔️' },
    { q: 'O‘zbekiston nechta davlat bilan chegaradosh?', o: ['3', '4', '5', '6'], a: 2, e: 'Qozog‘iston, Qirg‘iziston, Tojikiston, Turkmaniston, Afg‘oniston — 5 ta.', emoji: '🗺️' },
    { q: 'Yer Quyosh atrofida qancha vaqtda aylanadi?', o: ['24 soat', '30 kun', '365 kun', '100 yil'], a: 2, e: 'Bir yil ≈ 365 kun.', emoji: '🌍' },
    { q: 'Eng katta qit‘a qaysi?', o: ['Afrika', 'Osiyo', 'Yevropa', 'Shimoliy Amerika'], a: 1, e: 'Osiyo — eng katta qit‘a.', emoji: '🌏' },
    { q: 'Amazonka daryosi qaysi qit‘ada?', o: ['Afrika', 'Osiyo', 'Janubiy Amerika', 'Yevropa'], a: 2, e: 'Amazonka — Janubiy Amerikada.', emoji: '🌳' },
    { q: 'O‘zbekiston mustaqillikka qaysi yilda erishgan?', o: ['1989', '1990', '1991', '1992'], a: 2, e: '1991-yil 1-sentabr.', emoji: '🎉' },
    { q: 'Dunyodagi eng katta ko‘l qaysi?', o: ['Baykal', 'Kaspiy', 'Viktoriya', 'Aral'], a: 1, e: 'Kaspiy — eng katta ko‘l (dengiz).', emoji: '🚢' },
    { q: 'Yer yuzasining taxminan qancha qismi suv bilan qoplangan?', o: ['50%', '61%', '71%', '81%'], a: 2, e: 'Yer yuzasining ≈71% i suv.', emoji: '🌊' }
  ];
  reg({
    id: 'geography', name: 'Geografiya', icon: '🌍', cat: 'Bilim',
    desc: 'Poytaxtlar, daryolar, qit‘alar — dunyo haqida test.',
    how: howQuiz,
    init(stage, api) {
      api.sub('10 savol • geografiya');
      startQuiz(stage, api, { qs: GEO });
    }
  });

  /* ---------- Matematika sprint ---------- */
  reg({
    id: 'mathsprint', name: 'Hisob sprinti', icon: '⚡', cat: 'Bilim',
    desc: '45 soniya — imkon qadar ko‘p misol yeching!',
    how: [
      "Ekranda misol chiqadi — to'g'ri javobni 4 variantdan tanlang.",
      "Har to'g'ri javob +10 ball, ketma-ket to'g'ri javoblar bonus beradi.",
      "45 soniya ichida qancha ko'p yechsangiz — shuncha yaxshi.",
      "Xato qilsangiz «❌ Xato!» chiqadi va to'g'ri javob ko'rsatiladi.",
      "Tezlik va aniqlik — ikkalasi ham muhim."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Ball <b id="msScore">0</b></span>
            <span class="score-pill">Ketma-ket <b id="msStreak">0</b></span>
          </div>
          <div class="score-pill" id="msTime">⏱ 45</div>
        </div>
        <div class="quiz">
          <div class="q-card" style="text-align:center">
            <p class="q-text" style="font-size:clamp(34px,8vw,52px);letter-spacing:1px" id="msQ">2 + 2 = ?</p>
            <div class="q-opts" id="msOpts" style="grid-template-columns:repeat(2,1fr)"></div>
            <p class="hint" id="msHint">To'g'ri javobni tanlang</p>
          </div>
        </div>`;
      const optsEl = $('#msOpts', stage);
      let score = 0, streak = 0, left = 45, locked = false, done = false, right = 0, wrong = 0, cur;

      function gen() {
        const op = pick(['+', '-', '×', '÷']);
        let a, b, ans;
        if (op === '+') { a = rnd(60) + 10; b = rnd(60) + 10; ans = a + b; }
        else if (op === '-') { a = rnd(70) + 20; b = rnd(60) + 5; if (b > a) [a, b] = [b, a]; ans = a - b; }
        else if (op === '×') { a = rnd(9) + 2; b = rnd(9) + 2; ans = a * b; }
        else { b = rnd(9) + 2; ans = rnd(10) + 2; a = b * ans; }
        const opts = new Set([ans]);
        while (opts.size < 4) {
          const d = ans + (rnd(11) - 5);
          if (d >= 0 && d !== ans) opts.add(d);
        }
        const arr = shuffle([...opts]);
        return { text: `${a} ${op} ${b} = ?`, ans, arr };
      }
      function draw() {
        if (done) return;
        locked = false;
        cur = gen();
        $('#msQ', stage).textContent = cur.text;
        $('#msHint', stage).textContent = "To'g'ri javobni tanlang";
        optsEl.innerHTML = cur.arr.map(v => `<button class="q-opt" data-v="${v}" style="justify-content:center"><span>${v}</span></button>`).join('');
      }
      function end() {
        done = true;
        api.score(score);
        api.sfx(score >= 120 ? 'win' : 'tap');
        api.end({
          win: score >= 80, emoji: score >= 120 ? '⚡' : '🧮',
          title: score >= 120 ? 'Chaqmoq tezlikda!' : score >= 80 ? 'Yaxshi natija!' : 'Vaqt tugadi!',
          text: `Ball: <b>${score}</b> • To'g'ri: <b>${right}</b> • Xato: <b>${wrong}</b>`
        });
      }
      optsEl.addEventListener('click', e => {
        const btn = e.target.closest('[data-v]');
        if (!btn || locked || done) return;
        locked = true;
        const v = +btn.dataset.v;
        $$('[data-v]', optsEl).forEach(b => b.disabled = true);
        if (v === cur.ans) {
          right++;
          streak++;
          score += 10 + Math.min(10, (streak - 1) * 2);
          api.sfx('ok');
        } else {
          wrong++;
          streak = 0;
          btn.classList.add('wrong');
          $$('[data-v]', optsEl).forEach(b => { if (+b.dataset.v === cur.ans) b.classList.add('correct'); });
          api.sfx('no');
          api.toast('❌ Xato!');
        }
        $('#msScore', stage).textContent = score;
        $('#msStreak', stage).textContent = streak;
        if (!done) api.timer(draw, v === cur.ans ? 180 : 750);
      });
      api.every(() => {
        if (done) return;
        left--;
        $('#msTime', stage).textContent = '⏱ ' + left;
        if (left <= 0) end();
      }, 1000);
      draw();
      api.sub('45 soniya');
    }
  });

  /* ---------- Tenglamalar ---------- */
  function eqQuestion(type) {
    let a, b, c, d, x, text, exp;
    if (type === 0) {
      a = rnd(7) + 2; x = rnd(10) + 1; b = rnd(20) + 2;
      c = a * x + b;
      text = `${a}x + ${b} = ${c}`;
      exp = `${a}x = ${c} − ${b} = ${c - b}; x = ${c - b} ÷ ${a} = ${x}`;
    } else if (type === 1) {
      a = rnd(7) + 2; x = rnd(10) + 1; b = rnd(15) + 2;
      c = a * x - b;
      text = `${a}x − ${b} = ${c}`;
      exp = `${a}x = ${c} + ${b} = ${c + b}; x = ${c + b} ÷ ${a} = ${x}`;
    } else if (type === 2) {
      a = rnd(5) + 2; b = rnd(8) + 1; x = rnd(8) + 1;
      c = a * (x + b);
      text = `${a}(x + ${b}) = ${c}`;
      exp = `x + ${b} = ${c} ÷ ${a} = ${x + b}; x = ${x + b} − ${b} = ${x}`;
    } else {
      const cc = rnd(4) + 1, k = rnd(3) + 1;
      a = cc + k; x = rnd(9) + 1; b = rnd(15) + 1;
      d = (a - cc) * x + b;
      text = `${a}x + ${b} = ${cc}x + ${d}`;
      exp = `${a}x − ${cc}x = ${d} − ${b}; ${a - cc}x = ${d - b}; x = ${x}`;
    }
    const opts = new Set([x]);
    while (opts.size < 4) {
      const v = x + (rnd(9) - 4);
      if (v > 0 && v !== x) opts.add(v);
    }
    const arr = shuffle([...opts]);
    return { q: `${text}. x = ?`, o: arr.map(String), a: arr.indexOf(x), e: exp, emoji: '✏️' };
  }
  reg({
    id: 'equations', name: 'Tenglamalar', icon: '✏️', cat: 'Bilim',
    desc: 'x ni toping: oddiy va qavsli tenglamalar.',
    how: [
      "Har savolda tenglama beriladi — x ning qiymatini toping.",
      "4 variantdan birini tanlang. Xato bo'lsa «❌ Xato!» va yechim ko'rsatiladi.",
      "Har to'g'ri javob 10 ball. 10 ta savol.",
      "Yechim izohida har bir qadam yozilgan — o'rganish uchun o'qing."
    ],
    init(stage, api) {
      api.sub('10 savol • algebra');
      const types = [0, 0, 1, 1, 2, 2, 3, 0, 1, 3];
      const qs = types.map(eqQuestion);
      startQuiz(stage, api, { qs, per: 10 });
    }
  });
})();
