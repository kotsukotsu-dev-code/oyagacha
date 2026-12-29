// 宝くじ・競馬・パチンコの見せ方。当たり外れはエンジンが先に決めている。
(function (root) {
  const G = (root.Game = root.Game || {});
  const A = G.audio;
  const Ch = (G.chance = {});
  const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const digit = () => Math.floor(Math.random() * 10);

  const KIND = {
    // 番号が1けたずつ開く。右端から何けた合うかで当たりが決まる
    kuji(box, win, end) {
      const hit = [0, 2, 4, 6][win];
      const goal = Array.from({ length: 6 }, digit);
      const mine = goal.map((d, i) => (i >= 6 - hit ? d : (d + 1 + Math.floor(Math.random() * 9)) % 10));
      const row = (label, list, cls) => { const p = make('div', 'kuji-row ' + cls); p.append(make('span', '', label)); const cells = list.map((d) => { const b = make('b', '', d === null ? '？' : d); p.append(b); return b; }); box.append(p); return cells; };
      const top = row('当せん番号', goal.map(() => null), 'goal'), low = row('あなたの券', mine, 'mine');
      const order = win ? [5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5]; // 当たりのときは、合っていく右端から見せる
      let n = 0;
      return () => {
        if (n >= 6) return end(700);
        const i = order[n++], ok = goal[i] === mine[i];
        top[i].textContent = goal[i]; top[i].className = low[i].className = ok && i >= 6 - hit ? 'ok' : 'no';
        if (ok) A.good(); else A.tick(0.2);
        return win === 3 && n > 3 ? 700 : 380;
      };
    },
    // 絵柄が左から順に止まる
    pachi(box, win, end) {
      const same = { 3: '7', 2: '3', 1: '2' }[win];
      const near = Math.random() < 0.6;
      const a = same || String(1 + digit() % 9);
      const other = (x) => { let y = x; while (y === x) y = String(1 + digit() % 9); return y; };
      const goal = same ? [a, a, a] : near ? [a, a, other(a)] : [a, other(a), String(1 + digit() % 9)];
      const wrap = make('div', 'reels');
      const reels = goal.map(() => { const b = make('b', 'spin', '7'); wrap.append(b); return b; });
      const say = make('p', 'reach', '');
      box.append(wrap, say);
      const order = [0, 2, 1]; // 左、右、まん中の順に止まる
      const show = [goal[0], goal[2], goal[1]];
      if (!same && near) show[1] = goal[0], show[2] = other(a);
      const timer = setInterval(() => { if (!box.isConnected) return clearInterval(timer); reels.forEach((b) => { if (b.className === 'spin') b.textContent = 1 + digit() % 9; }); }, 70);
      let n = 0;
      return () => {
        if (n >= 3) { clearInterval(timer); return end(same ? 1000 : 600); }
        const b = reels[order[n]];
        b.className = same && n === 2 ? 'ok' : 'stop'; b.textContent = show[n];
        A.click(); n++;
        if (n === 2 && (same || near)) { say.textContent = 'リーチ！'; A.up(); return 1500; }
        if (n === 3) { say.textContent = same ? '大当たり' : near ? 'おしい（機械は、いつもそう言う）' : ''; if (same) A.rank(win === 3 ? 'SSR' : 'HR'); else A.bad(); }
        return 650;
      };
    },
    // 6頭が走る。place は自分の馬の着順
    keiba(box, win, end, place) {
      const cv = make('canvas', 'race');
      cv.width = 120; cv.height = 66;
      cv.setAttribute('aria-hidden', 'true');
      box.append(cv, make('p', 'reach', '▶ があなたの馬'));
      const c = cv.getContext('2d'), me = Math.floor(Math.random() * 6);
      const rest = [1, 2, 3, 4, 5, 6].filter((x) => x !== place).sort(() => Math.random() - 0.5);
      const rank = Array.from({ length: 6 }, (_, i) => (i === me ? place : rest.pop()));
      const mid = rank.map((r) => r + (Math.random() - 0.5) * 5); // 途中の順位は入れかわる
      const CAP = ['#fff', '#2a2a33', '#e25d4e', '#4d7fb0', '#f2c230', '#5fa85a'], BODY = ['#6b4630', '#8a5a3a', '#3a2a24', '#a9784c', '#7a5038', '#4d3528'];
      const px = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), w, h); };
      const LONG = 4200;
      let t = 0, last = 0, hoof = 0;
      requestAnimationFrame(function draw(now) {
        if (!cv.isConnected) return;
        const dt = Math.min(40, last ? now - last : 16); last = now; t += dt;
        const k = Math.min(1, t / LONG);
        px(0, 0, 120, 66, '#5fa85a'); px(0, 0, 120, 6, '#c9c3b4');
        for (let i = 0; i < 44; i++) px((i * 13) % 120, 1 + ((i * 7 + Math.floor(t / 180)) % 4), 2, 2, ['#d0574a', '#4d7fb0', '#e0b04a', '#f2efe4'][i % 4]);
        px(0, 8, 120, 56, '#c79a62');
        for (let i = 0; i < 7; i++) px(0, 8 + i * 9, 120, 1, '#b3854f');
        const goalX = 106 + (1 - Math.min(1, k / 0.9)) * 60;
        for (let y = 8; y < 64; y += 2) px(goalX + ((y / 2) % 2) * 2, y, 2, 2, '#fff');
        rank.forEach((r, i) => {
          const late = Math.max(0, (k - 0.55) / 0.45), pos = mid[i] * (1 - late) + r * late;
          const x = 14 + k * 66 + (6 - pos) * 4.4 * Math.min(1, k * 3), y = 11 + i * 9, leg = Math.floor(t / 90 + i) % 2;
          px(x, y, 10, 4, BODY[i]); px(x + 9, y - 3, 3, 5, BODY[i]); px(x + 4, y - 4, 3, 4, CAP[i]);
          px(x + leg, y + 4, 1, 3, BODY[i]); px(x + 8 - leg, y + 4, 1, 3, BODY[i]); px(x + 3 + leg * 2, y + 4, 1, 3, BODY[i]);
          if (i === me) { px(x - 6, y, 1, 5, '#ffe45c'); px(x - 5, y + 1, 1, 3, '#ffe45c'); px(x - 4, y + 2, 1, 1, '#ffe45c'); }
        });
        if (t - hoof > 130 && k < 1) { hoof = t; A.rattle(); }
        requestAnimationFrame(draw);
      });
      let done = false;
      return () => { if (done) return end(500); done = true; setTimeout(() => { if (cv.isConnected) { box.append(make('p', 'reach big', `${place}着`)); if (win) A.rank(win === 3 ? 'SSR' : 'HR'); else A.bad(); } }, LONG + 100); return LONG + 700; };
    },
  };

  // 要素を返す。終わるか、タップで飛ばすと done を呼ぶ
  Ch.box = (o) => {
    const box = make('div', 'window chance chance-' + o.kind);
    let over = false;
    const finish = () => { if (!over) { over = true; o.done(); } };
    const step = KIND[o.kind](box, o.win, (wait) => { setTimeout(() => { if (box.isConnected) finish(); }, wait); return null; }, o.place || (o.win ? 1 : 5));
    (function next(wait) { setTimeout(() => { if (over || !box.isConnected) return; const w = step(); if (w !== null) next(w); }, wait); })(o.kind === 'keiba' ? 50 : 700);
    box.skip = finish;
    return box;
  };
})(window);
