/* ================= Ovozli Ustoz — mustaqil sayt ================= */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);

const LS = {
  get(k, d) { try { const v = localStorage.getItem('ou_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ou_' + k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem('ou_' + k); } catch (e) { } }
};

function toast(msg, ms) {
  const box = $('#toastBox');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, ms || 2400);
}

let actx = null;
function tone(freq, at, dur, type, vol) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t + at);
    g.gain.exponentialRampToValueAtTime(vol || 0.1, t + at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t + at); o.stop(t + at + dur + 0.02);
  } catch (e) { }
}
const sfx = {
  ok() { tone(660, 0, 0.09); tone(880, 0.08, 0.14); },
  no() { tone(210, 0, 0.18, 'sawtooth', 0.09); },
  tap() { tone(520, 0, 0.06, 'triangle', 0.08); }
};

/* ---------- Ovoz (TTS) ---------- */
let voiceOn = LS.get('voice', true) !== false;
function speak(text, lang, rate, onend) {
  if (!voiceOn || !('speechSynthesis' in window)) { if (onend) setTimeout(onend, 0); return; }
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/\s+/g, ' ').trim());
    u.lang = lang || 'en-US';
    u.rate = rate || 0.95;
    let done = false;
    const fin = () => { if (!done) { done = true; if (onend) onend(); } };
    u.onend = fin;
    u.onerror = fin;
    window.speechSynthesis.speak(u);
    setTimeout(fin, Math.min(30000, 1200 + String(text).length * 110));
  } catch (e) { if (onend) onend(); }
}
function stopSpeak() { try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { } }
const stripHints = t => String(t)
  .replace(/\([^)]*\)/g, ' ')
  .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/gu, ' ')
  .replace(/\s+/g, ' ').trim();

/* ---------- Nutqni aniqlash ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const hasSR = !!SR;
const PUBLIC_URL = 'https://ovozli-ustoz-r1u88efvrgz.qoder.website/';

/* ---------- Mikrofon diagnostikasi ---------- */
const MIC_FIXES = {
  insecure: {
    why: 'Sayt fayl sifatida (file://) ochilgan — brauzer bunday sahifada mikrofonni bloklaydi.',
    steps: ['Saytni internet orqali oching: ' + PUBLIC_URL, 'Shu havolani Chrome yoki Edge\'da ochib, 🎤 ni bosing.']
  },
  nosr: {
    why: 'Bu brauzerda ovozni aniqlash (Web Speech) mavjud emas.',
    steps: ['Saytni Chrome yoki Edge brauzerida oching.', 'Firefox va Safari mikrofonli suhbatni qo\'llamaydi.']
  },
  denied: {
    why: 'Brauzer bu sayt uchun mikrofon ruxsatini bloklagan.',
    steps: ['Manzil satridagi 🔒 (yoki 🎤) belgisini bosing.', '«Mikrofon» bo\'limida «Ruxsat berish» (Allow) ni tanlang.', 'Sahifani yangilang va 🎤 ni qayta bosing.']
  },
  nomik: {
    why: 'Kompyuterda mikrofon topilmadi.',
    steps: ['Noutbuk mikrofoni yoki tashqi mikrofon ulanganini tekshiring.', 'Windows: Sozlamalar → Maxfiylik → Mikrofon → yoqilgan bo\'lsin.']
  },
  busy: {
    why: 'Mikrofon boshqa dasturda band (Zoom, Telegram, Discord).',
    steps: ['Shu dasturlarni yoping yoki qo\'ng\'iroqni tugating.', 'Keyin 🎤 ni qayta bosing.']
  },
  other: {
    why: 'Mikrofonni ochishning iloji bo\'lmadi.',
    steps: ['Sahifani yangilab, yana urinib ko\'ring.', 'Chrome: Sozlamalar → Maxfiylik → Sayt sozlamalari → Mikrofon.']
  }
};

let voiceUnlocked = false;
function unlockVoice() {
  if (voiceUnlocked) return;
  voiceUnlocked = true;
  try {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0.01; u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  } catch (e) { }
}

async function micGate() {
  if (!window.isSecureContext) return 'insecure';
  if (!hasSR) return 'nosr';
  let perm = '';
  try {
    if (navigator.permissions && navigator.permissions.query) perm = (await navigator.permissions.query({ name: 'microphone' })).state;
  } catch (e) { }
  if (perm === 'denied') return 'denied';
  try {
    const st = await navigator.mediaDevices.getUserMedia({ audio: true });
    st.getTracks().forEach(t => t.stop());
    return '';
  } catch (e) {
    const n = e && e.name;
    if (n === 'NotAllowedError' || n === 'SecurityError') return 'denied';
    if (n === 'NotFoundError' || n === 'DevicesNotFoundError' || n === 'OverconstrainedError') return 'nomik';
    if (n === 'NotReadableError' || n === 'AbortError') return 'busy';
    return 'other';
  }
}

function showMicFix(code) {
  const f = MIC_FIXES[code] || MIC_FIXES.other;
  const m = $('#micModal');
  if (!m) { toast(f.why, 4000); return; }
  $('#micWhy').textContent = f.why;
  $('#micSteps').innerHTML = f.steps.map(s => '<li>' + esc(s) + '</li>').join('');
  $('#micState').textContent = '';
  m.hidden = false;
  $('#liveText').textContent = 'Mikrofon o\'chirilgan — yordam oynasiga qarang';
  $('#voiceHint').textContent = 'Mikrofon ishlamayapti: «🎤 Mikrofon ishlamayaptimi?» tugmasini bosing yoki pastga yozing — javob baribir ovozda o\'qiladi.';
}

function closeMicFix() {
  const m = $('#micModal');
  if (m) m.hidden = true;
  const hint = $('#voiceHint');
  if (hint) hint.textContent = hasSR
    ? '🎤 ni bosing yoki pastdagi maydonga yozing. Mikrofon ochilmasa, yordam oynasi o\'zi chiqadi.'
    : 'Bu brauzerda mikrofon (Web Speech) yo\'q. Chrome yoki Edge ishlating — yoki matn yozib gaplashib o\'rganing.';
}

async function micRetry() {
  const state = $('#micState');
  if (state) state.textContent = 'Tekshirilmoqda...';
  const code = await micGate();
  if (!code) {
    if (state) state.textContent = '✅ Mikrofon ishlayapti!';
    sfx.ok();
    toast('✅ Mikrofon ishlayapti! Endi 🎤 ni bosing.', 3000);
    unlockVoice();
    setTimeout(() => {
      closeMicFix();
      speak('Hello! How are you?', 'en-US', 0.9);
    }, 600);
  } else {
    showMicFix(code);
    if (state) state.textContent = '⚠️ Hali ham ishlamayapti — yuqoridagi qadamlarni bajaring.';
  }
}

async function initMicStatus() {
  if (!window.isSecureContext) { showMicFix('insecure'); return; }
  if (!hasSR) { showMicFix('nosr'); return; }
  try {
    const p = await navigator.permissions.query({ name: 'microphone' });
    if (p.state === 'denied') showMicFix('denied');
    p.onchange = () => {
      if (p.state === 'granted') {
        closeMicFix();
        toast('✅ Mikrofon ruxsati berildi — endi 🎤 ni bosing.');
      } else if (p.state === 'denied') showMicFix('denied');
    };
  } catch (e) { }
}

/* ================= Rejimlar ================= */
let currentMode = 'en';
function switchMode(m) {
  currentMode = m;
  $$('#modes button').forEach(b => b.classList.toggle('on', b.dataset.mode === m));
  ['en', 'online', 'board', 'fizika'].forEach(k => { $('#' + k + 'Mode').hidden = k !== m; });
  stopSpeak();
  if (m !== 'en') stopListening();
  if (m !== 'fizika') stopLab(); else startLab();
  if (m !== 'board') stopBoardRecog();
  if (m !== 'online' && onRec) { try { onRec.stop(); } catch (e) { } }
  if (m === 'board') renderPhrases();
  if (m === 'online') renderOnline();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ================= 1. Ingliz suhbati ================= */
const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash'];
const EN_SYSTEM =
  "You are a warm English speaking partner and teacher for an Uzbek child (beginner, A1-A2). " +
  "The student speaks aloud (speech-to-text may contain small errors). " +
  "Reply in very simple English, at most 2 short sentences. " +
  "Gently correct mistakes by repeating the correct sentence. " +
  "Add one short Uzbek explanation or hint in parentheses. " +
  "Always end with one easy question so the conversation continues. " +
  "Use everyday topics: greetings, name, age, family, school, food, animals, weather, hobbies. " +
  "Never use grammar terms. Be encouraging.";

/* Lug'at: so'z -> [o'zbekcha, emoji, misol gap] */
const DICT = {
  hello: ['salom', '👋', 'Hello! How are you?'],
  hi: ['salom', '👋', 'Hi! My name is Aziz.'],
  good: ['yaxshi', '👍', 'This is a good book.'],
  morning: ['tong', '🌅', 'Good morning!'],
  evening: ['kechqurun', '🌆', 'Good evening!'],
  night: ['tun', '🌙', 'Good night!'],
  day: ['kun', '☀️', 'It is a sunny day.'],
  bye: ['xayr', '👋', 'Goodbye! See you.'],
  goodbye: ['xayr', '👋', 'Goodbye, my friend!'],
  please: ['iltimos', '🙏', 'Please help me.'],
  thank: ['rahmat', '🙏', 'Thank you very much.'],
  thanks: ['rahmat', '🙏', 'Thanks for your help.'],
  sorry: ['kechirasiz', '😔', 'Sorry, I am late.'],
  name: ['ism', '📛', 'My name is Laylo.'],
  friend: ['do\'st', '🤝', 'You are my friend.'],
  school: ['maktab', '🏫', 'I go to school.'],
  teacher: ['o\'qituvchi', '🧑‍🏫', 'My teacher is kind.'],
  pupil: ['o\'quvchi', '🎒', 'I am a pupil.'],
  student: ['talaba', '🎓', 'He is a student.'],
  book: ['kitob', '📖', 'I read a book.'],
  apple: ['olma', '🍎', 'I have an apple.'],
  bread: ['non', '🍞', 'We eat bread.'],
  water: ['suv', '💧', 'I drink water.'],
  milk: ['sut', '🥛', 'The milk is cold.'],
  house: ['uy', '🏠', 'This is my house.'],
  cat: ['mushuk', '🐱', 'The cat is small.'],
  dog: ['it', '🐶', 'The dog is big.'],
  mother: ['ona', '👩', 'My mother is kind.'],
  father: ['ota', '👨', 'My father works.'],
  brother: ['aka', '👦', 'I have a brother.'],
  sister: ['opa', '👧', 'She is my sister.'],
  family: ['oila', '👨‍👩‍👧', 'I love my family.'],
  football: ['futbol', '⚽', 'I play football.'],
  sport: ['sport', '🏃', 'Sport is good.'],
  colour: ['rang', '🎨', 'My favourite colour is blue.'],
  color: ['rang', '🎨', 'What is your favourite color?'],
  blue: ['ko\'k', '🔵', 'The sky is blue.'],
  red: ['qizil', '🔴', 'I have a red bag.'],
  green: ['yashil', '🟢', 'The grass is green.'],
  yellow: ['sariq', '🟡', 'The sun is yellow.'],
  weather: ['ob-havo', '🌤️', 'The weather is nice.'],
  sunny: ['quyoshli', '☀️', 'It is sunny today.'],
  rainy: ['yomg\'irli', '🌧️', 'It is a rainy day.'],
  hot: ['issiq', '🔥', 'The tea is hot.'],
  cold: ['sovuq', '❄️', 'The water is cold.'],
  big: ['katta', '🐘', 'The house is big.'],
  small: ['kichik', '🐭', 'The cat is small.'],
  happy: ['xursand', '😊', 'I am happy.'],
  sad: ['xafa', '😢', 'He is sad.'],
  today: ['bugun', '📅', 'Today is Monday.'],
  tomorrow: ['ertaga', '➡️', 'See you tomorrow.'],
  yesterday: ['kecha', '⬅️', 'Yesterday was Sunday.'],
  very: ['juda', '💯', 'It is very good.'],
  see: ['ko\'rmoq', '👀', 'I see a bird.'],
  eat: ['yemoq', '🍽️', 'I eat bread.'],
  drink: ['ichmoq', '🥤', 'I drink milk.'],
  read: ['o\'qimoq', '📚', 'I read books.'],
  write: ['yozmoq', '✍️', 'I write a letter.'],
  speak: ['gapirmoq', '🗣️', 'I speak English.'],
  learn: ['o\'rganmoq', '🧠', 'I learn English.'],
  play: ['o\'ynamoq', '🎮', 'I play football.'],
  go: ['bormoq', '🚶', 'I go to school.'],
  come: ['kelmoq', '🏃', 'Come here, please.'],
  like: ['yaxshi ko\'rmoq', '❤️', 'I like apples.'],
  love: ['sevmoq', '💖', 'I love my family.'],
  want: ['xohlamoq', '🙏', 'I want water.'],
  have: ['ega bo\'lmoq', '🤲', 'I have a dog.'],
  one: ['bir', '1️⃣', 'I have one apple.'],
  two: ['ikki', '2️⃣', 'I have two books.'],
  three: ['uch', '3️⃣', 'Three cats are here.'],
  four: ['to\'rt', '4️⃣', 'I see four birds.'],
  five: ['besh', '5️⃣', 'Count to five.'],
  six: ['olti', '6️⃣', 'Six pupils are here.'],
  seven: ['yetti', '7️⃣', 'A week has seven days.'],
  eight: ['sakkiz', '8️⃣', 'I am eight years old.'],
  nine: ['to\'qqiz', '9️⃣', 'Nine balls are red.'],
  ten: ['o\'n', '🔟', 'Ten apples are in the box.'],
  a: ['', '', ''],
  an: ['', '', ''],
  the: ['', '', ''],
  i: ['men', '🙋', 'I am a pupil.'],
  you: ['siz', '👉', 'You are my friend.'],
  he: ['u', '👦', 'He is my brother.'],
  she: ['u', '👧', 'She is my sister.'],
  we: ['biz', '👨‍👩‍👧', 'We are pupils.'],
  they: ['ular', '👥', 'They are friends.'],
  my: ['mening', '🙋', 'My name is Aziz.'],
  your: ['sizning', '👉', 'What is your name?'],
  is: ['', '', ''],
  am: ['', '', ''],
  are: ['', '', ''],
  what: ['nima', '❓', 'What is your name?'],
  how: ['qanday', '❓', 'How are you?'],
  where: ['qayerda', '📍', 'Where is my book?'],
  who: ['kim', '👤', 'Who is this?'],
  and: ['va', '➕', 'I like cats and dogs.'],
  in: ['ichida', '📦', 'The pen is in the bag.'],
  on: ['ustida', '📚', 'The book is on the table.'],
  with: ['bilan', '🤝', 'I play with my friend.'],
  to: ['-ga', '➡️', 'I go to school.'],
  from: ['-dan', '⬅️', 'I am from Uzbekistan.'],
  years: ['yosh', '🎂', 'I am ten years old.']
};

const NEXT_Q = [
  "What is your favourite colour? (Sevimli rangingiz qaysi?)",
  "Do you have a pet? (Uy hayvoningiz bormi?)",
  "What do you like to eat? (Nima yeyishni yaxshi ko'rasiz?)",
  "What is the weather like today? (Bugun ob-havo qanday?)",
  "Do you like football? (Futbolni yaxshi ko'rasizmi?)",
  "What do you do after school? (Maktabdan keyin nima qilasiz?)",
  "Can you count from one to five in English? (Inglizcha birdan beshgacha sanang.)"
];
let nextQIdx = 0;
const nextQ = () => NEXT_Q[nextQIdx++ % NEXT_Q.length];

function explainWord(w) {
  const d = DICT[w];
  if (!d) return null;
  let s = '“' + w + '” — ' + d[0] + (d[1] ? ' ' + d[1] : '') + '.';
  if (d[2]) s += '\nMisol: ' + d[2];
  return s + '\nEndi siz gapda ishlatib ko\'ring! (Try it in a sentence!)';
}

function offlineTutor(text) {
  const v = String(text).toLowerCase().replace(/[’‘`´]/g, "'")
    .replace(/[.,!?;:]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!v) return 'Please say something in English. (Iltimos, inglizcha gapiring.)';

  const nm = v.match(/my name is ([a-z']+)/) || v.match(/^i am ([a-z']+)$/);
  if (nm && !/^\d+$/.test(nm[1]) && !['fine', 'good', 'ok', 'happy', 'sad', 'tired', 'hungry'].includes(nm[1])) {
    const Name = nm[1].charAt(0).toUpperCase() + nm[1].slice(1);
    return 'Nice to meet you, ' + Name + '! 😊 (Tanishganimdan xursandman!)\nHow old are you? (Necha yoshdasiz?)';
  }
  const age = v.match(/(?:i am|i'm)\s*(\d{1,2})/) || v.match(/(\d{1,2})\s*(?:years old|yosh)/);
  if (age) {
    return 'You are ' + age[1] + '. Great! (Siz ' + age[1] + ' yoshda ekansiz.)\nDo you go to school? (Maktabga borasizmi?)';
  }
  if (/^(hello|hi|hey|salom|assalom|good morning|good evening)/.test(v)) {
    return 'Hello! 👋 I am your English teacher. (Salom! Men ingliz tili ustozingizman.)\nWhat is your name? (Ismingiz nima?)';
  }
  if (/how are you|qalay/.test(v)) {
    return 'I am fine, thank you! 😊 (Yaxshi, rahmat!)\nHow are you? (O\'zingiz qalaysiz?)';
  }
  if (/(favourite|favorite) (subject|colour|color|food|sport)/.test(v)) {
    return 'Good question! (Yaxshi savol!)\nMy favourite colour is green. What about you? (Mening sevimli rangim yashil. Siz-chi?)';
  }
  if (/(school|class|pupil|student|teacher|lesson)/.test(v)) {
    return 'Cool! I go to school too. (Men ham maktabga boraman.)\nWhat is your favourite subject? (Sevimli faningiz qaysi?)';
  }
  if (/(math|english|history|biology|chemistry|geography|music|art|fizika|matematika)/.test(v)) {
    return 'Good choice! (Yaxshi tanlov!)\nWhat do you like to do after school? (Maktabdan keyin nima qilishni yaxshi ko\'rasiz?)';
  }
  const like = v.match(/(?:i )?(?:like|love)\s+([a-z']+)/);
  if (like) {
    return 'Nice! Say: “I like ' + like[1] + '.” (Men ' + (DICT[like[1]] ? DICT[like[1]][0] : like[1]) + 'ni yaxshi ko\'raman.)\nWhy do you like it? (Nega uni yaxshi ko\'rasiz?)';
  }
  if (/(weather|sunny|rain|rainy|hot|cold|snow)/.test(v)) {
    return 'Today is a nice day. ☀️ (Bugun yaxshi kun.)\nWhat is the weather like in your city? (Shahringizda ob-havo qanday?)';
  }
  if (/(bye|goodbye|xayr|see you)/.test(v)) {
    return 'Goodbye! See you next lesson. 👋 (Xayr! Keyingi darsda ko\'rishguncha.)';
  }
  if (/thank/.test(v)) {
    return 'You\'re welcome! 😊 (Arzimaydi.)\nWhat else would you like to learn? (Yana nimani o\'rganmoqchisiz?)';
  }
  const ask = v.match(/^(?:what is|what's|what are|nima)\s+([a-z']+)/);
  if (ask && explainWord(ask[1])) return explainWord(ask[1]);
  if (v.split(' ').length === 1 && explainWord(v)) return explainWord(v);

  const uz = /\b(salom|ismim|men|sen|yaxshi|rahmat|qanday|nima|maktab|yosh|o'qiyman|yoqtiraman|iltimos)\b/.test(v);
  if (uz && !/\b(i|you|my|is|are|hello|the|what|how|like)\b/.test(v)) {
    return 'Good try! Let\'s say it in English. (Yaxshi urinish! Inglizcha aytib ko\'ramiz.)\nFor example: “My name is ...”. (Masalan: «Mening ismim ...».)\nWhat is your name? (Ismingiz nima?)';
  }

  const words = Object.keys(DICT).filter(w => w.length > 2);
  const w = words[rnd(words.length)];
  const tips = [
    'Small tip: the word “I” is always a capital letter. (Kichik izoh: «I» doim katta yoziladi.)',
    'Try a full sentence, for example: “I am a pupil.” (To\'liq gap tuzib ko\'ring.)',
    'You are doing well! Keep going. (Yaxshi ketyapsiz, davom eting!)'
  ];
  return 'Good try! 🙂 ' + tips[rnd(tips.length)] + '\nLet\'s learn: ' + explainWord(w) + '\n' + nextQ();
}

let chat = { msgs: [], busy: false, lastAi: '', listening: false, starting: false };
let autoTalk = false;
let recog = null;
let gotFinal = false;
let autoStartAllowed = false;

function setVoiceState(st) {
  const vc = $('.voicecard');
  vc.classList.toggle('listening', st === 'listening');
  vc.classList.toggle('thinking', st === 'thinking');
  vc.classList.toggle('speaking', st === 'speaking');
  const orb = $('#micBtn');
  orb.textContent = st === 'listening' ? '⏹' : st === 'thinking' ? '🤔' : '🎤';
  orb.disabled = st === 'thinking';
}

function renderChat() {
  const log = $('#chatlog');
  log.innerHTML = chat.msgs.map((m, i) => `
    <div class="msg ${m.role}">
      <div class="bubble">${esc(m.text)}</div>
      ${m.role === 'ai' ? '<button class="say" data-i="' + i + '" type="button">🔊 Tinglash</button>' : ''}
    </div>`).join('');
  log.scrollTop = log.scrollHeight;
}

function showTyping() {
  const log = $('#chatlog');
  if ($('#typingMsg')) return;
  const d = document.createElement('div');
  d.className = 'msg ai typing';
  d.id = 'typingMsg';
  d.innerHTML = '<div class="bubble"><span></span><span></span><span></span></div>';
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}
function hideTyping() { const t = $('#typingMsg'); if (t) t.remove(); }

async function gemini(messages, sys) {
  const key = LS.get('key', '');
  if (!key) { const e = new Error('NO_KEY'); e.code = 'NO_KEY'; throw e; }
  const body = {
    systemInstruction: { parts: [{ text: sys }] },
    contents: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] })),
    generationConfig: { temperature: 0.8, maxOutputTokens: 220 }
  };
  let res = null, status = 0;
  for (const model of GEMINI_MODELS) {
    try {
      res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
    } catch (err) { const e = new Error('NET'); e.code = 'NET'; throw e; }
    if (res.ok) break;
    status = res.status;
    if (status !== 404) break;
  }
  if (!res || !res.ok) { const e = new Error('API ' + status); e.code = 'API'; e.status = status; throw e; }
  const data = await res.json();
  const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
  const out = (parts || []).map(p => p.text || '').join('').trim();
  if (!out) { const e = new Error('EMPTY'); e.code = 'EMPTY'; throw e; }
  return out;
}

function afterReply(reply) {
  setVoiceState('speaking');
  speak(stripHints(reply), 'en-US', 0.95, () => {
    setVoiceState('idle');
    if (autoTalk && hasSR && autoStartAllowed && $('#keyModal').hidden) {
      setTimeout(() => { if (autoTalk && currentMode === 'en') startListening(); }, 650);
    }
  });
}

async function sendMessage(raw) {
  const text = String(raw || '').trim();
  if (!text || chat.busy) return;
  if ($('#keyModal').hidden === false) closeKeyModal();
  stopSpeak();
  stopListening();
  chat.msgs.push({ role: 'user', text: text });
  renderChat();
  const input = $('#chatInput');
  input.value = ''; input.style.height = 'auto';
  chat.busy = true;
  showTyping();
  setVoiceState('thinking');

  let reply = '';
  try {
    if (LS.get('key', '')) {
      const history = chat.msgs.slice(-12).map(m => ({ role: m.role, text: m.text }));
      reply = await gemini(history, EN_SYSTEM);
    } else {
      reply = offlineTutor(text);
    }
  } catch (e) {
    reply = offlineTutor(text);
    if (e.code === 'NET') toast('Internet yo\'q — ustoz oflayn rejimda javob berdi.');
    else if (e.code === 'API' || e.code === 'EMPTY') toast('AI javob bermadi — oflayn ustoz javob berdi.');
  }
  hideTyping();
  chat.busy = false;
  if (!reply) reply = offlineTutor(text);
  chat.lastAi = reply;
  chat.msgs.push({ role: 'ai', text: reply });
  renderChat();
  afterReply(reply);
}

async function startListening() {
  if (chat.listening) { stopListening(); return; }
  if (chat.busy || chat.starting) return;
  chat.starting = true;
  unlockVoice();
  const code = await micGate();
  chat.starting = false;
  if (code) {
    sfx.no();
    showMicFix(code);
    if (autoTalk) { autoTalk = false; $('#autoBtn').textContent = '🔁 Avto suhbat: yoq'; }
    return;
  }
  closeMicFix();
  stopSpeak();
  if (!recog) recog = makeRecognizer();
  gotFinal = false;
  try {
    recog.start();
    chat.listening = true;
    autoStartAllowed = true;
    setVoiceState('listening');
    $('#liveText').textContent = 'Eshityapman... inglizcha gapiring';
  } catch (e) {
    chat.listening = false;
    setVoiceState('idle');
    $('#liveText').textContent = 'Mikrofonni bosing';
  }
}

function makeRecognizer() {
  const r = new SR();
  r.lang = 'en-US';
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  r.onresult = e => {
    let fin = '', interim = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) fin += t; else interim += t;
    }
    $('#liveText').textContent = (fin || interim || '').trim() || 'Eshityapman...';
    if (fin.trim()) {
      gotFinal = true;
      chat.listening = false;
      setVoiceState('thinking');
      sendMessage(fin.trim());
    }
  };
  r.onerror = ev => {
    chat.listening = false;
    setVoiceState('idle');
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') showMicFix('denied');
    else if (ev.error === 'audio-capture') showMicFix('nomik');
    else if (ev.error === 'no-speech') toast('Ovoz eshitilmadi — yana urinib ko\'ring.');
    else if (ev.error === 'network') toast('Nutqni aniqlash uchun internet kerak.');
    else if (ev.error !== 'aborted') toast('Mikrofon xatosi: ' + ev.error);
    $('#liveText').textContent = 'Mikrofonni bosing';
  };
  r.onend = () => {
    chat.listening = false;
    if (chat.busy) return;
    setVoiceState('idle');
    if (!gotFinal) $('#liveText').textContent = 'Ovoz eshitilmadi — yana urinib ko\'ring';
  };
  return r;
}

function stopListening() {
  if (recog && chat.listening) { try { recog.abort(); } catch (e) { } }
  chat.listening = false;
  setVoiceState('idle');
  const lt = $('#liveText');
  if (lt) lt.textContent = 'Mikrofonni bosing';
}

function initChat() {
  const log = $('#chatlog');
  log.addEventListener('click', e => {
    const b = e.target.closest('.say');
    if (!b) return;
    const m = chat.msgs[+b.dataset.i];
    if (m) { setVoiceState('speaking'); speak(stripHints(m.text), 'en-US', 0.9, () => setVoiceState('idle')); }
  });

  $('#micBtn').onclick = () => {
    if (chat.listening) stopListening();
    else startListening();
  };
  $('#autoBtn').onclick = () => {
    if (!hasSR) { toast('Avto suhbat uchun Chrome/Edge va mikrofon kerak.'); return; }
    autoTalk = !autoTalk;
    $('#autoBtn').textContent = autoTalk ? '🔁 Avto suhbat: ochiq' : '🔁 Avto suhbat: yoq';
    toast(autoTalk ? 'Avto suhbat yoqildi — ustozdan keyin mikrofon o\'zi yonadi.' : 'Avto suhbat o\'chirildi.');
    if (autoTalk) startListening();
  };
  $('#replayBtn').onclick = () => {
    if (!chat.lastAi) { toast('Hali javob yo\'q — avval gaplashing.'); return; }
    setVoiceState('speaking');
    speak(stripHints(chat.lastAi), 'en-US', 0.9, () => setVoiceState('idle'));
  };
  $('#voiceTest').onclick = () => {
    unlockVoice();
    setVoiceState('speaking');
    speak('Hello! How are you?', 'en-US', 0.9, () => setVoiceState('idle'));
  };
  $('#micHelpBtn').onclick = () => { stopSpeak(); showMicFix(window.isSecureContext ? (hasSR ? 'denied' : 'nosr') : 'insecure'); };
  $('#micClose').onclick = closeMicFix;
  $('#micModal').addEventListener('click', e => { if (e.target === $('#micModal')) closeMicFix(); });
  $('#micRetry').onclick = micRetry;
  $('#micTypeBtn').onclick = () => {
    closeMicFix();
    switchMode('en');
    setTimeout(() => $('#chatInput').focus(), 150);
  };
  $('#clearChat').onclick = () => {
    chat = { msgs: [], busy: false, lastAi: '', listening: false, starting: false };
    stopListening(); stopSpeak(); renderChat();
    addWelcome();
    toast('Suhbat tozalandi');
  };

  $('#chatForm').addEventListener('submit', e => {
    e.preventDefault();
    sendMessage($('#chatInput').value);
  });
  $('#chatInput').addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage($('#chatInput').value); }
  });

  $('#topics').innerHTML = [
    ['👋 Salomlashish', 'Hello!'],
    ['🙋 Tanishuv', 'My name is Aziz.'],
    ['🎒 Maktab', 'I go to school.'],
    ['⚽ Sevimli narsa', 'I like football.'],
    ['🌤 Ob-havo', 'How is the weather today?'],
    ['🎨 Ranglar', 'My favourite colour is blue.']
  ].map(t => '<button class="chip" type="button" data-t="' + esc(t[1]) + '">' + t[0] + '</button>').join('');
  $('#topics').addEventListener('click', e => {
    const b = e.target.closest('.chip');
    if (b) sendMessage(b.dataset.t);
  });

  $('#voiceHint').textContent = hasSR
    ? '🎤 ni bosing yoki pastdagi maydonga yozing. Mikrofon ochilmasa, yordam oynasi o\'zi chiqadi.'
    : 'Bu brauzerda mikrofon (Web Speech) yo\'q. Chrome yoki Edge ishlating — yoki matn yozib gaplashib o\'rganing.';

  addWelcome();
}

function addWelcome() {
  chat.msgs.push({ role: 'ai', text: 'Hello! 👋 I am your English teacher. (Salom! Men ingliz tili ustozingizman.)\nWhat is your name? (Ismingiz nima?)' });
  renderChat();
  setTimeout(() => speak('Hello! I am your English teacher. What is your name?', 'en-US', 0.9), 500);
}

/* ================= 2. Gapiruvchi doska ================= */
const PHRASES = {
  salom: {
    name: '👋 Salomlashish', items: [
      ['Hello!', 'Salom!'],
      ['Good morning!', 'Xayrli tong!'],
      ['How are you?', 'Qalaysiz?'],
      ['I am fine, thank you.', 'Yaxshiman, rahmat.'],
      ['Nice to meet you.', 'Tanishganimdan xursandman.'],
      ['Goodbye! See you.', 'Xayr! Ko\'rishguncha.']
    ]
  },
  tanishuv: {
    name: '🙋 Tanishuv', items: [
      ['What is your name?', 'Ismingiz nima?'],
      ['My name is Aziz.', 'Mening ismim Aziz.'],
      ['I am twelve years old.', 'Men o\'n ikki yoshdaman.'],
      ['I am a pupil.', 'Men o\'quvchiman.'],
      ['I live in Tashkent.', 'Men Toshkentda yashayman.'],
      ['I have a brother and a sister.', 'Mening akam va opam bor.']
    ]
  },
  maktab: {
    name: '🎒 Maktab', items: [
      ['This is my school.', 'Bu mening maktabim.'],
      ['I go to school every day.', 'Men har kuni maktabga boraman.'],
      ['My teacher is kind.', 'Ustozim mehribon.'],
      ['I read books in the library.', 'Men kutubxonada kitob o\'qiyman.'],
      ['May I come in?', 'Kirsam maylimi?'],
      ['I do not understand.', 'Men tushunmadim.']
    ]
  },
  dokon: {
    name: '🛒 Do\'kon', items: [
      ['How much is it?', 'Bu qancha turadi?'],
      ['I want an apple, please.', 'Menga olma bering, iltimos.'],
      ['That is too expensive.', 'Bu juda qimmat.'],
      ['Here you are.', 'Marhamat.'],
      ['Thank you very much.', 'Katta rahmat.'],
      ['I would like some bread.', 'Men non olmoqchiman.']
    ]
  },
  sayohat: {
    name: '🚕 Sayohat', items: [
      ['Where is the station?', 'Vokzal qayerda?'],
      ['I need a taxi.', 'Menga taksi kerak.'],
      ['How far is it?', 'Qanchalik uzoq?'],
      ['I am lost.', 'Men adashdim.'],
      ['Can you help me?', 'Menga yordam bera olasizmi?'],
      ['I am from Uzbekistan.', 'Men O\'zbekistondanman.']
    ]
  },
  his: {
    name: '😊 His-tuyg\'u', items: [
      ['I am happy.', 'Men xursandman.'],
      ['I am sad.', 'Men xafaman.'],
      ['I am hungry.', 'Men ochman.'],
      ['I am tired.', 'Men charchadim.'],
      ['I love my family.', 'Men oilamni yaxshi ko\'raman.'],
      ['I am scared.', 'Men qo\'rqdim.']
    ]
  }
};
let activeCat = 'salom';
let boardCur = { en: 'Hello!', uz: 'Salom!' };
let boardRecog = null;

function renderPhrases() {
  $('#phraseCats').innerHTML = Object.keys(PHRASES).map(k =>
    '<button type="button" data-cat="' + k + '" class="' + (k === activeCat ? 'on' : '') + '">' + PHRASES[k].name + '</button>').join('');
  $('#phrases').innerHTML = PHRASES[activeCat].items.map(p =>
    '<button class="phrase" type="button" data-en="' + esc(p[0]) + '" data-uz="' + esc(p[1]) + '">' +
    '<span class="spk">🔊</span><b>' + esc(p[0]) + '</b><small>' + esc(p[1]) + '</small></button>').join('');
}

function translateLocal(en) {
  const toks = String(en).toLowerCase().replace(/[.,!?;:]/g, '').split(/\s+/).filter(Boolean);
  if (!toks.length) return '';
  const out = toks.map(w => DICT[w] ? DICT[w][0] : null);
  if (out.some(x => x === null)) return '';
  return out.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

function partialLocal(en) {
  const toks = String(en).toLowerCase().replace(/[.,!?;:]/g, '').split(/\s+/).filter(Boolean);
  const out = toks.map(w => DICT[w] ? DICT[w][0] : '«' + w + '»');
  return out.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
}

async function geminiTranslate(en) {
  const key = LS.get('key', '');
  if (!key) return '';
  try {
    return await gemini([{ role: 'user', text: en }], 'Translate the English sentence to Uzbek. Return ONLY the short Uzbek translation, no quotes, no explanations.');
  } catch (e) { return ''; }
}

function setBoard(en, uz, shouldSpeak) {
  boardCur = { en: en, uz: uz || '' };
  const line = $('#boardLine');
  line.textContent = en;
  line.classList.remove('write'); void line.offsetWidth; line.classList.add('write');
  $('#wordTiles').innerHTML = en.split(/\s+/).filter(Boolean).map((w, i) =>
    '<button class="tile" type="button" data-i="' + i + '" data-w="' + esc(w) + '">' + esc(w) + '</button>').join('');

  const sub = $('#boardSub');
  if (uz) { sub.textContent = uz; }
  else {
    const loc = translateLocal(en);
    if (loc) { sub.textContent = loc; boardCur.uz = loc; }
    else {
      sub.textContent = 'Tarjima yuklanmoqda...';
      geminiTranslate(en).then(t => {
        if (boardCur.en !== en) return;
        const fallback = partialLocal(en);
        sub.textContent = t || (fallback ? fallback + ' (to\'liq tarjima uchun 🔑 AI kalit)' : 'Tarjima uchun 🔑 AI kalit kerak.');
        boardCur.uz = t || '';
      });
    }
  }
  if (shouldSpeak) speak(en, 'en-US', 0.9);
}

function stopBoardRecog() {
  if (boardRecog) { try { boardRecog.abort(); } catch (e) { } boardRecog = null; }
}

async function boardMic() {
  const code = await micGate();
  if (code) { showMicFix(code); return; }
  closeMicFix();
  stopSpeak();
  stopBoardRecog();
  const r = new SR();
  r.lang = 'en-US'; r.interimResults = true; r.continuous = false;
  let got = false;
  r.onresult = e => {
    let fin = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      if (e.results[i].isFinal) fin += e.results[i][0].transcript;
    }
    if (fin.trim()) { got = true; checkPron(fin.trim()); }
  };
  r.onerror = ev => {
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') showMicFix('denied');
    else if (ev.error !== 'aborted') toast('Ovoz eshitilmadi — yana urinib ko\'ring.');
  };
  r.onend = () => {
    boardRecog = null;
    if (!got) toast('Ovoz eshitilmadi — yana urinib ko\'ring.');
  };
  boardRecog = r;
  try { r.start(); toast('🎤 Gapiring: ' + boardCur.en, 2600); } catch (e) { boardRecog = null; }
}

function checkPron(heard) {
  const norm = t => String(t).toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const target = norm(boardCur.en);
  const said = norm(heard);
  if (!target.length) return;
  const hit = target.filter(w => said.includes(w)).length;
  const pct = Math.round(hit / target.length * 100);
  if (pct >= 60) {
    sfx.ok();
    toast('✅ ' + pct + '% to\'g\'ri! Ajoyib talaffuz.', 3000);
    $('#boardSub').textContent = (boardCur.uz ? boardCur.uz + ' • ' : '') + '✅ ' + pct + '%';
  } else {
    sfx.no();
    toast('🙂 ' + pct + '% — eshitib, yana bir marta ayting.', 3000);
    speak(boardCur.en, 'en-US', 0.82);
  }
}

function initBoard() {
  $('#phraseCats').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]');
    if (!b) return;
    activeCat = b.dataset.cat; sfx.tap();
    renderPhrases();
  });
  $('#phrases').addEventListener('click', e => {
    const b = e.target.closest('.phrase');
    if (!b) return;
    stopSpeak();
    setBoard(b.dataset.en, b.dataset.uz, true);
    sfx.tap();
  });
  $('#wordTiles').addEventListener('click', e => {
    const b = e.target.closest('.tile');
    if (!b) return;
    const word = b.dataset.w.replace(/[^A-Za-z' ]/g, '');
    if (!word) return;
    $$('#wordTiles .tile').forEach(t => t.classList.remove('on'));
    b.classList.add('on');
    speak(word, 'en-US', 0.8);
    sfx.tap();
  });
  $('#boardForm').addEventListener('submit', e => {
    e.preventDefault();
    const v = $('#boardInput').value.trim();
    if (!v) return;
    setBoard(v, '', true);
    $('#boardInput').value = '';
  });
  $('#boardSay').onclick = () => { stopSpeak(); speak(boardCur.en, 'en-US', 0.9); };
  $('#boardSlow').onclick = () => { stopSpeak(); speak(boardCur.en, 'en-US', 0.6); };
  $('#boardMic').onclick = boardMic;
  $('#boardClear').onclick = () => {
    stopSpeak();
    setBoard('Hello!', 'Salom!', false);
    $('#boardHint').textContent = 'Doska tozalandi. Yangi so\'z yozing yoki tayyor gapni tanlang.';
  };
  renderPhrases();
  setBoard('Hello!', 'Salom!', false);
}

/* ================= 3. Fizika laboratoriyasi ================= */
let lab = { id: null, cleanup: null, text: '' };

function setTeacher(text) {
  lab.text = text;
  $('#teacherText').textContent = text;
}

function startLab() {
  openLab(lab.id || 'lever');
}

function openLab(id) {
  stopLab();
  lab.id = id;
  $$('#expbar button').forEach(b => b.classList.toggle('on', b.dataset.exp === id));
  const host = $('#labPanel');
  host.innerHTML = '';
  ({ lever: labLever, pendulum: labPendulum, density: labDensity, fall: labFall })[id](host);
}

function stopLab() {
  if (lab.cleanup) { try { lab.cleanup(); } catch (e) { } lab.cleanup = null; }
}

function labLever(host) {
  host.innerHTML = `
    <div class="labgrid">
      <div class="labstage">
        <svg viewBox="0 0 420 250" role="img" aria-label="Richag tajribasi">
          <defs>
            <linearGradient id="beamG" x1="0" x2="1"><stop offset="0" stop-color="#ddd6fe"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
            <linearGradient id="wG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fcd34d"/><stop offset="1" stop-color="#d97706"/></linearGradient>
          </defs>
          <g id="beamGroup">
            <rect x="30" y="110" width="360" height="12" rx="6" fill="url(#beamG)"/>
            <g id="wL" transform="translate(144,122)">
              <line x1="0" y1="0" x2="0" y2="16" stroke="#94a3b8" stroke-width="2"/>
              <rect x="-17" y="16" width="34" height="36" rx="6" fill="url(#wG)"/>
              <text x="0" y="39" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3b2205">3</text>
            </g>
            <g id="wR" transform="translate(276,122)">
              <line x1="0" y1="0" x2="0" y2="16" stroke="#94a3b8" stroke-width="2"/>
              <rect x="-17" y="16" width="34" height="36" rx="6" fill="url(#wG)"/>
              <text x="0" y="39" text-anchor="middle" font-size="12.5" font-weight="700" fill="#3b2205">3</text>
            </g>
          </g>
          <polygon points="210,116 184,196 236,196" fill="#94a3b8"/>
          <rect x="158" y="196" width="104" height="10" rx="5" fill="#64748b"/>
          <text x="210" y="230" text-anchor="middle" font-size="12" fill="#94a3b8">Tayanch nuqtasi</text>
        </svg>
      </div>
      <div class="labctl">
        <div class="ctlrow"><label>Chap og'irlik <output id="lwVal">3 kg</output></label><input id="lw" type="range" min="1" max="10" step="1" value="3"></div>
        <div class="ctlrow"><label>Chap yelka (masofa) <output id="ldVal">2</output></label><input id="ld" type="range" min="1" max="5" step="1" value="2"></div>
        <div class="ctlrow"><label>O'ng og'irlik <output id="rwVal">3 kg</output></label><input id="rw" type="range" min="1" max="10" step="1" value="3"></div>
        <div class="ctlrow"><label>O'ng yelka (masofa) <output id="rdVal">2</output></label><input id="rd" type="range" min="1" max="5" step="1" value="2"></div>
      </div>
    </div>
    <div class="labstats" id="leverStats"></div>
    <div class="labmsg">Muvozanat qoidasi: <b>m₁ · d₁ = m₂ · d₂</b> — og'irlik × masofa (kuch momenti) teng bo'lsa, richag gorizontal turadi.</div>`;

  const beam = $('#beamGroup', host), wL = $('#wL', host), wR = $('#wR', host);
  const lw = $('#lw', host), ld = $('#ld', host), rw = $('#rw', host), rd = $('#rd', host);
  const txtL = wL.querySelector('text'), txtR = wR.querySelector('text');

  function update() {
    const m1 = +lw.value, d1 = +ld.value, m2 = +rw.value, d2 = +rd.value;
    $('#lwVal', host).textContent = m1 + ' kg';
    $('#ldVal', host).textContent = d1;
    $('#rwVal', host).textContent = m2 + ' kg';
    $('#rdVal', host).textContent = d2;
    txtL.textContent = m1; txtR.textContent = m2;
    wL.setAttribute('transform', 'translate(' + (210 - d1 * 34) + ',122)');
    wR.setAttribute('transform', 'translate(' + (210 + d2 * 34) + ',122)');
    const t1 = m1 * d1, t2 = m2 * d2;
    const angle = Math.max(-14, Math.min(14, (t2 - t1) * 1.6));
    beam.setAttribute('transform', 'rotate(' + angle.toFixed(1) + ' 210 116)');
    const state = t1 === t2
      ? '<span class="ok">⚖️ Muvozanat!</span> Chap va o\'ng momentlar teng.'
      : (t1 > t2
        ? '<span class="warn">Chap tomon og\'irroq</span> — richag chapga engashadi.'
        : '<span class="warn">O\'ng tomon og\'irroq</span> — richag o\'ngga engashadi.');
    $('#leverStats', host).innerHTML =
      'Chap moment: <b>' + m1 + ' × ' + d1 + ' = ' + t1 + '</b> &nbsp;•&nbsp; O\'ng moment: <b>' + m2 + ' × ' + d2 + ' = ' + t2 + '</b><br>' + state;
    setTeacher('Richagda kuch momenti = og\'irlik × yelka. Hozir chap moment ' + t1 + ', o\'ng moment ' + t2 + '. ' +
      (t1 === t2 ? 'Ikkisi teng — shuning uchun richag muvozanatda turadi.' : 'Kattaroq moment tomonga richag engashadi.') +
      ' Muvozanat uchun m₁ · d₁ = m₂ · d₂ bo\'lishi kerak.');
  }
  [lw, ld, rw, rd].forEach(el => el.addEventListener('input', () => { update(); sfx.tap(); }));
  update();
}

function labPendulum(host) {
  host.innerHTML = `
    <div class="labgrid">
      <div class="labstage"><canvas id="pendCanvas" width="760" height="420"></canvas></div>
      <div class="labctl">
        <div class="ctlrow"><label>Ip uzunligi <output id="plVal">1.0 m</output></label><input id="pl" type="range" min="0.5" max="2" step="0.1" value="1"></div>
        <button class="btn primary" id="pendToggle" type="button">⏸ To'xtatish</button>
        <button class="btn" id="pendReset" type="button">↺ Qaytadan</button>
      </div>
    </div>
    <div class="labstats" id="pendStats"></div>
    <div class="labmsg">Tebranish davri: <b>T = 2π√(L / g)</b>, bu yerda g ≈ 9,8 m/s². Uzunlik oshsa — davr ham oshadi. Shar massasi davrga ta'sir qilmaydi.</div>`;

  const cv = $('#pendCanvas', host), ctx = cv.getContext('2d');
  const slider = $('#pl', host);
  const W = cv.width, H = cv.height;
  const ox = W / 2, oy = 52;
  const amp = 0.55;
  let L = +slider.value;
  let running = true, phase = 0, last = 0, raf = 0;

  function draw(ts) {
    if (!document.body.contains(cv)) return;
    if (!last) last = ts;
    if (running) phase += (ts - last) / 1000;
    last = ts;
    const len = 110 + (L - 0.5) / 1.5 * 240;
    const ang = amp * Math.cos(Math.sqrt(9.8 / L) * phase);
    const bx = ox + Math.sin(ang) * len, by = oy + Math.cos(ang) * len;

    ctx.clearRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(148,163,184,.5)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(ox - 120, oy); ctx.lineTo(ox + 120, oy); ctx.stroke();

    ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(148,163,184,.3)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox, H - 16); ctx.stroke(); ctx.setLineDash([]);

    ctx.strokeStyle = 'rgba(196,181,253,.55)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(ox, oy, 7, 0, Math.PI * 2); ctx.fill();

    const g = ctx.createRadialGradient(bx - 8, by - 8, 4, bx, by, 28);
    g.addColorStop(0, '#fde68a'); g.addColorStop(1, '#d97706');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(bx, by, 24, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 3; ctx.stroke();

    ctx.fillStyle = 'rgba(226,232,240,.75)'; ctx.font = '15px Segoe UI, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('L = ' + L.toFixed(1) + ' m', 110, 36);
    ctx.fillText('T ≈ ' + (2 * Math.PI * Math.sqrt(L / 9.8)).toFixed(2) + ' s', W - 120, 36);
    raf = requestAnimationFrame(draw);
  }

  function updateStats() {
    const T = 2 * Math.PI * Math.sqrt(L / 9.8);
    $('#pendStats', host).innerHTML = 'Uzunlik: <b>' + L.toFixed(1) + ' m</b> &nbsp;•&nbsp; Tebranish davri: <b>' + T.toFixed(2) + ' s</b> &nbsp;•&nbsp; g = <b>9,8 m/s²</b>';
    setTeacher('Mayatnikning tebranish davri T = 2π√(L/g). Hozir ip uzunligi ' + L.toFixed(1) +
      ' metr, davr taxminan ' + T.toFixed(2) + ' soniya. Ipni uzaytirsangiz tebranish sekinlashadi; qisqartirsangiz tezlashadi.');
  }

  slider.addEventListener('input', () => {
    L = +slider.value;
    $('#plVal', host).textContent = L.toFixed(1) + ' m';
    updateStats();
  });
  $('#pendToggle', host).onclick = () => {
    running = !running;
    $('#pendToggle', host).textContent = running ? '⏸ To\'xtatish' : '▶ Davom ettirish';
    sfx.tap();
  };
  $('#pendReset', host).onclick = () => {
    phase = 0; running = true; last = 0;
    $('#pendToggle', host).textContent = '⏸ To\'xtatish';
    sfx.tap();
  };

  lab.cleanup = () => cancelAnimationFrame(raf);
  updateStats();
  raf = requestAnimationFrame(draw);
}

const MATS = [
  { name: 'Yog\'och', rho: 600, icon: '🪵', top: 27 },
  { name: 'Muz', rho: 900, icon: '🧊', top: 33 },
  { name: 'Suv', rho: 1000, icon: '💧', top: 45 },
  { name: 'Temir', rho: 7800, icon: '⚙️', top: 82 }
];

function labDensity(host) {
  host.innerHTML = `
    <div class="labgrid">
      <div class="labstage">
        <div class="tank">
          <div class="water"></div>
          <div class="tobj" id="tobj">🪵<small>Yog'och</small></div>
          <div class="depth">suv</div>
        </div>
      </div>
      <div class="labctl">
        <div class="ctlrow"><label>Materialni tanlang</label></div>
        <div class="phrasecats" id="matRow" style="margin:0">
          ${MATS.map((m, i) => '<button type="button" data-i="' + i + '" class="' + (i === 0 ? 'on' : '') + '">' + m.icon + ' ' + m.name + '</button>').join('')}
        </div>
        <p class="hint" style="margin:0">Suvning zichligi: <b>1000 kg/m³</b></p>
      </div>
    </div>
    <div class="labstats" id="rhoStats"></div>
    <div class="labmsg">Zichlik: <b>ρ = m / V</b>. Jismning zichligi suvnikidan kichik bo'lsa — suzadi, katta bo'lsa — cho'kadi. Arximed kuchi suzuvchi jismni yuqoriga itaradi.</div>`;

  const obj = $('#tobj', host);
  function pick(i) {
    const m = MATS[i];
    $$('#matRow button', host).forEach((b, j) => b.classList.toggle('on', j === i));
    obj.style.top = m.top + '%';
    obj.innerHTML = m.icon + '<small>' + m.name + '</small>';
    const msg = m.rho < 1000
      ? m.name + ' zichligi ' + m.rho + ' kg/m³ — suvnikidan (1000) kichik. Shuning uchun <b>suzadi</b>.'
      : m.rho === 1000
        ? 'Zichliklar teng — jism suv ichida <b>muallaq turadi</b>.'
        : m.name + ' zichligi ' + m.rho + ' kg/m³ — suvnikidan katta. Shuning uchun <b>cho\'kadi</b>.';
    $('#rhoStats', host).innerHTML = 'Material: <b>' + m.name + '</b> &nbsp;•&nbsp; ρ = <b>' + m.rho + ' kg/m³</b> &nbsp;•&nbsp; ' + msg;
    setTeacher(m.name + 'ning zichligi ' + m.rho + ' kg/m³. Suvning zichligi 1000 kg/m³. ' +
      (m.rho < 1000 ? 'Zichlik kichik bo\'lgani uchun jism suvda suzadi.' : m.rho === 1000 ? 'Zichliklar teng bo\'lganda jism suv ichida muallaq turadi.' : 'Zichlik katta bo\'lgani uchun jism cho\'kadi.') +
      ' Buni Arximed kuchi va zichlik qoidasi bilan tushuntiramiz.');
  }
  $('#matRow', host).addEventListener('click', e => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    pick(+b.dataset.i); sfx.tap();
  });
  pick(0);
}

function labFall(host) {
  host.innerHTML = `
    <div class="labgrid">
      <div class="labstage">
        <div class="fallscene" id="fallScene">
          <div class="vline" style="left:26%"></div>
          <div class="vline" style="left:64%"></div>
          <div class="fallball b1" id="ball1"><span style="font-size:11px;font-weight:800;color:#3b2205">1 kg</span></div>
          <div class="fallball b2" id="ball2"><span style="font-size:11px;font-weight:800;color:#fff">10 kg</span></div>
          <div class="ground"></div>
          <div class="timer" id="fallTimer">0.00 s</div>
        </div>
      </div>
      <div class="labctl">
        <div class="ctlrow"><label>Balandlik <output id="fhVal">20 m</output></label><input id="fh" type="range" min="5" max="45" step="1" value="20"></div>
        <button class="btn primary" id="dropBtn" type="button">🍎 Tashlash</button>
        <p class="hint" style="margin:0">Vakuumda (havo qarshiligisiz) tajriba.</p>
      </div>
    </div>
    <div class="labstats" id="fallStats"></div>
    <div class="labmsg">Erkin tushish: <b>h = g·t² / 2</b>, demak <b>t = √(2h / g)</b>. Massa formulada yo'q — shuning uchun 1 kg va 10 kg bir vaqtda tushadi!</div>`;

  const scene = $('#fallScene', host), ball1 = $('#ball1', host), ball2 = $('#ball2', host);
  const slider = $('#fh', host), timer = $('#fallTimer', host);
  let raf = 0, timeout = 0;

  function reset() {
    cancelAnimationFrame(raf); clearTimeout(timeout);
    [ball1, ball2].forEach(b => { b.style.transition = 'none'; b.style.transform = 'translateY(0)'; });
    timer.textContent = '0.00 s';
  }

  function drop() {
    reset();
    const h = +slider.value;
    const t = Math.sqrt(2 * h / 9.8);
    const dist = scene.clientHeight - 44 - 30;
    [ball1, ball2].forEach(b => b.style.transition = 'transform ' + t + 's cubic-bezier(.5,0,1,.5)');
    void scene.offsetWidth;
    [ball1, ball2].forEach(b => { b.style.transform = 'translateY(' + dist + 'px)'; });
    const t0 = performance.now();
    const tick = () => {
      const el = (performance.now() - t0) / 1000;
      timer.textContent = Math.min(el, t).toFixed(2) + ' s';
      if (el < t) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timeout = setTimeout(() => {
      timer.textContent = t.toFixed(2) + ' s ✅';
      sfx.ok();
      setTeacher('Ikkala shar ham bir vaqtda yerga tushdi. Balandlik ' + h + ' metr, tushish vaqti taxminan ' + t.toFixed(2) +
        ' soniya. Vakuumda tezlanish faqat g = 9,8 m/s² ga bog\'liq, massa muhim emas.');
      $('#fallStats', host).innerHTML = 'Balandlik: <b>' + h + ' m</b> &nbsp;•&nbsp; g = <b>9,8 m/s²</b> &nbsp;•&nbsp; t = √(2h/g) ≈ <b>' + t.toFixed(2) + ' s</b> &nbsp;•&nbsp; <span class="ok">Ikkalasi birga tushdi</span>';
    }, t * 1000 + 120);
    $('#fallStats', host).innerHTML = 'Balandlik: <b>' + h + ' m</b> &nbsp;•&nbsp; t = √(2h/g) ≈ <b>' + t.toFixed(2) + ' s</b> &nbsp;•&nbsp; tushmoqda...';
    setTeacher('Ikkala sharni bir vaqtda tashlaymiz: 1 kilogramm va 10 kilogramm. Havo qarshiligi yo\'q. Massa har xil bo\'lsa ham, ikkisi ham bir xil tezlanish bilan tushadi.');
    sfx.tap();
  }

  slider.addEventListener('input', () => {
    $('#fhVal', host).textContent = slider.value + ' m';
    reset();
  });
  $('#dropBtn', host).onclick = drop;

  lab.cleanup = () => { cancelAnimationFrame(raf); clearTimeout(timeout); };
  reset();
  setTeacher('Erkin tushishda barcha jismlar bir xil g ≈ 9,8 m/s² tezlanish oladi. Pastdagi «Tashlash» tugmasini bosing — 1 kg va 10 kg sharlar bir vaqtda yerga tushishini ko\'rasiz.');
}

/* ================= 4. Onlayn: xona, chat, bellashuv ================= */
const ON_BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const ON_TOPIC = 'ovozliustoz/v1/room/';
const ON_ROOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const online = {
  client: null, joined: false, connecting: false, room: '', name: '', uid: '',
  topic: '', users: new Map(), msgs: [], seen: new Set(),
  battle: null, myAnswer: null, roundStart: 0, timer: 0, tick: 0,
  replyAt: 0, lastStatus: ''
};

const newUid = () => 'u' + Array.from(crypto.getRandomValues(new Uint8Array(10))).map(b => (b % 16).toString(16)).join('');
const newRoomCode = () => Array.from({ length: 5 }, () => ON_ROOM_CHARS[rnd(ON_ROOM_CHARS.length)]).join('');
const ttsLang = s => /[а-яё]/i.test(s) ? 'uz-UZ'
  : (/[ʻʼ'’]|\b(salom|rahmat|qalay|yaxshi|nima|men|sen|siz|biz|bor|yoq|ha|maktab|do'st)\b/i.test(s) ? 'uz-UZ' : 'en-US');

const BATTLE_BANK = [
  { q: '«Olma» ingliz tilida qanday?', o: ['Apple', 'Bread', 'Milk', 'Water'], a: 0 },
  { q: '«Kitob» ingliz tilida qanday?', o: ['Table', 'Book', 'Door', 'Chair'], a: 1 },
  { q: '«Maktab» ingliz tilida qanday?', o: ['Home', 'Shop', 'School', 'Park'], a: 2 },
  { q: '«Do\'stim» ingliz tilida qanday?', o: ['My friend', 'My teacher', 'My book', 'My dog'], a: 0 },
  { q: '«Rahmat» ingliz tilida qanday?', o: ['Sorry', 'Please', 'Thank you', 'Hello'], a: 2 },
  { q: '«Suv» ingliz tilida qanday?', o: ['Fire', 'Water', 'Air', 'Earth'], a: 1 },
  { q: '«Qizil» ingliz tilida qanday?', o: ['Blue', 'Green', 'Red', 'Yellow'], a: 2 },
  { q: '«Yashil» ingliz tilida qanday?', o: ['Green', 'Black', 'White', 'Pink'], a: 0 },
  { q: '«Kecha» ingliz tilida qanday?', o: ['Today', 'Night', 'Morning', 'Evening'], a: 1 },
  { q: '«Uy» ingliz tilida qanday?', o: ['Car', 'House', 'Tree', 'Road'], a: 1 },
  { q: '«Mushuk» ingliz tilida qanday?', o: ['Dog', 'Bird', 'Cat', 'Fish'], a: 2 },
  { q: '«Non» ingliz tilida qanday?', o: ['Bread', 'Rice', 'Meat', 'Soup'], a: 0 },
  { q: '«Maktabga boraman» ingliz tilida qanday?', o: ['I go to school', 'I go to shop', 'I am at home', 'I like school'], a: 0 },
  { q: '«Men 12 yoshdaman» ingliz tilida qanday?', o: ['I have 12 books', 'I am 12 years old', 'I go to 12', 'I like 12'], a: 1 },
  { q: '12 + 15 = ?', o: ['27', '25', '28', '26'], a: 0 },
  { q: '9 × 7 = ?', o: ['56', '63', '72', '54'], a: 1 },
  { q: '100 − 37 = ?', o: ['63', '73', '67', '53'], a: 0 },
  { q: '45 ÷ 5 = ?', o: ['7', '8', '9', '10'], a: 2 },
  { q: '14 + 19 = ?', o: ['31', '33', '35', '32'], a: 1 },
  { q: '8 × 8 = ?', o: ['56', '64', '72', '81'], a: 1 },
  { q: 'Eng katta sayyora qaysi?', o: ['Mars', 'Yer', 'Yupiter', 'Venera'], a: 2 },
  { q: 'Suvning kimyoviy formulasi?', o: ['CO₂', 'H₂O', 'O₂', 'NaCl'], a: 1 },
  { q: 'Quyosh tizimida nechta sayyora bor?', o: ['7', '8', '9', '10'], a: 1 },
  { q: '«Hello» so\'zining o\'zbekchasi?', o: ['Xayr', 'Salom', 'Rahmat', 'Kechirasiz'], a: 1 },
  { q: '«Goodbye» so\'zining o\'zbekchasi?', o: ['Salom', 'Xayr', 'Yaxshi', 'Iltimos'], a: 1 },
  { q: 'Bir soatda nechta daqiqa bor?', o: ['30', '45', '60', '90'], a: 2 },
  { q: 'Bir yilda nechta oy bor?', o: ['10', '11', '12', '13'], a: 2 },
  { q: '«Where are you from?» nima deb so\'raydi?', o: ['Yoshingizni', 'Qayerdansiz', 'Ismingizni', 'Nima ish qilasiz'], a: 1 }
];

const pickBattleQs = n => {
  const pool = BATTLE_BANK.slice(), out = [];
  while (out.length < n && pool.length) out.push(pool.splice(rnd(pool.length), 1)[0]);
  return out;
};

function setOnStatus(txt, cls) {
  const el = $('#onStatus');
  if (!el) return;
  el.textContent = txt;
  el.className = 'onstatus ' + (cls || '');
  online.lastStatus = txt;
}

function onPublish(ev, retain) {
  const c = online.client;
  if (!c || !c.connected) { toast('Onlayn aloqa yo\'q — biroz kuting.'); return false; }
  try { c.publish(online.topic, JSON.stringify(ev), { qos: 0, retain: !!retain }); return true; }
  catch (e) { return false; }
}

function onConnectBroker() {
  return new Promise((resolve, reject) => {
    if (!window.mqtt) return reject(new Error('no_lib'));
    let i = 0;
    const next = () => {
      if (i >= ON_BROKERS.length) return reject(new Error('no_broker'));
      const url = ON_BROKERS[i++];
      let done = false;
      let c;
      const fail = () => {
        if (done) return;
        done = true;
        clearTimeout(to);
        try { if (c) c.end(true); } catch (e) { }
        next();
      };
      const to = setTimeout(fail, 9000);
      try {
        c = mqtt.connect(url, {
          connectTimeout: 7000, reconnectPeriod: 0, clean: true, keepalive: 35,
          clientId: 'ou_' + online.uid + '_' + rnd(999999)
        });
      } catch (e) { fail(); return; }
      c.once('connect', () => {
        if (done) return;
        done = true;
        clearTimeout(to);
        resolve(c);
      });
      c.once('error', fail);
    };
    next();
  });
}

function bindOnlineClient(c) {
  c.on('message', (topic, payload) => handleOnMessage(payload));
  c.on('close', () => {
    if (!online.joined) return;
    setOnStatus('Aloqa uzildi — qayta ulanmoqda...', 'bad');
    setTimeout(reconnectOnline, 2600);
  });
  c.on('error', () => { });
}

async function subscribeOnline(c) {
  await new Promise((resolve, reject) => {
    c.subscribe(online.topic, { qos: 0 }, err => err ? reject(err) : resolve());
  });
}

async function joinRoom(code, nm) {
  if (online.connecting || online.joined) return;
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  nm = String(nm || '').replace(/\s+/g, ' ').trim().slice(0, 16);
  if (code.length < 4) { toast('Xona kodi kamida 4 belgi bo\'lsin.'); $('#onRoom').focus(); return; }
  if (!nm) { toast('Ismingizni yozing.'); $('#onName').focus(); return; }
  online.connecting = true;
  setOnStatus('Ulanmoqda...', '');
  try {
    const c = await onConnectBroker();
    online.client = c;
    online.room = code;
    online.name = nm;
    online.topic = ON_TOPIC + code;
    online.joined = true;
    online.users.clear();
    online.msgs = [];
    online.seen.clear();
    online.battle = null;
    online.myAnswer = null;
    LS.set('onname', nm);
    $('#onRoomCode').textContent = code;
    $('#onlineJoin').hidden = true;
    $('#onlineRoom').hidden = false;
    bindOnlineClient(c);
    await subscribeOnline(c);
    onSayHi();
    setOnStatus('Ulandi ✅ — kod: ' + code, 'ok');
    renderOnline();
    sfx.ok();
  } catch (e) {
    online.joined = false;
    try { if (online.client) online.client.end(true); } catch (err) { }
    online.client = null;
    setOnStatus('Ulanib bo\'lmadi. Internetni tekshirib, qayta urinib ko\'ring.', 'bad');
    toast('Onlayn rejimga ulanib bo\'lmadi. Balki internet sekin.');
  } finally {
    online.connecting = false;
  }
}

async function reconnectOnline() {
  if (!online.joined || online.connecting) return;
  online.connecting = true;
  try {
    const c = await onConnectBroker();
    online.client = c;
    bindOnlineClient(c);
    await subscribeOnline(c);
    onSayHi();
    setOnStatus('Qayta ulandi ✅', 'ok');
  } catch (e) {
    setOnStatus('Aloqa yo\'q — 5 soniyadan keyin yana urinaman.', 'bad');
    setTimeout(reconnectOnline, 5000);
  } finally {
    online.connecting = false;
  }
}

function onSayHi() {
  onPublish({ t: 'hi', uid: online.uid, name: online.name, at: Date.now() });
}

function leaveRoom() {
  if (!online.joined) return;
  onPublish({ t: 'bye', uid: online.uid, name: online.name });
  const c = online.client;
  online.joined = false;
  online.room = '';
  try { if (c) setTimeout(() => { try { c.end(true); } catch (e) { } }, 120); } catch (e) { }
  online.client = null;
  online.users.clear();
  online.msgs = [];
  online.seen.clear();
  online.battle = null;
  online.myAnswer = null;
  clearInterval(online.tick);
  clearTimeout(online.timer);
  $('#onlineRoom').hidden = true;
  $('#onlineJoin').hidden = false;
  $('#onRoom').value = '';
  $('#onRoomCode').textContent = '—';
  renderOnline();
}

function sendOnChat(raw) {
  const text = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 280);
  if (!text) return;
  if (!online.joined || !online.client || !online.client.connected) { toast('Hali onlaynga ulanmagan.'); return; }
  const ev = { t: 'msg', uid: online.uid, name: online.name, text, at: Date.now(), mid: online.uid + '-' + Date.now() + '-' + rnd(999) };
  if (!onPublish(ev)) return;
  addOnMsg(ev, true);
  sfx.tap();
}

function addOnMsg(ev, mine) {
  if (!ev || online.seen.has(ev.mid)) return;
  online.seen.add(ev.mid);
  online.msgs.push({ ...ev, mine: !!mine });
  if (online.msgs.length > 120) online.msgs.shift();
  renderOnMsgs();
  if (!mine && voiceOn && currentMode === 'online' && document.visibilityState === 'visible') {
    const t = String(ev.text || '').slice(0, 200);
    if (t) speak(ev.name + ': ' + t, ttsLang(t), 1);
  }
}

function handleOnMessage(payload) {
  if (!online.joined) return;
  let ev;
  try { ev = JSON.parse(payload.toString()); } catch (e) { return; }
  if (!ev || typeof ev !== 'object' || typeof ev.t !== 'string') return;
  const mine = ev.uid === online.uid || ev.by === online.uid;
  if (ev.at && Date.now() - Number(ev.at) > 30 * 60 * 1000) return;

  if (ev.t === 'hi') {
    if (mine || !ev.uid) return;
    const prev = online.users.get(ev.uid);
    online.users.set(ev.uid, { name: String(ev.name || 'O\'quvchi').slice(0, 16), last: Date.now() });
    renderUsers();
    if (!prev && Date.now() - online.replyAt > 4000) {
      online.replyAt = Date.now();
      setTimeout(onSayHi, 250 + rnd(600));
    }
    return;
  }

  if (ev.t === 'bye') {
    if (ev.uid && online.users.delete(ev.uid)) renderUsers();
    const b = online.battle;
    if (b && b.live && !b.host && b.hostUid && ev.uid === b.hostUid) {
      b.live = false;
      b.aborted = true;
      stopBattleTick();
      renderBattle();
      toast('Tashkilotchi xonadan chiqdi.');
    }
    return;
  }

  if (ev.t === 'msg') {
    if (mine) return;
    if (!ev.text || typeof ev.text !== 'string') return;
    online.users.set(ev.uid, { name: String(ev.name || 'O\'quvchi').slice(0, 16), last: Date.now() });
    addOnMsg(ev, false);
    return;
  }

  if (ev.t === 'bs') {
    if (mine) return;
    const b = online.battle;
    if (b && b.id === ev.bid) return;
    if (b && Number(ev.at || 0) < Number(b.at || 0)) return;
    online.battle = {
      id: ev.bid, n: +ev.n || 0, i: -1, q: null, correct: null,
      scores: {}, live: true, host: false, byName: ev.byName || '', hostUid: ev.by || '', at: +ev.at || Date.now()
    };
    online.myAnswer = null;
    renderBattle();
    return;
  }

  if (ev.t === 'bq') {
    if (mine) return;
    let b = online.battle;
    if (!b || b.id !== ev.bid) {
      b = online.battle = {
        id: ev.bid, n: +ev.n || 0, i: -1, q: null, correct: null,
        scores: {}, live: true, host: false, byName: '', hostUid: ev.by || '', at: +ev.at || Date.now()
      };
    }
    b.i = +ev.i || 0;
    b.n = +ev.n || b.n;
    b.q = { q: String(ev.q || ''), o: Array.isArray(ev.o) ? ev.o.slice(0, 4) : [] };
    b.correct = null;
    b.live = true;
    online.myAnswer = null;
    startBattleTick();
    renderBattle();
    sfx.tap();
    return;
  }

  if (ev.t === 'ba') {
    if (mine) return;
    const b = online.battle;
    if (!b || !b.host || b.id !== ev.bid || b.i !== +ev.i || b.correct != null) return;
    if (!b.answers) b.answers = {};
    if (b.answers[ev.uid]) return;
    const c = +ev.c;
    if (!(c >= 0 && c <= 3)) return;
    b.answers[ev.uid] = { name: String(ev.name || 'O\'quvchi').slice(0, 16), c };
    if (!b.scores[ev.uid]) b.scores[ev.uid] = { name: b.answers[ev.uid].name, score: 0 };
    maybeEndRound();
    renderBattle();
    return;
  }

  if (ev.t === 'br') {
    if (mine) return;
    const b = online.battle;
    if (!b || b.id !== ev.bid || b.i !== +ev.i) return;
    b.correct = +ev.correct;
    if (ev.scores && typeof ev.scores === 'object') b.scores = ev.scores;
    stopBattleTick();
    renderBattle();
    return;
  }

  if (ev.t === 'be') {
    if (mine) return;
    const b = online.battle;
    if (b && b.id !== ev.bid) return;
    if (!b) {
      online.battle = { id: ev.bid, n: +ev.n || 0, i: 0, q: null, correct: null, scores: {}, live: false, host: false, byName: '', at: +ev.at || Date.now() };
    } else {
      b.live = false;
    }
    if (ev.scores && typeof ev.scores === 'object') online.battle.scores = ev.scores;
    online.myAnswer = null;
    stopBattleTick();
    renderBattle();
    sfx.ok();
  }
}

function startBattle() {
  if (!online.joined) return;
  if (online.battle && online.battle.live) { toast('Bellashuv allaqachon ketmoqda.'); return; }
  const qs = pickBattleQs(7);
  const b = {
    id: 'B' + Date.now().toString(36).toUpperCase() + rnd(900),
    n: qs.length, i: -1, qs, q: null, correct: null, scores: {},
    live: true, host: true, byName: online.name, hostUid: online.uid, at: Date.now(), answers: {}
  };
  online.battle = b;
  online.myAnswer = null;
  onPublish({ t: 'bs', bid: b.id, n: b.n, by: online.uid, byName: online.name, at: Date.now() }, true);
  renderBattle();
  setTimeout(() => hostRound(0), 900);
  sfx.ok();
}

function hostRound(i) {
  const b = online.battle;
  if (!b || !b.host || !b.live) return;
  if (i >= b.n) return hostFinish();
  b.i = i;
  b.answers = {};
  b.correct = null;
  b.q = { q: b.qs[i].q, o: b.qs[i].o.slice() };
  online.myAnswer = null;
  onPublish({ t: 'bq', bid: b.id, i, n: b.n, q: b.q.q, o: b.q.o, by: online.uid }, true);
  clearTimeout(online.timer);
  online.timer = setTimeout(() => hostEndRound(i), 15000);
  startBattleTick();
  renderBattle();
}

function answerBattle(choice) {
  const b = online.battle;
  if (!b || !b.live || !b.q || online.myAnswer != null) return;
  if (!online.client || !online.client.connected) { toast('Aloqa yo\'q.'); return; }
  online.myAnswer = choice;
  if (b.host) {
    b.answers[online.uid] = { name: online.name, c: choice };
    if (!b.scores[online.uid]) b.scores[online.uid] = { name: online.name, score: 0 };
  }
  onPublish({ t: 'ba', bid: b.id, i: b.i, uid: online.uid, name: online.name, c: choice });
  maybeEndRound();
  renderBattle();
  sfx.tap();
}

function maybeEndRound() {
  const b = online.battle;
  if (!b || !b.host || !b.live || b.correct != null) return;
  const active = online.users.size + 1;
  const answered = Object.keys(b.answers || {}).length;
  if (active >= 2 && answered >= active && !b.ending) {
    b.ending = true;
    setTimeout(() => { b.ending = false; hostEndRound(b.i); }, 550);
  }
}

function hostEndRound(i) {
  const b = online.battle;
  if (!b || !b.host || !b.live || b.i !== i || b.correct != null) return;
  const q = b.qs[i];
  b.correct = q.a;
  for (const uid of Object.keys(b.answers || {})) {
    const a = b.answers[uid];
    if (!b.scores[uid]) b.scores[uid] = { name: a.name, score: 0 };
    b.scores[uid].name = a.name;
    if (a.c === q.a) b.scores[uid].score++;
  }
  if (!b.scores[online.uid]) b.scores[online.uid] = { name: online.name, score: 0 };
  clearTimeout(online.timer);
  onPublish({ t: 'br', bid: b.id, i, correct: q.a, scores: b.scores, by: online.uid });
  stopBattleTick();
  renderBattle();
  online.timer = setTimeout(() => {
    if (!online.battle || !online.battle.live) return;
    if (i + 1 < b.n) hostRound(i + 1); else hostFinish();
  }, 2200);
}

function hostFinish() {
  const b = online.battle;
  if (!b || !b.host) return;
  b.live = false;
  clearTimeout(online.timer);
  stopBattleTick();
  onPublish({ t: 'be', bid: b.id, n: b.n, scores: b.scores, by: online.uid, at: Date.now() }, true);
  renderBattle();
}

function startBattleTick() {
  clearInterval(online.tick);
  online.roundStart = Date.now();
  const draw = () => {
    const b = online.battle;
    const bar = $('#battleBar'), tm = $('#battleTimer');
    if (!b || !b.live || !b.q) return;
    const left = Math.max(0, 15 - (Date.now() - online.roundStart) / 1000);
    if (tm) tm.textContent = Math.ceil(left) + 's';
    if (bar) bar.style.width = (left / 15 * 100) + '%';
  };
  draw();
  online.tick = setInterval(draw, 250);
}

function stopBattleTick() {
  clearInterval(online.tick);
  online.tick = 0;
  const tm = $('#battleTimer'), bar = $('#battleBar');
  if (tm) tm.textContent = '0s';
  if (bar) bar.style.width = '0%';
}

function renderOnline() {
  renderUsers();
  renderOnMsgs();
  renderBattle();
}

function renderUsers() {
  const box = $('#onUsers');
  if (!box) return;
  const list = [];
  list.push('<span class="uchip me">Siz — ' + esc(online.name || '') + '</span>');
  const arr = Array.from(online.users.entries())
    .filter(([, u]) => Date.now() - u.last < 45000)
    .sort((a, b) => a[1].name.localeCompare(b[1].name));
  for (const [, u] of arr) list.push('<span class="uchip">' + esc(u.name) + '</span>');
  box.innerHTML = list.join('');
}

function renderOnMsgs() {
  const log = $('#onChat');
  if (!log) return;
  const nearBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 120;
  log.innerHTML = online.msgs.map(m => `
    <div class="omsg ${m.mine ? 'me' : ''}">
      <div class="who">${m.mine ? 'Siz' : esc(m.name)}</div>
      <div class="bubble">${esc(m.text)}</div>
    </div>`).join('');
  if (nearBottom) log.scrollTop = log.scrollHeight;
}

function renderBattle() {
  const b = online.battle;
  const startBtn = $('#battleStart'), live = $('#battleLive'), res = $('#battleResult');
  if (!startBtn || !live || !res) return;
  const hint = $('#battleHint');

  if (!b) {
    startBtn.hidden = false;
    startBtn.textContent = '⚔️ Bellashuvni boshlash';
    live.hidden = true;
    res.hidden = true;
    if (hint) hint.textContent = '7 savol • har biriga 15 soniya';
    return;
  }

  if (b.live) {
    startBtn.hidden = true;
    live.hidden = false;
    res.hidden = true;
    if (hint) hint.textContent = b.host ? 'Siz boshladingiz — boshqalar bilan birga o\'ynang' : (b.byName ? b.byName + ' boshladi' : 'Bellashuv ketmoqda');
    $('#battleProgress').textContent = (Math.max(0, b.i) + 1) + '/' + b.n;
    $('#battleTitle').textContent = b.host ? '⚔️ Sizning bellashuvingiz' : '⚔️ Bellashuv';
    $('#battleQ').textContent = b.q ? b.q.q : 'Tayyorlan...';
    const opts = $('#battleOpts');
    if (b.q && b.q.o) {
      opts.innerHTML = b.q.o.map((o, i) => {
        let cls = '';
        if (b.correct != null) {
          if (i === b.correct) cls = 'ok';
          else if (i === online.myAnswer) cls = 'no';
        } else if (i === online.myAnswer) cls = 'picked';
        return '<button type="button" data-i="' + i + '" class="' + cls + '" ' +
          ((online.myAnswer != null || b.correct != null) ? 'disabled' : '') + '>' + esc(o) + '</button>';
      }).join('');
      opts.onclick = e => {
        const btn = e.target.closest('button[data-i]');
        if (!btn || btn.disabled) return;
        answerBattle(+btn.dataset.i);
      };
    } else {
      opts.innerHTML = '';
    }
    $('#battleScore').innerHTML = scoreChips(b);
    return;
  }

  startBtn.hidden = false;
  startBtn.textContent = '⚔️ Yana bellashuv';
  live.hidden = true;
  res.hidden = false;
  if (hint) hint.textContent = 'Bellashuv tugadi — yangisini boshlashingiz mumkin';
  if (b.aborted) {
    res.innerHTML = '<div class="bres">Tashkilotchi xonadan chiqdi. Yangi bellashuvni o\'zingiz boshlashingiz mumkin.</div>';
    return;
  }
  const list = Object.values(b.scores || {}).sort((x, y) => y.score - x.score);
  if (!list.length) {
    res.innerHTML = '<div class="bres">Bellashuv tugadi.</div>';
    return;
  }
  const top = list[0].score;
  const winners = list.filter(x => x.score === top).map(x => esc(x.name)).join(', ');
  res.innerHTML = '<div class="bres">' +
    (top > 0 ? '<span class="win">🏆 G\'olib: ' + winners + ' — ' + top + ' ball</span>' : '<span class="win">Durang — hech kim ball olmadi</span>') +
    '<ol>' + list.map(x => '<li>' + esc(x.name) + ' — <b>' + x.score + '</b> ball</li>').join('') + '</ol></div>';
}

function scoreChips(b) {
  const list = Object.entries(b.scores || {})
    .map(([uid, v]) => ({ uid, name: v.name || 'O\'quvchi', score: +v.score || 0 }))
    .sort((x, y) => y.score - x.score);
  if (!list.length) return '<span class="bscore">Birinchi javobdan keyin hisob ko\'rinadi</span>';
  return list.map(x => '<span class="bscore ' + (x.uid === online.uid ? 'me' : '') + '">' + esc(x.name) + ': ' + x.score + '</span>').join('');
}

function pruneUsers() {
  let changed = false;
  for (const [uid, u] of online.users) {
    if (Date.now() - u.last > 45000) { online.users.delete(uid); changed = true; }
  }
  if (changed) renderUsers();
}

function copyRoom() {
  const code = online.room;
  if (!code) return;
  const done = () => toast('Nusxa olindi: ' + code);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code).then(done).catch(() => toast('Kod: ' + code));
  } else toast('Kod: ' + code);
}

let onRec = null;
let onMicBusy = false;
async function onMicToggle() {
  if (onRec) { try { onRec.stop(); } catch (e) { } return; }
  if (onMicBusy) return;
  onMicBusy = true;
  const code = await micGate();
  onMicBusy = false;
  if (code) { showMicFix(code); return; }
  closeMicFix();
  const r = new SR();
  onRec = r;
  r.lang = $('#onLang').value || 'uz-UZ';
  r.interimResults = true;
  r.continuous = false;
  r.maxAlternatives = 1;
  $('#onMic').classList.add('listening');
  r.onresult = e => {
    let interim = '', fin = '';
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const t = e.results[i][0].transcript;
      if (e.results[i].isFinal) fin += t; else interim += t;
    }
    if (interim) $('#onInput').value = interim.trim();
    if (fin.trim()) {
      $('#onInput').value = '';
      sendOnChat(fin);
    }
  };
  r.onerror = ev => {
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') showMicFix('denied');
    else if (ev.error !== 'aborted' && ev.error !== 'no-speech') toast('Eshitmadim — yana urinib ko\'ring.');
  };
  r.onend = () => {
    onRec = null;
    $('#onMic').classList.remove('listening');
    if (!$('#onInput').value) $('#onInput').placeholder = 'Xabaringizni yozing...';
  };
  try {
    r.start();
    $('#onInput').placeholder = 'Gapiring...';
    sfx.tap();
  } catch (e) {
    onRec = null;
    $('#onMic').classList.remove('listening');
  }
}

function initOnline() {
  online.uid = LS.get('uid', '') || newUid();
  LS.set('uid', online.uid);
  $('#onName').value = LS.get('onname', '');
  $('#onJoin').onclick = () => joinRoom($('#onRoom').value, $('#onName').value);
  $('#onRoom').addEventListener('keydown', e => { if (e.key === 'Enter') joinRoom($('#onRoom').value, $('#onName').value); });
  $('#onCreate').onclick = () => {
    $('#onRoom').value = newRoomCode();
    sfx.tap();
    toast('Xona kodi tayyor — «Xonaga kirish»ni bosing.');
  };
  $('#onLeave').onclick = leaveRoom;
  $('#onCopy').onclick = copyRoom;
  $('#onForm').addEventListener('submit', e => {
    e.preventDefault();
    sendOnChat($('#onInput').value);
    $('#onInput').value = '';
  });
  $('#onMic').onclick = onMicToggle;
  $('#battleStart').onclick = startBattle;
  setInterval(pruneUsers, 10000);
  renderOnline();
}

/* ================= Kalit / sozlamalar ================= */
function openKeyModal() {
  stopSpeak(); stopListening(); stopBoardRecog();
  const m = $('#keyModal');
  const has = !!LS.get('key', '');
  $('#keyInput').value = '';
  $('#keyState').textContent = has ? '✅ Kalit ulangan' : '⚠️ Kalit kiritilmagan';
  $('#keyState').className = 'kstate ' + (has ? 'ok' : 'no');
  m.hidden = false;
  setTimeout(() => $('#keyInput').focus(), 40);
}
function closeKeyModal() { $('#keyModal').hidden = true; }

function refreshKeyLabel() {
  $('#keyBtn').textContent = LS.get('key', '') ? '🔑 Kalit ✅' : '🔑 AI kalit';
}

function initKey() {
  $('#keyBtn').onclick = openKeyModal;
  $('#keyClose').onclick = closeKeyModal;
  $('#keyModal').addEventListener('click', e => { if (e.target === $('#keyModal')) closeKeyModal(); });
  $('#keySave').onclick = () => {
    const v = $('#keyInput').value.trim();
    if (v.length < 20) { toast('Kalit juda qisqa — to\'liq kalitni kiriting.'); return; }
    LS.set('key', v);
    $('#keyState').textContent = '✅ Kalit saqlandi. Endi ustoz to\'liq AI rejimida ishlaydi.';
    $('#keyState').className = 'kstate ok';
    $('#keyInput').value = '';
    refreshKeyLabel();
    toast('✅ Kalit saqlandi');
    sfx.ok();
  };
  $('#keyClear').onclick = () => {
    LS.del('key');
    $('#keyState').textContent = 'Kalit o\'chirildi. Ustoz oflayn rejimda ishlaydi.';
    $('#keyState').className = 'kstate no';
    refreshKeyLabel();
    toast('Kalit o\'chirildi');
  };
}

function initVoiceToggle() {
  const b = $('#voiceBtn');
  b.textContent = voiceOn ? '🔊' : '🔇';
  b.onclick = () => {
    voiceOn = !voiceOn;
    LS.set('voice', voiceOn);
    b.textContent = voiceOn ? '🔊' : '🔇';
    if (!voiceOn) stopSpeak();
    toast(voiceOn ? 'Ovoz yoqildi' : 'Ovoz o\'chirildi');
  };
}

/* ================= Ishga tushirish ================= */
function init() {
  initVoiceToggle();
  initKey();
  initChat();
  initBoard();
  initOnline();
  initMicStatus();
  document.addEventListener('pointerdown', unlockVoice, { once: true });

  $('#modes').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    sfx.tap();
    switchMode(b.dataset.mode);
  });
  $('#expbar').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    sfx.tap();
    openLab(b.dataset.exp);
  });
  $('#teacherSay').onclick = () => {
    if (!lab.text) return;
    stopSpeak();
    speak(lab.text, 'uz-UZ', 0.95);
  };

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { stopSpeak(); stopListening(); }
  });

  switchMode('en');
  refreshKeyLabel();
}

document.addEventListener('DOMContentLoaded', init);
