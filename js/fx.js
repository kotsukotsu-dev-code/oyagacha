// レア度ごとの全画面の演出。点滅は、光に弱い人のために1秒に3回より遅くしてある。
(function (root) {
  const G = (root.Game = root.Game || {});
  const A = G.audio, D = G.data;
  const Fx = (G.fx = {});
  const calm = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const RAINBOW = ['#ff6b6b', '#ffb04a', '#ffe45c', '#5fdc8a', '#5fb4ff', '#b07cff'];
  const GOLD = ['#ffcf3f', '#fff1b0', '#e09a1a'], SILVER = ['#ffffff', '#dfe6f2', '#9fb0cc'];
  const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
  const DOT = 4; // 1ドットの大きさ

  // 放射状の光
  function rays(c, W, H, t, colors, alpha, n) {
    const x = W / 2, y = H * 0.45, r = Math.hypot(W, H);
    c.globalAlpha = alpha;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + t / 2600;
      c.fillStyle = colors[i % colors.length];
      c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, a, a + TAU / n / 2); c.fill();
    }
    c.globalAlpha = 1;
  }
  function makeBits(n, W, H, colors, kind) {
    return Array.from({ length: n }, (_, i) => {
      const color = colors[i % colors.length];
      if (kind === 'burst') { const a = rnd(0, TAU), v = rnd(0.03, 0.16); return { x: W / 2, y: H * 0.45, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.05, g: 0.00011, s: rnd(1, 3), color, born: rnd(0, 250) }; }
      return { x: rnd(0, W), y: rnd(-H, 0), vx: rnd(-0.01, 0.01), vy: rnd(0.03, 0.08), g: 0, s: rnd(1, 3), color, born: 0, sway: rnd(0, TAU) };
    });
  }
  function bits(c, list, t, dt) {
    list.forEach((b) => {
      if (t < b.born) return;
      b.vy += b.g * dt; b.x += b.vx * dt + (b.sway ? Math.sin(t / 300 + b.sway) * 0.25 : 0); b.y += b.vy * dt;
      c.fillStyle = b.color;
      c.fillRect(Math.round(b.x), Math.round(b.y), Math.ceil(b.s), b.sway && Math.sin(t / 120 + b.sway) > 0 ? 1 : Math.ceil(b.s));
    });
  }
  const star = (c, x, y, r, color) => { c.fillStyle = color; c.fillRect(x - r, y, r * 2 + 1, 1); c.fillRect(x, y - r, 1, r * 2 + 1); if (r > 2) c.fillRect(x - 1, y - 1, 3, 3); };

  const PEARL = ['#ffd3ec', '#fff3c0', '#cbf7de', '#c9e2ff', '#e4d2ff'];
  const mix = (a, b, k) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join()})`;
  const DRAW = {
    // 暗がりが、ゆっくり白く明ける。カプセルが開いて、中は空
    UR: {
      span: 7000,
      init: (W, H) => ({ a: Array.from({ length: 90 }, (_, i) => ({ x: rnd(0, W), y: rnd(0, H), v: rnd(0.004, 0.018), s: rnd(1, 2.6), color: PEARL[i % 5] })) }),
      frame(c, W, H, t, dt, m) {
        const day = Math.min(1, Math.max(0, (t - 700) / 2300)), k = day * day * (3 - 2 * day);
        c.fillStyle = mix([10, 12, 26], [240, 240, 252], k); c.fillRect(0, 0, W, H);
        rays(c, W, H, t * 0.35, PEARL, 0.12 + k * 0.5, 20);
        const x = Math.round(W / 2), y = Math.round(H * 0.45), g = c.createRadialGradient(x, y, 0, x, y, Math.hypot(W, H) * 0.42);
        g.addColorStop(0, `rgba(255,255,255,${0.35 + k * 0.65})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        m.a.forEach((b) => { b.y -= b.v * dt; if (b.y < 0) b.y = H; c.fillStyle = k > 0.6 ? b.color : '#8f95bd'; c.fillRect(Math.round(b.x), Math.round(b.y), Math.ceil(b.s), Math.ceil(b.s)); });
        const open = Math.min(1, Math.max(0, (t - 2600) / 1200)), e = open * open * (3 - 2 * open), R = 15, cy = Math.round(H * 0.24 + Math.sin(t / 700) * 1.5), gap = Math.round(e * 13);
        for (let d = -R; d <= R; d++) {
          const w = Math.round(Math.sqrt(R * R + 6 - d * d)), up = d < 0, yy = cy + d + (up ? -gap : gap);
          c.fillStyle = '#6f6a94'; c.fillRect(x - w - 1, yy, w * 2 + 2, 1);
          for (let i = -w + 1; i < w - 1; i++) { c.fillStyle = up ? (i < -w * 0.45 ? '#ffffff' : '#f1effc') : PEARL[Math.min(4, Math.floor(((i + R) / (R * 2)) * 5))]; c.fillRect(x + i, yy, 1, 1); }
        }
        c.fillStyle = '#6f6a94'; c.fillRect(x - R, cy - gap, R * 2, 1); c.fillRect(x - R, cy + gap, R * 2, 1);
        if (open > 0.4) for (let i = 0; i < 7; i++) star(c, x - 12 + i * 4, cy + Math.round(Math.sin(t / 400 + i * 1.7) * gap * 0.6), i % 3 ? 1 : 2, PEARL[i % 5]); // 中には、光だけ
      },
    },
    SSR: {
      init: (W, H) => ({ a: makeBits(170, W, H, RAINBOW, 'burst'), b: makeBits(120, W, H, RAINBOW.concat('#fff'), 'fall') }),
      frame(c, W, H, t, dt, m) {
        c.fillStyle = '#1a0f33'; c.fillRect(0, 0, W, H);
        rays(c, W, H, t, RAINBOW, 0.75, 24);
        const r = Math.min(W, H) * 0.42, g = c.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, r);
        g.addColorStop(0, '#fffdf0'); g.addColorStop(0.45, 'rgba(255,253,240,.75)'); g.addColorStop(1, 'rgba(255,253,240,0)');
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        bits(c, m.b, t, dt); bits(c, m.a, t, dt);
        for (let i = 0; i < 12; i++) { const k = (t / 700 + i * 0.37) % 1; star(c, Math.round((i * 53) % W), Math.round((i * 97) % H), Math.round(Math.sin(k * Math.PI) * 5), '#fff'); }
      },
    },
    SR: {
      init: (W, H) => ({ a: makeBits(110, W, H, GOLD, 'burst'), b: makeBits(60, W, H, GOLD, 'fall') }),
      frame(c, W, H, t, dt, m) { c.fillStyle = '#241804'; c.fillRect(0, 0, W, H); rays(c, W, H, t, ['#ffcf3f', '#b87a12'], 0.5, 18); bits(c, m.b, t, dt); bits(c, m.a, t, dt); },
    },
    HR: {
      init: (W, H) => ({ a: makeBits(60, W, H, SILVER, 'burst') }),
      frame(c, W, H, t, dt, m) {
        c.fillStyle = '#141a2e'; c.fillRect(0, 0, W, H); rays(c, W, H, t * 0.5, ['#9fb0cc'], 0.18, 14); bits(c, m.a, t, dt);
        for (let i = 0; i < 16; i++) { const k = (t / 900 + i * 0.29) % 1; star(c, Math.round((i * 41 + 9) % W), Math.round((i * 71 + 5) % H), Math.round(Math.sin(k * Math.PI) * 3), SILVER[i % 3]); }
      },
    },
    R: {
      init: (W, H) => ({ a: makeBits(26, W, H, ['#4fc27a', '#a9ecc0'], 'burst') }),
      frame(c, W, H, t, dt, m) { c.fillStyle = '#0d1f1a'; c.fillRect(0, 0, W, H); c.strokeStyle = '#4fc27a'; c.lineWidth = 2; c.globalAlpha = Math.max(0, 1 - t / 1200); c.beginPath(); c.arc(W / 2, H * 0.45, t / 11, 0, TAU); c.stroke(); c.globalAlpha = 1; bits(c, m.a, t, dt); },
    },
    N: { // しずくが一滴だけ
      init: () => ({}),
      frame(c, W, H, t) { c.fillStyle = '#10162b'; c.fillRect(0, 0, W, H); const y = H * 0.68, k = Math.min(1, t / 380); c.fillStyle = '#5b9dff'; if (k < 1) c.fillRect(Math.round(W / 2) - 1, Math.round(H * 0.2 + (y - H * 0.2) * k * k), 3, 4); else { const w = Math.min(26, (t - 380) / 18); c.fillRect(W / 2 - w, y, 4, 1); c.fillRect(W / 2 + w - 4, y, 4, 1); } },
    },
    D: { // 赤い警報。明滅は約1.2秒に1回
      init: () => ({}),
      frame(c, W, H, t) {
        const k = 0.5 - 0.5 * Math.cos((t / 1200) * TAU);
        c.fillStyle = '#1c0508'; c.fillRect(0, 0, W, H);
        const g = c.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.2, W / 2, H / 2, Math.max(W, H) * 0.7);
        g.addColorStop(0, 'rgba(229,56,59,0)'); g.addColorStop(1, `rgba(229,56,59,${0.25 + k * 0.6})`);
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        [Math.round(H * 0.16), Math.round(H * 0.8)].forEach((y, i) => { // 流れる警告テープ
          c.fillStyle = '#f2c230'; c.fillRect(0, y, W, 12); c.fillStyle = '#17171d';
          const o = ((t / 40) * (i ? 1 : -1)) % 16;
          for (let x = -32 + o; x < W + 32; x += 16) for (let r = 0; r < 12; r++) c.fillRect(Math.round(x + r), y + r, 8, 1);
        });
      },
    },
    // 底。階層の札がつぎつぎ上へ流れていき、いちばん下の、灯りの切れかけた場所に着く
    X: {
      span: 3000,
      init: (W, H) => ({ marks: Array.from({ length: 40 }, () => [rnd(0, W), rnd(0, H * 6), rnd(3, 9)]), stain: Array.from({ length: 26 }, () => [rnd(0, W), rnd(H * 0.3, H * 0.76), rnd(2, 8), rnd(1, 4)]) }),
      frame(c, W, H, t, dt, m) {
        const LAND = 1500, G0 = Math.round(H * 0.8), mid = Math.round(W / 2), half = Math.min(54, Math.round(W * 0.4));
        const px = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h)); };
        const k = Math.min(1, t / LAND), depth = Math.pow(k, 1.7) * H * 5.2, hitAt = t - LAND, bump = hitAt > 0 && hitAt < 260 ? Math.round(3 * (1 - hitAt / 260)) : 0;
        c.save(); c.translate(0, bump);
        px(0, -4, W, H + 8, '#0b0c10');
        const g = Math.round(40 - k * 24); px(mid - half, -4, half * 2, H + 8, `rgb(${g},${g + 2},${g + 8})`); // 竪穴。下りるほど暗い
        m.marks.forEach(([x, y, w]) => { const q = ((y - depth) % (H * 1.4) + H * 1.4) % (H * 1.4); if (Math.abs(x - mid) < half) px(x, q, w, 1, '#0b0c10'); });
        px(mid - half - 3, -4, 3, H + 8, '#23252e'); px(mid + half, -4, 3, H + 8, '#23252e');
        for (let y = -(depth % 14); y < H; y += 14) { px(mid - half - 3, y, 3, 2, '#3a3d48'); px(mid + half, y, 3, 2, '#3a3d48'); }
        // 階層の札
        ['SSR', 'SR', 'HR', 'R', 'N', 'DGR'].forEach((name, i) => {
          const y = H * 0.35 + i * H * 0.82 - depth; if (y < -20 || y > H) return;
          const w = name.length * 12 + 6, col = ['#b98a5a', '#a88a3a', '#8b93a3', '#3f7f58', '#3f639c', '#8c3034'][i];
          px(mid - half, y, half * 2, 1, '#3a3d48'); px(mid - half + 4, y - 17, w, 15, '#14151b'); px(mid - half + 5, y - 16, w - 2, 13, col);
          [...name].forEach((ch, n) => LETTER[ch].forEach((row, r) => [...row].forEach((b, q) => { if (b === '1') px(mid - half + 9 + n * 12 + q * 2, y - 15 + r * 2, 2, 2, '#f3f1e8'); })));
        });
        // はるか上の、出口の光
        const up = Math.max(1, Math.round(10 - k * 8)); px(mid - up, 0, up * 2, Math.max(1, Math.round(up * 0.7)), '#c9cfdb');
        if (hitAt > 0) { // 底
          const lit = Math.floor(hitAt / 420) % 3 !== 1; // 切れかけの灯り。1.26秒に1回だけ消える
          px(0, G0, W, H - G0 + 6, '#1a1b21'); px(0, G0, W, 1, '#3a3c45');
          m.stain.forEach(([x, y, w, h]) => px(x, y, w, h, '#17181e'));
          const lx = mid + Math.round(half * 0.45), ly = Math.round(H * 0.3);
          if (lit) { c.fillStyle = 'rgba(230,205,130,.13)'; c.beginPath(); c.moveTo(lx - 3, ly); c.lineTo(lx + 3, ly); c.lineTo(lx + 34, G0 + 6); c.lineTo(lx - 34, G0 + 6); c.fill(); }
          px(lx, 0, 1, ly - 3, '#2a2c35'); px(lx - 5, ly - 3, 11, 3, '#3a3d48'); px(lx - 2, ly, 5, 2, lit ? '#f0d68a' : '#4a4636');
          const bx = mid - Math.round(half * 0.72); // つぶれた段ボール、空き缶、水たまり
          px(bx, G0 - 9, 20, 11, '#6b5236'); px(bx, G0 - 9, 20, 2, '#83673f'); px(bx + 9, G0 - 9, 2, 11, '#54402a'); px(bx - 4, G0 - 10, 6, 2, '#83673f'); px(bx + 18, G0 - 12, 6, 2, '#83673f');
          px(bx + 27, G0 - 1, 6, 3, '#6a707c'); px(bx + 27, G0 - 1, 1, 3, '#9aa0ac');
          const pool = mid + Math.round(half * 0.4); px(pool - 13, G0 + 7, 27, 3, '#2f3a4c'); px(pool - 9, G0 + 6, 18, 1, '#2f3a4c'); if (lit) px(pool - 3, G0 + 7, 8, 1, '#8f8a68');
          const d = (hitAt % 900) / 900; if (hitAt > 300) { if (d < 0.6) px(pool, G0 * (0.35 + d * 1.08), 1, 3, '#7f98b8'); else { const w = (d - 0.6) * 26; px(pool - w, G0 + 8, 3, 1, '#7f98b8'); px(pool + w - 2, G0 + 8, 3, 1, '#7f98b8'); } }
          if (hitAt < 700) { c.globalAlpha = 1 - hitAt / 700; for (let i = 0; i < 10; i++) { const e = (i - 4.5) * (2 + hitAt / 60); px(mid + e, G0 - 2 - Math.abs(Math.sin(i * 5)) * hitAt / 70, 3, 2, '#5a5d67'); } c.globalAlpha = 1; }
        } else for (let i = 0; i < 7; i++) px(mid - 12 + i * 4, H * 0.5 - 26 - ((i * 13) % 11), 1, 6 + k * 18, '#4a4d58'); // 落ちる風
        // 落ちてきたカプセル
        const cy = hitAt > 0 ? G0 - 6 : H * 0.5;
        for (let y = -7; y <= 7; y++) { const w = Math.round(Math.sqrt(56 - y * y)); px(mid - w, cy + y, w * 2, 1, y < 0 ? '#5a5d67' : '#7d8290'); } px(mid - 7, cy, 15, 1, '#14151b'); px(mid - 3, cy - 4, 2, 2, '#aeb3bf');
        c.restore();
      },
    },
  };
  const LETTER = { S: ['0111', '1000', '0110', '0001', '1110'], R: ['1110', '1001', '1110', '1010', '1001'], H: ['1001', '1001', '1111', '1001', '1001'], N: ['1001', '1101', '1011', '1001', '1001'], D: ['1110', '1001', '1001', '1001', '1110'], G: ['0111', '1000', '1011', '1001', '0111'] };

  const babySize = (W, H) => (W >= 200 && H >= 160 ? 2 : 1); // 広い画面では、赤ちゃんを2倍に描く
  const babyY = (W, H) => Math.round(H * (babySize(W, H) === 2 ? 0.3 : 0.36));
  // 誕生。心音だけの暗がり → 光が広がる → 産声
  const BIRTH = {
    span: 5600,
    init: (W, H) => ({ motes: Array.from({ length: 46 }, () => ({ x: rnd(0, W), y: rnd(0, H), v: rnd(0.004, 0.014), s: rnd(1, 2.6) })) }),
    frame(c, W, H, t, dt, m) {
      const x = Math.round(W / 2), y = babyY(W, H), far = Math.hypot(W, H);
      const px = (a, b, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(a), Math.round(b), Math.ceil(w), Math.ceil(h)); };
      const egg = (a, b, rx, ry, col, from) => { for (let q = from === undefined ? -ry : from; q <= ry; q++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (q * q) / ((ry + 0.4) * (ry + 0.4))))); px(a - w, b + q, w * 2 + 1, 1, col); } };
      const beat = [300, 1150, 1900].reduce((v, b) => Math.max(v, t >= b ? Math.exp(-(t - b) / 330) : 0), 0);
      px(0, 0, W, H, '#1c060a');
      const g = c.createRadialGradient(x, y, 2, x, y, far * (0.34 + beat * 0.12));
      g.addColorStop(0, `rgba(226,92,72,${0.34 + beat * 0.4})`); g.addColorStop(0.5, `rgba(140,34,38,${0.3 + beat * 0.25})`); g.addColorStop(1, 'rgba(28,6,10,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      const open = Math.min(1, Math.max(0, (t - 2100) / 1000)), r = open * open * far;
      if (open > 0) { [['#e8875a', 1.25], ['#ffd08a', 1.1], ['#fff3d4', 1]].forEach(([col, z]) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r * z, 0, TAU); c.fill(); }); }
      else { px(x - 1, y - 1, 3, 3, '#ffd9a0'); return; }
      const come = Math.min(1, Math.max(0, (t - 2800) / 500)); if (!come) return;
      c.globalAlpha = come;
      const n = 24; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + t / 9000; c.fillStyle = '#ffe3a6'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, far, a, a + TAU / n / 2); c.fill(); }
      m.motes.forEach((b) => { b.y -= b.v * dt; if (b.y < 0) b.y = H; px(b.x, b.y, b.s, b.s, '#ffffff'); });
      // 赤ちゃん(おくるみと、支える両手)
      const big = babySize(W, H);
      c.globalAlpha = 1; c.save(); c.translate(x, y + Math.round((1 - come) * 14)); c.scale(big, big); c.translate(-x, -y);
      const cry = t > 3000 && Math.floor((t - 3000) / 380) % 3 !== 2, bob = cry ? Math.round(Math.sin(t / 90)) : 0, by = y + 8 + bob, L = '#4a2f36';
      egg(x - 25, by + 19, 9, 7, L); egg(x - 25, by + 19, 8, 6, '#9fd3dc'); egg(x + 25, by + 19, 9, 7, L); egg(x + 25, by + 19, 8, 6, '#9fd3dc');
      egg(x, by + 11, 27, 19, L); egg(x, by + 11, 26, 18, '#fffaf0'); egg(x - 3, by + 17, 22, 11, '#f0e2c6'); egg(x + 1, by + 13, 23, 13, '#fffaf0');
      [[-16, 14], [-7, 22], [6, 23], [16, 14]].forEach(([a, b]) => { px(x + a, by + b, 3, 1, '#ffb9a0'); px(x + a + 1, by + b - 1, 1, 3, '#ffb9a0'); });
      egg(x, by - 6, 17, 15, L); egg(x, by - 6, 16, 14, '#ffd2b8'); egg(x + 2, by - 9, 12, 9, '#ffe0cb');
      px(x - 5, by - 21, 11, 2, '#6b4636'); px(x - 2, by - 23, 7, 2, '#6b4636'); px(x + 3, by - 19, 4, 1, '#6b4636'); // 前髪
      egg(x - 11, by - 1, 3, 2, '#ff9f8c'); egg(x + 11, by - 1, 3, 2, '#ff9f8c');
      if (cry) { [[-9, 1], [6, -1]].forEach(([a, d]) => { for (let i = 0; i < 4; i++) { px(x + a + (d > 0 ? i : 3 - i), by - 9 + i, 1, 1, L); px(x + a + (d > 0 ? i : 3 - i), by - 3 - i, 1, 1, L); } }); egg(x, by + 2, 5, 4, '#a83f3c'); egg(x, by + 4, 3, 1, '#ff9f8c'); const d = Math.floor(t / 160) % 4; px(x - 14, by - 3 + d * 2, 2, 3, '#7cc4f0'); px(x + 13, by - 3 + d * 2, 2, 3, '#7cc4f0'); }
      else { px(x - 9, by - 5, 5, 1, L); px(x + 5, by - 5, 5, 1, L); egg(x, by + 2, 2, 1, '#a83f3c'); }
      px(x - 19, by + 8, 38, 2, '#dccaa6'); // えり
      [-1, 1].forEach((d) => { const hy = by + 4 + (cry ? Math.round(Math.sin(t / 110 + d) * 2) : 0); egg(x + d * 19, hy, 4, 3, L); egg(x + d * 19, hy, 3, 2, '#ffd2b8'); });
      if (cry) for (let i = 0; i < 3; i++) [-1, 1].forEach((d) => { const q = 25 + i * 4 + (Math.floor(t / 190) % 2); px(x + d * q, by - 15 - i * 4, 3, 1, '#e8875a'); px(x + d * q, by - 3 - i, 3, 1, '#e8875a'); });
      c.restore();
    },
  };

  // 全画面で見せて、終わったら done を呼ぶ。タップやキーで飛ばせる
  // hold があるときは勝手に終わらない。途中のタップで最後まで進み、もう一度タップすると閉じる
  function stage(name, words, art, ms, stillAt, sound, done, hold) {
    const still = calm();
    const box = document.createElement('div');
    box.className = 'fx fx-' + name;
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    words.classList.add('fx-words');
    words.setAttribute('role', 'status');
    box.append(cv, words);
    document.body.append(box);
    const W = (cv.width = Math.ceil(root.innerWidth / DOT)), H = (cv.height = Math.ceil(root.innerHeight / DOT));
    const c = cv.getContext('2d'), m = art.init(W, H);
    const pace = art.span ? art.span / ms : 1; // 短い演出でも、最後まで見せる
    let from = performance.now(); // 絵は実際の経過時間に合わせる。重い端末でも、文字や音とずれない
    let over = false, t = 0, last = 0;
    const timers = sound(1 / pace) || [];
    const end = () => { if (over) return; over = true; timers.forEach(clearTimeout); done(); box.classList.add('bye'); setTimeout(() => box.remove(), still ? 0 : 350); };
    let ready = !hold;
    const settle = () => { if (!ready) { ready = true; box.classList.add('ready'); } };
    if (hold) { const e = document.createElement('p'); e.className = 'fx-hint'; e.textContent = hold; box.append(e); }
    const tap = () => { if (ready) return end(); from = Math.min(from, performance.now() - ms); box.classList.add('now'); settle(); };
    const skipFrom = performance.now() + 300;
    box.addEventListener('click', () => { if (performance.now() > skipFrom) tap(); });
    const onKey = (e) => { if (over) document.removeEventListener('keydown', onKey); else if (!e.repeat && (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')) { e.preventDefault(); tap(); } };
    document.addEventListener('keydown', onKey);
    box.style.setProperty('--ms', ms + 'ms');
    if (still) art.frame(c, W, H, stillAt, 0, m);
    else requestAnimationFrame(function draw(now) { if (!box.isConnected) return; const dt = Math.min(40, last ? now - last : 16); last = now; t = Math.max(0, now - from) * pace; art.frame(c, W, H, t, dt, m); requestAnimationFrame(draw); });
    setTimeout(hold ? settle : end, ms);
  }
  const lines = (list) => { const e = document.createElement('div'); list.forEach(([tag, t]) => { const x = document.createElement(tag); x.textContent = t; if (/[。、]$/.test(t)) x.className = 'end-dot'; e.append(x); }); return e; };

  // kind は parents / genes。ten は、10回続けて引いたとき
  Fx.show = (rank, fast, done, kind, ten) => {
    const text = D.show[rank], [head, sub] = D.showWords[kind || 'parents'][rank];
    const ms = calm() ? 900 : fast ? Math.min(900, text.ms * 0.4) : text.ms;
    stage(rank, lines([['b', head], ['p', sub]].concat(ten ? [['small', D.showWords.ten]] : [])), DRAW[rank], ms, rank === 'X' ? 2000 : 500, (k) => A.rank(rank, k), done);
  };

  // 生まれる瞬間。facts は、生まれた時刻や体重の行
  Fx.birth = (facts, fast, done) => {
    const T0 = D.birth.show, ms = calm() ? 600 : fast ? 2200 : T0.ms;
    const W = root.innerWidth / DOT, H = root.innerHeight / DOT, words = lines([['b', T0.cry], ['p', facts], ['p', T0.last]]);
    words.style.setProperty('--top', (babyY(W, H) + 40 * babySize(W, H)) * DOT + 'px'); // 文字は、赤ちゃんのすぐ下
    stage('birth', words, BIRTH, ms, 4300, (k) => fast || calm()
      ? [setTimeout(A.cry, fast ? 900 : 0)]
      : [300, 1150, 1900].map((v) => setTimeout(A.heart, v * k)).concat(setTimeout(A.cry, 3000 * k)), done, T0.hint);
  };
})(window);
