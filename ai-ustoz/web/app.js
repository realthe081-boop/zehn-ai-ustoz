/* ================= AI Ustoz — mustaqil sayt ================= */
'use strict';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const fmtTime = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); const m = Math.floor(s / 60); return m + ':' + String(s % 60).padStart(2, '0'); };

const LS = {
  get(k, d) { try { const v = localStorage.getItem('ua_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('ua_' + k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem('ua_' + k); } catch (e) { } }
};

/* ---------- Ovoz (effektlar) ---------- */
let actx = null;
function tone(freq, at, dur, type, vol) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t + at);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, t + at + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + dur);
    o.connect(g); g.connect(actx.destination);
    o.start(t + at); o.stop(t + at + dur + 0.02);
  } catch (e) { }
}
function sfx(name) {
  if (name === 'ok') { tone(660, 0, 0.09); tone(880, 0.08, 0.14); }
  else if (name === 'no') { tone(200, 0, 0.18, 'sawtooth', 0.1); tone(150, 0.12, 0.2, 'sawtooth', 0.08); }
  else if (name === 'win') { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.1, 0.22, 'triangle', 0.12)); }
  else if (name === 'ring') { [880, 1046, 880, 1046].forEach((f, i) => tone(f, i * 0.18, 0.16, 'sine', 0.14)); }
  else { tone(520, 0, 0.06, 'triangle', 0.09); }
}

/* ---------- Toast ---------- */
function toast(msg, ms) {
  const box = $('#toastBox');
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .25s'; setTimeout(() => el.remove(), 260); }, ms || 2000);
}

/* ---------- TTS ---------- */
let voiceOn = LS.get('voice', true) !== false;
function speak(text, lang) {
  if (!voiceOn || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/[*_#`>]/g, ' ').replace(/\s+/g, ' ').trim());
    u.lang = lang || 'en-US'; u.rate = 0.95;
    window.speechSynthesis.speak(u);
  } catch (e) { }
}
function stopSpeak() { try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (e) { } }

/* ================= Ma'lumotlar ================= */
const SUBJECTS = [
  { id: 'en', name: 'Ingliz tili', icon: '🇬🇧', color: '#22c55e', lang: 'en-US' },
  { id: 'math', name: 'Matematika', icon: '➗', color: '#3b82f6', lang: 'uz-UZ' },
  { id: 'ona', name: 'Ona tili', icon: '📖', color: '#f59e0b', lang: 'uz-UZ' },
  { id: 'fizika', name: 'Fizika', icon: '⚛️', color: '#a855f7', lang: 'uz-UZ' },
  { id: 'kimyo', name: 'Kimyo', icon: '🧪', color: '#ec4899', lang: 'uz-UZ' },
  { id: 'jismoniy', name: 'Jismoniy tarbiya', icon: '🏃', color: '#ef4444', lang: 'uz-UZ' },
  { id: 'adabiyot', name: 'Adabiyot', icon: '📚', color: '#14b8a6', lang: 'uz-UZ' },
  { id: 'bio', name: 'Biologiya', icon: '🧬', color: '#84cc16', lang: 'uz-UZ' },
  { id: 'geo', name: 'Geografiya', icon: '🌍', color: '#0ea5e9', lang: 'uz-UZ' },
  { id: 'tarix', name: 'Tarix', icon: '🏛', color: '#d97706', lang: 'uz-UZ' },
  { id: 'info', name: 'Informatika', icon: '💻', color: '#6366f1', lang: 'uz-UZ' },
  { id: 'rus', name: 'Rus tili', icon: '🇷🇺', color: '#ef4444', lang: 'ru-RU' },
  { id: 'astro', name: 'Astronomiya', icon: '🌌', color: '#8b5cf6', lang: 'uz-UZ' },
  { id: 'iqtisod', name: 'Iqtisod', icon: '🪙', color: '#f59e0b', lang: 'uz-UZ' },
  { id: 'eko', name: 'Ekologiya', icon: '🌱', color: '#10b981', lang: 'uz-UZ' },
  { id: 'geom', name: 'Geometriya', icon: '📐', color: '#0ea5e9', lang: 'uz-UZ' },
  { id: 'musiqa', name: 'Musiqa', icon: '🎵', color: '#e11d48', lang: 'uz-UZ' },
  { id: 'sanat', name: "Tasviriy san'at", icon: '🎨', color: '#f97316', lang: 'uz-UZ' },
  { id: 'texno', name: 'Texnologiya', icon: '🔧', color: '#64748b', lang: 'uz-UZ' },
  { id: 'huquq', name: 'Huquq', icon: '⚖️', color: '#0891b2', lang: 'uz-UZ' },
  { id: 'moliyaviy', name: 'Moliyaviy savodxonlik', icon: '💰', color: '#eab308', lang: 'uz-UZ' },
  { id: 'xavfsizlik', name: 'Internet xavfsizligi', icon: '🔐', color: '#06b6d4', lang: 'uz-UZ' },
  { id: 'tadbirkor', name: 'Tadbirkorlik', icon: '💼', color: '#f97316', lang: 'uz-UZ' },
  { id: 'mantiq', name: 'Mantiq', icon: '🧩', color: '#7c3aed', lang: 'uz-UZ' },
  { id: 'tibbiyot', name: 'Tibbiyot asoslari', icon: '🩺', color: '#dc2626', lang: 'uz-UZ' },
  { id: 'qishloq', name: "Qishloq xo'jaligi", icon: '🌾', color: '#65a30d', lang: 'uz-UZ' }
];
const subById = id => SUBJECTS.find(s => s.id === id) || SUBJECTS[0];

function sysPrompt(s) {
  if (s.id === 'en') {
    return "You are a friendly, patient English teacher for an Uzbek student. The student's level is A1-B1; adapt to how they write. " +
      "Rules: " +
      "1) Reply in simple English. After a correction, add a VERY short Uzbek explanation in parentheses, e.g. (o'tgan zamon: go -> went). " +
      "2) Correct only real mistakes in the student's message. Never invent mistakes. If the sentence is correct, say so and praise briefly. " +
      "3) End EVERY reply with exactly ONE short task or question: translation, fill in the blank, make a sentence, answer a question, or a pronunciation drill with a simple phonetic hint. " +
      "4) Randomly mix medium and hard tasks; do not always start easy. " +
      "5) Keep the reply to at most 3 short sentences (the task may be one more short line). No long grammar lectures and no markdown headers. " +
      "6) If the student writes in Uzbek, answer kindly and give the English version.";
  }
  return "Sen — " + s.name + " fanidan o'qituvchisan. O'quvchi sodda tilda o'rganmoqda. " +
    "Bir vaqtda faqat BITTA qisqa vazifa ber, javobini tekshir, xatoni qisqa tushuntir. " +
    "Vazifalarni o'rta va qiyin darajadan tasodifiy tanla — har safar yangi savol bo'lsin. " +
    "Har javob 2-3 gapdan oshmasin. O'zbek tilida yoz.";
}
function greeting(s) {
  if (s.id === 'en') return "Hello! I am your English teacher 😊\nLet's start: in English, tell me your name and one thing you like (for example: \"My name is Ali and I like football\").";
  return "Salom! Men " + s.name + " fanidan ustozingizman. Keling, bitta qisqa vazifadan boshlaymiz.";
}

/* Inglizcha so'zlar (tarjima o'yini uchun): [en, uz, daraja] */
const EN_WORDS = [
  ['apple', 'olma', 'm'], ['bread', 'non', 'm'], ['water', 'suv', 'm'], ['house', 'uy', 'm'],
  ['cat', 'mushuk', 'm'], ['dog', 'it', 'm'], ['sun', 'quyosh', 'm'], ['moon', 'oy', 'm'],
  ['book', 'kitob', 'm'], ['tree', 'daraxt', 'm'], ['car', 'mashina', 'm'], ['fish', 'baliq', 'm'],
  ['bird', 'qush', 'm'], ['door', 'eshik', 'm'], ['school', 'maktab', 'm'], ['teacher', "o'qituvchi", 'm'],
  ['friend', "do'st", 'm'], ['red', 'qizil', 'm'], ['blue', "ko'k", 'm'], ['big', 'katta', 'm'],
  ['small', 'kichik', 'm'], ['happy', 'xursand', 'm'], ['fast', 'tez', 'm'], ['cold', 'sovuq', 'm'],
  ['hot', 'issiq', 'm'], ['milk', 'sut', 'm'], ['egg', 'tuxum', 'm'], ['hand', "qo'l", 'm'],
  ['mother', 'ona', 'm'], ['father', 'ota', 'm'], ['sister', 'opa', 'm'], ['brother', 'aka', 'm'],
  ['table', 'stol', 'm'], ['window', 'deraza', 'm'], ['garden', "bog'", 'm'],
  ['journey', 'sayohat', 'h'], ['weather', 'ob-havo', 'h'], ['kitchen', 'oshxona', 'h'],
  ['village', 'qishloq', 'h'], ['science', 'fan', 'h'], ['question', 'savol', 'h'],
  ['because', 'chunki', 'h'], ['beautiful', 'chiroyli', 'h'], ['dangerous', 'xavfli', 'h'],
  ['important', 'muhim', 'h'], ['remember', 'eslab qolmoq', 'h'], ['between', 'orasida', 'h'],
  ['quiet', 'jim', 'h'], ['early', 'erta', 'h'], ['hospital', 'kasalxona', 'h'],
  ['library', 'kutubxona', 'h'], ['holiday', 'bayram', 'h'], ['animal', 'hayvon', 'h'],
  ['family', 'oila', 'h'], ['morning', 'ertalab', 'h'], ['evening', 'kechqurun', 'h'],
  ['answer', 'javob', 'h'], ['mountain', "tog'", 'h'], ['river', 'daryo', 'h'],
  ['island', 'orol', 'h'], ['forest', "o'rmon", 'h'], ['market', 'bozor', 'h'],
  ['yesterday', 'kecha', 'h'], ['tomorrow', 'ertaga', 'h'], ['always', 'doim', 'h'],
  ['together', 'birga', 'h'], ['different', 'boshqacha', 'h'], ['difficult', 'qiyin', 'h'],
  ['comfortable', 'qulay', 'h'], ['knowledge', 'bilim', 'h'], ['language', 'til', 'h']
];

/* Teskarisi topish uchun juftliklar */
const OPPOSITES = [
  ['big', 'small'], ['hot', 'cold'], ['fast', 'slow'], ['happy', 'sad'], ['day', 'night'],
  ['open', 'closed'], ['new', 'old'], ['long', 'short'], ['clean', 'dirty'], ['easy', 'hard'],
  ['young', 'old'], ['early', 'late'], ['rich', 'poor'], ['strong', 'weak'], ['light', 'dark']
];

/* Boshqa fanlar: o'rta (m) va qiyin (h) darajali vazifalar */
const BANK = {
  ona: [
    { q: "«Kitob» so'zi qaysi so'z turkumi?", a: 'ot', opts: ['ot', "fe'l", 'sifat', 'son'], d: 'm' },
    { q: '«Yugurdi» so\'zi qaysi so\'z turkumi?', a: "fe'l", opts: ['ot', "fe'l", 'sifat', 'ravish'], d: 'm' },
    { q: '«Chiroyli» so\'zi qaysi turkum?', a: 'sifat', opts: ['ot', 'son', 'sifat', "fe'l"], d: 'm' },
    { q: 'Gapning bosh bo\'laklari qaysilar?', a: 'ega va kesim', opts: ['ega va kesim', 'aniqlovchi', "to'ldiruvchi", 'hol'], d: 'm' },
    { q: '«Men maktabga bordim» gapida ega qaysi so\'z?', a: 'men', opts: ['men', 'maktabga', 'bordim', 'gapda yo\'q'], d: 'h' },
    { q: 'Ko\'plik qo\'shimchasi qaysi?', a: '-lar', opts: ['-lar', '-ning', '-ga', '-da'], d: 'm' },
    { q: '«Tez» so\'zining antonimi (zidi)?', a: 'sekin', opts: ['sekin', 'tezroq', 'tezda', 'juda'], d: 'm' },
    { q: '«Katta» so\'zining antonimi?', a: 'kichik', opts: ['kichik', 'baland', 'keng', 'uzun'], d: 'm' },
    { q: '«Quyosh» so\'zida nechta bo\'g\'in bor?', a: '2', opts: ['1', '2', '3', '4'], d: 'h' },
    { q: '«Maktab» so\'zi nimani bildiradi?', a: "o'quv joyi", opts: ["o'quv joyi", 'oziq-ovqat', 'transport', 'kiyim'], d: 'm' },
    { q: '«Toshkentga» so\'zida qaysi qo\'shimcha bor?', a: '-ga', opts: ['-ga', '-da', '-dan', '-ning'], d: 'm' },
    { q: '«Tez yugurdi» birikmasida «tez» qanday bo\'lak?', a: 'hol', opts: ['hol', 'ega', 'kesim', 'aniqlovchi'], d: 'h' },
    { q: '«Kitobni o\'qidim» gapida to\'ldiruvchi qaysi so\'z?', a: 'kitobni', opts: ['kitobni', "o'qidim", 'men', "gapda yo'q"], d: 'm' },
    { q: 'Qaysi so\'zda 3 ta bo\'g\'in bor?', a: 'maktabda', opts: ['maktabda', 'uy', 'gul', 'suv'], d: 'h' },
    { q: '«Chiroyli» so\'ziga qarama-qarshi ma\'no?', a: 'xunuk', opts: ['xunuk', "go'zal", 'kelishgan', 'yorqin'], d: 'm' },
    { q: 'O\'tgan zamonni ko\'rsatuvchi qo\'shimcha qaysi?', a: '-di', opts: ['-di', '-lar', '-ning', '-ga'], d: 'h' },
    { q: '«Men va ukam» birikmasi gapda qanday bo\'lak?', a: 'ega', opts: ['ega', 'kesim', 'hol', 'aniqlovchi'], d: 'h' },
    { q: "«Bog'» so'zida nechta bo'g'in bor?", a: '1', opts: ['1', '2', '3', '4'], d: 'm' },
    { q: '«Yoz» faslining teskarisi qaysi?', a: 'qish', opts: ['qish', 'bahor', 'kuz', 'kun'], d: 'm' },
    { q: 'Qaysi gapda kesim bor?', a: "Men o'qidim.", opts: ["Men o'qidim.", 'Chiroyli gul.', 'Katta uy.', 'Tez yugurish.'], d: 'h' }
  ],
  fizika: [
    { q: 'Kuch birligi nima?', a: 'Nyuton', opts: ['Nyuton', 'Vatt', 'Joul', 'Paskal'], d: 'm' },
    { q: 'Tezlik qanday topiladi?', a: 'masofa / vaqt', opts: ['masofa / vaqt', 'vaqt / masofa', 'kuch / massa', 'massa x tezlik'], d: 'm' },
    { q: "Yorug'lik tezligi taxminan qancha?", a: '300 000 km/s', opts: ['300 000 km/s', '3 000 km/s', '30 km/s', '300 km/s'], d: 'h' },
    { q: 'Suv 100°C da nima bo\'ladi?', a: 'qaynaydi', opts: ['qaynaydi', 'muzlaydi', 'qotadi', "bug'lanmaydi"], d: 'm' },
    { q: 'Elektr tokining birligi nima?', a: 'Amper', opts: ['Amper', 'Volt', 'Om', 'Vatt'], d: 'm' },
    { q: 'Massa birligi nima?', a: 'kilogramm', opts: ['kilogramm', 'metr', 'sekund', 'nyuton'], d: 'm' },
    { q: 'Quvvat birligi nima?', a: 'Vatt', opts: ['Vatt', 'Joul', 'Nyuton', 'Amper'], d: 'm' },
    { q: 'Haroratni nima bilan o\'lchaymiz?', a: 'termometr', opts: ['termometr', 'barometr', 'dinamometr', 'lineyka'], d: 'm' },
    { q: 'Og\'irlik kuchi qayerga qaratilgan?', a: 'pastga', opts: ['pastga', 'yuqoriga', "o'ngga", 'chapga'], d: 'm' },
    { q: 'Jismni Yer markaziga tortadigan kuch?', a: "og'irlik kuchi", opts: ["og'irlik kuchi", 'ishqalanish', 'elastiklik', 'magnit kuchi'], d: 'm' },
    { q: 'Bosim birligi qaysi?', a: 'Paskal', opts: ['Paskal', 'Nyuton', 'Joul', 'Vatt'], d: 'm' },
    { q: '1 kilometr necha metr?', a: '1000', opts: ['1000', '100', '10', '10 000'], d: 'm' },
    { q: 'Zichlik qaysi formula bilan topiladi?', a: 'm / V', opts: ['m / V', 'm · V', 'V / m', 'F / S'], d: 'h' },
    { q: 'Kuchni qanday asbob bilan o\'lchaymiz?', a: 'dinamometr', opts: ['dinamometr', 'termometr', 'ampermetr', 'lineyka'], d: 'm' },
    { q: 'Mexanik ish birligi qaysi?', a: 'Joul', opts: ['Joul', 'Vatt', 'Nyuton', 'Paskal'], d: 'm' },
    { q: 'Tezlik 60 km/soat, 2 soatda qancha masofa bosiladi?', a: '120 km', opts: ['120 km', '30 km', '62 km', '90 km'], d: 'h' },
    { q: 'Suv normal sharoitda necha gradusda qaynaydi?', a: '100°C', opts: ['100°C', '90°C', '110°C', '80°C'], d: 'm' },
    { q: 'Nyutonning uchinchi qonuni qanday?', a: 'ta\'sir va aks ta\'sir teng', opts: ['ta\'sir va aks ta\'sir teng', 'kuch massaga bog\'liq', 'energiya saqlanadi', 'tezlik o\'zgarmaydi'], d: 'h' },
    { q: "Yorug'lik qaysi muhitda eng tez tarqaladi?", a: 'vakuum', opts: ['vakuum', 'suv', 'shisha', 'havo'], d: 'h' },
    { q: 'Quvvat qanday formula bilan topiladi?', a: 'A / t', opts: ['A / t', 'A · t', 'F · s', 'm · g'], d: 'h' }
  ],
  kimyo: [
    { q: 'Suvning kimyoviy formulasi?', a: 'H2O', opts: ['H2O', 'CO2', 'O2', 'NaCl'], d: 'm' },
    { q: 'Kislorodning belgisi?', a: 'O', opts: ['O', 'H', 'C', 'N'], d: 'm' },
    { q: 'Vodorodning belgisi?', a: 'H', opts: ['H', 'O', 'He', 'Na'], d: 'm' },
    { q: 'Osh tuzining formulasi?', a: 'NaCl', opts: ['NaCl', 'KCl', 'CaO', 'HCl'], d: 'm' },
    { q: 'Karbonat angidrid formulasi?', a: 'CO2', opts: ['CO2', 'CO', 'O2', 'C2'], d: 'm' },
    { q: 'Davriy jadvalni kim yaratgan?', a: 'Mendeleyev', opts: ['Mendeleyev', 'Nyuton', 'Eynshteyn', 'Lavuazye'], d: 'm' },
    { q: 'Eng yengil gaz qaysi?', a: 'vodorod', opts: ['vodorod', 'kislorod', 'azot', 'geliy'], d: 'h' },
    { q: 'Temirning belgisi?', a: 'Fe', opts: ['Fe', 'Au', 'Ag', 'Cu'], d: 'm' },
    { q: 'Oltinning belgisi?', a: 'Au', opts: ['Au', 'Ag', 'Fe', 'Al'], d: 'm' },
    { q: 'Suv nechta elementdan iborat?', a: '2', opts: ['1', '2', '3', '4'], d: 'm' },
    { q: 'Nafas olish uchun qaysi gaz zarur?', a: 'kislorod', opts: ['kislorod', 'azot', 'karbonat angidrid', 'vodorod'], d: 'm' },
    { q: 'H2O ning molyar massasi necha g/mol?', a: '18', opts: ['18', '16', '20', '22'], d: 'h' },
    { q: 'NaCl qanday modda?', a: 'osh tuzi', opts: ['osh tuzi', 'shakar', 'soda', 'ohak'], d: 'm' },
    { q: 'Kislota muhitini qanday aniqlaymiz?', a: 'lakmus qizil bo\'ladi', opts: ['lakmus qizil bo\'ladi', 'lakmus ko\'k bo\'ladi', 'lakmus oq bo\'ladi', 'hech narsa o\'zgarmaydi'], d: 'm' },
    { q: 'CO2 ni qanday aniqlash mumkin?', a: 'ohak suvini loyqalaydi', opts: ['ohak suvini loyqalaydi', 'lakmusni ko\'k qiladi', 'yonadi', 'hidi keladi'], d: 'h' },
    { q: 'CH4 formulali modda qaysi?', a: 'metan', opts: ['metan', 'etan', 'propan', 'butan'], d: 'h' },
    { q: 'Vodorodning atom raqami nechchi?', a: '1', opts: ['1', '2', '3', '8'], d: 'm' },
    { q: 'Oksidlanish deb nimaga aytiladi?', a: 'kislorod bilan birikish', opts: ['kislorod bilan birikish', 'vodorod bilan birikish', 'erish', 'qaynash'], d: 'm' },
    { q: 'Fe2O3 da temirning valentligi nechchi?', a: '3', opts: ['3', '2', '1', '4'], d: 'h' },
    { q: 'Havo tarkibida eng ko\'p gaz qaysi?', a: 'azot', opts: ['azot', 'kislorod', 'karbonat angidrid', 'argon'], d: 'h' }
  ],
  jismoniy: [
    { q: 'Futbolda maydonda nechta o\'yinchi bo\'ladi (bir jamoada)?', a: '11', opts: ['9', '10', '11', '12'], d: 'm' },
    { q: 'Basketbol jamoasida nechta o\'yinchi bo\'ladi?', a: '5', opts: ['4', '5', '6', '7'], d: 'm' },
    { q: 'Voleybolda maydonda nechta o\'yinchi bo\'ladi?', a: '6', opts: ['5', '6', '7', '8'], d: 'm' },
    { q: 'Ertalabki mashqlar nima deyiladi?', a: 'zaryadka', opts: ['zaryadka', 'musobaqa', 'estafeta', 'sprint'], d: 'm' },
    { q: 'Mashqdan oldin nima qilish kerak?', a: 'qizdirish', opts: ['qizdirish', 'uxlash', 'ovqatlanish', 'suv ichmaslik'], d: 'm' },
    { q: 'Yugurish qaysi a\'zoga foydali?', a: 'yurak', opts: ['yurak', 'tish', "ko'z", 'soch'], d: 'm' },
    { q: 'Kuniga necha marta tish yuvish tavsiya etiladi?', a: '2', opts: ['1', '2', '5', '10'], d: 'm' },
    { q: 'Sog\'lom ovqat qaysi?', a: 'sabzavot va meva', opts: ['sabzavot va meva', 'gazli ichimlik', 'shirinlik', 'chips'], d: 'm' },
    { q: 'Yugurishdan keyin nima qilish kerak?', a: 'dam olish', opts: ['dam olish', 'yana 1 soat yugurish', 'suv ichmaslik', 'uxlash'], d: 'm' },
    { q: 'Jismoniy tarbiya darsi nimaga yordam beradi?', a: "sog'lom bo'lishga", opts: ["sog'lom bo'lishga", "kasal bo'lishga", 'uxlashga', 'ovqatlanishga'], d: 'm' },
    { q: 'Marafon masofasi taxminan qancha?', a: '42 km', opts: ['42 km', '10 km', '21 km', '100 km'], d: 'h' },
    { q: 'Olimpiya o\'yinlari necha yilda bir o\'tkaziladi?', a: '4', opts: ['2', '3', '4', '5'], d: 'm' },
    { q: 'Basketbol koptog\'i klassik holda qaysi rangda?', a: "to'q sariq", opts: ["to'q sariq", 'qora', 'yashil', 'ko\'k'], d: 'm' },
    { q: 'Suzishda eng tez uslub qaysi?', a: 'erkin usul', opts: ['erkin usul', 'brass', 'krol orqada', 'kapalak'], d: 'h' },
    { q: 'Futbol o\'yinining asosiy vaqti necha daqiqa?', a: '90', opts: ['60', '80', '90', '100'], d: 'm' },
    { q: 'Yurak uchun eng foydali mashq turi?', a: 'kardio', opts: ['kardio', 'faqat shtanga', 'faqat cho\'zilish', 'hech qanday'], d: 'h' },
    { q: 'Tennisda 40:40 hisob qanday ataladi?', a: 'deyus', opts: ['deyus', 'set', 'tay-brek', 'match'], d: 'h' },
    { q: 'Sog\'lom kattada yurak 1 daqiqada necha marta uradi?', a: '60-80', opts: ['60-80', '20-30', '120-140', '150-180'], d: 'm' },
    { q: 'Voleybol to\'ri balandligi erkaklar uchun taxminan?', a: '2,43 m', opts: ['2,43 m', '1,5 m', '3,5 m', '2 m'], d: 'h' },
    { q: "O'smir uchun sog'lom uyqu davomiyligi qancha?", a: '8-10 soat', opts: ['8-10 soat', '4-5 soat', '6-7 soat', '12-14 soat'], d: 'm' }
  ],
  adabiyot: [
    { q: 'Alisher Navoiy qaysi asrda yashagan?', a: '15-asr', opts: ['13-asr', '14-asr', '15-asr', '17-asr'], d: 'h' },
    { q: '«Xamsa» asari kimniki?', a: 'Alisher Navoiy', opts: ['Alisher Navoiy', 'Bobur', 'Zulfiya', 'Abdulla Qodiriy'], d: 'm' },
    { q: '«Xamsa» nechta dostondan iborat?', a: '5', opts: ['3', '4', '5', '7'], d: 'm' },
    { q: 'Doston nima?', a: "katta she'riy asar", opts: ["katta she'riy asar", 'qisqa hikoya', 'maqol', 'topishmoq'], d: 'm' },
    { q: 'Muallif kim?', a: 'asarni yozgan kishi', opts: ['asarni yozgan kishi', 'kitobni bosgan', "kitobni o'qigan", 'kitob sotuvchisi'], d: 'm' },
    { q: "She'riy asarda har bir qator nima deyiladi?", a: 'misra', opts: ['misra', 'band', 'sahifa', 'paragraf'], d: 'm' },
    { q: 'Maqol nima?', a: "xalq hikmatli so'zi", opts: ["xalq hikmatli so'zi", 'uzun roman', "she'r", 'ertak'], d: 'm' },
    { q: "Ertak qaysi janrga kiradi?", a: "xalq og'zaki ijodi", opts: ["xalq og'zaki ijodi", 'ilmiy maqola', 'darslik', 'gazeta'], d: 'm' },
    { q: 'Alisher Navoiy qayerda tug\'ilgan?', a: 'Hirot', opts: ['Hirot', 'Buxoro', 'Toshkent', 'Samarqand'], d: 'h' },
    { q: 'Roman nima?', a: 'katta hajmdagi asar', opts: ['katta hajmdagi asar', "qisqa she'r", 'maqol', 'topishmoq'], d: 'm' },
    { q: '«Boburnoma» asari muallifi kim?', a: 'Bobur', opts: ['Bobur', 'Navoiy', 'Qodiriy', 'G\'afur G\'ulom'], d: 'm' },
    { q: '«O\'tkan kunlar» romani muallifi kim?', a: 'Abdulla Qodiriy', opts: ['Abdulla Qodiriy', 'Abdulla Qahhor', 'Oybek', 'Cho\'lpon'], d: 'm' },
    { q: '«Shum bola» qissasi muallifi kim?', a: "G'afur G'ulom", opts: ["G'afur G'ulom", 'Oybek', 'Zulfiya', 'Erkin Vohidov'], d: 'h' },
    { q: '«Xamsa»ning birinchi dostoni qaysi?', a: 'Hayrat ul-abror', opts: ['Hayrat ul-abror', 'Farhod va Shirin', 'Layli va Majnun', 'Sab\'ai sayyor'], d: 'h' },
    { q: 'Qofiya nima?', a: 'misra oxiridagi ohangdosh so\'zlar', opts: ['misra oxiridagi ohangdosh so\'zlar', 'she\'r nomi', 'asar bobi', 'muallif taxallusi'], d: 'h' },
    { q: 'Afsona nima?', a: 'qadimgi voqea haqidagi hikoya', opts: ['qadimgi voqea haqidagi hikoya', 'hajviy she\'r', 'ilmiy maqola', 'darslik'], d: 'h' },
    { q: 'Tuyuq qanday she\'r turi?', a: '4 misrali', opts: ['4 misrali', '2 misrali', '8 misrali', '16 misrali'], d: 'h' },
    { q: 'Alisher Navoiy davlatda qanday lavozimda bo\'lgan?', a: 'vazir', opts: ['vazir', 'sarkarda', 'savdogar', 'dehqon'], d: 'h' },
    { q: '«O\'tkan kunlar» qaysi janrda yozilgan?', a: 'roman', opts: ['roman', 'doston', 'qissa', 'hikoya'], d: 'm' },
    { q: 'Hajviya qanday asar?', a: 'kulgi orqali tanqid qiluvchi', opts: ['kulgi orqali tanqid qiluvchi', 'qayg\'uli she\'r', 'tarixiy roman', 'ertak'], d: 'h' }
  ],
  bio: [
    { q: "Tirik organizmning eng kichik qurilish birligi nima?", a: 'hujayra', opts: ['hujayra', 'to\'qima', 'organ', 'skelet'], d: 'm' },
    { q: "Fotosintez asosan qayerda bo'ladi?", a: 'bargda', opts: ['bargda', 'ildizda', 'gulda', 'poyada'], d: 'm' },
    { q: 'Yurak qaysi tizimga kiradi?', a: 'qon aylanish', opts: ['qon aylanish', 'nafas olish', 'hazm qilish', 'asab'], d: 'm' },
    { q: 'Qonni butun tanaga qaysi organ haydaydi?', a: 'yurak', opts: ['yurak', "o'pka", 'jigar', 'buyrak'], d: 'm' },
    { q: 'Kattalarda nechta tish boladi?', a: '32', opts: ['28', '30', '32', '36'], d: 'm' },
    { q: "O'simlik fotosintezda qaysi gazni yutadi?", a: 'karbonat angidrid', opts: ['karbonat angidrid', 'kislorod', 'azot', 'vodorod'], d: 'm' },
    { q: "Kattalar skeletida nechta suyak bor?", a: '206', opts: ['106', '156', '206', '306'], d: 'h' },
    { q: "Odamning eng katta organi qaysi?", a: 'teri', opts: ['teri', 'jigar', 'miya', "o'pka"], d: 'h' },
    { q: 'DNK nima vazifani bajaradi?', a: 'irsiyatni saqlaydi', opts: ['irsiyatni saqlaydi', 'qonni tozalaydi', 'ovqat hazm qiladi', 'nafas oldiradi'], d: 'h' },
    { q: "Fotosintez natijasida qaysi gaz ajraladi?", a: 'kislorod', opts: ['kislorod', 'azot', 'metan', 'geliy'], d: 'h' },
    { q: 'Odamda nechta qon guruhi bor?', a: '4', opts: ['2', '3', '4', '6'], d: 'm' },
    { q: "Hujayraning energiya markazi nima deyiladi?", a: 'mitoxondriya', opts: ['mitoxondriya', 'yadro', 'ribosoma', 'vakuola'], d: 'h' },
    { q: 'Odam hujayrasida nechta xromosoma bor?', a: '46', opts: ['23', '32', '46', '64'], d: 'h' },
    { q: 'Odam yuragi nechta kamerali?', a: '4', opts: ['2', '3', '4', '5'], d: 'm' },
    { q: "Quyosh nurida qaysi vitamin hosil bo'ladi?", a: 'D', opts: ['A', 'B', 'C', 'D'], d: 'm' },
    { q: 'Nafas olishning asosiy organi qaysi?', a: "o'pka", opts: ["o'pka", 'yurak', 'jigar', 'buyrak'], d: 'm' },
    { q: "Qonning suyuq qismi nima deyiladi?", a: 'plazma', opts: ['plazma', 'eritrotsit', 'leykotsit', 'trombotsit'], d: 'h' },
    { q: 'Kislorodni tashuvchi qon hujayrasi qaysi?', a: 'eritrotsit', opts: ['eritrotsit', 'leykotsit', 'trombotsit', 'plazma'], d: 'm' },
    { q: "O'simlik ildizi nima uchun xizmat qiladi?", a: 'suv va mineral oladi', opts: ['suv va mineral oladi', 'gul ochadi', 'urug\' beradi', 'havoni tozalaydi'], d: 'm' },
    { q: 'Eng kichik qon tomiri qanday ataladi?', a: 'kapillyar', opts: ['kapillyar', 'arteriya', 'vena', 'aorta'], d: 'h' }
  ],
  geo: [
    { q: "O'zbekistonning poytaxti qaysi shahar?", a: 'Toshkent', opts: ['Toshkent', 'Samarqand', 'Buxoro', 'Namangan'], d: 'm' },
    { q: 'Eng katta okean qaysi?', a: 'Tinch okean', opts: ['Tinch okean', 'Atlantika okeani', 'Hind okeani', 'Shimoliy Muz okeani'], d: 'm' },
    { q: 'Dunyodagi eng uzun daryo qaysi?', a: 'Nil', opts: ['Nil', 'Amazonka', 'Yangtze', 'Volga'], d: 'm' },
    { q: "O'zbekistonda nechta viloyat bor?", a: '12', opts: ['10', '11', '12', '14'], d: 'm' },
    { q: 'Dunyodagi eng baland cho\'qqi qaysi?', a: 'Everest', opts: ['Everest', 'Elbrus', 'Kilimanjaro', 'Montblan'], d: 'm' },
    { q: 'Yer yuzasining necha foizi suv bilan qoplangan?', a: '71%', opts: ['51%', '61%', '71%', '81%'], d: 'm' },
    { q: "O'zbekistonning eng katta daryosi qaysi?", a: 'Amudaryo', opts: ['Amudaryo', 'Sirdaryo', 'Zarafshon', 'Chirchiq'], d: 'm' },
    { q: 'Afrikadagi eng katta cho\'l qaysi?', a: 'Sahroi Kabir', opts: ['Sahroi Kabir', 'Gobi', 'Karakum', 'Kalahari'], d: 'm' },
    { q: "Yer Quyosh atrofida necha kunda aylanadi?", a: '365', opts: ['30', '100', '365', '500'], d: 'm' },
    { q: 'Eng katta qit\'a qaysi?', a: 'Osiyo', opts: ['Osiyo', 'Afrika', 'Amerika', 'Yevropa'], d: 'm' },
    { q: "Yerning tabiiy yo'ldoshi nima?", a: 'Oy', opts: ['Oy', 'Quyosh', 'Mars', 'Venera'], d: 'm' },
    { q: 'Toshkent qaysi daryo bo\'yida joylashgan?', a: 'Chirchiq', opts: ['Chirchiq', 'Amudaryo', 'Sirdaryo', 'Zarafshon'], d: 'm' },
    { q: "O'zbekiston nechta davlat bilan chegaradosh?", a: '5', opts: ['3', '4', '5', '6'], d: 'h' },
    { q: 'Kaspiy dengizi aslida nima?', a: "ko'l", opts: ["ko'l", 'okean', 'daryo', 'botqoqlik'], d: 'h' },
    { q: 'Dunyodagi eng chuqur ko\'l qaysi?', a: 'Baykal', opts: ['Baykal', 'Kaspiy', 'Viktoriya', 'Aral'], d: 'h' },
    { q: 'Dunyodagi eng katta orol qaysi?', a: 'Grenlandiya', opts: ['Grenlandiya', 'Madagaskar', 'Borneo', 'Yangi Gvineya'], d: 'h' },
    { q: 'Janubiy qutb qaysi materikda?', a: 'Antarktida', opts: ['Antarktida', 'Avstraliya', 'Afrika', 'Osiyo'], d: 'h' },
    { q: "O'zbekistonning eng baland nuqtasi qaysi?", a: 'Hazrat Sulton', opts: ['Hazrat Sulton', 'Beshtor', 'Chimyon', 'Bobotog\''], d: 'h' },
    { q: 'Yer yuzida nechta materik bor?', a: '6', opts: ['4', '5', '6', '7'], d: 'm' },
    { q: "O'zbekistonning maydoni taxminan qancha?", a: '448 900 km²', opts: ['148 900 km²', '248 900 km²', '448 900 km²', '648 900 km²'], d: 'h' }
  ],
  tarix: [
    { q: "O'zbekiston qachon mustaqil bo'ldi?", a: '1991-yil 1-sentabr', opts: ['1991-yil 1-sentabr', '1992-yil 8-dekabr', '1989-yil 1-iyun', '1990-yil 20-iyun'], d: 'm' },
    { q: 'Amir Temur qaysi asrda yashagan?', a: '14-asr', opts: ['12-asr', '13-asr', '14-asr', '16-asr'], d: 'm' },
    { q: "O'zbekistonning birinchi prezidenti kim?", a: 'Islom Karimov', opts: ['Islom Karimov', 'Shavkat Mirziyoyev', 'Narzullo Oblomurodov', 'Alisher Usmonov'], d: 'm' },
    { q: 'Buyuk ipak yo\'li nimani bog\'lagan?', a: "Sharq va G'arbni", opts: ["Sharq va G'arbni", 'Shimol va Janubni', 'Faqat shaharlarni', "Ikki daryoni"], d: 'm' },
    { q: 'Registon maydoni qaysi shaharda?', a: 'Samarqand', opts: ['Samarqand', 'Buxoro', 'Xiva', 'Toshkent'], d: 'm' },
    { q: "Buxorodagi qadimiy qal'a qanday ataladi?", a: 'Ark', opts: ['Ark', 'Registon', 'Ichan-qal\'a', 'Qo\'qon saroyi'], d: 'm' },
    { q: 'Xiva shahri qaysi viloyatda?', a: 'Xorazm', opts: ['Xorazm', 'Buxoro', 'Navoiy', 'Qashqadaryo'], d: 'm' },
    { q: 'Somoniylar davlatining markazi qaysi shahar edi?', a: 'Buxoro', opts: ['Buxoro', 'Samarqand', 'Toshkent', 'Xiva'], d: 'm' },
    { q: "O'zbekiston Konstitutsiyasi qaysi yilda qabul qilindi?", a: '1992', opts: ['1990', '1991', '1992', '1993'], d: 'm' },
    { q: "O'zbekistonning ikkinchi prezidenti kim?", a: 'Shavkat Mirziyoyev', opts: ['Shavkat Mirziyoyev', 'Islom Karimov', 'Narzullo Oblomurodov', 'Alisher Usmonov'], d: 'm' },
    { q: '«Temur tuzuklari» asari kim nomi bilan bog\'liq?', a: 'Amir Temur', opts: ['Amir Temur', 'Bobur', 'Navoiy', 'Shayboniyxon'], d: 'm' },
    { q: "O'zbekiston mustaqilligi e'lon qilingan shahar qaysi?", a: 'Toshkent', opts: ['Toshkent', 'Samarqand', 'Buxoro', 'Andijon'], d: 'm' },
    { q: 'Amir Temur saltanati poytaxti qaysi shahar edi?', a: 'Samarqand', opts: ['Samarqand', 'Buxoro', 'Toshkent', 'Termiz'], d: 'h' },
    { q: 'Shayboniyxon qaysi sulolaga mansub?', a: 'Shayboniylar', opts: ['Shayboniylar', 'Somoniylar', 'Boburiylar', 'Timuriylar'], d: 'h' },
    { q: "O'zbekiston BMTga qaysi yilda a'zo bo'ldi?", a: '1992', opts: ['1990', '1991', '1992', '1995'], d: 'h' },
    { q: 'Qaysi uchta xonlik O\'zbekiston hududida bo\'lgan?', a: "Buxoro, Xiva, Qo'qon", opts: ["Buxoro, Xiva, Qo'qon", 'Buxoro, Toshkent, Andijon', "Xiva, Nukus, Termiz", "Samarqand, Buxoro, Toshkent"], d: 'h' },
    { q: "Afrosiyob nima?", a: 'qadimiy Samarqand harobasi', opts: ['qadimiy Samarqand harobasi', 'Toshkent qal\'asi', 'Buxoro minorasi', 'Xiva darvozasi'], d: 'h' },
    { q: 'Zardushtiylikning muqaddas kitobi qanday ataladi?', a: 'Avesto', opts: ['Avesto', 'Quron', 'Injil', 'Tavrot'], d: 'h' },
    { q: 'Boburiylar davlati asoschisi kim?', a: 'Bobur', opts: ['Bobur', 'Amir Temur', 'Navoiy', 'Ulug\'bek'], d: 'h' },
    { q: 'Buyuk ipak yo\'li qaysi ikki shahardan o\'tgan?', a: 'Samarqand va Buxoro', opts: ['Samarqand va Buxoro', 'Toshkent va Nukus', 'Andijon va Farg\'ona', 'Termiz va Denov'], d: 'h' }
  ],
  info: [
    { q: "Kompyuterning «miyasi» qaysi qurilma?", a: 'protsessor', opts: ['protsessor', 'monitor', 'klaviatura', 'sichqoncha'], d: 'm' },
    { q: "Ma'lumotlarni doimiy saqlaydigan qurilma qaysi?", a: 'qattiq disk', opts: ['qattiq disk', 'monitor', 'printer', 'dinamik'], d: 'm' },
    { q: '1 bayt nechta bitga teng?', a: '8', opts: ['4', '8', '16', '32'], d: 'm' },
    { q: 'Internetdagi sayt manzili qanday ataladi?', a: 'URL', opts: ['URL', 'USB', 'CPU', 'RAM'], d: 'm' },
    { q: 'Klaviaturadagi Enter tugmasi nima qiladi?', a: 'yangi qatorga o\'tadi', opts: ['yangi qatorga o\'tadi', 'o\'chiradi', 'nusxa oladi', 'saqlaydi'], d: 'm' },
    { q: 'Monitor nima uchun kerak?', a: 'tasvirni ko\'rsatish', opts: ['tasvirni ko\'rsatish', 'ovoz chiqarish', 'yozib olish', 'chop etish'], d: 'm' },
    { q: '.txt kengaytmasi qanday fayl?', a: 'matn', opts: ['matn', 'rasm', 'video', 'musiqa'], d: 'm' },
    { q: 'Wi-Fi nima?', a: 'simsiz internet', opts: ['simsiz internet', 'printer', 'kamera', 'protsessor'], d: 'm' },
    { q: 'Kompyuterni o\'chirish uchun qaysi tugma ishlatiladi?', a: 'Power', opts: ['Power', 'Enter', 'Shift', 'Tab'], d: 'm' },
    { q: 'Elektron pochtada qaysi belgi ishlatiladi?', a: '@', opts: ['@', '#', '&', '%'], d: 'm' },
    { q: 'Brauzer nima?', a: 'internet sahifalarini ochadigan dastur', opts: ['internet sahifalarini ochadigan dastur', 'matn muharriri', 'o\'yin', 'antivirus'], d: 'm' },
    { q: 'Windows nima?', a: 'operatsion tizim', opts: ['operatsion tizim', 'brauzer', 'o\'yin', 'kalkulyator'], d: 'm' },
    { q: 'HTML nima?', a: 'veb-sahifa tili', opts: ['veb-sahifa tili', 'dasturlash tili', 'operatsion tizim', 'ma\'lumotlar bazasi'], d: 'h' },
    { q: 'Algoritm nima?', a: 'qadamlar ketma-ketligi', opts: ['qadamlar ketma-ketligi', 'kompyuter qismi', 'fayl turi', 'tarmoq'], d: 'h' },
    { q: '1 kilobayt nechta baytga teng?', a: '1024', opts: ['100', '512', '1000', '1024'], d: 'h' },
    { q: 'Ikkilik sanoq tizimida 5 soni qanday yoziladi?', a: '101', opts: ['101', '110', '111', '100'], d: 'h' },
    { q: 'Protsessor tezligi qaysi birlikda o\'lchanadi?', a: 'gigagers', opts: ['gigagers', 'kilobayt', 'piksel', 'vatt'], d: 'h' },
    { q: "Ma'lumotlar bazasi nima?", a: 'tartiblangan ma\'lumotlar to\'plami', opts: ['tartiblangan ma\'lumotlar to\'plami', 'rasm fayli', 'dastur oynasi', 'klaviatura'], d: 'h' },
    { q: 'IP-manzil nima?', a: 'qurilmaning tarmoqdagi manzili', opts: ['qurilmaning tarmoqdagi manzili', 'fayl nomi', 'parol', 'sayt nomi'], d: 'h' },
    { q: 'Tsikl nima?', a: 'amalni takrorlash', opts: ['amalni takrorlash', 'ma\'lumotni o\'chirish', 'faylni saqlash', 'internetga ulanish'], d: 'h' }
  ],
  rus: [
    { q: '«Kitob» ruschada qanday?', a: 'книга', opts: ['книга', 'ручка', 'стол', 'школа'], d: 'm' },
    { q: '«Salom» ruschada qanday?', a: 'Привет', opts: ['Привет', 'Пока', 'Спасибо', 'Извините'], d: 'm' },
    { q: 'Rus alifbosida nechta harf bor?', a: '33', opts: ['26', '30', '33', '36'], d: 'm' },
    { q: '«Rahmat» ruschada qanday?', a: 'Спасибо', opts: ['Спасибо', 'Пожалуйста', 'Здравствуйте', 'До свидания'], d: 'm' },
    { q: '«Suv» ruschada qanday?', a: 'вода', opts: ['вода', 'молоко', 'чай', 'сок'], d: 'm' },
    { q: '«Maktab» ruschada qanday?', a: 'школа', opts: ['школа', 'дом', 'книга', 'улица'], d: 'm' },
    { q: '«Do\'st» ruschada qanday?', a: 'друг', opts: ['друг', 'брат', 'отец', 'учитель'], d: 'm' },
    { q: '«Ona» ruschada qanday?', a: 'мама', opts: ['мама', 'папа', 'сестра', 'бабушка'], d: 'm' },
    { q: '«Uy» ruschada qanday?', a: 'дом', opts: ['дом', 'школа', 'стол', 'окно'], d: 'm' },
    { q: '«Non» ruschada qanday?', a: 'хлеб', opts: ['хлеб', 'вода', 'молоко', 'мясо'], d: 'm' },
    { q: '«Qalam» ruschada qanday?', a: 'ручка', opts: ['ручка', 'книга', 'тетрадь', 'доска'], d: 'm' },
    { q: '«Bir» ruschada qanday?', a: 'один', opts: ['один', 'два', 'три', 'пять'], d: 'm' },
    { q: '«Yaxshi» ruschada qanday?', a: 'хорошо', opts: ['хорошо', 'плохо', 'быстро', 'тихо'], d: 'h' },
    { q: '«Bugun» ruschada qanday?', a: 'сегодня', opts: ['сегодня', 'вчера', 'завтра', 'сейчас'], d: 'h' },
    { q: '«Katta» ruschada qanday?', a: 'большой', opts: ['большой', 'маленький', 'длинный', 'новый'], d: 'h' },
    { q: '«Kichik» ruschada qanday?', a: 'маленький', opts: ['маленький', 'большой', 'старый', 'высокий'], d: 'h' },
    { q: '«Tez» ruschada qanday?', a: 'быстро', opts: ['быстро', 'медленно', 'тихо', 'громко'], d: 'h' },
    { q: '«Qish» ruschada qanday?', a: 'зима', opts: ['зима', 'лето', 'весна', 'осень'], d: 'h' },
    { q: '«Yoz» ruschada qanday?', a: 'лето', opts: ['лето', 'зима', 'осень', 'весна'], d: 'h' },
    { q: '«Men o\'qiyman» ruschada qanday?', a: 'я учусь', opts: ['я учусь', 'я сплю', 'я ем', 'я иду'], d: 'h' }
  ],
  astro: [
    { q: 'Quyoshga eng yaqin sayyora qaysi?', a: 'Merkuriy', opts: ['Merkuriy', 'Venera', 'Yer', 'Mars'], d: 'm' },
    { q: 'Quyosh tizimida nechta sayyora bor?', a: '8', opts: ['6', '7', '8', '9'], d: 'm' },
    { q: 'Yerning tabiiy yo\'ldoshi nima?', a: 'Oy', opts: ['Oy', 'Quyosh', 'Mars', 'Venera'], d: 'm' },
    { q: 'Quyosh aslida nima?', a: 'yulduz', opts: ['yulduz', 'sayyora', 'kometa', 'yo\'ldosh'], d: 'm' },
    { q: 'Quyosh tizimidagi eng katta sayyora?', a: 'Yupiter', opts: ['Yupiter', 'Saturn', 'Yer', 'Neptun'], d: 'm' },
    { q: 'Halqalari bilan mashhur sayyora qaysi?', a: 'Saturn', opts: ['Saturn', 'Mars', 'Venera', 'Merkuriy'], d: 'm' },
    { q: '«Qizil sayyora» deb qaysi sayyora ataladi?', a: 'Mars', opts: ['Mars', 'Venera', 'Yupiter', 'Merkuriy'], d: 'm' },
    { q: 'Quyosh tizimidagi eng issiq sayyora?', a: 'Venera', opts: ['Venera', 'Merkuriy', 'Mars', 'Yer'], d: 'm' },
    { q: 'Yer Quyosh atrofini qancha vaqtda aylanib chiqadi?', a: 'taxminan 365 kun', opts: ['taxminan 365 kun', '30 kun', '24 soat', '7 kun'], d: 'm' },
    { q: 'Bizning galaktikamiz qanday nomlanadi?', a: 'Somon yo\'li', opts: ['Somon yo\'li', 'Andromeda', 'Orion', 'Katta Ayiq'], d: 'm' },
    { q: 'Quyoshga eng yaqin yulduz (Quyoshdan keyin) qaysi?', a: 'Proksima Sentavr', opts: ['Proksima Sentavr', 'Sirius', 'Polyar yulduz', 'Vega'], d: 'h' },
    { q: 'Oy Yer atrofini qancha vaqtda aylanadi?', a: 'taxminan 27 kun', opts: ['taxminan 27 kun', '365 kun', '1 kun', '12 soat'], d: 'h' },
    { q: 'Kometa asosan nimadan iborat?', a: 'muz va changdan', opts: ['muz va changdan', 'temir va toshdan', 'suv va gazdan', 'olovdan'], d: 'h' },
    { q: 'Yer Quyosh atrofida aylanadi. Buni birinchi bo\'lib isbotlagan olim?', a: 'Nikolay Kopernik', opts: ['Nikolay Kopernik', 'Galileo Galiley', 'Isaak Nyuton', 'Arximed'], d: 'h' },
    { q: 'Osmon jismlarini o\'rganadigan asbob qanday nomlanadi?', a: 'teleskop', opts: ['teleskop', 'mikroskop', 'barometr', 'termometr'], d: 'h' },
    { q: 'Quyosh tizimining markazida nima joylashgan?', a: 'Quyosh', opts: ['Quyosh', 'Yer', 'Oy', 'Yupiter'], d: 'h' },
    { q: 'Kosmosga birinchi bo\'lib uchgan inson kim?', a: 'Yuriy Gagarin', opts: ['Yuriy Gagarin', 'Nil Armstrong', 'Valentina Tereshkova', 'Yuriy Gagarin emas'], d: 'h' },
    { q: 'Quyosh nurlarining Yerga yetib kelish vaqti qancha?', a: 'taxminan 8 daqiqa', opts: ['taxminan 8 daqiqa', '1 soniya', '1 soat', '1 kun'], d: 'h' },
    { q: 'Oy yuzasida qanday shakllar ko\'p?', a: 'kraterlar', opts: ['kraterlar', 'daryolar', 'o\'rmonlar', 'bulutlar'], d: 'h' },
    { q: 'Quyosh tizimida sayyoralardan tashqari yana nimalar bor?', a: 'asteroidlar va kometalar', opts: ['asteroidlar va kometalar', 'faqat yulduzlar', 'faqat Oy', 'hech narsa'], d: 'h' }
  ],
  iqtisod: [
    { q: 'Pulning asosiy vazifasi nima?', a: 'ayirboshlash vositasi', opts: ['ayirboshlash vositasi', 'o\'yinchoq', 'qurilish materiali', 'dori'], d: 'm' },
    { q: 'Byudjet nima?', a: 'daromad va xarajat rejasi', opts: ['daromad va xarajat rejasi', 'do\'kon nomi', 'bank kartasi', 'soliq turi'], d: 'm' },
    { q: 'Bank asosan nima qiladi?', a: 'pul saqlaydi va kredit beradi', opts: ['pul saqlaydi va kredit beradi', 'oziq-ovqat sotadi', 'uy quradi', 'dars beradi'], d: 'm' },
    { q: 'Narx pasaysa, xaridorlar talabi qanday o\'zgaradi?', a: 'ortadi', opts: ['ortadi', 'kamayadi', 'o\'zgarmaydi', 'yo\'qoladi'], d: 'm' },
    { q: 'Soliq nima?', a: 'davlatga to\'lanadigan majburiy to\'lov', opts: ['davlatga to\'lanadigan majburiy to\'lov', 'do\'kondagi chegirma', 'bank foizi', 'oylik maosh'], d: 'm' },
    { q: 'Chet davlat puli qanday ataladi?', a: 'valyuta', opts: ['valyuta', 'tanga', 'chek', 'kvitansiya'], d: 'm' },
    { q: 'Jamg\'arma nima?', a: 'kelajak uchun yig\'ilgan pul', opts: ['kelajak uchun yig\'ilgan pul', 'qarz', 'soliq', 'jarima'], d: 'm' },
    { q: 'Kredit nima?', a: 'qaytarish sharti bilan olingan pul', opts: ['qaytarish sharti bilan olingan pul', 'sovg\'a', 'oylik', 'chegirma'], d: 'm' },
    { q: 'Daromad xarajatdan ko\'p bo\'lsa nima hosil bo\'ladi?', a: 'foyda', opts: ['foyda', 'zarar', 'qarz', 'soliq'], d: 'm' },
    { q: '1 ta daftar 2 500 so\'m bo\'lsa, 2 tasi qancha?', a: '5 000 so\'m', opts: ['5 000 so\'m', '4 000 so\'m', '2 500 so\'m', '7 500 so\'m'], d: 'm' },
    { q: 'Inflyatsiya nima?', a: 'narxlarning umumiy o\'sishi', opts: ['narxlarning umumiy o\'sishi', 'narxlarning pasayishi', 'ish haqining o\'sishi', 'soliqning bekor qilinishi'], d: 'h' },
    { q: 'Taklif kamaysa, narx odatda qanday bo\'ladi?', a: 'oshadi', opts: ['oshadi', 'pasayadi', 'o\'zgarmaydi', 'nol bo\'ladi'], d: 'h' },
    { q: 'Aksiya nima?', a: 'kompaniyadagi ulush', opts: ['kompaniyadagi ulush', 'bank kartasi', 'davlat solig\'i', 'do\'kon cheki'], d: 'h' },
    { q: '100 000 so\'mning 10 foizi qancha?', a: '10 000 so\'m', opts: ['10 000 so\'m', '1 000 so\'m', '50 000 so\'m', '20 000 so\'m'], d: 'h' },
    { q: 'Bozor iqtisodiyotida narxni asosan kim belgilaydi?', a: 'talab va taklif', opts: ['talab va taklif', 'faqat hukumat', 'faqat sotuvchi', 'faqat xaridor'], d: 'h' },
    { q: 'Eksport nima?', a: 'mahsulotni chetga sotish', opts: ['mahsulotni chetga sotish', 'chetga sotib olish', 'soliq to\'lash', 'pul yig\'ish'], d: 'h' },
    { q: 'Import nima?', a: 'mahsulotni chetdan sotib olish', opts: ['mahsulotni chetdan sotib olish', 'mahsulotni chetga sotish', 'bank krediti', 'bozor narxi'], d: 'h' },
    { q: 'Byudjet taqchilligi nima?', a: 'xarajat daromaddan ko\'p bo\'lishi', opts: ['xarajat daromaddan ko\'p bo\'lishi', 'daromad xarajatdan ko\'p bo\'lishi', 'pul yo\'qligi', 'bank yopilishi'], d: 'h' },
    { q: 'Depozit nima?', a: 'bankka qo\'yilgan pul', opts: ['bankka qo\'yilgan pul', 'bankdan olingan qarz', 'soliq to\'lovi', 'do\'kon narxi'], d: 'h' },
    { q: 'Eng qadimgi ayirboshlash usuli nima edi?', a: 'tovar ayirboshlash', opts: ['tovar ayirboshlash', 'bank kartasi', 'onlayn to\'lov', 'chek'], d: 'h' }
  ],
  eko: [
    { q: 'Daraxtlar nima uchun kerak?', a: 'kislorod ishlab chiqaradi', opts: ['kislorod ishlab chiqaradi', 'suvni ko\'paytiradi', 'havoni ifloslantiradi', 'yomg\'irni to\'xtatadi'], d: 'm' },
    { q: 'Suvni tejash uchun nima qilish kerak?', a: 'jo\'mrakni bekityopish', opts: ['jo\'mrakni bekityopish', 'suvni to\'kish', 'suvni ko\'p ishlatish', 'quduq qazish'], d: 'm' },
    { q: 'Plastik qadoq tabiatda qancha vaqtda parchalanadi?', a: 'yuzlab yil', opts: ['yuzlab yil', 'bir kunda', 'bir haftada', 'bir oyda'], d: 'm' },
    { q: 'Chiqindini saralash nima uchun kerak?', a: 'qayta ishlash uchun', opts: ['qayta ishlash uchun', 'ko\'paytirish uchun', 'yoqish uchun', 'sotish uchun'], d: 'm' },
    { q: 'Eng toza energiya manbai qaysi?', a: 'quyosh energiyasi', opts: ['quyosh energiyasi', 'ko\'mir', 'neft', 'benzin'], d: 'm' },
    { q: '«Qizil kitob» nima?', a: 'yo\'qolib borayotgan turlar ro\'yxati', opts: ['yo\'qolib borayotgan turlar ro\'yxati', 'ertaklar kitobi', 'darslik', 'dasturxonga oid kitob'], d: 'm' },
    { q: 'Havoni asosan nima ifloslantiradi?', a: 'avtomobil gazi', opts: ['avtomobil gazi', 'daraxtlar', 'yomg\'ir', 'shamol'], d: 'm' },
    { q: 'Qaysi material qayta ishlanadi?', a: 'qog\'oz', opts: ['qog\'oz', 'ovqat qoldig\'i', 'tuproq', 'barg'], d: 'm' },
    { q: 'Daraxt ekish uchun eng yaxshi fasl?', a: 'bahor', opts: ['bahor', 'qish', 'kuz oxiri', 'yoz oxiri'], d: 'm' },
    { q: 'Qayta ishlashning xalqaro belgisi qanday?', a: '♻️', opts: ['♻️', '🚫', '✅', '⚠️'], d: 'm' },
    { q: '«Issiqxona effekti»ning asosiy sababi nima?', a: 'zararli gazlarning to\'planishi', opts: ['zararli gazlarning to\'planishi', 'quyoshning sovishi', 'yomg\'irning ko\'payishi', 'shamolning kuchayishi'], d: 'h' },
    { q: 'Ozon qatlami nimadan himoya qiladi?', a: 'ultrabinafsha nurlardan', opts: ['ultrabinafsha nurlardan', 'sovuqdan', 'shamoldan', 'yomg\'irdan'], d: 'h' },
    { q: 'Suv tabiatda qanday aylanadi?', a: 'bug\'lanish — bulut — yomg\'ir', opts: ['bug\'lanish — bulut — yomg\'ir', 'qor — muz — qor', 'shamol — to\'zon — qum', 'suv — bug\' — qum'], d: 'h' },
    { q: 'Chiqindini kamaytirishning eng yaxshi yo\'li?', a: 'kamroq ishlatish va qayta ishlash', opts: ['kamroq ishlatish va qayta ishlash', 'hammasini yoqish', 'suvga tashlash', 'ko\'mish'], d: 'h' },
    { q: 'Neft dengizga to\'kilsa nima bo\'ladi?', a: 'tabiatga katta zarar yetadi', opts: ['tabiatga katta zarar yetadi', 'suv tozalanadi', 'baliqlar ko\'payadi', 'hech narsa bo\'lmaydi'], d: 'h' },
    { q: '«Ekologiya» so\'zi nimani o\'rganadi?', a: 'atrof-muhit va tirik organizmlar munosabatini', opts: ['atrof-muhit va tirik organizmlar munosabatini', 'faqat pulni', 'faqat tarixni', 'faqat tillarni'], d: 'h' },
    { q: 'Quyosh panellari nima ishlab chiqaradi?', a: 'elektr energiyasi', opts: ['elektr energiyasi', 'benzin', 'ko\'mir', 'suv'], d: 'h' },
    { q: 'Toza suv manbalari qaysilar?', a: 'daryo, ko\'l va yer osti suvlari', opts: ['daryo, ko\'l va yer osti suvlari', 'benzin va neft', 'tutun va gaz', 'qum va tosh'], d: 'h' },
    { q: 'O\'rmon yong\'inini oldini olish uchun nima qilish kerak?', a: 'olovni ehtiyotkorlik bilan ishlatish', opts: ['olovni ehtiyotkorlik bilan ishlatish', 'shamolni to\'xtatish', 'daraxtlarni kesish', 'suvni to\'kish'], d: 'h' },
    { q: 'Shahar ekologiyasini yaxshilashga nima yordam beradi?', a: 'yashil maydonlar va jamoat transporti', opts: ['yashil maydonlar va jamoat transporti', 'ko\'proq mashina', 'ko\'proq zavod', 'chiqindini ko\'chaga tashlash'], d: 'h' }
  ],
  geom: [
    { q: "To'g'ri to'rtburchakning yuzi qanday topiladi?", a: 'uzunlik × eni', opts: ['uzunlik × eni', 'uzunlik + eni', '2 × (uzunlik + eni)', 'uzunlik − eni'], d: 'm' },
    { q: 'Kvadratning yuzi qanday topiladi?', a: 'tomon × tomon', opts: ['tomon × tomon', 'tomon + tomon', '4 × tomon', 'tomon / 2'], d: 'm' },
    { q: 'Uchburchakning yuzi qanday topiladi?', a: '(asos × balandlik) / 2', opts: ['(asos × balandlik) / 2', 'asos × balandlik', 'asos + balandlik', '(asos + balandlik) / 2'], d: 'm' },
    { q: 'Aylana uzunligi qaysi formula bilan topiladi?', a: '2πr', opts: ['2πr', 'πr²', 'r²', '2r'], d: 'm' },
    { q: "To'g'ri to'rtburchakning perimetri qanday topiladi?", a: '2 × (a + b)', opts: ['2 × (a + b)', 'a × b', 'a + b', '4 × a'], d: 'm' },
    { q: "To'g'ri burchak necha gradus?", a: '90°', opts: ['90°', '180°', '60°', '45°'], d: 'm' },
    { q: 'Yoyiq burchak necha gradus?', a: '180°', opts: ['180°', '90°', '360°', '120°'], d: 'm' },
    { q: 'Kub nechta yoqdan iborat?', a: '6', opts: ['6', '4', '8', '12'], d: 'm' },
    { q: 'Kvadratning barcha tomonlari qanday?', a: 'teng', opts: ['teng', 'har xil', 'parallel emas', "to'g'ri emas"], d: 'm' },
    { q: 'Uchburchakda nechta tomon bor?', a: '3', opts: ['3', '4', '5', '2'], d: 'm' },
    { q: "To'g'ri to'rtburchak tomonlari 6 va 4 bo'lsa, yuzi qancha?", a: '24', opts: ['24', '20', '10', '48'], d: 'h' },
    { q: 'Kvadrat tomoni 5 sm. Perimetri qancha?', a: '20 sm', opts: ['20 sm', '25 sm', '10 sm', '15 sm'], d: 'h' },
    { q: 'Uchburchak asosi 8, balandligi 5. Yuzi qancha?', a: '20', opts: ['20', '40', '13', '26'], d: 'h' },
    { q: 'Aylana radiusi 3 sm. Diametri qancha?', a: '6 sm', opts: ['6 sm', '3 sm', '9 sm', '12 sm'], d: 'h' },
    { q: 'Kubning nechta qirrasi bor?', a: '12', opts: ['12', '6', '8', '4'], d: 'h' },
    { q: "To'g'ri to'rtburchak perimetri 20, bo'yi 6. Eni qancha?", a: '4', opts: ['4', '7', '14', '5'], d: 'h' },
    { q: '1 metr necha santimetr?', a: '100 sm', opts: ['100 sm', '10 sm', '1000 sm', '50 sm'], d: 'h' },
    { q: 'Silindr hajmi qaysi formula bilan topiladi?', a: 'πr²h', opts: ['πr²h', '2πr', 'πr²', 'r²h'], d: 'h' },
    { q: "Uchburchak burchaklari yig'indisi necha gradus?", a: '180°', opts: ['180°', '90°', '360°', '270°'], d: 'h' },
    { q: "To'g'ri to'rtburchak yuzi 24, eni 4. Bo'yi qancha?", a: '6', opts: ['6', '8', '20', '96'], d: 'h' }
  ],
  musiqa: [
    { q: 'Asosiy notalar nechta?', a: '7', opts: ['7', '5', '9', '12'], d: 'm' },
    { q: '«Do, re, mi, fa...» — bular nima?', a: 'notalar', opts: ['notalar', 'raqamlar', 'harflar', 'ranglar'], d: 'm' },
    { q: 'Qaysi biri musiqa asbobi?', a: 'pianino', opts: ['pianino', 'qalam', 'kitob', 'stol'], d: 'm' },
    { q: 'Qaysi asbob torli?', a: 'gitara', opts: ['gitara', 'baraban', 'truba', 'fleyta'], d: 'm' },
    { q: 'Qaysi asbob urma asbob?', a: 'baraban', opts: ['baraban', 'gitara', 'skripka', 'fleyta'], d: 'm' },
    { q: 'Qaysi asbob puflama asbob?', a: 'truba', opts: ['truba', 'doira', 'dutor', 'pianino'], d: 'm' },
    { q: "O'zbek milliy torli asbobi qaysi?", a: 'dutor', opts: ['dutor', 'doira', "nog'ora", 'baraban'], d: 'm' },
    { q: "O'zbek milliy urma asbobi qaysi?", a: 'doira', opts: ['doira', 'dutor', 'gijjak', 'surnay'], d: 'm' },
    { q: 'Musiqa tovushlarini yozish uchun nima ishlatiladi?', a: 'notalar', opts: ['notalar', 'raqamlar', 'rasmlar', 'harflar'], d: 'm' },
    { q: 'Orkestrni kim boshqaradi?', a: 'dirijyor', opts: ['dirijyor', 'xonanda', 'bastakor', 'tinglovchi'], d: 'm' },
    { q: 'Bastakor nima qiladi?', a: 'musiqa yozadi', opts: ['musiqa yozadi', "qo'shiq aytadi", 'asbob sotadi', 'orkestrni boshqaradi'], d: 'h' },
    { q: 'Xonanda nima qiladi?', a: "qo'shiq aytadi", opts: ["qo'shiq aytadi", 'musiqa yozadi', 'nota chizadi', 'asbob yasaydi'], d: 'h' },
    { q: 'Notalar yoziladigan 5 ta chiziq nima deb ataladi?', a: "nota chizig'i", opts: ["nota chizig'i", "daftar varag'i", 'xarita', 'jadval'], d: 'h' },
    { q: 'Pianino qanday asbob?', a: 'klavishli', opts: ['klavishli', 'urma', 'puflama', 'torli'], d: 'h' },
    { q: 'Skripka qanday asbob?', a: 'torli', opts: ['torli', 'urma', 'puflama', 'klavishli'], d: 'h' },
    { q: 'Eng past erkak ovozi qanday ataladi?', a: 'bas', opts: ['bas', 'tenor', 'soprano', 'alt'], d: 'h' },
    { q: 'Eng baland ayol ovozi qanday ataladi?', a: 'soprano', opts: ['soprano', 'bas', 'tenor', 'alt'], d: 'h' },
    { q: '«Do» notasidan keyin qaysi nota keladi?', a: 're', opts: ['re', 'mi', 'si', 'fa'], d: 'h' },
    { q: '«Sol» notasidan keyin qaysi nota keladi?', a: 'lya', opts: ['lya', 'si', 'do', 'fa'], d: 'h' },
    { q: 'Musiqa ijro etilish tezligi nima deb ataladi?', a: 'temp', opts: ['temp', 'ritm', 'ohang', 'tovush'], d: 'h' }
  ],
  sanat: [
    { q: "Qizil va ko'k rang aralashsa qanday rang hosil bo'ladi?", a: 'binafsha', opts: ['binafsha', 'yashil', "to'q sariq", 'kulrang'], d: 'm' },
    { q: "Sariq va ko'k rang aralashsa qanday rang hosil bo'ladi?", a: 'yashil', opts: ['yashil', 'binafsha', 'qizil', 'jigarrang'], d: 'm' },
    { q: 'Qizil va sariq rang aralashsa qanday rang hosil bo\'ladi?', a: "to'q sariq", opts: ["to'q sariq", 'yashil', 'binafsha', "ko'k"], d: 'm' },
    { q: 'Asosiy ranglar qaysilar?', a: "qizil, sariq, ko'k", opts: ["qizil, sariq, ko'k", 'oq, qora, kulrang', 'yashil, binafsha, jigarrang', "qizil, yashil, sariq"], d: 'm' },
    { q: 'Rasm chizishda nima ishlatiladi?', a: "mo'yqalam", opts: ["mo'yqalam", "bolg'a", 'arra', 'qaychi'], d: 'm' },
    { q: "Akvarel bo'yoqlar nima bilan eritiladi?", a: 'suv bilan', opts: ['suv bilan', "yog' bilan", 'gaz bilan', 'qum bilan'], d: 'm' },
    { q: 'Portret nima?', a: 'odam surati', opts: ['odam surati', 'tabiat manzarasi', 'hayvon surati', 'bino chizmasi'], d: 'm' },
    { q: 'Peyzaj nima?', a: 'tabiat manzarasi', opts: ['tabiat manzarasi', 'odam surati', 'meva surati', 'kitob surati'], d: 'm' },
    { q: 'Natyurmort nima?', a: 'jonsiz narsalar tasviri', opts: ['jonsiz narsalar tasviri', 'odam surati', 'tabiat manzarasi', 'hayvon surati'], d: 'm' },
    { q: 'Rassom kim?', a: 'rasm chizuvchi', opts: ['rasm chizuvchi', "qo'shiq aytuvchi", 'kitob yozuvchi', 'uy quvchi'], d: 'm' },
    { q: '«Mona Liza» asarining muallifi kim?', a: 'Leonardo da Vinchi', opts: ['Leonardo da Vinchi', 'Pablo Pikasso', 'Rembrandt', 'Van Gog'], d: 'h' },
    { q: 'Buyuk miniaturachi rassom kim?', a: 'Kamoliddin Behzod', opts: ['Kamoliddin Behzod', 'Alisher Navoiy', "Mirzo Ulug'bek", 'Bobur'], d: 'h' },
    { q: "Oq va qora rang aralashsa qanday rang hosil bo'ladi?", a: 'kulrang', opts: ['kulrang', 'jigarrang', 'pushti', 'sariq'], d: 'h' },
    { q: 'Issiq ranglar qaysilar?', a: "qizil, sariq, to'q sariq", opts: ["qizil, sariq, to'q sariq", "ko'k, yashil, binafsha", 'oq, qora, kulrang', "yashil, ko'k, qora"], d: 'h' },
    { q: 'Sovuq ranglar qaysilar?', a: "ko'k, yashil, binafsha", opts: ["ko'k, yashil, binafsha", 'qizil, sariq, apelsin', 'oq, qora, jigarrang', 'qizil, jigarrang, sariq'], d: 'h' },
    { q: 'Qalam bilan chizilgan rasm qanday nomlanadi?', a: 'qalamtasvir', opts: ['qalamtasvir', 'peyzaj', 'portret', 'natyurmort'], d: 'h' },
    { q: 'Haykaltarosh nima yaratadi?', a: 'haykal', opts: ['haykal', 'kitob', "qo'shiq", 'rasm ramka'], d: 'h' },
    { q: "Rasmda yorug'lik va soya nima uchun kerak?", a: "hajmni ko'rsatish uchun", opts: ["hajmni ko'rsatish uchun", 'rasmni kichraytirish uchun', "rangni o'chirish uchun", "qog'ozni yelimlash uchun"], d: 'h' },
    { q: 'Avtoportret nima?', a: "rassomning o'z surati", opts: ["rassomning o'z surati", "do'stning surati", 'tabiat manzarasi', 'hayvon surati'], d: 'h' },
    { q: 'Qadimgi odamlar dastlabki rasmlarni qayerda chizgan?', a: "g'or devorlarida", opts: ["g'or devorlarida", 'daftarlarda', 'gazetalarda', 'kitoblarda'], d: 'h' }
  ],
  texno: [
    { q: "Bolg'a nima uchun ishlatiladi?", a: 'mix qoqish uchun', opts: ['mix qoqish uchun', 'matoni kesish uchun', 'suvni qaynatish uchun', 'ovqat pishirish uchun'], d: 'm' },
    { q: 'Ombur nima uchun kerak?', a: 'sim ushlash va kesish uchun', opts: ['sim ushlash va kesish uchun', "yog'och arralash uchun", "devor bo'yash uchun", "qo'l yuvish uchun"], d: 'm' },
    { q: 'Arra nima uchun ishlatiladi?', a: "yog'ochni arralash uchun", opts: ["yog'ochni arralash uchun", 'vintni burab mahkamlash uchun', 'matoni tikish uchun', "qog'ozni yopishtirish uchun"], d: 'm' },
    { q: "Ruletka (o'lchov lenta) nima uchun kerak?", a: "uzunlikni o'lchash uchun", opts: ["uzunlikni o'lchash uchun", "vaqtni ko'rsatish uchun", "haroratni o'lchash uchun", 'tovushni kuchaytirish uchun'], d: 'm' },
    { q: 'Igna bilan ishlaganda nima qilish kerak?', a: "ehtiyot bo'lish", opts: ["ehtiyot bo'lish", 'tez yugurish', "ignani og'izga solish", 'boshqalarga otish'], d: 'm' },
    { q: 'Qaychi bilan ishlaganda nima qilish kerak?', a: 'ehtiyotkorlik bilan ishlash', opts: ['ehtiyotkorlik bilan ishlash', 'yugurib ishlash', 'boshqa odamga qaratib yurish', 'tashlab yuborish'], d: 'm' },
    { q: 'Ish stolida asboblar qanday saqlanadi?', a: 'tartib bilan', opts: ['tartib bilan', 'hammasi bir joyda', 'polga tashlab', "derazaga qo'yib"], d: 'm' },
    { q: "Elektr asbobni ho'l qo'l bilan ushlash mumkinmi?", a: "yo'q, xavfli", opts: ["yo'q, xavfli", 'ha, mumkin', 'faqat kechqurun', 'faqat yozda'], d: 'm' },
    { q: 'Tikuv mashinasi nima qiladi?', a: 'matoni tikadi', opts: ['matoni tikadi', 'mix qoqadi', "yog'och arralaydi", 'suv qaynatadi'], d: 'm' },
    { q: "Yog'och qanday material?", a: 'tabiiy material', opts: ['tabiiy material', "sun'iy plastik", 'metall', 'shisha'], d: 'm' },
    { q: 'Tornavida nima uchun ishlatiladi?', a: 'vintni burab mahkamlash uchun', opts: ['vintni burab mahkamlash uchun', "yog'och arralash uchun", 'matoni dazmollash uchun', 'suvni isitish uchun'], d: 'h' },
    { q: 'Elektr asbob ishlatilmayotganda nima qilinadi?', a: 'tokdan uziladi', opts: ['tokdan uziladi', 'suvga solinadi', 'ochiq qoldiriladi', "derazaga qo'yiladi"], d: 'h' },
    { q: 'Payvandlash nima?', a: 'metallarni biriktirish usuli', opts: ['metallarni biriktirish usuli', "yog'ochni bo'yash usuli", 'matoni kesish usuli', 'suvni tozalash usuli'], d: 'h' },
    { q: "O'tkir asbob bilan qanday ishlash kerak?", a: "ehtiyotkorlik bilan, o'zidan uzoq tutib", opts: ["ehtiyotkorlik bilan, o'zidan uzoq tutib", 'tez va beparvo', 'boshqalarga qaratib', 'yugurib'], d: 'h' },
    { q: 'Metallni qanday qirqish mumkin?', a: 'metall arra bilan', opts: ['metall arra bilan', 'qaychi bilan', "tish cho'tka bilan", "qog'oz pichoq bilan"], d: 'h' },
    { q: 'Duradgor kim?', a: "yog'ochdan buyum yasovchi usta", opts: ["yog'ochdan buyum yasovchi usta", 'non yopuvchi', 'kema boshqaruvchi', 'dori tayyorlovchi'], d: 'h' },
    { q: "Chizmada o'lchamlar nima uchun ko'rsatiladi?", a: "buyum o'lchamini bilish uchun", opts: ["buyum o'lchamini bilish uchun", 'rangni tanlash uchun', 'narxni hisoblash uchun', 'ismni yozish uchun'], d: 'h' },
    { q: "Xavfsizlik ko'zoynagi nima uchun taqiladi?", a: "ko'zni himoya qilish uchun", opts: ["ko'zni himoya qilish uchun", "chiroyli ko'rinish uchun", 'quyoshdan qorayish uchun', "suv ko'rmaslik uchun"], d: 'h' },
    { q: 'Kabelning izolyatsiyasi nima uchun kerak?', a: 'tok urishdan himoya qilish uchun', opts: ['tok urishdan himoya qilish uchun', 'kabelni chiroyli qilish uchun', 'tokni kuchaytirish uchun', "rangni o'zgartirish uchun"], d: 'h' },
    { q: "Ish tugagach asbob qayerga qo'yiladi?", a: "o'z joyiga", opts: ["o'z joyiga", 'polga', 'karavotga', 'stol ustiga sochib'], d: 'h' }
  ],
  huquq: [
    { q: 'Bola huquqlari qaysi xalqaro hujjatda belgilangan?', a: "Bola huquqlari to'g'risidagi konvensiya", opts: ["Bola huquqlari to'g'risidagi konvensiya", 'Fuqarolik kodeksi', 'Mehnat kodeksi', "Yo'l harakati qoidalari"], d: 'm' },
    { q: "O'zbekiston Konstitutsiyasi qachon qabul qilingan?", a: '1992-yil 8-dekabr', opts: ['1992-yil 8-dekabr', '1991-yil 1-sentabr', '1993-yil 1-yanvar', '1990-yil 20-iyun'], d: 'm' },
    { q: 'Har bir bola nimaga haqli?', a: "ta'lim olishga", opts: ["ta'lim olishga", 'ishlamaslikka', 'qonun buzishga', 'boshqalarga zarar yetkazishga'], d: 'm' },
    { q: 'Konstitutsiya nima?', a: 'asosiy qonun', opts: ['asosiy qonun', 'hikoyalar kitobi', 'dars jadvali', 'bank hujjati'], d: 'm' },
    { q: 'Qonunlarni kim qabul qiladi?', a: 'Oliy Majlis (parlament)', opts: ['Oliy Majlis (parlament)', "faqat o'qituvchi", 'faqat politsiya', 'faqat sud'], d: 'm' },
    { q: 'Huquq nima?', a: 'qonun bilan berilgan imkoniyat', opts: ['qonun bilan berilgan imkoniyat', "boshqa odamning buyrug'i", 'bayram kuni', "o'yin qoidasi"], d: 'm' },
    { q: 'Majburiyat nima?', a: "bajarilishi shart bo'lgan vazifa", opts: ["bajarilishi shart bo'lgan vazifa", 'faqat xohish', "sovg'a", "o'yin"], d: 'm' },
    { q: 'Maktabga borish kimning huquqi va burchi?', a: 'har bir bolaning', opts: ['har bir bolaning', "faqat o'qituvchining", 'faqat direktorning', 'hech kimning'], d: 'm' },
    { q: "Boshqa odamning huquqini buzish mumkinmi?", a: "yo'q, mumkin emas", opts: ["yo'q, mumkin emas", 'ha, mumkin', 'faqat bayramda', 'faqat kechqurun'], d: 'm' },
    { q: 'Politsiya nima qiladi?', a: 'jamoat tartibini saqlaydi', opts: ['jamoat tartibini saqlaydi', 'non sotadi', "dars o'tadi", 'uy quradi'], d: 'm' },
    { q: 'Mustaqillik kuni qachon nishonlanadi?', a: '1-sentabr', opts: ['1-sentabr', '8-dekabr', '9-may', '1-yanvar'], d: 'h' },
    { q: 'Prezident davlatda kim?', a: 'davlat rahbari', opts: ['davlat rahbari', 'oddiy fuqaro', 'sotuvchi', "o'qituvchi"], d: 'h' },
    { q: 'Sud nima qiladi?', a: "adolatni ta'minlaydi", opts: ["adolatni ta'minlaydi", 'non yopadi', 'dars beradi', "yo'l quradi"], d: 'h' },
    { q: 'Inson huquqlari umumjahon deklaratsiyasi qachon qabul qilingan?', a: '1948-yil', opts: ['1948-yil', '1991-yil', '1917-yil', '2000-yil'], d: 'h' },
    { q: 'Voyaga yetmaganlar necha yoshgacha hisoblanadi?', a: '18 yoshgacha', opts: ['18 yoshgacha', '14 yoshgacha', '21 yoshgacha', '16 yoshgacha'], d: 'h' },
    { q: 'Bolani mehnatga majburlash mumkinmi?', a: "yo'q", opts: ["yo'q", 'ha', 'faqat yozda', 'faqat qishloqda'], d: 'h' },
    { q: "Birovning shaxsiy ma'lumotlarini ruxsatsiz berish mumkinmi?", a: "yo'q", opts: ["yo'q", 'ha', "faqat do'stlarga", 'faqat onlayn'], d: 'h' },
    { q: 'Jinoyat sodir etilsa kim tergov qiladi?', a: 'huquqni muhofaza organlari', opts: ['huquqni muhofaza organlari', "qo'shni", 'sotuvchi', "o'qituvchi"], d: 'h' },
    { q: "O'zbekistonning birinchi prezidenti kim?", a: 'Islom Karimov', opts: ['Islom Karimov', 'Shavkat Mirziyoyev', 'Alisher Navoiy', 'Amir Temur'], d: 'h' },
    { q: 'Saylovda ovoz berish qanday amalga oshiriladi?', a: 'yashirin', opts: ['yashirin', "ochiq qo'l ko'tarib", 'ovoz chiqarib', "qog'oz tashlab"], d: 'h' }
  ],
  moliyaviy: [
    { q: "Budjet nima?", a: 'daromad va xarajat rejasi', opts: ['daromad va xarajat rejasi', 'faqat bank kartasi', 'sovg‘a ro‘yxati', 'oylik ish haqi'], d: 'm' },
    { q: 'Tejamkorlik nima?', a: "kelajak uchun pul ajratish", opts: ["kelajak uchun pul ajratish", 'hamma pulni sarflash', 'qarz olish', 'pul topish'], d: 'm' },
    { q: 'Daromad nima?', a: 'kelib tushgan pul', opts: ['kelib tushgan pul', 'sarflangan pul', "qarz", "soliq"], d: 'm' },
    { q: 'Xarajat nima?', a: 'sarflangan pul', opts: ['sarflangan pul', 'kelib tushgan pul', 'bank foizi', 'jamg‘arma'], d: 'm' },
    { q: "Zaxira jamg'armasi nima uchun kerak?", a: 'kutilmagan holatlar uchun', opts: ['kutilmagan holatlar uchun', "o'yinchoq sotib olish uchun", 'faqat sayohat uchun', 'hech narsa uchun'], d: 'm' },
    { q: 'Kredit nima?', a: 'qaytarish sharti bilan olingan pul', opts: ['qaytarish sharti bilan olingan pul', 'bepul sovg‘a', 'soliq to‘lovi', 'oylik maosh'], d: 'm' },
    { q: "100 000 so'mning 10 foizi qancha?", a: '10 000', opts: ['10 000', '1 000', '20 000', '50 000'], d: 'm' },
    { q: "50 000 so'mning 50 foizi qancha?", a: '25 000', opts: ['25 000', '5 000', '50 000', '10 000'], d: 'm' },
    { q: 'Bank nima qiladi?', a: "pul saqlaydi va o'tkazadi", opts: ["pul saqlaydi va o'tkazadi", 'non yopadi', 'dars beradi', "uy quradi"], d: 'm' },
    { q: "PIN kodni kimga aytish mumkin?", a: 'hech kimga', opts: ['hech kimga', 'do‘stga', 'sotuvchiga', 'internetga'], d: 'm' },
    { q: "Soliq nima?", a: "davlatga to'lanadigan majburiy to'lov", opts: ["davlatga to'lanadigan majburiy to'lov", 'sovg‘a puli', 'bank foizi', "do'kon narxi"], d: 'm' },
    { q: "Xarajat daromaddan oshsa nima bo'ladi?", a: 'qarz paydo bo‘ladi', opts: ['qarz paydo bo‘ladi', 'pul ko‘payadi', 'hech narsa', 'bank yopiladi'], d: 'm' },
    { q: "5 ta daftar 20 000 so'mdan. Jami qancha?", a: "100 000 so'm", opts: ["100 000 so'm", "25 000 so'm", "50 000 so'm", "120 000 so'm"], d: 'm' },
    { q: 'Chegirma nima?', a: 'narxning kamayishi', opts: ['narxning kamayishi', 'narxning oshishi', 'yangi mahsulot', 'soliq turi'], d: 'm' },
    { q: "Qaysi biri ehtiyoj (zarurat)?", a: 'non', opts: ['non', 'videoyinа', 'yangi telefon', 'o‘yinchoq'], d: 'm' },
    { q: 'Omonat (depozit) nima?', a: "bankka foiz bilan qo'yilgan pul", opts: ["bankka foiz bilan qo'yilgan pul", 'qarz', 'soliq', 'chegirma'], d: 'h' },
    { q: "Qarzni vaqtida to'lamaslik oqibati?", a: 'jarima va foiz oshadi', opts: ['jarima va foiz oshadi', 'hech narsa', 'qarz yo‘qoladi', 'bank sovg‘a beradi'], d: 'h' },
    { q: "Elektron hamyon nima?", a: 'telefon orqali to‘lov vositasi', opts: ['telefon orqali to‘lov vositasi', 'qog‘oz pul', 'bank binosi', 'plastik qop'], d: 'm' },
    { q: "Pulni rejalashtirish nima?", a: 'pulni oldindan taqsimlash', opts: ['pulni oldindan taqsimlash', 'hamma pulni sarflash', 'qarz olish', 'pul yashirish'], d: 'm' },
    { q: "Maqsad uchun jamg'arma qanday bo'lishi kerak?", a: 'aniq va o‘lchanadigan', opts: ['aniq va o‘lchanadigan', 'noaniq', 'juda katta', 'rejasiz'], d: 'h' }
  ],
  xavfsizlik: [
    { q: 'Kuchli parol qanday bo‘ladi?', a: 'uzun, harf, raqam va belgidan iborat', opts: ['uzun, harf, raqam va belgidan iborat', 'faqat 4 ta raqam', 'ismingiz', 'tug‘ilgan kun'], d: 'm' },
    { q: 'Parolni boshqalarga aytish kerakmi?', a: "yo'q", opts: ["yo'q", 'ha', 'faqat do‘stlarga', 'faqat onlayn'], d: 'm' },
    { q: 'Bir xil parolni hamma saytlarda ishlatish kerakmi?', a: 'yo‘q, har bir saytga alohida', opts: ['yo‘q, har bir saytga alohida', 'ha, qulay', 'faqat maktabda', 'faqat uyda'], d: 'm' },
    { q: 'Fishing (soxta sayt) nima?', a: 'soxta sayt orqali ma’lumot o‘g‘irlash', opts: ['soxta sayt orqali ma’lumot o‘g‘irlash', 'baliq ovi', 'yangi o‘yin', 'tez internet'], d: 'm' },
    { q: 'Shubhali havolani bosish kerakmi?', a: "yo'q", opts: ["yo'q", 'ha, darhol', 'faqat kechqurun', 'faqat telefondan'], d: 'm' },
    { q: 'Ikki bosqichli himoya (2FA) nima?', a: 'qo‘shimcha kod bilan kirish', opts: ['qo‘shimcha kod bilan kirish', 'ikkita parol', 'ikki marta yozish', 'ikkita telefon'], d: 'm' },
    { q: 'Ochiq Wi-Fi da bank ilovasiga kirish xavfsizmi?', a: "yo'q, xavfli", opts: ["yo'q, xavfli", 'ha, har doim', 'faqat yozda', 'faqat kechasi'], d: 'm' },
    { q: 'Qaysi biri shaxsiy ma’lumot?', a: 'parol', opts: ['parol', 'havo harorati', 'kun nomi', 'dars jadvali'], d: 'm' },
    { q: '“Siz yutdingiz!” degan shubhali xabar kelsa?', a: 'ehtiyot bo‘lish kerak', opts: ['ehtiyot bo‘lish kerak', 'darhol pul yuborish', 'kodni aytish', 'havolani bosish'], d: 'm' },
    { q: 'Antivirus nima qiladi?', a: 'zararli dasturlardan himoya qiladi', opts: ['zararli dasturlardan himoya qiladi', 'internetni tezlashtiradi', 'ovoz chiqaradi', 'batareyani to‘ldiradi'], d: 'm' },
    { q: 'Dastur yangilanishlarini o‘rnatish kerakmi?', a: 'ha, xavfsizlik uchun', opts: ['ha, xavfsizlik uchun', "yo'q, kerak emas", 'faqat o‘yinlarda', 'faqat qishda'], d: 'm' },
    { q: 'Notanish odamga SMS kodni aytish mumkinmi?', a: "yo'q", opts: ["yo'q", 'ha', 'faqat qarindosh bo‘lsa', 'faqat kunduzi'], d: 'm' },
    { q: 'Onlayn bezorilik (bullying) bo‘lsa nima qilish kerak?', a: 'kattalarga aytish', opts: ['kattalarga aytish', 'javoban haqorat qilish', 'hech kimga aytmaslik', 'akkauntni o‘chirish va jim turish'], d: 'm' },
    { q: 'Eng zaif parol qaysi?', a: '123456', opts: ['123456', 'Ali#2010!', 'maktab2026!', 'Quyosh$7'], d: 'm' },
    { q: 'Shubhali ilova keraksiz ruxsat so‘rasa?', a: 'ruxsat bermaslik', opts: ['ruxsat bermaslik', 'hammasiga ruxsat berish', 'do‘stga aytish', 'telefonni o‘chirish'], d: 'h' },
    { q: 'Onlayn do‘stlashganda nima qilish kerak?', a: 'shaxsiy ma’lumot bermaslik', opts: ['shaxsiy ma’lumot bermaslik', 'manzilni aytish', 'parolni berish', 'rasmlarni yuborish'], d: 'm' },
    { q: 'Ekranda juda ko‘p vaqt o‘tkazish?', a: 'vaqtni cheklash foydali', opts: ['vaqtni cheklash foydali', 'foydali', 'zararsiz', 'majburiy'], d: 'm' },
    { q: 'Parolni qayerda saqlash xavfsiz?', a: 'ishonchli parol menejerida', opts: ['ishonchli parol menejerida', 'stol ustida yozib', 'chatda yuborib', 'hamma ko‘radigan joyda'], d: 'h' },
    { q: 'Soxta akkaunt nima?', a: 'boshqa odam nomidan yaratilgan akkaunt', opts: ['boshqa odam nomidan yaratilgan akkaunt', 'yangi telefon', 'tez internet', 'o‘yin rejimi'], d: 'h' },
    { q: 'Shaxsiy rasmni hammaga ochiq qo‘yish?', a: 'ehtiyotkorlik talab qiladi', opts: ['ehtiyotkorlik talab qiladi', 'har doim xavfsiz', 'majburiy', 'foydali'], d: 'h' }
  ],
  tadbirkor: [
    { q: 'Tadbirkor kim?', a: "o'z biznesini yurituvchi kishi", opts: ["o'z biznesini yurituvchi kishi", 'faqat bank xodimi', 'faqat o‘qituvchi', 'faqat sotuvchi'], d: 'm' },
    { q: 'Biznes nima?', a: 'foyda olishga qaratilgan faoliyat', opts: ['foyda olishga qaratilgan faoliyat', 'faqat o‘yin', 'faqat dam olish', 'faqat o‘qish'], d: 'm' },
    { q: 'Foyda qanday topiladi?', a: 'daromad minus xarajat', opts: ['daromad minus xarajat', 'daromad plus xarajat', 'faqat xarajat', 'faqat daromad'], d: 'm' },
    { q: 'Kapital nima?', a: 'biznesga qo‘yilgan pul', opts: ['biznesga qo‘yilgan pul', 'oylik maosh', 'soliq', 'chegirma'], d: 'm' },
    { q: 'Bozor nima?', a: 'xaridor va sotuvchi uchrashadigan joy', opts: ['xaridor va sotuvchi uchrashadigan joy', 'faqat ombor', 'faqat bank', 'faqat maktab'], d: 'm' },
    { q: 'Talab nima?', a: 'xaridorlarning xohishi', opts: ['xaridorlarning xohishi', 'sotuvchilar soni', 'mahsulot narxi', 'soliq miqdori'], d: 'm' },
    { q: 'Taklif nima?', a: 'sotuvchilar taklif qiladigan mahsulot', opts: ['sotuvchilar taklif qiladigan mahsulot', 'xaridor xohishi', 'bank foizi', 'chegirma'], d: 'm' },
    { q: 'Reklama nima uchun kerak?', a: 'mijozlarni jalb qilish uchun', opts: ['mijozlarni jalb qilish uchun', 'soliq to‘lash uchun', 'xarajatni oshirish uchun', 'ombor qurish uchun'], d: 'm' },
    { q: 'Biznes reja nima?', a: 'kelajak uchun reja', opts: ['kelajak uchun reja', 'faqat chek', 'faqat reklama', 'faqat shartnoma'], d: 'm' },
    { q: "Tannarx 5 000 so'm, sotish narxi 8 000 so'm. Foyda qancha?", a: "3 000 so'm", opts: ["3 000 so'm", "2 000 so'm", "13 000 so'm", "8 000 so'm"], d: 'm' },
    { q: 'Narxni qanday belgilash kerak?', a: 'xarajat plus foyda', opts: ['xarajat plus foyda', 'faqat tasodifiy', 'faqat raqobatchidan past', 'hech qanday hisobsiz'], d: 'm' },
    { q: 'Raqobat nima?', a: 'boshqa sotuvchilar bilan kurash', opts: ['boshqa sotuvchilar bilan kurash', 'faqat hamkorlik', 'faqat reklama', 'faqat soliq'], d: 'm' },
    { q: 'Sifat nima uchun muhim?', a: 'mijoz qaytishi uchun', opts: ['mijoz qaytishi uchun', 'xarajat oshishi uchun', 'soliq kamayishi uchun', "ishni to'xtatish uchun"], d: 'm' },
    { q: 'Kichik biznesga misol qaysi?', a: 'kichik do‘kon', opts: ['kichik do‘kon', 'davlat banki', 'xalqaro aeroport', 'katta zavod'], d: 'm' },
    { q: 'Startap nima?', a: 'yangi g‘oyaga asoslangan biznes', opts: ['yangi g‘oyaga asoslangan biznes', 'eski do‘kon', 'soliq turi', 'bank krediti'], d: 'h' },
    { q: 'Jamoa nima?', a: 'birga ishlaydigan odamlar', opts: ['birga ishlaydigan odamlar', 'faqat raqib', 'faqat xaridor', 'faqat mijoz'], d: 'm' },
    { q: 'Buxgalteriya nima?', a: 'pul hisobini yuritish', opts: ['pul hisobini yuritish', 'reklama qilish', 'mahsulot ishlab chiqarish', 'xaridor topish'], d: 'm' },
    { q: '5 ta mahsulot 12 000 so‘mdan sotildi. Daromad qancha?', a: "60 000 so'm", opts: ["60 000 so'm", "17 000 so'm", "50 000 so'm", "72 000 so'm"], d: 'm' },
    { q: 'Muvaffaqiyat siri nima?', a: 'mehnat, sabr va o‘rganish', opts: ['mehnat, sabr va o‘rganish', 'faqat omad', 'faqat pul', 'hech narsa qilmaslik'], d: 'h' },
    { q: 'Daromad 100 000, xarajat 70 000. Foyda qancha?', a: "30 000 so'm", opts: ["30 000 so'm", "170 000 so'm", "70 000 so'm", "100 000 so'm"], d: 'h' }
  ],
  mantiq: [
    { q: '2, 4, 6, 8, ... keyingi son qaysi?', a: '10', opts: ['10', '9', '12', '11'], d: 'm' },
    { q: '1, 3, 5, 7, ... keyingi son qaysi?', a: '9', opts: ['9', '8', '10', '11'], d: 'm' },
    { q: '3, 6, 12, 24, ... keyingi son qaysi?', a: '48', opts: ['48', '36', '30', '42'], d: 'm' },
    { q: '1, 4, 9, 16, ... keyingi son qaysi?', a: '25', opts: ['25', '20', '24', '36'], d: 'm' },
    { q: '1, 1, 2, 3, 5, 8, ... keyingi son qaysi?', a: '13', opts: ['13', '11', '12', '15'], d: 'h' },
    { q: 'Barcha odamlar o‘ladi. Ali — odam. Demak...', a: 'Ali o‘ladi', opts: ['Ali o‘ladi', 'Ali o‘lmaydi', 'Ali qush', 'hech narsa kelib chiqmaydi'], d: 'm' },
    { q: 'Barcha gullar o‘simlik. Atirgul — gul. Demak atirgul...', a: 'o‘simlik', opts: ['o‘simlik', 'hayvon', 'tosh', 'qush'], d: 'm' },
    { q: 'Qaysi so‘z ortiqcha: olma, nok, sabzi, banan?', a: 'sabzi', opts: ['sabzi', 'olma', 'nok', 'banan'], d: 'm' },
    { q: 'Qaysi so‘z ortiqcha: mushuk, it, sigir, stol?', a: 'stol', opts: ['stol', 'mushuk', 'it', 'sigir'], d: 'm' },
    { q: 'Agar bugun dushanba bo‘lsa, 3 kun keyin qaysi kun?', a: 'payshanba', opts: ['payshanba', 'chorshanba', 'juma', 'seshanba'], d: 'm' },
    { q: 'Agar bugun seshanba bo‘lsa, 2 kun oldin qaysi kun edi?', a: 'yakshanba', opts: ['yakshanba', 'dushanba', 'shanba', 'juma'], d: 'm' },
    { q: '2, 4, 8, 16, ... keyingi son qaysi?', a: '32', opts: ['32', '24', '28', '30'], d: 'h' },
    { q: '10, 20, 30, 40, ... keyingi son qaysi?', a: '50', opts: ['50', '45', '60', '55'], d: 'm' },
    { q: 'Qaysi biri kubga o‘xshaydi: koptok, zar, kitob?', a: 'zar', opts: ['zar', 'koptok', 'kitob', 'qalam'], d: 'm' },
    { q: 'Agar ukangizdan katta bo‘lsangiz, u sizdan...', a: 'kichik', opts: ['kichik', 'katta', 'teng', 'kattaroq'], d: 'm' },
    { q: 'Soat 3:00 da soat mili bilan daqiqa mili orasidagi burchak?', a: '90 daraja', opts: ['90 daraja', '180 daraja', '45 daraja', '60 daraja'], d: 'h' },
    { q: '5, 10, 15, 20, ... keyingi son qaysi?', a: '25', opts: ['25', '24', '30', '22'], d: 'm' },
    { q: 'Qaysi faslda qor ko‘p yog‘adi?', a: 'qishda', opts: ['qishda', 'yozda', 'bahorda', 'kuzda'], d: 'm' },
    { q: '100, 90, 80, 70, ... keyingi son qaysi?', a: '60', opts: ['60', '50', '65', '75'], d: 'm' },
    { q: 'Barcha qalamlar yozadi. Bu — qalam. Demak u...', a: 'yozadi', opts: ['yozadi', 'uchadi', 'suzadi', "o'sadi"], d: 'm' }
  ],
  tibbiyot: [
    { q: 'Sog‘lom odamning tana harorati taxminan necha gradus?', a: '36–37 °C', opts: ['36–37 °C', '40 °C', '30 °C', '33 °C'], d: 'm' },
    { q: 'Qon ketayotgan yaraga birinchi navbatda nima qilinadi?', a: 'toza mato bilan bosib ushlash', opts: ['toza mato bilan bosib ushlash', 'tuproq bosish', 'suv quyish', 'hech narsa qilmaslik'], d: 'm' },
    { q: 'Tez yordam telefoni qaysi raqam?', a: '103', opts: ['103', '101', '102', '1050'], d: 'm' },
    { q: 'Kuygan joyga birinchi yordam qanday?', a: 'sovuq suv bilan yuvish', opts: ['sovuq suv bilan yuvish', 'muz bosish', 'yog‘ surtish', 'tish pastasi surtish'], d: 'm' },
    { q: 'Burun qonaganda nima qilish kerak?', a: 'boshni oldinga egib, burni qisish', opts: ['boshni oldinga egib, burni qisish', 'boshni orqaga tashlash', 'yotib uxlash', 'suv ichish'], d: 'h' },
    { q: 'Kattalar kuniga taxminan qancha suv ichishi kerak?', a: '1,5–2 litr', opts: ['1,5–2 litr', '0,2 litr', '5 litr', '10 litr'], d: 'm' },
    { q: 'Tishlarni kuniga necha marta yuvish tavsiya etiladi?', a: '2 marta', opts: ['2 marta', 'oyiga bir', 'haftada bir', 'hech qachon'], d: 'm' },
    { q: 'Qo‘lni qachon yuvish kerak?', a: 'ovqatdan oldin va hojatxonadan keyin', opts: ['ovqatdan oldin va hojatxonadan keyin', 'faqat yozda', 'faqat ertalab', 'faqat mehmon kelganda'], d: 'm' },
    { q: 'O‘smir kuniga necha soat uxlashi kerak?', a: '8–10 soat', opts: ['8–10 soat', '3–4 soat', '12–14 soat', '5 soat'], d: 'm' },
    { q: 'C vitamini qaysi mevada ko‘p?', a: 'limon', opts: ['limon', 'tarvuz', 'kartoshka', 'guruch'], d: 'm' },
    { q: 'Vitamin D asosan qayerdan olinadi?', a: 'quyosh nuridan', opts: ['quyosh nuridan', 'shirinlikdan', 'gazli suvdan', 'choydan'], d: 'm' },
    { q: 'Holsizlangan odamga birinchi yordam?', a: 'toza havoga chiqarish va suv berish', opts: ['toza havoga chiqarish va suv berish', 'yugurtirish', 'qattiq silkitish', 'yuziga urish'], d: 'h' },
    { q: 'Yaraga tuproq yoki barg bosish mumkinmi?', a: 'yo‘q, infeksiya xavfi bor', opts: ['yo‘q, infeksiya xavfi bor', 'ha, foydali', 'ha, qon to‘xtaydi', 'faqat qishda'], d: 'm' },
    { q: 'Suvsizlanishning belgisi qaysi?', a: 'chanqoq va quruq og‘iz', opts: ['chanqoq va quruq og‘iz', 'yaxshi kayfiyat', 'kuchli ishtaha', 'chuqur uyqu'], d: 'm' },
    { q: 'Chekish qaysi organga eng ko‘p zarar qiladi?', a: 'o‘pkaga', opts: ['o‘pkaga', 'tirnoqqa', 'sochga', 'qulog‘ga'], d: 'm' },
    { q: 'Birinchi yordam qutisida nima bo‘lishi kerak?', a: 'bint, yod va plastir', opts: ['bint, yod va plastir', 'shirinlik va suv', 'kitob va qalam', 'o‘yinchoq'], d: 'm' },
    { q: 'Quyoshda uzoq turganda nimadan himoyalanish kerak?', a: 'shlyapa va quyosh kremi', opts: ['shlyapa va quyosh kremi', 'qalin kurtka', 'qo‘lqop', 'soyabon va palto'], d: 'm' },
    { q: 'Kattalarda yurak daqiqada taxminan necha marta uradi?', a: '60–90', opts: ['60–90', '10–20', '150–200', '5–10'], d: 'm' },
    { q: 'Sog‘lom nonushtaga misol qaysi?', a: 'sut, tuxum va non', opts: ['sut, tuxum va non', 'faqat gazli suv', 'faqat shirinlik', 'faqat chips'], d: 'm' },
    { q: 'Sport bilan shug‘ullanish...', a: 'sog‘liq uchun foydali', opts: ['sog‘liq uchun foydali', 'zararli', 'keraksiz', 'faqat kattalarga'], d: 'm' }
  ],
  qishloq: [
    { q: 'Bug‘doydan asosan nima tayyorlanadi?', a: 'un', opts: ['un', 'shakar', 'yog‘', 'tuz'], d: 'm' },
    { q: 'Paxtadan nima olinadi?', a: 'paxta tolasi', opts: ['paxta tolasi', 'sut', 'asal', 'guruch'], d: 'm' },
    { q: 'Ekinlarni sug‘orish uchun asosan nima kerak?', a: 'suv', opts: ['suv', 'qum', 'tosh', 'shamol'], d: 'm' },
    { q: 'Qishloq xo‘jaligidagi eng asosiy boylik nima?', a: 'yer', opts: ['yer', 'telefon', 'mashina', 'kompyuter'], d: 'm' },
    { q: 'Traktor nima uchun ishlatiladi?', a: 'yerni haydash uchun', opts: ['yerni haydash uchun', 'suv ichish uchun', 'non pishirish uchun', 'kitob o‘qish uchun'], d: 'm' },
    { q: 'Sigirdan nima olinadi?', a: 'sut', opts: ['sut', 'tuxum', 'jun', 'asal'], d: 'm' },
    { q: 'Tovuq asosan nima beradi?', a: 'tuxum', opts: ['tuxum', 'sut', 'jun', 'asal'], d: 'm' },
    { q: 'Asalarilar nima ishlab chiqaradi?', a: 'asal', opts: ['asal', 'sut', 'un', 'yog‘'], d: 'm' },
    { q: 'Tuproqni yumshatadigan foydali jonivor qaysi?', a: 'yomg‘ir chuvalchangi', opts: ['yomg‘ir chuvalchangi', 'chivin', 'kapalak', 'qush'], d: 'm' },
    { q: 'Suvni tejaydigan sug‘orish usuli qaysi?', a: 'tomchilatib sug‘orish', opts: ['tomchilatib sug‘orish', 'suvni to‘kib yuborish', 'yomg‘ir kutish', 'kanal qazish'], d: 'h' },
    { q: 'G‘o‘za — bu qanday o‘simlik?', a: 'paxta o‘simligi', opts: ['paxta o‘simligi', 'mevali daraxt', 'gul', 'dori o‘ti'], d: 'm' },
    { q: 'Mevali daraxtga misol qaysi?', a: 'olma', opts: ['olma', 'bug‘doy', 'makkajo‘xori', 'sabzi'], d: 'm' },
    { q: 'Sabzavotga misol qaysi?', a: 'sabzi', opts: ['sabzi', 'olma', 'gilos', 'uzum'], d: 'm' },
    { q: 'Don ekini qaysi?', a: 'bug‘doy', opts: ['bug‘doy', 'olma', 'kartoshka', 'pomidor'], d: 'm' },
    { q: 'Fermer kim?', a: 'qishloq xo‘jaligi bilan shug‘ullanuvchi', opts: ['qishloq xo‘jaligi bilan shug‘ullanuvchi', 'shifokor', 'o‘qituvchi', 'uchuvchi'], d: 'm' },
    { q: 'O‘rim-yig‘im asosan qaysi faslda bo‘ladi?', a: 'kuzda', opts: ['kuzda', 'qishda', 'bahorda', 'yozda'], d: 'm' },
    { q: 'Chorvachilik nima bilan shug‘ullanadi?', a: 'hayvon boqish', opts: ['hayvon boqish', 'kitob yozish', 'uy qurish', 'ovqat pishirish'], d: 'm' },
    { q: '10 gektar yerga har gektarga 3 tonnadan urug‘ sepildi. Jami qancha?', a: '30 tonna', opts: ['30 tonna', '13 tonna', '3 tonna', '100 tonna'], d: 'h' },
    { q: 'Kartoshka qanday ekin hisoblanadi?', a: 'sabzavot', opts: ['sabzavot', 'meva', 'don', 'gul'], d: 'm' },
    { q: 'Yerni o‘g‘itlash nima uchun kerak?', a: 'hosilni yaxshilash uchun', opts: ['hosilni yaxshilash uchun', 'suvni ko‘paytirish uchun', 'yerni quritish uchun', 'havoni tozalash uchun'], d: 'm' }
  ]
};

/* ================= Holat ================= */
let subject = null;
let currentTab = 'task';
let taskGame = null;

/* ================= Soft-lock (taymer) ================= */
function getLock() {
  const l = LS.get('lock', null);
  if (l && l.until > Date.now()) return l;
  if (l) LS.del('lock');
  return null;
}
function setLock(until, sub) { if (until && until > Date.now()) LS.set('lock', { until, sub }); else LS.del('lock'); }
function isLocked() { return !!getLock(); }

window.addEventListener('beforeunload', e => {
  if (isLocked()) { e.preventDefault(); e.returnValue = 'Dars davom etmoqda. Chiqishni xohlaysizmi?'; return e.returnValue; }
});

/* ================= Landing ================= */
function renderSubjects() {
  const box = $('#subjects');
  const locked = isLocked();
  box.innerHTML = SUBJECTS.map(s => {
    return `
    <button class="subcard${locked ? ' dim' : ''}" data-sub="${s.id}" style="--c:${s.color}">
      <span class="sicon">${s.icon}</span>
      <b>${esc(s.name)}</b>
      <span class="smeta">Vazifalar • AI • O'yinlar</span>
    </button>`;
  }).join('');
}
function showLanding() {
  stopSpeak();
  subject = null;
  $('#workspace').hidden = true;
  $('#landing').hidden = false;
  const lock = getLock();
  const banner = $('#lockBanner');
  if (lock) {
    banner.hidden = false;
    $('#lockBannerMsg').textContent = 'Qoldi: ' + fmtTime(lock.until - Date.now());
    renderSubjects();
  } else {
    banner.hidden = true;
    renderSubjects();
  }
  window.scrollTo(0, 0);
}

/* ================= Workspace ================= */
function openSubject(id) {
  const lock = getLock();
  if (lock && lock.sub && lock.sub !== id) { toast('🔒 Boshqa fanda dars davom etmoqda'); return; }
  subject = subById(id);
  LS.set('last', id);
  $('#landing').hidden = true;
  $('#workspace').hidden = false;
  $('#wsIcon').textContent = subject.icon;
  $('#wsName').textContent = subject.name;
  document.documentElement.style.setProperty('--accent', subject.color);
  $('#wsLock').hidden = !isLocked();

  initTasks();
  initAI();
  initGames();
  initVideo();
  initTimer();

  switchTab(isLocked() ? 'timer' : 'task');
  window.scrollTo(0, 0);
}

function switchTab(tab) {
  currentTab = tab;
  $$('#tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  const map = { task: '#taskPanel', ai: '#aiPanel', game: '#gamePanel', video: '#videoPanel', timer: '#timerPanel' };
  Object.entries(map).forEach(([k, sel]) => { $(sel).hidden = k !== tab; });
  if (tab !== 'ai') stopSpeak();
  if (tab === 'timer' && window.__renderTimer) window.__renderTimer();
}

/* ================= 1. Vazifalar (o'yin) ================= */
const MATH_NAMES = ['Ali', 'Vali', 'Dilnoza', 'Zilola', 'Sardor', 'Malika', 'Bekzod', 'Nodira', 'Jasur', 'Madina'];
function mathGrade() { const g = +LS.get('grade', 3); return g >= 1 && g <= 7 ? g : 3; }
function mathTyped(q, ans, d) { return { kind: 'type', q: q, a: String(ans), numeric: true, d: d }; }

function mathArith(grade, hard) {
  const g = Math.max(1, Math.min(7, grade));
  const d = hard ? 'h' : 'm';
  let a, b, c, ans;
  if (g === 1) {
    if (!hard) { a = 2 + rnd(9); b = 1 + rnd(9); return mathTyped(`${a} + ${b} = ?`, a + b, d); }
    a = 8 + rnd(12); b = 1 + rnd(a); return mathTyped(`${a} − ${b} = ?`, a - b, d);
  }
  if (g === 2) {
    if (!hard) { a = 10 + rnd(60); b = 5 + rnd(40); return mathTyped(`${a} + ${b} = ?`, a + b, d); }
    a = 30 + rnd(60); b = 5 + rnd(a - 5); return mathTyped(`${a} − ${b} = ?`, a - b, d);
  }
  if (g === 3) {
    if (!hard) { a = 2 + rnd(8); b = 2 + rnd(8); return mathTyped(`${a} × ${b} = ?`, a * b, d); }
    b = 2 + rnd(8); ans = 2 + rnd(9); return mathTyped(`${b * ans} ÷ ${b} = ?`, ans, d);
  }
  if (g === 4) {
    if (!hard) { a = 12 + rnd(88); b = 2 + rnd(8); return mathTyped(`${a} × ${b} = ?`, a * b, d); }
    b = 2 + rnd(8); ans = 11 + rnd(89); return mathTyped(`${b * ans} ÷ ${b} = ?`, ans, d);
  }
  if (g === 5) {
    if (!hard) { a = 12 + rnd(88); b = 12 + rnd(88); return mathTyped(`${a} × ${b} = ?`, a * b, d); }
    b = 3 + rnd(7); ans = 12 + rnd(88); return mathTyped(`${b * ans} ÷ ${b} = ?`, ans, d);
  }
  if (g === 6) {
    if (!hard) { const pct = [10, 20, 25, 50][rnd(4)]; a = (2 + rnd(18)) * 100; return mathTyped(`${a} sonining ${pct} foizi = ?`, a * pct / 100, d); }
    a = 12 + rnd(40); b = 3 + rnd(7); c = 2 + rnd(40); return mathTyped(`${a} × ${b} + ${c} = ?`, a * b + c, d);
  }
  if (!hard) {
    const pct = [10, 20, 25, 50][rnd(4)], price = (5 + rnd(20)) * 1000;
    return mathTyped(`${price} so'mdan ${pct}% chegirma. Chegirma summasi qancha?`, price * pct / 100, 'h');
  }
  a = 12 + rnd(60); b = 4 + rnd(9); c = 5 + rnd(90);
  return mathTyped(`${a} × ${b} − ${c} = ?`, a * b - c, 'h');
}

function mathWordItem(grade) {
  const g = Math.max(1, Math.min(7, grade));
  const n1 = MATH_NAMES[rnd(MATH_NAMES.length)];
  let n2 = MATH_NAMES[rnd(MATH_NAMES.length)];
  if (n2 === n1) n2 = MATH_NAMES[(MATH_NAMES.indexOf(n1) + 3) % MATH_NAMES.length];
  if (g === 1) {
    if (rnd(2) === 0) { const a = 3 + rnd(7), b = 1 + rnd(6); return mathTyped(`${n1}da ${a} ta olma bor edi. Onasi yana ${b} ta olma berdi. Jami nechta olma bo'ldi?`, a + b, 'm'); }
    const a = 6 + rnd(9), b = 1 + rnd(a - 1);
    return mathTyped(`${n1}da ${a} ta shirinlik bor edi. U ${b} tasini yedi. Nechta shirinlik qoldi?`, a - b, 'm');
  }
  if (g === 2) {
    const t = rnd(3);
    if (t === 0) { const a = 20 + rnd(60), b = 5 + rnd(15); return mathTyped(`Sinfda ${a} ta o'quvchi bor, ulardan ${b} tasi qiz. O'g'il bolalar nechta?`, a - b, 'm'); }
    if (t === 1) { const p = (2 + rnd(8)) * 500, q = 2 + rnd(4); return mathTyped(`1 ta daftar ${p} so'm. ${q} ta daftar qancha so'm?`, p * q, 'm'); }
    const a = 35 + rnd(40), b = 5 + rnd(20); return mathTyped(`Bog'da ${a} ta olma daraxti va ${b} ta nok daraxti bor. Jami nechta daraxt?`, a + b, 'm');
  }
  if (g === 3) {
    const t = rnd(3);
    if (t === 0) { const p = 3 + rnd(7), q = 2 + rnd(8); return mathTyped(`Har bir qutida ${p} tadan qalam bor. ${q} ta qutida nechta qalam bor?`, p * q, 'm'); }
    if (t === 1) { const b = 2 + rnd(8), ans = 2 + rnd(9); return mathTyped(`${b * ans} ta konfet ${b} ta bolaga teng bo'lindi. Har bir bolaga nechta konfet tegadi?`, ans, 'm'); }
    const a = 40 + rnd(50), b = 10 + rnd(30); return mathTyped(`Do'konda ${a} ta kitob bor edi, yana ${b} ta keltirildi. Jami nechta kitob bo'ldi?`, a + b, 'm');
  }
  if (g === 4) {
    const t = rnd(3);
    if (t === 0) { const p = (2 + rnd(9)) * 1000, q = 2 + rnd(4); return mathTyped(`1 kg olma ${p} so'm. ${q} kg olma qancha so'm?`, p * q, 'm'); }
    if (t === 1) { const b = 2 + rnd(8), ans = 20 + rnd(40); return mathTyped(`Avtobus ${b * ans} km yo'lning 1/${b} qismini bosib o'tdi. Necha km yo'l bosib o'tilgan?`, ans, 'h'); }
    const a = 250 + rnd(450), b = 40 + rnd(160); return mathTyped(`Kitob ${a} bet. O'quvchi ${b} betini o'qidi. Yana necha bet qoldi?`, a - b, 'm');
  }
  if (g === 5) {
    const t = rnd(3);
    if (t === 0) { const per = 10 + rnd(20), days = 8 + rnd(15); return mathTyped(`Kitob ${per * days} sahifa. O'quvchi kuniga ${per} sahifa o'qiydi. Kitobni necha kunda o'qib tugatadi?`, days, 'h'); }
    if (t === 1) { const a = 4 + rnd(8), b = 6 + rnd(12), c = 3 + rnd(9); return mathTyped(`${n1} ${a} km, ${n2} ${b} km va ularning do'sti ${c} km yugurdi. Jami necha km yugurishdi?`, a + b + c, 'm'); }
    const a = 30 + rnd(60), b = 30 + rnd(60); return mathTyped(`To'g'ri to'rtburchakning bo'yi ${a} sm, eni ${b} sm. Perimetri necha sm?`, 2 * (a + b), 'h');
  }
  if (g === 6) {
    const t = rnd(3);
    if (t === 0) { const price = (2 + rnd(8)) * 10000, pct = [10, 20, 25, 50][rnd(4)]; return mathTyped(`Kurtka ${price} so'm edi. Narx ${pct}% arzonlashdi. Yangi narx qancha?`, price - price * pct / 100, 'h'); }
    if (t === 1) { const v = 40 + rnd(40), time = 2 + rnd(4); return mathTyped(`Poyezd ${v} km/soat tezlikda ${time} soat yurdi. Necha km yo'l bosdi?`, v * time, 'h'); }
    const avg = 3 + rnd(9), dif = 1 + rnd(3);
    return mathTyped(`${n1} 3 kunda ${avg - dif} km, ${avg} km va ${avg + dif} km yo'l yurdi. Kuniga o'rtacha necha km yurgan?`, avg, 'h');
  }
  const t = rnd(3);
  if (t === 0) { const price = (10 + rnd(20)) * 100000, pct = [10, 15, 20, 25][rnd(4)]; return mathTyped(`Telefon ${price} so'm. ${pct}% chegirma berildi. Chegirmadan keyingi narx qancha?`, price - price * pct / 100, 'h'); }
  if (t === 1) { const v = 50 + rnd(50), time = 2 + rnd(4); return mathTyped(`Mashina ${v} km/soat tezlikda ${time} soat yurdi. Yo'l uzunligi necha km?`, v * time, 'h'); }
  const price = (3 + rnd(12)) * 10000, pct = [10, 20, 25, 50][rnd(4)];
  return mathTyped(`Tovarning narxi ${price} so'm edi, ${pct}% oshdi. Yangi narx qancha?`, price + price * pct / 100, 'h');
}

function mathItemByGrade(grade) {
  const g = Math.max(1, Math.min(7, grade));
  if (Math.random() < (g <= 2 ? 0.5 : 0.35)) return mathWordItem(g);
  return mathArith(g, Math.random() < 0.5);
}

function mathItem(hard) {
  if (!hard) {
    const t = rnd(3);
    if (t === 0) { const a = 12 + rnd(78), b = 12 + rnd(68); return { kind: 'type', q: `${a} + ${b} = ?`, a: String(a + b), numeric: true, d: 'm' }; }
    if (t === 1) { const a = 30 + rnd(70), b = 10 + rnd(a - 9); return { kind: 'type', q: `${a} − ${b} = ?`, a: String(a - b), numeric: true, d: 'm' }; }
    const a = 3 + rnd(10), b = 3 + rnd(10); return { kind: 'type', q: `${a} × ${b} = ?`, a: String(a * b), numeric: true, d: 'm' };
  }
  const t = rnd(3);
  if (t === 0) { const a = 4 + rnd(13), b = 3 + rnd(10), c = 2 + rnd(30); return { kind: 'type', q: `${a} × ${b} + ${c} = ?`, a: String(a * b + c), numeric: true, d: 'h' }; }
  if (t === 1) { const b = 3 + rnd(11), ans = 3 + rnd(13); return { kind: 'type', q: `${b * ans} ÷ ${b} = ?`, a: String(ans), numeric: true, d: 'h' }; }
  const a = 24 + rnd(50), b = 3 + rnd(12), c = 2 + rnd(15); return { kind: 'type', q: `${a} × ${b} − ${c} = ?`, a: String(a * b - c), numeric: true, d: 'h' };
}

/* ===== Yangi generativ savollar (1900–2026 voqealari va faktlar) ===== */
const TIMELINE = [
  [1900, "Buyuk Britaniyada Leyboristlar partiyasi tuzildi"],
  [1901, "Buyuk Britaniya qirolichasi Viktoriya vafot etdi"],
  [1903, "aka-uka Raytlar birinchi motorli samolyotda uchdi"],
  [1905, "Eynshteyn nisbiylik nazariyasini e'lon qildi"],
  [1912, "«Titanik» kemasi cho'kdi"],
  [1914, "Birinchi jahon urushi boshlandi"],
  [1917, "Rossiyada Oktyabr inqilobi bo'ldi"],
  [1918, "Birinchi jahon urushi tugadi"],
  [1919, "Versal tinchlik shartnomasi imzolandi"],
  [1922, "SSSR tuzildi"],
  [1924, "O'zbekiston SSR tashkil etildi"],
  [1929, "jahon iqtisodiy inqirozi (Buyuk depressiya) boshlandi"],
  [1933, "Germaniyada Gitler hokimiyatga keldi"],
  [1936, "Berlinda Olimpiada o'yinlari bo'lib o'tdi"],
  [1939, "Ikkinchi jahon urushi boshlandi"],
  [1941, "Germaniya SSSRga hujum qildi"],
  [1945, "Ikkinchi jahon urushi tugadi va BMT tuzildi"],
  [1947, "Hindiston mustaqillikka erishdi"],
  [1949, "NATO tashkil etildi"],
  [1953, "Iosif Stalin vafot etdi"],
  [1957, "birinchi sun'iy yo'ldosh «Sputnik-1» uchirildi"],
  [1961, "Yuriy Gagarin kosmosga birinchi bo'lib uchdi"],
  [1963, "AQSh prezidenti Jon Kennedi otib o'ldirildi"],
  [1966, "Toshkentda kuchli zilzila bo'ldi"],
  [1969, "«Apollon-11» ekipaji Oyga qo'ndi"],
  [1979, "SSSR Afg'onistonga qo'shin kiritdi"],
  [1980, "Moskvada Olimpiada o'yinlari bo'lib o'tdi"],
  [1986, "Chernobil AESda halokat yuz berdi"],
  [1989, "Berlin devori buzildi"],
  [1990, "O'zbekiston davlat suvereniteti to'g'risida deklaratsiya qabul qilindi"],
  [1991, "O'zbekiston mustaqillikka erishdi va SSSR tugatildi"],
  [1992, "O'zbekiston Respublikasi Konstitutsiyasi qabul qilindi"],
  [1994, "O'zbekistonda milliy so'm muomalaga kiritildi"],
  [1999, "yevro rasmiy valyuta sifatida joriy etildi"],
  [2000, "Sidneyda Olimpiada o'yinlari bo'lib o'tdi"],
  [2001, "AQShda 11-sentabr terror xurujlari sodir bo'ldi"],
  [2004, "Afinada Olimpiada o'yinlari bo'lib o'tdi"],
  [2008, "Pekinda Olimpiada o'yinlari bo'lib o'tdi"],
  [2012, "Londonda Olimpiada o'yinlari bo'lib o'tdi"],
  [2014, "Sochida qishki Olimpiada o'yinlari bo'lib o'tdi"],
  [2016, "Rio-de-Janeyroda Olimpiada o'yinlari bo'lib o'tdi va Islom Karimov vafot etdi"],
  [2018, "Rossiyada futbol bo'yicha jahon chempionati bo'lib o'tdi"],
  [2020, "COVID-19 pandemiyasi boshlandi"],
  [2021, "Tokioda Olimpiada o'yinlari bo'lib o'tdi"],
  [2022, "Qatarda futbol bo'yicha jahon chempionati bo'lib o'tdi"],
  [2023, "Turkiyada kuchli zilzilalar sodir bo'ldi"],
  [2024, "Parijda Olimpiada o'yinlari bo'lib o'tdi"],
  [2025, "Donald Tramp ikkinchi marta AQSh prezidenti bo'ldi"],
  [2026, "AQSh, Kanada va Meksikada futbol bo'yicha jahon chempionati bo'lib o'tdi"]
];

const UNITS = [
  ['kilometr', 'metr', 1000], ['metr', 'santimetr', 100], ['kilogramm', 'gramm', 1000],
  ['soat', 'minut', 60], ['minut', 'sekund', 60], ['sutka', 'soat', 24],
  ['litr', 'millilitr', 1000], ['tonna', 'kilogramm', 1000]
];

const ELEMENTS = [
  ['H', 'vodorod'], ['O', 'kislorod'], ['C', 'uglerod'], ['N', 'azot'], ['Na', 'natriy'],
  ['Fe', 'temir'], ['Cu', 'mis'], ['Au', 'oltin'], ['Ag', 'kumush'], ['Ca', 'kaltsiy'],
  ['K', 'kaliy'], ['Mg', 'magniy'], ['Cl', 'xlor'], ['Zn', 'rux'], ['Pb', "qo'rg'oshin"],
  ['Hg', 'simob'], ['Al', 'alyuminiy'], ['Si', 'kremniy'], ['S', 'oltingugurt'], ['P', 'fosfor']
];

const ORGANS = [
  ['yurak', 'qonni tanaga haydaydi'], ["o'pka", 'nafas olishni ta\'minlaydi'],
  ['buyrak', 'qonni tozalaydi va siydik hosil qiladi'], ['jigar', "o't ishlab chiqaradi"],
  ['miya', 'tanani boshqaradi'], ['oshqozon', 'ovqatni hazm qiladi'],
  ['teri', 'tanani tashqi ta\x27sirlardan himoya qiladi'], ['suyak', 'tayanch bo\x27lib xizmat qiladi'],
  ['ingichka ichak', 'ozuqani so\x27rib oladi'], ['tish', 'ovqatni maydalaydi']
];

const CAPITALS = [
  ["O'zbekiston", 'Toshkent'], ["Qozog'iston", 'Astana'], ["Qirg'iziston", 'Bishkek'],
  ['Tojikiston', 'Dushanbe'], ['Turkmaniston', 'Ashxobod'], ['Turkiya', 'Ankara'],
  ['Rossiya', 'Moskva'], ['Xitoy', 'Pekin'], ['Yaponiya', 'Tokio'], ['Hindiston', 'Nyu-Delhi'],
  ['Fransiya', 'Parij'], ['Germaniya', 'Berlin'], ['Italiya', 'Rim'], ['Buyuk Britaniya', 'London'],
  ['AQSh', 'Vashington'], ['Misr', 'Qohira'], ['Kanada', 'Ottava'], ['Ispaniya', 'Madrid'],
  ['Koreya Respublikasi', 'Seul'], ['Braziliya', 'Braziliya']
];

const WORD_CLASSES = {
  'ot': ['kitob', 'maktab', 'daraxt', 'suv', 'bola', 'shahar', 'non', 'gul'],
  "fe'l": ['yugurdi', "o'qidi", 'yozdi', 'keldi', 'ketdi', 'ishladi', 'kuyladi'],
  'sifat': ['chiroyli', 'katta', 'qizil', 'shirin', 'baland', 'yaxshi', 'yangi'],
  'son': ['besh', "o'n", 'yigirma', 'yuz', 'ming', 'birinchi', 'uchinchi'],
  'olmosh': ['men', 'sen', 'u', 'biz', 'siz', 'ular', 'bu'],
  'ravish': ['tez', 'sekin', 'bugun', 'hozir', 'ertaga']
};

const BOOKS = [
  ["«O'tkan kunlar»", 'Abdulla Qodiriy'],
  ['«Mehrobdan chayon»', 'Abdulla Qodiriy'],
  ['«Kecha va kunduz»', "Cho'lpon"],
  ['«Xamsa»', 'Alisher Navoiy'],
  ['«Boburnoma»', 'Zahiriddin Muhammad Bobur'],
  ["«Qutadg'u bilig»", 'Yusuf Xos Hojib'],
  ["«Devonu lug'otit-turk»", 'Mahmud Koshg\'ariy'],
  ['«Sarob»', 'Abdulla Qahhor'],
  ['«Sinchalak»', 'Abdulla Qahhor'],
  ['«Shum bola»', "G'afur G'ulom"],
  ['«Yulduzli tunlar»', 'Pirimqul Qodirov'],
  ['«Ruhlar isyoni»', 'Erkin Vohidov']
];

const RU_WORDS = [
  ['книга', 'kitob'], ['вода', 'suv'], ['дом', 'uy'], ['школа', 'maktab'],
  ['хлеб', 'non'], ['яблоко', 'olma'], ['солнце', 'quyosh'], ['цветок', 'gul'],
  ['машина', 'mashina'], ['кошка', 'mushuk'], ['собака', 'it'], ['ручка', 'ruchka'],
  ['стол', 'stol'], ['окно', 'deraza'], ['дверь', 'eshik'], ['город', 'shahar']
];

const SPORT_Q = [
  ["Futbol jamoasida maydonda nechta o'yinchi bo'ladi?", '11'],
  ["Basketbol jamoasida maydonda nechta o'yinchi bo'ladi?", '5'],
  ["Voleybol jamoasida maydonda nechta o'yinchi bo'ladi?", '6'],
  ["Gandbol jamoasida maydonda nechta o'yinchi bo'ladi?", '7'],
  ["Regbi jamoasida maydonda nechta o'yinchi bo'ladi?", '15'],
  ["Xokkey jamoasida maydonda nechta o'yinchi bo'ladi?", '6'],
  ["Futbol o'yini necha daqiqa davom etadi?", '90'],
  ["Yozgi Olimpiada o'yinlari necha yilda bir o'tkaziladi?", '4']
];

function pick4(correct, pool) {
  const set = new Set([String(correct)]);
  for (const v of shuffle(pool.slice())) {
    if (set.size >= 4) break;
    set.add(String(v));
  }
  return shuffle(Array.from(set));
}

function timelineYear() {
  const ev = TIMELINE[rnd(TIMELINE.length)];
  const years = TIMELINE.map(e => String(e[0]));
  return { q: `${ev[1]} — qaysi yilda sodir bo'lgan?`, a: String(ev[0]), opts: pick4(String(ev[0]), years), d: 'm' };
}

function timelineEvent() {
  const ev = TIMELINE[rnd(TIMELINE.length)];
  const evs = TIMELINE.filter(e => e[0] !== ev[0]).map(e => e[1]);
  return { q: `${ev[0]} yilda qanday muhim voqea sodir bo'ldi?`, a: ev[1], opts: pick4(ev[1], evs), d: 'h' };
}

function unitQ() {
  const u = UNITS[rnd(UNITS.length)];
  const n = 2 + rnd(9);
  const ans = n * u[2];
  return {
    q: `${n} ${u[0]} necha ${u[1]}?`, a: String(ans),
    opts: pick4(String(ans), [ans + u[2], ans - u[2], ans * 2, ans + u[2] * 2].map(String)), d: 'm'
  };
}

function physicsQ() {
  const t = rnd(3);
  if (t === 0) {
    const v = 20 + rnd(80), tt = 2 + rnd(6), ans = v * tt;
    return {
      q: `Tezlik ${v} km/soat, vaqt ${tt} soat. Bosib o'tilgan masofa necha km?`, a: String(ans),
      opts: pick4(String(ans), [ans + v, ans - v, ans + tt, ans * 2].map(String)), d: 'm'
    };
  }
  if (t === 1) {
    const m = 2 + rnd(8), a = 2 + rnd(6), ans = m * a;
    return {
      q: `Massasi ${m} kg jismga ${a} m/s² tezlanish berildi. Ta'sir etgan kuch necha N?`, a: String(ans),
      opts: pick4(String(ans), [ans + m, ans - m, ans + a, ans * 2].map(String)), d: 'h'
    };
  }
  const m = 1 + rnd(9), ans = m * 10;
  return {
    q: `Massasi ${m} kg jismning og'irlik kuchi necha N? (g = 10 m/s²)`, a: String(ans),
    opts: pick4(String(ans), [ans + 10, ans - 10, ans + m, m * 9].map(String)), d: 'h'
  };
}

function chemQ() {
  const e = ELEMENTS[rnd(ELEMENTS.length)];
  if (Math.random() < 0.5) {
    return { q: `${e[0]} — qaysi kimyoviy element?`, a: e[1], opts: pick4(e[1], ELEMENTS.filter(x => x[1] !== e[1]).map(x => x[1])), d: 'm' };
  }
  return { q: `«${e[1]}» elementining kimyoviy belgisi qanday?`, a: e[0], opts: pick4(e[0], ELEMENTS.filter(x => x[0] !== e[0]).map(x => x[0])), d: 'm' };
}

function bioQ() {
  const o = ORGANS[rnd(ORGANS.length)];
  if (Math.random() < 0.5) {
    return { q: `Qaysi organ ${o[1]}?`, a: o[0], opts: pick4(o[0], ORGANS.filter(x => x[0] !== o[0]).map(x => x[0])), d: 'm' };
  }
  return { q: `«${o[0]}» qanday vazifani bajaradi?`, a: o[1], opts: pick4(o[1], ORGANS.filter(x => x[1] !== o[1]).map(x => x[1])), d: 'm' };
}

function geoQ() {
  const c = CAPITALS[rnd(CAPITALS.length)];
  if (Math.random() < 0.5) {
    return { q: `${c[0]} poytaxti qaysi shahar?`, a: c[1], opts: pick4(c[1], CAPITALS.filter(x => x[1] !== c[1]).map(x => x[1])), d: 'm' };
  }
  return { q: `${c[1]} shahri qaysi davlatning poytaxti?`, a: c[0], opts: pick4(c[0], CAPITALS.filter(x => x[0] !== c[0]).map(x => x[0])), d: 'm' };
}

function onaQ() {
  const keys = Object.keys(WORD_CLASSES);
  const cls = keys[rnd(keys.length)];
  const w = WORD_CLASSES[cls][rnd(WORD_CLASSES[cls].length)];
  return { q: `«${w}» so'zi qaysi so'z turkumiga kiradi?`, a: cls, opts: pick4(cls, keys.filter(k => k !== cls)), d: 'm' };
}

function litQ() {
  const b = BOOKS[rnd(BOOKS.length)];
  return { q: `${b[0]} asarining muallifi kim?`, a: b[1], opts: pick4(b[1], BOOKS.filter(x => x[1] !== b[1]).map(x => x[1])), d: 'h' };
}

function infoQ() {
  if (Math.random() < 0.4) {
    const t = rnd(3);
    const q = t === 0 ? '1 kilobayt necha bayt?' : t === 1 ? '1 megabayt necha kilobayt?' : '1 bayt necha bit?';
    const a = t === 2 ? '8' : '1024';
    return { q: q, a: a, opts: pick4(a, t === 2 ? ['4', '16', '32', '2'] : ['1000', '512', '2048', '100']), d: 'm' };
  }
  const n = 5 + rnd(28);
  const bin = n.toString(2);
  return {
    q: `${n} sonini ikkilik sanoq sistemasida yozing`, a: bin,
    opts: pick4(bin, [n + 1, n - 1, n + 2, n - 2].filter(x => x > 0).map(x => x.toString(2))), d: 'h'
  };
}

function rusQ() {
  const w = RU_WORDS[rnd(RU_WORDS.length)];
  if (Math.random() < 0.5) {
    return { q: `«${w[0]}» so'zining o'zbekcha tarjimasi?`, a: w[1], opts: pick4(w[1], RU_WORDS.filter(x => x[1] !== w[1]).map(x => x[1])), d: 'm' };
  }
  return { q: `«${w[1]}» so'zi ruschada qanday yoziladi?`, a: w[0], opts: pick4(w[0], RU_WORDS.filter(x => x[0] !== w[0]).map(x => x[0])), d: 'm' };
}

function sportQ() {
  const q = SPORT_Q[rnd(SPORT_Q.length)];
  return {
    q: q[0], a: q[1],
    opts: pick4(q[1], ['2', '3', '4', '5', '6', '7', '9', '10', '11', '15', '20', '45', '60', '90', '120'].filter(x => x !== q[1])),
    d: 'm'
  };
}

const PLANETS = ['Merkuriy', 'Venera', 'Yer', 'Mars', 'Yupiter', 'Saturn', 'Uran', 'Neptun'];

function astroQ() {
  const t = rnd(3);
  if (t === 0) {
    const i = rnd(8), ans = String(i + 1);
    return {
      q: `Quyoshdan sanaganda ${PLANETS[i]} necha o'rinda turadi?`, a: ans,
      opts: pick4(ans, ['1', '2', '3', '4', '5', '6', '7', '8'].filter(x => x !== ans)), d: i < 4 ? 'm' : 'h'
    };
  }
  if (t === 1) {
    const i = 1 + rnd(7), cur = PLANETS[i];
    return {
      q: `${PLANETS[i - 1]} sayyorasidan keyin qaysi sayyora keladi?`, a: cur,
      opts: pick4(cur, PLANETS.filter(p => p !== cur)), d: 'm'
    };
  }
  const facts = [
    ['Quyosh tizimida nechta sayyora bor?', '8', ['7', '9', '6', '10']],
    ["Yerning tabiiy yo'ldoshi qaysi?", 'Oy', ['Quyosh', 'Mars', 'Fobos', 'Titan']],
    ['Quyosh tizimidagi eng katta sayyora?', 'Yupiter', ['Saturn', 'Yer', 'Neptun', 'Uran']],
    ['Quyosh tizimidagi eng issiq sayyora?', 'Venera', ['Merkuriy', 'Mars', 'Yer', 'Yupiter']],
    ["Kosmosga birinchi bo'lib uchgan inson?", 'Yuriy Gagarin', ['Nil Armstrong', 'German Titov', 'Valentina Tereshkova', 'Alan Shepard']]
  ];
  const f = facts[rnd(facts.length)];
  return { q: f[0], a: f[1], opts: pick4(f[1], f[2]), d: 'h' };
}

function iqtisodPct() {
  const amt = (1 + rnd(9)) * 10000, pct = [10, 20, 25, 50][rnd(4)], ans = amt * pct / 100;
  return {
    q: `${amt} so'mning ${pct} foizi qancha?`, a: String(ans),
    opts: pick4(String(ans), [ans * 2, ans / 2, amt - ans, ans + 1000].map(x => String(Math.round(x)))), d: 'h'
  };
}

function iqtisodQ() {
  const t = rnd(3);
  if (t === 0) {
    const price = (2 + rnd(9)) * 500, qty = 2 + rnd(5), ans = price * qty;
    return {
      q: `1 ta daftar ${price} so'm. ${qty} ta daftar qancha so'm?`, a: String(ans),
      opts: pick4(String(ans), [ans + price, ans - price, ans + 500, price * (qty - 1)].map(String)), d: 'm'
    };
  }
  if (t === 1) {
    const price = (3 + rnd(10)) * 500, pay = 10000, qty = Math.max(1, Math.floor(pay / price));
    const change = pay - price * qty;
    if (change <= 0) return iqtisodPct();
    return {
      q: `Kitob ${price} so'm. ${qty} ta oldingiz va ${pay} so'm to'ladingiz. Qancha qaytim olasiz?`, a: String(change),
      opts: pick4(String(change), [change + price, change - 500, change + 1000, price].map(String)), d: 'h'
    };
  }
  return iqtisodPct();
}

const ECO_Q = [
  ["Qaysi chiqindini qayta ishlash mumkin?", "qog'oz", ['ovqat qoldig\'i', 'barg', 'tuproq', 'chang']],
  ['Qaysi energiya manbai eng toza?', 'quyosh energiyasi', ["ko'mir", 'neft', 'benzin', 'tabiiy gaz']],
  ["Suvni tejash uchun nima qilamiz?", "jo'mrakni bekityopamiz", ['suvni to\'kamiz', 'uzoq yuvamiz', 'suvni ko\'paytiramiz', 'quduq qazamiz']],
  ['Havoni asosan nima ifloslantiradi?', 'transport gazi', ['daraxtlar', "yomg'ir", 'shamol', 'barglar']],
  ['Daraxtlar bizga nima beradi?', 'kislorod', ['tutun', 'gaz', 'qum', 'chang']],
  ["Plastik tabiatda qancha vaqtda parchalanadi?", 'yuzlab yil', ['bir kunda', 'bir haftada', 'bir oyda', 'bir yilda']],
  ["Qayta ishlash belgisi qanday?", '♻️', ['🚫', '⚠️', '❌', '🔴']],
  ['Ozon qatlami nimadan himoya qiladi?', 'ultrabinafsha nurlardan', ['sovuqdan', 'shamoldan', "yomg'irdan", 'qordan']]
];

function ekoQ() {
  const q = ECO_Q[rnd(ECO_Q.length)];
  return { q: q[0], a: q[1], opts: pick4(q[1], q[2]), d: Math.random() < 0.5 ? 'm' : 'h' };
}

function geoShapeQ() {
  const r = Math.random();
  if (r < 0.4) {
    const a = 3 + rnd(9), b = 3 + rnd(9);
    if (Math.random() < 0.5) {
      const ans = a * b;
      return { q: `To'g'ri to'rtburchak tomonlari ${a} va ${b}. Yuzi qancha?`, a: String(ans), opts: pick4(String(ans), [a + b, 2 * (a + b), ans + a, ans - b, ans + b, ans + 2]), d: Math.random() < 0.5 ? 'm' : 'h' };
    }
    const ans = 2 * (a + b);
    return { q: `To'g'ri to'rtburchak tomonlari ${a} va ${b}. Perimetri qancha?`, a: String(ans), opts: pick4(String(ans), [a * b, a + b, ans + 2, ans - 2, 4 * a, 2 * a + b]), d: 'm' };
  }
  if (r < 0.7) {
    const a = 2 + rnd(10);
    const ans = 4 * a;
    return { q: `Kvadrat tomoni ${a} sm. Perimetri qancha?`, a: ans + ' sm', opts: pick4(ans + ' sm', [a * a + ' sm', 2 * a + ' sm', a + ' sm', (ans + 4) + ' sm', (ans - 4) + ' sm']), d: 'm' };
  }
  const base = 4 + rnd(12), h = 2 + 2 * rnd(5);
  const ans = base * h / 2;
  return { q: `Uchburchak asosi ${base}, balandligi ${h}. Yuzi qancha?`, a: String(ans), opts: pick4(String(ans), [base * h, base + h, ans + 2, ans + 4, ans - 2, ans - 4]), d: 'h' };
}

function musiqaQ() {
  if (Math.random() < 0.5) {
    const NOTES = ['do', 're', 'mi', 'fa', 'sol', 'lya', 'si'];
    const i = rnd(NOTES.length);
    const next = NOTES[(i + 1) % NOTES.length];
    return { q: `«${NOTES[i]}» notasidan keyin qaysi nota keladi?`, a: next, opts: pick4(next, NOTES.filter((_, j) => j !== i)), d: 'h' };
  }
  const GROUPS = {
    torli: ['gitara', 'skripka', 'dutor', 'ud', 'arfa', 'violonchel'],
    urma: ['baraban', 'doira', "nog'ora", 'buben', 'litavra'],
    puflama: ['truba', 'fleyta', 'klarnet', 'saksafon', 'surnay'],
    klavishli: ['pianino', 'royal', 'akkordeon', 'organ']
  };
  const keys = Object.keys(GROUPS);
  const g = keys[rnd(keys.length)];
  const ins = GROUPS[g][rnd(GROUPS[g].length)];
  return { q: `«${ins}» qanday asbob?`, a: g, opts: shuffle(keys.slice()), d: 'm' };
}

function sanatQ() {
  const MIX = [
    ['qizil', "ko'k", 'binafsha'],
    ['sariq', "ko'k", 'yashil'],
    ['qizil', 'sariq', "to'q sariq"],
    ['oq', 'qora', 'kulrang']
  ];
  const m = MIX[rnd(MIX.length)];
  const pool = ['binafsha', 'yashil', "to'q sariq", 'kulrang', 'jigarrang', 'pushti', 'sariq', "ko'k", 'qizil'];
  return { q: `«${m[0]}» va «${m[1]}» ranglar aralashsa qanday rang hosil bo'ladi?`, a: m[2], opts: pick4(m[2], pool), d: Math.random() < 0.5 ? 'm' : 'h' };
}

const XAVF_Q = [
  ['Kuchli parol qanday bo‘ladi?', 'uzun va aralash belgili', ['faqat ism', 'faqat 4 raqam', 'tug‘ilgan kun']],
  ['Parolni kimga aytish mumkin?', 'hech kimga', ['do‘stga', 'sotuvchiga', 'chatda']],
  ['Shubhali havolani bosish kerakmi?', "yo'q, ehtiyot bo‘lish kerak", ['ha, albatta', 'faqat kechqurun', 'faqat telefondan']],
  ['Fishing nima?', "soxta sayt orqali ma'lumot o‘g‘irlash", ['baliq ovi', 'tez internet', 'yangi o‘yin']],
  ['Ikki bosqichli himoya nima beradi?', 'qo‘shimcha xavfsizlik', ['tezroq internet', 'katta ekran', 'bepul o‘yin']],
  ['Antivirus nima qiladi?', 'zararli dasturlardan himoya qiladi', ['ovoz chiqaradi', 'batareyani to‘ldiradi', 'internetni tezlashtiradi']],
  ['Notanish odamga SMS kodni aytish?', 'mumkin emas', ['mumkin', 'faqat qarindoshga', 'faqat kunduzi']],
  ['Parolni qayerda saqlash xavfsiz?', 'ishonchli parol menejerida', ['chatda', 'stol ustida', 'hamma ko‘radigan joyda']],
  ['Onlayn bezorilik bo‘lsa?', 'kattalarga aytish', ['javoban haqorat', 'jim turish', 'akkauntni birovga berish']],
  ['Ochiq Wi-Fi da bank ilovasi?', 'xavfli', ['xavfsiz', 'majburiy', 'foydali']]
];

function moliyaviyQ() {
  const t = rnd(4);
  if (t === 0) {
    const amt = (1 + rnd(12)) * 10000, pct = [10, 20, 25, 50][rnd(4)], ans = amt * pct / 100;
    return {
      q: `${amt} so'mning ${pct} foizi qancha?`, a: String(ans),
      opts: pick4(String(ans), [ans * 2, ans / 2, amt - ans, ans + 1000].map(x => String(Math.round(x)))), d: 'h'
    };
  }
  if (t === 1) {
    const price = (2 + rnd(10)) * 10000, pct = [10, 20, 25, 50][rnd(4)];
    const ans = price - price * pct / 100;
    return {
      q: `Mahsulot ${price} so'm. ${pct}% chegirma berildi. Yangi narx qancha?`, a: String(ans),
      opts: pick4(String(ans), [price + price * pct / 100, price, ans + 5000, ans - 5000].map(x => String(Math.round(x)))), d: 'h'
    };
  }
  if (t === 2) {
    const m = (1 + rnd(9)) * 10000, months = 2 + rnd(6), ans = m * months;
    return {
      q: `Har oy ${m} so'm tejasa, ${months} oyda qancha jamg'arma bo'ladi?`, a: String(ans),
      opts: pick4(String(ans), [m + months, ans + m, ans - m, m * 2].map(String)), d: 'm'
    };
  }
  const d = (4 + rnd(12)) * 10000, c = (1 + rnd(3)) * 10000, ans = d - c;
  return {
    q: `Daromad ${d} so'm, xarajat ${c} so'm. Foyda qancha?`, a: String(ans),
    opts: pick4(String(ans), [d + c, c, d, ans + 5000].map(String)), d: 'm'
  };
}

function xavfsizlikQ() {
  const q = XAVF_Q[rnd(XAVF_Q.length)];
  return { q: q[0], a: q[1], opts: pick4(q[1], q[2]), d: Math.random() < 0.5 ? 'm' : 'h' };
}

function tadbirkorQ() {
  const t = rnd(3);
  if (t === 0) {
    const cost = (2 + rnd(8)) * 1000, price = cost + (1 + rnd(8)) * 1000, ans = price - cost;
    return {
      q: `Tannarx ${cost} so'm, sotish narxi ${price} so'm. Foyda qancha?`, a: String(ans),
      opts: pick4(String(ans), [price + cost, cost, price, ans + 1000].map(String)), d: 'm'
    };
  }
  if (t === 1) {
    const qty = 3 + rnd(10), price = (2 + rnd(12)) * 500, ans = qty * price;
    return {
      q: `${qty} ta mahsulot ${price} so'mdan sotildi. Daromad qancha?`, a: String(ans),
      opts: pick4(String(ans), [ans + price, ans - price, qty + price, ans + 500].map(String)), d: 'm'
    };
  }
  const d = (5 + rnd(10)) * 10000, c = (1 + rnd(4)) * 10000, ans = d - c;
  return {
    q: `Daromad ${d} so'm, xarajat ${c} so'm. Foyda qancha?`, a: String(ans),
    opts: pick4(String(ans), [d + c, d, c, ans - 5000].map(String)), d: 'h'
  };
}

function mantiqQ() {
  const t = rnd(3);
  if (t === 0) {
    const a = 1 + rnd(9), d = 2 + rnd(8);
    const seq = [a, a + d, a + 2 * d, a + 3 * d], ans = a + 4 * d;
    return { q: seq.join(', ') + ', ... keyingi son?', a: String(ans), opts: pick4(String(ans), [ans + d, ans - d, ans + 1, a + 5 * d].map(String)), d: 'm' };
  }
  if (t === 1) {
    const a = 1 + rnd(3), r = 2 + rnd(2);
    const seq = [a, a * r, a * r * r], ans = a * r * r * r;
    return { q: seq.join(', ') + ', ... keyingi son?', a: String(ans), opts: pick4(String(ans), [ans * r, ans - 1, ans + r, a * r].map(String)), d: 'h' };
  }
  const n = 1 + rnd(4);
  const seq = [n * n, (n + 1) * (n + 1), (n + 2) * (n + 2)], ans = (n + 3) * (n + 3);
  return { q: seq.join(', ') + ', ... keyingi son?', a: String(ans), opts: pick4(String(ans), [ans + 2, ans - 2, ans + 1, (n + 4) * (n + 4)].map(String)), d: 'h' };
}

function tibbiyotQ() {
  const t = rnd(3);
  if (t === 0) {
    const w = 25 + rnd(55), ans = (w * 0.03).toFixed(1) + ' litr';
    return { q: `Tana vazni ${w} kg. Har kg ga 30 ml hisobida kuniga qancha suv kerak?`, a: ans, opts: pick4(ans, [(w * 0.01).toFixed(1) + ' litr', (w * 0.05).toFixed(1) + ' litr', (w * 0.1).toFixed(1) + ' litr', (w * 0.02).toFixed(1) + ' litr']), d: 'h' };
  }
  if (t === 1) {
    const bpm = 60 + rnd(40), ans = String(bpm * 60);
    return { q: `Yurak daqiqada ${bpm} marta ursa, 1 soatda necha marta uradi?`, a: ans, opts: pick4(ans, [bpm * 30, bpm * 100, bpm * 60 + 60, bpm * 50].map(String)), d: 'm' };
  }
  const h = 6 + rnd(5), ans = String(h * 7);
  return { q: `Har kuni ${h} soat uxlasa, 7 kunda jami necha soat uxlaydi?`, a: ans, opts: pick4(ans, [h * 6, h * 8, h * 5, h * 7 + 7].map(String)), d: 'm' };
}

function qishloqQ() {
  const t = rnd(3);
  if (t === 0) {
    const per = 2 + rnd(6), ha = 2 + rnd(8), ans = per * ha;
    return { q: `1 gektardan ${per} tonna hosil olindi. ${ha} gektardan qancha hosil olinadi?`, a: ans + ' tonna', opts: pick4(ans + ' tonna', [per + ha + ' tonna', ans + per + ' tonna', ans - per + ' tonna', per * (ha + 1) + ' tonna']), d: 'm' };
  }
  if (t === 1) {
    const cows = 2 + rnd(6), lit = 10 + rnd(10), days = 2 + rnd(4), ans = cows * lit * days;
    return { q: `Bir sigir kuniga ${lit} litr sut beradi. ${cows} sigir ${days} kunda qancha sut beradi?`, a: ans + ' litr', opts: pick4(ans + ' litr', [cows * lit + ' litr', ans + lit + ' litr', ans - cows + ' litr', cows * days + ' litr']), d: 'h' };
  }
  const rate = 1 + rnd(3), ha = 3 + rnd(8), ans = ha / rate;
  const ansStr = Number.isInteger(ans) ? ans + ' soat' : Math.ceil(ans) + ' soat';
  return { q: `Traktor 1 soatda ${rate} gektar haydaydi. ${ha} gektarni necha soatda haydaydi?`, a: ansStr, opts: pick4(ansStr, [ha + rate + ' soat', rate + ' soat', ha * rate + ' soat', (ha - rate) + ' soat']), d: 'h' };
}

const TEX_Q = [
  ['Yog‘ochni kesish uchun qaysi asbob ishlatiladi?', 'arra', ['bolg‘a', 'tornavida', 'ombur']],
  ['Mixni qoqish uchun nima kerak?', 'bolg‘a', ['arra', 'ruletka', 'igna']],
  ['Vintni burab mahkamlash uchun qaysi asbob?', 'tornavida', ['bolg‘a', 'arra', 'mix']],
  ['Uzunlikni o‘lchash uchun nima ishlatiladi?', 'ruletka', ['bolg‘a', 'gayka', 'mix']],
  ['Gaykani burab tortish uchun nima kerak?', 'ombur', ['arra', 'tornavida', 'ruletka']],
  ['Matoni tikish uchun nima ishlatiladi?', 'igna va ip', ['bolg‘a', 'arra', 'ombur']],
  ['Elektr simini ulashda ehtiyot bo‘lish kerak, chunki...', 'tok urishi mumkin', ['sovuq bo‘ladi', 'shovqin chiqadi', 'rang o‘zgaradi']],
  ['Asboblarni ishlatgandan keyin qayerda saqlash kerak?', 'asboblar qutisida', ['pol ustida', 'karavotda', 'tomda']],
  ['Qog‘ozni kesish uchun nima ishlatiladi?', 'qaychi', ['bolg‘a', 'ombur', 'ruletka']],
  ['Ish paytida ko‘zni himoya qilish uchun nima taqiladi?', 'himoya ko‘zoynagi', ['shlyapa', 'qo‘lqop', 'ro‘mol']]
];
function texnoQ() {
  const q = TEX_Q[rnd(TEX_Q.length)];
  return { q: q[0], a: q[1], opts: pick4(q[1], q[2]), d: Math.random() < 0.5 ? 'm' : 'h' };
}

const HUQ_Q = [
  ['O‘zbekistonning asosiy qonuni qanday ataladi?', 'Konstitutsiya', ['Farmon', 'Nizom', 'Buyruq']],
  ['O‘zbekiston mustaqillikka qaysi yilda erishdi?', '1991', ['1989', '1990', '1992']],
  ['Har bir bolaning eng muhim huquqi?', 'ta’lim olish', ['ishlash', 'haydash', 'savdo qilish']],
  ['Qonun oldida hamma...', 'teng', ['har xil', 'kattaroq', 'kichikroq']],
  ['Bolani mehnatga majburlash...', 'taqiqlangan', ['ruxsat etilgan', 'majburiy', 'foydali']],
  ['O‘z fikrini bildirish — bu...', 'huquq', ['majburiyat', 'taqiq', 'soliq']],
  ['Maktabda o‘qish — bu bolaning...', 'huquqi va majburiyati', ['faqat jazosi', 'faqat sovg‘asi', 'taqiqi']],
  ['Birovning narsasini ruxsatsiz olish...', 'qonunbuzarlik', ['odat', 'yaxshilik', 'sovg‘a']],
  ['Sud qarori nimaga asoslanadi?', 'qonunga', ['tasodifga', 'kuchga', 'boylikka']],
  ['Pasport necha yoshda olinadi (O‘zbekistonda)?', '16 yoshda', ['10 yoshda', '25 yoshda', '30 yoshda']]
];
function huquqQ() {
  const q = HUQ_Q[rnd(HUQ_Q.length)];
  return { q: q[0], a: q[1], opts: pick4(q[1], q[2]), d: Math.random() < 0.5 ? 'm' : 'h' };
}

function extraItem(s) {
  if (s.id === 'tarix') return Math.random() < 0.5 ? timelineYear() : timelineEvent();
  if (s.id === 'fizika') return Math.random() < 0.5 ? unitQ() : physicsQ();
  if (s.id === 'kimyo') return chemQ();
  if (s.id === 'bio') return bioQ();
  if (s.id === 'geo') return geoQ();
  if (s.id === 'ona') return onaQ();
  if (s.id === 'adabiyot') return litQ();
  if (s.id === 'info') return infoQ();
  if (s.id === 'rus') return rusQ();
  if (s.id === 'jismoniy') return sportQ();
  if (s.id === 'astro') return astroQ();
  if (s.id === 'iqtisod') return iqtisodQ();
  if (s.id === 'eko') return ekoQ();
  if (s.id === 'geom') return geoShapeQ();
  if (s.id === 'musiqa') return musiqaQ();
  if (s.id === 'sanat') return sanatQ();
  if (s.id === 'moliyaviy') return moliyaviyQ();
  if (s.id === 'xavfsizlik') return xavfsizlikQ();
  if (s.id === 'tadbirkor') return tadbirkorQ();
  if (s.id === 'mantiq') return mantiqQ();
  if (s.id === 'tibbiyot') return tibbiyotQ();
  if (s.id === 'qishloq') return qishloqQ();
  if (s.id === 'texno') return texnoQ();
  if (s.id === 'huquq') return huquqQ();
  return null;
}

function buildTasks(s) {
  if (s.id === 'en') {
    const tasks = [];
    const pool = shuffle(EN_WORDS.slice());
    for (let i = 0; i < 10; i++) {
      const useOpp = Math.random() < 0.2;
      if (useOpp) {
        const [w1, w2] = OPPOSITES[rnd(OPPOSITES.length)];
        const flip = Math.random() < 0.5;
        const word = flip ? w2 : w1, ans = flip ? w1 : w2;
        const opts = shuffle([ans].concat(shuffle(EN_WORDS.filter(x => x[0] !== ans && x[0] !== word)).slice(0, 3).map(x => x[0])));
        tasks.push({ kind: 'mc', q: '“' + word + '” so\'zining teskarisi?', a: ans, opts: opts, d: 'h' });
      } else {
        const w = pool[i % pool.length];
        const others = shuffle(EN_WORDS.filter(x => x[0] !== w[0]));
        if (Math.random() < 0.5) {
          tasks.push({ kind: 'mc', q: '“' + w[0] + '” so\'zining tarjimasi?', a: w[1], opts: shuffle([w[1]].concat(others.slice(0, 3).map(x => x[1]))), d: w[2] });
        } else {
          tasks.push({ kind: 'mc', q: '“' + w[1] + '” — inglizchada?', a: w[0], opts: shuffle([w[0]].concat(others.slice(0, 3).map(x => x[0]))), d: w[2] });
        }
      }
    }
    return tasks;
  }
  if (s.id === 'math') {
    const out = [], g = mathGrade();
    for (let i = 0; i < 10; i++) out.push(mathItemByGrade(g));
    return out;
  }
  const bank = BANK[s.id] || BANK.ona;
  const med = shuffle(bank.filter(t => t.d === 'm')).slice(0, 3);
  const hard = shuffle(bank.filter(t => t.d === 'h')).slice(0, 3);
  const out = med.concat(hard).map(t => ({ kind: 'mc', q: t.q, a: t.a, opts: shuffle(t.opts.slice()), d: t.d }));
  for (let i = 0; i < 4; i++) {
    const e = extraItem(s);
    if (e) out.push({ kind: 'mc', q: e.q, a: e.a, opts: shuffle(e.opts.slice()), d: e.d });
  }
  while (out.length < 10) {
    const t = bank[rnd(bank.length)];
    out.push({ kind: 'mc', q: t.q, a: t.a, opts: shuffle(t.opts.slice()), d: t.d });
  }
  return shuffle(out);
}

function initTasks() {
  const panel = $('#taskPanel');
  const s = subject;
  const best = LS.get('best_' + s.id, 0);
  const tasks = buildTasks(s);
  taskGame = { tasks, idx: 0, score: 0, correct: 0, streak: 0, answered: false, best, max: tasks.reduce((n, t) => n + (t.d === 'h' ? 15 : 10), 0) };

  const gradeRow = s.id === 'math'
    ? `<div class="graderow" id="gradeRow"><span>Sinf:</span>${[1, 2, 3, 4, 5, 6, 7].map(g => `<button class="gchip${mathGrade() === g ? ' on' : ''}" data-g="${g}">${g}</button>`).join('')}<small class="muted">misol va masalalar shu sinfga moslashadi</small></div>`
    : '';

  panel.innerHTML = gradeRow + `
    <div class="gamebar">
      <span class="gp">Savol <b id="tIdx">1/10</b></span>
      <span class="gp">Ball <b id="tScore">0</b></span>
      <span class="gp">Seriya <b id="tStreak">0</b></span>
      <span class="gp gbest">🏆 <b>${best}</b></span>
    </div>
    <div class="prog"><div id="tProg" class="prog-fill"></div></div>
    <div class="qcard" id="tCard"></div>`;

  if (s.id === 'math') {
    $('#gradeRow').addEventListener('click', e => {
      const b = e.target.closest('.gchip');
      if (!b) return;
      LS.set('grade', +b.dataset.g);
      sfx('tap');
      initTasks();
    });
  }

  $('#tIdx').textContent = '1/10';
  renderTask();
}

function renderTask() {
  const g = taskGame, s = subject;
  const card = $('#tCard');
  $('#tProg').style.width = Math.round((g.idx / g.tasks.length) * 100) + '%';
  if (g.idx >= g.tasks.length) { endTasks(); return; }
  const t = g.tasks[g.idx];
  g.answered = false;
  $('#tIdx').textContent = (g.idx + 1) + '/' + g.tasks.length;
  $('#tScore').textContent = g.score;
  $('#tStreak').textContent = g.streak;

  let answerHtml;
  if (t.kind === 'mc') {
    answerHtml = '<div class="opts" id="tOpts">' + t.opts.map((o, i) =>
      '<button class="opt" data-i="' + i + '"><span class="k">' + 'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>').join('') + '</div>';
  } else {
    answerHtml = '<div class="typerow"><input id="tInput" class="tinput" inputmode="' + (t.numeric ? 'numeric' : 'text') + '" placeholder="Javobni yozing..."><button class="btn primary" id="tCheck">Tekshirish</button></div>';
  }

  card.innerHTML = `
    <p class="qtext"><span class="dbadge ${t.d}">${t.d === 'h' ? '🔥 Qiyin' : '⭐ O\'rta'}</span>${esc(t.q)}</p>
    ${answerHtml}
    <div class="qres" id="tRes"></div>
    <div class="qfoot"><button class="btn primary" id="tNext" hidden>Keyingi →</button></div>`;

  if (t.kind === 'mc') {
    $('#tOpts').addEventListener('click', e => {
      const b = e.target.closest('.opt'); if (!b || g.answered) return;
      answerMC(t, b, +b.dataset.i);
    });
  } else {
    $('#tCheck').onclick = () => answerType(t);
    $('#tInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !g.answered) answerType(t); });
    $('#tInput').focus();
  }
  $('#tNext').onclick = () => { g.idx++; renderTask(); };
}

function lockAnswer(t, correctText) {
  const g = taskGame;
  g.answered = true;
  if (t.kind === 'mc') {
    $$('#tOpts .opt').forEach((b, i) => {
      b.disabled = true;
      if (t.opts[i] === t.a) b.classList.add('correct');
    });
  } else {
    $('#tInput').disabled = true;
    $('#tCheck').disabled = true;
  }
  $('#tNext').hidden = false;
  $('#tNext').textContent = g.idx === g.tasks.length - 1 ? 'Natija →' : 'Keyingi →';
}

function answerMC(t, btn, i) {
  const g = taskGame;
  const picked = t.opts[i];
  const good = picked === t.a;
  if (!good) btn.classList.add('wrong');
  lockAnswer(t, t.a);
  feedback(good, t.a);
}

function answerType(t) {
  const g = taskGame;
  const val = ($('#tInput').value || '').trim();
  if (!val) { toast('Javobni yozing'); return; }
  let good;
  if (t.numeric) good = parseFloat(val.replace(',', '.')) === parseFloat(t.a);
  else good = val.toLowerCase() === String(t.a).toLowerCase();
  lockAnswer(t, t.a);
  feedback(good, t.a);
}

function feedback(good, right) {
  const g = taskGame;
  const res = $('#tRes');
  const pts = g.tasks[g.idx].d === 'h' ? 15 : 10;
  if (good) {
    g.score += pts; g.streak++; g.correct++;
    res.className = 'qres ok show';
    res.innerHTML = '<b>✅ To\'g\'ri!</b> Barakalla! +' + pts;
    sfx('ok');
  } else {
    g.streak = 0;
    res.className = 'qres no show';
    res.innerHTML = '<b>❌ Xato!</b> To\'g\'ri javob: <b>' + esc(right) + '</b>';
    sfx('no');
  }
  $('#tScore').textContent = g.score;
  $('#tStreak').textContent = g.streak;
  $('#tProg').style.width = Math.round(((g.idx + 1) / g.tasks.length) * 100) + '%';
}

function endTasks() {
  const g = taskGame, s = subject;
  const pct = Math.round((g.score / g.max) * 100);
  const isBest = g.score > (LS.get('best_' + s.id, 0) || 0);
  if (isBest) LS.set('best_' + s.id, g.score);
  sfx(pct >= 60 ? 'win' : 'tap');
  $('#tCard').innerHTML = `
    <div class="result">
      <span class="remoji">${pct >= 90 ? '🏆' : pct >= 60 ? '🎉' : '💪'}</span>
      <h3>${pct >= 90 ? 'Ajoyib!' : pct >= 60 ? 'Yaxshi natija!' : 'Yana mashq qiling'}</h3>
      <p>To'g'ri javoblar: <b>${g.correct} / ${g.tasks.length}</b> • Ball: <b>${g.score}/${g.max}</b> (${pct}%)</p>
      ${isBest ? '<p class="newbest">🏆 Yangi rekord!</p>' : ''}
      <button class="btn primary" id="tAgain">↻ Yana o'ynash</button>
    </div>`;
  $('#tAgain').onclick = initTasks;
}

/* ================= 2. AI ustoz (Gemini + oddiy ustoz) ================= */
/* Model nomlari qotirilmaydi: kalit bilan Google'dan mavjud modellarni olamiz. */
const GEMINI_FALLBACK_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-1.5-flash'];
let geminiModels = null;

function modelRank(name) {
  const v = name.match(/gemini-(\d+)(?:\.(\d+))?/);
  const ver = v ? (+v[1]) * 10 + (+(v[2] || 0)) : 0;
  let kind = 5;
  if (/flash-lite/.test(name)) kind = 20;
  else if (/flash/.test(name)) kind = 30;
  else if (/pro/.test(name)) kind = 10;
  if (/exp|preview|thinking|image|tts|audio|embedding|aqa|veo|imagen|gemma/.test(name)) kind -= 25;
  return ver * 100 + kind;
}

async function fetchGeminiModels(key, force) {
  if (geminiModels && !force) return geminiModels;
  const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=100&key=' + encodeURIComponent(key));
  if (!res.ok) {
    const e = new Error('LIST ' + res.status); e.status = res.status;
    try { const j = await res.json(); e.detail = (j && j.error && j.error.message) || ''; } catch (_) { }
    throw e;
  }
  const data = await res.json();
  const names = (data.models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => String(m.name || '').replace(/^models\//, ''))
    .filter(n => /^gemini/.test(n) && !/embedding|aqa|imagen|veo|tts|native-audio/.test(n));
  const list = Array.from(new Set(names.sort((a, b) => modelRank(b) - modelRank(a))));
  geminiModels = list.length ? list : null;
  return geminiModels;
}

const normalise = t => String(t || '').toLowerCase()
  .replace(/[’‘`´ʻ]/g, "'").replace(/[.,!?;:()"«»…]/g, ' ').replace(/\s+/g, ' ').trim();

function answerOk(task, text) {
  const v = normalise(text);
  if (!v) return false;
  if (task.opts) {
    const letter = v.replace(/[\s).:-]/g, '');
    const idx = 'abcd'.indexOf(letter);
    if (letter.length === 1 && idx >= 0 && task.opts[idx] === task.a) return true;
  }
  if (task.numeric) {
    const n = parseFloat(v.replace(',', '.').replace(/[^0-9.\-]/g, ''));
    return !isNaN(n) && n === parseFloat(task.a);
  }
  const a = normalise(task.a);
  return v === a || (a.length > 2 && v.includes(a));
}

function taskText(t) {
  let out = (t.d === 'h' ? '🔥 Qiyin vazifa' : "⭐ O'rta vazifa") + ':\n' + t.q;
  if (t.opts) out += '\n' + t.opts.map((o, i) => 'ABCD'[i] + ') ' + o).join('   ');
  return out + '\n\nJavobini yozing.';
}

function localTask(s, st) {
  if (s.id === 'en') {
    const pool = st && st.level === 'A1' ? EN_WORDS.filter(w => w[2] === 'm') : EN_WORDS;
    const w = pool[rnd(pool.length)];
    if (Math.random() < 0.5) return { q: '“' + w[1] + '” so\'zini inglizchada qanday yozamiz?', a: w[0], d: w[2] };
    return { q: '“' + w[0] + '” so\'zining o\'zbekcha tarjimasi nima?', a: w[1], d: w[2] };
  }
  if (s.id === 'math') return mathItemByGrade(mathGrade());
  if (Math.random() < 0.5) {
    const e = extraItem(s);
    if (e) return { q: e.q, a: e.a, opts: e.opts, d: e.d };
  }
  const bank = BANK[s.id] || BANK.ona;
  return bank[rnd(bank.length)];
}

function extraLookup(s, v) {
  const stop = new Set(['nima', 'qanday', 'qachon', 'kim', 'qaysi', 'nechta', 'necha', 'bolgan', 'bolib', 'qiladi', 'uchun', 'haqida', 'edi', 'yilda', 'yil', 'deb', 'nima?']);
  const toks = v.split(' ').filter(t => t.length >= 2 && !stop.has(t));
  const wordHit = (a, b) => {
    if (a === b) return true;
    if (a.length < 3 || b.length < 3) return false;
    return a.includes(b) || b.includes(a);
  };
  const hitTxt = txt => {
    const t = normalise(txt);
    if (!t) return false;
    if (v.includes(t)) return true;
    const tToks = t.split(' ').filter(w => w.length >= 3);
    return tToks.some(w => toks.some(q => wordHit(q, w)));
  };
  if (s.id === 'tarix') {
    let best = null, bestHits = 0;
    TIMELINE.forEach(e => {
      const tToks = normalise(e[1]).split(' ').filter(w => w.length >= 4);
      let hits = 0;
      tToks.forEach(w => { if (toks.some(q => wordHit(q, w))) hits++; });
      if (v.includes(normalise(e[1]))) hits += 3;
      if (hits > bestHits) { bestHits = hits; best = e; }
    });
    if (v.includes('mustaqillik') && !v.includes('hindiston')) {
      const uz = TIMELINE.find(e => e[0] === 1991);
      if (uz) best = uz;
    }
    if (best && (bestHits >= 2 || (bestHits >= 1 && toks.length <= 2))) {
      return best[0] + "-yilda: " + best[1] + '.';
    }
  }
  if (s.id === 'geo') {
    const c = CAPITALS.find(x => hitTxt(x[0]) || hitTxt(x[1]));
    if (c) return c[0] + ' poytaxti — ' + c[1] + '.';
  }
  if (s.id === 'kimyo') {
    const e = ELEMENTS.find(x => toks.includes(normalise(x[0])) || hitTxt(x[1]));
    if (e) return e[0] + ' — ' + e[1] + '.';
  }
  if (s.id === 'bio') {
    const o = ORGANS.find(x => hitTxt(x[0]));
    if (o) return '«' + o[0] + '» ' + o[1] + '.';
  }
  if (s.id === 'adabiyot') {
    const b = BOOKS.find(x => hitTxt(x[0]) || toks.includes(normalise(x[1])) || hitTxt(x[1]));
    if (b) return b[0] + ' — ' + b[1] + ' asari.';
  }
  if (s.id === 'rus') {
    const w = RU_WORDS.find(x => toks.includes(normalise(x[0])) || toks.includes(normalise(x[1])) || hitTxt(x[0]) || hitTxt(x[1]));
    if (w) return '«' + w[0] + '» — «' + w[1] + '».';
  }
  if (s.id === 'ona') {
    for (const cls of Object.keys(WORD_CLASSES)) {
      const w = WORD_CLASSES[cls].find(x => toks.includes(normalise(x)));
      if (w) return '«' + w + '» — ' + cls + '.';
    }
  }
  if (s.id === 'astro') {
    const i = PLANETS.findIndex(p => v.includes(normalise(p)));
    if (i >= 0) return PLANETS[i] + ' — Quyoshdan ' + (i + 1) + '-sayyora.';
    if (v.includes('sayyora')) return 'Quyosh tizimida 8 ta sayyora bor: ' + PLANETS.join(', ') + '.';
  }
  if (s.id === 'eko') {
    const q = ECO_Q.find(x => hitTxt(x[0]));
    if (q) return q[0] + ' — ' + q[1] + '.';
  }
  if (s.id === 'iqtisod') {
    const pct = v.match(/(\d+)\s*(?:so'm|som)?(?:ning)?\s*(\d+)\s*foiz/);
    if (pct) return pct[1] + " so'mning " + pct[2] + ' foizi — ' + (+pct[1] * +pct[2] / 100) + " so'm.";
  }
  if (s.id === 'geom') {
    const m = v.match(/(\d+)\s*(?:va|,|-)\s*(\d+)/);
    if (m && v.includes('yuz')) return "To'g'ri to'rtburchak yuzi: " + (+m[1] * +m[2]) + ' (uzunlik × eni).';
    if (m && v.includes('perimetr')) return 'Perimetri: ' + (2 * (+m[1] + +m[2])) + ' (2 × (a + b)).';
    if (v.includes('aylana') && v.includes('yuz')) return 'Aylana yuzi — πr², uzunligi — 2πr.';
    if (v.includes('kub')) return 'Kubda 6 yoq, 12 qirra va 8 uchi bor.';
  }
  if (s.id === 'musiqa') {
    const NOTES = ['do', 're', 'mi', 'fa', 'sol', 'lya', 'si'];
    const ni = NOTES.findIndex(n => toks.includes(n));
    if (ni >= 0 && v.includes('keyin')) return '«' + NOTES[ni] + '»dan keyin — «' + NOTES[(ni + 1) % 7] + '».';
  }
  if (s.id === 'sanat') {
    const MIX = [["qizil", "ko'k", 'binafsha'], ['sariq', "ko'k", 'yashil'], ['qizil', 'sariq', "to'q sariq"], ['oq', 'qora', 'kulrang']];
    const p = MIX.find(x => v.includes(x[0]) && v.includes(x[1]));
    if (p) return '«' + p[0] + '» + «' + p[1] + '» = ' + p[2] + ' rang.';
  }
  if (s.id === 'moliyaviy') {
    const pct = v.match(/(\d+)\s*(?:so'm|som)?(?:ning)?\s*(\d+)\s*foiz/);
    if (pct) return pct[1] + " so'mning " + pct[2] + ' foizi — ' + (+pct[1] * +pct[2] / 100) + " so'm.";
    const b = BANK.moliyaviy.find(x => hitTxt(x.q));
    if (b) return b.q + ' — ' + b.a + '.';
  }
  if (s.id === 'xavfsizlik') {
    const q = XAVF_Q.find(x => hitTxt(x[0]));
    if (q) return q[0] + ' — ' + q[1] + '.';
    const b = BANK.xavfsizlik.find(x => hitTxt(x.q));
    if (b) return b.q + ' — ' + b.a + '.';
  }
  if (s.id === 'tadbirkor') {
    const b = BANK.tadbirkor.find(x => hitTxt(x.q));
    if (b) return b.q + ' — ' + b.a + '.';
  }
  if (s.id === 'mantiq') {
    const sm = v.match(/((?:\d+\s*,\s*){2,}\d+)/);
    if (sm) {
      const ns = sm[1].split(',').map(x => +x.trim());
      const d = ns[1] - ns[0];
      if (ns.every((n, i) => i === 0 || n - ns[i - 1] === d)) return 'Har safar ' + d + ' qo‘shiladi, keyingi son — ' + (ns[ns.length - 1] + d) + '.';
      const r = ns[1] / ns[0];
      if (Number.isFinite(r) && ns.every((n, i) => i === 0 || n === ns[i - 1] * r)) return 'Har safar ' + r + ' ga ko‘payadi, keyingi son — ' + (ns[ns.length - 1] * r) + '.';
    }
    const b = BANK.mantiq.find(x => hitTxt(x.q));
    if (b) return b.q + ' — ' + b.a + '.';
  }
  if (s.id === 'tibbiyot') {
    const wm = v.match(/(\d+)\s*kg/);
    if (wm) return wm[1] + ' kg × 30 ml = ' + (+wm[1] * 0.03).toFixed(1) + ' litr suv (kuniga).';
    const b = BANK.tibbiyot.find(x => hitTxt(x.q));
    if (b) return b.q + ' — ' + b.a + '.';
  }
  if (s.id === 'qishloq') {
    const m = v.match(/(\d+)\s*gektar/);
    if (m && v.includes('hosil')) return m[1] + ' gektar × o‘rtacha hosil = jami hosil (gektar × tonna/gektar).';
    const b = BANK.qishloq.find(x => hitTxt(x.q));
    if (b) return b.q + ' — ' + b.a + '.';
  }
  if (s.id === 'texno') {
    const q = TEX_Q.find(x => hitTxt(x[0]));
    if (q) return q[0] + ' — ' + q[1] + '.';
    const b = BANK.texno.find(x => hitTxt(x.q));
    if (b) return b.q + ' — ' + b.a + '.';
  }
  if (s.id === 'huquq') {
    const q = HUQ_Q.find(x => hitTxt(x[0]));
    if (q) return q[0] + ' — ' + q[1] + '.';
    const b = BANK.huquq.find(x => hitTxt(x.q));
    if (b) return b.q + ' — ' + b.a + '.';
  }
  return null;
}

function offGreeting(s) {
  if (s.id === 'en') return 'Hello! I am your English teacher. I work even without a key: I give a task and check your answer.';
  return 'Salom! Men ' + s.name + ' ustozingizman. Kalitsiz ham ishlayman: savol bering yoki vazifa so\'rang — javob beraman va javobingizni tekshiraman.';
}

function localLookup(s, text) {
  const v = normalise(text);
  const m = v.match(/(\d+)\s*([+\-*/x×÷])\s*(\d+)/);
  if (m) {
    const a = +m[1], b = +m[3], op = m[2];
    let r = null;
    if (op === '+') r = a + b;
    else if (op === '-') r = a - b;
    else if (op === 'x' || op === '×' || op === '*') r = a * b;
    else if (b) r = a / b;
    if (r !== null) return a + ' ' + (op === '*' ? '×' : op) + ' ' + b + ' = ' + r;
  }
  if (s.id === 'en') {
    const w = EN_WORDS.find(x => normalise(x[0]) === v || normalise(x[1]) === v);
    if (w) return '“' + w[0] + '” — “' + w[1] + '”.';
  }
  const xt = extraLookup(s, v);
  if (xt) return xt;
  const bank = BANK[s.id] || BANK.ona;
  const stop = /^(nima|qanday|nechta|kim|qayerda|qayer|qachon|nega|nimaga|qancha|boladi|bor|edi|what|who|when|where|why|how|is|the|a|an|of)$/;
  const toks = v.split(' ').filter(t => t.length >= 3 && !stop.test(t));
  if (!toks.length) return null;
  let best = null, bestScore = 0;
  bank.forEach(item => {
    const hay = normalise([item.q, item.a].concat(item.opts || []).join(' '));
    let sc = 0;
    toks.forEach(tk => { if (hay.includes(tk)) sc++; });
    if (sc > bestScore) { bestScore = sc; best = item; }
  });
  if (best && bestScore >= 2) return '“' + best.q + '”\nJavob: ' + best.a + '.';
  if (best && bestScore === 1 && toks.length === 1) return 'Balki shuni so\'rayapsiz: “' + best.q + '”\nJavob: ' + best.a + '.';
  return null;
}

function localReply(s, text, st) {
  const raw = String(text || '');
  const v = normalise(raw);
  if (!v) return 'Yozing — men javob beraman 🙂';
  const lvl = v.match(/\b(a1|a2|b1)\b/);
  if (s.id === 'en' && lvl && /(daraja|level)/.test(v)) {
    st.level = lvl[1].toUpperCase();
    if (!st.pending) st.pending = localTask(s, st);
    return 'Darajangiz ' + st.level + ' deb belgilandi ✅ Endi vazifalar shunga mos bo\'ladi.\n\n' + taskText(st.pending);
  }
  const greet = /^(salom|assalom|hi|hello|hey|qalay)/.test(v);
  const wantsTask = /(vazifa|mashq|savol|test|misol|o'yin|oyin|yangi|boshla|ber)/.test(v);
  const isQ = raw.includes('?') || /\b(nima|qanday|nechta|kim|qayer|qachon|nega|nimaga|qancha|what|who|when|where|why|how|tarjima|translate)\b/.test(v);

  if (greet) {
    if (!st.pending) st.pending = localTask(s, st);
    return offGreeting(s) + '\n\n' + taskText(st.pending);
  }
  if (wantsTask) {
    st.pending = localTask(s, st);
    return taskText(st.pending);
  }
  if (/(tushuntir|izohla|explain)/.test(v) && st.pending) {
    const old = st.pending;
    st.pending = localTask(s, st);
    return 'Izoh: “' + old.q + '” savolida to\'g\'ri javob — ' + old.a + '.\n\nEndi yangi vazifa:\n' + taskText(st.pending);
  }
  if (st.pending && !isQ) {
    const t = st.pending;
    if (answerOk(t, text)) {
      st.pending = localTask(s, st);
      sfx('ok');
      return "✅ To'g'ri! Barakalla.\n\nYangi vazifa:\n" + taskText(st.pending);
    }
    st.pending = localTask(s, st);
    sfx('no');
    return "❌ Xato. To'g'ri javob: " + t.a + ".\n\nKeyingi vazifa:\n" + taskText(st.pending);
  }
  const found = localLookup(s, text);
  if (found) return found + (st.pending ? '\n\nDavom etamiz — vazifa: ' + st.pending.q : '');
  if (!st.pending) st.pending = localTask(s, st);
  return "Savolingizga aniq javob topolmadim. «Vazifa ber» deb yozing yoki 🔑 Kalit kiriting — u holda to'liq AI suhbat bo'ladi.\n\n" + taskText(st.pending);
}

async function gemini(messages, sys) {
  const key = LS.get('key', '');
  if (!key) { const e = new Error('NO_KEY'); e.code = 'NO_KEY'; throw e; }
  const body = {
    systemInstruction: { parts: [{ text: sys }] },
    contents: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] })),
    generationConfig: { temperature: 0.7, maxOutputTokens: 400 }
  };
  let models = GEMINI_FALLBACK_MODELS;
  try {
    const found = await fetchGeminiModels(key);
    if (found) models = found.concat(GEMINI_FALLBACK_MODELS.filter(m => found.indexOf(m) < 0));
  } catch (err) {
    if (err.status === 400 || err.status === 403) throw err;
  }
  let res = null, status = 0, detail = '';
  for (const model of models) {
    try {
      res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent?key=' + encodeURIComponent(key), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
      });
    } catch (err) { const e = new Error('NET'); e.code = 'NET'; throw e; }
    if (res.ok) break;
    status = res.status;
    try { const j = await res.json(); detail = (j && j.error && j.error.message) || ''; } catch (_) { detail = ''; }
    if (status !== 404) break;
  }
  if (!res || !res.ok) { const e = new Error('API ' + status); e.code = 'API'; e.status = status; e.detail = detail; throw e; }
  const data = await res.json();
  const parts = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts;
  const out = (parts || []).map(p => p.text || '').join('').trim();
  if (!out) { const e = new Error('EMPTY'); e.code = 'EMPTY'; throw e; }
  return out;
}

function initAI() {
  const panel = $('#aiPanel');
  const s = subject;
  const msgs = [];
  const learn = { pending: null };
  let busy = false;

  panel.innerHTML = `
    <div class="keyhint" id="aiKeyHint"></div>
    <div class="chatlog" id="chatLog"></div>
    <div class="chatquick" id="chatQuick"></div>
    <div class="chatrow">
      <button class="iconbtn mic" id="micBtn" title="Mikrofon" hidden>🎤</button>
      <textarea id="chatInput" rows="1" placeholder="Xabaringizni yozing..." autocomplete="off"></textarea>
      <button class="iconbtn" id="voiceBtn" title="Ovoz">${voiceOn ? '🔊' : '🔇'}</button>
      <button class="btn primary" id="sendBtn">Yuborish</button>
    </div>
    <p class="hint" id="chatNote"></p>`;

  const log = $('#chatLog');

  function refreshKey() {
    const has = !!LS.get('key', '');
    $('#aiKeyHint').innerHTML = has
      ? '<span class="ok">✅ Gemini kalit ulangan</span> — ustoz bilan erkin suhbatlashishingiz mumkin. <button class="keylink" id="hintKeyBtn">Almashtirish</button>'
      : 'Ustoz <b>kalitsiz ham javob beradi</b>: savol bering yoki «Vazifa ber» deb yozing. To\'liq AI suhbat uchun <button class="keylink" id="hintKeyBtn">🔑 bepul Gemini kalit ulash</button>';
    $('#chatNote').textContent = has ? 'Xabaringizni yozing yoki 🎤 bilan gapiring.' : 'Kalitsiz rejim: vazifa, tekshirish va qisqa javoblar ishlaydi.';
    const hb = $('#hintKeyBtn'); if (hb) hb.onclick = openKeyModal;
  }

  function render() {
    log.innerHTML = msgs.map((m, i) => `
      <div class="msg ${m.role === 'user' ? 'user' : 'ai'}">
        <div class="bubble">${esc(m.text)}</div>
        ${m.role !== 'user' ? '<button class="say" data-i="' + i + '">🔊</button>' : ''}
      </div>`).join('');
    log.scrollTop = log.scrollHeight;
  }
  function push(role, text, sp) { msgs.push({ role: role, text: text }); render(); if (role !== 'user' && sp) speak(text, s.lang); }
  function quickList() {
    const q = s.id === 'en'
      ? ['Menga vazifa ber', 'Talaffuzni mashq qilamiz', "So'z o'yini", 'Darajam A1', 'Darajam A2', 'Darajam B1']
      : ['Menga vazifa ber', 'Mavzuni tushuntir', 'Mashq qilamiz'];
    $('#chatQuick').innerHTML = q.map(t => '<button class="chip" data-t="' + esc(t) + '">' + esc(t) + '</button>').join('');
  }

  async function send(text) {
    text = (text != null ? text : $('#chatInput').value).trim();
    if (!text || busy) return;
    busy = true; $('#chatInput').value = '';
    push('user', text, false);
    const typ = document.createElement('div');
    typ.className = 'msg ai typing'; typ.innerHTML = '<div class="bubble"><span></span><span></span><span></span></div>';
    log.appendChild(typ); log.scrollTop = log.scrollHeight;

    if (!LS.get('key', '')) {
      await new Promise(r => setTimeout(r, 260));
      typ.remove();
      push('model', localReply(s, text, learn), true);
      busy = false;
      return;
    }
    try {
      const reply = await gemini(msgs, sysPrompt(s));
      typ.remove(); push('model', reply, true);
    } catch (err) {
      typ.remove();
      const why = err.code === 'NET' ? "internet yo'q"
        : (err.status === 400 || err.status === 403) ? "kalit noto'g'ri yoki ruxsat yo'q — 🔑 Kalitni almashtiring"
        : err.status === 429 ? "so'rov chegarasi tugadi, birozdan keyin urinib ko'ring"
        : "server javob bermadi";
      push('model', localReply(s, text, learn) + '\n\n(⚠️ Gemini: ' + why + ' — oddiy ustoz rejimida javob berdim.)', true);
      toast('AI serveriga ulanmadi — oddiy rejim');
    } finally { busy = false; }
  }

  $('#sendBtn').onclick = () => send();
  $('#chatInput').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } });
  $('#chatQuick').addEventListener('click', e => { const b = e.target.closest('.chip'); if (b) send(b.dataset.t); });
  log.addEventListener('click', e => { const b = e.target.closest('.say'); if (b) { const m = msgs[+b.dataset.i]; if (m) speak(m.text, s.lang); } });
  $('#voiceBtn').onclick = () => { voiceOn = !voiceOn; LS.set('voice', voiceOn); $('#voiceBtn').textContent = voiceOn ? '🔊' : '🔇'; if (!voiceOn) stopSpeak(); };

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null, recOn = false;
  const micBtn = $('#micBtn');
  if (SR) {
    micBtn.hidden = false;
    rec = new SR(); rec.interimResults = false; rec.maxAlternatives = 1; rec.lang = s.id === 'en' ? 'en-US' : 'uz-UZ';
    rec.onresult = e => { const t = e.results[0][0].transcript; $('#chatInput').value = t; send(t); };
    rec.onend = () => { recOn = false; micBtn.classList.remove('rec'); };
    rec.onerror = () => { recOn = false; micBtn.classList.remove('rec'); toast('Mikrofon ishlamadi'); };
    micBtn.onclick = () => {
      if (recOn) { try { rec.stop(); } catch (e) { } recOn = false; micBtn.classList.remove('rec'); return; }
      try { rec.start(); recOn = true; micBtn.classList.add('rec'); } catch (e) { toast('Mikrofon ochilmadi'); }
    };
  }

  refreshKey();
  quickList();
  if (LS.get('key', '')) {
    push('model', greeting(s), false);
  } else {
    learn.pending = localTask(s, learn);
    push('model', offGreeting(s) + '\n\n' + taskText(learn.pending), false);
  }
}

/* ================= 2.5 O'yinlar ================= */
function quizItem(s) {
  if (s.id === 'en') {
    const pool = shuffle(EN_WORDS.slice());
    const w = pool[0];
    const dir = Math.random() < 0.5;
    const a = dir ? w[0] : w[1];
    const opts = shuffle([a].concat(pool.slice(1, 4).map(x => dir ? x[0] : x[1])));
    return { q: dir ? '“' + w[1] + '” — inglizchada?' : '“' + w[0] + '” so\'zining tarjimasi?', a: a, opts: opts, d: w[2] };
  }
  if (s.id === 'math') {
    const t = mathItemByGrade(mathGrade());
    const num = parseFloat(t.a);
    const set = new Set([t.a]);
    while (set.size < 4) {
      const d = 1 + rnd(12);
      set.add(String(Math.random() < 0.5 ? num + d : Math.max(0, num - d)));
    }
    return { q: t.q, a: t.a, opts: shuffle(Array.from(set)), d: t.d };
  }
  const bank = BANK[s.id] || BANK.ona;
  if (Math.random() < 0.5) {
    const e = extraItem(s);
    if (e) return { q: e.q, a: e.a, opts: shuffle(e.opts.slice()), d: e.d };
  }
  const t = bank[rnd(bank.length)];
  return { q: t.q, a: t.a, opts: shuffle(t.opts.slice()), d: t.d };
}

function memPairs(s, n) {
  const out = [];
  if (s.id === 'en') {
    shuffle(EN_WORDS.slice()).slice(0, n).forEach(w => out.push([w[0], w[1]]));
  } else if (s.id === 'math') {
    for (let i = 0; i < n; i++) { const t = mathItem(i % 2 === 0); out.push([t.q, t.a]); }
  } else {
    const bank = BANK[s.id] || BANK.ona;
    shuffle(bank.slice()).slice(0, n).forEach(t => out.push([t.q, t.a]));
  }
  return out;
}

/* Emoji o'yini uchun rasm lug'atlari: [so'z, emoji] */
const EMOJI_EXTRA = ['🍀', '🌈', '🎲', '🎯', '🎵', '🚀', '🧩', '🍕', '🍩', '🐼', '🦊', '🌵', '🍋', '🥑', '🛸'];
const EMOJI_SETS = {
  en: [
    ['apple', '🍎'], ['bread', '🍞'], ['water', '💧'], ['house', '🏠'], ['cat', '🐱'], ['dog', '🐶'],
    ['sun', '☀️'], ['moon', '🌙'], ['book', '📖'], ['tree', '🌳'], ['car', '🚗'], ['fish', '🐟'],
    ['bird', '🐦'], ['school', '🏫'], ['milk', '🥛'], ['egg', '🥚'], ['hand', '✋'], ['mother', '👩'],
    ['father', '👨'], ['table', '🪑'], ['window', '🪟'], ['garden', '🌻'], ['mountain', '⛰️'], ['river', '🏞️'],
    ['forest', '🌲'], ['star', '⭐']
  ],
  ona: [
    ['kitob', '📖'], ['maktab', '🏫'], ['qalam', '✏️'], ['daraxt', '🌳'], ['gul', '🌸'], ['quyosh', '☀️'],
    ['suv', '💧'], ['olma', '🍎'], ['non', '🍞'], ['uy', '🏠'], ['mushuk', '🐱'], ['it', '🐶'],
    ['qush', '🐦'], ['baliq', '🐟'], ['yulduz', '⭐'], ['oy', '🌙']
  ],
  adabiyot: [
    ['kitob', '📖'], ["she'r", '📜'], ['qalam', '✏️'], ['teatr', '🎭'], ['yozuvchi', '✍️'], ['gul', '🌸'],
    ['qush', '🐦'], ['yulduz', '⭐'], ['gazeta', '📰'], ['muzey', '🏛️'], ['ertak', '🧚'], ['maqol', '💬']
  ],
  fizika: [
    ['magnit', '🧲'], ['lampochka', '💡'], ['batareya', '🔋'], ['termometr', '🌡️'], ['tarozi', '⚖️'],
    ['raketa', '🚀'], ['quyosh', '☀️'], ['tovush', '🔊'], ['elektr', '⚡'], ['suv', '💧'],
    ["g'ildirak", '🛞'], ['soat', '⏰']
  ],
  kimyo: [
    ['probirka', '🧪'], ['kolba', '⚗️'], ['olov', '🔥'], ['suv', '💧'], ['tuz', '🧂'], ['shakar', '🍬'],
    ['sovun', '🧼'], ['gaz', '💨'], ['termometr', '🌡️'], ['mikroskop', '🔬'], ['atom', '⚛️'], ['petri', '🧫']
  ],
  bio: [
    ['mushuk', '🐱'], ['it', '🐶'], ['baliq', '🐟'], ['qush', '🐦'], ['daraxt', '🌳'], ['gul', '🌸'],
    ['barg', '🍃'], ["qo'ziqorin", '🍄'], ['kapalak', '🦋'], ['asalari', '🐝'], ['ilon', '🐍'], ['toshbaqa', '🐢'],
    ['ot', '🐴'], ['sigir', '🐄'], ['tovuq', '🐔'], ["o'rdak", '🦆'], ['yurak', '❤️'], ['miya', '🧠'], ['tish', '🦷']
  ],
  geo: [
    ['globus', '🌍'], ["tog'", '⛰️'], ['daryo', '🏞️'], ["cho'l", '🏜️'], ['okean', '🌊'], ['orol', '🏝️'],
    ['bulut', '☁️'], ["yomg'ir", '🌧️'], ['qor', '❄️'], ['quyosh', '☀️'], ['kompas', '🧭'], ['xarita', '🗺️'],
    ['samolyot', '✈️'], ['kema', '🚢'], ['vulqon', '🌋'], ["o'rmon", '🌲']
  ],
  tarix: [
    ['saroy', '🏰'], ["qal'a", '🏯'], ['ustun', '🏛️'], ["qo'lyozma", '📜'], ['idish', '🏺'], ['toj', '👑'],
    ['qilich', '⚔️'], ['ot', '🐴'], ['tanga', '🪙'], ['kitob', '📖'], ['xarita', '🗺️'], ['soat', '⏰']
  ],
  info: [
    ['kompyuter', '💻'], ['monitor', '🖥️'], ['klaviatura', '⌨️'], ['sichqoncha', '🖱️'], ['printer', '🖨️'],
    ['disk', '💾'], ['telefon', '📱'], ['wifi', '📶'], ['batareya', '🔋'], ['robot', '🤖'], ["o'yin", '🕹️'], ['mikrofon', '🎤']
  ],
  rus: [
    ['книга', '📚'], ['вода', '💧'], ['дом', '🏠'], ['школа', '🏫'], ['хлеб', '🍞'], ['яблоко', '🍎'],
    ['солнце', '☀️'], ['цветок', '🌸'], ['машина', '🚗'], ['кошка', '🐱'], ['собака', '🐶'], ['ручка', '✏️']
  ],
  jismoniy: [
    ['futbol', '⚽'], ['basketbol', '🏀'], ['voleybol', '🏐'], ['tennis', '🎾'], ['suzish', '🏊'], ['yugurish', '🏃'],
    ['velosiped', '🚴'], ['boks', '🥊'], ['shtanga', '🏋️'], ['medal', '🥇'], ['kubok', '🏆'], ['gimnastika', '🤸']
  ],
  astro: [
    ['quyosh', '☀️'], ['oy', '🌙'], ['yulduz', '⭐'], ['sayyora', '🪐'], ['raketa', '🚀'], ['teleskop', '🔭'],
    ['galaktika', '🌌'], ['meteor', '☄️'], ['kosmonavt', '🧑‍🚀'], ['yer', '🌍'], ['uchayotgan likop', '🛸'], ['koinot', '🌠']
  ],
  iqtisod: [
    ['pul', '💰'], ['tanga', '🪙'], ['bank', '🏦'], ['karta', '💳'], ['chek', '🧾'], ['xarid', '🛒'],
    ['kelishuv', '🤝'], ['olmos', '💎'], ['hisob', '🧮'], ['portfel', '💼'], ['do\'kon', '🏪'], ['pochta', '📦']
  ],
  eko: [
    ['daraxt', '🌳'], ['barg', '🍃'], ['suv', '💧'], ['quyosh', '☀️'], ['qayta ishlash', '♻️'], ['axlat', '🗑️'],
    ['gul', '🌸'], ['kapalak', '🦋'], ['baliq', '🐟'], ['shamol', '🌬️'], ['yer', '🌍'], ['yomg\'ir', '🌧️']
  ],
  geom: [
    ['kvadrat', '🟦'], ['aylana', '⭕'], ['uchburchak', '🔺'], ['chiziq', '📏'], ['burchak', '📐'],
    ['kub', '🧊'], ['shar', '⚪'], ['silindr', '🥫'], ['piramida', '🔻'], ['yulduz', '⭐'],
    ['romba', '🔷'], ['to\'g\'ri to\'rtburchak', '🟩']
  ],
  musiqa: [
    ['nota', '🎵'], ['gitara', '🎸'], ['baraban', '🥁'], ['truba', '🎺'], ['skripka', '🎻'],
    ['pianino', '🎹'], ['xonanda', '🎙️'], ['nay', '🪈'], ['doira', '🪘'], ['orkestr', '🎼'],
    ['saksafon', '🎷'], ['qo\'shiq', '🎤']
  ],
  sanat: [
    ['bo\'yoq', '🎨'], ['mo\'yqalam', '🖌️'], ['rasm', '🖼️'], ['qalam', '✏️'], ['ranglar', '🌈'],
    ['haykal', '🗿'], ['muzey', '🏛️'], ['surat', '📷'], ['rassom', '🧑‍🎨'], ['qaychi', '✂️'],
    ['qog\'oz', '📄'], ['peyzaj', '🏞️']
  ],
  texno: [
    ['bolg\'a', '🔨'], ['tornavida', '🪛'], ['arra', '🪚'], ['ombur', '🔧'], ['gayka', '🔩'],
    ['mix', '📌'], ['ruletka', '📏'], ['asboblar', '🧰'], ['payvand', '⚡'], ['tikuv', '🧵'],
    ['igna', '🪡'], ['kabel', '🔌']
  ],
  huquq: [
    ['qonun', '⚖️'], ['konstitutsiya', '📜'], ['sud', '👨‍⚖️'], ['politsiya', '👮'], ['pasport', '🪪'],
    ['bayroq', '🇺🇿'], ['gerb', '🛡️'], ['saylov', '🗳️'], ['huquq', '✋'], ['majburiyat', '📋'],
    ['maktab', '🏫'], ['tenglik', '🤝']
  ],
  moliyaviy: [
    ['pul', '💰'], ['tanga', '🪙'], ['bank', '🏦'], ['karta', '💳'], ['xarid', '🛒'], ['hamyon', '👛'],
    ['hisob', '🧮'], ['portfel', '💼'], ["do'kon", '🏪'], ['jamg‘arma', '🐖'], ['sovg‘a', '🎁'], ['narx', '🏷️']
  ],
  xavfsizlik: [
    ['qulf', '🔒'], ['kalit', '🔑'], ['qalqon', '🛡️'], ['kuzatuv', '👁️'], ['kompyuter', '💻'],
    ['telefon', '📱'], ['wifi', '📶'], ['ogohlantirish', '⚠️'], ['virus', '🦠'], ['politsiya', '👮'],
    ['kamera', '📷'], ['parol', '🔢']
  ],
  tadbirkor: [
    ['biznes', '💼'], ["do'kon", '🏪'], ['pul', '💰'], ['foyda', '📈'], ['g‘oya', '💡'], ['jamoa', '👥'],
    ['shartnoma', '🤝'], ['yetkazish', '🚚'], ['reklama', '📣'], ['mahsulot', '📦'], ['savdo', '🛍️'], ['maqsad', '🎯']
  ],
  mantiq: [
    ['jumboq', '🧩'], ['shaxmat', '♟️'], ['miya', '🧠'], ['savol', '❓'], ['kalit', '🔑'], ['labirint', '🌀'],
    ['soat', '⏰'], ['tarozi', '⚖️'], ['oyna', '🪞'], ['narvon', '🪜'], ['nur', '💡'], ['topishmoq', '🤔']
  ],
  tibbiyot: [
    ['shifokor', '🩺'], ['dori', '💊'], ['bint', '🩹'], ['kasalxona', '🏥'], ['yurak', '❤️'], ['tish', '🦷'],
    ['ko‘z', '👁️'], ['quloq', '👂'], ['qo‘l', '✋'], ['suv', '💧'], ['sport', '🏃'], ['uyqu', '😴']
  ],
  qishloq: [
    ['bug‘doy', '🌾'], ['paxta', '🧵'], ['traktor', '🚜'], ['sigir', '🐄'], ['tovuq', '🐔'], ['asalari', '🐝'],
    ['sabzi', '🥕'], ['olma', '🍎'], ['uzum', '🍇'], ['sug‘orish', '💦'], ['yer', '🌱'], ['hosil', '🧺']
  ]
};

function emojiWordRound(s) {
  const set = EMOJI_SETS[s.id] || EMOJI_SETS.ona;
  const pair = set[rnd(set.length)];
  const used = new Set([pair[1]]);
  const options = [];
  const add = e => { if (options.length < 11 && !used.has(e)) { used.add(e); options.push({ html: e, correct: false }); } };
  shuffle(set.slice()).forEach(p => add(p[1]));
  shuffle(EMOJI_EXTRA.slice()).forEach(add);
  options.push({ html: pair[1], correct: true });
  return { prompt: '“' + pair[0] + '” so\'ziga mos rasmni toping', pic: '', options: shuffle(options), numeric: false };
}

function emojiMathRound() {
  const pool = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍐', '🥕', '🍪', '⭐', '🎈', '🐟', '🐤'];
  const e = pool[rnd(pool.length)];
  let n, pic;
  if (Math.random() < 0.5) {
    n = 3 + rnd(7);
    pic = e.repeat(n);
  } else {
    const a = 1 + rnd(5), b = 1 + rnd(5);
    n = a + b;
    pic = e.repeat(a) + ' <b>+</b> ' + e.repeat(b);
  }
  const nums = new Set([n]);
  while (nums.size < 4) {
    const d = 1 + rnd(4);
    nums.add(Math.random() < 0.5 ? n + d : Math.max(1, n - d));
  }
  return {
    prompt: 'Nechta emoji bor?', pic: pic,
    options: shuffle(Array.from(nums)).map(v => ({ html: String(v), correct: v === n })), numeric: true
  };
}

function wordRound(s) {
  const set = (EMOJI_SETS[s.id] || EMOJI_SETS.ona).filter(p => p[0].length >= 3 && p[0].length <= 10);
  const pair = set[rnd(set.length)];
  const word = pair[0].toUpperCase();
  let mixed = shuffle(word.split('')).join('');
  for (let i = 0; i < 12 && mixed === word; i++) mixed = shuffle(word.split('')).join('');
  if (mixed === word && word.length > 2) mixed = word.split('').reverse().join('');
  return { word: word, hint: pair[1], letters: mixed.split('') };
}

function trueFalseRound() {
  const t = rnd(4);
  let a, b, op, ans;
  if (t === 0) { a = 5 + rnd(45); b = 5 + rnd(45); op = '+'; ans = a + b; }
  else if (t === 1) { a = 25 + rnd(60); b = 3 + rnd(a - 10); op = '−'; ans = a - b; }
  else if (t === 2) { a = 3 + rnd(9); b = 3 + rnd(9); op = '×'; ans = a * b; }
  else { b = 2 + rnd(9); ans = 2 + rnd(11); a = b * ans; op = '÷'; }
  const shown = Math.random() < 0.5 ? ans : ans + (Math.random() < 0.5 ? 1 : -1) * (1 + rnd(5));
  return { expr: `${a} ${op} ${b} = ${shown}`, truth: shown === ans };
}

function footballerSVG() {
  return '<svg class="footballer" viewBox="0 0 48 48" aria-hidden="true">' +
    '<path d="M6 41h36" stroke="#86efac" stroke-width="2.5" opacity=".45" stroke-linecap="round"/>' +
    '<circle cx="21" cy="9" r="5" fill="#f4c99a"/>' +
    '<path d="M21 14v13" stroke="#34d399" stroke-width="7" stroke-linecap="round"/>' +
    '<path d="M21 27l-6 12M21 27l7 9" stroke="#1f2937" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M21 18l-8 5M21 18l8 4" stroke="#f4c99a" stroke-width="3.2" stroke-linecap="round"/>' +
    '<circle cx="33" cy="38" r="6" fill="#ffffff" stroke="#0f172a" stroke-width="1.6"/>' +
    '<path d="M31 36h4M31 40h4" stroke="#0f172a" stroke-width="1.2"/>' +
    '</svg>';
}

/* ---------- Klaviatura darsi (Informatika) ---------- */
const KEY_INFO = {
  'Esc': 'Bekor qilish — ochilgan oyna yoki menyudan chiqadi.',
  'F1': 'Yordam oynasini ochadi.',
  'F2': "Tanlangan fayl nomini o'zgartirishga yordam beradi.",
  'F3': "Ko'p dasturlarda qidiruvni ochadi.",
  'F4': "Brauzerda manzil qatorini tanlaydi.",
  'F5': 'Sahifani yangilaydi (refresh).',
  'F6': "Brauzerda manzil qatoriga o'tadi.",
  'F7': "Word'da imlo tekshiruvini boshlaydi.",
  'F8': "Windows yuklanayotganda maxsus menyuni ochadi.",
  'F9': "Word'da tanlangan maydonlarni yangilaydi.",
  'F10': 'Dastur menyusi qatorini tanlaydi.',
  'F11': "To'liq ekran rejimini yoqadi yoki o'chiradi.",
  'F12': 'Brauzerda dasturchi panelini ochadi.',
  'Tab': "Keyingi maydon yoki tugmaga o'tadi.",
  'Caps Lock': 'Katta harflar rejimini yoqadi / o\'chiradi.',
  'Shift': 'Bosib turib katta harf yoki ustki belgi yozadi.',
  'Ctrl': 'Boshqa tugma bilan birga buyruq beradi (masalan Ctrl+C).',
  'Alt': 'Menyu va tugmalar kombinatsiyasi uchun ishlatiladi.',
  'Windows': 'Boshlash (Start) menyusini ochadi.',
  'Print Screen': 'Ekran rasmini (skrinshot) oladi.',
  'Enter': "Yangi qatorga o'tadi yoki buyruqni tasdiqlaydi.",
  'Backspace': "Chapdagi (oldingi) belgini o'chiradi.",
  'Delete': "O'ngdagi belgini yoki tanlangan faylni o'chiradi.",
  'Insert': "Qo'shish (insert) rejimini almashtiradi.",
  'Space': "So'zlar orasiga bo'sh joy qo'yadi.",
  'Home': 'Qator yoki sahifa boshiga olib boradi.',
  'End': 'Qator yoki sahifa oxiriga olib boradi.',
  'Page Up': 'Sahifani yuqoriga suradi.',
  'Page Down': 'Sahifani pastga suradi.',
  '↑': 'Kursor yoki sahifani yuqoriga suradi.',
  '↓': 'Kursor yoki sahifani pastga suradi.',
  '←': 'Kursorni chapga suradi.',
  '→': 'Kursorni o\'ngga suradi.',
  'Ctrl+C': 'Nusxa oladi (copy).',
  'Ctrl+V': 'Nusxani qo\'yadi (paste).',
  'Ctrl+X': 'Kesib oladi (cut).',
  'Ctrl+Z': 'Oxirgi amalni bekor qiladi (undo).',
  'Ctrl+S': 'Faylni saqlaydi (save).',
  'Ctrl+A': 'Hamma matnni yoki fayllarni tanlaydi.',
  'Ctrl+F': 'Matn yoki sahifadan izlaydi (find).',
  'Ctrl+P': 'Sahifani chop etadi (print).'
};
const KEY_ROWS = [
  ['Esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12'],
  ['Tab', 'Caps Lock', 'Shift', 'Ctrl', 'Alt', 'Windows', 'Print Screen'],
  ['Enter', 'Backspace', 'Delete', 'Insert', 'Space', 'Home', 'End', 'Page Up', 'Page Down'],
  ['↑', '↓', '←', '→'],
  ['Ctrl+C', 'Ctrl+V', 'Ctrl+X', 'Ctrl+Z', 'Ctrl+S', 'Ctrl+A', 'Ctrl+F', 'Ctrl+P']
];
const KEY_CHALLENGE = [
  { q: "Yangi qatorga o'tish uchun qaysi tugma bosiladi?", a: 'Enter' },
  { q: "Hammasini tanlash uchun qaysi tugmalar bosiladi?", a: 'Ctrl+A' },
  { q: "Matnni nusxalash uchun qaysi tugmalar bosiladi?", a: 'Ctrl+C' },
  { q: "Nusxani qo'yish (paste) uchun qaysi tugmalar bosiladi?", a: 'Ctrl+V' },
  { q: "Oxirgi amalni bekor qilish uchun qaysi tugmalar bosiladi?", a: 'Ctrl+Z' },
  { q: "Ochilgan oynadan chiqish yoki bekor qilish uchun qaysi tugma bosiladi?", a: 'Esc' },
  { q: "Katta harflar rejimini yoqish uchun qaysi tugma bosiladi?", a: 'Caps Lock' },
  { q: "Sahifani yangilash uchun qaysi tugma bosiladi?", a: 'F5' },
  { q: "Faylni saqlash uchun qaysi tugmalar bosiladi?", a: 'Ctrl+S' },
  { q: "Sahifadan matn izlash uchun qaysi tugmalar bosiladi?", a: 'Ctrl+F' },
  { q: "Chapdagi belgini o'chirish uchun qaysi tugma bosiladi?", a: 'Backspace' },
  { q: "Sahifani chop etish uchun qaysi tugmalar bosiladi?", a: 'Ctrl+P' },
  { q: "To'liq ekran rejimiga o'tish uchun qaysi tugma bosiladi?", a: 'F11' },
  { q: "Keyingi maydonga o'tish uchun qaysi tugma bosiladi?", a: 'Tab' },
  { q: "Yordam oynasini ochish uchun qaysi tugma bosiladi?", a: 'F1' },
  { q: "Boshlash (Start) menyusini ochish uchun qaysi tugma bosiladi?", a: 'Windows' }
];
const KEY_POOL = ['Enter', 'Space', 'Shift', 'Caps Lock', 'Ctrl', 'Alt', 'Tab', 'Esc', 'Backspace', 'Delete', 'Insert', 'F1', 'F5', 'F11', 'Ctrl+C', 'Ctrl+V', 'Ctrl+Z', 'Ctrl+S', 'Ctrl+F', 'Ctrl+P', 'Home', 'End', 'Page Up', 'Page Down', 'Print Screen', 'Windows'];
const KEY_MAP = {
  'Escape': 'Esc', 'Tab': 'Tab', 'CapsLock': 'Caps Lock', 'Shift': 'Shift', 'Control': 'Ctrl', 'Alt': 'Alt',
  'Meta': 'Windows', 'Enter': 'Enter', 'Backspace': 'Backspace', 'Delete': 'Delete', 'Insert': 'Insert',
  ' ': 'Space', 'Home': 'Home', 'End': 'End', 'PageUp': 'Page Up', 'PageDown': 'Page Down',
  'ArrowUp': '↑', 'ArrowDown': '↓', 'ArrowLeft': '←', 'ArrowRight': '→', 'PrintScreen': 'Print Screen',
  'F1': 'F1', 'F2': 'F2', 'F3': 'F3', 'F4': 'F4', 'F5': 'F5', 'F6': 'F6', 'F7': 'F7', 'F8': 'F8', 'F9': 'F9', 'F10': 'F10', 'F11': 'F11', 'F12': 'F12'
};

/* ---------- Ruscha gapirish ---------- */
const RU_PHRASES = [
  ['Привет!', 'Salom!', 'privet'],
  ['Как дела?', 'Ishlaring qalay?', 'kak dela'],
  ['Спасибо', 'Rahmat', 'spasiba'],
  ['Пожалуйста', 'Marhamat / Arzimaydi', 'pajalusta'],
  ['До свидания', 'Xayr!', 'da svidaniya'],
  ['Меня зовут Али', 'Mening ismim Ali', 'menya zovut Ali'],
  ['Как тебя зовут?', 'Isming nima?', 'kak tebya zovut'],
  ['Сколько стоит?', 'Necha pul turadi?', 'skolka stoit'],
  ['Я не понимаю', 'Men tushunmayapman', 'ya ne ponimayu'],
  ['Повторите, пожалуйста', 'Iltimos, takrorlang', 'pavtarite pajalusta'],
  ['Доброе утро', 'Xayrli tong', 'dobraye utra'],
  ['Добрый день', 'Xayrli kun', 'dobriy den'],
  ['Добрый вечер', 'Xayrli kech', 'dobriy vecher'],
  ['Извините', 'Kechirasiz', 'izvinite'],
  ['Да', 'Ha', 'da'],
  ['Нет', "Yo'q", 'net'],
  ['Я учусь в школе', "Men maktabda o'qiyman", 'ya uchus v shkole'],
  ['Мне нравится музыка', 'Menga musiqa yoqadi', 'mne nravitsa muzika'],
  ['Где туалет?', 'Hojatxona qayerda?', 'gde tualet'],
  ['Помогите, пожалуйста', 'Iltimos, yordam bering', 'pamagite pajalusta']
];

/* ---------- Aqlni charx ---------- */
function logicRound() {
  let seq = [], ans;
  const t = rnd(4);
  if (t === 0) {
    const s0 = 1 + rnd(9), d = 2 + rnd(6);
    for (let i = 0; i < 4; i++) seq.push(s0 + i * d);
    ans = s0 + 4 * d;
  } else if (t === 1) {
    const s0 = 1 + rnd(4), r = 2 + rnd(2);
    for (let i = 0; i < 4; i++) seq.push(s0 * Math.pow(r, i));
    ans = s0 * Math.pow(r, 4);
  } else if (t === 2) {
    let v = 20 + rnd(10);
    const up = 2 + rnd(4), dn = 1 + rnd(3);
    for (let i = 0; i < 4; i++) { seq.push(v); v += i % 2 === 0 ? up : -dn; }
    ans = v;
  } else {
    const n = 1 + rnd(3);
    for (let i = 0; i < 4; i++) seq.push((n + i) * (n + i));
    ans = (n + 4) * (n + 4);
  }
  const opts = pick4(String(ans), [ans + 1, ans - 1, ans + 2, ans - 2, ans + 3, ans * 2].filter(x => x > 0).map(String));
  return { seq, ans, opts };
}

function initGames() {
  const panel = $('#gamePanel');
  const s = subject;
  const football = s.id === 'jismoniy';
  const isMath = s.id === 'math';
  const isInfo = s.id === 'info';
  const isRus = s.id === 'rus';
  panel.innerHTML = `
    <div class="gcards">
      <button class="gcard" id="gEmoji">
        <span class="gico">🖼️</span>
        <b>${isMath ? 'Emojini sanang' : 'Emoji top'}</b>
        <small>${isMath ? "Rasmdagi emojilarni sanab, to'g'ri sonni toping." : "So'zga mos emoji rasmni toping."}</small>
      </button>
      <button class="gcard" id="gWord">
        <span class="gico">${isMath ? '⚖️' : '🧩'}</span>
        <b>${isMath ? "To'g'ri yoki yolg'on" : "So'zni tikla"}</b>
        <small>${isMath ? 'Hisob to\'g\'rimi? Tez javob bering.' : 'Aralashgan harflardan to\'g\'ri so\'zni yig\'ing.'}</small>
      </button>
      <button class="gcard" id="gMem">
        <span class="gico">🧠</span>
        <b>Juftlarni top</b>
        <small>Savol va uning javobini juftlang — xotirani mashq qiling.</small>
      </button>
      <button class="gcard" id="gSimon">
        <span class="gico">🔔</span>
        <b>Xotira: ketma-ketlik</b>
        <small>Emojilar yonish tartibini eslab qoling va takrorlang.</small>
      </button>
      <button class="gcard" id="gLogic">
        <span class="gico">🧮</span>
        <b>Aqlni charx</b>
        <small>Sonlar ketma-ketligidagi qonuniyatni toping va keyingi sonni ayting.</small>
      </button>
      <button class="gcard" id="gWatch">
        <span class="gico">👀</span>
        <b>Esda saqlang</b>
        <small>3 soniya ichida emojilarning joyini yodda saqlang va toping.</small>
      </button>
      <button class="gcard" id="gSprint">
        <span class="gico">⚡</span>
        <b>60 soniya</b>
        <small>Vaqt tugaguncha imkon qadar ko'p savolga javob bering.</small>
      </button>
      ${isInfo ? `<button class="gcard" id="gKey">
        <span class="gico">⌨️</span>
        <b>Klaviatura darsi</b>
        <small>Qaysi tugma nima ish qilishini o'rganing va mashq bajaring.</small>
      </button>` : ''}
      ${isRus ? `<button class="gcard" id="gSpeak">
        <span class="gico">🗣</span>
        <b>Ruscha gapirish</b>
        <small>Ruscha iboralarni eshitib, tarjimasini toping va takrorlang.</small>
      </button>` : ''}
      ${football ? `<button class="gcard" id="gFoot">
        <span class="gico">⚽</span>
        <b>Futbolchini top</b>
        <small>Emoji sportchilar orasidan rasmli futbolchini toping.</small>
      </button>` : ''}
    </div>
    <div id="gArea"></div>`;
  $('#gEmoji').onclick = () => { sfx('tap'); startEmoji(); };
  $('#gWord').onclick = () => { sfx('tap'); isMath ? startTrueFalse() : startWord(); };
  $('#gMem').onclick = () => { sfx('tap'); startMemory(); };
  $('#gSimon').onclick = () => { sfx('tap'); startSimon(); };
  $('#gLogic').onclick = () => { sfx('tap'); startLogic(); };
  $('#gWatch').onclick = () => { sfx('tap'); startWatch(); };
  $('#gSprint').onclick = () => { sfx('tap'); startSprint(); };
  if (football) $('#gFoot').onclick = () => { sfx('tap'); startFootball(); };
  if (isInfo) $('#gKey').onclick = () => { sfx('tap'); startKeyboard(); };
  if (isRus) $('#gSpeak').onclick = () => { sfx('tap'); startSpeak(); };

  function startSimon() {
    const area = $('#gArea');
    const set = EMOJI_SETS[s.id] || EMOJI_SETS.ona;
    const pads = [];
    shuffle(set.slice()).forEach(p => { if (pads.length < 4 && !pads.includes(p[1])) pads.push(p[1]); });
    const TOTAL = 5;
    let round = 0, score = 0, errs = 0, seq = [], step = 0;
    let showing = false, ended = false;
    const timers = [];
    const wait = (fn, ms) => { timers.push(setTimeout(fn, ms)); };

    area.innerHTML = `
      <div class="gbar">
        <span>Raund <b id="sqRound">1/${TOTAL}</b></span>
        <span>Ball <b id="sqScore">0</b></span>
        <span>Xato <b id="sqErr">0</b></span>
        <span class="muted" id="sqMsg">Tayyorlaning…</span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="simon" id="simonGrid">
        ${pads.map((e, i) => `<button class="simon-pad" data-i="${i}">${e}</button>`).join('')}
      </div>
      <p class="hint">Emojilar yonadi. Tartibni eslab qoling va xuddi shu tartibda bosing.</p>`;
    const grid = $('#simonGrid');
    const msg = $('#sqMsg');
    $('#gBack').onclick = () => { ended = true; timers.forEach(clearTimeout); initGames(); };

    function lit(i, ms) {
      const el = grid.querySelector('[data-i="' + i + '"]');
      if (!el) return;
      el.classList.add('lit');
      wait(() => el.classList.remove('lit'), ms);
    }

    function playSeq() {
      showing = true;
      step = 0;
      msg.textContent = 'Tomosha qiling…';
      seq.forEach((p, k) => {
        wait(() => { if (!ended) { lit(p, 420); sfx('tap'); } }, k * 640);
        wait(() => { if (k === seq.length - 1 && !ended) { showing = false; msg.textContent = 'Endi siz boshing!'; step = 0; } }, k * 640 + 620);
      });
    }

    function nextRound() {
      if (ended) return;
      round++;
      if (round > TOTAL) { finish(); return; }
      seq = Array.from({ length: 2 + round }, () => rnd(4));
      $('#sqRound').textContent = round + '/' + TOTAL;
      $('#sqMsg').textContent = 'Tayyorlaning…';
      wait(playSeq, 650);
    }

    grid.addEventListener('click', e => {
      const b = e.target.closest('.simon-pad');
      if (!b || ended || showing || round > TOTAL) return;
      const i = +b.dataset.i;
      lit(i, 200);
      sfx('tap');
      if (i === seq[step]) {
        step++;
        if (step === seq.length) {
          score += 8 * seq.length;
          $('#sqScore').textContent = score;
          sfx('ok');
          msg.textContent = '✅ To\'g\'ri!';
          wait(nextRound, 800);
        }
      } else {
        errs++;
        score = Math.max(0, score - 2);
        $('#sqErr').textContent = errs;
        $('#sqScore').textContent = score;
        sfx('no');
        msg.textContent = '❌ Xato — ketma-ketlikni yana ko\'ring';
        const el = grid.querySelector('[data-i="' + i + '"]');
        if (el) { el.classList.add('bad'); wait(() => el.classList.remove('bad'), 450); }
        showing = true;
        wait(playSeq, 900);
      }
    });

    function finish() {
      ended = true;
      timers.forEach(clearTimeout);
      sfx(errs <= 1 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">${errs === 0 ? '🏆' : '🔔'}</span>
        <h3>${errs === 0 ? 'Xotirangiz zo\'r!' : "O'yin tugadi"}</h3>
        <p>Raundlar: <b>${TOTAL}</b> • Ball: <b>${score}</b> • Xatolar: <b>${errs}</b></p>
        <button class="btn primary" id="sqAgain">↻ Yana o'ynash</button>
        <button class="btn" id="sqBack">← O'yinlar</button>
      </div>`;
      $('#sqAgain').onclick = startSimon;
      $('#sqBack').onclick = initGames;
    }

    nextRound();
  }

  function startWord() {
    const area = $('#gArea');
    const TOTAL = 5, SEC = 18;
    let round = 0, score = 0, errs = 0, done = 0, left = 0;
    let cur = null, placed = [], locked = false, tId = null, ended = false;

    area.innerHTML = `
      <div class="gbar">
        <span>Raund <b id="wdRound">1/${TOTAL}</b></span>
        <span>Ball <b id="wdScore">0</b></span>
        <span>⏱ <b id="wdTime">${SEC}</b> s</span>
        <span>Xato <b id="wdErr">0</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="scbox">
        <p class="scprompt">Harflarni yig'ib so'zni tiklang</p>
        <div class="scslots" id="scSlots"></div>
        <div class="scletters" id="scLetters"></div>
        <div class="scrow">
          <button class="btn sm" id="scUndo">⌫ O'chirish</button>
          <button class="btn sm" id="scClear">↺ Tozalash</button>
        </div>
      </div>`;
    $('#gBack').onclick = () => { ended = true; clearInterval(tId); initGames(); };
    const slotsEl = $('#scSlots'), lettersEl = $('#scLetters');

    function draw() {
      slotsEl.innerHTML = cur.word.split('').map((ch, i) =>
        `<span class="scslot${placed[i] !== undefined ? ' filled' : ''}">${placed[i] !== undefined ? cur.letters[placed[i]] : '·'}</span>`).join('');
      lettersEl.innerHTML = cur.letters.map((ch, i) =>
        `<button class="scletter" data-i="${i}"${placed.includes(i) ? ' disabled' : ''}>${ch}</button>`).join('');
    }

    lettersEl.addEventListener('click', e => {
      const b = e.target.closest('.scletter');
      if (!b || ended || locked || b.disabled) return;
      placed.push(+b.dataset.i);
      sfx('tap');
      draw();
      if (placed.length === cur.word.length) check();
    });
    $('#scUndo').onclick = () => { if (ended || locked || !placed.length) return; placed.pop(); draw(); sfx('tap'); };
    $('#scClear').onclick = () => { if (ended || locked) return; placed = []; draw(); sfx('tap'); };

    function check() {
      const guess = placed.map(i => cur.letters[i]).join('');
      if (guess === cur.word) {
        locked = true;
        clearInterval(tId);
        done++;
        score += 10 + Math.max(0, left);
        $('#wdScore').textContent = score;
        sfx('ok');
        slotsEl.classList.add('ok');
        setTimeout(nextRound, 650);
      } else {
        errs++;
        score = Math.max(0, score - 2);
        $('#wdErr').textContent = errs;
        $('#wdScore').textContent = score;
        sfx('no');
        slotsEl.classList.add('bad');
        locked = true;
        setTimeout(() => { slotsEl.classList.remove('bad'); placed = []; locked = false; draw(); }, 550);
      }
    }

    function nextRound() {
      if (ended) return;
      slotsEl.classList.remove('ok');
      round++;
      if (round > TOTAL) { finish(); return; }
      left = SEC;
      cur = wordRound(s);
      placed = [];
      locked = false;
      $('#wdRound').textContent = round + '/' + TOTAL;
      $('#wdTime').textContent = left;
      draw();
      clearInterval(tId);
      tId = setInterval(() => {
        if (ended || locked) return;
        if (panel.hidden) return;
        left--;
        $('#wdTime').textContent = Math.max(0, left);
        if (left <= 0) {
          clearInterval(tId);
          locked = true;
          sfx('no');
          placed = cur.word.split('').map((_, i) => i);
          slotsEl.innerHTML = cur.word.split('').map(ch => `<span class="scslot filled">${ch}</span>`).join('');
          setTimeout(nextRound, 950);
        }
      }, 1000);
    }

    function finish() {
      ended = true;
      clearInterval(tId);
      sfx(done >= 4 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">${done === TOTAL ? '🏆' : '🧩'}</span>
        <h3>${done === TOTAL ? "Hamma so'zlar tiklandi!" : "O'yin tugadi"}</h3>
        <p>To'g'ri: <b>${done}/${TOTAL}</b> • Ball: <b>${score}</b> • Xatolar: <b>${errs}</b></p>
        <button class="btn primary" id="wdAgain">↻ Yana o'ynash</button>
        <button class="btn" id="wdBack">← O'yinlar</button>
      </div>`;
      $('#wdAgain').onclick = startWord;
      $('#wdBack').onclick = initGames;
    }

    nextRound();
  }

  function startTrueFalse() {
    const area = $('#gArea');
    const TOTAL = 6, SEC = 10;
    let round = 0, score = 0, errs = 0, right = 0, left = 0;
    let cur = null, tId = null, ended = false, locked = false;

    area.innerHTML = `
      <div class="gbar">
        <span>Raund <b id="tfRound">1/${TOTAL}</b></span>
        <span>Ball <b id="tfScore">0</b></span>
        <span>⏱ <b id="tfTime">${SEC}</b> s</span>
        <span>Xato <b id="tfErr">0</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="tfbox">
        <p class="tfexpr" id="tfExpr"></p>
        <div class="tfrow">
          <button class="btn tfyes" id="tfTrue">✅ To'g'ri</button>
          <button class="btn tfno" id="tfFalse">❌ Yolg'on</button>
        </div>
      </div>`;
    $('#gBack').onclick = () => { ended = true; clearInterval(tId); initGames(); };
    const exprEl = $('#tfExpr');

    function answer(said) {
      if (ended || locked) return;
      locked = true;
      clearInterval(tId);
      if (said === cur.truth) {
        right++;
        score += 10 + Math.max(0, left);
        $('#tfScore').textContent = score;
        sfx('ok');
        exprEl.classList.add('ok');
      } else {
        errs++;
        score = Math.max(0, score - 2);
        $('#tfErr').textContent = errs;
        $('#tfScore').textContent = score;
        sfx('no');
        exprEl.classList.add('bad');
      }
      setTimeout(nextRound, 550);
    }
    $('#tfTrue').onclick = () => answer(true);
    $('#tfFalse').onclick = () => answer(false);

    function nextRound() {
      if (ended) return;
      exprEl.classList.remove('ok', 'bad');
      round++;
      if (round > TOTAL) { finish(); return; }
      left = SEC;
      cur = trueFalseRound();
      locked = false;
      $('#tfRound').textContent = round + '/' + TOTAL;
      $('#tfTime').textContent = left;
      exprEl.textContent = cur.expr;
      clearInterval(tId);
      tId = setInterval(() => {
        if (ended || locked) return;
        if (panel.hidden) return;
        left--;
        $('#tfTime').textContent = Math.max(0, left);
        if (left <= 0) {
          clearInterval(tId);
          locked = true;
          sfx('no');
          exprEl.classList.add('bad');
          exprEl.textContent = cur.expr + (cur.truth ? '  ✅' : '  ❌');
          setTimeout(nextRound, 900);
        }
      }, 1000);
    }

    function finish() {
      ended = true;
      clearInterval(tId);
      sfx(right >= 5 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">${right === TOTAL ? '🏆' : '⚖️'}</span>
        <h3>${right === TOTAL ? "Hammasi to'g'ri!" : "O'yin tugadi"}</h3>
        <p>To'g'ri: <b>${right}/${TOTAL}</b> • Ball: <b>${score}</b> • Xatolar: <b>${errs}</b></p>
        <button class="btn primary" id="tfAgain">↻ Yana o'ynash</button>
        <button class="btn" id="tfBack">← O'yinlar</button>
      </div>`;
      $('#tfAgain').onclick = startTrueFalse;
      $('#tfBack').onclick = initGames;
    }

    nextRound();
  }

  function startEmoji() {
    const area = $('#gArea');
    const TOTAL = 5, SEC = 12;
    let round = 0, score = 0, errs = 0, correctCount = 0, left = 0;
    let cur = null, tId = null, done = false, solved = false;

    area.innerHTML = `
      <div class="gbar">
        <span>Raund <b id="emRound">1/${TOTAL}</b></span>
        <span>Ball <b id="emScore">0</b></span>
        <span>⏱ <b id="emTime">${SEC}</b> s</span>
        <span>Xato <b id="emErr">0</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="emojibox">
        <p class="emojiprompt" id="emPrompt"></p>
        <div class="emojipic" id="emPic"></div>
        <div class="emojigrid${isMath ? ' num' : ''}" id="emGrid"></div>
      </div>`;
    $('#gBack').onclick = () => { done = true; clearInterval(tId); initGames(); };
    const grid = $('#emGrid');

    grid.addEventListener('click', e => {
      const c = e.target.closest('.emcell');
      if (!c || done || solved || c.disabled) return;
      const opt = cur.options[+c.dataset.i];
      if (opt.correct) {
        solved = true;
        clearInterval(tId);
        correctCount++;
        score += 10 + Math.max(0, left);
        $('#emScore').textContent = score;
        c.classList.add('ok');
        sfx('ok');
        setTimeout(nextRound, 560);
      } else {
        errs++;
        score = Math.max(0, score - 2);
        $('#emErr').textContent = errs;
        $('#emScore').textContent = score;
        c.classList.add('no');
        c.disabled = true;
        sfx('no');
      }
    });

    function nextRound() {
      if (done) return;
      round++;
      if (round > TOTAL) { finish(); return; }
      solved = false;
      left = SEC;
      cur = isMath ? emojiMathRound() : emojiWordRound(s);
      $('#emRound').textContent = round + '/' + TOTAL;
      $('#emTime').textContent = left;
      $('#emPrompt').innerHTML = esc(cur.prompt);
      $('#emPic').innerHTML = cur.pic || '';
      $('#emGrid').className = 'emojigrid' + (isMath ? ' num' : '');
      grid.innerHTML = cur.options.map((o, i) => '<button class="emcell" data-i="' + i + '">' + o.html + '</button>').join('');
      clearInterval(tId);
      tId = setInterval(() => {
        if (done || solved) return;
        if (panel.hidden) return;
        left--;
        $('#emTime').textContent = Math.max(0, left);
        if (left <= 0) {
          clearInterval(tId);
          solved = true;
          sfx('no');
          const i = cur.options.findIndex(o => o.correct);
          const el = grid.querySelector('[data-i="' + i + '"]');
          if (el) el.classList.add('ok');
          setTimeout(nextRound, 820);
        }
      }, 1000);
    }

    function finish() {
      done = true;
      clearInterval(tId);
      sfx(correctCount >= 4 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">${correctCount === TOTAL ? '🏆' : '🖼️'}</span>
        <h3>${correctCount === TOTAL ? "Hammasi to'g'ri topildi!" : "O'yin tugadi"}</h3>
        <p>To'g'ri: <b>${correctCount}/${TOTAL}</b> • Ball: <b>${score}</b> • Xatolar: <b>${errs}</b></p>
        <button class="btn primary" id="emAgain">↻ Yana o'ynash</button>
        <button class="btn" id="emBack">← O'yinlar</button>
      </div>`;
      $('#emAgain').onclick = startEmoji;
      $('#emBack').onclick = initGames;
    }

    nextRound();
  }

  function startMemory() {
    const area = $('#gArea');
    const pairs = memPairs(s, 4);
    let cards = [];
    pairs.forEach((p, i) => { cards.push({ id: i, txt: p[0] }, { id: i, txt: p[1] }); });
    cards = shuffle(cards);
    let open = [], moves = 0, matched = 0, lock = false;
    area.innerHTML = `
      <div class="gbar">
        <span>Yurish: <b id="mMoves">0</b></span>
        <span>Topildi: <b id="mFound">0/4</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="memgrid" id="memGrid">
        ${cards.map((c, i) => `<button class="memcard" data-i="${i}"><span class="memface">?</span></button>`).join('')}
      </div>`;
    $('#gBack').onclick = () => initGames();
    const grid = $('#memGrid');
    grid.addEventListener('click', e => {
      const el = e.target.closest('.memcard');
      if (!el || lock || el.classList.contains('open') || el.classList.contains('done')) return;
      const i = +el.dataset.i;
      el.classList.add('open');
      el.querySelector('.memface').textContent = cards[i].txt;
      sfx('tap');
      open.push(i);
      if (open.length < 2) return;
      moves++; $('#mMoves').textContent = moves;
      const a = open[0], b = open[1];
      open = [];
      lock = true;
      if (cards[a].id === cards[b].id) {
        setTimeout(() => {
          [a, b].forEach(k => { const c = grid.querySelector('[data-i="' + k + '"]'); if (c) { c.classList.add('done'); c.classList.remove('open'); } });
          matched++; $('#mFound').textContent = matched + '/4';
          sfx('ok');
          lock = false;
          if (matched === 4) finish();
        }, 320);
      } else {
        setTimeout(() => {
          [a, b].forEach(k => {
            const c = grid.querySelector('[data-i="' + k + '"]');
            if (c) { c.classList.remove('open'); c.querySelector('.memface').textContent = '?'; }
          });
          lock = false; sfx('no');
        }, 760);
      }
    });
    function finish() {
      const pts = Math.max(10, 200 - moves * 8);
      sfx('win');
      area.innerHTML = `<div class="result">
        <span class="remoji">🧠</span>
        <h3>Barcha juftlar topildi!</h3>
        <p>Yurishlar: <b>${moves}</b> • Ball: <b>${pts}</b></p>
        <button class="btn primary" id="mAgain">↻ Yana o'ynash</button>
        <button class="btn" id="mBack">← O'yinlar</button>
      </div>`;
      $('#mAgain').onclick = startMemory;
      $('#mBack').onclick = initGames;
    }
  }

  function startSprint() {
    const area = $('#gArea');
    let score = 0, left = 60, cur = null, done = false, tId;
    area.innerHTML = `
      <div class="gbar">
        <span>⏱ <b id="spTime">60</b> s</span>
        <span>Ball: <b id="spScore">0</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="sprint-q" id="spQ"></div>
      <div class="opts" id="spOpts"></div>`;
    $('#gBack').onclick = () => { done = true; clearInterval(tId); initGames(); };
    const optsEl = $('#spOpts');
    function next() {
      cur = quizItem(s);
      $('#spQ').innerHTML = '<span class="dbadge ' + cur.d + '">' + (cur.d === 'h' ? '🔥 Qiyin' : "⭐ O'rta") + '</span>' + esc(cur.q);
      optsEl.innerHTML = cur.opts.map((o, i) => '<button class="opt" data-i="' + i + '"><span class="k">' + 'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>').join('');
    }
    optsEl.addEventListener('click', e => {
      const b = e.target.closest('.opt');
      if (!b || done || !cur) return;
      const good = cur.opts[+b.dataset.i] === cur.a;
      b.classList.add(good ? 'correct' : 'wrong');
      if (good) { score += cur.d === 'h' ? 2 : 1; $('#spScore').textContent = score; sfx('ok'); }
      else {
        sfx('no');
        const right = optsEl.querySelectorAll('.opt')[cur.opts.indexOf(cur.a)];
        if (right) right.classList.add('correct');
      }
      cur = null;
      setTimeout(() => { if (!done) next(); }, 260);
    });
    tId = setInterval(() => {
      if (!document.body.contains(area)) { clearInterval(tId); return; }
      left--; $('#spTime').textContent = Math.max(0, left);
      if (left <= 0) { clearInterval(tId); done = true; finish(); }
    }, 1000);
    next();
    function finish() {
      sfx(score >= 10 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">⚡</span>
        <h3>Vaqt tugadi!</h3>
        <p>Ball: <b>${score}</b> • 60 soniya</p>
        <button class="btn primary" id="spAgain">↻ Yana o'ynash</button>
        <button class="btn" id="spBack">← O'yinlar</button>
      </div>`;
      $('#spAgain').onclick = startSprint;
      $('#spBack').onclick = initGames;
    }
  }

  function startFootball() {
    const area = $('#gArea');
    const ATH = ['🏃', '⛹️', '🏋️', '🤸', '🚴', '🏊', '🤾', '🏌️', '🧘', '🏇', '🤺', '🥊', '🥋'];
    const TOTAL = 5, SIZE = 25;
    let round = 0, score = 0, errs = 0, finds = 0, left = 0, ball = -1;
    let tId = null, done = false, solved = false;

    area.innerHTML = `
      <div class="gbar">
        <span>Raund <b id="fbRound">1/${TOTAL}</b></span>
        <span>Ball <b id="fbScore">0</b></span>
        <span>⏱ <b id="fbTime">15</b> s</span>
        <span>Xato <b id="fbErr">0</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="pitch"><div class="fgrid" id="fgrid"></div></div>
      <p class="hint">Emoji sportchilar orasidan <b>rasmli futbolchini</b> (to'p tepayotgan o'yinchi) toping.</p>`;
    $('#gBack').onclick = () => { done = true; clearInterval(tId); initGames(); };
    const grid = $('#fgrid');

    grid.addEventListener('click', e => {
      const c = e.target.closest('.fcell');
      if (!c || done || solved) return;
      const i = +c.dataset.i;
      if (i === ball) {
        solved = true;
        clearInterval(tId);
        finds++;
        score += 8 + Math.max(0, left);
        $('#fbScore').textContent = score;
        c.classList.add('ball');
        sfx('ok');
        setTimeout(nextRound, 720);
      } else {
        errs++;
        score = Math.max(0, score - 2);
        $('#fbErr').textContent = errs;
        $('#fbScore').textContent = score;
        c.classList.add('bad');
        setTimeout(() => c.classList.remove('bad'), 400);
        sfx('no');
      }
    });

    function nextRound() {
      if (done) return;
      round++;
      if (round > TOTAL) { finish(); return; }
      solved = false;
      left = 15;
      $('#fbRound').textContent = round + '/' + TOTAL;
      $('#fbTime').textContent = left;
      ball = rnd(SIZE);
      grid.innerHTML = Array.from({ length: SIZE }, (_, i) => i === ball
        ? `<button class="fcell" data-i="${i}" title="Futbolchi">${footballerSVG()}</button>`
        : `<button class="fcell" data-i="${i}">${ATH[rnd(ATH.length)]}</button>`).join('');
      clearInterval(tId);
      tId = setInterval(() => {
        if (done || solved) return;
        if (panel.hidden) return;
        left--;
        $('#fbTime').textContent = Math.max(0, left);
        if (left <= 0) {
          clearInterval(tId);
          solved = true;
          sfx('no');
          const el = grid.querySelector('[data-i="' + ball + '"]');
          if (el) el.classList.add('ball');
          setTimeout(nextRound, 850);
        }
      }, 1000);
    }

    function finish() {
      done = true;
      clearInterval(tId);
      sfx(finds >= 4 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">${finds === TOTAL ? '🏆' : '⚽'}</span>
        <h3>${finds === TOTAL ? 'Barcha futbolchilar topildi!' : "O'yin tugadi"}</h3>
        <p>Topildi: <b>${finds}/${TOTAL}</b> • Ball: <b>${score}</b> • Xatolar: <b>${errs}</b></p>
        <button class="btn primary" id="fbAgain">↻ Yana o'ynash</button>
        <button class="btn" id="fbBack">← O'yinlar</button>
      </div>`;
      $('#fbAgain').onclick = startFootball;
      $('#fbBack').onclick = initGames;
    }

    nextRound();
  }

  function startKeyboard() {
    const area = $('#gArea');
    const TOTAL = 6;
    let round = 0, score = 0, ok = 0, cur = null, locked = false, ended = false;

    area.innerHTML = `
      <div class="gbar">
        <span>Vazifa <b id="kbRound">1/${TOTAL}</b></span>
        <span>Ball <b id="kbScore">0</b></span>
        <span>To'g'ri <b id="kbOk">0</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="kbd" id="kbd">
        ${KEY_ROWS.map(row => '<div class="vkrow">' + row.map(k => '<button class="vk" data-k="' + esc(k) + '">' + esc(k) + '</button>').join('') + '</div>').join('')}
      </div>
      <div class="vkinfo" id="vkInfo"></div>
      <p class="vhint">Tugmani bosing yoki kompyuter klaviaturasidan bosing — vazifasini tushuntiraman.</p>
      <div class="vkchallenge">
        <p class="vkq" id="kbQ"></p>
        <div class="vkopts" id="kbOpts"></div>
      </div>`;

    const info = $('#vkInfo');

    function showKey(k) {
      const el = $$('.vk', $('#kbd')).find(b => b.dataset.k === k);
      if (el) {
        el.classList.add('lit');
        setTimeout(() => el.classList.remove('lit'), 500);
      }
      info.innerHTML = '<b>' + esc(k) + '</b><span>' + esc(KEY_INFO[k] || 'Bu tugma uchun izoh tayyorlanmoqda.') + '</span>';
      info.classList.remove('pop');
      void info.offsetWidth;
      info.classList.add('pop');
    }

    $('#kbd').addEventListener('click', e => {
      const b = e.target.closest('.vk');
      if (!b || ended) return;
      sfx('tap');
      showKey(b.dataset.k);
    });

    function onKey(e) {
      if (ended) return;
      let k;
      if ((e.ctrlKey || e.metaKey) && /^[a-zA-Z]$/.test(e.key)) k = 'Ctrl+' + e.key.toUpperCase();
      else k = KEY_MAP[e.key] || null;
      if (!k) return;
      if (['Tab', ' ', 'F1', 'F5', 'F11', 'F12', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault();
      showKey(k);
    }
    document.addEventListener('keydown', onKey);

    function cleanup() {
      ended = true;
      document.removeEventListener('keydown', onKey);
    }
    $('#gBack').onclick = () => { cleanup(); initGames(); };

    function nextQ() {
      if (ended) return;
      round++;
      if (round > TOTAL) { finish(); return; }
      locked = false;
      cur = KEY_CHALLENGE[rnd(KEY_CHALLENGE.length)];
      $('#kbRound').textContent = round + '/' + TOTAL;
      $('#kbQ').innerHTML = '<span class="dbadge m">⌨️ Vazifa</span>' + esc(cur.q);
      const opts = pick4(cur.a, KEY_POOL.filter(k => k !== cur.a));
      $('#kbOpts').innerHTML = opts.map(o => '<button class="vkopt" data-v="' + esc(o) + '">' + esc(o) + '</button>').join('');
    }

    $('#kbOpts').addEventListener('click', e => {
      const b = e.target.closest('.vkopt');
      if (!b || locked || ended) return;
      locked = true;
      if (b.dataset.v === cur.a) {
        ok++; score += 10;
        $('#kbOk').textContent = ok; $('#kbScore').textContent = score;
        sfx('ok');
        showKey(cur.a);
      } else {
        b.classList.add('no');
        const right = $$('.vkopt', $('#kbOpts')).find(x => x.dataset.v === cur.a);
        if (right) right.classList.add('ok');
        sfx('no');
      }
      setTimeout(nextQ, 1000);
    });

    function finish() {
      cleanup();
      sfx(ok >= 5 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">${ok === TOTAL ? '🏆' : '⌨️'}</span>
        <h3>${ok === TOTAL ? 'Klaviaturani yaxshi bilasiz!' : 'Klaviatura darsi tugadi'}</h3>
        <p>To'g'ri: <b>${ok}/${TOTAL}</b> • Ball: <b>${score}</b></p>
        <button class="btn primary" id="kbAgain">↻ Yana o'ynash</button>
        <button class="btn" id="kbBack">← O'yinlar</button>
      </div>`;
      $('#kbAgain').onclick = startKeyboard;
      $('#kbBack').onclick = initGames;
    }

    nextQ();
  }

  function startSpeak() {
    const area = $('#gArea');
    const TOTAL = 8;
    let round = 0, score = 0, ok = 0, cur = null, locked = false, ended = false;

    area.innerHTML = `
      <div class="gbar">
        <span>Raund <b id="rsRound">1/${TOTAL}</b></span>
        <span>Ball <b id="rsScore">0</b></span>
        <span>To'g'ri <b id="rsOk">0</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="spcard">
        <p class="spnote">🔊 Telefon ovozini yoqing. Ruschani eshitib, tarjimasini toping va ovoz chiqarib takrorlang.</p>
        <div class="ruphrase" id="rsPhrase"></div>
        <div class="rutranslit" id="rsTalaffuz"></div>
        <button class="btn primary spsay" id="rsSay">🔊 Eshitish</button>
        <div class="opts" id="rsOpts"></div>
        <div class="qres" id="rsRes"></div>
      </div>`;
    $('#gBack').onclick = () => { ended = true; stopSpeak(); initGames(); };

    function say() { if (cur && !ended) speak(cur[0], 'ru-RU'); }
    $('#rsSay').onclick = say;

    $('#rsOpts').addEventListener('click', e => {
      const b = e.target.closest('.opt');
      if (!b || locked || ended) return;
      locked = true;
      if (b.dataset.v === cur[1]) {
        ok++; score += 10;
        $('#rsOk').textContent = ok; $('#rsScore').textContent = score;
        $('#rsRes').className = 'qres ok show';
        $('#rsRes').innerHTML = "✅ To'g'ri! «" + esc(cur[0]) + '» — ' + esc(cur[1]) + '<br><small>Ovoz chiqarib takrorlang!</small>';
        sfx('ok');
      } else {
        b.classList.add('wrong');
        const right = $$('.opt', $('#rsOpts')).find(x => x.dataset.v === cur[1]);
        if (right) right.classList.add('correct');
        $('#rsRes').className = 'qres no show';
        $('#rsRes').innerHTML = '❌ Xato. «' + esc(cur[0]) + '» — ' + esc(cur[1]) + '.';
        sfx('no');
      }
      say();
      setTimeout(nextRound, 1900);
    });

    function nextRound() {
      if (ended) return;
      round++;
      if (round > TOTAL) { finish(); return; }
      locked = false;
      cur = RU_PHRASES[rnd(RU_PHRASES.length)];
      const others = shuffle(RU_PHRASES.filter(p => p[1] !== cur[1]));
      const opts = shuffle([cur[1]].concat(others.slice(0, 3).map(p => p[1])));
      $('#rsRound').textContent = round + '/' + TOTAL;
      $('#rsPhrase').textContent = cur[0];
      $('#rsTalaffuz').textContent = 'talaffuzi: ' + cur[2];
      $('#rsRes').className = 'qres';
      $('#rsRes').innerHTML = '';
      $('#rsOpts').innerHTML = opts.map((o, i) => '<button class="opt" data-v="' + esc(o) + '"><span class="k">' + 'ABCD'[i] + '</span><span>' + esc(o) + '</span></button>').join('');
      say();
    }

    function finish() {
      ended = true;
      stopSpeak();
      sfx(ok >= 6 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">${ok === TOTAL ? '🏆' : '🇷🇺'}</span>
        <h3>${ok === TOTAL ? 'Ajoyib, ruschani tushunasiz!' : 'Mashq tugadi'}</h3>
        <p>To'g'ri: <b>${ok}/${TOTAL}</b> • Ball: <b>${score}</b></p>
        <button class="btn primary" id="rsAgain">↻ Yana mashq</button>
        <button class="btn" id="rsBack">← O'yinlar</button>
      </div>`;
      $('#rsAgain').onclick = startSpeak;
      $('#rsBack').onclick = initGames;
    }

    nextRound();
  }

  function startLogic() {
    const area = $('#gArea');
    const TOTAL = 6, SEC = 20;
    let round = 0, score = 0, right = 0, left = 0, cur = null, locked = false, ended = false, tId = null;

    area.innerHTML = `
      <div class="gbar">
        <span>Raund <b id="lgRound">1/${TOTAL}</b></span>
        <span>Ball <b id="lgScore">0</b></span>
        <span>⏱ <b id="lgTime">${SEC}</b> s</span>
        <span>To'g'ri <b id="lgOk">0</b></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="lgbox">
        <p class="lgprompt">Ketma-ketlikdagi qonuniyatni toping</p>
        <div class="seqrow" id="lgSeq"></div>
        <div class="opts lgold" id="lgOpts"></div>
      </div>`;
    $('#gBack').onclick = () => { ended = true; clearInterval(tId); initGames(); };

    $('#lgOpts').addEventListener('click', e => {
      const b = e.target.closest('.opt');
      if (!b || locked || ended) return;
      locked = true;
      clearInterval(tId);
      if (b.dataset.v === String(cur.ans)) {
        right++; score += 10 + Math.max(0, left);
        $('#lgOk').textContent = right;
        b.classList.add('correct');
        sfx('ok');
      } else {
        score = Math.max(0, score - 2);
        b.classList.add('wrong');
        const correct = $$('.opt', $('#lgOpts')).find(x => x.dataset.v === String(cur.ans));
        if (correct) correct.classList.add('correct');
        sfx('no');
      }
      $('#lgScore').textContent = score;
      setTimeout(nextRound, 900);
    });

    function nextRound() {
      if (ended) return;
      round++;
      if (round > TOTAL) { finish(); return; }
      locked = false; left = SEC;
      cur = logicRound();
      $('#lgRound').textContent = round + '/' + TOTAL;
      $('#lgTime').textContent = left;
      $('#lgSeq').innerHTML = cur.seq.map(n => '<span class="seqchip">' + n + '</span>').join('') + '<span class="seqchip q">?</span>';
      $('#lgOpts').innerHTML = cur.opts.map((o, i) => '<button class="opt" data-v="' + o + '"><span class="k">' + 'ABCD'[i] + '</span><span>' + o + '</span></button>').join('');
      clearInterval(tId);
      tId = setInterval(() => {
        if (ended || locked) return;
        if (panel.hidden) return;
        left--;
        $('#lgTime').textContent = Math.max(0, left);
        if (left <= 0) {
          clearInterval(tId);
          locked = true;
          score = Math.max(0, score - 2);
          $('#lgScore').textContent = score;
          sfx('no');
          const correct = $$('.opt', $('#lgOpts')).find(x => x.dataset.v === String(cur.ans));
          if (correct) correct.classList.add('correct');
          setTimeout(nextRound, 900);
        }
      }, 1000);
    }

    function finish() {
      ended = true; clearInterval(tId);
      sfx(right >= 5 ? 'win' : 'tap');
      area.innerHTML = `<div class="result">
        <span class="remoji">${right === TOTAL ? '🏆' : '🧮'}</span>
        <h3>${right === TOTAL ? "Aql charxlandi!" : "Mashq tugadi"}</h3>
        <p>To'g'ri: <b>${right}/${TOTAL}</b> • Ball: <b>${score}</b></p>
        <button class="btn primary" id="lgAgain">↻ Yana o'ynash</button>
        <button class="btn" id="lgBack">← O'yinlar</button>
      </div>`;
      $('#lgAgain').onclick = startLogic;
      $('#lgBack').onclick = initGames;
    }

    nextRound();
  }

  function startWatch() {
    const area = $('#gArea');
    const ROUNDS = 3;
    let round = 0, score = 0, ended = false, phase = 'show', sel = new Set(), target = new Set(), cells = [], tId = null;
    const timers = [];
    const wait = (fn, ms) => timers.push(setTimeout(fn, ms));

    const base = (EMOJI_SETS[s.id] || EMOJI_SETS.ona).map(p => p[1]).concat(EMOJI_EXTRA);
    const pool = Array.from(new Set(base));

    area.innerHTML = `
      <div class="gbar">
        <span>Raund <b id="wtRound">1/${ROUNDS}</b></span>
        <span>Ball <b id="wtScore">0</b></span>
        <span class="muted" id="wtMsg"></span>
        <button class="btn sm" id="gBack">← O'yinlar</button>
      </div>
      <div class="watchgrid" id="wtGrid"></div>
      <div class="wtrow">
        <button class="btn primary" id="wtCheck" hidden>Tekshirish ✓</button>
      </div>
      <p class="hint">Emojilar 3 soniya ko'rinadi. Yashiringach, ular turgan kataklarni bosing.</p>`;
    $('#gBack').onclick = () => { ended = true; timers.forEach(clearTimeout); clearInterval(tId); initGames(); };

    const grid = $('#wtGrid'), msg = $('#wtMsg'), checkBtn = $('#wtCheck');
    $('#wtCheck').onclick = submit;

    function draw() {
      grid.innerHTML = cells.map((em, i) => {
        let content = '', cls = 'watchcell';
        if (phase === 'show') {
          content = em || '';
          if (!em) cls += ' empty';
        } else {
          content = '❓';
          if (sel.has(i)) cls += ' sel';
        }
        return '<button class="' + cls + '" data-i="' + i + '">' + content + '</button>';
      }).join('');
    }

    function newRound() {
      if (ended) return;
      round++;
      if (round > ROUNDS) { finish(); return; }
      phase = 'show'; sel = new Set(); target = new Set();
      cells = Array.from({ length: 12 }, () => null);
      const emojis = shuffle(pool.slice()).slice(0, 6);
      const positions = shuffle([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 6);
      positions.forEach((p, i) => { cells[p] = emojis[i]; target.add(p); });
      $('#wtRound').textContent = round + '/' + ROUNDS;
      msg.textContent = 'Eslab qoling!';
      checkBtn.hidden = true;
      draw();
      let sec = 3;
      clearInterval(tId);
      tId = setInterval(() => {
        if (ended) { clearInterval(tId); return; }
        sec--;
        if (sec > 0) { msg.textContent = 'Eslab qoling: ' + sec; return; }
        clearInterval(tId);
        phase = 'pick';
        msg.textContent = 'Endi kataklarni bosing';
        draw();
        checkBtn.hidden = false;
      }, 1000);
    }

    grid.addEventListener('click', e => {
      const b = e.target.closest('.watchcell');
      if (!b || ended || phase !== 'pick') return;
      const i = +b.dataset.i;
      if (sel.has(i)) sel.delete(i); else sel.add(i);
      sfx('tap');
      draw();
    });

    function submit() {
      if (ended || phase !== 'pick') return;
      if (!sel.size) { toast('Kamida bitta katakni tanlang'); return; }
      phase = 'review';
      checkBtn.hidden = true;
      let hit = 0, miss = 0;
      sel.forEach(i => { if (target.has(i)) hit++; else miss++; });
      score = Math.max(0, score + hit * 10 - miss * 3);
      $('#wtScore').textContent = score;
      grid.innerHTML = cells.map((em, i) => {
        let cls = 'watchcell', content = em || '';
        if (target.has(i)) { cls += ' ok'; if (!sel.has(i) && !em) content = '✓'; }
        if (sel.has(i) && !target.has(i)) { cls += ' no'; content = '❌'; }
        return '<button class="' + cls + '" data-i="' + i + '" disabled>' + content + '</button>';
      }).join('');
      msg.textContent = 'Topildi: ' + hit + '/6' + (miss ? ' • xato: ' + miss : '');
      sfx(hit === 6 ? 'ok' : 'tap');
      wait(newRound, 1600);
    }

    function finish() {
      ended = true;
      clearInterval(tId); timers.forEach(clearTimeout);
      sfx('win');
      area.innerHTML = `<div class="result">
        <span class="remoji">👀</span>
        <h3>Xotira mashqi tugadi!</h3>
        <p>Ball: <b>${score}</b> • Raundlar: <b>${ROUNDS}</b></p>
        <button class="btn primary" id="wtAgain">↻ Yana o'ynash</button>
        <button class="btn" id="wtBack">← O'yinlar</button>
      </div>`;
      $('#wtAgain').onclick = startWatch;
      $('#wtBack').onclick = initGames;
    }

    newRound();
  }
}

/* ================= 3. Video darslar ================= */
function ytId(url) {
  let u; try { u = new URL(String(url).trim()); } catch (e) { return null; }
  const host = u.hostname.replace(/^www\./, '');
  if (host === 'youtu.be') return (u.pathname.split('/')[1] || '').slice(0, 11) || null;
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    if (u.searchParams.get('v')) return u.searchParams.get('v').slice(0, 11);
    const m = u.pathname.match(/\/(embed|shorts|v)\/([\w-]{11})/); if (m) return m[2];
  }
  return null;
}

function initVideo() {
  const panel = $('#videoPanel');
  const s = subject;
  let videos = LS.get('videos', []);

  panel.innerHTML = `
    <div class="vplayer" id="vplayer" hidden></div>
    <form class="vadd" id="vadd">
      <input id="vTitle" placeholder="Video nomi (masalan: Ingliz alifbosi)" autocomplete="off" required>
      <input id="vUrl" placeholder="YouTube havolasi (https://youtu.be/...)" autocomplete="off" required>
      <button class="btn primary" type="submit">+ Qo'shish</button>
    </form>
    <div class="vlist" id="vlist"></div>
    <p class="hint">Video yuklanmaydi — YouTube'dagi tayyor darsni havolasi bilan qo'shamiz. Bir marta qo'shsangiz, shu qurilmada saqlanadi.</p>`;

  const list = $('#vlist'), player = $('#vplayer');
  const save = () => LS.set('videos', videos);

  function render() {
    const mine = videos.filter(v => v.sub === s.id);
    if (!mine.length) {
      list.innerHTML = '<div class="vempty">Bu fanga hali video qo\'shilmagan. Yuqoridagi maydonlarga YouTube havolasini qo\'shing.</div>';
      return;
    }
    list.innerHTML = mine.map(v => `
      <div class="vcard">
        <img class="vthumb" src="https://img.youtube.com/vi/${v.id}/mqdefault.jpg" alt="" loading="lazy">
        <b class="vtitle">${esc(v.title)}</b>
        <div class="vacts">
          <button class="iconbtn vplay" data-id="${v.id}" title="Ochish">▶</button>
          <button class="iconbtn vdel" data-id="${v.id}" title="O'chirish">🗑</button>
        </div>
      </div>`).join('');
  }

  list.addEventListener('click', e => {
    const play = e.target.closest('.vplay'), del = e.target.closest('.vdel');
    if (play) {
      player.hidden = false;
      player.innerHTML = '<iframe src="https://www.youtube.com/embed/' + play.dataset.id + '" title="video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><button class="btn sm" id="vclose">✕ Yopish</button>';
      $('#vclose').onclick = () => { player.hidden = true; player.innerHTML = ''; };
      player.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    if (del) {
      const id = del.dataset.id;
      videos = videos.filter(v => !(v.id === id && v.sub === s.id));
      save(); render(); toast('O\'chirildi');
    }
  });

  $('#vadd').addEventListener('submit', ev => {
    ev.preventDefault();
    const title = $('#vTitle').value.trim(), url = $('#vUrl').value.trim();
    const id = ytId(url);
    if (!id) { toast('YouTube havolasi noto\'g\'ri'); return; }
    if (!title) { toast('Video nomini yozing'); return; }
    if (videos.some(v => v.id === id && v.sub === s.id)) { toast('Bu video allaqachon bor'); return; }
    videos.unshift({ id: id, title: title, sub: s.id, lang: 'ru' });
    save(); $('#vTitle').value = ''; $('#vUrl').value = '';
    render(); sfx('ok'); toast('✅ Video qo\'shildi');
  });

  render();
}

/* ================= 4. Dars taymeri ================= */
function initTimer() {
  const panel = $('#timerPanel');
  $('#wsLock').hidden = !isLocked();

  panel.innerHTML = `
    <div class="timer">
      <div class="clock" id="clock">--:--</div>
      <p class="clockmsg" id="clockMsg"></p>
      <div class="presets" id="presets">
        <button data-m="5">5 daq</button><button data-m="10">10 daq</button>
        <button data-m="15">15 daq</button><button data-m="25">25 daq</button><button data-m="45">45 daq</button>
      </div>
      <div class="trow">
        <input id="mins" type="number" min="1" max="180" value="15" inputmode="numeric"> daqiqa
        <button class="btn primary" id="startBtn">▶ Darsni boshlash</button>
        <button class="btn" id="stopBtn">⏹ To'xtatish</button>
      </div>
      <label class="chk"><input type="checkbox" id="vib" ${LS.get('vib', true) !== false ? 'checked' : ''}> Telefon tebransin va jiringlasin (Android)</label>
      <p class="hint">Vaqt tugamaguncha bu saytdan chiqib bo'lmaydi: «Fanlar» bloklanadi va sahifani yopsangiz ogohlantiradi. Brauzer oynasini majburan yopishni to'sa olmaymiz — bu «yumshoq qulf».</p>
    </div>`;

  const clock = $('#clock'), msg = $('#clockMsg');
  let vib = LS.get('vib', true) !== false;
  let ringing = null;

  function render() {
    const lock = getLock();
    if (lock) {
      clock.textContent = fmtTime(lock.until - Date.now());
      clock.classList.add('run');
      msg.textContent = '📚 Dars davom etmoqda — chiqish qulfda';
      $('#startBtn').disabled = true; $('#stopBtn').disabled = false;
      $('#wsLock').hidden = false;
      $('#backBtn').classList.add('blocked');
    } else {
      const m = +$('#mins').value || 15;
      clock.textContent = fmtTime(m * 60000);
      clock.classList.remove('run');
      msg.textContent = 'Vaqtni tanlab, «Darsni boshlash»ni bosing';
      $('#startBtn').disabled = false; $('#stopBtn').disabled = true;
      $('#wsLock').hidden = true;
      $('#backBtn').classList.remove('blocked');
    }
  }

  function ringOnce() { sfx('ring'); if (vib && navigator.vibrate) { try { navigator.vibrate([180, 120, 180]); } catch (e) { } } }

  function start() {
    if (isLocked()) { toast('Dars allaqachon ketmoqda'); return; }
    const m = Math.min(180, Math.max(1, +$('#mins').value || 15));
    setLock(Date.now() + m * 60000, subject.id);
    LS.set('last', subject.id);
    sfx('ring');
    toast('📚 Dars boshlandi: ' + m + ' daqiqa. Chiqish qulfda.');
    render();
    if (!ringing) ringing = setInterval(() => { if (isLocked()) ringOnce(); else { clearInterval(ringing); ringing = null; render(); } }, 30000);
  }

  function tick() {
    if (!panel.isConnected) return;
    const was = !!clock.classList.contains('run');
    const lock = getLock();
    if (lock) { clock.textContent = fmtTime(lock.until - Date.now()); }
    else if (was) { sfx('win'); toast('✅ Dars tugadi! Endi chiqsiz bo\'ladi.'); render(); }
  }
  if (!window.__timerTick) window.__timerTick = setInterval(tick, 500);
  window.__renderTimer = render;

  $('#startBtn').onclick = start;
  $('#stopBtn').onclick = () => { if (isLocked()) { toast("⏳ Vaqt tugamaguncha to'xtatib bo'lmaydi"); sfx('no'); } };
  $('#presets').addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    $('#mins').value = b.dataset.m; if (!isLocked()) render(); sfx('tap');
  });
  $('#mins').addEventListener('input', () => { if (!isLocked()) render(); });
  $('#vib').addEventListener('change', e => { vib = e.target.checked; LS.set('vib', vib); });

  render();
  if (isLocked() && !ringing) ringing = setInterval(() => { if (isLocked()) ringOnce(); else { clearInterval(ringing); ringing = null; render(); } }, 30000);
}

/* ================= Kalit oynasi ================= */
function openKeyModal() {
  const m = $('#keyModal');
  const has = !!LS.get('key', '');
  $('#keyInput').value = '';
  $('#keyState').textContent = has ? '✅ Kalit ulangan' : '⚠️ Kalit kiritilmagan';
  $('#keyState').className = 'kstate ' + (has ? 'ok' : 'no');
  m.hidden = false;
  setTimeout(() => $('#keyInput').focus(), 30);
}
function closeKeyModal() { $('#keyModal').hidden = true; }

function initKey() {
  $('#keyBtn').onclick = openKeyModal;
  $('#keyClose').onclick = closeKeyModal;
  $('#keyModal').addEventListener('click', e => { if (e.target === $('#keyModal')) closeKeyModal(); });
  $('#keySave').onclick = async () => {
    const v = $('#keyInput').value.trim();
    if (v.length < 20) { toast('Kalit juda qisqa'); return; }
    LS.set('key', v);
    geminiModels = null;
    $('#keyInput').value = '';
    $('#keyState').textContent = '⏳ Kalit tekshirilmoqda...';
    $('#keyState').className = 'kstate';
    let ok = false, model = '';
    try {
      const list = await fetchGeminiModels(v, true);
      ok = true;
      model = list && list[0] ? list[0] : '';
    } catch (err) {
      if (err.status === 400 || err.status === 403) LS.del('key');
    }
    if (ok) {
      $('#keyState').textContent = '✅ Kalit ishlaydi' + (model ? ' — model: ' + model : '') + '. Endi ingliz tili ustozidan to\'liq AI dars olasiz.';
      $('#keyState').className = 'kstate ok';
      toast('✅ Kalit saqlandi'); sfx('ok');
      if (subject) initAI();
      setTimeout(closeKeyModal, 1400);
    } else {
      const invalid = !LS.get('key', '');
      $('#keyState').textContent = invalid
        ? "❌ Kalit noto'g'ri yoki bloklangan — aistudio.google.com/app/apikey dan yangi kalit oling."
        : "Kalit saqlandi, lekin hozir tekshirib bo'lmadi (internet?). Suhbatda qayta uriniladi.";
      $('#keyState').className = 'kstate ' + (invalid ? 'no' : 'ok');
      if (subject) initAI();
    }
  };
  $('#keyClear').onclick = () => {
    LS.del('key');
    geminiModels = null;
    $('#keyState').textContent = 'Kalit o\'chirildi'; $('#keyState').className = 'kstate no';
    toast('Kalit o\'chirildi');
    if (subject) initAI();
  };
}

/* ================= Ishga tushirish ================= */
function init() {
  initKey();
  $('#tabs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    switchTab(b.dataset.tab); sfx('tap');
  });
  $('#backBtn').onclick = () => {
    if (isLocked()) { toast('🔒 Dars tugamaguncha «Fanlar»ga qaytib bo\'lmaydi'); sfx('no'); return; }
    showLanding();
  };
  $('#subjects').addEventListener('click', e => {
    const b = e.target.closest('.subcard'); if (!b) return;
    if (isLocked()) { toast('🔒 Dars tugamaguncha fan almashtirib bo\'lmaydi'); return; }
    openSubject(b.dataset.sub); sfx('tap');
  });
  $('#resumeBtn').onclick = () => { const l = getLock(); if (l && l.sub) openSubject(l.sub); };

  const lock = getLock();
  if (lock && lock.sub) {
    // Dars davom etayotgan bo'lsa, to'g'ridan-to'g'ri o'sha fanga qaytamiz
    openSubject(lock.sub);
  } else {
    showLanding();
  }
  setInterval(() => {
    const l = getLock();
    const banner = $('#lockBanner');
    if (l && !$('#landing').hidden) {
      banner.hidden = false;
      $('#lockBannerMsg').textContent = 'Qoldi: ' + fmtTime(l.until - Date.now());
    } else if (!l && banner && !banner.hidden) {
      banner.hidden = true; renderSubjects();
    }
    const wl = $('#wsLock'); if (wl) wl.hidden = !l;
    const bb = $('#backBtn'); if (bb) bb.classList.toggle('blocked', !!l);
  }, 1000);
}

document.addEventListener('DOMContentLoaded', init);
