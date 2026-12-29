// 冒頭シーン。低い解像度のキャンバスに描いて3倍に拡大する。
// 絵はすべて「場面が始まってからの時間 t(ミリ秒)」だけで決まる。
(function (root) {
  const G = (root.Game = root.Game || {});
  const A = G.audio;
  const O = (G.opening = {});
  const TYPE = 62; // 1文字の表示間隔(ミリ秒)
  let c, W, H;

  const px = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const ease = (v) => { const k = Math.max(0, Math.min(1, v)); return k * k * (3 - 2 * k); };
  const span = (t, from, to) => ease((t - from) / (to - from));
  const glow = (x, y, r, color) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
  // 0〜n-1 を、毎回同じ順番で混ぜる
  const shuffled = (n) => {
    const list = Array.from({ length: n }, (_, i) => i);
    let seed = 7;
    for (let i = n - 1; i > 0; i--) { seed = (seed * 16807) % 2147483647; const j = seed % (i + 1); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  };
  const ORDER = shuffled(2092), VOICE = [53, 128, 171];

  const DRAW = {
    heart(t) {
      const y = Math.round(H * 0.34), beat = (t % 1150) / 1150;
      const p = beat < 0.1 ? beat / 0.1 : beat < 0.24 ? 0.55 : beat < 0.34 ? 0.55 + (beat - 0.24) * 3 : Math.max(0, 0.85 - (beat - 0.34) * 1.7);
      glow(W / 2, y, 26 + p * 16, `rgba(255,120,95,${0.14 + p * 0.3})`);
      const head = (t / 22) % (W + 50);
      for (let x = 0; x < W; x++) {
        const gone = head - x;
        if (gone < 0 || gone > 90) continue;
        const k = ((x + 400) % 52), dy = { 22: -2, 23: -9, 24: -16, 25: -5, 26: 7, 27: 3, 36: -2, 37: -3, 38: -2 }[k] || 0;
        c.globalAlpha = 1 - gone / 90;
        px(x, y + dy, 1, dy ? 3 : 1, '#ff8a72');
      }
      c.globalAlpha = 1;
    },
    lights(t) {
      const aw = Math.min(W - 14, 168), cols = Math.floor(aw / 2), rows = Math.ceil(2092 / cols);
      const x0 = Math.round((W - cols * 2) / 2), y0 = Math.max(10, Math.round(H * 0.32 - rows));
      const born = span(t, 200, 2600) * 2092, off = span(t, 4900, 8900) * (2092 - 671);
      for (let i = 0; i < 2092; i++) {
        if (i > born) break;
        const rank = ORDER[i];
        const lit = rank >= off;
        px(x0 + (i % cols) * 2, y0 + Math.floor(i / cols) * 2, 1, 1, lit ? ((i * 7 + Math.floor(t / 300)) % 23 ? '#ffd98a' : '#fff3cf') : '#1d2136');
      }
    },
    danchi(t) {
      const base = Math.round(H * 0.6);
      glow(W * 0.5, base, Math.min(W, 160) * 0.7, 'rgba(70,90,150,.20)');
      const n = Math.ceil(W / 62) + 1, x0 = Math.round((W - n * 62) / 2);
      for (let b = 0; b < n; b++) {
        const h = 74 + ((b * 29) % 24), x = x0 + b * 62 + 4, y = base - h;
        px(x, y, 54, h, '#161a2c'); px(x, y, 54, 2, '#232942'); px(x + 24, y - 6, 8, 6, '#161a2c');
        for (let r = 0; r < Math.floor((h - 8) / 11); r++) for (let k = 0; k < 5; k++) {
          const id = (((b * 131 + r * 17 + k + 5) * 2654435761) >>> 9) % 29;
          const wx = x + 4 + k * 10, wy = y + 6 + r * 11;
          const goes = id % 7 === 3 && t > 3000 + id * 260;
          px(wx, wy, 6, 6, id < 9 && !goes ? '#c9a35a' : '#0b0e1b');
          px(wx - 1, wy + 7, 8, 1, '#262c46');
        }
      }
      // 一つだけ、灯りの色が違う窓。小さな影が、外を見ている
      const k = Math.round((W / 2 - x0 - 4 - 27) / 62), wx = x0 + k * 62 + 4 + 24, wy = base - 40;
      glow(wx + 3, wy + 3, 16, `rgba(255,150,90,${0.22 + Math.sin(t / 700) * 0.05})`);
      px(wx, wy, 6, 6, '#e88f56'); px(wx + 2, wy + 2, 2, 2, '#2a1a20'); px(wx + 1, wy + 4, 4, 2, '#2a1a20');
      px(0, base, W, H - base, '#0a0c17');
      for (let i = 0; i < W * 0.6; i++) { const s = 0.09 + (i % 5) * 0.015; px((i * 47 - t * 0.012 + 9999) % W, (i * 71 + t * s) % (base + 14), 1, 3 + (i % 3), i % 4 ? '#2b3352' : '#46507a'); }
    },
    fridge(t) {
      const floor = Math.round(H * 0.56), x = Math.round(W / 2 + 6), open = span(t, 1500, 2900), y = floor - 62;
      px(0, floor, W, H - floor, '#070914');
      if (open > 0) {
        c.fillStyle = `rgba(190,220,255,${0.13 * open})`;
        c.beginPath(); c.moveTo(x, y + 2); c.lineTo(x - 64 * open, floor + 20); c.lineTo(x + 26, floor + 20); c.lineTo(x + 26, y + 2); c.fill();
      }
      px(x - 2, y - 2, 32, 66, '#1a2033');
      px(x, y, 28, 62, '#0d1120');
      if (open > 0) {
        const hum = Math.floor(t / 90) % 31 ? 1 : 0.82;
        c.globalAlpha = open * hum; px(x, y, 28, 62, '#e8f3fb'); [16, 32, 47].forEach((k) => px(x, y + k, 28, 1, '#a9bfcd')); c.globalAlpha = 1;
      }
      px(x + 28, y - 2, 3 + 13 * open, 66, '#2a3350');
      const o = { h: 27, hair: '#151a2c', vol: 3, top: '#2b3657', bottom: '#1d2540', skin: open > 0.4 ? '#8b93a8' : '#2a3350', still: true, down: t > 4200 };
      G.sprites.with(c, W, 1, (s) => s.person(x - 22, floor + 4, o));
    },
    voices(t) {
      const x0 = Math.round((W - 98) / 2), y0 = Math.max(12, Math.round(H * 0.3) - 25);
      const lit = span(t, 1700, 2300), gone = span(t, 6800, 8600);
      for (let i = 0; i < 200; i++) {
        const x = x0 + (i % 20) * 5, y = y0 + Math.floor(i / 20) * 5;
        const mine = VOICE.includes(i);
        if (mine) { glow(x + 1.5, y + 1.5, 9, `rgba(255,210,110,${0.5 * lit})`); px(x, y, 3, 3, lit > 0.5 ? '#ffd35c' : '#39406a'); }
        else { px(x, y, 3, 3, '#39406a'); }
      }
      // 枠の外側に、輪郭だけの点が広がっていく
      for (let i = 0; i < 90 * gone; i++) {
        const a = i * 2.4, r = 58 + (i % 9) * 7;
        const x = W / 2 + Math.cos(a) * r, y = y0 + 24 + Math.sin(a) * r * 0.72;
        if (y < 3 || (x > x0 - 4 && x < x0 + 101 && y > y0 - 4 && y < y0 + 52)) continue;
        px(x, y, 2, 2, '#191e36');
      }
    },
    fifty(t) {
      const x0 = Math.round((W - 96) / 2), y0 = Math.max(16, Math.round(H * 0.3) - 24);
      const babies = span(t, 5200, 6400), out = Math.max(0, t - 8200) / 62;
      for (let i = 0; i < 50; i++) {
        const x = x0 + (i % 10) * 10 + 2, y = y0 + Math.floor(i / 10) * 11;
        if (t < 900 + i * 36) continue;
        const rank = ORDER[i * 41] % 50;
        if (rank < out) { px(x + 1, y + 6, 1, 1, '#2a2f48'); continue; }
        const small = i < 34 ? babies : 0, f = Math.floor(t / 260 + i * 1.7) % 3;
        glow(x + 1.5, y + 3, 7 - small * 2, small > 0.5 ? 'rgba(190,215,255,.30)' : 'rgba(255,190,100,.32)');
        px(x, y + 1 + (f === 1 ? 1 : 0) + small * 2, 3 - (small > 0.5 ? 1 : 0), 5 - small * 2 - (f === 1 ? 1 : 0), small > 0.5 ? '#cfe0ff' : '#ffc46b');
        px(x + 1, y + 6, 1, 1, '#6b5a3c');
      }
    },
    crib(t) {
      const floor = Math.round(H * 0.52), x = Math.round(W / 2 - 30);
      c.fillStyle = 'rgba(150,175,235,.10)'; c.beginPath(); c.moveTo(W * 0.74, 4); c.lineTo(W * 0.98, 4); c.lineTo(W * 0.72, floor + 18); c.lineTo(W * 0.12, floor + 18); c.fill();
      px(0, floor + 2, W, 1, '#1b2036');
      const swing = Math.sin(t / 1400) * 9;
      px(W / 2, 6, 1, floor - 66, '#3a4268');
      px(W / 2 - 15, floor - 60, 31, 1, '#59638f');
      [-14, -5, 5, 14].forEach((k, i) => { const dx = Math.round(k * Math.cos(t / 1400 + i * 0.4)); px(W / 2 + dx, floor - 59, 1, 7 + (i % 2) * 3, '#3a4268'); px(W / 2 + dx - 2 + swing * 0.1, floor - 52 + (i % 2) * 3, 5, 5, ['#8a7a4a', '#4f6a93', '#87566a', '#4f7d6a'][i]); });
      px(x, floor - 30, 60, 3, '#8591bd'); px(x, floor - 7, 60, 3, '#8591bd');
      px(x + 3, floor - 12, 54, 5, '#c9d3ee'); px(x + 6, floor - 15, 13, 4, '#e6ecfb');
      for (let i = 0; i <= 10; i++) px(x + i * 6 - (i === 10 ? 1 : 0), floor - 30, i % 10 ? 1 : 3, i % 10 ? 24 : 34, '#6f7aa6');
    },
    door(t) {
      const floor = Math.round(H * 0.56), open = 0.05 + span(t, 2600, 6200) * 0.95, w = Math.max(1, 34 * open), x = W / 2, h = 74;
      glow(x, floor - h / 2, 20 + 58 * open, `rgba(255,224,150,${0.12 + 0.22 * open})`);
      px(x - 20, floor - h - 3, 40, h + 3, '#141930');
      px(x - w / 2, floor - h, w, h, '#ffeebb');
      const beam = c.createLinearGradient(0, floor, 0, floor + 30); beam.addColorStop(0, `rgba(255,232,170,${0.3 * open})`); beam.addColorStop(1, 'rgba(255,232,170,0)'); // 床の光は、文字にかかる前に消える
      c.fillStyle = beam; c.beginPath(); c.moveTo(x - w / 2, floor); c.lineTo(x + w / 2, floor); c.lineTo(x + w * 1.3, floor + 30); c.lineTo(x - w * 1.3, floor + 30); c.fill();
      if (t > 5200) G.sprites.with(c, W, 1, (s) => s.person(x, floor + 1, { h: 13, hair: '#2a2229', vol: 1, top: '#3a3140', bottom: '#3a3140', skin: '#5b4a4c', still: true, sleep: true }));
    },
  };

  const lineEnd = (l, k) => l.at + (l.big ? 500 : l.t.length * TYPE) * k;

  O.play = (done) => {
    const calm = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };
    const box = make('div', 'opening');
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', '冒頭シーン');
    const cv = make('canvas', 'op-art');
    cv.setAttribute('aria-hidden', 'true');
    const words = make('div', 'op-words');
    words.setAttribute('aria-live', 'polite');
    const src = make('p', 'op-src');
    const skip = make('button', 'btn op-skip', 'スキップ');
    skip.type = 'button';
    const hint = make('p', 'op-hint', 'タップで進む');
    box.append(cv, words, src, hint, skip);
    const app = document.getElementById('app');
    app.inert = true; // 後ろの画面を操作できないようにする
    document.body.append(box);
    document.body.classList.add('locked');

    let endAt = Infinity; // 最後のボタンを出した時刻
    let i = -1, t = 0, last = 0, scene = null, lines = [], beat = -1, nextOut = 0, over = false;
    // 最後のボタンが画面の下やツールバーに隠れるときは、文字ごと上へずらす
    const lift = () => {
      const b = box.querySelector('.op-go');
      if (!b) return;
      words.style.transform = '';
      const v = root.visualViewport, h = Math.min(box.clientHeight, v ? v.height : 1e6);
      const limit = h - (h > 600 && root.matchMedia('(pointer: coarse)').matches ? 90 : 8), low = b.getBoundingClientRect().bottom;
      if (low > limit) words.style.transform = `translateY(${Math.round(limit - low)}px)`;
    };
    const fit = () => { lift(); W = Math.ceil(root.innerWidth / 3); H = Math.ceil(root.innerHeight / 3); cv.width = W; cv.height = H; c = cv.getContext('2d'); };
    fit();
    root.addEventListener('resize', fit);

    function finish() {
      if (over) return;
      over = true;
      root.removeEventListener('resize', fit);
      document.removeEventListener('keydown', onKey);
      A.hush();
      box.classList.add('bye');
      document.body.classList.remove('locked');
      app.inert = false;
      done();
      setTimeout(() => box.remove(), calm ? 0 : 700);
    }

    function go() {
      i++;
      scene = G.data.opening[i];
      if (!scene) return finish();
      t = 0; beat = -1; nextOut = 0;
      if (scene.bed) A.bed(scene.bed); else if (i === 0 || G.data.opening[i - 1].bed) A.bed('low');
      words.replaceChildren();
      let page = null;
      lines = scene.lines.map((l) => {
        const p = make('p', (l.big ? 'op-big' : 'op-line') + (/[。、]$/.test(l.t) ? ' end-dot' : ''));
        const on = make('span', 'on'), off = make('span', 'off', l.t);
        p.append(on, off);
        p.hidden = true; // 読み上げのため、出番が来てから見せる
        if (!page || l.page) { page = make('div', 'op-page'); words.append(page); }
        page.append(p);
        return { l, p, on, off, n: -1 };
      });
      // 場所だけ先に取っておき、文字が出るたびに行がずれるのを防ぐ
      lines.forEach((x) => { x.p.hidden = false; x.p.style.visibility = 'hidden'; });
      src.textContent = scene.src || '';
      src.classList.remove('show');
      if (calm) t = 1e6;
    }

    function type() {
      lines.forEach((x) => {
        const n = t < x.l.at ? 0 : x.l.big ? x.l.t.length : Math.min(x.l.t.length, Math.floor((t - x.l.at) / TYPE) + 1);
        if (n === x.n) return;
        const first = n && x.n <= 0;
        x.n = n; // 音で失敗しても、同じ文字をくり返さないように、先に進めておく
        if (first) {
          x.p.style.visibility = 'visible';
          for (let q = x.p.parentNode.previousSibling; q; q = q.previousSibling) q.classList.add('past');
          if (x.l.big) { x.p.classList.add('pop'); if (x.l.slam) A.slam(); else A.stamp(); }
          if (scene.src) src.classList.add('show');
        } else if (n && n % 2) A.type();
        x.on.textContent = x.l.t.slice(0, n);
        x.off.textContent = x.l.t.slice(n);
      });
    }

    const shownAll = () => lines.every((x) => t >= lineEnd(x.l, 1));

    function tap() {
      if (over) return;
      if (!shownAll()) { t = Math.max(...lines.map((x) => lineEnd(x.l, 1))); return; }
      if (scene.end) { if (performance.now() - endAt > 700) finish(); return; } // 最後は、ボタンのほか、どこを押しても進める(ボタンが見えない画面でも止まらない)
      go();
    }

    function onKey(e) {
      if (e.repeat) return;
      if (e.key === 'Escape') finish();
      else if ((e.key === 'Enter' || e.key === ' ') && !(document.activeElement && document.activeElement.matches('.opening .btn'))) { e.preventDefault(); tap(); }
    }

    function frame(now) {
      if (over) return;
      requestAnimationFrame(frame);
      if (now - last < 33) return;
      const dt = Math.min(100, last ? now - last : 33);
      last = now;
      if (!calm) t += dt;
      c.globalAlpha = 1;
      px(0, 0, W, H, '#04050b');
      DRAW[scene.draw](calm ? 9000 : t);
      if (!calm) for (let k = 0; k < 14; k++) px(Math.random() * W, Math.random() * H, 1, 1, 'rgba(255,255,255,.045)'); // 古い映像のざらつき
      const left = scene.ms - t;
      cv.style.opacity = calm ? 1 : Math.min(1, t / 700, scene.end ? 1 : Math.max(0, left / 600));
      words.style.opacity = calm || scene.end ? 1 : Math.max(0, Math.min(1, left / 500));
      type();
      if (scene.sound === 'heart' && Math.floor(t / 1150) !== beat) { beat = Math.floor(t / 1150); A.heart(); }
      if (scene.draw === 'lights' && t > 5000 && t < 8800 && t > nextOut) { A.out(); nextOut = t + 85; }
      if (scene.end && shownAll() && !box.querySelector('.op-go')) {
        const b = make('button', 'btn primary op-go', scene.end);
        b.type = 'button';
        b.onclick = (e) => { e.stopPropagation(); finish(); };
        words.querySelector('.op-page:not(.past)').append(b);
        lift();
        endAt = performance.now();
        hint.hidden = true;
        skip.hidden = true;
        b.focus({ preventScroll: true });
      }
      if (!calm && !scene.end && t >= scene.ms) go();
    }

    skip.onclick = (e) => { e.stopPropagation(); finish(); };
    box.addEventListener('click', tap);
    document.addEventListener('keydown', onKey);
    go();
    requestAnimationFrame(frame);
    // 確認用：場面と時刻を指定して止める
    O.debug = (n, ms) => { while (i < n) go(); t = ms; };
  };
})(window);
