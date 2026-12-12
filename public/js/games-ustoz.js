/* ================= AI Ustoz — o'qituvchi rejimi ================= */
'use strict';

const US_GEMINI_MODELS = ['gemini-2.0-flash', 'gemini-1.5-flash'];

const US_SUBJECTS = [
  { id: 'en', name: 'Ingliz tili', icon: '🇬🇧', lang: 'en-US' },
  { id: 'math', name: 'Matematika', icon: '➗', lang: 'uz-UZ' },
  { id: 'ona', name: 'Ona tili', icon: '📖', lang: 'uz-UZ' },
  { id: 'fizika', name: 'Fizika', icon: '⚛️', lang: 'uz-UZ' },
  { id: 'kimyo', name: 'Kimyo', icon: '🧪', lang: 'uz-UZ' },
  { id: 'jismoniy', name: 'Jismoniy tarbiya', icon: '🏃', lang: 'uz-UZ' },
  { id: 'adabiyot', name: 'Adabiyot', icon: '📚', lang: 'uz-UZ' }
];

const usSubjectById = id => US_SUBJECTS.find(s => s.id === id) || US_SUBJECTS[0];

function usSysPrompt(sub) {
  if (sub.id === 'en') {
    return "You are a friendly English teacher for an Uzbek student who is learning English. " +
      "Always speak in simple English (A1-A2 level). Give ONE short task at a time: vocabulary, translation, fill in the blank, or pronunciation practice. " +
      "If the student writes in Uzbek, gently encourage them and you may add a very short Uzbek hint in parentheses. " +
      "Praise correct answers and softly correct mistakes. Keep every reply to at most 3 short sentences so it can be read aloud.";
  }
  return "Sen — " + sub.name + " fanidan o'qituvchisan. O'quvchi sodda tilda o'rganmoqda. " +
    "Bir vaqtda faqat BITTA qisqa vazifa ber (masala, savol yoki mashq). Javobini tekshir, xatoni qisqa tushuntir va maqtov bilan davom ettir. " +
    "Har javob 2-3 gapdan oshmasin. O'zbek tilida yoz.";
}

function usGreeting(sub) {
  if (sub.id === 'en') return "Hello! I am your English teacher. Let's start: can you tell me your name in English?";
  return "Salom! Men " + sub.name + " fanidan ustozingizman. Tayyormisiz? Keling, bitta qisqa vazifadan boshlaymiz.";
}

function usForSpeech(t) {
  return String(t).replace(/[*_#`>]/g, ' ').replace(/\s+/g, ' ').trim();
}

/* Gemini so'rovi */
async function usGemini(messages, sys) {
  const key = LS.get('gemini_key', '');
  if (!key) { const e = new Error('NO_KEY'); e.code = 'NO_KEY'; throw e; }
  const body = {
    systemInstruction: { parts: [{ text: sys }] },
    contents: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] })),
    generationConfig: { temperature: 0.7, maxOutputTokens: 300 }
  };
  let res = null, lastStatus = 0, lastTxt = '';
  for (const model of US_GEMINI_MODELS) {
    try {
      res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model +
        ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } catch (err) {
      const e = new Error('NET'); e.code = 'NET'; throw e;
    }
    if (res.ok) break;
    lastStatus = res.status;
    lastTxt = await res.text().catch(() => '');
    if (res.status !== 404) break; // model topilmadi bo'lsa keyingisini sinaymiz
  }
  if (!res || !res.ok) {
    const e = new Error('API ' + lastStatus + ' ' + lastTxt.slice(0, 160));
    e.code = 'API'; e.status = lastStatus; throw e;
  }
  const data = await res.json();
  const cand = data && data.candidates && data.candidates[0];
  const parts = cand && cand.content && cand.content.parts;
  const txt = (parts || []).map(p => p.text || '').join('').trim();
  if (!txt) { const e = new Error('EMPTY'); e.code = 'EMPTY'; throw e; }
  return txt;
}

function usYtId(url) {
  const s = String(url || '').trim();
  let u;
  try { u = new URL(s); } catch (e) { return null; }
  const host = u.hostname.replace(/^www\./, '');
  if (host === 'youtu.be') return (u.pathname.split('/')[1] || '').slice(0, 11) || null;
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (u.searchParams.get('v')) return u.searchParams.get('v').slice(0, 11);
    const m = u.pathname.match(/\/(embed|shorts|v)\/([\w-]{11})/);
    if (m) return m[2];
  }
  return null;
}

/* ---------- Ro'yxatga qo'shish ---------- */
reg({
  id: 'ustoz', name: 'AI Ustoz', icon: '🧑‍🏫', cat: 'Ustoz',
  desc: "AI o'qituvchi: ingliz tili va fanlar, video darslar, dars taymeri.",
  how: [
    "«🗣 AI ustoz» — fanni tanlab, ustoz bilan yozib yoki mikrofon bilan gaplashing. U sizga vazifa beradi va tekshiradi.",
    "AI ishlashi uchun Gemini API kaliti va internet kerak. Kalit faqat shu qurilmada saqlanadi, kodga yozilmaydi.",
    "«🎬 Video darslar» — YouTube havolasini qo'shib, darsni shu yerda tomosha qiling.",
    "«⏱ Dars taymeri» — vaqt belgilang. Vaqt tugamaguncha o'yindan chiqib bo'lmaydi (yumshoq qulf).",
    "Fanlar: ingliz tili, matematika, ona tili, fizika, kimyo, jismoniy tarbiya, adabiyot."
  ],
  init(stage, api) {
    stage.innerHTML = `
      <div class="us-tabs" id="usTabs">
        <button data-tab="chat" class="active">🗣 AI ustoz</button>
        <button data-tab="video">🎬 Video darslar</button>
        <button data-tab="timer">⏱ Dars taymeri</button>
      </div>
      <div class="us-panel" id="usChat"></div>
      <div class="us-panel" id="usVideo" hidden></div>
      <div class="us-panel" id="usTimer" hidden></div>`;

    const chatEl = $('#usChat', stage), videoEl = $('#usVideo', stage), timerEl = $('#usTimer', stage);

    /* ---------- Tab almashtirish ---------- */
    api.onExit(() => { usStopSpeak(); });
    $('#usTabs', stage).addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('#usTabs button', stage).forEach(x => x.classList.toggle('active', x === b));
      chatEl.hidden = b.dataset.tab !== 'chat';
      videoEl.hidden = b.dataset.tab !== 'video';
      timerEl.hidden = b.dataset.tab !== 'timer';
      api.sfx('tap');
      if (b.dataset.tab === 'chat') usStopSpeak();
    });

    /* ================= 1. AI suhbat ================= */
    let subject = usSubjectById(LS.get('us_subject', 'en'));
    let messages = [];
    let busy = false;
    let voiceOn = LS.get('us_voice', true) !== false;

    chatEl.innerHTML = `
      <div class="us-subs" id="usSubs">
        ${US_SUBJECTS.map(s => `<button class="us-sub${s.id === subject.id ? ' active' : ''}" data-sub="${s.id}">
          <span>${s.icon}</span>${s.name}</button>`).join('')}
      </div>

      <details class="us-keybox" id="usKeyBox">
        <summary>🔑 Gemini kaliti <span id="usKeyState" class="us-key-state"></span></summary>
        <div class="us-keybody">
          <p class="hint" style="margin-top:0">AI ustoz ishlashi uchun bepul Gemini API kaliti kerak. Kalitni <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener">aistudio.google.com/app/apikey</a> sahifasidan oling. Kalit faqat shu qurilmada saqlanadi.</p>
          <div class="us-keyrow">
            <input id="usKeyInput" type="password" placeholder="AIza... (Gemini API kaliti)" autocomplete="off">
            <button class="btn primary sm" id="usKeySave">Saqlash</button>
            <button class="btn sm" id="usKeyClear">O'chirish</button>
          </div>
        </div>
      </details>

      <div class="us-log" id="usLog"></div>

      <div class="us-quick" id="usQuick"></div>

      <div class="us-inputrow">
        <button class="icon-btn us-mic" id="usMic" title="Mikrofon bilan gapirish" hidden>🎤</button>
        <textarea id="usInput" rows="1" placeholder="Xabaringizni yozing..." autocomplete="off"></textarea>
        <button class="icon-btn us-voice" id="usVoice" title="Ovoz">${voiceOn ? '🔊' : '🔇'}</button>
        <button class="btn primary us-send" id="usSend">Yuborish</button>
      </div>
      <p class="hint us-note" id="usNote"></p>`;

    const logEl = $('#usLog', chatEl), inputEl = $('#usInput', chatEl), quickEl = $('#usQuick', chatEl);
    const keyState = $('#usKeyState', chatEl), keyBox = $('#usKeyBox', chatEl);

    function refreshKeyUI() {
      const has = !!LS.get('gemini_key', '');
      keyState.textContent = has ? '✅ ulangan' : '⚠️ kiritilmagan';
      keyState.className = 'us-key-state ' + (has ? 'ok' : 'no');
      if (!has) keyBox.open = true;
      $('#usKeyInput', chatEl).value = has ? '' : $('#usKeyInput', chatEl).value;
      $('#usNote', chatEl).textContent = has
        ? "Ustoz javoblari ovoz bilan o'qiladi. Mikrofon tugmasi bilan inglizcha gapirsangiz bo'ladi."
        : "Boshlash uchun yuqoridagi kalitni kiriting. Kalitsiz AI javob bera olmaydi.";
    }

    function renderLog() {
      logEl.innerHTML = messages.map((m, i) => `
        <div class="us-msg ${m.role === 'user' ? 'user' : 'ai'}">
          <div class="us-bubble">${esc(m.text)}</div>
          ${m.role !== 'user' ? `<button class="us-say" data-i="${i}" title="Eshitish">🔊</button>` : ''}
        </div>`).join('');
      logEl.scrollTop = logEl.scrollHeight;
    }

    function pushMsg(role, text, speakIt) {
      messages.push({ role, text });
      renderLog();
      if (role !== 'user' && speakIt) usSpeak(text, subject.lang);
    }

    function resetChat() {
      messages = [];
      pushMsg('model', usGreeting(subject), false);
      buildQuick();
    }

    function buildQuick() {
      const q = subject.id === 'en'
        ? ['Menga vazifa ber', 'Talaffuzni mashq qilamiz', "So'z o'yini o'ynaymiz"]
        : ['Menga vazifa ber', 'Mavzuni tushuntir', 'Mashq qilamiz'];
      quickEl.innerHTML = q.map(t => `<button class="us-chip" data-t="${esc(t)}">${esc(t)}</button>`).join('');
    }

    function showTyping() {
      const el = document.createElement('div');
      el.className = 'us-msg ai us-typing'; el.id = 'usTyping';
      el.innerHTML = '<div class="us-bubble"><span></span><span></span><span></span></div>';
      logEl.appendChild(el);
      logEl.scrollTop = logEl.scrollHeight;
    }
    function hideTyping() { const t = $('#usTyping', logEl); if (t) t.remove(); }

    async function send(text) {
      text = (text != null ? text : inputEl.value).trim();
      if (!text || busy) return;
      if (!LS.get('gemini_key', '')) {
        keyBox.open = true; $('#usKeyInput', chatEl).focus();
        api.toast('Avval Gemini kalitini kiriting');
        return;
      }
      busy = true;
      inputEl.value = '';
      pushMsg('user', text, false);
      showTyping();
      api.sfx('tap');
      try {
        const reply = await usGemini(messages, usSysPrompt(subject));
        hideTyping();
        pushMsg('model', reply, true);
      } catch (err) {
        hideTyping();
        let msg;
        if (err.code === 'NO_KEY') msg = 'Kalit kiritilmagan.';
        else if (err.code === 'NET') msg = "Internet yo'q yoki ulanish bloklangan. Internetni tekshiring (sayt onlayn bo'lishi kerak).";
        else if (err.code === 'API' && (err.status === 400 || err.status === 403)) msg = "Kalit noto'g'ri yoki ruxsat yo'q. Kalitni qayta kiriting.";
        else if (err.code === 'API' && err.status === 429) msg = "So'rovlar chegarasi tugadi. Birozdan so'ng urinib ko'ring.";
        else msg = "Xatolik: " + (err.message || 'noma\'lum');
        messages.push({ role: 'model', text: '⚠️ ' + msg });
        renderLog();
        api.toast('Ulanishda muammo');
      } finally {
        busy = false;
      }
    }

    /* Kalit */
    $('#usKeySave', chatEl).onclick = () => {
      const v = $('#usKeyInput', chatEl).value.trim();
      if (v.length < 20) { api.toast('Kalit juda qisqa'); return; }
      LS.set('gemini_key', v);
      $('#usKeyInput', chatEl).value = '';
      refreshKeyUI();
      api.toast('✅ Kalit saqlandi');
      api.sfx('ok');
    };
    $('#usKeyClear', chatEl).onclick = () => {
      LS.set('gemini_key', '');
      refreshKeyUI();
      api.toast('Kalit o\'chirildi');
    };

    /* Fan tanlash */
    $('#usSubs', chatEl).addEventListener('click', e => {
      const b = e.target.closest('.us-sub'); if (!b) return;
      subject = usSubjectById(b.dataset.sub);
      LS.set('us_subject', subject.id);
      $$('#usSubs .us-sub', chatEl).forEach(x => x.classList.toggle('active', x === b));
      api.sfx('tap');
      usStopSpeak();
      setMicLang();
      messages = [];
      pushMsg('model', usGreeting(subject), false);
      buildQuick();
    });

    /* Suhbat logidagi 🔊 */
    logEl.addEventListener('click', e => {
      const b = e.target.closest('.us-say'); if (!b) return;
      const m = messages[+b.dataset.i];
      if (m) usSpeak(m.text, subject.lang);
    });

    /* Tez tugmalar */
    quickEl.addEventListener('click', e => {
      const b = e.target.closest('.us-chip'); if (!b) return;
      send(b.dataset.t);
    });

    /* Yuborish / Enter */
    $('#usSend', chatEl).onclick = () => send();
    inputEl.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    });
    inputEl.addEventListener('input', () => {
      inputEl.style.height = 'auto';
      inputEl.style.height = Math.min(120, inputEl.scrollHeight) + 'px';
    });

    /* Ovoz */
    $('#usVoice', chatEl).onclick = () => {
      voiceOn = !voiceOn; LS.set('us_voice', voiceOn);
      $('#usVoice', chatEl).textContent = voiceOn ? '🔊' : '🔇';
      if (!voiceOn) usStopSpeak();
    };

    /* Mikrofon (ixtiyoriy) */
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null, recOn = false;
    const micBtn = $('#usMic', chatEl);
    if (SR) {
      micBtn.hidden = false;
      rec = new SR();
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = e => {
        const t = e.results[0][0].transcript;
        inputEl.value = t;
        send(t);
      };
      rec.onend = () => { recOn = false; micBtn.classList.remove('rec'); };
      rec.onerror = () => { recOn = false; micBtn.classList.remove('rec'); api.toast('Mikrofon ishlamadi'); };
      setMicLang();
    }
    function setMicLang() { if (rec) rec.lang = subject.id === 'en' ? 'en-US' : 'uz-UZ'; }
    micBtn.onclick = () => {
      if (!rec) return;
      if (recOn) { try { rec.stop(); } catch (e) { } recOn = false; micBtn.classList.remove('rec'); return; }
      try { rec.start(); recOn = true; micBtn.classList.add('rec'); api.sfx('tap'); }
      catch (e) { api.toast('Mikrofon ochilmadi'); }
    };

    refreshKeyUI();
    resetChat();

    /* ================= 2. Video darslar ================= */
    (function initVideo() {
      let filter = 'all';
      const videos = LS.get('videos', []);

      videoEl.innerHTML = `
        <div class="us-vidbar">
          <div class="us-vidfilters" id="usVidFilters"></div>
        </div>
        <div class="us-player" id="usPlayer" hidden></div>
        <form class="us-vidadd" id="usVidAdd">
          <input id="usVidTitle" placeholder="Video nomi (masalan: Ingliz alifbosi)" autocomplete="off" required>
          <input id="usVidUrl" placeholder="YouTube havolasi (https://youtu.be/...)" autocomplete="off" required>
          <select id="usVidSub">
            ${US_SUBJECTS.map(s => `<option value="${s.id}">${s.icon} ${s.name}</option>`).join('')}
          </select>
          <button class="btn primary sm" type="submit">+ Qo'shish</button>
        </form>
        <div class="us-vidlist" id="usVidList"></div>
        <p class="hint">Video yuklanmaydi — YouTube'dagi tayyor darslarni havolasi bilan qo'shamiz. Bir marta qo'shsangiz, shu qurilmada saqlanadi.</p>`;

      const listEl = $('#usVidList', videoEl), filterEl = $('#usVidFilters', videoEl), playerEl = $('#usPlayer', videoEl);

      function save() { LS.set('videos', videos); }

      function renderFilters() {
        const items = [{ id: 'all', icon: '🎬', name: 'Hammasi' }].concat(US_SUBJECTS);
        filterEl.innerHTML = items.map(s =>
          `<button class="us-chip${s.id === filter ? ' active' : ''}" data-f="${s.id}">${s.icon} ${esc(s.name)}</button>`).join('');
      }

      function renderList() {
        const shown = videos.filter(v => filter === 'all' || v.sub === filter);
        if (!shown.length) {
          listEl.innerHTML = `<div class="us-empty">Hali video yo'q. Yuqoridagi maydonlarga YouTube havolasini qo'shing.</div>`;
          return;
        }
        listEl.innerHTML = shown.map(v => {
          const sub = usSubjectById(v.sub);
          return `<div class="us-vcard" data-id="${v.id}">
            <img class="us-vthumb" src="https://img.youtube.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy">
            <div class="us-vmeta">
              <b>${esc(v.title)}</b>
              <span class="us-vtag">${sub.icon} ${esc(sub.name)}</span>
            </div>
            <div class="us-vacts">
              <button class="icon-btn us-vplay" data-id="${v.id}" title="Ochish">▶</button>
              <button class="icon-btn us-vdel" data-id="${v.id}" title="O'chirish">🗑</button>
            </div>
          </div>`;
        }).join('');
      }

      filterEl.addEventListener('click', e => {
        const b = e.target.closest('[data-f]'); if (!b) return;
        filter = b.dataset.f; renderFilters(); renderList(); api.sfx('tap');
      });

      listEl.addEventListener('click', e => {
        const play = e.target.closest('.us-vplay');
        const del = e.target.closest('.us-vdel');
        if (play) {
          const id = play.dataset.id;
          playerEl.hidden = false;
          playerEl.innerHTML = `<iframe src="https://www.youtube.com/embed/${id}" title="video"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
            <button class="btn sm" id="usPlayerClose">✕ Yopish</button>`;
          $('#usPlayerClose', playerEl).onclick = () => { playerEl.hidden = true; playerEl.innerHTML = ''; };
          playerEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          api.sfx('tap');
        }
        if (del) {
          const id = del.dataset.id;
          const i = videos.findIndex(v => v.id === id);
          if (i >= 0) { videos.splice(i, 1); save(); renderList(); api.toast('O\'chirildi'); }
        }
      });

      $('#usVidAdd', videoEl).addEventListener('submit', ev => {
        ev.preventDefault();
        const title = $('#usVidTitle', videoEl).value.trim();
        const url = $('#usVidUrl', videoEl).value.trim();
        const sub = $('#usVidSub', videoEl).value;
        const id = usYtId(url);
        if (!id) { api.toast('YouTube havolasi noto\'g\'ri'); return; }
        if (!title) { api.toast('Video nomini yozing'); return; }
        if (videos.some(v => v.id === id)) { api.toast('Bu video allaqachon bor'); return; }
        videos.unshift({ id, title, sub });
        save();
        $('#usVidTitle', videoEl).value = '';
        $('#usVidUrl', videoEl).value = '';
        renderList();
        api.sfx('ok');
        api.toast('✅ Video qo\'shildi');
      });

      renderFilters();
      renderList();
    })();

    /* ================= 3. Dars taymeri (soft-lock) ================= */
    (function initTimer() {
      let vibrate = LS.get('vibrate', true) !== false;
      let tick = null;

      timerEl.innerHTML = `
        <div class="us-timer">
          <div class="us-clock" id="usClock">--:--</div>
          <p class="us-clockmsg" id="usClockMsg"></p>
          <div class="us-presets" id="usPresets">
            <button data-m="5">5 daq</button>
            <button data-m="10">10 daq</button>
            <button data-m="15">15 daq</button>
            <button data-m="30">30 daq</button>
            <button data-m="45">45 daq</button>
          </div>
          <div class="us-timerrow">
            <input id="usMin" type="number" min="1" max="180" value="15" inputmode="numeric"> daqiqa
            <button class="btn primary" id="usStart">▶ Darsni boshlash</button>
            <button class="btn" id="usStopBtn">⏹ To'xtatish</button>
          </div>
          <label class="us-check"><input type="checkbox" id="usVib" ${vibrate ? 'checked' : ''}> Telefon tebransin (Android'da; iPhone'da ishlamaydi)</label>
          <p class="hint">Vaqt tugamaguncha bu bo'limdan (va o'yindan) chiqib bo'lmaydi. Brauzer oynasini yopishni sahifa to'sa olmaydi — bu "yumshoq qulf".</p>
        </div>`;

      const clockEl = $('#usClock', timerEl), msgEl = $('#usClockMsg', timerEl);

      function fmt(ms) {
        const s = Math.ceil(ms / 1000);
        const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), ss = s % 60;
        return (h > 0 ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(ss).padStart(2, '0');
      }

      function render() {
        if (studyLocked()) {
          clockEl.textContent = fmt(studyLockLeft());
          clockEl.classList.add('run');
          msgEl.textContent = '📚 Dars davom etmoqda — chiqish yopiq';
          $('#usStart', timerEl).disabled = true;
          $('#usStopBtn', timerEl).disabled = false;
        } else {
          const mins = +$('#usMin', timerEl).value || 15;
          clockEl.textContent = fmt(mins * 60000);
          clockEl.classList.remove('run');
          msgEl.textContent = 'Vaqtni tanlab, «Darsni boshlash»ni bosing';
          $('#usStart', timerEl).disabled = false;
          $('#usStopBtn', timerEl).disabled = true;
        }
      }

      function startTick() {
        if (tick) clearInterval(tick);
        tick = api.every(() => {
          if (!studyLocked()) {
            if (studyLock) {
              setStudyLock(null);
              api.sfx('win');
              api.toast('✅ Dars tugadi! Endi chiqsangiz bo\'ladi.');
            }
            render();
            return;
          }
          render();
        }, 500);
      }

      // Dars davomida har 30 soniyada yumshoq tebranish (Android'da)
      if (navigator.vibrate) {
        api.every(() => {
          if (vibrate && studyLocked()) { try { navigator.vibrate([160, 120, 160]); } catch (e) { } }
        }, 30000);
      }

      function start() {
        if (studyLocked()) { api.toast('Dars allaqachon ketmoqda'); return; }
        const mins = Math.min(180, Math.max(1, +$('#usMin', timerEl).value || 15));
        const until = Date.now() + mins * 60000;
        setStudyLock(until, "Dars tugamaguncha chiqib bo'lmaydi ⏳");
        api.sfx('level');
        api.toast('📚 Dars boshlandi: ' + mins + ' daqiqa');
        if (navigator.vibrate) { try { navigator.vibrate([120, 80, 120]); } catch (e) { } }
        startTick();
        render();
      }

      $('#usStart', timerEl).onclick = start;
      $('#usStopBtn', timerEl).onclick = () => {
        if (studyLocked()) {
          api.sfx('no');
          api.toast("⏳ Vaqt tugamaguncha to'xtatib bo'lmaydi");
          return;
        }
        render();
      };
      $('#usPresets', timerEl).addEventListener('click', e => {
        const b = e.target.closest('[data-m]'); if (!b) return;
        $('#usMin', timerEl).value = b.dataset.m;
        api.sfx('tap');
        if (!studyLocked()) render();
      });
      $('#usMin', timerEl).addEventListener('input', () => { if (!studyLocked()) render(); });
      $('#usVib', timerEl).addEventListener('change', e => {
        vibrate = e.target.checked; LS.set('vibrate', vibrate);
      });

      // Sahifa ochilganda qulf davom etayotgan bo'lsa, uni ko'rsatish
      if (studyLocked()) startTick();
      render();
    })();

    api.sub('Ustoz rejimi');
  }
});

/* Ovoz yordamchilari (global) */
function usSpeak(text, lang) {
  if (!('speechSynthesis' in window)) return;
  try {
    const on = LS.get('us_voice', true) !== false;
    if (!on) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(usForSpeech(text));
    u.lang = lang || 'en-US';
    u.rate = 0.95;
    u.pitch = 1;
    window.speechSynthesis.speak(u);
  } catch (e) { }
}
function usStopSpeak() {
  try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { }
}
