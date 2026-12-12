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

Repo allaqachon `render.yaml` bilan tayyor. Render'da bitta Blueprint ikkita **static site** yaratadi:

- `zehn-oyinlari` → `public/`
- `ai-ustoz` → `ai-ustoz/web/`

Qadamlar:

1. GitHub'ga kiring va shu reponi oching.
2. Quyidagi havolani bosing: https://render.com/deploy?repo=https://github.com/realthe081-boop/zehn-ai-ustoz
3. Render'da **Sign in with GitHub** → **Apply**.
4. 1–2 daqiqada havolalar tayyor bo'ladi:
   - `https://zehn-oyinlari.onrender.com`
   - `https://ai-ustoz.onrender.com`

Qo'lda ham mumkin: Render → **New → Static Site** → repo → Publish Directory: `public` (Zehn uchun) yoki `ai-ustoz/web` (AI Ustoz uchun).

> Static site'lar Render'da bepul va doimiy disk talab qilmaydi.

## AI kaliti

AI Ustoz'da AI suhbat uchun Gemini kaliti sayt ichida 🔑 tugmasi orqali kiritiladi va faqat shu qurilma brauzerida (`localStorage`) saqlanadi. Kalitsiz ham barcha testlar, o'yinlar va offline ustoz ishlaydi. Kalit ro'yxatga olinmaydi:

https://aistudio.google.com/app/apikey

**Ingliz tili ustoz:** kalit ulangach ustoz grammatika, tarjima, talaffuz va suhbatni o'rgatadi — xatoni qisqa o'zbekcha izoh bilan tuzatadi va har javobda bitta yangi vazifa beradi. A1/A2/B1 daraja tugmalari bor. Model nomlari kodda qotirilmagan: sayt kalit orqali Google'dan mavjud Gemini modelini avtomatik topadi, kalit esa saqlashdan oldin tekshiriladi.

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
