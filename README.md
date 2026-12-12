# Zehn O'yinlari va AI Ustoz

O'zbek o'quvchilar uchun bepul ta'lim saytlari va o'yinlar.

| Sayt | Papka | Tavsif |
|---|---|---|
| Zehn O'yinlari | `public/` | 44 bo'lim: shaxmat, sudoku, mantiq, matematika, marafon va boshqalar |
| AI Ustoz | `ai-ustoz/web/` | 26 fan, testlar, o'yinlar, video darslar va Gemini suhbat |
| Ovozli Ustoz | `ovozli-ustoz/web/` | Ingliz tili ovozli suhbat, gapiruvchi doska, fizika lab, onlayn rejim |
| English AI Teacher | `english-ai-teacher/` | To'liq AI ingliz tili platformasi (React + Node + SQLite) |

## Jonli havolalar (GitHub Pages)

- Zehn O'yinlari: **https://realthe081-boop.github.io/zehn-ai-ustoz/**
- AI Ustoz: **https://realthe081-boop.github.io/zehn-ai-ustoz/ai-ustoz/web/**

GitHub Pages yoqilgan: `main` branchga har push avtomatik saytni yangilaydi.

## Internetga joylash (Render, bepul)

Repo allaqachon `render.yaml` bilan tayyor. Render'da bitta Blueprint uchta sayt yaratadi:

- `zehn-oyinlari` → `public/` (static)
- `ai-ustoz` → `ai-ustoz/web/` (static)
- `english-ai-teacher-uz` → to'liq English AI Teacher (Node server + React + SQLite)

Qadamlar:

1. GitHub'ga kiring va shu reponi oching.
2. Quyidagi havolani bosing: https://render.com/deploy?repo=https://github.com/realthe081-boop/zehn-ai-ustoz
3. Render'da **Sign in with GitHub** → **Apply**.
4. 1–2 daqiqada havolalar tayyor bo'ladi:
   - `https://zehn-oyinlari.onrender.com`
   - `https://ai-ustoz.onrender.com`
   - `https://english-ai-teacher-uz.onrender.com`

Qo'lda ham mumkin: Render → **New → Static Site** → repo → Publish Directory: `public` (Zehn uchun) yoki `ai-ustoz/web` (AI Ustoz uchun). English AI Teacher uchun **New → Web Service** → root `english-ai-teacher`, build `npm run install:all && npm run build`, start `npm start`.

> Static site'lar Render'da bepul. English AI Teacher ham bepul rejada ishlaydi, lekin doimiy disk bo'lmasa SQLite ma'lumotlari qayta deployda tozalanadi (batafsil: `english-ai-teacher/README.md`).

## AI kaliti

AI Ustoz'da AI suhbat uchun Gemini kaliti sayt ichida 🔑 tugmasi orqali kiritiladi va faqat shu qurilma brauzerida (`localStorage`) saqlanadi. Kalitsiz ham barcha testlar, o'yinlar va offline ustoz ishlaydi. Kalit ro'yxatga olinmaydi:

https://aistudio.google.com/app/apikey

**Ingliz tili ustoz:** kalit ulangach ustoz grammatika, tarjima, talaffuz va suhbatni o'rgatadi — xatoni qisqa o'zbekcha izoh bilan tuzatadi va har javobda bitta yangi vazifa beradi. A1/A2/B1 daraja tugmalari bor. Model nomlari kodda qotirilmagan: sayt kalit orqali Google'dan mavjud Gemini modelini avtomatik topadi, kalit esa saqlashdan oldin tekshiriladi.

**English AI Teacher:** to'liq platformada ham `GEMINI_API_KEY` server env yoki **Sozlamalar → Shaxsiy Gemini kaliti** orqali ishlaydi. Shaxsiy kalit faqat brauzerda saqlanadi, serverda saqlanmaydi va logga yozilmaydi; barcha AI so'rovlar ilova serveri orqali ketadi va saqlashda tekshiriladi.

## Lokal ishga tushirish

```bash
# Zehn yoki AI Ustoz (oddiy static)
npx serve public
npx serve ai-ustoz/web

# English AI Teacher (server + client)
cd english-ai-teacher
npm run install:all
npm run build
npm start   # http://localhost:8787
```
