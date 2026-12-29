// ガチャの演出。結果はエンジンが決め、ここでは見せ方だけを扱う。
(function (root) {
  const G = (root.Game = root.Game || {});
  const A = G.audio, C = G.data.config;
  const Ga = (G.gacha = {});
  const calm = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
  const COLOR = { UR: '#ffffff', SSR: '#ff9f7a', SR: '#ffcf3f', HR: '#dfe6f2', R: '#4fc27a', N: '#5b9dff', D: '#e5383b', X: '#7d8290' };
  const LABEL = Object.fromEntries([C.ur].concat(C.ranks).map((r) => [r.id, r.label]));
  const PEARL = ['#ffd3ec', '#fff3c0', '#cbf7de', '#c9e2ff', '#e4d2ff', '#ffffff'];
  const RAINBOW = ['#ff6b6b', '#ffb04a', '#ffe45c', '#5fdc8a', '#5fb4ff', '#b07cff'];
  const ORDER = [C.ur].concat(C.ranks).map((r) => r.id); // 上から順
  Ga.COLOR = COLOR;

  // ── カプセルマシン ──
  // カプセルの色は総合ランクの色。中に見えている玉の割合も、出やすさに近づけてある
  // o: { kind, fast, draw(回数) → 総合ランクの一覧, done() }。続けて引いたときは、いちばん良いランクで演出する
  Ga.machine = (o) => {
    const W = 112, H = 138, R = 6;
    const DOME = { x: 56, y: 42, r: 39, floor: 74 }, KNOB = { x: 56, y: 97, r: 13 };
    const box = make('div', 'gm');
    const cv = make('canvas');
    cv.width = W; cv.height = H;
    cv.setAttribute('aria-hidden', 'true');
    const knob = make('button', 'gm-knob');
    knob.type = 'button';
    knob.setAttribute('aria-label', 'ハンドルを回す');
    box.append(cv, knob);
    const c = cv.getContext('2d');
    const px = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
    const disc = (x, y, r, color, from = -r, to = r) => { for (let d = Math.ceil(from); d < to; d++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - (d + 0.5) * (d + 0.5)))); if (w) px(Math.round(x) - w, Math.round(y) + d, w * 2, 1, color); } };

    const inside = ['N', 'R', 'D', 'N', 'SSR', 'R', 'N', 'X', 'HR', 'R', 'N', 'D', 'SR', 'N', 'R', 'X', 'N', 'HR', 'D', 'R', 'N'];
    const balls = Array.from({ length: 21 }, (_, i) => ({ x: 34 + (i % 6) * 9 + Math.random(), y: 20 + Math.floor(i / 6) * 13, vx: 0, vy: 0, rank: inside[i] }));
    let phase = 'idle', rot = 0, turned = 0, spin = 0, clicked = 0, rank = null, ranks = [], count = 1, t0 = 0, last = 0, drops = [], hit = 0;

    function physics(k) {
      for (const b of balls) {
        b.vy += 0.16 * k;
        if (spin > 0.01) { b.vx += (Math.random() - 0.5) * spin * 9; b.vy -= Math.random() * spin * 7.5; }
        b.x += b.vx * k; b.y += b.vy * k; b.vx *= 0.99; b.vy *= 0.995;
      }
      for (let n = 0; n < 3; n++) {
        for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
          const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, over = R * 2 - d;
          if (over <= 0) continue;
          const nx = dx / d, ny = dy / d, rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          a.x -= nx * over / 2; a.y -= ny * over / 2; b.x += nx * over / 2; b.y += ny * over / 2;
          if (rel < 0) { const p = rel * 0.7; a.vx += nx * p; a.vy += ny * p; b.vx -= nx * p; b.vy -= ny * p; if (rel < -1.4) hit = Math.max(hit, -rel); }
        }
        for (const b of balls) {
          const dx = b.x - DOME.x, dy = b.y - DOME.y, d = Math.hypot(dx, dy), max = DOME.r - R;
          if (d > max) { const nx = dx / d, ny = dy / d, v = b.vx * nx + b.vy * ny; b.x = DOME.x + nx * max; b.y = DOME.y + ny * max; if (v > 0) { b.vx -= nx * v * 1.45; b.vy -= ny * v * 1.45; if (v > 1.4) hit = Math.max(hit, v); } }
          if (b.y > DOME.floor - R) { b.y = DOME.floor - R; if (b.vy > 0) { b.vy *= -0.35; b.vx *= 0.9; } }
        }
      }
    }

    function capsule(x, y, r, rank) {
      const color = COLOR[rank], dark = rank === 'X';
      disc(x, y, r, '#10131f');
      disc(x, y, r - 1, dark ? '#4a4d57' : '#eef1f8', -r + 1, 0);
      if (rank === 'SSR' || rank === 'UR') for (let d = 0; d < r - 1; d++) { const w = Math.round(Math.sqrt((r - 1) * (r - 1) - (d + 0.5) * (d + 0.5))); for (let i = -w; i < w; i++) px(Math.round(x) + i, Math.round(y) + d, 1, 1, (rank === 'UR' ? PEARL : RAINBOW)[Math.min(5, Math.floor(((i + r) / (r * 2)) * 6))]); }
      else disc(x, y, r - 1, color, 0, r - 1);
      px(x - r + 1, y - 1, r * 2 - 2, 1, '#10131f');
      px(x - r / 2, y - r / 2, 2, 2, '#fff');
    }

    function paint(now) {
      c.clearRect(0, 0, W, H);
      const tease = phase === 'tease' && !calm(), hot = tease && rank === 'SSR';
      // 出てくる前の気配。高いと光り、低いと赤く灯るか、灯りが落ちる
      const mood = !tease ? '#26305c' : { UR: ['#4a4f74', '#7a7fa6', '#b4b8d8', '#e6e8f6'][Math.min(3, Math.floor((now - t0) / 550))], SSR: ['#6a3a4a', '#6a5a24', '#2f5f4a', '#2f4a7a'][Math.floor((now - t0) / 380) % 4], SR: '#6a5220', HR: '#4a5470', D: Math.floor((now - t0) / 400) % 2 ? '#26305c' : '#6a1a20', X: ['#23252e', '#121319', '#1b1d24'][Math.floor((now - t0) / 420) % 3] }[rank] || '#26305c';
      const shake = phase === 'tease' ? Math.round(Math.sin(now / 28) * (hot ? 2 : rank === 'X' || rank === 'UR' ? 0 : 1)) : 0;
      c.save(); c.translate(shake, 0);
      disc(DOME.x, DOME.y, DOME.r + 2, '#f3f1e8');
      disc(DOME.x, DOME.y, DOME.r, mood);
      const doom = tease && (rank === 'X' || rank === 'UR') ? (now - t0) / (rank === 'UR' ? 2000 : 1500) : 0; // 玉が次々に灰色になる(URは白)
      balls.forEach((b, i) => capsule(b.x, b.y, R, i / balls.length < doom * 1.3 ? rank : b.rank));
      px(DOME.x - 27, 12, 4, 13, 'rgba(255,255,255,.22)'); px(DOME.x - 31, 22, 4, 13, 'rgba(255,255,255,.16)');
      px(14, 74, 84, 58, '#f3f1e8'); px(16, 76, 80, 54, '#c23b2e'); px(16, 76, 80, 4, '#e2604f'); px(16, 126, 80, 4, '#8d251b');
      px(20, 132, 10, 5, '#8d251b'); px(82, 132, 10, 5, '#8d251b');
      px(21, 86, 13, 18, '#f3f1e8'); px(22, 87, 11, 16, '#8d251b'); px(26, 90, 3, 9, '#ffd35c'); // お金を入れる口
      px(78, 86, 13, 4, '#ffd35c'); px(78, 92, 13, 1, '#8d251b'); px(78, 95, 9, 1, '#8d251b');
      disc(KNOB.x, KNOB.y, KNOB.r, '#f3f1e8'); disc(KNOB.x, KNOB.y, KNOB.r - 2, '#8d251b');
      c.save(); c.translate(KNOB.x, KNOB.y); c.rotate(rot); c.fillStyle = '#f3f1e8'; c.fillRect(-10, -3, 20, 6); c.fillStyle = '#ffd35c'; c.fillRect(6, -2, 4, 4); c.restore();
      px(41, 113, 30, 15, '#f3f1e8'); px(43, 115, 26, 13, '#1a0d10');
      if (drops.length) { c.save(); c.beginPath(); c.rect(43, 114, 26, 24); c.clip(); drops.forEach((d) => { if (d.y > 100) capsule(d.x, d.y, 6, d.rank); }); c.restore(); }
      px(41, 128, 30, 3, '#f3f1e8');
      c.restore();
    }

    function release(now) {
      if (phase !== 'idle' && phase !== 'auto') return;
      ranks = o.draw(count);
      rank = ORDER.find((r) => ranks.includes(r));
      phase = 'tease'; t0 = now; knob.disabled = true;
      A.clunk();
    }

    function openUp() {
      phase = 'big';
      if (count > 1) return openMany();
      const wrap = make('div', 'cap-stage cap-' + rank);
      const b = make('button', 'cap');
      b.type = 'button';
      b.setAttribute('aria-label', 'カプセルを開ける');
      b.append(make('i', 'cap-glow'), make('i', 'cap-top'), make('i', 'cap-bottom'));
      const hint = make('p', 'cap-hint', 'タップして開ける');
      wrap.append(b, hint);
      box.replaceChildren(wrap);
      let used = false;
      const open = () => {
        if (used) return;
        used = true;
        A.crack();
        wrap.classList.add('open');
        setTimeout(() => G.fx.show(rank, o.fast, o.done, o.kind), calm() ? 60 : o.fast ? 200 : 420);
      };
      b.onclick = open;
      wrap.addEventListener('click', open);
      b.focus({ preventScroll: true });
      if (o.fast) setTimeout(open, 320);
    }

    // 続けて引いたぶんを並べて、順に開ける。そのあと、いちばん良かった1つの演出を見せる
    function openMany() {
      // 外枠にランクの指定を付けると、中の10個の色まで変わってしまう。全部が最下層のときだけ、背景を暗くするために付ける
      const wrap = make('div', 'cap-stage many' + (rank === 'X' ? ' cap-X' : ''));
      const row = make('div', 'caps');
      const cells = ranks.map((r) => { const e = make('span', 'cc cap-' + r), k = make('span', 'cap'); k.append(make('i', 'cap-glow'), make('i', 'cap-top'), make('i', 'cap-bottom')); e.append(k, make('b', 'rank rank-' + r, { D: 'DGR' }[r] || LABEL[r])); return e; });
      row.append(...cells);
      const b = make('button', 'cap-hint', 'ぜんぶ開ける');
      b.type = 'button';
      wrap.append(row, b);
      box.replaceChildren(wrap);
      let used = false;
      const gap = calm() ? 0 : o.fast ? 45 : 170;
      const open = () => {
        if (used) return;
        used = true;
        wrap.classList.add('opening-all');
        cells.forEach((e, i) => setTimeout(() => { e.classList.add('open'); if (i % 2 === 0 || !o.fast) A.crack(); }, i * gap));
        setTimeout(() => G.fx.show(rank, o.fast, o.done, o.kind, true), cells.length * gap + (o.fast ? 350 : 900));
      };
      wrap.addEventListener('click', open);
      b.focus({ preventScroll: true });
      if (o.fast) setTimeout(open, 350);
    }

    let started = 0;
    function frame(now) {
      if (!box.isConnected && started) return;
      if (box.isConnected) started = 1;
      if (phase === 'big') return;
      requestAnimationFrame(frame);
      const dt = Math.min(40, last ? now - last : 16);
      last = now;
      if (phase === 'auto') {
        const step = (dt / (o.fast ? 380 : 1150)) * Math.PI * 2;
        turn(step, now);
      }
      const steps = calm() ? 1 : 2;
      for (let i = 0; i < steps; i++) physics((dt / 16) * (1 / steps) * 1.5);
      if (hit > 1.5 && Math.random() < 0.5) A.rattle();
      hit = 0;
      spin *= 0.86;
      if (phase === 'tease') {
        const wait = calm() || o.fast ? 120 : ({ UR: 2600, SSR: 1700, SR: 1100, HR: 700, D: 1200, X: 1500 }[rank] || 420);
        if (now - t0 > wait) { phase = 'drop'; t0 = now; drops = ranks.map((r, i) => ({ rank: r, x: count > 1 ? 49 + ((i * 7) % 15) : 56, y: 106, vy: 0, wait: i * (o.fast ? 25 : 110), floor: 121 - Math.floor(i / 3) * 3 })); }
      }
      if (phase === 'drop') {
        drops.forEach((d) => {
          if (now - t0 < d.wait) return;
          d.vy += 0.24 * (dt / 16); d.y += d.vy * (dt / 16);
          if (d.y > d.floor) { d.y = d.floor; if (Math.abs(d.vy) > 0.4) A.bounce(d.vy); d.vy *= -0.48; }
        });
        if (now - t0 > (o.fast ? 260 : 900) + drops[drops.length - 1].wait) return openUp();
      }
      paint(now);
    }

    function turn(a, now) {
      if (a <= 0 || (phase !== 'idle' && phase !== 'auto')) return;
      rot += a; turned += a; spin = Math.min(0.5, spin + a * 0.35);
      if (turned - clicked > Math.PI / 6) { clicked = turned; A.click(); }
      if (turned >= Math.PI * 2) release(now);
    }

    // ハンドルは、つかんで回せる。タップしただけなら自動で回る
    let grab = null;
    const angle = (e) => { const r = knob.getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); };
    knob.addEventListener('pointerdown', (e) => { if (phase !== 'idle') return; grab = { a: angle(e), sum: 0 }; knob.setPointerCapture(e.pointerId); });
    knob.addEventListener('pointermove', (e) => {
      if (!grab) return;
      const a = angle(e);
      let d = a - grab.a;
      if (d > Math.PI) d -= Math.PI * 2; else if (d < -Math.PI) d += Math.PI * 2;
      grab.a = a; grab.sum += Math.abs(d);
      turn(Math.min(d, 2.4), performance.now()); // 描画が遅い端末では1回の動きが大きくなるので、切り捨てすぎない
    });
    knob.addEventListener('pointerup', () => { if (grab && grab.sum < 0.25) box.spin(); grab = null; });
    knob.addEventListener('pointercancel', () => { grab = null; });
    knob.addEventListener('click', (e) => { if (e.detail === 0) box.spin(); }); // キーボード
    box.spin = (n = 1) => { if (phase === 'idle') { count = n; phase = 'auto'; } }; // n は続けて引く回数
    for (let i = 0; i < 90; i++) physics(1);
    requestAnimationFrame(frame);
    return box;
  };
})(window);
