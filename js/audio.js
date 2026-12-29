// 効果音。音声ファイルは使わず、その場で合成する。
(function (root) {
  const G = (root.Game = root.Game || {});
  const A = (G.audio = {});
  let ctx = null, master = null, noiseBuf = null, bed = null;

  A.on = true;
  A.setOn = (v) => {
    A.on = v;
    if (master) master.gain.setTargetAtTime(v ? 0.5 : 0, ctx.currentTime, 0.05);
  };

  // ブラウザの決まりで、最初のタップのあとにしか鳴らせない
  A.unlock = () => {
    if (!ctx) {
      const AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = A.on ? 0.5 : 0;
      master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  };

  function tone(freq, at, len, { type = 'square', vol = 0.12, to = null } = {}) {
    if (!ctx || !A.on) return;
    const t = ctx.currentTime + at;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master);
    o.start(t);
    o.stop(t + len + 0.02);
  }
  function noise(at, len, { vol = 0.15, freq = 1200, type = 'bandpass', q = 1 } = {}) {
    if (!ctx || !A.on) return;
    const t = ctx.currentTime + at;
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    n.buffer = noiseBuf;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    n.connect(f).connect(g).connect(master);
    n.start(t, Math.random());
    n.stop(t + len + 0.02);
  }

  A.tap = () => tone(520, 0, 0.06, { vol: 0.07 });
  A.rattle = () => noise(0, 0.05, { vol: 0.12, freq: 1800 + Math.random() * 1600, q: 3 });
  A.click = () => { noise(0, 0.03, { vol: 0.2, freq: 900, q: 2 }); tone(180, 0, 0.04, { vol: 0.08 }); };
  A.clunk = () => { tone(110, 0, 0.22, { type: 'triangle', vol: 0.5, to: 50 }); noise(0, 0.12, { vol: 0.3, freq: 500 }); };
  A.bounce = (v) => { tone(260 + v * 60, 0, 0.07, { type: 'triangle', vol: Math.min(0.3, 0.06 + v * 0.05), to: 140 }); };
  A.tick = (v) => tone(900 + (v || 0) * 500, 0, 0.025, { vol: 0.06 });
  A.crack = () => { noise(0, 0.25, { vol: 0.35, freq: 2600, q: 0.6 }); tone(700, 0, 0.18, { vol: 0.1, to: 1600 }); };
  A.stamp = () => { tone(150, 0, 0.12, { type: 'triangle', vol: 0.35, to: 70 }); noise(0, 0.05, { vol: 0.12, freq: 700 }); };
  // レア度ごとの音。高いほど長くにぎやかに、低いほど不快に
  A.rank = (rank, k = 1) => {
    const play = (seq, gap, len, o) => seq.forEach((f, i) => tone(f, i * gap, len, o));
    const go = {
      UR() { [262, 392, 523, 659, 988].forEach((f, i) => tone(f, 0.4 + i * 0.5, 3.2, { type: 'sine', vol: 0.1 })); [1319, 1568, 1976].forEach((f, i) => tone(f, 2.9 + i * 0.35, 1.8, { type: 'sine', vol: 0.05 })); }, // 静かな和音だけ
      SSR() { play([523, 659, 784, 1047, 1319, 1568, 2093], 0.09, 0.2, { vol: 0.1 }); [523, 659, 784, 1047].forEach((f) => tone(f, 0.75, 1.5, { type: 'triangle', vol: 0.13 })); play([2093, 2349, 2637, 3136, 2637, 3136], 0.12, 0.1, { type: 'sine', vol: 0.05 }); noise(0, 0.9, { vol: 0.12, freq: 5200, q: 0.6 }); },
      SR() { play([523, 659, 784, 1047, 1319], 0.09, 0.18, { vol: 0.1 }); [523, 784, 1047].forEach((f) => tone(f, 0.5, 0.9, { type: 'triangle', vol: 0.11 })); },
      HR() { play([659, 784, 1047, 1319], 0.08, 0.16, { type: 'triangle', vol: 0.14 }); },
      R() { play([523, 659, 784], 0.08, 0.15, { vol: 0.08 }); },
      N() { tone(520, 0.2, 0.12, { type: 'sine', vol: 0.16, to: 260 }); }, // ぽとん
      D() { [0, 0.6, 1.2].forEach((t) => { tone(740, t, 0.28, { type: 'sawtooth', vol: 0.09 }); tone(523, t + 0.3, 0.28, { type: 'sawtooth', vol: 0.09 }); }); },
      X() { // 落ちていく音、着地、しずくが二滴。k は演出の速さに合わせるための倍率
        tone(300, 0, 1.4 * k, { type: 'triangle', vol: 0.16, to: 48 }); noise(0, 1.3 * k, { vol: 0.1, freq: 420, type: 'lowpass' });
        tone(74, 1.5 * k, 0.4, { type: 'triangle', vol: 0.7, to: 30 }); noise(1.5 * k, 0.22, { vol: 0.4, freq: 260, type: 'lowpass' });
        if (k > 0.6) [2.05, 2.4].forEach((t) => tone(980, t, 0.09, { type: 'sine', vol: 0.09, to: 520 }));
      },
    }[rank];
    if (go) go();
  };
  A.plus = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.16, { type: 'triangle', vol: 0.13 }));
  A.flat2 = () => tone(392, 0, 0.12, { type: 'triangle', vol: 0.09 });
  A.minus = (slope, tumble) => { const base = [330, 262, 208][Math.min(2, slope || 0)]; [1, 0.84, 0.7].forEach((k, i) => tone(base * k, i * 0.16, 0.24, { type: 'sawtooth', vol: 0.08, to: base * k * 0.8 })); noise(0.5, 0.5, { vol: 0.25 + (slope || 0) * 0.12, freq: 220, type: 'lowpass' }); if (tumble) [0.8, 1.05, 1.3, 1.6].forEach((t, i) => { tone(120 - i * 18, t, 0.3, { type: 'triangle', vol: 0.6, to: 34 }); }); };
  A.good = () => [523, 784].forEach((f, i) => tone(f, i * 0.07, 0.12, { vol: 0.06 }));
  A.bad = () => tone(220, 0, 0.22, { vol: 0.08, to: 130 });
  A.fall = () => { tone(440, 0, 0.8, { type: 'sawtooth', vol: 0.12, to: 55 }); noise(0.7, 0.4, { vol: 0.35, freq: 160, type: 'lowpass' }); };
  A.help = () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * 0.12, 0.4, { type: 'triangle', vol: 0.12 }));
  A.up = () => [523, 523, 523, 698].forEach((f, i) => tone(f, i * 0.09, i === 3 ? 0.35 : 0.07, { vol: 0.09 }));
  A.heart = () => { tone(62, 0, 0.16, { type: 'sine', vol: 0.9, to: 42 }); tone(56, 0.24, 0.2, { type: 'sine', vol: 0.65, to: 38 }); };
  // 産声。のどの震えをまねた音を、2回
  A.cry = () => {
    if (!ctx || !A.on) return;
    [0, 0.95].forEach((at, n) => {
      const t = ctx.currentTime + at, len = n ? 0.85 : 0.7;
      const o = ctx.createOscillator(), v = ctx.createOscillator(), vg = ctx.createGain(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; f.type = 'bandpass'; f.frequency.value = 1250; f.Q.value = 1.4; v.frequency.value = 13; vg.gain.value = 16;
      o.frequency.setValueAtTime(360, t); o.frequency.linearRampToValueAtTime(560, t + 0.14); o.frequency.linearRampToValueAtTime(510, t + len * 0.7); o.frequency.linearRampToValueAtTime(380, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.26, t + 0.09); g.gain.setValueAtTime(0.26, t + len * 0.65); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      v.connect(vg).connect(o.frequency); o.connect(f).connect(g).connect(master);
      [o, v].forEach((x) => { x.start(t); x.stop(t + len + 0.02); });
    });
  };
  A.type = () => tone(300, 0, 0.018, { vol: 0.018 });
  A.out = () => tone(1400, 0, 0.05, { type: 'sine', vol: 0.03, to: 500 });
  A.slam = () => { tone(80, 0, 0.9, { type: 'triangle', vol: 0.8, to: 32 }); noise(0, 0.5, { vol: 0.5, freq: 240, type: 'lowpass' }); };
  A.flat = () => tone(440, 0, 1.6, { type: 'sine', vol: 0.06 });

  document.addEventListener('visibilitychange', () => { if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); } });

  // 低くうなる背景音。冒頭と、途中で終わる結末で使う
  A.bed = (kind) => {
    A.hush();
    if (!ctx) return;
    const g = ctx.createGain();
    g.gain.value = 0.0001;
    g.gain.exponentialRampToValueAtTime(kind === 'rain' ? 0.16 : 0.12, ctx.currentTime + 2);
    g.connect(master);
    const nodes = [];
    [55, 55.7, 82.4].forEach((f) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f; og.gain.value = 0.5;
      o.connect(og).connect(g); o.start(); nodes.push(o);
    });
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ng = ctx.createGain();
    n.buffer = noiseBuf; n.loop = true; f.type = 'lowpass'; f.frequency.value = kind === 'rain' ? 1400 : 220; ng.gain.value = kind === 'rain' ? 0.35 : 0.5;
    n.connect(f).connect(ng).connect(g); n.start(); nodes.push(n);
    bed = { g, nodes };
  };
  A.hush = () => {
    if (!bed) return;
    const b = bed;
    bed = null;
    b.g.gain.cancelScheduledValues(ctx.currentTime);
    b.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
    setTimeout(() => b.nodes.forEach((x) => x.stop()), 1600);
  };
})(window);
