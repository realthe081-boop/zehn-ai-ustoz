/* =========================================================
   Rasm farqi — ikkita chizilgan rasm, 5 ta farqni belgilash
   ========================================================= */

function pdSvg(inner) {
  return `<svg class="pd-svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${inner}</svg>`;
}

/* ---------- 1-rasm: Quyoshli uy ---------- */
function pdHouseScene(v) {
  return pdSvg(`
    <rect width="400" height="190" fill="#a9ddff"/>
    <circle cx="64" cy="52" r="40" fill="${v.sunAlt ? '#ff9f43' : '#ffd93b'}" opacity=".18"/>
    <circle cx="64" cy="52" r="30" fill="${v.sunAlt ? '#ff9f43' : '#ffd93b'}"/>
    <g fill="#ffffff" opacity=".95">
      <ellipse cx="275" cy="52" rx="34" ry="16"/>
      <ellipse cx="300" cy="44" rx="24" ry="14"/>
      <ellipse cx="252" cy="44" rx="20" ry="12"/>
    </g>
    <path d="M0 196 Q70 150 150 188 Q230 224 320 186 Q370 166 400 184 L400 300 L0 300Z" fill="#8fdc9a"/>
    <rect y="228" width="400" height="72" fill="#7ed689"/>
    <g>
      <rect x="38" y="158" width="14" height="52" rx="4" fill="#8a5a33"/>
      <circle cx="45" cy="140" r="30" fill="#2f9e44"/>
      <circle cx="26" cy="156" r="20" fill="#37b24d"/>
      <circle cx="64" cy="155" r="21" fill="#2b8a3e"/>
      ${v.apples ? `<g fill="#e63946"><circle cx="34" cy="132" r="5"/><circle cx="58" cy="138" r="5"/><circle cx="46" cy="154" r="5"/></g>` : ''}
    </g>
    <g>
      <rect x="150" y="128" width="120" height="72" fill="#ffe3ad"/>
      <rect x="150" y="128" width="120" height="72" fill="none" stroke="#e6c185" stroke-width="2"/>
      <polygon points="138,128 210,78 282,128" fill="${v.roofAlt ? '#3b82f6' : '#e74c3c'}"/>
      <rect x="248" y="86" width="14" height="30" fill="#a65f3a"/>
      ${v.smoke ? `<g fill="#eef2fa" opacity=".85"><circle cx="255" cy="76" r="6"/><circle cx="262" cy="64" r="8"/><circle cx="269" cy="51" r="9"/></g>` : ''}
      <rect x="190" y="160" width="28" height="40" rx="3" fill="#8b5a2b"/>
      <circle cx="212" cy="180" r="2.5" fill="#ffd93b"/>
      <rect x="236" y="146" width="26" height="26" rx="3" fill="#9fe0ff" stroke="#ffffff" stroke-width="3"/>
      <path d="M249 146v26M236 159h26" stroke="#ffffff" stroke-width="2"/>
    </g>
    ${[330, 352, 374].slice(0, v.flowers).map((x, i) => `<g>
      <path d="M${x} 244v12" stroke="#2f7d3a" stroke-width="3"/>
      <circle cx="${x}" cy="238" r="7" fill="${['#ff6b9d', '#ffd93b', '#c084fc'][i]}"/>
      <circle cx="${x}" cy="238" r="2.5" fill="#ffffff" opacity=".6"/>
    </g>`).join('')}
    <path d="M298 70q7-7 14 0q7-7 14 0" fill="none" stroke="#3b4a63" stroke-width="2.5" stroke-linecap="round"/>
  `);
}

/* ---------- 2-rasm: Dengiz bo'yi ---------- */
function pdSeaScene(v) {
  return pdSvg(`
    <rect width="400" height="170" fill="#bfe8ff"/>
    <circle cx="332" cy="48" r="38" fill="#ffd93b" opacity=".18"/>
    <circle cx="332" cy="48" r="28" fill="#ffd93b"/>
    <g fill="#ffffff" opacity=".95">
      <ellipse cx="92" cy="52" rx="30" ry="14"/>
      <ellipse cx="116" cy="45" rx="22" ry="12"/>
      <ellipse cx="70" cy="45" rx="18" ry="10"/>
    </g>
    <rect y="170" width="400" height="78" fill="#3f9fdc"/>
    <path d="M0 190q30-10 60 0t60 0t60 0t60 0t60 0t60 0t60 0" stroke="#7cc6ef" stroke-width="4" fill="none" opacity=".7"/>
    <path d="M0 212q30-10 60 0t60 0t60 0t60 0t60 0t60 0t60 0" stroke="#7cc6ef" stroke-width="4" fill="none" opacity=".5"/>
    <rect y="248" width="400" height="52" fill="#f2d182"/>
    <path d="M0 248q40-8 80 0t80 0t80 0t80 0t80 0" stroke="#e3bd63" stroke-width="4" fill="none" opacity=".6"/>
    <g>
      <path d="M140 214q30 22 100 18l20 -22z" fill="#8b5a2b"/>
      <rect x="204" y="112" width="5" height="98" fill="#7a4a24"/>
      <polygon points="209,118 209,206 272,206" fill="${v.sailAlt ? '#ef5350' : '#ffffff'}" stroke="${v.sailAlt ? '#c62828' : '#d7dde8'}" stroke-width="3"/>
      ${v.flag ? '<polygon points="209,112 209,92 234,102" fill="#ff4757"/>' : ''}
    </g>
    <g fill="none" stroke="#3b4a63" stroke-width="2.5" stroke-linecap="round">
      <path d="M96 84q8-8 16 0q8-8 16 0"/>
      ${v.bird2 ? '<path d="M144 102q8-8 16 0q8-8 16 0"/>' : ''}
    </g>
    ${v.shell ? `<g>
        <path d="M90 278q-16-8-14-22q2-12 14-14q12 2 14 14q2 14-14 22z" fill="#f6c9a0" stroke="#d9a87c" stroke-width="2"/>
        <path d="M90 244q-7 10 0 20q7-10 0-20" stroke="#d9a87c" stroke-width="2" fill="none"/>
      </g>` : '<g fill="#ff8c42"><polygon points="90,246 95,262 110,262 98,272 103,288 90,279 77,288 82,272 70,262 85,262"/></g>'}
    <g>
      <rect x="326" y="206" width="4" height="66" fill="#8b5a2b"/>
      <path d="M292 206a38 38 0 0 1 76 0z" fill="${v.umbAlt ? '#38bdf8' : '#ef5350'}"/>
      <path d="M311 206a19 38 0 0 1 19-24a19 38 0 0 1 19 24z" fill="#ffffff"/>
    </g>
    <g>
      <circle cx="240" cy="272" r="15" fill="#ffffff"/>
      <path d="M240 257a15 15 0 0 1 0 30" fill="#ef5350"/>
      <path d="M240 257a15 15 0 0 0 0 30" fill="#38bdf8"/>
      <circle cx="240" cy="272" r="15" fill="none" stroke="#d7dde8" stroke-width="2"/>
      <circle cx="240" cy="272" r="5" fill="#ffd93b"/>
    </g>
    <path d="M352 246l10-10M352 236l10 10" stroke="#e3bd63" stroke-width="3" stroke-linecap="round"/>
  `);
}

/* ---------- 3-rasm: Kosmos ---------- */
function pdSpaceScene(v) {
  const pts = [[30, 30], [70, 90], [180, 40], [230, 70], [300, 25], [360, 110], [40, 140],
    [200, 120], [350, 150], [80, 220], [180, 250], [320, 260], [20, 270], [390, 220], [130, 60]];
  const stars = pts.map(([x, y], i) =>
    `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.5 : 2.5}" fill="#ffffff" opacity="${i % 2 ? .55 : .9}"/>`).join('');
  return pdSvg(`
    <rect width="400" height="300" fill="#0d1230"/>
    <rect width="400" height="300" fill="#1b2350" opacity=".35"/>
    ${stars}
    <g>
      ${v.ring ? '<ellipse cx="118" cy="168" rx="104" ry="26" fill="none" stroke="#fbbf24" stroke-width="10" transform="rotate(-18 118 168)" opacity=".9"/>' : ''}
      <circle cx="118" cy="168" r="70" fill="#8b5cf6"/>
      <circle cx="118" cy="168" r="70" fill="#a78bfa" opacity=".25"/>
      <path d="M64 140a70 70 0 0 1 54-38M150 212a70 70 0 0 1-58 24" stroke="#7c3aed" stroke-width="9" fill="none" opacity=".55" stroke-linecap="round"/>
    </g>
    <g>
      <circle cx="320" cy="66" r="34" fill="#e5e7eb"/>
      <circle cx="308" cy="56" r="6" fill="#c7cbd4"/>
      ${v.crater2 ? '<circle cx="331" cy="78" r="5" fill="#c7cbd4"/>' : ''}
      <circle cx="327" cy="51" r="3.5" fill="#c7cbd4"/>
    </g>
    <g>
      <path d="M252 92q18 34 18 78l-36 0q0-44 18-78z" fill="#e9edf7" stroke="#c2cbd9" stroke-width="2"/>
      <path d="M252 92q10 19 15 42h-30q5-23 15-42z" fill="#ef5350"/>
      <circle cx="252" cy="140" r="11" fill="${v.winAlt ? '#34d399' : '#38bdf8'}" stroke="#ffffff" stroke-width="3"/>
      <path d="M234 168l-12 22l12-4z" fill="#c2cbd9"/>
      <path d="M270 168l12 22l-12-4z" fill="#c2cbd9"/>
      ${v.flame ? '<path d="M244 172q8 26 16 0q-8 12-16 0z" fill="#fbbf24"/><path d="M248 174q4 14 8 0q-4 7-8 0z" fill="#f97316"/>' : ''}
    </g>
    ${v.sat ? `<g transform="rotate(-15 344 224)">
      <rect x="332" y="214" width="24" height="20" rx="4" fill="#c7d2e5"/>
      <rect x="306" y="218" width="22" height="12" rx="2" fill="#38bdf8"/>
      <rect x="360" y="218" width="22" height="12" rx="2" fill="#38bdf8"/>
      <path d="M344 204v10" stroke="#c7d2e5" stroke-width="3"/>
      <circle cx="344" cy="200" r="5" fill="#fbbf24"/>
    </g>` : ''}
    <path d="M360 250l30-20" stroke="#ffffff" stroke-width="2" opacity=".5" stroke-linecap="round"/>
  `);
}

/* ---------- 4-rasm: Ferma ---------- */
function pdFarmScene(v) {
  return pdSvg(`
    <rect width="400" height="185" fill="#bfe6ff"/>
    <circle cx="58" cy="52" r="34" fill="${v.sunAlt ? '#fb923c' : '#ffd93b'}" opacity=".18"/>
    <circle cx="58" cy="52" r="26" fill="${v.sunAlt ? '#fb923c' : '#ffd93b'}"/>
    <g fill="#ffffff" opacity=".95">
      <ellipse cx="300" cy="46" rx="30" ry="13"/>
      <ellipse cx="322" cy="39" rx="21" ry="11"/>
      <ellipse cx="280" cy="39" rx="17" ry="9"/>
    </g>
    <path d="M0 190 Q80 148 170 182 Q260 214 340 180 Q375 166 400 178 L400 300 L0 300Z" fill="#8fd694"/>
    <rect y="215" width="400" height="85" fill="#7ccb84"/>
    <g>
      <polygon points="82,120 98,120 104,212 76,212" fill="#e8d9bf" stroke="#cdb892" stroke-width="2"/>
      <polygon points="85,112 95,112 98,124 82,124" fill="#a65f3a"/>
      ${v.blades ? `<g stroke="#8a5a33" stroke-width="7" stroke-linecap="round">
          <path d="M90 108v-34"/><path d="M90 108l32 12"/><path d="M90 108l-10 34"/><path d="M90 108l-30-14"/>
        </g>` : `<g stroke="#c7a97c" stroke-width="5" stroke-linecap="round" opacity=".4">
          <path d="M90 108v-8"/><path d="M90 108l8 3"/><path d="M90 108l-3 8"/><path d="M90 108l-7-3"/>
        </g>`}
      <circle cx="90" cy="108" r="6" fill="#6b4226"/>
    </g>
    <g>
      <rect x="238" y="130" width="112" height="82" fill="#d9483b"/>
      <polygon points="228,130 294,92 360,130" fill="${v.roofAlt ? '#3b82f6' : '#8d3b33'}"/>
      <rect x="280" y="168" width="28" height="44" fill="#f3e3c3"/>
      <path d="M280 168l28 44M308 168l-28 44" stroke="#d9483b" stroke-width="3"/>
      <rect x="248" y="146" width="22" height="20" fill="#ffe9a8" stroke="#ffffff" stroke-width="2"/>
      <rect x="318" y="146" width="22" height="20" fill="#ffe9a8" stroke="#ffffff" stroke-width="2"/>
    </g>
    <g fill="#c9a26b" stroke="#a9824f" stroke-width="1.5">
      <rect x="20" y="222" width="7" height="26" rx="2"/><rect x="48" y="222" width="7" height="26" rx="2"/>
      <rect x="76" y="222" width="7" height="26" rx="2"/><rect x="104" y="222" width="7" height="26" rx="2"/>
      <rect x="20" y="228" width="91" height="6" rx="2"/><rect x="20" y="240" width="91" height="6" rx="2"/>
    </g>
    ${v.sheep ? `<g>
      <ellipse cx="170" cy="238" rx="24" ry="16" fill="#f4f6fb" stroke="#cfd6e2" stroke-width="2"/>
      <circle cx="190" cy="228" r="10" fill="#e7ebf3" stroke="#cfd6e2" stroke-width="2"/>
      <circle cx="194" cy="226" r="2" fill="#3b4a63"/>
      <path d="M164 250v8M176 250v8" stroke="#8a93a8" stroke-width="3" stroke-linecap="round"/>
    </g>` : ''}
    ${[0, 1, 2].slice(0, v.chickens).map(i => `<g transform="translate(${306 + i * 26} 246)">
      <ellipse cx="0" cy="0" rx="9" ry="7" fill="#ffffff" stroke="#d7dde8" stroke-width="1.5"/>
      <circle cx="8" cy="-6" r="4" fill="#ffffff" stroke="#d7dde8" stroke-width="1.5"/>
      <path d="M12 -6h4" stroke="#f59e0b" stroke-width="2"/><circle cx="9" cy="-7" r="1" fill="#3b4a63"/>
      <path d="M-3 7v5M3 7v5" stroke="#f59e0b" stroke-width="2"/>
    </g>`).join('')}
    <path d="M336 208q10-6 20 0" stroke="#2f7d3a" stroke-width="3" fill="none"/>
  `);
}

/* ---------- 5-rasm: Shahar kechasi ---------- */
function pdCityScene(v) {
  const b2top = v.b2Tall ? 70 : 96;
  return pdSvg(`
    <rect width="400" height="300" fill="#0d1631"/>
    <rect width="400" height="300" fill="#1b2a5c" opacity=".35"/>
    <g fill="#ffffff">
      <circle cx="40" cy="34" r="1.6" opacity=".8"/><circle cx="120" cy="24" r="1.3" opacity=".6"/>
      <circle cx="180" cy="50" r="1.6" opacity=".75"/><circle cx="250" cy="30" r="1.3" opacity=".6"/>
      <circle cx="300" cy="90" r="1.4" opacity=".7"/><circle cx="360" cy="36" r="1.6" opacity=".8"/>
      <circle cx="90" cy="86" r="1.2" opacity=".55"/><circle cx="210" cy="22" r="1.2" opacity=".55"/>
    </g>
    ${v.star2 ? '<path d="M70 36l3 7l7 3l-7 3l-3 7l-3-7l-7-3l7-3z" fill="#fff"/>' : ''}
    <circle cx="330" cy="54" r="24" fill="${v.moonAlt ? '#f59e0b' : '#f6f1c8'}"/>
    <circle cx="320" cy="48" r="5" fill="#00000022"/>
    <g>
      <rect x="30" y="120" width="90" height="130" fill="#22305c"/>
      <rect x="44" y="138" width="16" height="14" fill="${v.winAlt ? '#38bdf8' : '#fbbf24'}" opacity=".9"/>
      <rect x="74" y="138" width="16" height="14" fill="#fbbf24" opacity=".55"/>
      <rect x="44" y="166" width="16" height="14" fill="#fbbf24" opacity=".55"/>
      <rect x="74" y="166" width="16" height="14" fill="${v.winAlt ? '#38bdf8' : '#fbbf24'}" opacity=".9"/>
      <rect x="44" y="194" width="16" height="14" fill="${v.winAlt ? '#38bdf8' : '#fbbf24'}" opacity=".9"/>
      <rect x="74" y="194" width="16" height="14" fill="#fbbf24" opacity=".55"/>
    </g>
    <g>
      <rect x="140" y="${b2top}" width="110" height="${250 - b2top}" fill="#2b3a6e"/>
      <rect x="154" y="${b2top + 16}" width="18" height="14" fill="#fbbf24" opacity=".85"/>
      <rect x="182" y="${b2top + 16}" width="18" height="14" fill="#fbbf24" opacity=".55"/>
      <rect x="210" y="${b2top + 16}" width="18" height="14" fill="#fbbf24" opacity=".85"/>
      <rect x="154" y="${b2top + 46}" width="18" height="14" fill="#fbbf24" opacity=".55"/>
      <rect x="182" y="${b2top + 46}" width="18" height="14" fill="#fbbf24" opacity=".85"/>
      <rect x="210" y="${b2top + 46}" width="18" height="14" fill="#fbbf24" opacity=".55"/>
    </g>
    <g>
      <rect x="270" y="140" width="106" height="110" fill="#1e2a52"/>
      <rect x="284" y="156" width="16" height="14" fill="#fbbf24" opacity=".7"/>
      <rect x="312" y="156" width="16" height="14" fill="#fbbf24" opacity=".9"/>
      <rect x="340" y="156" width="16" height="14" fill="#fbbf24" opacity=".55"/>
    </g>
    <rect y="250" width="400" height="50" fill="#080d1c"/>
    <path d="M20 270h50M110 270h50M200 270h50M290 270h50" stroke="#e2e8f0" stroke-width="3" opacity=".35" stroke-linecap="round"/>
    <g>
      <path d="M88 268q0-16 22-16h20q22 0 22 16v10H88z" fill="${v.carAlt ? '#ef5350' : '#38bdf8'}"/>
      <path d="M96 252h40l8 12H92z" fill="#dbeafe" opacity=".85"/>
      <circle cx="102" cy="280" r="7" fill="#111827"/><circle cx="138" cy="280" r="7" fill="#111827"/>
    </g>
    <g>
      <rect x="298" y="196" width="5" height="58" fill="#334155"/>
      <path d="M300 196q-14-10-16-18" stroke="#334155" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${v.lamp ? '<circle cx="284" cy="176" r="9" fill="#fde68a"/><circle cx="284" cy="176" r="18" fill="#fde68a" opacity=".18"/>' : '<circle cx="284" cy="176" r="8" fill="#475569"/>'}
    </g>
    <rect x="372" y="206" width="5" height="48" fill="#3f2d1d"/>
    <circle cx="374" cy="196" r="18" fill="#14532d"/><circle cx="362" cy="206" r="12" fill="#166534"/>
  `);
}

/* ---------- 6-rasm: Suv osti ---------- */
function pdOceanScene(v) {
  return pdSvg(`
    <rect width="400" height="300" fill="#0f7bb5"/>
    <rect width="400" height="300" fill="#0b5f93" opacity=".55"/>
    <path d="M40 0l40 0l-30 300l-40 0z" fill="#ffffff" opacity=".06"/>
    <path d="M150 0l26 0l-20 300l-26 0z" fill="#ffffff" opacity=".05"/>
    <path d="M290 0l34 0l-26 300l-34 0z" fill="#ffffff" opacity=".06"/>
    <rect y="262" width="400" height="38" fill="#e8cf94"/>
    <path d="M0 262q40-10 80 0t80 0t80 0t80 0t80 0" stroke="#d6b878" stroke-width="3" fill="none" opacity=".7"/>
    <g stroke="#2f9e44" stroke-width="7" fill="none" stroke-linecap="round">
      <path d="M62 262q-12-18 0-34q12-16 0-32"/>
      ${v.tall ? '<path d="M62 196q-10-14 0-26"/>' : ''}
      <path d="M84 262q8-14 0-26q-8-12 0-22"/>
    </g>
    ${v.coral ? `<g stroke="#fb7185" stroke-width="6" fill="none" stroke-linecap="round">
      <path d="M212 262v-18m0-4l-10-12m10 12l10-12m-10 8v-14"/>
    </g>` : '<g fill="#f472b6"><circle cx="212" cy="254" r="6"/><circle cx="202" cy="260" r="5"/><circle cx="222" cy="260" r="5"/></g>'}
    <g transform="translate(120 116)">
      <ellipse cx="0" cy="0" rx="26" ry="16" fill="${v.fishAlt ? '#f472b6' : '#fbbf24'}"/>
      <path d="M-24 0l-14-10v20z" fill="${v.fishAlt ? '#ec4899' : '#f59e0b'}"/>
      <circle cx="14" cy="-4" r="3" fill="#0b1020"/>
      <path d="M-6 -16q6-8 12 0" stroke="#0b1020" stroke-width="2" fill="none" opacity=".4"/>
    </g>
    <g fill="#e0f2fe" opacity=".85">
      <circle cx="250" cy="62" r="5"/><circle cx="264" cy="82" r="4"/><circle cx="248" cy="102" r="6"/>
      ${v.b4 ? '<circle cx="268" cy="118" r="4"/>' : ''}
    </g>
    <g transform="translate(330 246)">
      <rect x="-24" y="-14" width="48" height="26" rx="3" fill="${v.chestAlt ? '#b45309' : '#8b5a2b'}" stroke="#5b3a1a" stroke-width="2"/>
      <path d="M-24 -14h48v-8q0-6-6-6h-36q-6 0-6 6z" fill="${v.chestAlt ? '#f59e0b' : '#a0713f'}" stroke="#5b3a1a" stroke-width="2"/>
      <rect x="-4" y="-8" width="8" height="12" fill="#fde68a"/>
      ${v.chestAlt ? '<circle cx="0" cy="-20" r="4" fill="#fde68a"/>' : ''}
    </g>
    <path d="M40 240q8-8 16 0M352 60q8-8 16 0" stroke="#7dd3fc" stroke-width="2" fill="none" opacity=".5"/>
  `);
}

/* ---------- Sahnalar ---------- */
const PD_SCENES = [
  {
    left: pdHouseScene({ sunAlt: false, roofAlt: false, smoke: true, apples: true, flowers: 3 }),
    right: pdHouseScene({ sunAlt: true, roofAlt: true, smoke: false, apples: false, flowers: 2 }),
    spots: [
      { x: 64, y: 52, r: 38, label: 'Quyosh rangi' },
      { x: 210, y: 104, r: 34, label: 'Tom rangi' },
      { x: 262, y: 64, r: 26, label: 'Tutun' },
      { x: 45, y: 141, r: 34, label: 'Olmali daraxt' },
      { x: 352, y: 240, r: 36, label: 'Gullar soni' }
    ]
  },
  {
    left: pdSeaScene({ sailAlt: false, flag: true, bird2: true, shell: false, umbAlt: false }),
    right: pdSeaScene({ sailAlt: true, flag: false, bird2: false, shell: true, umbAlt: true }),
    spots: [
      { x: 240, y: 165, r: 40, label: 'Yelkan rangi' },
      { x: 220, y: 101, r: 16, label: 'Bayroq' },
      { x: 152, y: 101, r: 20, label: 'Qush' },
      { x: 90, y: 268, r: 26, label: 'Dengiz yulduzi' },
      { x: 330, y: 196, r: 32, label: 'Soyabon' }
    ]
  },
  {
    left: pdSpaceScene({ ring: true, crater2: true, winAlt: false, flame: true, sat: true }),
    right: pdSpaceScene({ ring: false, crater2: false, winAlt: true, flame: false, sat: false }),
    spots: [
      { x: 118, y: 168, r: 76, label: 'Sayyora halqasi' },
      { x: 331, y: 78, r: 16, label: 'Oy krateri' },
      { x: 252, y: 140, r: 20, label: 'Illyuminator' },
      { x: 250, y: 178, r: 22, label: 'Raketa olovi' },
      { x: 344, y: 222, r: 28, label: 'Sun\u2019iy yo\u2018ldosh' }
    ]
  },
  {
    left: pdFarmScene({ sunAlt: false, roofAlt: false, blades: true, sheep: true, chickens: 2 }),
    right: pdFarmScene({ sunAlt: true, roofAlt: true, blades: false, sheep: false, chickens: 1 }),
    spots: [
      { x: 58, y: 52, r: 34, label: 'Quyosh rangi' },
      { x: 90, y: 105, r: 36, label: 'Tegirmon qanoti' },
      { x: 294, y: 112, r: 36, label: 'Ombor tomi' },
      { x: 172, y: 236, r: 34, label: 'Qo\u2018y' },
      { x: 332, y: 246, r: 46, label: 'Tovuqlar soni' }
    ]
  },
  {
    left: pdCityScene({ moonAlt: false, star2: true, b2Tall: true, carAlt: false, lamp: true, winAlt: false }),
    right: pdCityScene({ moonAlt: true, star2: false, b2Tall: false, carAlt: true, lamp: false, winAlt: false }),
    spots: [
      { x: 330, y: 54, r: 32, label: 'Oy rangi' },
      { x: 70, y: 40, r: 28, label: 'Qo\u2018shimcha yulduz' },
      { x: 195, y: 83, r: 38, label: 'Bino balandligi' },
      { x: 110, y: 270, r: 32, label: 'Mashina rangi' },
      { x: 284, y: 178, r: 28, label: 'Ko\u2018cha chirog\u2018i' }
    ]
  },
  {
    left: pdOceanScene({ fishAlt: false, b4: false, chestAlt: false, tall: true, coral: true }),
    right: pdOceanScene({ fishAlt: true, b4: true, chestAlt: true, tall: false, coral: false }),
    spots: [
      { x: 120, y: 116, r: 36, label: 'Baliq rangi' },
      { x: 257, y: 90, r: 42, label: 'Pufakchalar soni' },
      { x: 62, y: 215, r: 34, label: 'O\u2018t uzunligi' },
      { x: 212, y: 250, r: 28, label: 'Marjon' },
      { x: 330, y: 244, r: 34, label: 'Xazina rangi' }
    ]
  }
];

reg({
  id: 'picdiff', name: 'Rasm farqi', icon: '🖼️', cat: 'Zehn',
  desc: "Ikkita rasmni solishtiring — 5 ta farqni topib belgilang.",
  how: [
    "Chap va o'ng rasm deyarli bir xil, lekin 5 ta farqi bor.",
    "Farqni ko'rgan joyni bosing — ikkala rasmda qizil aylana bilan belgilanadi.",
    "Xato joyni bossangiz «❌ Bu yerda farq yo'q» chiqadi va xato sanaladi.",
    "6 xil rasmdan 3 tasi tasodifiy tanlanadi — har o'yinda yangi manzara.",
    "Farq uchun 10 ball. Xatolar ko'p bo'lsa yakuniy ball kamayadi."
  ],
  init(stage, api) {
    stage.innerHTML = `
      <div class="hud">
        <div class="status" id="pdStatus">Farqni toping va bosing</div>
        <div class="scorebar">
          <span class="score-pill">Rasm <b id="pdRound">1/3</b></span>
          <span class="score-pill">Topildi <b id="pdFound">0/5</b></span>
          <span class="score-pill">Xato <b id="pdErr">0</b></span>
          <span class="score-pill" id="pdTime">⏱ 0:00</span>
        </div>
      </div>
      <div class="pd-wrap">
        <div class="pd-pic" id="pdLeft"><span class="pd-tag">1-rasm</span></div>
        <div class="pd-pic" id="pdRight"><span class="pd-tag">2-rasm — farqni bosing</span></div>
      </div>
      <p class="hint">Farqni istalgan rasmda bosing — belgi ikkalasida ham paydo bo'ladi.</p>`;

    const leftEl = $('#pdLeft', stage), rightEl = $('#pdRight', stage);
    let sceneIdx = 0, found = new Set(), errs = 0, score = 0, sec = 0, done = false, busy = false;
    const picked = shuffle(PD_SCENES.slice()).slice(0, 3);

    function scene() { return picked[sceneIdx]; }

    function hud() {
      $('#pdRound', stage).textContent = `${sceneIdx + 1}/${picked.length}`;
      $('#pdFound', stage).textContent = `${found.size}/5`;
      $('#pdErr', stage).textContent = errs;
    }

    function renderScene() {
      const sc = scene();
      found = new Set();
      busy = false;
      leftEl.innerHTML = `<span class="pd-tag">1-rasm</span>${sc.left}<svg class="pd-overlay" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet"></svg>`;
      rightEl.innerHTML = `<span class="pd-tag">2-rasm — farqni bosing</span>${sc.right}<svg class="pd-overlay" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet"></svg>`;
      $('#pdStatus', stage).textContent = 'Farqni toping va bosing';
      hud();
    }

    const NS = 'http://www.w3.org/2000/svg';

    function mark(spot) {
      [leftEl, rightEl].forEach(el => {
        const ov = el.querySelector('.pd-overlay');
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', spot.x);
        c.setAttribute('cy', spot.y);
        c.setAttribute('r', spot.r);
        c.setAttribute('class', 'pd-ring');
        ov.appendChild(c);
      });
    }

    function miss(x, y) {
      const ov = rightEl.querySelector('.pd-overlay');
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'pd-miss');
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', x);
      t.setAttribute('y', y + 10);
      t.setAttribute('text-anchor', 'middle');
      t.textContent = '✕';
      g.appendChild(t);
      ov.appendChild(g);
      api.timer(() => { if (g.parentNode) g.parentNode.removeChild(g); }, 620);
    }

    function hit(e, pic) {
      if (done || busy) return;
      const svgEl = pic.querySelector('.pd-svg');
      if (!svgEl) return;
      const r = svgEl.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width * 400;
      const y = (e.clientY - r.top) / r.height * 300;
      const sc = scene();

      let best = -1, bestScore = 1e9;
      sc.spots.forEach((s, i) => {
        const d = Math.hypot(x - s.x, y - s.y);
        if (d <= s.r && d / s.r < bestScore) { best = i; bestScore = d / s.r; }
      });

      if (best >= 0) {
        if (found.has(best)) { api.toast('Bu farq allaqachon topilgan'); return; }
        found.add(best);
        score += 10;
        api.sfx('ok');
        mark(sc.spots[best]);
        hud();
        api.toast('✅ ' + sc.spots[best].label);
        if (found.size === sc.spots.length) {
          busy = true;
          $('#pdStatus', stage).textContent = '✅ Barcha farqlar topildi!';
          api.sfx('level');
          api.timer(() => {
            if (sceneIdx >= picked.length - 1) finish();
            else {
              sceneIdx++;
              renderScene();
              api.toast('Keyingi rasm!');
            }
          }, 950);
        }
        return;
      }

      const already = sc.spots.some((s, i) => found.has(i) && Math.hypot(x - s.x, y - s.y) <= s.r);
      if (already) { api.toast('Bu farq allaqachon topilgan'); return; }

      errs++;
      hud();
      api.sfx('no');
      miss(x, y);
      api.toast('❌ Bu yerda farq yo\u2018q');
    }

    leftEl.addEventListener('click', e => hit(e, leftEl));
    rightEl.addEventListener('click', e => hit(e, rightEl));

    function finish() {
      done = true;
      const pts = Math.max(0, score - errs * 2);
      api.score(pts);
      api.sfx(pts >= 100 ? 'win' : 'tap');
      api.end({
        win: pts >= 100,
        emoji: pts >= 120 ? '🕵️' : '🖼️',
        title: pts >= 120 ? 'Ko\u2018zingiz juda o\u2018tkir!' : 'O\u2018yin tugadi',
        text: `Topilgan farq: <b>15</b> • Xato: <b>${errs}</b> • Ball: <b>${pts}</b> • Vaqt: <b>${fmtTime(sec * 1000)}</b>`
      });
    }

    api.every(() => {
      if (done) return;
      sec++;
      $('#pdTime', stage).textContent = '⏱ ' + fmtTime(sec * 1000);
    }, 1000);

    renderScene();
    api.sub('6 rasmdan 3 tasi • 15 farq');
  }
});
