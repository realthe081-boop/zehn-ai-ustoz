/* =========================================================
   BREND SOZLAMALARI
   Mijozga (o'quv markaziga) moslash uchun faqat shu 4 qatorni
   o'zgartiring. Boshqa fayllarga tegish shart emas.
   ========================================================= */
const BRAND = {
  name: "Zehn O'yinlari",              // markaz nomi, masalan: "Bilim Akademiyasi"
  logo: "🎮",                          // emoji yoki logo o'rniga belgi
  color: "#7c5cff",                    // asosiy rang (hex)
  footer: "",                          // masalan: "Toshkent, Chilonzor • Dush–Shan 9:00–19:00"
  phone: "",                           // masalan: "+998 90 123 45 67"
  telegram: "",                        // masalan: "@bilim_academy"
  heroBadge: "",                       // masalan: "Bilim Akademiyasi • 31 ta o'yin"
  tagline: ""                          // ixtiyoriy: hero ostidagi matn
};

function applyBrand() {
  if (typeof BRAND === 'undefined') return;

  if (typeof GAMES !== 'undefined') document.title = BRAND.name + ' — ' + GAMES.length + " ta o'yin";

  const logo = document.querySelector('.logo');
  if (logo) {
    const parts = String(BRAND.name).trim().split(/\s+/);
    const last = parts.pop();
    const head = parts.length ? parts.join(' ') + ' ' : '';
    logo.innerHTML = `<span class="logo-ico">${BRAND.logo}</span><span class="logo-txt">${head}<b>${last}</b></span>`;
  }

  if (BRAND.color) document.documentElement.style.setProperty('--accent', BRAND.color);

  const foot = document.querySelector('.foot');
  if (foot) {
    let line = BRAND.footer || (BRAND.name + " • Hamma o'yin brauzerda ishlaydi, internet shart emas. Natijalar shu qurilmada saqlanadi.");
    if (BRAND.phone) line += ' • 📞 ' + BRAND.phone;
    if (BRAND.telegram) line += ' • Telegram: ' + BRAND.telegram;
    foot.innerHTML = line;
  }

  const badge = document.querySelector('.hero-badge');
  if (badge && BRAND.heroBadge) badge.textContent = BRAND.heroBadge;

  const sub = document.querySelector('.hero-sub');
  if (sub && BRAND.tagline) sub.textContent = BRAND.tagline;
}
