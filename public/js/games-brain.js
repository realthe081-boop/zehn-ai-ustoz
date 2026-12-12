/* ================= Zehn va xotira o'yinlari ================= */
(function () {
  'use strict';

  /* ---------- Farqni top ---------- */
  const PAIRS = [
    { a: '🍎', b: '🍐', label: 'Olma → Nok', keys: ['nok'] },
    { a: '🍌', b: '🍇', label: 'Banan → Uzum', keys: ['uzum'] },
    { a: '🍓', b: '🍒', label: 'Qulupnay → Gilos', keys: ['gilos'] },
    { a: '🍊', b: '🍋', label: 'Apelsin → Limon', keys: ['limon'] },
    { a: '🍉', b: '🍍', label: 'Tarvuz → Ananas', keys: ['ananas'] },
    { a: '🥝', b: '🥭', label: 'Kivi → Mango', keys: ['mango'] },
    { a: '🍑', b: '🍏', label: 'Shaftoli → Yashil olma', keys: ['yashil'] },
    { a: '🥥', b: '🥑', label: 'Kokos → Avokado', keys: ['avokado'] },
    { a: '🍈', b: '🍉', label: 'Qovun → Tarvuz', keys: ['tarvuz'] },
    { a: '🍅', b: '🍆', label: 'Pomidor → Baqlajon', keys: ['baqlajon'] },
    { a: '🍕', b: '🍔', label: 'Pitsa → Gamburger', keys: ['gamburger'] },
    { a: '🍟', b: '🍿', label: 'Fri → Popkorn', keys: ['popkorn'] },
    { a: '🍩', b: '🍪', label: 'Donut → Pechene', keys: ['pechene'] },
    { a: '🍰', b: '🧁', label: 'Tort → Kapkeyk', keys: ['kapkeyk'] },
    { a: '🍦', b: '🍧', label: 'Muzqaymoq → Desert', keys: ['desert'] },
    { a: '🥐', b: '🥖', label: 'Kruassan → Baget', keys: ['baget'] },
    { a: '🌮', b: '🥙', label: 'Tako → Lavash', keys: ['lavash'] },
    { a: '🍣', b: '🍤', label: 'Sushi → Krevetka', keys: ['krevetka'] },
    { a: '🍜', b: '🍲', label: 'Lagmon → Sho‘rva', keys: ['shorva', "sho'rva"] },
    { a: '🥗', b: '🥦', label: 'Salat → Brokkoli', keys: ['brokkoli'] },
    { a: '🥚', b: '🧀', label: 'Tuxum → Pishloq', keys: ['pishloq'] },
    { a: '🍞', b: '🥞', label: 'Non → Blin', keys: ['blin'] },
    { a: '🍫', b: '🍬', label: 'Shokolad → Konfet', keys: ['konfet'] },
    { a: '🥤', b: '🧃', label: 'Gazli ichimlik → Sharbat', keys: ['sharbat'] },
    { a: '☕', b: '🍵', label: 'Kofe → Choy', keys: ['choy'] },
    { a: '🍯', b: '🧈', label: 'Asal → Sariyog‘', keys: ['sariyog', "sariyog'"] },
    { a: '🐱', b: '🐶', label: 'Mushuk → It', keys: ['it'] },
    { a: '🐭', b: '🐹', label: 'Sichqon → Homster', keys: ['homster'] },
    { a: '🐰', b: '🐿', label: 'Quyon → Sincap', keys: ['sincap'] },
    { a: '🦊', b: '🐺', label: 'Tulki → Bo‘ri', keys: ['bori', "bo'ri"] },
    { a: '🐻', b: '🐼', label: 'Ayiq → Panda', keys: ['panda'] },
    { a: '🐨', b: '🦥', label: 'Koala → Lenivets', keys: ['lenivets'] },
    { a: '🐯', b: '🦁', label: 'Yo‘lbars → Sher', keys: ['sher'] },
    { a: '🐮', b: '🐷', label: 'Sigir → Cho‘chqa', keys: ['chochqa', "cho'chqa"] },
    { a: '🐸', b: '🐢', label: 'Qurbaqa → Toshbaqa', keys: ['toshbaqa'] },
    { a: '🐵', b: '🦍', label: 'Maymun → Gorilla', keys: ['gorilla'] },
    { a: '🐔', b: '🦆', label: 'Tovuq → O‘rdak', keys: ['ordak', "o'rdak"] },
    { a: '🦉', b: '🦅', label: 'Boyqush → Burgut', keys: ['burgut'] },
    { a: '🦜', b: '🐦', label: 'To‘ti → Qush', keys: ['qush'] },
    { a: '🐟', b: '🐠', label: 'Baliq → Tropik baliq', keys: ['tropik'] },
    { a: '🐬', b: '🐳', label: 'Delfin → Kit', keys: ['kit'] },
    { a: '🦈', b: '🐙', label: 'Akula → Sakkizoyoq', keys: ['sakkizoyoq'] },
    { a: '🦀', b: '🦞', label: 'Qisqichbaqa → Omar', keys: ['omar'] },
    { a: '🐝', b: '🦋', label: 'Asalari → Kapalak', keys: ['kapalak'] },
    { a: '🐞', b: '🐜', label: 'Xonqizi → Chumoli', keys: ['chumoli'] },
    { a: '🕷', b: '🦂', label: 'O‘rgimchak → Chayon', keys: ['chayon'] },
    { a: '🐍', b: '🦎', label: 'Ilon → Kaltakesak', keys: ['kaltakesak'] },
    { a: '🐘', b: '🦏', label: 'Fil → Karkidon', keys: ['karkidon'] },
    { a: '🦒', b: '🦓', label: 'Jirafa → Zebra', keys: ['zebra'] },
    { a: '🐪', b: '🦙', label: 'Tuya → Lama', keys: ['lama'] },
    { a: '🦌', b: '🐗', label: 'Kiyik → To‘ng‘iz', keys: ['tongiz', "to'ng'iz"] },
    { a: '🐑', b: '🐐', label: 'Qo‘y → Echki', keys: ['echki'] },
    { a: '🐴', b: '🦄', label: 'Ot → Yakkashox', keys: ['yakkashox'] },
    { a: '🌳', b: '🌴', label: 'Daraxt → Palma', keys: ['palma'] },
    { a: '🌵', b: '🎄', label: 'Kaktus → Archa', keys: ['archa'] },
    { a: '🌻', b: '🌷', label: 'Kungaboqar → Lola', keys: ['lola'] },
    { a: '🌸', b: '🌹', label: 'Gul → Atirgul', keys: ['atirgul'] },
    { a: '🍀', b: '🌾', label: 'Beda → Bug‘doy', keys: ['bugdoy', "bug'doy"] },
    { a: '🍄', b: '🌰', label: 'Qo‘ziqorin → Kashtan', keys: ['kashtan'] },
    { a: '🚗', b: '🚕', label: 'Mashina → Taksi', keys: ['taksi'] },
    { a: '🚌', b: '🚐', label: 'Avtobus → Miniven', keys: ['miniven'] },
    { a: '🚓', b: '🚑', label: 'Patrul mashinasi → Tez yordam', keys: ['yordam'] },
    { a: '🚒', b: '🚜', label: 'O‘t o‘chiruvchi → Traktor', keys: ['traktor'] },
    { a: '🏍', b: '🛵', label: 'Mototsikl → Skuter', keys: ['skuter'] },
    { a: '🚲', b: '🛴', label: 'Velosiped → Sammit', keys: ['sammit'] },
    { a: '✈️', b: '🚁', label: 'Samolyot → Vertolyot', keys: ['vertolyot'] },
    { a: '🚀', b: '🛸', label: 'Raketa → Ufo', keys: ['ufo'] },
    { a: '⛵', b: '🚤', label: 'Yelkanli qayiq → Kater', keys: ['kater'] },
    { a: '🚂', b: '🚄', label: 'Poyezd → Tezyurar poyezd', keys: ['tezyurar'] },
    { a: '🚢', b: '🛳', label: 'Kema → Kruiz kemasi', keys: ['kruiz'] },
    { a: '🛻', b: '🚚', label: 'Pikap → Yuk mashinasi', keys: ['yuk'] },
    { a: '⚽', b: '🏀', label: 'Koptok → Basketbol', keys: ['basketbol'] },
    { a: '🏈', b: '🏉', label: 'Amerika futboli → Regbi', keys: ['regbi'] },
    { a: '🎾', b: '🏓', label: 'Tennis → Stol tennisi', keys: ['stol'] },
    { a: '🏸', b: '🥍', label: 'Badminton → Lakros', keys: ['lakros'] },
    { a: '🏐', b: '⚾', label: 'Voleybol → Beysbol', keys: ['beysbol'] },
    { a: '🥊', b: '🥋', label: 'Boks qo‘lqopi → Kimono', keys: ['kimono'] },
    { a: '⛷', b: '🏂', label: 'Chang‘ichi → Snoubordchi', keys: ['snoubord'] },
    { a: '🏹', b: '🎯', label: 'Kamon → Nishon', keys: ['nishon'] },
    { a: '🎳', b: '🎱', label: 'Bouling → Bilyard', keys: ['bilyard'] },
    { a: '🎸', b: '🥁', label: 'Gitara → Baraban', keys: ['baraban'] },
    { a: '🎹', b: '🎺', label: 'Pianino → Truba', keys: ['truba'] },
    { a: '🎻', b: '🪕', label: 'Skripka → Banjo', keys: ['banjo'] },
    { a: '🎤', b: '🎧', label: 'Mikrofon → Naushnik', keys: ['naushnik'] },
    { a: '🎷', b: '🪗', label: 'Saksofon → Akkordeon', keys: ['akkordeon'] },
    { a: '☀️', b: '🌙', label: 'Quyosh → Oy', keys: ['oy'] },
    { a: '☁️', b: '🌧️', label: 'Bulut → Yomg‘ir', keys: ['yomgir', "yomg'ir"] },
    { a: '⛄', b: '🌊', label: 'Qor odam → To‘lqin', keys: ['tolqin', "to'lqin"] },
    { a: '🌈', b: '⚡', label: 'Kamalak → Chaqmoq', keys: ['chaqmoq'] },
    { a: '🔥', b: '❄️', label: 'Olov → Qor parchasi', keys: ['qor'] },
    { a: '🌪', b: '🌫', label: 'Bo‘ron → Tuman', keys: ['tuman'] },
    { a: '🌋', b: '🏔', label: 'Vulqon → Tog‘', keys: ['tog', "tog'"] },
    { a: '🏝', b: '🏜', label: 'Orol → Cho‘l', keys: ['chol', "cho'l"] },
    { a: '🌊', b: '💧', label: 'Dengiz → Tomchi', keys: ['tomchi'] },
    { a: '🏠', b: '🏫', label: 'Uy → Maktab', keys: ['maktab'] },
    { a: '🛏', b: '🛋', label: 'Karavot → Divan', keys: ['divan'] },
    { a: '🚪', b: '🪟', label: 'Eshik → Deraza', keys: ['deraza'] },
    { a: '🪑', b: '🧺', label: 'Stul → Savat', keys: ['savat'] },
    { a: '📚', b: '📰', label: 'Kitob → Gazeta', keys: ['gazeta'] },
    { a: '✏️', b: '🖊', label: 'Qalam → Ruchka', keys: ['ruchka'] },
    { a: '📱', b: '💻', label: 'Telefon → Noutbuk', keys: ['noutbuk'] },
    { a: '⌚', b: '📟', label: 'Qo‘l soati → Pager', keys: ['pager'] },
    { a: '📷', b: '🎥', label: 'Fotoapparat → Videokamera', keys: ['videokamera'] },
    { a: '💡', b: '🔦', label: 'Lampochka → Fonar', keys: ['fonar'] },
    { a: '🔑', b: '🔒', label: 'Kalit → Qulf', keys: ['qulf'] },
    { a: '🧸', b: '🎁', label: 'O‘yinchoq ayiq → Sovg‘a', keys: ['sovga', "sovg'a"] },
    { a: '🎈', b: '🎉', label: 'Shar → Konfetti', keys: ['konfetti'] },
    { a: '🪁', b: '🪃', label: 'Varrak → Bumerang', keys: ['bumerang'] },
    { a: '🧢', b: '🎩', label: 'Kepka → Shlyapa', keys: ['shlyapa'] },
    { a: '👓', b: '🕶', label: 'Ko‘zoynak → Quyosh ko‘zoynagi', keys: ['quyosh'] },
    { a: '👟', b: '👞', label: 'Krossovka → Tufli', keys: ['tufli'] },
    { a: '🧦', b: '🧤', label: 'Paypoq → Qo‘lqop', keys: ['qolqop', "qo'lqop"] },
    { a: '🎒', b: '💼', label: 'Ryukzak → Portfel', keys: ['portfel'] },
    { a: '🪥', b: '🧴', label: 'Tish cho‘tkasi → Flakon', keys: ['flakon'] },
    { a: '✂️', b: '🔨', label: 'Qaychi → Bolg‘a', keys: ['bolga', "bolg'a"] },
    { a: '🔧', b: '🪛', label: 'Gayka kaliti → Otvertka', keys: ['otvertka'] },
    { a: '🧲', b: '🔭', label: 'Magnet → Teleskop', keys: ['teleskop'] },
    { a: '🔬', b: '🧪', label: 'Mikroskop → Probirka', keys: ['probirka'] },
    { a: '💊', b: '💉', label: 'Tabletka → Emlash', keys: ['emlash'] },
    { a: '🧹', b: '🪣', label: 'Supurgi → Chelak', keys: ['chelak'] },
    { a: '😀', b: '😡', label: 'Kulayotgan yuz → Jahldor yuz', keys: ['jahldor'] },
    { a: '😴', b: '🤩', label: 'Uxlayotgan yuz → Hayratlangan yuz', keys: ['hayrat'] },
    { a: '❤️', b: '💔', label: 'Yurak → Singan yurak', keys: ['singan'] },
    { a: '⭐', b: '🌟', label: 'Yulduz → Porloq yulduz', keys: ['porloq'] },
    { a: '💎', b: '🏆', label: 'Olmos → Kubok', keys: ['kubok'] },
    { a: '🕐', b: '⏰', label: 'Soat yuzi → Budilnik', keys: ['budilnik'] },
    { a: '🌍', b: '🪐', label: 'Yer → Sayyora', keys: ['sayyora'] },
    { a: '🧠', b: '👁', label: 'Miya → Ko‘z', keys: ['koz', "ko'z"] },
    { a: '🐉', b: '🦖', label: 'Ajdar → Dinozavr', keys: ['dinozavr'] },
    { a: '🧙', b: '🧚', label: 'Sehrgar → Peri', keys: ['peri'] },
    { a: '🧜', b: '🧞', label: 'Suv pari → Jin', keys: ['jin'] },
    { a: '👻', b: '👽', label: 'Arvoh → O‘zga sayyoralik', keys: ['sayyoralik'] },
    { a: '🤖', b: '👾', label: 'Robot → O‘yin maxluqi', keys: ['maxluq'] },
    { a: '🚦', b: '🛑', label: 'Svetofor → Stop belgisi', keys: ['stop'] },
    { a: '🧭', b: '🗺', label: 'Kompas → Xarita', keys: ['xarita'] },
    { a: '🛰', b: '📡', label: 'Sun’iy yo‘ldosh → Antenna', keys: ['antenna'] },
    { a: '🎨', b: '🖌', label: 'Palitra → Mo‘yqalam', keys: ['moyqalam'] },
    { a: '🧩', b: '🎲', label: 'Pazl → Zar', keys: ['zar'] },
    { a: '🪄', b: '🔮', label: 'Tayoqcha → Sehrli shar', keys: ['shar'] },
    { a: '🏰', b: '🏯', label: 'Qasr → Yapon qasri', keys: ['yapon'] },
    { a: '🏛', b: '🎪', label: 'Muzey → Sirk chodiri', keys: ['sirk'] },
    { a: '🗼', b: '🗽', label: 'Minora → Ozodlik haykali', keys: ['ozodlik'] },
    { a: '🎠', b: '🎡', label: 'Karusel → Charxpalak', keys: ['charxpalak'] }
  ];
  /* Rasmlar bazasi: har o'yinda 20 katak shu ro'yxatdan tasodifiy olinadi —
     kombinatsiyalar soni yuz minglab, shuning uchun har safar yangi rasm ko'rinadi. */
  const SCENE_POOL = ('🍎 🍐 🍊 🍋 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥥 🥝 🍅 🥑 🍆 🥦 🥕 🌽 🌶 🥒 🥬 🧄 🧅 🍄 🥜 🍞 🥐 🥖 🥨 🧀 🥚 🍳 🥞 🧇 🥓 🍔 🍟 🍕 🌭 🥪 🌮 🌯 🥙 🧆 🥘 🍲 🥣 🥗 🍿 🧈 🧂 🥫 🍱 🍘 🍙 🍚 🍛 🍜 🍠 🍢 🍣 🍤 🍥 🥮 🍡 🥟 🥠 🥡 🦀 🦞 🦐 🦑 🍦 🍧 🍨 🍩 🍪 🎂 🍰 🧁 🥧 🍫 🍬 🍭 🍮 🍯 🥛 ☕ 🍵 🧃 🥤 🧉 🥢 🍽 🍴 🥄 ' +
    '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐽 🐸 🐵 🙈 🙉 🙊 🐒 🐔 🐧 🐦 🐤 🐣 🐥 🦆 🦅 🦉 🦇 🐺 🐗 🐴 🦄 🐝 🐛 🦋 🐌 🐞 🐜 🪰 🪱 🦗 🕷 🕸 🦂 🐢 🐍 🦎 🦖 🦕 🐙 🦑 🦐 🦞 🦀 🐡 🐠 🐟 🐬 🐳 🐋 🦈 🦭 🐊 🐅 🐆 🦓 🦍 🦧 🐘 🦛 🦏 🐪 🐫 🦒 🦘 🦬 🐃 🐂 🐄 🐎 🐖 🐏 🐑 🦙 🐐 🦌 🐕 🐩 🦮 🐈 🪶 🐓 🦃 🦤 🦚 🦜 🦢 🦩 🕊 🐇 🦝 🦨 🦡 🦫 🦦 🦥 🐁 🐀 🐿 🦔 ' +
    '🌵 🎄 🌲 🌳 🌴 🪵 🌱 🌿 ☘️ 🍀 🎍 🎋 🍃 🍂 🍁 🍄 🐚 🪨 🌾 💐 🌷 🌹 🥀 🌺 🌻 🌼 🌸 🌞 🌝 🌚 🌙 🌛 🌜 🌘 🌗 🌖 🌕 🌔 🌓 🌒 🌑 🌎 🌍 🌏 🪐 💫 ⭐ 🌟 ✨ ⚡ ☄️ 💥 🔥 🌪 🌈 ☀️ 🌤 ⛅ 🌥 ☁️ 🌦 🌧 ⛈ 🌩 🌨 ❄️ ☃️ ⛄ 🌬 💧 💦 🌊 ' +
    '🚗 🚕 🚙 🚌 🚎 🏎 🚓 🚑 🚒 🚐 🛻 🚚 🚛 🚜 🦯 🦽 🦼 🛴 🚲 🛵 🏍 🛺 🚨 🚔 🚍 🚘 🚖 🚡 🚠 🚟 🚃 🚋 🚞 🚝 🚄 🚅 🚈 🚂 🚆 🚇 🚊 🚉 ✈️ 🛫 🛬 🛩 💺 🛰 🚀 🛸 🚁 🪂 ⛵ 🛥 🚤 ⛴ 🛳 🚢 ⚓ ⛽ 🚧 🚦 🚥 🚏 🗺 🗿 🗽 🗼 🏰 🏯 🏟 🎡 🎢 🎠 ⛲ ⛱ 🏖 🏝 🏜 🌋 ⛰ 🏔 🗻 🏕 ⛺ 🏠 🏡 🏘 🏚 🏗 🏭 🏢 🏬 🏣 🏤 🏥 🏦 🏨 🏪 🏫 🏩 💒 🏛 ⛪ 🕌 🕍 🛕 🕋 ⛩ 🛤 🛣 🗾 🎑 🏞 🌅 🌄 🌠 🎇 🎆 🌇 🌆 🏙 🌃 🌌 🌉 🌁 ' +
    '⌚ 📱 📲 💻 ⌨️ 🖥 🖨 🖱 🖲 🕹 🗜 💽 💾 💿 📀 📼 📷 📸 📹 🎥 📽 🎞 📞 ☎️ 📟 📠 📺 📻 🎙 🎚 🎛 🧭 ⏱ ⏲ ⏰ 🕰 ⌛ ⏳ 📡 🔋 🔌 💡 🔦 🕯 🪔 🧯 🛢 💸 💵 💴 💶 💷 🪙 💰 💳 💎 ⚖️ 🪜 🧰 🪛 🔧 🔨 ⚒ 🛠 ⛏ 🪚 🔩 ⚙️ 🪤 🧱 ⛓ 🧲 🔫 💣 🧨 🪓 🔪 🗡 ⚔️ 🛡 🚬 ⚰️ 🪦 ⚱️ 🏺 🔮 📿 🧿 💈 ⚗️ 🔭 🔬 🕳 🩹 🩺 💊 💉 🩸 🧬 🦠 🧫 🧪 🌡 🧹 🪠 🧺 🧻 🚽 🚰 🚿 🛁 🛀 🧼 🪥 🧽 🧴 🛎 🔑 🗝 🚪 🪑 🛋 🛏 🛌 🧸 🪆 🖼 🪞 🪟 🛍 🛒 🎁 🎈 🎏 🎀 🪄 🎉 🎊 🎃 🎂 🎇 🎆 ' +
    '⚽ 🏀 🏈 ⚾ 🥎 🎾 🏐 🏉 🥏 🎱 🪀 🏓 🏸 🏒 🏑 🥍 🏏 🪃 🥅 ⛳ 🪁 🏹 🎣 🤿 🥊 🥋 🎽 🛹 🛼 🛷 ⛸ 🥌 🎿 ⛷ 🏂 🪂 🏋️ 🤼 🤸 ⛹️ 🤺 🤾 🏌️ 🏇 🧘 🏄 🏊 🤽 🚣 🧗 🚵 🚴 🏆 🥇 🥈 🥉 🏅 🎖 🏵 🎗 🎫 🎟 🎪').split(' ').filter(Boolean);

  function sceneMatch(txt, pair) {
    const n = String(txt).toLowerCase().replace(/[’`]/g, "'").trim();
    if (!n) return false;
    const tokens = n.split(/[^a-z']+/).filter(Boolean);
    return pair.keys.some(k => n === k || tokens.includes(k) || (k.length > 2 && n.includes(k)));
  }

  reg({
    id: 'spotdiff', name: 'Farqni top', icon: '🔍', cat: 'Zehn',
    desc: '2 rasm orasidagi farqni toping — keyin nima o‘zgarganini yozing.',
    how: [
      "Ikkita bir xil rasm bor, lekin 5 ta farqi bor.",
      "O'ng rasmdagi farqli katakni bosing.",
      "So'ng «Nima o'zgardi?» savoliga javob bering: variantni tanlang yoki yozib kiriting (masalan, «nok»).",
      "Xato javob bersangiz «❌ Xato!» chiqadi — qayta urinib ko'ring.",
      "5 ta rasm bor. Har safar yangi tasodifiy rasmlar chiqadi. Har topilgan farq +10 ball."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="dStatus">1-rasm / 5</div>
          <div class="scorebar">
            <span class="score-pill">Topildi <b id="dFound">0/5</b></span>
            <span class="score-pill">Ball <b id="dScore">0</b></span>
            <span class="score-pill">Xato <b id="dErr">0</b></span>
          </div>
        </div>
        <div class="diff-wrap">
          <div class="diff-scene"><h4>1-rasm (asl)</h4><div class="diff-grid" id="dLeft"></div></div>
          <div class="diff-scene"><h4>2-rasm — farqni bosing</h4><div class="diff-grid" id="dRight"></div></div>
        </div>
        <p class="hint">O'ng rasmdagi o'zgargan katakni bosing. Topilgach savolga javob bering.</p>`;
      const leftEl = $('#dLeft', stage), rightEl = $('#dRight', stage);
      let round = 0, score = 0, errs = 0, found, diffs, scene, asking = false;

      function makeScene() {
        const base = shuffle(SCENE_POOL.slice()).slice(0, 20);
        const right = base.slice();
        const cells = shuffle(Array.from({ length: 20 }, (_, i) => i)).slice(0, 5);
        const pairs = shuffle(PAIRS.slice()).slice(0, 5);
        diffs = new Map();
        cells.forEach((cell, k) => {
          base[cell] = pairs[k].a;
          right[cell] = pairs[k].b;
          diffs.set(cell, pairs[k]);
        });
        return { base, right };
      }
      function renderScene() {
        scene = makeScene();
        found = new Set();
        leftEl.innerHTML = scene.base.map(e => `<div class="diff-cell">${e}</div>`).join('');
        rightEl.innerHTML = scene.right.map((e, i) => `<button class="diff-cell" data-cell="${i}">${e}</button>`).join('');
        updateHud();
        $('#dStatus', stage).textContent = `${round + 1}-rasm / 5`;
      }
      function updateHud() {
        $('#dFound', stage).textContent = `${found.size}/5`;
        $('#dScore', stage).textContent = score;
        $('#dErr', stage).textContent = errs;
      }
      function ask(cell, pair) {
        asking = true;
        const others = shuffle(PAIRS.filter(p => p !== pair)).slice(0, 3).map(p => p.label);
        const opts = shuffle([pair.label, ...others]);
        api.modal(`<h3>🔍 Nima o'zgardi?</h3>
          <p class="muted">1-rasmdagi narsa 2-rasmda nimaga aylandi?</p>
          <div class="diff-q" id="dOpts">
            ${opts.map((t, i) => `<button class="q-opt" data-opt="${i}"><span class="k">${'ABCD'[i]}</span><span>${esc(t)}</span></button>`).join('')}
          </div>
          <div class="row" style="margin-top:12px">
            <input id="dInput" class="diff-input" style="flex:1;min-width:160px" placeholder="Yoki yozing: masalan, nok" autocomplete="off">
            <button class="btn sm" id="dCheck">Tekshirish</button>
          </div>
          <p id="dFeed" class="muted" style="font-size:13px;min-height:20px"></p>`);
        const feed = $('#dFeed');
        let solved = false;
        function correct() {
          if (solved) return;
          solved = true;
          api.sfx('ok');
          feed.innerHTML = '<span class="good-t">✅ To‘g‘ri!</span>';
          found.add(cell);
          score += 10;
          updateHud();
          const btn = rightEl.querySelector(`[data-cell="${cell}"]`);
          if (btn) btn.classList.add('found');
          api.timer(() => {
            api.closeModal();
            asking = false;
            if (found.size === 5) {
              api.toast('🎉 Barcha farqlar topildi!');
              api.sfx('level');
              api.timer(() => {
                round++;
                if (round >= 5) finish();
                else renderScene();
              }, 900);
            }
          }, 450);
        }
        function wrong(msg) {
          api.sfx('no');
          feed.innerHTML = `<span class="bad-t">❌ ${msg || 'Xato!'} Yana urinib ko‘ring.</span>`;
        }
        $$('#dOpts .q-opt', modalBody).forEach(btn => {
          btn.onclick = () => {
            if (solved) return;
            const label = btn.querySelector('span:last-child').textContent;
            if (label === pair.label) correct();
            else {
              btn.disabled = true;
              btn.classList.add('wrong');
              errs++; updateHud();
              wrong('Xato!');
            }
          };
        });
        const inp = $('#dInput'), chk = $('#dCheck');
        function checkInput() {
          if (solved) return;
          if (sceneMatch(inp.value, pair)) correct();
          else { errs++; updateHud(); wrong('Xato!'); inp.focus(); }
        }
        chk.onclick = checkInput;
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') checkInput(); });
      }
      rightEl.addEventListener('click', e => {
        const cell = e.target.closest('[data-cell]');
        if (!cell || !modal.hidden || found.size >= 5) return;
        const i = +cell.dataset.cell;
        if (found.has(i)) { api.toast('Bu farq allaqachon topilgan'); return; }
        const pair = diffs.get(i);
        if (!pair) {
          cell.classList.add('bad');
          setTimeout(() => cell.classList.remove('bad'), 400);
          errs++; updateHud();
          api.sfx('no');
          api.toast('❌ Bu yerda farq yo‘q');
          return;
        }
        api.sfx('tap');
        ask(i, pair);
      });
      function finish() {
        api.score(score);
        api.sfx(score >= 120 ? 'win' : 'tap');
        api.end({
          win: score >= 90, emoji: '🔍',
          title: score >= 120 ? 'Ko‘zingiz o‘tkir!' : 'O‘yin tugadi',
          text: `Ball: <b>${score}</b> • Xatolar: <b>${errs}</b>.`
        });
      }
      renderScene();
      api.sub('5 rasm • 25 farq');
    }
  });

  /* ---------- So'z top (Hangman) ---------- */
  const HM_WORDS = [
    { w: 'MAKTAB', h: "Ta'lim o'chog'i" },
    { w: 'OLMA', h: 'Qizil yoki yashil meva' },
    { w: 'KITOB', h: 'Bilim manbai' },
    { w: 'QUYOSH', h: 'Osmonning yorug‘ yulduzi' },
    { w: 'DARYO', h: 'Suv oqimi' },
    { w: 'BULBUL', h: 'Sayroqi qush' },
    { w: 'SHAHAR', h: 'Katta aholi punkti' },
    { w: 'PAXTA', h: 'Oq oltin' },
    { w: 'ANOR', h: 'Qizil donali meva' },
    { w: 'UZUM', h: 'Tok mevasi' },
    { w: 'BALIQ', h: 'Suvda yashaydi' },
    { w: 'YULDUZ', h: 'Kechasi porlaydi' },
    { w: 'KAMALAK', h: 'Yomg‘irdan keyin chiqadi' },
    { w: 'CHINOR', h: 'Katta soyali daraxt' },
    { w: 'MUZQAYMOQ', h: 'Sovuq shirinlik' },
    { w: 'KOMPYUTER', h: 'Elektr hisoblash qurilmasi' },
    { w: 'TELEFON', h: 'Aloqa qurilmasi' },
    { w: 'BAYROQ', h: 'Davlat ramzi' },
    { w: 'OQSHOM', h: 'Kunning oxiri' },
    { w: 'GULISTON', h: 'Gullar bog‘i' }
  ];
  function hangSVG(w) {
    return `<svg viewBox="0 0 200 170" width="200" height="170" fill="none" stroke="#94a3b8" stroke-width="5" stroke-linecap="round">
      <line x1="20" y1="160" x2="125" y2="160"/>
      <line x1="50" y1="160" x2="50" y2="20"/>
      <line x1="50" y1="20" x2="130" y2="20"/>
      <line x1="130" y1="20" x2="130" y2="45"/>
      ${w > 0 ? '<circle cx="130" cy="62" r="17"/>' : ''}
      ${w > 1 ? '<line x1="130" y1="79" x2="130" y2="120"/>' : ''}
      ${w > 2 ? '<line x1="130" y1="90" x2="105" y2="108"/>' : ''}
      ${w > 3 ? '<line x1="130" y1="90" x2="155" y2="108"/>' : ''}
      ${w > 4 ? '<line x1="130" y1="120" x2="112" y2="148"/>' : ''}
      ${w > 5 ? '<line x1="130" y1="120" x2="148" y2="148"/>' : ''}
    </svg>`;
  }
  reg({
    id: 'hangman', name: 'So‘z top', icon: '🔤', cat: 'Zehn',
    desc: 'Harflarni taxmin qilib, yashirin so‘zni toping.',
    how: [
      "Harflarni bosing — ular so'zda bo'lsa ochiladi.",
      "6 marta xato qilsangiz — o'yin tugaydi.",
      "So'zni to'liq ochsangiz g'alaba qozonasiz.",
      "Pastdagi maslahat so'z haqida ishora beradi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hm-wrap">
          <div class="hm-figure" id="hFig"></div>
          <div class="hm-hint" id="hHint"></div>
          <div class="hm-word" id="hWord"></div>
          <div class="kb" id="hKb"></div>
          <p class="hint">6 ta xato — oxiri. Harflar: A–Z.</p>
        </div>`;
      const { w, h } = pick(HM_WORDS);
      const letters = w.split('');
      const guessed = new Set();
      let wrong = 0, done = false;
      const figEl = $('#hFig', stage), wordEl = $('#hWord', stage), kbEl = $('#hKb', stage);
      $('#hHint', stage).textContent = '💡 ' + h;
      function render() {
        figEl.innerHTML = hangSVG(wrong);
        wordEl.innerHTML = letters.map(l =>
          `<span class="hm-letter ${guessed.has(l) ? 'show' : ''}">${guessed.has(l) ? l : ''}</span>`).join('');
      }
      function win() {
        done = true;
        const pts = Math.max(20, 100 - wrong * 10);
        api.score(pts);
        api.sfx('win');
        api.end({ win: true, emoji: '🎉', title: 'So‘z topildi!', text: `So'z: <b>${w}</b> • Xatolar: <b>${wrong}</b> • Ball: <b>${pts}</b>` });
      }
      function lose() {
        done = true;
        api.sfx('lose');
        api.end({ win: false, emoji: '😵', title: 'Yutqazdingiz!', text: `To'g'ri so'z: <b>${w}</b>` });
      }
      kbEl.innerHTML = 'abcdefghijklmnopqrstuvwxyz'.split('').map(ch =>
        `<button data-ch="${ch}">${ch}</button>`).join('');
      kbEl.addEventListener('click', e => {
        const btn = e.target.closest('[data-ch]');
        if (!btn || done) return;
        const ch = btn.dataset.ch, up = ch.toUpperCase();
        if (guessed.has(up) || btn.disabled) return;
        btn.disabled = true;
        if (letters.includes(up)) {
          guessed.add(up);
          btn.classList.add('ok');
          api.sfx('pop');
          render();
          if (letters.every(l => guessed.has(l))) win();
        } else {
          wrong++;
          btn.classList.add('no');
          api.sfx('no');
          render();
          if (wrong >= 6) lose();
        }
      });
      render();
      api.sub('6 ta urinish');
    }
  });

  /* ---------- Anagramma ---------- */
  const ANA_WORDS = [
    { w: 'KITOB', h: 'Bilim manbai' }, { w: 'MAKTAB', h: "Ta'lim o'chog'i" },
    { w: 'QUYOSH', h: 'Kunduzgi yorug‘lik' }, { w: 'DARYO', h: 'Suv oqimi' },
    { w: 'BULBUL', h: 'Sayroqi qush' }, { w: 'PAXTA', h: 'Oq oltin' },
    { w: 'ANOR', h: 'Qizil donali meva' }, { w: 'UZUM', h: 'Tok mevasi' },
    { w: 'BALIQ', h: 'Suv jonivori' }, { w: 'YULDUZ', h: 'Kechasi porlaydi' },
    { w: 'KAMALAK', h: 'Yomg‘irdan keyin' }, { w: 'CHINOR', h: 'Katta daraxt' },
    { w: 'TELEFON', h: 'Aloqa qurilmasi' }, { w: 'BAYROQ', h: 'Davlat ramzi' },
    { w: 'OQSHOM', h: 'Kun oxiri' }, { w: 'GULISTON', h: 'Gullar bog‘i' },
    { w: 'SAMARQAND', h: 'Qadimiy shahar' }, { w: 'REGISTON', h: 'Samarqand maydoni' }
  ];
  reg({
    id: 'anagram', name: 'Anagramma', icon: '🔀', cat: 'Zehn',
    desc: 'Aralashgan harflardan so‘z yig‘ing.',
    how: [
      "Harflar aralashtirilgan — ularni bosib, to'g'ri so'z yasang.",
      "Har bir harf faqat bir marta ishlatiladi.",
      "«⌫» — oxirgi harfni o'chirish, «Tozalash» — hammasini.",
      "«Tekshirish» ni bosing. Xato bo'lsa «❌ Xato!» chiqadi.",
      "Maslahat pastda ko'rsatilgan."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="ana-wrap">
          <div class="hm-hint" id="aHint"></div>
          <div class="ana-slots" id="aSlots"></div>
          <div class="ana-bank" id="aBank"></div>
          <div class="row">
            <button class="btn sm" id="aBack">⌫</button>
            <button class="btn sm" id="aClear">Tozalash</button>
            <button class="btn primary sm" id="aCheck">Tekshirish</button>
            <button class="btn sm" id="aSkip">Keyingi →</button>
          </div>
          <p class="hint" id="aFeed">Harflarni bosib so'z yig'ing.</p>
        </div>`;
      const slotsEl = $('#aSlots', stage), bankEl = $('#aBank', stage);
      let word, letters, picked, done;

      function newWord() {
        const item = pick(ANA_WORDS);
        word = item.w; letters = shuffle(word.split(''));
        picked = [];
        done = false;
        $('#aHint', stage).textContent = '💡 ' + item.h + ' • ' + word.length + ' harf';
        $('#aFeed', stage).textContent = "Harflarni bosib so'z yig'ing.";
        render();
      }
      function render() {
        const cur = picked.map(i => letters[i]);
        slotsEl.innerHTML = Array.from({ length: word.length }, (_, i) =>
          `<span class="ana-slot ${i < cur.length ? 'filled' : ''}">${cur[i] || ''}</span>`).join('');
        bankEl.innerHTML = letters.map((ch, i) =>
          `<button class="ana-tile ${picked.includes(i) ? 'used' : ''}" data-i="${i}">${ch}</button>`).join('');
      }
      function reset() { picked = []; render(); }
      function check() {
        if (done) return;
        const ans = picked.map(i => letters[i]).join('');
        if (ans === word) {
          done = true;
          api.score(100);
          api.sfx('win');
          api.end({ win: true, emoji: '🎯', title: 'To‘g‘ri!', text: `So'z: <b>${word}</b> — ajoyib!` });
        } else {
          api.sfx('no');
          $('#aFeed', stage).innerHTML = '<span class="bad-t">❌ Xato! Yana urinib ko‘ring.</span>';
          slotsEl.style.animation = 'shake .35s';
          setTimeout(() => { slotsEl.style.animation = ''; }, 380);
        }
      }
      bankEl.addEventListener('click', e => {
        const t = e.target.closest('[data-i]');
        if (!t || done) return;
        const i = +t.dataset.i;
        if (picked.includes(i)) return;
        if (picked.length >= word.length) return;
        picked.push(i);
        api.sfx('tap');
        render();
      });
      $('#aBack', stage).onclick = () => { if (!done && picked.length) { picked.pop(); api.sfx('tap'); render(); } };
      $('#aClear', stage).onclick = () => { if (!done) { api.sfx('tap'); reset(); } };
      $('#aCheck', stage).onclick = check;
      $('#aSkip', stage).onclick = () => { if (!done) { api.sfx('tap'); newWord(); } };
      newWord();
      api.sub('So‘z yig‘ish');
    }
  });

  /* ---------- Stroop ---------- */
  reg({
    id: 'stroop', name: 'Stroop', icon: '🎨', cat: 'Zehn',
    desc: 'So‘zning ma’nosini emas — rangini tanlang! Diqqat sinovi.',
    how: [
      "Ekranda rang nomi yozilgan, lekin bo'yog'i boshqa rangda bo'lishi mumkin.",
      "Vazifa: yozuvning MA'NOSINI emas, ko'zga ko'rinadigan RANGINI tanlang.",
      "30 soniya ichida imkon qadar ko'p to'g'ri javob bering.",
      "Xato qilsangiz «❌ Xato!» chiqadi.",
      "Miya chalkashadi — bu normal, mashq bilan o'tadi!"
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Ball <b id="stScore">0</b></span>
            <span class="score-pill">Ketma-ket <b id="stStreak">0</b></span>
          </div>
          <div class="score-pill" id="stTime">⏱ 30</div>
        </div>
        <div class="stroop-wrap">
          <div class="stroop-word" id="stWord">QIZIL</div>
          <div class="stroop-btns" id="stBtns"></div>
          <p class="hint">Yozuvning rangini tanlang.</p>
        </div>`;
      const COLORS = [
        { k: 'r', name: 'QIZIL', hex: '#ef4444' },
        { k: 'g', name: 'YASHIL', hex: '#22c55e' },
        { k: 'b', name: "KO'K", hex: '#3b82f6' },
        { k: 'y', name: 'SARIQ', hex: '#facc15' }
      ];
      let score = 0, streak = 0, maxStreak = 0, left = 30, done = false, cur;
      const wordEl = $('#stWord', stage), btns = $('#stBtns', stage);

      function next() {
        const name = pick(COLORS);
        let ink = pick(COLORS);
        if (Math.random() < .7) while (ink.k === name.k) ink = pick(COLORS);
        cur = ink;
        wordEl.textContent = name.name;
        wordEl.style.color = ink.hex;
      }
      function end() {
        done = true;
        api.score(score);
        api.sfx(score >= 20 ? 'win' : 'tap');
        api.end({ win: score >= 12, emoji: '🎨', title: 'Diqqat sinovi tugadi!', text: `Ball: <b>${score}</b> • Eng uzun ketma-ketlik: <b>${maxStreak}</b>.` });
      }
      btns.innerHTML = COLORS.map(c =>
        `<button class="stroop-btn ${c.k}" data-k="${c.k}">${c.name}</button>`).join('');
      btns.addEventListener('click', e => {
        const b = e.target.closest('[data-k]');
        if (!b || done) return;
        if (b.dataset.k === cur.k) {
          score++; streak++; maxStreak = Math.max(maxStreak, streak); api.sfx('ok');
        } else {
          streak = 0; api.sfx('no');
          api.toast('❌ Xato!');
        }
        $('#stScore', stage).textContent = score;
        $('#stStreak', stage).textContent = streak;
        next();
      });
      api.every(() => {
        if (done) return;
        left--;
        $('#stTime', stage).textContent = '⏱ ' + left;
        if (left <= 0) end();
      }, 1000);
      next();
      api.sub('30 soniya');
    }
  });

  /* ---------- Reaksiya ---------- */
  reg({
    id: 'reaction', name: 'Reaksiya', icon: '⚡', cat: 'Zehn',
    desc: 'Yashil yonishi bilan bosing — tezligingizni sinang.',
    how: [
      "Maydonni bosing va kuting — u qizil bo'ladi.",
      "Yashil rang yonganda darhol bosing!",
      "Juda erta bossangiz — «❌ Erta bosdingiz!» va 500 ms jarima.",
      "5 urinishdan keyin o'rtacha vaqt ko'rsatiladi.",
      "Inson o'rtachasi 250-300 ms."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="reStatus">Tayyormisiz?</div>
          <div class="scorebar">
            <span class="score-pill">Urinish <b id="reRound">0/5</b></span>
            <span class="score-pill" id="reLast">—</span>
          </div>
        </div>
        <div class="react-pad ready" id="rePad">Boshlash uchun bosing</div>
        <p class="hint">Maydon qizil bo'lganda kuting. Yashil bo'lishi bilan bosing!</p>`;
      const pad = $('#rePad', stage);
      let state = 'idle', times = [], round = 0, done = false, id = 0, goAt = 0, token = 0;

      function setPad(cls, text) {
        pad.className = 'react-pad ' + cls;
        pad.textContent = text;
      }
      function finish() {
        done = true;
        const avg = Math.round(times.reduce((a, b) => a + b, 0) / times.length);
        const best = Math.min(...times);
        const pts = Math.max(0, 1200 - Math.round(avg / 2));
        api.score(pts);
        api.sfx(avg < 300 ? 'win' : 'tap');
        api.end({
          win: avg < 400, emoji: '⚡',
          title: avg < 250 ? 'Super tezlik!' : avg < 350 ? 'Juda yaxshi!' : 'Yaxshi harakat!',
          text: `O'rtacha: <b>${avg} ms</b> • Eng tez: <b>${best} ms</b>`
        });
      }
      function nextRound() {
        if (done) return;
        if (round >= 5) { finish(); return; }
        state = 'idle';
        setPad('ready', `Urinish ${round + 1}/5 — boshlash uchun bosing`);
        $('#reStatus', stage).textContent = 'Tayyormisiz?';
      }
      pad.addEventListener('click', () => {
        if (done) return;
        if (state === 'idle') {
          state = 'wait';
          const my = ++token;
          setPad('wait', 'Kuting...');
          $('#reStatus', stage).textContent = 'Qizil — kuting...';
          const delay = 1200 + rnd(1800);
          api.timer(() => {
            if (done || my !== token) return;
            state = 'go';
            goAt = performance.now();
            setPad('go', 'BOSING!');
            $('#reStatus', stage).textContent = 'Yashil — hoziroq bosing!';
          }, delay);
        } else if (state === 'wait') {
          token++;
          state = 'early';
          times.push(500);
          api.sfx('no');
          setPad('early', '❌ Erta bosdingiz! +500 ms');
          $('#reStatus', stage).textContent = 'Erta bosdingiz!';
          round++;
          $('#reRound', stage).textContent = round + '/5';
          api.timer(nextRound, 1100);
        } else if (state === 'go') {
          const ms = Math.round(performance.now() - goAt);
          times.push(ms);
          round++;
          state = 'result';
          api.sfx(ms < 300 ? 'ok' : 'tap');
          setPad('ready', `⚡ ${ms} ms`);
          $('#reLast', stage).textContent = 'Oxirgi: ' + ms + ' ms';
          $('#reRound', stage).textContent = round + '/5';
          $('#reStatus', stage).textContent = ms < 250 ? 'Chaqmoq tezlik!' : ms < 350 ? 'Yaxshi!' : 'Yana bir urinib ko‘ring';
          api.timer(nextRound, 1100);
        }
      });
      nextRound();
      api.sub('5 urinish');
    }
  });

  /* ---------- Raqam eslab qolish ---------- */
  reg({
    id: 'digitspan', name: 'Raqam eslab qol', icon: '🔢', cat: 'Xotira',
    desc: 'Raqamlar ketma-ketligini eslab qoling va yozing.',
    how: [
      "Ekranda raqamlar bir necha soniya ko'rinadi — eslab qoling.",
      "Ular yashiringach, xuddi shu tartibda yozing.",
      "Har to'g'ri javobdan keyin ketma-ketlik uzayadi.",
      "3 marta xato qilsangiz o'yin tugaydi.",
      "Natija — eslab qolgan eng uzun ketma-ketlik."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="status" id="dsStatus">Tayyor?</div>
          <div class="scorebar">
            <span class="score-pill">Uzunlik <b id="dsLen">3</b></span>
            <span class="score-pill">Jon <b id="dsLives">❤️❤️❤️</b></span>
          </div>
        </div>
        <div class="center">
          <div class="digits-display" id="dsShow">—</div>
          <div id="dsArea"></div>
          <p class="hint">Faqat raqamlar. «Tekshirish» yoki Enter bilan javob bering.</p>
        </div>`;
      const showEl = $('#dsShow', stage), area = $('#dsArea', stage);
      let len = 3, lives = 3, seq = '', done = false, accepting = false;

      function start() {
        done = false; len = 3; lives = 3;
        updateHud();
        round();
      }
      function updateHud() {
        $('#dsLen', stage).textContent = len;
        $('#dsLives', stage).textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
      }
      function round() {
        if (done) return;
        accepting = false;
        seq = Array.from({ length: len }, () => rnd(10)).join('');
        area.innerHTML = '';
        showEl.textContent = seq;
        showEl.style.fontSize = len >= 9 ? 'clamp(22px,7vw,38px)' : len >= 6 ? 'clamp(30px,9vw,52px)' : '';
        $('#dsStatus', stage).textContent = '👀 Eslab qoling...';
        const showMs = 700 + len * 320;
        api.timer(() => {
          showEl.textContent = '•••';
          $('#dsStatus', stage).textContent = 'Endi yozing';
          area.innerHTML = `<div class="row">
            <input id="dsInput" class="digit-input" inputmode="numeric" maxlength="${len}" placeholder="raqamlar" autocomplete="off">
            <button class="btn primary" id="dsCheck">Tekshirish</button>
          </div>`;
          const inp = $('#dsInput'), btn = $('#dsCheck');
          accepting = true;
          inp.focus();
          function check() {
            if (!accepting || done) return;
            const val = inp.value.replace(/\D/g, '');
            if (val === seq) {
              accepting = false;
              api.sfx('ok');
              api.score(len);
              len++;
              updateHud();
              $('#dsStatus', stage).innerHTML = '<span class="good-t">✅ To‘g‘ri! Keyingi...</span>';
              showEl.textContent = '✅';
              api.timer(round, 900);
            } else {
              accepting = false;
              lives--;
              updateHud();
              api.sfx('no');
              $('#dsStatus', stage).innerHTML = `<span class="bad-t">❌ Xato! To‘g‘ri javob: ${seq}</span>`;
              showEl.textContent = '❌';
              if (lives <= 0) {
                done = true;
                api.timer(() => {
                  api.score(len - 1);
                  api.end({ win: len > 4, emoji: '🧠', title: 'Xotira sinovi tugadi', text: `Eng uzun eslab qolgan ketma-ketlik: <b>${len - 1}</b> ta raqam.` });
                }, 900);
              } else {
                api.timer(round, 1200);
              }
            }
          }
          btn.onclick = check;
          inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
        }, showMs);
      }
      start();
      api.sub('3 jon');
    }
  });

  /* ---------- Simon ---------- */
  reg({
    id: 'simon', name: 'Tartibni esla', icon: '🎵', cat: 'Xotira',
    desc: 'Yonib o‘chgan ranglar tartibini takrorlang.',
    how: [
      "4 ta rangli katak yonib o'chadi — tartibini eslab qoling.",
      "Keyin xuddi shu tartibda kataklarni bosing.",
      "Har to'g'ri takrordan keyin tartib bitta uzayadi.",
      "Xato bossangiz o'yin tugaydi. Natija — eslab qolgan tartib uzunligi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="simon-wrap">
          <div class="hud">
            <div class="status" id="siStatus">Tayyor?</div>
            <div class="score-pill">Bosqich <b id="siLevel">0</b></div>
          </div>
          <div class="simon-grid" id="siGrid">
            <button class="simon-pad s0" data-p="0"></button>
            <button class="simon-pad s1" data-p="1"></button>
            <button class="simon-pad s2" data-p="2"></button>
            <button class="simon-pad s3" data-p="3"></button>
          </div>
          <p class="hint">Tartibni diqqat bilan eslab qoling.</p>
        </div>`;
      const pads = $$('.simon-pad', stage);
      let seq = [], pos = 0, busy = false, done = false;

      function flash(i, ms = 360) {
        pads[i].classList.add('on');
        api.sfx('tap');
        api.timer(() => pads[i].classList.remove('on'), ms);
      }
      function playback() {
        busy = true;
        $('#siStatus', stage).textContent = '👀 Eslab qoling...';
        api.timer(() => {
          seq.forEach((v, i) => api.timer(() => flash(v), i * 620));
          api.timer(() => {
            if (done) return;
            busy = false; pos = 0;
            $('#siStatus', stage).textContent = '🎮 Sizning navbatingiz';
          }, seq.length * 620 + 250);
        }, 500);
      }
      function nextLevel() {
        if (done) return;
        seq.push(rnd(4));
        $('#siLevel', stage).textContent = seq.length;
        playback();
      }
      pads.forEach((pad, i) => pad.addEventListener('click', () => {
        if (busy || done) return;
        flash(i, 200);
        if (seq[pos] === i) {
          pos++;
          if (pos === seq.length) {
            busy = true;
            api.sfx('level');
            $('#siStatus', stage).textContent = '✅ To‘g‘ri!';
            api.timer(nextLevel, 800);
          }
        } else {
          done = true;
          api.sfx('lose');
          api.score(seq.length);
          api.end({ win: seq.length >= 5, emoji: '🎵', title: 'Tartib xato!', text: `Siz <b>${seq.length}</b> bosqichgacha eslab qoldingiz.` });
        }
      }));
      seq = [rnd(4)];
      $('#siLevel', stage).textContent = 1;
      playback();
      api.sub('Ranglar tartibi');
    }
  });

  /* ---------- Xotira kartalari ---------- */
  reg({
    id: 'memory', name: 'Xotira kartalari', icon: '🧠', cat: 'Xotira',
    desc: 'Juft kartalarni toping — xotirani charxlaydi.',
    how: [
      "Kartani bosing — u ochiladi. Ikkinchi kartani ochib, juftini toping.",
      "Juft bo'lsa ular ochiq qoladi; bo'lmasa yopiladi.",
      "Hammasini juftlashtiring — vaqtingiz va yurishlaringiz sanaladi.",
      "Kam yurish va tez tugatish — eng yaxshi natija."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Juft <b id="memFound">0/12</b></span>
            <span class="score-pill">Yurish <b id="memMoves">0</b></span>
            <span class="score-pill" id="memTime">⏱ 0:00</span>
          </div>
        </div>
        <div class="mem-grid" id="memGrid"></div>
        <p class="hint">Ikki bir xil rasmni toping. Hammasi 12 juft.</p>`;
      const EMO = ['🍎', '🍌', '🍇', '🍓', '🍑', '🍉', '🐱', '🐶', '🦊', '🐼', '🦋', '🐝'];
      const deck = shuffle([...EMO, ...EMO]);
      const grid = $('#memGrid', stage);
      let first = -1, second = -1, lock = false, found = 0, moves = 0, done = false, sec = 0;

      grid.innerHTML = deck.map((e, i) =>
        `<button class="mem-card" data-i="${i}"><span class="back">?</span><span class="face" hidden>${e}</span></button>`).join('');
      const cards = $$('.mem-card', grid);

      function open(card) {
        card.classList.add('open');
        card.querySelector('.back').hidden = true;
        card.querySelector('.face').hidden = false;
      }
      function close(card) {
        card.classList.remove('open');
        card.querySelector('.back').hidden = false;
        card.querySelector('.face').hidden = true;
      }
      grid.addEventListener('click', e => {
        const card = e.target.closest('.mem-card');
        if (!card || lock || done || card.classList.contains('open') || card.classList.contains('done')) return;
        const i = +card.dataset.i;
        open(card);
        api.sfx('flip');
        if (first < 0) { first = i; return; }
        second = i;
        moves++;
        $('#memMoves', stage).textContent = moves;
        if (deck[first] === deck[second]) {
          cards[first].classList.add('done');
          cards[second].classList.add('done');
          found++;
          $('#memFound', stage).textContent = found + '/12';
          api.sfx('ok');
          first = -1; second = -1;
          if (found === 12) {
            done = true;
            const pts = Math.max(20, 1200 - moves * 8 - sec * 2);
            api.score(pts);
            api.sfx('win');
            api.end({ win: true, emoji: '🧠', title: 'Hammasi topildi!', text: `Yurishlar: <b>${moves}</b> • Vaqt: <b>${fmtTime(sec * 1000)}</b> • Ball: <b>${pts}</b>` });
          }
        } else {
          lock = true;
          const a = cards[first], b = cards[second];
          api.timer(() => {
            close(a); close(b);
            first = -1; second = -1; lock = false;
          }, 780);
        }
      });
      api.every(() => {
        if (done) return;
        sec++;
        $('#memTime', stage).textContent = '⏱ ' + fmtTime(sec * 1000);
      }, 1000);
      api.sub('12 juft');
    }
  });

  /* ---------- Schulte jadvali ---------- */
  reg({
    id: 'schulte', name: 'Schulte jadvali', icon: '🔲', cat: 'Xotira',
    desc: '1 dan 25 gacha tartib bilan toping — diqqatni charxlaydi.',
    how: [
      "Jadvalda 1 dan 25 gacha raqamlar aralash joylashgan.",
      "Ularni 1, 2, 3 ... 25 tartibida bosing.",
      "Xato bossangiz «❌ Xato» chiqadi va xatolar sanaladi.",
      "Vaqt va xatolar kam bo'lsa — natija yaxshi.",
      "Ko'z bilan butun jadvalni skanerlang, shoshilmang."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Keyingi <b id="scNext">1</b></span>
            <span class="score-pill">Xato <b id="scErr">0</b></span>
            <span class="score-pill" id="scTime">⏱ 0.0 s</span>
          </div>
          <button class="btn sm" id="scNew">↻ Yangi</button>
        </div>
        <div class="center">
          <div class="schulte-grid" id="scGrid"></div>
          <p class="hint">1 → 2 → 3 ... tartibida bosing.</p>
        </div>`;
      const grid = $('#scGrid', stage);
      let next = 1, errs = 0, done = true, t0 = 0;

      function reset() {
        const nums = shuffle(Array.from({ length: 25 }, (_, i) => i + 1));
        grid.innerHTML = nums.map(n => `<button class="schulte-cell" data-n="${n}">${n}</button>`).join('');
        next = 1; errs = 0; done = false; t0 = Date.now();
        $('#scNext', stage).textContent = 1;
        $('#scErr', stage).textContent = 0;
        $('#scTime', stage).textContent = '⏱ 0.0 s';
        api.sfx('tap');
      }
      function finish() {
        done = true;
        const secs = (Date.now() - t0) / 1000;
        const pts = Math.max(10, Math.round(3000 - secs * 45 - errs * 60));
        api.score(pts);
        api.sfx('win');
        api.end({ win: true, emoji: '🔲', title: 'Jadval tugadi!', text: `Vaqt: <b>${secs.toFixed(1)} s</b> • Xato: <b>${errs}</b> • Ball: <b>${pts}</b>` });
      }
      grid.addEventListener('click', e => {
        const b = e.target.closest('.schulte-cell');
        if (!b || done) return;
        const n = +b.dataset.n;
        if (n === next) {
          b.classList.add('done');
          b.disabled = true;
          next++;
          api.sfx('pop');
          $('#scNext', stage).textContent = next;
          if (next > 25) finish();
        } else {
          errs++;
          $('#scErr', stage).textContent = errs;
          api.sfx('no');
          api.toast('❌ Xato — keyingisi: ' + next);
        }
      });
      $('#scNew', stage).onclick = reset;
      api.every(() => {
        if (done) return;
        $('#scTime', stage).textContent = '⏱ ' + ((Date.now() - t0) / 1000).toFixed(1) + ' s';
      }, 200);
      reset();
      api.sub('1 dan 25 gacha');
    }
  });
})();
