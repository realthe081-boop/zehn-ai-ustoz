/* Offline teaching engine: grammar rules, scoring and fallbacks.
   Everything here works without any API key. It only analyses the text it
   receives — it never claims acoustic/phoneme analysis it cannot do. */

import { levelContent, LESSONS } from './content.js';

const IRREGULAR = {
  go: 'went', eat: 'ate', see: 'saw', do: 'did', have: 'had', buy: 'bought',
  come: 'came', take: 'took', make: 'made', write: 'wrote', run: 'ran',
  drink: 'drank', speak: 'spoke', give: 'gave', know: 'knew', get: 'got',
  tell: 'told', think: 'thought', say: 'said', find: 'found', meet: 'met',
  leave: 'left', bring: 'brought', begin: 'began', feel: 'felt', keep: 'kept',
  pay: 'paid', wear: 'wore', win: 'won', fall: 'fell', sit: 'sat', sleep: 'slept',
  watch: 'watched', play: 'played', visit: 'visited', study: 'studied',
  live: 'lived', work: 'worked', cook: 'cooked', travel: 'travelled',
  arrive: 'arrived', finish: 'finished', call: 'called', walk: 'walked',
  talk: 'talked', help: 'helped', stay: 'stayed', want: 'wanted'
};

const THIRD = {
  go: 'goes', do: 'does', have: 'has', study: 'studies', watch: 'watches',
  teach: 'teaches', play: 'plays', work: 'works', live: 'lives', like: 'likes',
  want: 'wants', need: 'needs', eat: 'eats', write: 'writes', run: 'runs',
  speak: 'speaks', read: 'reads', take: 'takes', make: 'makes'
};

const PAST_CONTEXT = /\b(yesterday|last night|last weekend|last week|last month|last year|last summer|last winter|ago|this morning|in\s(19|20)\d{2})\b/i;
const SUBJECT = '(I|you|he|she|it|we|they|[A-Z][a-z]+)';

// The subject pattern is matched case-insensitively, so a lower-case word like
// "and" can be captured as [A-Z][a-z]+. Only real pronouns or capitalised
// nouns (names, "My teacher...") may act as the subject here.
function subjectOk(s) {
  return /^(i|you|he|she|it|we|they)$/i.test(s) || /^[A-Z]/.test(s);
}

function thirdOk(s) {
  if (/^(he|she|it)$/i.test(s)) return true;
  return /^[A-Z]/.test(s) && !/^(I|You|We|They)$/.test(s);
}

function addError(errors, wrong, right, explain_uz) {
  if (!wrong || !right || wrong.toLowerCase() === right.toLowerCase()) return;
  if (errors.some(e => e.wrong.toLowerCase() === wrong.toLowerCase() && e.right.toLowerCase() === right.toLowerCase())) return;
  if (errors.length >= 6) return;
  errors.push({ wrong, right, explain_uz });
}

export function correctOffline(input) {
  const original = String(input || '').trim();
  let text = original;
  const errors = [];
  if (!text) {
    return { original, corrected: '', errors: [], summary_uz: 'Matn bo‘sh.', score: 0, changed: false };
  }

  const past = PAST_CONTEXT.test(text);

  // 1) Past-time context with a base verb: He go ... yesterday -> He went ...
  if (past) {
    for (const [base, p] of Object.entries(IRREGULAR)) {
      const re = new RegExp(`\\b(${SUBJECT})\\s+(${base})\\b`, 'i');
      const m = text.match(re);
      if (m && subjectOk(m[1])) {
        const right = `${m[1]} ${p}`;
        text = text.replace(re, right);
        addError(errors, m[0], right,
          `«${PAST_CONTEXT.exec(original)?.[0] || 'O‘tgan zamon'}» o‘tgan zamonni bildiradi. Shuning uchun «${base}» emas, «${p}» ishlatiladi.`);
        break;
      }
    }
  }

  // 2) Third person singular present: She go -> She goes
  if (!past) {
    for (const [base, third] of Object.entries(THIRD)) {
      const re = new RegExp(`\\b(he|she|it|[A-Z][a-z]+)\\s+(${base})\\b`, 'i');
      const m = text.match(re);
      if (m && thirdOk(m[1])) {
        const right = `${m[1]} ${third}`;
        text = text.replace(re, right);
        addError(errors, m[0], right,
          `«he/she/it» yoki birlik ot bilan hozirgi zamonda fe’lga -s qo‘shiladi: «${base}» → «${third}».`);
        break;
      }
    }
  }

  // 3) "didn't went" -> "didn't go"
  {
    const re = new RegExp(`\\b(didn['’]?t|did not)\\s+(${Object.values(IRREGULAR).join('|')})\\b`, 'i');
    const m = text.match(re);
    if (m) {
      const pastForm = m[2].toLowerCase();
      const base = Object.keys(IRREGULAR).find(k => IRREGULAR[k] === pastForm) || pastForm;
      const right = `${m[1]} ${base}`;
      text = text.replace(re, right);
      addError(errors, m[0], right, '«didn’t» dan keyin fe’lning boshlang‘ich shakli keladi.');
    }
  }

  // 4) Subject-verb agreement with have/has and do/does
  {
    let m = text.match(/\b(he|she|it|[A-Z][a-z]+)\s+(have|don['’]?t|do not)\b/i);
    if (m && thirdOk(m[1])) {
      const repl = m[2].toLowerCase().startsWith('have') ? 'has' : m[2].toLowerCase().startsWith('don') ? 'doesn’t' : 'does not';
      const right = `${m[1]} ${repl}`;
      text = text.replace(m[0], right);
      addError(errors, m[0], right, '«he/she/it» bilan «has» va «doesn’t» ishlatiladi.');
    }
    m = text.match(/\b(I|you|we|they)\s+(has|doesn['’]?t|does not)\b/i);
    if (m) {
      const repl = m[2].toLowerCase().startsWith('has') ? 'have' : m[2].toLowerCase().startsWith('does') ? 'don’t' : 'do not';
      const right = `${m[1]} ${repl}`;
      text = text.replace(m[0], right);
      addError(errors, m[0], right, '«I/you/we/they» bilan «have» va «don’t» ishlatiladi.');
    }
    m = text.match(/\b(I|you|we|they)\s+(goes|does|has)\b/i);
    if (m) {
      const map = { goes: 'go', does: 'do', has: 'have' };
      const right = `${m[1]} ${map[m[2].toLowerCase()]}`;
      text = text.replace(m[0], right);
      addError(errors, m[0], right, '«I/you/we/they» bilan fe’l -s qabul qilmaydi.');
    }
    m = text.match(/\b(you|we|they)\s+was\b/i);
    if (m) {
      const right = `${m[1]} were`;
      text = text.replace(m[0], right);
      addError(errors, m[0], right, '«you/we/they» bilan «were» ishlatiladi.');
    }
    m = text.match(/\b(he|she|it|[A-Z][a-z]+)\s+were\b/);
    if (m && subjectOk(m[1])) {
      const right = `${m[1]} was`;
      text = text.replace(m[0], right);
      addError(errors, m[0], right, '«he/she/it» bilan «was» ishlatiladi.');
    }
    m = text.match(/\bI\s+were\b/);
    if (m) {
      const right = 'I was';
      text = text.replace(m[0], right);
      addError(errors, m[0], right, '«I» bilan «was» ishlatiladi.');
    }
  }

  const phraseRules = [
    [/\bI am agree\b/gi, 'I agree', '«agree» — fe’l, shuning uchun «am» kerak emas.'],
    [/\bI have (\d{1,3}) years\b/gi, 'I am $1 years old', 'Yosh aytishda «I am ... years old» ishlatiladi, «have» emas.'],
    [/\bmore better\b/gi, 'better', '«better» allaqachon qiyosiy shakl, «more» ortiqcha.'],
    [/\bmore easier\b/gi, 'easier', '«easier» allaqachon qiyosiy shakl.'],
    [/\binformations\b/gi, 'information', '«information» — sanalmaydigan ot, -s qo‘shilmaydi.'],
    [/\badvices\b/gi, 'advice', '«advice» — sanalmaydigan ot, -s qo‘shilmaydi.'],
    [/\bpeoples\b/gi, 'people', '«people» allaqachon ko‘plik ma’nosida.'],
    [/\bcan to\b/gi, 'can', '«can» dan keyin «to» ishlatilmaydi.'],
    [/\bwill to\b/gi, 'will', '«will» dan keyin «to» ishlatilmaydi.'],
    [/\bgo to home\b/gi, 'go home', '«home» bilan «to» ishlatilmaydi: go home.'],
    [/\bdiscuss about\b/gi, 'discuss', '«discuss» dan keyin «about» kerak emas.'],
    [/\bmarried with\b/gi, 'married to', '«married to» birikmasi to‘g‘ri.'],
    [/\bdepends of\b/gi, 'depends on', '«depend on» birikmasi to‘g‘ri.'],
    [/\bexplain me\b/gi, 'explain to me', '«explain» dan keyin «to» qo‘shiladi: explain to me.'],
    [/\bI has\b/gi, 'I have', '«I» bilan «have» ishlatiladi.']
  ];
  for (const [re, right, explain] of phraseRules) {
    const m = text.match(re);
    if (m) {
      const wrong = m[0];
      text = text.replace(re, right);
      addError(errors, wrong, right, explain);
    }
  }

  // 5) a + vowel word -> an
  {
    const vowelWords = 'apple|egg|orange|umbrella|island|idea|answer|animal|example|old|interesting|easy|important|hour';
    const re = new RegExp(`\\ba (${vowelWords})\\b`, 'gi');
    const m = text.match(re);
    if (m) {
      const right = m[0].replace(/^a /i, 'an ');
      text = text.replace(re, right);
      addError(errors, m[0], right, 'Unli tovush bilan boshlanadigan so‘z oldidan «an» ishlatiladi.');
    }
  }

  // 6) plural after numbers: 2 year -> 2 years
  {
    const re = /\b([2-9]|\d{2,})\s+(year|book|apple|student|day|hour|minute|friend|city)\b/gi;
    const m = text.match(re);
    if (m) {
      const right = m[0].replace(/\b(year|book|apple|student|day|hour|minute|friend|city)\b/i, w => w + 's');
      text = text.replace(re, right);
      addError(errors, m[0], right, 'Birdan katta sonlardan keyin ot ko‘plikda ishlatiladi.');
    }
  }

  const corrected = text.replace(/\s+/g, ' ').trim();
  const changed = corrected.toLowerCase() !== original.toLowerCase();
  const score = changed ? Math.max(35, 100 - errors.length * 15) : 100;
  const summary = errors.length
    ? `${errors.length} ta xatoga e’tibor bering. Tuzatilgan gap: “${corrected}”.`
    : 'Gapingizda aniq grammatik xato topilmadi.';

  return { original, corrected, errors, summary_uz: summary, score, changed };
}

/* ---------- Similarity helpers ---------- */
function lev(a, b) {
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

export function normalizeWords(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9' ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

export function wordSimilarity(a, b) {
  const x = String(a || '').toLowerCase(), y = String(b || '').toLowerCase();
  if (!x || !y) return 0;
  const d = lev(x, y);
  return Math.max(0, 1 - d / Math.max(x.length, y.length));
}

export function sentenceSimilarity(a, b) {
  const A = normalizeWords(a), B = normalizeWords(b);
  if (!A.length || !B.length) return 0;
  const used = new Set();
  let total = 0;
  for (const w of A) {
    let best = 0, bi = -1;
    B.forEach((v, i) => {
      if (used.has(i)) return;
      const s = wordSimilarity(w, v);
      if (s > best) { best = s; bi = i; }
    });
    if (bi >= 0 && best >= 0.6) { used.add(bi); total += best; }
  }
  const recall = total / A.length;
  const precision = total / B.length;
  return Math.round(((recall * 0.7 + precision * 0.3) * 100));
}

/* ---------- Pronunciation scoring from recognised text ---------- */
export function scorePronunciation(target, heard) {
  const T = normalizeWords(target);
  const H = normalizeWords(heard);
  if (!T.length || !H.length) {
    return {
      score: 0,
      words: T.map(w => ({ word: w, heard: '', correct: false, similarity: 0 })),
      missed: T,
      note: 'Ovoz matnga aylantirilmadi. Mikrofonni tekshiring yoki matn kiritib mashq qiling.'
    };
  }
  const used = new Set();
  const words = [];
  let sum = 0;
  for (const w of T) {
    let best = 0, bi = -1;
    H.forEach((v, i) => {
      if (used.has(i)) return;
      const s = wordSimilarity(w, v);
      if (s > best) { best = s; bi = i; }
    });
    const ok = best >= 0.75;
    if (bi >= 0 && best >= 0.55) used.add(bi);
    words.push({ word: w, heard: bi >= 0 ? H[bi] : '', correct: ok, similarity: Math.round(best * 100) });
    sum += ok ? 1 : best * 0.5;
  }
  const extra = Math.max(0, H.length - T.length);
  const base = (sum / T.length) * 100;
  const score = Math.max(0, Math.min(100, Math.round(base - extra * 6)));
  const missed = words.filter(w => !w.correct).map(w => w.word);
  const note = 'Bu ball brauzer aniqlagan matnni maqsad gap bilan so‘zma-so‘z solishtirish asosida hisoblanadi (fonema/urg‘u tahlili emas).';
  return { score, words, missed, note };
}

/* ---------- Bilingual lookup ---------- */
const DICT = (() => {
  const map = new Map();
  for (const lesson of LESSONS) {
    for (const sec of lesson.sections) {
      if (sec.items) sec.items.forEach(it => { map.set(it.word.toLowerCase(), it.uz); map.set(it.uz.toLowerCase(), it.word); });
    }
  }
  const extra = {
    hello: 'salom', goodbye: 'xayr', please: 'iltimos', thanks: 'rahmat', thank: 'rahmat',
    yes: 'ha', no: 'yo‘q', teacher: 'o‘qituvchi', student: 'o‘quvchi', friend: 'do‘st',
    water: 'suv', food: 'ovqat', house: 'uy', school: 'maktab', book: 'kitob',
    morning: 'ertalab', evening: 'kechqurun', today: 'bugun', tomorrow: 'ertaga',
    yesterday: 'kecha', beautiful: 'chiroyli', difficult: 'qiyin', easy: 'oson',
    learn: 'o‘rganmoq', speak: 'gapirmoq', listen: 'tinglamoq', write: 'yozmoq',
    read: 'o‘qimoq', understand: 'tushunmoq', practice: 'mashq qilmoq', mistake: 'xato',
    sentence: 'gap', word: 'so‘z', language: 'til', question: 'savol', answer: 'javob'
  };
  for (const [k, v] of Object.entries(extra)) { if (!map.has(k)) map.set(k, v); if (!map.has(v)) map.set(v, k); }
  return map;
})();

function extractTranslationTarget(text) {
  const quoted = text.match(/["“']([^"”']{1,80})["”']/);
  if (quoted) return quoted[1];
  const after = text.match(/(?:translate|tarjima)\s+(?:the\s+word\s+|the\s+sentence\s+|so[‘'’]?z(?:ni)?\s+|gap(?:ni)?\s+)?(.{1,80})$/i);
  return after ? after[1].replace(/[.?!]+$/, '').trim() : '';
}

const FOLLOW_UPS = {
  A1: ['What is your favourite food?', 'Can you tell me about your family?', 'What do you do every morning?'],
  A2: ['What did you do last weekend?', 'Which city would you like to visit?', 'How do you usually travel to school?'],
  B1: ['What is the biggest challenge in learning English for you?', 'Do you prefer online or classroom learning? Why?', 'What advice would you give a beginner?'],
  B2: ['Do you think remote work is good for society?', 'What trend in technology worries you most?', 'How could companies support employees better?'],
  C1: ['To what extent does language shape thought?', 'How do biases affect everyday decisions?', 'What makes an argument truly persuasive?']
};

export function offlineReply({ text, level = 'A2', mode = 'chat' }) {
  const lv = FOLLOW_UPS[level] ? level : 'A2';
  const correction = correctOffline(text);
  const lower = String(text || '').toLowerCase();
  let reply = '';

  if (/^(hi|hello|hey|salom|assalom)/i.test(lower)) {
    reply = `Hello! I am your English teacher. You are at ${lv} level. Let's practise together. ${pick(FOLLOW_UPS[lv])}`;
  } else if (/translate|tarjima/i.test(lower)) {
    const target = extractTranslationTarget(text);
    const hit = target ? DICT.get(target.toLowerCase()) : null;
    if (hit) reply = `“${target}” — “${hit}”. Try to use it in a sentence!`;
    else reply = 'I can translate the words from our lessons and common everyday words. Try: apple, journey, improve, environment, student. For longer sentences, connect the Gemini key on the server.';
  } else if (/grammar|zamon|tense|qoida/i.test(lower)) {
    const g = levelContent(lv).grammar;
    reply = `Let's review grammar. ${g[0].title}: ${g[0].body.split('. ').slice(0, 2).join('. ')}. Example: “${g[0].examples[0].en}”. ${pick(FOLLOW_UPS[lv])}`;
  } else if (/task|vazifa|exercise|mashq/i.test(lower)) {
    const sp = levelContent(lv).speaking;
    reply = `Here is your speaking task: ${pick(sp)} Take your time — I will check your sentence after you speak.`;
  } else if (/meaning|ma'no|mano|so'z/i.test(lower)) {
    reply = 'Send me a single English or Uzbek word and I will translate it if it is in our vocabulary. You can also ask: "Translate: <word>".';
  } else {
    const base = correction.changed
      ? `Good try! A small correction: “${correction.corrected}”. ${correction.errors[0]?.explain_uz || ''}`
      : 'Very good! Your sentence looks clear.';
    reply = `${base} ${pick(FOLLOW_UPS[lv])}`;
  }

  return { reply, correction, engine: 'offline' };
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

/* ---------- Offline listening generator ---------- */
export function offlineListening(bank, level) {
  const list = bank[level] || bank.A2;
  return list.map(x => ({
    title: x.title,
    passage: x.passage,
    questions: x.questions.map(q => ({
      q: q.q,
      options: q.options,
      a: q.a,
      explain_uz: q.explain_uz || ''
    }))
  }));
}

/* ---------- Writing rubric (offline) ---------- */
export function evaluateWriting(text, minWords = 60) {
  const words = normalizeWords(text);
  const n = words.length;
  const sentences = String(text).split(/[.!?]+/).map(s => s.trim()).filter(Boolean);
  const correction = correctOffline(text);
  let score = 100;
  const notes = [];
  if (n < Math.max(5, minWords * 0.5)) { score -= 35; notes.push(`Juda qisqa: kamida ${minWords} so‘z yozing.`); }
  else if (n < minWords) { score -= 15; notes.push(`So‘z soni ${n}; maqsad ${minWords}.`); }
  if (sentences.length < 3) { score -= 10; notes.push('Kamida 3 ta gap yozing.'); }
  if (correction.errors.length) { score -= correction.errors.length * 8; notes.push(`${correction.errors.length} ta grammatik xato topildi.`); }
  const unique = new Set(words);
  if (n > 20 && unique.size / n < 0.4) { score -= 10; notes.push('So‘zlarni xilma-xilroq ishlating.'); }
  score = Math.max(20, Math.min(100, Math.round(score)));
  return {
    score,
    feedback_uz: notes.length ? notes.join(' ') : 'Yaxshi yozildi! Grammatika va uzunlik talabga mos.',
    corrected: correction.corrected,
    errors: correction.errors
  };
}
