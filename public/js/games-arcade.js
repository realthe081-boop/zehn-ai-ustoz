/* ================= Arkada o'yinlari ================= */
(function () {
  'use strict';

  /* ---------- Ilon ---------- */
  reg({
    id: 'snake', name: 'Ilon', icon: '🐍', cat: 'Arkada',
    desc: 'Olmalarni yeb o‘s. Devorga va o‘zingga urilma!',
    how: [
      "Strelka tugmalari, WASD yoki ekrandagi tugmalar bilan ilonni boshqaring.",
      "Qizil olmalarni yeb o'sing — har olma +10 ball.",
      "Devorga yoki o'z tanangizga urilsangiz o'yin tugaydi.",
      "Tezlik vaqt o'tishi bilan oshadi.",
      "Telefonda barmog'ingizni surib ham boshqarish mumkin."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Ball <b id="snScore">0</b></span>
            <span class="score-pill">Rekord <b id="snBest">${getBest('snake')}</b></span>
          </div>
        </div>
        <div class="arc-wrap">
          <canvas id="snCanvas" class="arc-canvas" width="360" height="360"></canvas>
          <div class="dpad">
            <button class="up" data-d="up">▲</button>
            <button class="left" data-d="left">◀</button>
            <button class="down" data-d="down">▼</button>
            <button class="right" data-d="right">▶</button>
          </div>
          <p class="hint">Klaviatura yoki tugmalar. Swipe ham ishlaydi.</p>
        </div>`;
      const cv = $('#snCanvas', stage); cv.style.width = 'min(92vw,360px)'; cv.style.height = 'auto';
      const ctx = cv.getContext('2d');
      const SIZE = 18, CELL = 20;
      let snake, dir, nextDir, food, score, done, acc, last, speed;

      function placeFood() {
        do { food = { x: rnd(SIZE), y: rnd(SIZE) }; }
        while (snake.some(s => s.x === food.x && s.y === food.y));
      }
      function reset() {
        snake = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }];
        dir = { x: 1, y: 0 }; nextDir = dir;
        score = 0; done = false; acc = 0; last = 0; speed = 140;
        placeFood();
        $('#snScore', stage).textContent = 0;
      }
      function draw() {
        ctx.fillStyle = '#0a0f1e'; ctx.fillRect(0, 0, 360, 360);
        ctx.strokeStyle = 'rgba(148,163,184,.06)';
        for (let i = 1; i < SIZE; i++) {
          ctx.beginPath(); ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, 360); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, i * CELL); ctx.lineTo(360, i * CELL); ctx.stroke();
        }
        ctx.font = '17px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('🍎', food.x * CELL + CELL / 2, food.y * CELL + CELL / 2 + 1);
        snake.forEach((s, i) => {
          const t = i / snake.length;
          ctx.fillStyle = i === 0 ? '#22d3ee' : `hsl(${170 + t * 40},70%,${58 - t * 20}%)`;
          const pad = i === 0 ? 1.5 : 2.5;
          ctx.beginPath();
          ctx.roundRect(s.x * CELL + pad, s.y * CELL + pad, CELL - pad * 2, CELL - pad * 2, 6);
          ctx.fill();
        });
        if (snake[0]) {
          ctx.fillStyle = '#04121a';
          const h = snake[0];
          const ex = h.x * CELL + CELL / 2, ey = h.y * CELL + CELL / 2;
          ctx.beginPath(); ctx.arc(ex - 3, ey - 2, 1.6, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(ex + 3, ey - 2, 1.6, 0, 7); ctx.fill();
        }
      }
      function tick() {
        if (done) return;
        dir = nextDir;
        const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
        if (head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE ||
          snake.some(s => s.x === head.x && s.y === head.y)) { over(); return; }
        snake.unshift(head);
        if (head.x === food.x && head.y === food.y) {
          score += 10;
          $('#snScore', stage).textContent = score;
          speed = Math.max(70, speed - 2.5);
          api.sfx('pop');
          placeFood();
        } else snake.pop();
      }
      function over() {
        done = true;
        api.score(score);
        api.sfx('lose');
        api.end({ win: score >= 50, emoji: '🐍', title: 'O‘yin tugadi!', text: `Ball: <b>${score}</b>. Yana urinib ko'ring!` });
      }
      function loop(ts) {
        if (!last) last = ts;
        const dt = ts - last; last = ts;
        acc += dt;
        if (acc >= speed) { acc = 0; tick(); }
        draw();
      }
      function setDir(x, y) {
        if (dir.x === -x && dir.y === -y) return;
        nextDir = { x, y };
      }
      function onKey(e) {
        const map = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0], w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0], W: [0, -1], S: [0, 1], A: [-1, 0], D: [1, 0] };
        const v = map[e.key]; if (!v) return;
        e.preventDefault(); setDir(v[0], v[1]);
      }
      window.addEventListener('keydown', onKey);
      api.onExit(() => window.removeEventListener('keydown', onKey));
      cv.parentElement.addEventListener('click', e => {
        const b = e.target.closest('[data-d]'); if (!b) return;
        const d = b.dataset.d;
        setDir(d === 'left' ? -1 : d === 'right' ? 1 : 0, d === 'up' ? -1 : d === 'down' ? 1 : 0);
      });
      let tx = 0, ty = 0;
      cv.addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
      cv.addEventListener('touchend', e => {
        const t = e.changedTouches[0];
        const dx = t.clientX - tx, dy = t.clientY - ty;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
        if (Math.abs(dx) > Math.abs(dy)) setDir(dx > 0 ? 1 : -1, 0);
        else setDir(0, dy > 0 ? 1 : -1);
      }, { passive: true });
      reset();
      api.raf(loop);
      api.sub('Olma yeb o‘sing');
    }
  });

  /* ---------- Tetris ---------- */
  const T_SHAPES = {
    I: [[1, 1, 1, 1]],
    O: [[1, 1], [1, 1]],
    T: [[0, 1, 0], [1, 1, 1]],
    S: [[0, 1, 1], [1, 1, 0]],
    Z: [[1, 1, 0], [0, 1, 1]],
    J: [[1, 0, 0], [1, 1, 1]],
    L: [[0, 0, 1], [1, 1, 1]]
  };
  const T_COLORS = { I: '#22d3ee', O: '#facc15', T: '#a855f7', S: '#22c55e', Z: '#ef4444', J: '#3b82f6', L: '#f97316' };
  reg({
    id: 'tetris', name: 'Tetris', icon: '🧱', cat: 'Arkada',
    desc: 'Qatorlarni to‘ldiring va yo‘q qiling. Klassika!',
    how: [
      "Strelkalar: ← → — yon, ↓ — pastga, ↑ — aylantirish, Bo'shliq — tez tushirish.",
      "Telefonda ekrandagi tugmalardan foydalaning.",
      "Qator to'liq bo'lsa, u yo'qoladi va ball oshadi.",
      "Har 5 qatorda tezlik oshadi.",
      "Bloklar tepaga yetib, joy qolmasa — o'yin tugaydi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Ball <b id="tScore">0</b></span>
            <span class="score-pill">Qator <b id="tLines">0</b></span>
            <span class="score-pill">Daraja <b id="tLevel">1</b></span>
          </div>
        </div>
        <div class="tetra-side">
          <canvas id="tCanvas" width="240" height="480" class="arc-canvas"></canvas>
          <div class="tetra-info">
            <div class="tetra-box"><small>Keyingi</small><canvas id="tNext" width="92" height="92"></canvas></div>
            <div class="dpad" style="grid-template-columns:repeat(2,52px);grid-template-rows:repeat(2,46px)">
              <button data-a="rot">⟳</button>
              <button data-a="drop">⤓</button>
              <button data-a="left">◀</button>
              <button data-a="right">▶</button>
            </div>
          </div>
        </div>
        <p class="hint">↓ — yumshoq tushish. Bo'shliq — hard drop.</p>`;
      const cv = $('#tCanvas', stage); cv.style.width = 'min(66vw,240px)'; cv.style.height = 'auto';
      const nx = $('#tNext', stage); nx.style.width = '72px'; nx.style.height = '72px';
      const ctx = cv.getContext('2d'), nctx = nx.getContext('2d');
      const COLS = 10, ROWS = 20, C = 24;
      let grid, cur, next, score, lines, level, done, dropMs, dropAcc, last;

      const emptyGrid = () => Array.from({ length: ROWS }, () => new Array(COLS).fill(''));

      function spawn(type) {
        const shape = T_SHAPES[type].map(r => r.slice());
        const p = { type, shape, x: Math.floor((COLS - shape[0].length) / 2), y: 0 };
        if (collide(p, 0, 0, shape)) { over(); return null; }
        return p;
      }
      function collide(p, dx, dy, shape) {
        const s = shape || p.shape;
        for (let r = 0; r < s.length; r++) for (let c = 0; c < s[r].length; c++) {
          if (!s[r][c]) continue;
          const x = p.x + c + dx, y = p.y + r + dy;
          if (x < 0 || x >= COLS || y >= ROWS) return true;
          if (y >= 0 && grid[y][x]) return true;
        }
        return false;
      }
      function rotateShape(s) {
        return s[0].map((_, i) => s.map(row => row[i]).reverse());
      }
      function tryRotate() {
        if (done) return;
        const ns = rotateShape(cur.shape);
        for (const dx of [0, -1, 1, -2, 2]) {
          if (!collide(cur, dx, 0, ns)) {
            cur.shape = ns; cur.x += dx;
            api.sfx('tap');
            return;
          }
        }
      }
      function lock() {
        cur.shape.forEach((row, r) => row.forEach((v, c) => {
          if (v && cur.y + r >= 0) grid[cur.y + r][cur.x + c] = cur.type;
        }));
        let cleared = 0;
        for (let r = ROWS - 1; r >= 0; r--) {
          if (grid[r].every(v => v)) {
            grid.splice(r, 1);
            grid.unshift(new Array(COLS).fill(''));
            cleared++; r++;
          }
        }
        if (cleared) {
          const pts = [0, 100, 300, 500, 800][cleared];
          score += pts; lines += cleared;
          level = Math.floor(lines / 5) + 1;
          dropMs = Math.max(110, 620 - (level - 1) * 55);
          api.sfx('level');
          updateHud();
        }
        cur = spawn(next);
        next = spawn(pick(Object.keys(T_SHAPES)));
        drawNext();
        if (!cur) return;
      }
      function hardDrop() {
        if (done) return;
        let d = 0;
        while (!collide(cur, 0, d + 1)) d++;
        cur.y += d; score += d * 2;
        updateHud();
        api.sfx('pop');
        lock();
      }
      function move(dx) {
        if (done) return;
        if (!collide(cur, dx, 0)) cur.x += dx;
        api.sfx('tap');
      }
      function softDrop() {
        if (done) return;
        if (!collide(cur, 0, 1)) { cur.y++; score++; updateHud(); }
        else lock();
        dropAcc = 0;
      }
      function downTick() {
        if (collide(cur, 0, 1)) lock();
        else cur.y++;
      }
      function over() {
        if (done) return;
        done = true;
        api.score(score);
        api.sfx('lose');
        api.end({ win: score >= 500, emoji: '🧱', title: 'O‘yin tugadi!', text: `Ball: <b>${score}</b> • Qatorlar: <b>${lines}</b> • Daraja: <b>${level}</b>` });
      }
      function updateHud() {
        $('#tScore', stage).textContent = score;
        $('#tLines', stage).textContent = lines;
        $('#tLevel', stage).textContent = level;
      }
      function block(g, x, y, color, size) {
        g.fillStyle = color;
        g.fillRect(x + 1, y + 1, size - 2, size - 2);
        g.fillStyle = 'rgba(255,255,255,.22)';
        g.fillRect(x + 1, y + 1, size - 2, 4);
        g.strokeStyle = 'rgba(0,0,0,.25)';
        g.strokeRect(x + 1, y + 1, size - 2, size - 2);
      }
      function draw() {
        ctx.fillStyle = '#0a0f1e'; ctx.fillRect(0, 0, 240, 480);
        ctx.strokeStyle = 'rgba(148,163,184,.07)';
        for (let x = 1; x < COLS; x++) { ctx.beginPath(); ctx.moveTo(x * C, 0); ctx.lineTo(x * C, 480); ctx.stroke(); }
        for (let y = 1; y < ROWS; y++) { ctx.beginPath(); ctx.moveTo(0, y * C); ctx.lineTo(240, y * C); ctx.stroke(); }
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          if (grid[r][c]) block(ctx, c * C, r * C, T_COLORS[grid[r][c]], C);
        }
        if (cur && !done) {
          cur.shape.forEach((row, r) => row.forEach((v, c) => {
            if (v && cur.y + r >= 0) block(ctx, (cur.x + c) * C, (cur.y + r) * C, T_COLORS[cur.type], C);
          }));
        }
      }
      function drawNext() {
        nctx.clearRect(0, 0, 92, 92);
        if (!next) return;
        const s = next.shape, cs = 18;
        const ox = (92 - s[0].length * cs) / 2, oy = (92 - s.length * cs) / 2;
        s.forEach((row, r) => row.forEach((v, c) => {
          if (v) block(nctx, ox + c * cs, oy + r * cs, T_COLORS[next.type], cs);
        }));
      }
      function loop(ts) {
        if (!last) last = ts;
        const dt = ts - last; last = ts;
        if (!done) {
          dropAcc += dt;
          if (dropAcc > dropMs) { dropAcc = 0; downTick(); }
        }
        draw();
      }
      function action(a) {
        if (done) return;
        if (a === 'left') move(-1);
        else if (a === 'right') move(1);
        else if (a === 'down') softDrop();
        else if (a === 'rot') tryRotate();
        else if (a === 'drop') hardDrop();
      }
      function onKey(e) {
        const map = { ArrowLeft: 'left', ArrowRight: 'right', ArrowDown: 'down', ArrowUp: 'rot', ' ': 'drop', x: 'rot', X: 'rot' };
        const a = map[e.key]; if (!a) return;
        e.preventDefault(); action(a);
      }
      window.addEventListener('keydown', onKey);
      api.onExit(() => window.removeEventListener('keydown', onKey));
      cv.parentElement.parentElement.addEventListener('click', e => {
        const b = e.target.closest('[data-a]'); if (!b) return;
        action(b.dataset.a);
      });
      grid = emptyGrid();
      score = 0; lines = 0; level = 1; done = false; dropMs = 620; dropAcc = 0; last = 0;
      cur = spawn(pick(Object.keys(T_SHAPES)));
      next = spawn(pick(Object.keys(T_SHAPES)));
      drawNext(); updateHud();
      api.raf(loop);
      api.sub('10×20 • klassika');
    }
  });

  /* ---------- Breakout ---------- */
  reg({
    id: 'breakout', name: 'Koptok', icon: '🧱', cat: 'Arkada',
    desc: 'Raketka bilan koptokni ushlab, g‘ishtlarni sindiring.',
    how: [
      "Raketkani sichqoncha, barmoq yoki ← → tugmalari bilan boshqaring.",
      "Koptok yuqoridagi g'ishtlarga tekkanida sinadi va ball oshadi.",
      "Koptok pastga tushib ketsa, bitta jon kamayadi (jami 3).",
      "Barcha g'ishtlarni sindirsangiz — g'alaba!",
      "Koptok raketkaning chetiga tegsa, burchak ostida uchadi."
    ],
    init(stage, api) {
      stage.innerHTML = `
        <div class="hud">
          <div class="scorebar">
            <span class="score-pill">Ball <b id="bScore">0</b></span>
            <span class="score-pill" id="bLives">❤️❤️❤️</span>
          </div>
        </div>
        <div class="arc-wrap">
          <canvas id="bCanvas" class="arc-canvas" width="360" height="480"></canvas>
          <p class="hint">Sichqoncha / barmoq / ← → bilan boshqaring.</p>
        </div>`;
      const cv = $('#bCanvas', stage); cv.style.width = 'min(84vw,360px)'; cv.style.height = 'auto';
      const ctx = cv.getContext('2d');
      const W = 360, H = 480;
      const PW = 76, PH = 11, BR = 6;
      const ROWS = 5, COLS = 8, BW = 40, BH = 18, GAP = 4, OX = 6, OY = 46;
      const ROW_COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6'];
      let paddleX, ball, bricks, score, lives, done, waiting, last;

      function resetBall() {
        ball = { x: paddleX + PW / 2, y: H - 40, dx: 0, dy: 0, stuck: true };
      }
      function launch() {
        if (!ball || !ball.stuck) return;
        const ang = (Math.random() * Math.PI / 2) - Math.PI / 4;
        const sp = 5.6;
        ball.dx = Math.sin(ang) * sp;
        ball.dy = -Math.abs(Math.cos(ang)) * sp;
        ball.stuck = false;
        api.sfx('tap');
      }
      function reset() {
        paddleX = W / 2 - PW / 2;
        bricks = [];
        for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
          bricks.push({ x: OX + c * (BW + GAP), y: OY + r * (BH + GAP), alive: true, color: ROW_COLORS[r] });
        }
        score = 0; lives = 3; done = false; waiting = false; last = 0;
        resetBall();
        updateHud();
      }
      function updateHud() {
        $('#bScore', stage).textContent = score;
        $('#bLives', stage).textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
      }
      function loseLife() {
        lives--;
        updateHud();
        api.sfx('no');
        if (lives <= 0) {
          done = true;
          api.score(score);
          api.sfx('lose');
          api.end({ win: score >= 200, emoji: '⚾', title: 'O‘yin tugadi!', text: `Ball: <b>${score}</b>. Yana urinib ko'ring!` });
        } else {
          waiting = true;
          api.timer(() => { waiting = false; resetBall(); }, 800);
        }
      }
      function bounceOffPaddle() {
        const rel = (ball.x - (paddleX + PW / 2)) / (PW / 2);
        const ang = rel * (Math.PI / 3);
        const sp = Math.min(8.2, Math.hypot(ball.dx, ball.dy) * 1.015);
        ball.dx = Math.sin(ang) * sp;
        ball.dy = -Math.abs(Math.cos(ang)) * sp;
        ball.y = H - 40 - BR - 1;
        api.sfx('pop');
      }
      function step() {
        if (done) return;
        if (ball.stuck) { ball.x = paddleX + PW / 2; ball.y = H - 40; return; }
        ball.x += ball.dx; ball.y += ball.dy;
        if (ball.x < BR) { ball.x = BR; ball.dx = Math.abs(ball.dx); }
        if (ball.x > W - BR) { ball.x = W - BR; ball.dx = -Math.abs(ball.dx); }
        if (ball.y < BR) { ball.y = BR; ball.dy = Math.abs(ball.dy); }
        if (ball.y > H + 20) { loseLife(); return; }
        if (ball.dy > 0 && ball.y + BR >= H - 32 && ball.y - BR <= H - 32 + PH &&
          ball.x >= paddleX - BR && ball.x <= paddleX + PW + BR) bounceOffPaddle();
        for (const b of bricks) {
          if (!b.alive) continue;
          if (ball.x + BR > b.x && ball.x - BR < b.x + BW &&
            ball.y + BR > b.y && ball.y - BR < b.y + BH) {
            b.alive = false;
            score += 10; updateHud();
            api.sfx('pop');
            const bcx = b.x + BW / 2, bcy = b.y + BH / 2;
            if (Math.abs(ball.x - bcx) / BW > Math.abs(ball.y - bcy) / BH) ball.dx = -ball.dx;
            else ball.dy = -ball.dy;
            break;
          }
        }
        if (bricks.every(b => !b.alive)) {
          done = true;
          api.score(score);
          api.sfx('win');
          api.end({ win: true, emoji: '🏆', title: 'Barcha g‘ishtlar sindirildi!', text: `Ball: <b>${score}</b>. Zo'r!` });
        }
      }
      function draw() {
        ctx.fillStyle = '#0a0f1e'; ctx.fillRect(0, 0, W, H);
        for (const b of bricks) {
          if (!b.alive) continue;
          ctx.fillStyle = b.color;
          ctx.beginPath(); ctx.roundRect(b.x, b.y, BW, BH, 4); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.22)';
          ctx.fillRect(b.x + 2, b.y + 2, BW - 4, 3);
        }
        ctx.fillStyle = '#e2e8f6';
        ctx.beginPath(); ctx.roundRect(paddleX, H - 32, PW, PH, 6); ctx.fill();
        ctx.fillStyle = 'rgba(124,92,255,.6)';
        ctx.fillRect(paddleX + 6, H - 30, PW - 12, 3);
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath(); ctx.arc(ball.x, ball.y, BR, 0, 7); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.arc(ball.x - 2, ball.y - 2, 2, 0, 7); ctx.fill();
        if (ball.stuck) {
          ctx.fillStyle = 'rgba(226,232,240,.75)';
          ctx.font = '13px system-ui'; ctx.textAlign = 'center';
          ctx.fillText('Boshlash uchun bosing yoki Bo‘shliq', W / 2, H - 70);
        }
      }
      function loop(ts) {
        if (!last) last = ts;
        const dt = ts - last; last = ts;
        if (!done && !waiting) {
          const n = Math.min(3, Math.round(dt / 16));
          for (let i = 0; i < n; i++) step();
        }
        draw();
      }
      function movePaddle(clientX) {
        const rect = cv.getBoundingClientRect();
        const x = (clientX - rect.left) / rect.width * W;
        paddleX = clamp(x - PW / 2, 0, W - PW);
        if (ball.stuck) { ball.x = paddleX + PW / 2; }
      }
      cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') movePaddle(e.clientX); });
      cv.addEventListener('pointerdown', e => { movePaddle(e.clientX); launch(); e.preventDefault(); });
      cv.addEventListener('touchmove', e => { if (e.touches[0]) { movePaddle(e.touches[0].clientX); e.preventDefault(); } }, { passive: false });
      function onKey(e) {
        if (e.key === 'ArrowLeft') { paddleX = clamp(paddleX - 28, 0, W - PW); if (ball.stuck) ball.x = paddleX + PW / 2; e.preventDefault(); }
        if (e.key === 'ArrowRight') { paddleX = clamp(paddleX + 28, 0, W - PW); if (ball.stuck) ball.x = paddleX + PW / 2; e.preventDefault(); }
        if (e.key === ' ') { launch(); e.preventDefault(); }
      }
      window.addEventListener('keydown', onKey);
      api.onExit(() => window.removeEventListener('keydown', onKey));
      reset();
      api.raf(loop);
      api.sub('3 jon');
    }
  });
})();
