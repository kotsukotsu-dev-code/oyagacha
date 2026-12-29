// ガチャ結果のイラスト(SVG)。輪郭線と2段階の陰影でまとめた、親しみやすい絵柄。
// 職業は、服・帽子・持ち物で描き分ける(JOB)。画像ファイルは使わない。
(function (root) {
  const G = (root.Game = root.Game || {});
  const D = G.data, E = G.engine;
  const Art = (G.art = {});
  const SKIN = ['#fbdcc2', '#f4c9a5', '#dba87f'];
  const HAIR = ['#39313f', '#5d4034', '#85573a'];
  const GREY = ['#e6e3df', '#cbc8c4', '#aaa7a4'];
  const INK = '#3a2a36';

  // ── 道具 ──
  const p = (d, fill, more) => `<path d="${d}" fill="${fill}" ${more || ''}/>`;
  const line = (d, w, color, more) => `<path d="${d}" fill="none" stroke="${color || INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more || ''}/>`;
  const rect = (x, y, w, h, fill, more) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more || ''}/>`;
  const circ = (x, y, r, fill, more) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more || ''}/>`;
  const oval = (x, y, rx, ry, fill, more) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${more || ''}/>`;
  const at = (x, y, body, more) => `<g transform="translate(${x} ${y}) ${more || ''}">${body}</g>`;
  // 輪郭線つき
  const edge = (w) => `stroke="${INK}" stroke-width="${w || 2.2}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, fill, w) => p(d, fill, edge(w));
  const R = (x, y, w, h, fill, r, k) => rect(x, y, w, h, fill, `rx="${r || 0}" ` + edge(k));
  const O = (x, y, r, fill, k) => circ(x, y, r, fill, edge(k));
  const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const lite = (c, t) => mix(c, '#fff3e0', t), dark = (c, t) => mix(c, '#2a1838', t);
  const BLUR = [0.6, 1.2, 2.4, 5, 10];
  let uid = 0, K = '', DEFS = [], flip = false;
  const start = () => { K = 'art' + ++uid + '-'; flip = false; DEFS = BLUR.map((v, i) => `<filter id="${K}b${i}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${v}"/></filter>`); };
  const def = (make) => { const id = K + DEFS.length; DEFS.push(make(id)); return `url(#${id})`; };
  const stops = (list) => list.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
  const lin = (x1, y1, x2, y2, list) => def((id) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`);
  const rad = (x, y, r, list) => def((id) => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x}" cy="${y}" r="${r}">${stops(list)}</radialGradient>`);
  const inside = (d, body) => `<g clip-path="${def((id) => `<clipPath id="${id}"><path d="${d}"/></clipPath>`)}">${body}</g>`;
  const soft = (n, body, a) => `<g filter="url(#${K}b${n})"${a === undefined ? '' : ` opacity="${a}"`}>${body}</g>`;
  const svg = (box, more, body) => `<svg viewBox="${box}" ${more}><defs>${DEFS.join('')}</defs>${body}</svg>`;
  // 左右を反転して描く人の持ち物でも、文字は読める向きにする
  const word = (x, y, size, t, fill) => `<text transform="translate(${x} ${y})${flip ? ' scale(-1 1)' : ''}" text-anchor="middle" font-size="${size}" font-weight="700" fill="${fill || INK}" font-family="'BIZ UDGothic','Yu Gothic UI',sans-serif">${t}</text>`;
  const spark = (x, y, z, c) => p(`M${x} ${y - 8 * z} Q${x} ${y} ${x + 8 * z} ${y} Q${x} ${y} ${x} ${y + 8 * z} Q${x} ${y} ${x - 8 * z} ${y} Q${x} ${y} ${x} ${y - 8 * z} Z`, c || '#fff');

  // ── 服(肩から下) ──
  const BODY = 'M10 236 C12 194 20 176 48 165 C62 160 73 157 78 147 Q100 167 122 147 C127 157 138 160 152 165 C180 176 188 194 190 236 Z';
  const NECK = 'M78 147 Q100 167 122 147 ';
  const V = NECK + 'L100 200 Z';
  const suit = (c, tie, shirt) => p(BODY, c) + P(V, shirt || '#ffffff', 1.6) + (tie ? P('M95 162 H105 L103 172 L107 192 L100 202 L93 192 L97 171 Z', tie, 1.4) : '') + P('M78 146 L69 154 L87 177 L99 164 Q86 158 78 146 Z', '#ffffff', 1.4) + P('M122 146 L131 154 L113 177 L101 164 Q114 158 122 146 Z', '#ffffff', 1.4)
    + P('M72 154 L58 162 L67 178 L75 180 L71 187 L99 226 L99 200 Z', lite(c, 0.12), 1.6) + P('M128 154 L142 162 L133 178 L125 180 L129 187 L101 226 L101 200 Z', lite(c, 0.12), 1.6) + circ(104, 226, 2.2, dark(c, 0.5));
  const coat = (inner) => p(BODY, '#ffffff') + P(V, inner, 1.6) + P('M75 151 L62 161 L70 190 L99 230 L99 200 Z', '#eef3f7', 1.6) + P('M125 151 L138 161 L130 190 L101 230 L101 200 Z', '#eef3f7', 1.6) + R(132, 196, 26, 20, '#ffffff', 2, 1.6) + line('M138 192 v12 M144 190 v14', 2.4, '#3f7fc4') + line('M144 190 v14', 2.4, '#e2574c');
  const chain = (c, y, w) => line(`M80 152 Q100 ${y} 120 152`, w + 1.8, INK) + line(`M80 152 Q100 ${y} 120 152`, w, c);
  const bib = (c, y) => P(`M66 ${y || 184} Q100 ${(y || 184) + 8} 134 ${y || 184} L144 236 H56 Z`, c, 1.8) + line(`M70 ${(y || 184) + 1} L73 156`, 9, INK) + line(`M70 ${(y || 184) + 1} L73 156`, 5.6, c) + line(`M130 ${(y || 184) + 1} L127 156`, 9, INK) + line(`M130 ${(y || 184) + 1} L127 156`, 5.6, c);
  const collar = (c) => P('M78 146 L67 159 L90 179 L100 164 Q87 159 78 146 Z', c, 1.6) + P('M122 146 L133 159 L110 179 L100 164 Q113 159 122 146 Z', c, 1.6);
  const round = (c) => P('M73 151 Q100 187 127 151 L122 146 Q100 167 78 146 Z', c, 1.6);
  const open = (skin) => P(NECK + 'L100 206 Z', skin, 1.6);
  const tag = (x, y) => R(x, y, 24, 15, '#ffffff', 2, 1.6) + line(`M${x + 4} ${y + 6} h15 M${x + 4} ${y + 10} h9`, 1.8, '#8d97ab');
  const WEAR = {
    navy: () => suit('#3c4d78', '#d6504a'), grey: () => suit('#6f7b8e', '#3f7fa8'), black: () => suit('#383a48', '#8c6cb0') + P('M134 186 l16 -4 l-2 9 l-12 3 Z', '#ffffff', 1.4), brown: () => suit('#8a6a52', '#4f8a68'), law: () => suit('#2f3b5c', '#caa23f') + O(70, 176, 5.5, '#ffd35c', 1.6) + circ(70, 176, 2, '#b98a24'),
    rich: () => suit('#6a3f8c', '#f0c24a') + P('M134 186 l16 -4 l-2 9 l-12 3 Z', '#f0c24a', 1.4),
    dubai: () => suit('#fbf6ea', '#e0a92e', '#fffdf6') + P('M134 186 l16 -4 l-2 9 l-12 3 Z', '#e0a92e', 1.4) + chain('#ffd35c', 192, 4),
    talent: (k, m) => p(BODY, m ? '#2f5fc0' : '#e0457c') + open(k) + P('M75 151 L60 162 L74 192 L99 228 L99 206 Z', '#3a2340', 1.6) + P('M125 151 L140 162 L126 192 L101 228 L101 206 Z', '#3a2340', 1.6) + [[34, 186], [52, 214], [166, 190], [150, 216], [28, 220], [172, 222]].map(([x, y], i) => spark(x, y, 0.7 + (i % 2) * 0.35, '#ffe9f2')).join('') + chain('#ffffff', 184, 2),
    gang: (k) => p(BODY, '#2f3038') + open(k) + P('M75 151 L58 160 L70 192 L99 222 L99 206 Z', '#b3303a', 1.6) + P('M125 151 L142 160 L130 192 L101 222 L101 206 Z', '#b3303a', 1.6) + chain('#ffd35c', 208, 5) + O(100, 184, 7, '#ffd35c', 1.8) + word(100, 188, 10, '￥', '#8a5a10'),
    under: () => suit('#24252e', '#101116', '#4a4c5a') + chain('#ffd35c', 186, 1.8),
    diet: () => suit('#3a4562', '#d6504a') + inside(BODY, line('M44 158 L160 240', 30, INK) + line('M44 158 L160 240', 26, '#ffffff') + line('M39 166 L152 246 M50 151 L168 234', 2.4, '#e23a2f')) + `<g transform="rotate(35 104 198)">${word(104, 204, 15, '清き一票', '#e23a2f')}</g>`,
    doctor: () => coat('#8fd0d4') + line('M70 156 C64 196 78 210 92 206', 6, INK) + line('M70 156 C64 196 78 210 92 206', 3.4, '#5a6b84') + line('M130 156 C135 180 128 190 122 196', 6, INK) + line('M130 156 C135 180 128 190 122 196', 3.4, '#5a6b84') + O(94, 208, 7.5, '#d9e2ea', 2) + circ(94, 208, 3.4, '#9fb0c0'),
    pharm: () => coat('#bfe3c4') + tag(56, 194),
    nurse: (k, m) => m ? p(BODY, '#6fb3c4') + P(NECK + 'L100 186 Z', k, 1.6) + P('M78 147 L68 157 L97 193 L100 186 Z', '#8fcad8', 1.6) + P('M122 147 L132 157 L103 193 L100 186 Z', '#8fcad8', 1.6) + R(128, 194, 28, 22, '#5fa3b4', 2, 1.6) + rect(134, 188, 3, 12, '#ffffff') + rect(140, 188, 3, 12, '#e2574c') + tag(50, 196) : p(BODY, '#ffd9e2') + P(NECK + 'L100 178 Z', k, 1.6) + P('M78 147 L67 157 L96 187 L100 178 Z', '#ffffff', 1.6) + P('M122 147 L133 157 L104 187 L100 178 Z', '#ffffff', 1.6) + line('M100 184 V236', 1.6, '#e59bb0') + R(130, 192, 26, 18, '#ffffff', 2, 1.6) + rect(141, 195, 4, 12, '#e2574c') + rect(137, 199, 12, 4, '#e2574c'),
    nursery: (k, m) => p(BODY, m ? '#dbe8f5' : '#fff0c9') + round(m ? '#a9c6e6' : '#ffd98a') + bib(m ? '#4f9a72' : '#ffa94d') + O(100, 212, 11, '#c98a52', 1.8) + O(91, 203, 4.6, '#c98a52', 1.6) + O(109, 203, 4.6, '#c98a52', 1.6) + oval(100, 215, 5.4, 4, '#fbe3c4') + circ(96, 210, 1.5, INK) + circ(104, 210, 1.5, INK) + circ(100, 213.5, 1.6, INK),
    care: () => p(BODY, '#bfe6df') + collar('#ffffff') + bib('#5fb8a8', 190) + tag(88, 204),
    staff: () => p(BODY, '#ffffff') + round('#dbe6f2') + bib('#7cb0e0') + P('M100 222 C90 214 86 206 93 203 C97 201 100 206 100 207 C100 206 103 201 107 203 C114 206 110 214 100 222 Z', '#ff8a8a', 1.6),
    part: () => p(BODY, '#fff3dc') + collar('#ffffff') + bib('#e8604c') + tag(106, 200),
    shop: () => p(BODY, '#dfe8d4') + collar('#ffffff') + bib('#3f5f94') + word(100, 218, 20, '店', '#ffffff'),
    house: (k, m) => m ? p(BODY, '#5b7fa6') + collar('#6f93b8') + bib('#3d5a4a') + P('M82 206 h36 v16 q-18 7 -36 0 Z', '#4f7360', 1.6) : p(BODY, '#f2b8c0') + round('#f7d3d8') + bib('#fffaf0') + P('M84 206 h32 v16 q-16 7 -32 0 Z', '#ffd98a', 1.6) + [[70, 206], [130, 206], [76, 226], [124, 226]].map(([x, y]) => circ(x, y, 2.6, '#ff9db0')).join(''),
    knit: (k, m) => m ? p(BODY, '#6f8a70') + P(V, '#f3ede0', 1.6) + P('M78 146 L67 159 L90 179 L100 164 Q87 159 78 146 Z', '#f3ede0', 1.6) + P('M122 146 L133 159 L110 179 L100 164 Q113 159 122 146 Z', '#f3ede0', 1.6) + P('M75 151 L61 161 L98 212 V236 H102 V212 L139 161 L125 151 L100 200 Z', '#5d7660', 1.6) + circ(106, 220, 2.6, '#3a2a36') : p(BODY, '#c3a0b8') + round('#a8839c') + [186, 200, 214, 228].map((y) => line(`M24 ${y} H176`, 1.6, '#a8839c')).join('') + [44, 72, 100, 128, 156].map((x) => p(`M${x} 188 l5 6 l-5 6 l-5 -6 Z M${x} 212 l5 6 l-5 6 l-5 -6 Z`, '#f2e0ea')).join(''),
    hoodie: () => p(BODY, '#5f76b0') + P('M64 158 Q100 206 136 158 L124 147 Q100 168 76 147 Z', '#4a5e94', 1.8) + line('M90 180 v24 M110 180 v20', 5, INK) + line('M90 180 v24 M110 180 v20', 2.6, '#ffffff'),
    tube: () => p(BODY, '#f2efe6') + P('M64 158 Q100 206 136 158 L124 147 Q100 168 76 147 Z', '#e23a2f', 1.8) + R(82, 206, 36, 24, '#e23a2f', 6, 1.8) + p('M95 211 L108 218 L95 225 Z', '#ffffff'),
    conbini: () => p(BODY, '#ffffff') + inside(BODY, [18, 58, 98, 138, 178].map((x) => rect(x, 150, 14, 90, '#4fae7a') + rect(x + 14, 150, 6, 90, '#ffb04a')).join('')) + collar('#4fae7a') + line('M100 164 V236', 2, INK) + tag(118, 194),
    build: () => p(BODY, '#7f9cbd') + collar('#5f7fa3') + P('M46 166 L66 160 L74 236 H46 Z', '#ff9a3c', 1.8) + P('M154 166 L134 160 L126 236 H154 Z', '#ff9a3c', 1.8) + line('M58 163 L62 236 M142 163 L138 236', 5, '#fff6a8') + line('M46 208 H74 M126 208 H154', 6, '#fff6a8'),
    truck: () => p(BODY, '#4f8f9c') + collar('#3f7883') + line('M100 164 V236', 2, INK) + R(124, 192, 28, 20, '#3f7883', 2, 1.6) + P('M77 146 Q100 167 123 146 L131 158 Q120 174 114 194 L102 192 Q104 180 99 177 Q82 174 69 158 Z', '#ffffff', 1.8) + line('M76 156 Q98 175 121 158', 2, '#7cb7ff'),
    factory: () => p(BODY, '#9aa7b8') + collar('#7f8ea2') + line('M100 164 V236', 2, INK) + R(48, 192, 28, 20, '#8695a8', 2, 1.6) + R(124, 192, 28, 20, '#8695a8', 2, 1.6) + line('M56 186 v14', 3.4, '#ffd35c') + circ(105, 184, 1.8, INK) + circ(105, 206, 1.8, INK),
    cook: () => p(BODY, '#ffffff') + P('M77 147 Q100 167 123 147 L130 161 Q100 192 70 161 Z', '#e8503f', 1.8) + [188, 206, 224].map((y) => O(88, y, 3, '#d9dce3', 1.4) + O(112, y, 3, '#d9dce3', 1.4)).join('') + line('M100 184 V236', 1.4, '#c9cdd6'),
    host: (k) => p(BODY, '#5c3a9c') + open(k) + P('M75 151 L58 160 L72 190 L99 226 L99 206 Z', '#432678', 1.6) + P('M125 151 L142 160 L128 190 L101 226 L101 206 Z', '#432678', 1.6) + chain('#ffe08a', 186, 2.6) + O(100, 172, 4, '#ffe08a', 1.4),
    snack: (k) => p(BODY, k) + P('M10 236 C14 206 26 190 52 184 C70 180 84 190 100 200 C116 190 130 180 148 184 C174 190 186 206 190 236 Z', '#b02f68', 2) + [[40, 210], [66, 204], [96, 220], [134, 204], [160, 214]].map(([x, y]) => spark(x, y, 0.7, '#ffd3e6')).join('') + Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return O(100 - Math.cos(a) * 25, 156 + Math.sin(a) * 18, 4, '#ffffff', 1.2); }).join(''),
    salon: () => p(BODY, '#34323e') + collar('#4a4856') + line('M100 164 V236', 2, '#1c1a24') + P('M54 206 H146 L150 236 H50 Z', '#8a5a34', 1.8) + line('M66 206 v20 M78 206 v20', 3, '#d9dce3'),
    apparel: (k, m) => p(BODY, m ? '#4a6f8a' : '#f4b84e') + round('#ffffff') + line('M70 155 C60 180 66 210 72 236 M130 155 C140 180 134 210 128 236', 11, INK) + line('M70 155 C60 180 66 210 72 236 M130 155 C140 180 134 210 128 236', 7.6, '#fff6d6') + line('M70 155 C60 180 66 210 72 236 M130 155 C140 180 134 210 128 236', 7.6, '#3a2a36', 'stroke-dasharray="1.2 6" stroke-linecap="butt" style="stroke-linecap:butt"'),
    farm: () => p(BODY, '#ffffff') + inside(BODY, [26, 62, 98, 134, 170].map((x) => rect(x, 146, 9, 92, '#e2574c', 'opacity=".75"')).join('') + [176, 204, 230].map((y) => rect(0, y, 200, 9, '#e2574c', 'opacity=".75"')).join('')) + collar('#fbeee6') + P('M77 146 Q100 167 123 146 L130 157 Q100 188 70 157 Z', '#fffbe8', 1.8),
    // 柔道着。帯は体の丸みに沿わせ、腕より内側だけに巻く(腕の上を横切らせない)
    judo: (k) => {
      const DRAPE = '#cbc3ae', BELT = '#25242c', SHINE = '#5b5a68';
      const lapel = (d, edgeLine) => P(d, '#ffffff', 2.2) + line(edgeLine, 1.3, DRAPE);
      const tail = (d, a) => P(d, BELT, 2) + line(a, 1.6, SHINE);
      return p(BODY, '#f8f5ec') + open(k)
        + line('M30 176 Q42 186 50 200 M170 176 Q158 186 150 200', 1.8, DRAPE) + line('M60 184 Q66 194 76 200 M58 174 Q68 186 84 196 M140 184 Q134 194 124 200', 1.6, DRAPE)
        + lapel('M125 147 L141 157 Q134 182 94 206 L80 197 Q116 178 125 147 Z', 'M133 154 Q124 181 88 202')
        + lapel('M75 147 L59 157 Q66 182 106 206 L120 197 Q84 178 75 147 Z', 'M67 154 Q76 181 112 202')
        + p('M50 208 Q100 222 150 208 V240 H50 Z', '#f8f5ec') + line('M106 214 L118 240', 2.2, INK) + line('M66 219 L62 238 M80 221 L78 238 M134 219 L138 238', 1.6, DRAPE)
        + inside('M53 180 Q46 212 50 240 H150 Q154 212 147 180 Z', P('M44 195 Q100 212 156 195 V208 Q100 225 44 208 Z', BELT, 2.2) + line('M46 199 Q100 216 154 199', 1.5, SHINE) + line('M46 204.5 Q100 221.5 154 204.5', 1.1, '#3b3a45'))
        + line('M54 184 Q45.5 212 50 240 M146 184 Q154.5 212 150 240', 2.4, INK)
        + tail('M95 212 L77 236 L88 243 L104 217 Z', 'M95 217 L82 237') + tail('M105 212 L123 236 L112 243 L96 217 Z', 'M105 217 L118 237')
        + P('M89 203 Q100 199 111 203 L113 216 Q100 221 87 216 Z', BELT, 2.2) + line('M92 206 Q101 208 108 214', 1.6, SHINE) + line('M95 204 L91 215', 1.2, '#3b3a45');
    },
    jersey: () => p(BODY, '#c04a44') + line('M34 176 L22 236 M46 170 L36 236 M166 176 L178 236 M154 170 L164 236', 4, '#ffffff') + P('M77 147 Q100 167 123 147 L130 161 Q100 192 70 161 Z', '#9c3833', 1.8) + line('M100 176 V236', 2.4, '#ffffff'),
    trader: () => p(BODY, '#6d7288') + line('M34 176 L22 236 M166 176 L178 236', 4, '#ffd35c') + P('M77 147 Q100 167 123 147 L130 161 Q100 192 70 161 Z', '#565b70', 1.8) + line('M100 176 V236', 2.4, '#ffd35c'),
    comic: () => p(BODY, '#ffcf3f') + P(V, '#ffffff', 1.6) + P('M75 151 L62 161 L72 192 L99 228 L99 200 Z', '#ffdf7a', 1.6) + P('M125 151 L138 161 L128 192 L101 228 L101 200 Z', '#ffdf7a', 1.6) + [[36, 196], [30, 222], [58, 214], [164, 196], [170, 222], [142, 214]].map(([x, y]) => circ(x, y, 5, '#e2574c')).join('') + P('M100 168 L80 158 V178 Z M100 168 L120 158 V178 Z', '#e2574c', 1.8) + O(100, 168, 4.5, '#ff8a7a', 1.6),
    casual: () => p(BODY, '#58b0b8') + round('#ffffff') + inside(BODY, [188, 206, 224].map((y) => rect(0, y, 200, 7, '#ffffff', 'opacity=".55"')).join('')),
  };

  // ── 頭にのせるもの ──
  const HAT = {
    helmet: () => P('M52 62 C52 22 74 6 100 6 C126 6 148 22 148 62 Z', '#ffd23e') + p('M62 54 C64 30 76 18 88 15 C78 28 74 42 74 56 Z', '#fff3b0') + R(92, 5, 16, 46, '#ffe27a', 7, 2) + P('M42 62 Q100 44 158 62 Q160 72 150 71 Q100 54 50 71 Q40 72 42 62 Z', '#f0b92a') + rect(94, 34, 12, 4, '#3f9c6f') + rect(98, 30, 4, 12, '#3f9c6f') + line('M60 72 Q62 112 78 126 M140 72 Q138 112 122 126', 2.4),
    cap: (c) => P('M54 60 C54 26 74 14 100 14 C126 14 146 26 146 60 Q100 46 54 60 Z', c) + p('M66 48 C68 32 78 24 88 22 C80 32 78 42 78 48 Z', '#ffffff', 'opacity=".35"') + P('M52 60 Q100 42 148 60 Q156 72 146 72 Q100 56 54 72 Q44 72 52 60 Z', dark(c, 0.3)) + O(100, 15, 3.6, dark(c, 0.3), 1.8),
    cook: () => P('M64 54 C34 46 40 14 64 16 C68 -4 92 -6 100 4 C108 -6 132 -4 136 16 C160 14 166 46 136 54 Z', '#ffffff') + line('M78 48 Q76 34 70 26 M100 46 V26 M122 48 Q124 34 130 26', 1.8, '#c9cdd6') + P('M62 46 Q100 36 138 46 V62 Q100 50 62 62 Z', '#f1f3f7'),
    straw: () => P('M64 50 C64 16 80 8 100 8 C120 8 136 16 136 50 Z', '#f7d683') + P('M64 40 Q100 30 136 40 V52 Q100 42 64 52 Z', '#e2574c', 1.8) + P('M18 62 C40 38 160 38 182 62 C152 76 48 76 18 62 Z', '#f0c662') + line('M40 60 q14 -8 30 -10 M160 60 q-14 -8 -30 -10 M80 66 q20 3 40 0', 1.6, '#b98a34'),
    nurse: () => P('M66 40 C70 20 130 20 134 40 L128 50 Q100 40 72 50 Z', '#ffffff') + rect(97, 26, 6, 16, '#e2574c') + rect(92, 31, 16, 6, '#e2574c'),
    scarf: () => P('M54 60 C52 22 78 12 100 12 C122 12 148 22 146 60 Q100 36 54 60 Z', '#ffffff') + [[70, 38], [88, 24], [108, 30], [128, 40], [98, 40]].map(([x, y]) => circ(x, y, 3, '#ff9db0')).join('') + line('M56 56 Q100 34 144 56', 1.6, '#c9cdd6'),
    fedora: () => P('M62 50 C64 14 84 12 100 18 C116 12 136 14 138 50 Z', '#34353f') + P('M62 40 Q100 30 138 40 V52 Q100 42 62 52 Z', '#b3303a', 1.8) + P('M30 60 C54 40 146 40 170 60 C146 72 54 72 30 60 Z', '#2a2b34'),
    mirror: () => line('M55 60 Q100 40 145 60', 7, INK) + line('M55 60 Q100 40 145 60', 4, '#5a6b84') + O(100, 44, 12, '#e6eef4', 2.2) + circ(100, 44, 5, '#a9bccb') + p('M92 40 a10 10 0 0 1 8 -6', 'none', 'stroke="#fff" stroke-width="2.4" stroke-linecap="round"'),
    headset: () => line('M54 86 C48 18 152 18 146 86', 8, INK) + line('M54 86 C48 18 152 18 146 86', 4.4, '#e2574c') + R(44, 76, 15, 27, '#4a4c5a', 6, 2.2) + R(141, 76, 15, 27, '#4a4c5a', 6, 2.2),
    earpiece: () => line('M144 97 C147 114 135 119 132 130 C130 138 131 143 127 149', 3.4, INK) + line('M144 97 C147 114 135 119 132 130 C130 138 131 143 127 149', 1.6, '#e6eaf4') + O(143, 95, 3.4, '#e6eaf4', 1.6),
    stars: () => P('M62 44 Q80 34 98 42 L95 52 Q80 60 66 54 Z', '#ff8ab4', 1.8) + P('M102 42 Q120 34 138 44 L134 54 Q120 60 105 52 Z', '#ff8ab4', 1.8) + p('M70 46 l10 -4 l-6 10 Z M110 44 l10 -4 l-6 10 Z', '#fff', 'opacity=".6"'),
    band: () => line('M54 58 Q100 38 146 58', 10, INK) + line('M54 58 Q100 38 146 58', 6.4, '#ffffff'),
  };

  // ── 持ち物 ── 手の位置を(0,0)として描く
  const steam = (x, y) => line(`M${x} ${y} q5 -6 0 -12 t0 -11 M${x + 10} ${y + 2} q5 -6 0 -12 t0 -11`, 2.6, '#ffffff', 'opacity=".85"');
  const mic = () => `<g transform="rotate(-8)">${P('M-5 18 L-7.6 -30 H7.6 L5 18 Z', '#4a4c5a')}${O(0, -39, 13, '#c9cfdb')}${line('M-10 -44 H10 M-12 -37 H12 M-5 -51 V-29 M5 -51 V-29', 1.2, '#8d97ab')}${line('M-8 -29 H8', 3.6, '#ffd35c')}</g>`;
  const PROP = {
    bag: () => line('M-15 10 V4 Q-15 0 -11 0 H11 Q15 0 15 4 V10', 7, INK) + line('M-15 10 V4 Q-15 0 -11 0 H11 Q15 0 15 4 V10', 3.2, '#6b4326') + R(-31, 10, 60, 38, '#a86f42', 4) + P('M-31 14 Q-31 10 -27 10 H25 Q29 10 29 14 V26 Q-1 38 -31 26 Z', '#bf8250', 1.8) + R(-6, 27, 10, 10, '#ffd35c', 2, 1.6) + line('M-26 43 H24', 1.4, '#7d4f2c', 'stroke-dasharray="3 3"'),
    papers: () => `<g transform="rotate(7 0 -30)">${R(-20, -60, 40, 52, '#ffffff', 1)}</g><g transform="rotate(-5 0 -30)">${R(-22, -60, 40, 52, '#ffffff', 1)}${line('M-16 -50 h22 M-16 -42 h28 M-16 -34 h28 M-16 -26 h18', 2.4, '#9aa5b8')}</g>` + O(9, -20, 7, '#ffffff', 0.1) + circ(8, -20, 7, 'none', 'stroke="#e23a2f" stroke-width="2.4"') + word(8, -16.6, 9, '印', '#e23a2f'),
    graph: () => R(-28, -62, 54, 48, '#ffffff', 3) + R(-21, -34, 9, 14, '#7cb7ff', 0, 1.4) + R(-7, -42, 9, 22, '#6fdc9f', 0, 1.4) + R(7, -50, 9, 30, '#ffb04a', 0, 1.4) + line('M-20 -42 L-4 -50 L4 -47 L18 -58', 3, '#e23a2f') + p('M22 -61 l-9 0 l5 8 Z', '#e23a2f'),
    plate: () => P('M-30 -8 L-24 -36 H24 L30 -8 Z', '#4a2f22') + P('M-24 -13 L-20 -32 H20 L24 -13 Z', '#ffd35c', 1.6) + word(0, -16, 16, '社長', '#4a2f22') + P('M-14 -38 L-18 -58 L-8 -48 L0 -62 L8 -48 L18 -58 L14 -38 Z', '#ffd35c', 1.8) + circ(0, -46, 2.6, '#e23a2f'),
    form: () => R(-22, -62, 44, 54, '#ffffff', 1) + word(0, -48, 10.5, '申請書') + line('M-16 -40 h32 M-16 -33 h32 M-16 -26 h20', 2.2, '#9aa5b8') + circ(11, -20, 6.5, 'none', 'stroke="#e23a2f" stroke-width="2.4"') + circ(11, -20, 2, '#e23a2f') + `<g transform="rotate(24 -20 -14)">${R(-25, -34, 9, 22, '#b3303a', 3, 1.8)}</g>`,
    chart: () => R(-23, -62, 46, 56, '#c98f58', 3) + R(-18, -55, 36, 45, '#ffffff', 1, 1.4) + R(-9, -66, 18, 9, '#c9cfdb', 3, 1.8) + line('M-14 -30 h7 l4 -11 l6 18 l4 -7 h7', 2.6, '#e2574c') + line('M-13 -47 h20 M-13 -18 h24', 2.2, '#9aa5b8'),
    medbag: () => line('M-15 10 V4 Q-15 0 -11 0 H11 Q15 0 15 4 V10', 7, INK) + line('M-15 10 V4 Q-15 0 -11 0 H11 Q15 0 15 4 V10', 3.2, '#8c2f2a') + R(-30, 10, 58, 42, '#e2574c', 6) + O(-1, 31, 14, '#ffffff', 1.8) + rect(-3.8, 21, 5.6, 20, '#e2574c') + rect(-11, 28.2, 20, 5.6, '#e2574c'),
    pill: () => R(-15, -44, 30, 58, '#ff9a3c', 5) + R(-17, -56, 34, 14, '#ffffff', 3) + line('M-11 -52 V-46 M-5 -52 V-46 M1 -52 V-46 M7 -52 V-46 M13 -52 V-46', 1.4, '#c9cfdb') + R(-15, -37, 30, 19, '#ffffff', 0, 1.6) + word(0, -22.6, 13, '薬', '#e23a2f'),
    syringe: () => `<g transform="rotate(8)">${line('M0 -44 V-62', 2.6, '#8d97ab')}${R(-3, -46, 6, 5, '#c9cfdb', 0, 1.6)}${R(-7.5, -42, 15, 46, '#eaf6ff', 2)}${rect(-6, -26, 12, 28, '#8fd0ff')}${line('M-3 -37 h6 M-3 -32 h6 M-3 -27 h6', 1.4, '#6d7f98')}${R(-3, 14, 6, 12, '#c9cfdb', 0, 1.6)}</g>`,
    bear: () => P('M-15 -22 C-22 -20 -30 -16 -32 -9 C-32 -3 -25 -2 -21 -6 L-17 -8 L-19 28 Q0 34 19 28 L17 -8 L21 -6 C25 -2 32 -3 32 -9 C30 -16 22 -20 15 -22 Z', '#e2574c') + O(-29, -7, 5.4, '#d99a60', 2) + O(29, -7, 5.4, '#d99a60', 2) + O(-15, -53, 7.4, '#c98a52') + O(15, -53, 7.4, '#c98a52') + O(0, -39, 20, '#d99a60') + oval(0, -32, 9.4, 7.4, '#fbe3c4') + circ(-7.4, -43, 2.5, INK) + circ(7.4, -43, 2.5, INK) + oval(0, -36, 3.2, 2.4, INK) + line('M0 -34 v3 q-4 3 -6 0 M0 -31 q4 3 6 0', 1.6) + P('M0 -14 L-9 -19 V-9 Z M0 -14 L9 -19 V-9 Z', '#ffd35c', 1.6) + circ(0, 2, 2, '#ffffff') + circ(0, 12, 2, '#ffffff'),
    board: () => R(-30, -60, 58, 46, '#a5703f', 2) + rect(-26, -56, 50, 38, '#3a7a5c') + word(-1, -31, 17, '1+1', '#ffffff') + `<g transform="rotate(30 20 -8)">${R(14, -22, 7, 18, '#ffffff', 2, 1.6)}</g>`,
    laptop: () => R(-29, -58, 56, 40, '#3b4256', 4) + rect(-25, -54, 48, 32, '#14283a') + word(-1, -33, 15, '&lt;/&gt;', '#6fdc9f') + P('M-34 -17 H32 L36 -7 H-38 Z', '#c9cfdb'),
    shovel: () => line('M4 30 L-8 -34', 8, INK) + line('M4 30 L-8 -34', 4.2, '#c98f58') + P('M-23 -34 L-2 -40 C1 -55 -9 -66 -18 -69 C-27 -60 -29 -47 -23 -34 Z', '#c9cfdb') + line('M-16 -43 L-18 -60', 2.2, '#ffffff'),
    wheel: () => circ(-2, -30, 25, 'none', `stroke="${INK}" stroke-width="10"`) + circ(-2, -30, 25, 'none', 'stroke="#4a4c5a" stroke-width="5.6"') + line('M-26 -32 H22 M-2 -28 V-7', 8, INK) + line('M-26 -32 H22 M-2 -28 V-7', 4, '#6d7288') + O(-2, -30, 8, '#c9cfdb', 2) + circ(-2, -30, 3, '#e2574c'),
    wrench: () => `<g transform="rotate(-10)">${P('M-5 26 V-32 C-16 -37 -16 -52 -7 -58 V-44 H7 V-58 C16 -52 16 -37 5 -32 V26 Z', '#c9cfdb') + line('M-1.6 -28 V20', 2.2, '#eef1f6')}</g>`,
    record: () => R(-24, -64, 48, 60, '#c98f58', 3) + R(-19, -57, 38, 48, '#ffffff', 1, 1.4) + R(-9, -68, 18, 9, '#c9cfdb', 3, 1.8) + word(0, -46, 9.5, '介護記録', '#3a2a36') + rect(-13, -42, 26, 28, '#3f8fc4') + circ(-3, -37.4, 2.6, '#ffffff') + line('M-3 -33.6 V-26.6 H4 L7 -19.6 M-3 -30.6 H3', 2.6, '#ffffff') + line('M-6 -28.6 A6.4 6.4 0 1 0 3.6 -21', 2.2, '#ffffff'),
    basket: () => P('M-20 20 V-2 L-14 -8 L-8 -2 V20 Z', '#ffffff', 1.8) + rect(-18, 4, 9, 8, '#7cb7ff') + line('M14 20 L21 -10', 7.4) + line('M14 20 L21 -10', 3.8, '#e9f3d0') + line('M20 -6 L26 -22 M20 -6 L19 -24', 6) + line('M20 -6 L26 -22 M20 -6 L19 -24', 3, '#5fb06a') + line('M-29 20 C-27 4 -12 0 0 0 C12 0 27 4 29 20', 6.4) + line('M-29 20 C-27 4 -12 0 0 0 C12 0 27 4 29 20', 2.8, '#dfe4ec') + P('M-32 18 H32 L26 50 H-26 Z', '#e8604c') + R(-34, 15, 68, 7, '#f0816f', 3, 2) + line('M-20 28 V44 M-10 28 V44 M20 28 V44 M10 28 V44', 3, '#a83a2c') + R(-14, 26, 28, 16, '#ffe45c', 2, 1.8) + word(0, 38.4, 11, '特売', '#c4281c'),
    pan: () => line('M3 22 L-4 -22', 10, INK) + line('M3 22 L-4 -22', 5.8, '#6b4326') + oval(-5, -42, 28, 22, '#4a4c5a', edge()) + oval(-5, -43, 22, 16.4, '#33353f') + P('M-21 -44 C-21 -56 -6 -52 0 -55 C13 -56 15 -44 8 -38 C2 -30 -19 -32 -21 -44 Z', '#ffffff', 1.4) + O(-5, -44, 6.4, '#ffc23e', 1.4) + circ(-7, -46, 1.9, '#fff3b0'),
    money: () => [-38, -19, 0, 19, 38].map((a) => `<g transform="rotate(${a} 0 10)">${R(-11.5, -56, 23, 58, '#bfe3a8', 2, 1.8)}${rect(-8.5, -53, 17, 52, '#a6d38e')}${circ(0, -38, 6.4, '#6fae6a')}${word(0, -34, 10, '￥', '#ffffff')}</g>`).join(''),
    micstar: () => mic() + spark(-20, -52, 0.9, '#ffe45c') + spark(20, -56, 0.7, '#ffe45c') + spark(-22, -18, 0.6, '#ffffff'),
    mic,
    moneybag: () => P('M-13 -21 Q-6 -15 0 -21 Q6 -15 13 -21 L8 2 H-8 Z', '#d9b26a') + P('M-8 6 C-36 16 -34 50 0 51 C34 50 36 16 8 6 Z', '#d9b26a') + line('M-9 6 H9', 5, '#b3303a') + p('M-22 28 Q-20 18 -11 14 Q-15 22 -16 31 Z', '#fff3e0', 'opacity=".5"') + word(0, 40, 25, '￥', '#6b4326'),
    attache: () => line('M-15 10 V4 Q-15 0 -11 0 H11 Q15 0 15 4 V10', 7, INK) + line('M-15 10 V4 Q-15 0 -11 0 H11 Q15 0 15 4 V10', 3.2, '#8d97ab') + R(-31, 10, 60, 40, '#aeb7c6', 4) + line('M-31 25 H29', 2) + R(-20, 21, 8, 8, '#ffd35c', 1, 1.6) + R(10, 21, 8, 8, '#ffd35c', 1, 1.6) + word(-1, 45, 17, '？', '#3a2a36'),
    pad: () => line('M0 -38 C-4 -56 18 -52 10 -68', 3.4) + P('M-20 -38 H18 C32 -38 34 -4 24 -4 C16 -4 14 -14 8 -14 H-10 C-16 -14 -18 -4 -26 -4 C-36 -4 -34 -38 -20 -38 Z', '#6d7288') + line('M-18 -32 v12 M-24 -26 h12', 5, '#ffffff') + circ(12, -30, 3.6, '#e2574c') + circ(20, -23, 3.6, '#ffd35c'),
    crash: () => R(-19, -66, 38, 60, '#2c2f3c', 6) + rect(-15, -59, 30, 45, '#ffffff') + line('M-12 -53 L-6 -47 L-2 -50 L4 -34 L8 -36 L13 -19', 3.4, '#e23a2f') + p('M16 -15 l-8 -1 l6 -7 Z', '#e23a2f') + line('M-12 -20 h8 M-12 -26 h5', 2, '#9aa5b8'),
    bento: () => P('M-8 14 V-2 H4 V14 Z', '#8fd0a0', 1.8) + line('M-21 18 C-21 6 -10 0 -3 0 M21 18 C21 6 10 0 3 0', 7.4) + line('M-21 18 C-21 6 -10 0 -3 0 M21 18 C21 6 10 0 3 0', 3.6, '#ffffff') + P('M-27 16 Q0 24 27 16 L23 52 H-23 Z', '#ffffff') + p('M-25.4 27 Q0 34 25.4 27 L24.8 34 Q0 40 -24.8 34 Z', '#4fae7a') + p('M-24.6 37 Q0 43 24.6 37 L24.2 41 Q0 47 -24.2 41 Z', '#ffb04a') + line('M-14 22 L-16 27 M10 23 L13 28', 1.6, '#c9cdd6'),
    ramen: () => steam(-10, -46) + line('M14 -30 L30 -62 M20 -29 L36 -58', 3, '#a5703f') + oval(-1, -30, 28, 8, '#f7d683', edge()) + line('M-20 -31 q5 -5 10 0 t10 0 t10 0', 2.4, '#fff3b0') + O(-12, -32, 6, '#ffffff', 1.4) + circ(-12, -32, 2.6, '#ff8ab4') + P('M-30 -30 C-28 -6 -14 -2 -1 -2 C12 -2 26 -6 28 -30 C18 -20 -20 -20 -30 -30 Z', '#e2574c') + line('M-24 -18 q23 10 46 0', 2.2, '#ffffff'),
    rose: () => `<g transform="rotate(-15)">${line('M0 14 V-38', 5) + line('M0 14 V-38', 2.4, '#4f9c5a') + P('M0 -24 q-12 -1 -14 -11 q12 -1 14 11', '#6fc07a', 1.6) + P('M-9 -38 Q0 -28 9 -38 L5 -46 H-5 Z', '#4f9c5a', 1.6) + O(0, -50, 12, '#e23a52') + line('M-7 -51 q7 -9 13 -1 q-1 7 -8 5 M-5 -43 q9 3 14 -5', 1.9, '#8f1c30')}</g><g transform="rotate(20)">${line('M0 14 V-32', 4.6) + line('M0 14 V-32', 2, '#eaf6ff') + P('M-9 -62 H9 L7 -40 Q0 -29 -7 -40 Z', '#fff6d6', 1.8) + p('M-7.4 -52 H7.4 L6 -41 Q0 -33 -6 -41 Z', '#ffd35c') + circ(-2, -47, 1.4, '#ffffff') + circ(3, -43, 1.2, '#ffffff')}</g>`,
    whisky: () => P('M-14 18 V-22 Q-14 -32 -6 -35 V-54 H6 V-35 Q14 -32 14 -22 V18 Q0 22 -14 18 Z', '#b5672c') + p('M-10 -20 Q-10 -28 -4 -31 V-20 Z', '#e8a86a', 'opacity=".7"') + R(-7.5, -61, 15, 9, '#4a2f22', 2, 1.8) + R(-14, -30, 28, 15, '#fff6e0', 0, 1.6) + word(0, -18.4, 11, '特級', '#8a3a24') + line('M-6 -44 H6', 2.4, '#ffd35c'),
    scissors: () => `<g transform="rotate(24)">${R(-5, -66, 11, 76, '#3f8f8a', 2, 2)}${line(Array.from({ length: 13 }, (_, i) => `M-1 ${-62 + i * 4} H4.6`).join(' '), 1.5)}</g>` + `<g transform="rotate(-10)">${line('M-9 -42 L4 -18 L1 16 M9 -42 L-4 -18 L-1 16', 7.6) + line('M-9 -42 L4 -18 L1 16 M9 -42 L-4 -18 L-1 16', 4, '#dfe6f2') + circ(-10.5, -50, 8.4, 'none', `stroke="${INK}" stroke-width="7.6"`) + circ(-10.5, -50, 8.4, 'none', 'stroke="#e2574c" stroke-width="4"') + circ(10.5, -50, 8.4, 'none', `stroke="${INK}" stroke-width="7.6"`) + circ(10.5, -50, 8.4, 'none', 'stroke="#e2574c" stroke-width="4"') + O(0, -25, 2.8, '#8d97ab', 1.4)}</g>`,
    hanger: () => line('M0 -4 V9 L-9 15 M0 9 L9 15', 5.4, INK) + line('M0 -4 V9 L-9 15 M0 9 L9 15', 2.4, '#c98f58') + P('M-9 14 C-14 15 -19 17 -23 20 L-29 34 L-19 39 L-15 34 L-13 46 C-17 56 -22 64 -26 74 Q0 81 26 74 C22 64 17 56 13 46 L15 34 L19 39 L29 34 L23 20 C19 17 14 15 9 14 Q0 25 -9 14 Z', '#ff8ab4') + line('M-9 14 Q0 25 9 14', 3, '#ffffff') + R(-14, 43, 28, 5.6, '#ffffff', 2, 1.6) + line('M-9 53 L-14 71 M0 53 V73 M9 53 L14 71', 1.6, '#d85f8c'),
    shirt: () => line('M0 -4 V9 L-9 15 M0 9 L9 15', 5.4, INK) + line('M0 -4 V9 L-9 15 M0 9 L9 15', 2.4, '#c98f58') + P('M-9 14 C-15 15 -21 18 -25 22 L-34 43 L-23 48 L-18 39 V74 Q0 78 18 74 V39 L23 48 L34 43 L25 22 C21 18 15 15 9 14 L0 22 Z', '#7fb0dc') + line('M0 24 V75', 1.8) + [34, 46, 58, 69].map((y) => circ(3.6, y, 1.4, INK)).join('') + R(6, 38, 9, 10, '#96c1e6', 1, 1.4) + P('M-9 13 L-13 20 L-4 29 L0 22 Z M9 13 L13 20 L4 29 L0 22 Z', '#ffffff', 1.6),
    scales: () => line('M0 18 V-58 M-26 -48 Q0 -60 26 -48', 6.4, INK) + line('M0 18 V-58 M-26 -48 Q0 -60 26 -48', 3, '#ffd35c') + line('M-24 -48 L-33 -26 M-24 -48 L-15 -26 M24 -48 L15 -26 M24 -48 L33 -26', 1.8) + P('M-35 -26 H-13 Q-15 -15 -24 -15 Q-33 -15 -35 -26 Z', '#ffd35c') + P('M13 -26 H35 Q33 -15 24 -15 Q15 -15 13 -26 Z', '#ffd35c') + O(0, -60, 4.6, '#ffd35c', 1.8),
    play: () => R(-29, -60, 56, 48, '#dfe6f2', 5) + R(-23, -53, 44, 34, '#e23a2f', 8, 1.8) + p('M-8 -46 L9 -36 L-8 -26 Z', '#ffffff') + spark(24, -58, 0.8, '#ffffff'),
    daikon: () => P('M-6 -40 C-22 -64 -30 -58 -20 -44 C-12 -72 0 -72 0 -46 C10 -66 24 -58 8 -40 Z', '#5fb06a') + P('M-13 -40 C-17 -14 -8 16 1 34 C8 16 17 -14 13 -40 C5 -46 -5 -46 -13 -40 Z', '#ffffff') + line('M-9 -30 h7 M3 -24 h7', 1.8, '#c9cdd6'),
    harisen: () => P('M0 6 L-30 -48 L-20 -46 L-17 -57 L-8 -53 L-1 -64 L5 -54 L15 -58 L17 -47 L28 -48 Z', '#ffffff') + line('M0 4 L-20 -46 M0 4 L-8 -53 M0 4 L5 -54 M0 4 L17 -47', 1.8, '#b9c2d3') + P('M-6 -10 H6 L4 26 H-4 Z', '#e2574c', 1.8),
    tea: () => steam(-6, -34) + P('M-17 -28 H17 L14 15 Q0 20 -14 15 Z', '#7fae8a') + oval(0, -28, 17, 4.8, '#c9dc8a', edge()) + line('M-15 -20 Q0 -14 15 -20', 2.6, '#ffffff'),
    shears: () => line('M-4 -30 L-18 -66 M4 -30 L16 -66', 9, INK) + line('M-4 -30 L-18 -66 M4 -30 L16 -66', 5.2, '#dfe6f2') + line('M-4 -30 L8 22 M4 -30 L-8 22', 9.4, INK) + line('M-4 -30 L8 22 M4 -30 L-8 22', 5.4, '#e2574c') + O(0, -30, 3.8, '#c9cfdb', 1.6) + P('M12 -58 q10 -10 14 0 q-4 10 -14 0', '#6fc07a', 1.6),
    sign: () => line('M-24 24 L0 0 L24 24', 5) + line('M-24 24 L0 0 L24 24', 2, '#c98f58') + R(-33, 23, 64, 30, '#c98f58', 3) + rect(-29, 27, 56, 22, '#e0ae78') + word(-1, 44, 17, '営業中', '#4a2f22'),
    keys: () => circ(0, 13, 12, 'none', `stroke="${INK}" stroke-width="7"`) + circ(0, 13, 12, 'none', 'stroke="#c9cfdb" stroke-width="3.4"') + [[-13, 24], [13, -24], [0, 0]].map(([x, a], i) => { const c = ['#ffd35c', '#e8a25c', '#dfe6f2'][i]; return `<g transform="translate(${x} 22) rotate(${a})">${P('M-3 10 H3 V34 H9.6 V28.6 H3 M3 25 H8', c, 1.8)}${O(0, 5, 8, c)}${circ(0, 3.4, 2.6, INK)}</g>`; }).join(''),
    ehon: () => P('M-1 -16 C-10 -24 -22 -24 -32 -19 V-54 C-22 -59 -10 -58 -1 -50 C8 -58 20 -59 30 -54 V-19 C20 -24 8 -24 -1 -16 Z', '#ffffff') + line('M-1 -50 V-16', 1.8) + circ(-17, -42, 6, '#ffb04a') + p('M-27 -28 q10 -9 20 0 Z', '#6fc07a') + p('M10 -30 C2 -38 4 -46 9 -46 C12 -46 14 -42 14 -42 C14 -42 16 -46 20 -46 C26 -46 26 -36 14 -28 Z', '#ff8a8a'),
  };

  // ── 手 ── 指や手のひらを太い線で組み立て、まとめて1本の輪郭で囲む。(0,0)が、にぎる位置
  const flesh = (parts, sk) => parts.map(([d, w]) => line(d, w + 4.6)).join('') + parts.map(([d, w]) => line(d, w, sk)).join('');
  const crease = (sk, d, w) => line(d, w || 1.7, mix(sk, '#7a3b34', 0.62));
  const nail = (sk, x, y, a) => `<rect x="-2.3" y="-3" width="4.6" height="5.6" rx="2.2" fill="${mix(sk, '#fff1ec', 0.65)}" transform="translate(${x} ${y}) rotate(${a})"/>`;
  // [物のうしろ, 物のまえ]
  const HAND = {
    // 縦の棒をにぎる：4本の指が前から回り、親指が上からおさえる
    grip: (sk) => [flesh([['M0 14 V10', 15], ['M0 5 V-5', 21]], sk),
      flesh([['M-10 -11 H9', 7.6], ['M-11 -3.6 H11', 7.6], ['M-10.6 3.8 H10', 7.6], ['M-9 11 H7', 7]], sk) + p('M-15 -13 Q-11 0 -13 13 L-8 14 Q-9 0 -10 -14 Z', mix(sk, '#d0705c', 0.25)) + crease(sk, 'M-7 -7.3 H12 M-8 0.1 H13 M-7 7.4 H12') + flesh([['M-5 -18.5 Q6 -20 10 -13', 7.4]], sk) + nail(sk, 9.2, -14, 145)],
    // 横の持ち手をにぎる：指が上からかぶさる
    carry: (sk, len) => [flesh([[`M0 ${len} V8`, 15], ['M-3 1 H3', 21]], sk),
      flesh([['M-11 -6 V5', 7.4], ['M-3.7 -7.4 V7', 7.4], ['M3.6 -7.4 V6.6', 7.4], ['M10.8 -6 V4.6', 7]], sk) + crease(sk, 'M-7.3 -5 V8 M0 -6 V9.4 M7.2 -5 V8') + flesh([['M16 -5 Q18.5 3 12 8.4', 7]], sk) + nail(sk, 12.6, 7.4, 230)],
    // 板や紙をはさむ：指はうしろ、親指がまえ
    pinch: (sk) => [flesh([['M-8 2 V-9', 7.4], ['M0 2 V-12', 7.4], ['M8 2 V-10', 7.4]], sk),
      flesh([['M1 15 V13', 15], ['M-3 11 H8', 14], ['M-9 9 Q-10 0 -4 -9', 8]], sk) + crease(sk, 'M-3 5.6 Q-1.6 11 -5 15 M5 7 V13 M11 7.4 V12.4') + nail(sk, -4.2, -8.6, 26)],
    // 手のひらにのせる
    palm: (sk) => ['', flesh([['M1 15 V14', 15], ['M-12 8.5 H11', 12], ['M-13 7 Q-23 6.5 -27 -1', 7.4], ['M11 8 Q20 6 21.5 -3.5', 7.6]], sk) + crease(sk, 'M-20 9.6 Q-13 10.6 -8 8.6 M-22 5.2 Q-15 6.8 -10 5.4 M9 13 Q14 12 16 8.6') + nail(sk, 21.4, -3.4, 4)],
    // 指人形：手は中に入っている
    puppet: () => ['', ''],
  };
  // 持ち物ごとの [持ち方, 物のずれx, 物のずれy, 手の上下]。書いていない物は、棒のようににぎる
  const HOLD = {
    bag: ['carry', 0, 0, -16], medbag: ['carry', 0, 0, -18], attache: ['carry', 0, 0, -16], basket: ['carry', 0, 0, -18], bento: ['carry', 0, 0, -20], hanger: ['carry', 0, 0, -26], shirt: ['carry', 0, 0, -26], keys: ['carry', 0, 0, -26], sign: ['carry', 0, 0, -20], moneybag: ['carry', 0, 0, -16], wheel: ['carry', 2, 5, 2],
    papers: ['pinch', 1, 10], graph: ['pinch', 1, 14], plate: ['palm', 0, 8], form: ['pinch', 0, 8], chart: ['pinch', 0, 7], record: ['pinch', 0, 7], board: ['pinch', 1, 14], crash: ['pinch', 0, 7], play: ['pinch', 1, 13], ehon: ['pinch', 1, 17], pad: ['pinch', 0, 8],
    laptop: ['palm', 0, 9], ramen: ['palm', 0, 3], bear: ['puppet', 0, 6], pill: ['grip', 0, -12, 4], whisky: ['grip', 0, -14, 4], tea: ['grip', 0, -10, 4], daikon: ['grip', 0, -6, 2], mic: ['grip', 0, 6], micstar: ['grip', 0, 6],
  };

  // 職業ごとの [服, 持ち物, 頭, そのほか]
  const JOB = {
    office: ['navy', 'bag'], chief: ['grey', 'papers'], board: ['black', 'graph'], ceo: ['rich', 'plate'], gov: ['brown', 'form'],
    doctor: ['doctor', 'chart', 'mirror'], clinic: ['doctor', 'medbag', 'mirror'], nurse: ['nurse', 'syringe', 'nurse'], pharm: ['pharm', 'pill'],
    nursery: ['nursery', 'bear'], teacher: ['grey', 'board'], it: ['hoodie', 'laptop', 'headset'], build: ['build', 'shovel', 'helmet'], truck: ['truck', 'wheel', 'cap:#3f7883'], factory: ['factory', 'wrench', 'cap:#7f8ea2'],
    care: ['care', 'record'], part: ['part', 'basket', 'scarf'], house: ['house', 'pan'], dubai: ['dubai', 'money', '', 'shades'], talent: ['talent', 'micstar', 'stars'], gang: ['gang', 'moneybag', 'fedora', 'shades'],
    none: ['jersey', 'pad'], freeter: ['conbini', 'bento'], cook: ['cook', 'ramen', 'cook'], host: ['host', 'rose', '', 'blond'], snack: ['snack', 'whisky', '', 'updo'], hair: ['salon', 'scissors'], apparel: ['apparel', 'hanger'],
    lawyer: ['law', 'scales'], tube: ['tube', 'play', 'headset'], farm: ['farm', 'daikon', 'straw'], diet: ['diet', 'mic'], trader: ['trader', 'crash'], under: ['under', 'attache', 'earpiece', 'shades'], comic: ['comic', 'harisen'], judo: ['judo', '', '', 'black'], carepart: ['care', 'record'],
    pension: ['knit', 'tea'], silver: ['factory', 'shears', 'cap:#5f9a62'], shop: ['shop', 'sign'], exteacher: ['brown', 'board'], land: ['knit', 'keys'], staff: ['staff', 'ehon'],
  };
  // 男性のときだけ変える組み合わせ(服の色は WEAR の第2引数で変わる)
  const JOB_M = { nurse: ['nurse', 'syringe'], part: ['part', 'basket', 'cap:#c8483a'], talent: ['talent', 'micstar'], apparel: ['apparel', 'shirt'], house: ['house', 'pan', 'band'] };
  Art.jobs = Object.keys(JOB);
  const SHARP = ['shovel', 'wrench', 'scissors', 'shears', 'syringe', 'harisen', 'pan']; // 怒りの表情のときは持たせない

  // ── 髪 ──
  // back=頭のうしろ / d=前がわ / flow=毛の流れ / halo=つやの範囲(角度) / side=刈り上げ
  // 女性の横の髪は前がわにまとめて描く。うしろと前で輪郭が二重になると、フードに見えるため
  const TUFT = 'M61 90 C57 93 52 91 50 86 C45 84 43 78 46 73 C43 68 45 61 50 59 C51 53 57 50 62 52 C60 58 60 64 60 70 C61 77 62 84 61 90 Z';
  const STYLE = {
    // 七三
    m0: { d: 'M57 93 C49 77 46 53 56 36 C66 19 86 10 107 11 C132 12 150 29 150 55 C151 70 148 83 143 93 C142 81 140 71 134 61 C131 63 126 63 121 59 C118 62 111 61 106 56 C101 57 91 52 80 40 C79 50 73 57 66 61 C62 69 60 81 57 93 Z',
      flow: ['M80 40 C90 25 112 20 136 33', 'M80 40 C97 32 122 36 142 54', 'M82 42 C96 46 111 51 121 58', 'M78 39 C70 39 61 46 55 60', 'M80 38 C78 27 86 18 98 14'], halo: [-104, -52] },
    // 無造作
    m1: { d: 'M57 94 C50 83 47 69 49 57 C45 57 41 54 39 50 C44 50 48 47 49 43 C46 39 46 33 48 28 C53 31 58 31 61 28 C65 20 73 14 81 13 C82 8 87 4 93 3 C92 7 94 10 98 10 C107 6 119 7 127 13 C132 10 138 10 143 13 C140 16 140 20 142 24 C147 29 150 35 150 42 C154 42 158 45 160 49 C156 50 153 53 152 57 C153 71 150 84 143 94 C143 82 141 73 136 64 C133 70 128 74 122 76 C124 70 123 64 120 58 C116 66 110 71 102 73 C104 67 103 61 100 56 C95 64 88 69 79 71 C81 66 81 61 79 56 C73 61 67 67 64 75 C61 82 59 88 57 94 Z',
      flow: ['M100 14 C86 20 78 36 79 55', 'M103 14 C98 26 97 42 100 56', 'M108 14 C116 26 121 42 120 58', 'M114 15 C130 24 137 44 136 63', 'M92 15 C74 24 62 42 63 66', 'M82 17 C66 24 56 38 54 56', 'M124 18 C140 28 147 42 147 58'], halo: [-138, -88] },
    // 短髪(横は刈り上げ)
    m2: { side: 'M57 92 C50 76 49 56 56 40 L68 44 C63 58 61 75 57 92 Z', d: 'M55 55 C51 47 51 38 56 30 C62 19 74 13 84 13 C92 8 108 7 116 12 C130 13 140 20 144 30 C149 37 149 46 145 55 C142 51 139 48 135 47 L132 50 C130 47 127 45 123 45 L120 48 C116 45 112 44 107 44 L105 47 C101 44 96 44 91 45 L88 48 C84 45 80 46 76 47 L73 51 C68 48 60 50 55 55 Z',
      flow: ['M87 47 C84 36 84 26 88 16', 'M99 47 C98 36 98 24 101 12', 'M111 47 C113 36 114 26 112 14', 'M123 47 C127 38 128 28 124 18', 'M76 47 C71 39 70 30 74 21', 'M134 47 C139 40 140 34 137 27', 'M65 49 C60 42 60 36 62 30'], halo: [-132, -84] },
    // オールバック
    m4: { d: 'M57 93 C47 73 46 44 61 27 C72 14 88 10 102 10 C127 10 147 25 151 50 C152 68 149 82 143 93 C142 78 139 64 130 53 C121 45 109 44 100 50 C91 44 79 45 70 53 C61 64 59 78 57 93 Z',
      flow: ['M100 49 C99 36 95 23 89 13', 'M111 46 C112 34 110 21 105 11', 'M123 48 C126 36 124 24 118 13', 'M88 46 C85 34 80 25 74 19', 'M133 57 C139 46 139 34 134 24', 'M68 55 C60 46 60 36 64 28', 'M139 68 C146 56 147 48 146 42', 'M61 68 C54 58 53 50 54 44'], halo: [-136, -72] },
    // 横だけ残る
    m3: { tuft: TUFT, d: '', flow: [], bald: 1 },
    // 薄い髪(地肌が見える)
    thin: { tuft: 'M58 92 C50 80 47 62 53 48 C58 38 66 32 73 31 C67 39 65 48 65 57 C62 67 61 80 58 92 Z', d: '', flow: [], bald: 1, comb: [[68, 40, 92, 14, 136, 38, 6], [66, 45, 92, 22, 138, 46, 5.4], [66, 51, 94, 31, 137, 54, 4.6], [70, 36, 94, 8, 130, 29, 5]] },
    // ボブ
    f0: { back: 'M54 70 H146 L142 134 Q100 146 58 134 Z', d: 'M70 137 C58 143 45 138 43 123 C38 98 40 62 50 41 C59 21 79 10 101 10 C124 10 142 21 151 41 C161 62 162 98 157 123 C155 138 142 143 130 137 C138 124 143 106 142 84 C139 71 134 60 127 49 C123 57 117 62 108 66 C109 63 110 60 110 57 C101 66 88 71 73 72 C76 69 77 66 77 63 C69 69 63 76 59 85 C57 106 62 124 70 137 Z',
      flow: ['M127 48 C116 28 92 24 68 44', 'M127 48 C112 42 88 46 66 68', 'M126 46 C112 34 84 34 56 66', 'M129 48 C142 58 150 80 149 116', 'M128 45 C144 50 154 74 154 104', 'M54 62 C47 82 48 108 54 130', 'M61 78 C52 94 54 116 62 134', 'M146 88 C148 108 144 124 138 135'], halo: [-140, -86] },
    // ロング
    f1: { back: 'M54 60 H146 L148 176 Q100 190 52 176 Z', d: 'M62 178 C58 186 51 189 46 188 C47 185 47 182 46 179 C41 181 37 178 35 174 C39 150 35 92 49 44 C58 21 79 10 100 10 C121 10 142 21 151 44 C165 92 161 150 165 174 C163 178 159 181 154 179 C153 182 153 185 154 188 C149 189 142 186 138 178 C146 150 147 118 142 88 C137 66 123 47 98 35 C78 45 63 65 58 88 C53 118 54 150 62 178 Z',
      flow: ['M98 34 C74 38 56 60 50 100', 'M98 34 C80 32 58 48 50 74', 'M98 34 C122 38 144 60 150 100', 'M98 34 C116 28 140 44 150 72', 'M50 104 C46 130 48 156 52 180', 'M43 96 C40 122 42 150 41 172', 'M150 104 C154 130 152 156 148 180', 'M157 96 C160 122 158 150 159 172', 'M98 33 C97 24 98 17 100 12'], halo: [-144, -100] },
    // おだんご
    f2: { bun: 1, d: 'M58 104 C55 101 54 96 55 91 C46 74 45 46 59 29 C70 16 85 10 101 10 C118 10 132 16 142 29 C155 46 154 74 145 91 C146 96 145 101 142 104 C142 86 139 69 128 53 C117 60 100 60 84 48 C74 56 64 68 61 82 C59 90 59 97 58 104 Z',
      flow: ['M84 47 C88 34 93 22 98 12', 'M86 49 C100 42 108 28 107 12', 'M96 55 C116 48 122 32 117 15', 'M114 57 C132 50 136 36 130 22', 'M128 53 C142 52 147 44 144 34', 'M80 50 C74 40 78 24 88 14', 'M70 60 C60 50 62 34 72 22', 'M60 80 C51 66 52 50 58 38'], halo: [-140, -88] },
    // ポニーテール
    f3: { tail: 'M130 28 C141 12 161 15 167 38 C174 66 172 102 163 130 C161 136 158 141 154 145 C154 139 153 135 150 131 C148 135 145 138 141 139 C149 112 152 82 138 52 Z', d: 'M57 106 C54 100 54 95 55 90 C45 73 45 46 58 29 C69 16 85 10 101 10 C119 10 134 17 143 31 C154 47 153 74 145 90 C146 95 146 100 143 106 C143 90 141 76 135 62 C131 67 126 70 120 71 C122 66 121 61 119 56 C113 64 106 69 97 70 C99 65 99 61 97 56 C91 63 84 67 75 69 C77 64 77 60 76 56 C68 65 62 76 60 88 C59 94 58 100 57 106 Z',
      flow: ['M132 30 C112 18 86 26 76 55', 'M132 31 C116 28 100 38 97 55', 'M133 33 C124 36 118 44 119 55', 'M134 34 C132 42 133 52 135 61', 'M130 27 C104 10 66 26 57 66', 'M137 35 C146 46 148 60 146 78'], halo: [-142, -92] },
    // 白髪のパーマ
    perm: { curl: 1, d: 'M57 93 C46 94 38 84 42 74 C34 67 36 54 45 50 C41 38 50 26 62 27 C66 14 82 8 95 14 C106 6 124 9 130 20 C144 18 156 30 153 43 C163 48 165 62 157 69 C162 80 155 93 143 93 C143 82 141 73 135 64 C129 69 122 68 118 63 C112 69 104 69 99 63 C94 69 86 69 81 63 C76 68 69 69 65 65 C61 74 58 83 57 93 Z', flow: [], halo: [-138, -96] },
    // とても多い髪
    bush: { curl: 2, d: 'M56 106 C43 108 33 98 36 86 C24 80 23 64 33 57 C26 44 34 29 48 29 C50 14 66 5 80 9 C89 -3 109 -4 119 6 C133 0 149 9 152 23 C166 24 174 39 167 51 C178 58 177 75 166 82 C169 95 158 108 144 106 C144 92 142 80 137 69 C132 76 125 77 120 73 C115 79 107 79 102 74 C97 79 89 79 84 74 C78 79 70 78 65 71 C60 82 57 94 56 106 Z', flow: [], halo: [-138, -92] },
  };
  // 根元が太く、先が細い毛の流れ
  const strand = (d, c) => { const n = d.match(/-?[\d.]+/g).map(Number); return p(`M${n[0]} ${n[1]} C${n[2]} ${n[3]} ${n[4]} ${n[5]} ${n[6]} ${n[7]} C${n[4] + 2.6} ${n[5] + 1.2} ${n[2] + 2.6} ${n[3] + 1.2} ${n[0]} ${n[1]} Z`, c); };
  // つや。頭の丸みに沿った、両端の細い三日月を2本
  function halo([a0, a1], c, cx, cy, rx, ry) {
    const at2 = (a, k) => { const t = a * Math.PI / 180; return `${(cx + Math.cos(t) * rx * k).toFixed(1)} ${(cy + Math.sin(t) * ry * k).toFixed(1)}`; };
    const moon = (b0, b1, k, w) => { const n = 8, up = [], low = []; for (let i = 0; i <= n; i++) { const a = b0 + (b1 - b0) * i / n; up.push(at2(a, k)); low.unshift(at2(a, k - w * Math.sin(Math.PI * i / n))); } return p('M' + up.concat(low).join(' L') + ' Z', lite(c, 0.4), 'opacity=".6"'); };
    return moon(a0, a1, 0.92, 0.1) + moon(a0 + (a1 - a0) * 0.12, a0 + (a1 - a0) * 0.62, 0.76, 0.05);
  }
  const mirror = (body) => `<g transform="matrix(-1 0 0 1 200 0)">${body}</g>`;
  const curls = (big) => (big ? [[50, 48], [66, 28], [92, 20], [120, 22], [146, 40], [156, 66], [46, 74], [154, 90], [50, 94], [74, 52], [100, 46], [128, 52]] : [[56, 48], [72, 32], [96, 26], [122, 32], [142, 48], [148, 72], [54, 72], [84, 50], [112, 50]]);
  const hairBack = (F, c) => {
    const s = STYLE[F], b = dark(c, 0.28), pin = '#e2574c';
    return (s.back ? P(s.back, b, 2.6) : '')
      + (s.bun ? O(100, 9, 15.5, c, 2.6) + line('M90 14 C88 2 106 -4 110 7 C112 15 101 18 98 11', 1.8, dark(c, 0.42)) + p('M89 5 Q93 -2 101 -2 Q95 1 92 8 Z', lite(c, 0.36), 'opacity=".7"') : '')
      + (s.tail ? P(s.tail, c, 2.6) + inside(s.tail, ['M138 34 C158 36 164 78 154 140', 'M142 26 C164 32 170 74 162 122', 'M138 42 C152 58 157 96 146 136'].map((d) => strand(d, dark(c, 0.4))).join('') + p('M152 25 C162 33 165 49 165 65 C160 53 157 41 148 31 Z', lite(c, 0.36), 'opacity=".6"')) + p(s.tail, 'none', edge(2.6)) + R(-6, -8, 12, 17, pin, 5, 2.2).replace('/>', ' transform="translate(137 34) rotate(-38)"/>') : '');
  };
  function hairFront(F, c) {
    const s = STYLE[F], deep = dark(c, 0.42);
    let out = '';
    if (s.side) { const fade = mix(c, '#c79a80', 0.3), one = P(s.side, fade, 2.2) + inside(s.side, [50, 56, 62, 68, 74, 80].map((y) => line(`M52 ${y} l12 -3`, 1, dark(c, 0.2), 'opacity=".5"')).join('')); out += one + mirror(one); }
    if (s.tuft) {
      const one = P(s.tuft, c, 2.4) + inside(s.tuft, ['M60 56 C52 62 51 70 53 78', 'M61 66 C56 72 55 80 57 88', 'M62 40 C54 50 52 62 54 74'].map((d) => strand(d, deep)).join('')) + p(s.tuft, 'none', edge(2.4));
      out += p('M72 44 Q80 35 93 34 Q83 39 77 48 Z', '#ffffff', 'opacity=".55"') + one + mirror(one);
    }
    if (s.comb) out += s.comb.map(([x1, y1, cx, cy, x2, y2, w]) => P(`M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2} Q${cx} ${cy + w * 2} ${x1} ${y1 + w} Z`, c, 1.6)).join('');
    if (s.d) out += P(s.d, c, 2.6) + inside(s.d, p('M0 -20 H200 V240 H0 Z', lin(0, 44, 0, 112, [[0, dark(c, 0.34), 0], [1, dark(c, 0.34), 0.6]])) + s.flow.map((d) => strand(d, deep)).join('')
      + (s.curl ? curls(s.curl === 2).map(([x, y], i) => line(i % 2 ? `M${x - 6} ${y + 3} q1 -9 8 -7 q5 3 0 7` : `M${x + 6} ${y + 3} q-1 -9 -8 -7 q-5 3 0 7`, 1.8, dark(c, 0.36))).join('') : '')
      + halo(s.halo, c, 100, 76, 43, 57)) + p(s.d, 'none', edge(2.6));
    return out;
  }

  // ── 顔 ──
  const HEAD = 'M57 78 C55 44 76 30 100 30 C124 30 145 44 143 78 C143 104 126 132 100 132 C74 132 57 104 57 78 Z';
  const HEAD_M = 'M57 78 C55 44 76 30 100 30 C124 30 145 44 143 78 C143 97 140 111 131 120 C122 130 111 133 100 133 C89 133 78 130 69 120 C60 111 57 97 57 78 Z'; // あごの張った輪郭
  function eyes(o) {
    const fem = o.sex === 'f', z = (o.big || 1) * (o.sex === 'm' ? 0.8 : 1), y = 88 + (o.gaze || 0);
    const one = (x, d) => oval(x, y, 5.4 * z, 7.4 * z, INK) + inside(`M${x - 5.4 * z} ${y} a${5.4 * z} ${7.4 * z} 0 1 0 ${10.8 * z} 0 a${5.4 * z} ${7.4 * z} 0 1 0 ${-10.8 * z} 0`, oval(x, y + 5 * z, 4.4 * z, 4 * z, '#8a5a48')) + oval(x + 1.6 * z, y - 2.8 * z, 2.1 * z, 2.6 * z, '#ffffff') + circ(x - 1.8 * z, y + 3 * z, 1.1 * z, '#ffffff', 'opacity=".85"')
      + (fem ? line(`M${x - d * 6 * z} ${y - 6.4 * z} Q${x} ${y - 10 * z} ${x + d * 7.4 * z} ${y - 4.6 * z} l${d * 2.8} -2`, 2.6) : line(`M${x - 6 * z} ${y - 6 * z} Q${x} ${y - 9.4 * z} ${x + 6 * z} ${y - 6 * z}`, 2.4));
    return one(80, -1) + one(120, 1);
  }
  function face(o) {
    const sk = o.skin, shade = mix(sk, '#d0705c', 0.42), y = 88, brow = o.old ? '#b3aea9' : dark(o.hairColor, 0.15);
    const nose = line('M99 97 q3.4 3.6 -1.6 5', 2.4, mix(sk, '#a84c3c', 0.55));
    const blush = (a) => o.sex === 'm' ? '' : oval(69, 104, 8, 5.4, '#ff8f84', `opacity="${a}"`) + oval(131, 104, 8, 5.4, '#ff8f84', `opacity="${a}"`);
    const man = o.sex === 'm', bw = man ? 5.6 : 3.6; // 男性は、眉を太く、目を小さく、頬の赤みをなくす
    const brows = (l, r) => line(l, bw, brow) + line(r, bw, brow);
    const calm = brows('M70 73 Q79 68 89 71', 'M111 71 Q121 68 130 73');
    let f;
    if (o.tag === 'violence') f = brows('M68 72 L91 82', 'M132 72 L109 82') + line('M71 90 H88 M112 90 H129', 4) + nose + line('M88 118 Q100 110 112 118', 3.2);
    else if (o.tag === 'neglect') f = calm + line(`M71 ${y + 2} Q80 ${y + 8} 89 ${y + 2} M111 ${y + 2} Q120 ${y + 8} 129 ${y + 2}`, 3.4) + nose + line('M94 115 H106', 3);
    else if (o.rank === 'X') f = brows('M69 75 Q79 72 88 77', 'M112 77 Q121 72 131 75') + eyes({ sex: 'm', big: 0.82 }) + p('M70 78 H91 V85 H70 Z M109 78 H130 V85 H109 Z', sk) + line('M71 85 H89 M111 85 H129', 2.8) + line('M73 98 q7 4 14 0 M113 98 q7 4 14 0', 2.2, mix(sk, '#7a4a78', 0.5)) + nose + line('M90 118 Q100 113 110 118', 3);
    else if (o.rank === 'SSR') f = blush(0.6) + calm + line(`M70 ${y + 2} Q80 ${y - 11} 90 ${y + 2} M110 ${y + 2} Q120 ${y - 11} 130 ${y + 2}`, 4) + nose + P('M83 107 Q100 112 117 107 Q115 127 100 127 Q85 127 83 107 Z', '#a8403c', 2.2) + p('M86 109.6 Q100 113.6 114 109.6 L113 114 Q100 117.6 87 114 Z', '#ffffff') + oval(100, 123, 7, 3.4, '#ff8f84');
    else if (o.rank === 'SR') f = blush(0.5) + calm + eyes(o) + nose + line('M87 110 Q100 122 113 110', 3.2);
    else if (o.rank === 'R') f = blush(0.25) + brows('M70 74 Q79 71 89 74', 'M111 74 Q121 71 130 74') + eyes(o) + nose + line('M91 114 Q100 117 109 114', 3);
    else f = brows('M69 71 L89 76', 'M131 71 L111 76') + eyes(Object.assign({}, o, { big: 0.9 })) + nose + line('M89 117 Q100 110 111 117', 3.2) + p('M134 98 q6 8 0 11 q-6 -3 0 -11', '#8fd0ff', edge(1.6));
    const look = o.look || {}, hairy = man && o.rank !== 'SSR' ? (o.old ? [0, 3, 3][look.tone || 0] : [0, 1, 0, 2, 1][((look.hair || 0) * 2 + (look.tone || 0) + (look.skin || 0)) % 5]) : 0; // 1=無精ひげ 2=あごひげ 3=口ひげ
    const beard = hairy === 1 ? [[78, 117], [84, 123], [91, 127], [100, 129], [109, 127], [116, 123], [122, 117], [87, 118], [113, 118], [95, 123], [105, 123]].map(([x, yy]) => circ(x, yy, 1.1, dark(o.hairColor, 0.1), 'opacity=".55"')).join('') : hairy === 2 ? P('M91 124 Q100 121 109 124 Q108 134 100 135 Q92 134 91 124 Z', o.hairColor, 1.4) : hairy === 3 ? P('M100 106 C94 103 86 105 83 111 C90 112 96 111 100 109 C104 111 110 112 117 111 C114 105 106 103 100 106 Z', '#e6e3df', 1.4) : '';
    const old = o.old ? line('M88 53 Q100 50 112 53 M91 59 Q100 57 109 59', 1.8, shade) + line('M66 96 q-4 2 -5 5 M134 96 q4 2 5 5 M84 108 q-4 4 -3 8 M116 108 q4 4 3 8', 1.8, shade) : '';
    const lens = o.shades ? P('M62 78 H97 L94 95 Q80 103 67 95 Z', '#2a2b34') + P('M103 78 H138 L133 95 Q120 103 106 95 Z', '#2a2b34') + line('M96 81 H104', 4) + p('M69 82 l9 0 l-7 9 Z M110 82 l9 0 l-7 9 Z', '#ffffff', 'opacity=".4"')
      : o.glasses ? R(64, 77, 31, 24, '#ffffff', 9, 3).replace('fill="#ffffff"', 'fill="#ffffff" fill-opacity=".18"') + R(105, 77, 31, 24, '#ffffff', 9, 3).replace('fill="#ffffff"', 'fill="#ffffff" fill-opacity=".18"') + line('M95 86 Q100 83 105 86', 3) : '';
    return old + f + beard + lens;
  }

  const SHORT = ['nurse', 'care', 'conbini', 'staff', 'snack']; // 半そで
  const SUIT = ['navy', 'grey', 'black', 'brown', 'law', 'rich', 'dubai', 'under', 'diet', 'doctor', 'pharm'];
  // 首。下へ広がる形にして、襟(78〜122)のすぐ内側に収める。襟ぐりを変えたら、ここも合わせる
  const NECKS = [['M86 116 V134 C86 142 82 148 72 154 Q100 176 128 154 C118 148 114 142 114 134 V116 Z', 'M87.4 124 Q100 142 112.6 124 V137 Q100 151 87.4 137 Z'], ['M81 114 V138 C81 144 79 149 72 154 Q100 176 128 154 C121 149 119 144 119 138 V114 Z', 'M82.4 122 Q100 142 117.6 122 V138 Q100 152 82.4 138 Z']];
  const neckArt = (male, skin, shade) => P(NECKS[+male][0], skin, 2.4) + p(NECKS[+male][1], shade);
  const BARE = ['judo', 'gang', 'host', 'talent', 'nurse', 'snack']; // 胸元が開いた服。首と胸の間に線を入れない
  // 漫画の怒りマーク
  const ANGER = [0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${line('M-4.6 -14 Q-4.6 -4.6 -14 -4.6', 8.4, INK)}</g>`).join('') + [0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">${line('M-4.6 -14 Q-4.6 -4.6 -14 -4.6', 4.6, '#ff3b30')}</g>`).join('');
  // 1人ぶん(幅200 × 高さ232)。持ち物は、絵の左側の手に持つ
  function person(o) {
    const male = o.sex === 'm', skull = male ? HEAD_M : HEAD;
    const [wear, prop, hat, extra] = (male && JOB_M[o.job]) || JOB[o.job] || ['casual'];
    const skin = SKIN[o.look.skin || 0], fem = o.sex === 'f', style = o.look.hair || 0, sk2 = mix(skin, '#d0705c', 0.3);
    let c = o.hairColor || (o.old ? GREY : HAIR)[o.look.tone || 0];
    let F = o.old ? (fem ? ['perm', 'f0', 'f2'] : ['m3', 'thin', 'm0'])[style % 3] : (fem ? ['f0', 'f1', 'f2', 'f3'] : ['m0', 'm1', 'm2', 'm4'])[style];
    if (extra === 'blond') { c = '#f0c45a'; F = 'm1'; }
    if (extra === 'black') c = '#26232c';
    if (extra === 'updo') { c = '#8a4a3a'; F = 'f2'; }
    const f = Object.assign({ skin, hairColor: c, shades: extra === 'shades' && !o.tag }, o);
    const body = (WEAR[wear] || WEAR.casual)(skin, male) + inside(BODY, p('M0 140 H58 Q34 186 44 240 H0 Z', '#2a1838', 'opacity=".16"') + p('M70 146 Q100 184 130 146 L134 158 Q100 196 66 158 Z', '#2a1838', 'opacity=".16"') + line('M52 190 Q46 212 50 236 M150 190 Q156 212 150 236', 2, INK, 'opacity=".35"')) + p(BODY, 'none', edge(2.8)) + (BARE.includes(wear) ? p('M85 146 H115 L113 163 Q100 172 87 163 Z', skin) : '');
    const neck = neckArt(male, skin, sk2);
    const ear = (x) => O(x, 90, 9.5, skin, 2.4) + circ(x, 91, 4.4, sk2);
    const head = ear(57) + ear(143) + p(skull, skin) + inside(skull, (STYLE[F].d ? p(STYLE[F].d, sk2, 'transform="translate(0 6)"') : '') + p('M50 60 C58 104 78 126 106 134 L50 140 Z', sk2, 'opacity=".55"')) + p(skull, 'none', edge(2.6));
    const [hatName, hatColor] = (hat || '').split(':');
    const wearHat = HAT[hatName] && !o.bare ? HAT[hatName](hatColor) : '';
    const sleeve = (male && { nurse: '#6fb3c4', nursery: '#dbe8f5', house: '#5b7fa6', knit: '#6f8a70', talent: '#2f5fc0', apparel: '#4a6f8a' }[wear]) || { snack: skin, judo: '#f7f4ea', doctor: '#ffffff', pharm: '#ffffff', cook: '#ffffff', nurse: '#ffd9e2', nursery: '#fff0c9', care: '#bfe6df', staff: '#ffffff', part: '#fff3dc', shop: '#dfe8d4', house: '#f2b8c0', conbini: '#ffffff', farm: '#fbeee6', dubai: '#fbf6ea', tube: '#f2efe6', truck: '#4f8f9c', apparel: '#f4b84e', comic: '#ffcf3f', talent: '#e0457c', hoodie: '#5f76b0', jersey: '#c04a44', trader: '#6d7288', build: '#7f9cbd', factory: '#9aa7b8', knit: '#c3a0b8', gang: '#2f3038', host: '#5c3a9c', salon: '#34323e', navy: '#3c4d78', grey: '#6f7b8e', black: '#383a48', brown: '#8a6a52', law: '#2f3b5c', rich: '#6a3f8c', under: '#24252e', diet: '#3a4562' }[wear];
    const hold = prop && !o.bare && !(o.tag === 'violence' && SHARP.includes(prop));
    // 腕と手。ひじから先を持ち上げ、袖口から手首が出る
    const cloth = SHORT.includes(wear) ? skin : sleeve || '#888888';
    const SLEEVE = cloth === skin ? 'M3 246 C6 230 14 216 16.6 200 H34.4 C38 216 49 230 53 246 Z' : 'M1 246 C3 228 9 215 13 206 H38 C44 215 53 229 57 246 Z';
    const cuff = cloth === skin ? '' : ['suit'].concat(SUIT).includes(wear) ? R(14, 200, 23, 9, '#ffffff', 3, 2) + R(12, 206, 27, 8, dark(cloth, 0.12), 3, 2) : R(12, 202, 27, 9, lite(cloth, 0.22), 4, 2);
    const forearm = inside(BODY, p(SLEEVE, '#2a1838', 'opacity=".22" transform="translate(7 2)"')) + P(SLEEVE, cloth, 2.6) + inside(SLEEVE, p('M1 246 C3 228 9 215 13 206 H20 C14 218 12 232 13 246 Z', '#2a1838', 'opacity=".16"')) + (cloth === skin ? '' : line('M44 226 Q36 230 30 228 M48 236 Q40 239 34 237', 1.8, dark(cloth, 0.4)));
    const watch = ['ceo', 'board', 'dubai', 'host'].includes(o.job) ? R(16, 196, 19, 6, '#ffd35c', 2, 1.6) + O(25.5, 199, 4.6, '#fffbe8', 1.6) : '';
    let arm = '';
    if (hold) {
      const [way, dx, dy, up] = HOLD[prop] || ['grip'], [behind, front] = HAND[way](skin, 20 - (up || 0));
      // 半そでは、腕時計か腕輪で手首と腕をつなぐ
      const band = line('M25.5 206 V216', 14.4, skin) + R(14.5, 197, 22, 7, wear === 'snack' ? '#ffd35c' : '#3a4562', 3, 2) + (wear === 'snack' ? circ(21, 200.5, 1.3, '#fff8dc') + circ(30, 200.5, 1.3, '#fff8dc') : O(25.5, 200.5, 5, '#ffffff', 1.8) + line('M25.5 198 V200.7 H27.6', 1.2));
      const seam = cloth === skin ? band : cuff + watch;
      arm = forearm + (way === 'puppet' ? '' : at(25.5, 184 + (up || 0), behind)) + (way === 'carry' ? seam : '') + at(25.5, 184 + (up || 0), at(dx || 0, dy || 0, PROP[prop]()) + front) + (way === 'carry' || way === 'puppet' ? '' : seam);
    }
    // 画面を見つづける人。こちらには、スマホの背中が見える
    const grab = (x) => x(P('M150 246 C146 232 138 222 130 216 L116 232 C122 238 124 242 125 246 Z', cloth, 2.4) + flesh([['M127 226 L120 214', 14], ['M123 193 H107', 7.2], ['M124 200 H105', 7.2], ['M124 207 H106', 7.2], ['M122 214 H109', 6.8]], skin) + crease(skin, 'M106 196.6 H121 M105 203.6 H122 M107 210.6 H121'));
    const phone = o.tag === 'neglect' ? soft(3, oval(100, 158, 40, 26, '#9fd4ff'), 0.5) + R(80, 172, 40, 66, '#444b6e', 7) + R(84.5, 176.5, 15, 15, '#2c3150', 4, 1.6) + circ(89.4, 181.4, 2.6, '#8fb6dc') + circ(94.8, 186.6, 2.6, '#8fb6dc') + line('M84 175 H116', 1.6, '#cfeaff') + grab((b) => b) + (hold ? '' : grab(mirror)) : '';
    const covered = wearHat && ['helmet', 'cap', 'cook', 'straw', 'scarf', 'fedora'].includes(hatName);
    const CAPLINE = 'M60 48 C50 54 44 70 41 98 L30 240 H170 L159 98 C156 70 150 54 140 48 Z';
    if (covered && F === 'f3') F = 'f2';
    const under = (b) => (covered ? inside(CAPLINE, b) : b); // 帽子から髪がはみ出さないようにする
    const pressed = covered && STYLE[F].d ? inside(STYLE[F].d, line(CAPLINE, 5)) : '';
    return under(hairBack(F, c)) + neck + body + head + face(f) + under(hairFront(F, c)) + pressed + wearHat + (o.tag === 'violence' ? at(128, 46, ANGER) : '') + phone + arm;
  }

  // ── 部屋(世帯年収と家族構成で変わる) ── 奥はぼかして、人物を浮かび上がらせる
  const SKYLINE = rect(0, 0, 360, 216, '#f0a868') + rect(0, 0, 360, 60, '#5a4a86', 'opacity=".55"') + circ(262, 92, 26, '#fff0b8') + rect(0, 128, 360, 90, '#7a5a78') + [[14, 80, 22], [44, 58, 18], [70, 92, 26], [106, 66, 16], [208, 74, 20], [236, 100, 24], [288, 62, 18], [312, 86, 28]].map(([x, y, w]) => rect(x, y, w, 100, '#3b2f56')).join('') + p('M168 170 L172 70 L176 40 L179 4 L182 40 L186 70 L192 170 Z', '#4a3a66') + [[18, 90], [50, 70], [76, 104], [110, 80], [214, 86], [294, 76], [320, 98], [180, 90], [180, 110], [176, 130]].map(([x, y]) => rect(x, y, 3, 4, '#ffe08a')).join('');
  function room(kind) {
    const floor = (a, b) => rect(0, 168, 360, 48, lin(0, 168, 0, 216, [[0, dark(a, 0.25)], [1, b || a]]));
    const sky = (x, y, w, h, a, b) => rect(x, y, w, h, lin(0, y, 0, y + h, [[0, a], [1, b]]));
    let far, light;
    if (kind === 'dubai') { far = SKYLINE + rect(0, 0, 14, 216, '#d5ae5a') + rect(346, 0, 14, 216, '#d5ae5a') + floor('#d9b877', '#8f6a34'); light = ['#ffcf80', 250, 70, 0.55]; }
    else if (kind === 'SSR') {
      far = rect(0, 0, 360, 216, lin(0, 0, 0, 200, [[0, '#e9d3a6'], [1, '#b88f58']])) + sky(112, 18, 136, 120, '#8fc4ea', '#f6e6c0') + p('M112 104 Q150 76 180 96 T248 86 V138 H112 Z', '#5c9460') + [136, 178, 220].map((x) => rect(x, 18, 3, 120, '#f7efdc')).join('') + rect(108, 14, 144, 6, '#d5ae5a') + rect(108, 134, 144, 6, '#d5ae5a')
        + p('M94 8 Q84 90 104 156 H70 V8 Z', '#7e2430') + p('M266 8 Q276 90 256 156 H290 V8 Z', '#7e2430') + [76, 84, 278, 286].map((x) => line(`M${x} 10 V154`, 2, '#5c1720')).join('') + p('M148 12 H212 L198 30 H162 Z', '#f3cf6a') + [154, 166, 178, 190, 204].map((x) => circ(x, 34, 5, '#fff6c9')).join('')
        + rect(14, 34, 44, 56, '#c9a04a') + rect(20, 40, 32, 44, '#3f5877') + rect(302, 34, 44, 56, '#c9a04a') + rect(308, 40, 32, 44, '#7d4a44') + floor('#a8744a', '#5f3a24') + p('M30 216 L70 178 H290 L330 216 Z', '#6d1f2a');
      light = ['#ffe9b0', 180, 60, 0.55];
    } else if (kind === 'SR') {
      far = rect(0, 0, 360, 216, '#2a2f42') + sky(20, 10, 320, 134, '#141d40', '#5a4a78') + [[24, 60], [52, 40], [80, 74], [108, 50], [138, 82], [168, 44], [200, 66], [230, 36], [262, 70], [294, 52], [318, 84]].map(([x, y], n) => rect(x, y, 24, 144 - y, '#0d1430') + [0, 1, 2, 3, 4, 5].map((i) => ((i + n) % 4 ? rect(x + 4 + (i % 2) * 10, y + 8 + Math.floor(i / 2) * 13, 5, 6, ['#ffd97a', '#ffe9b0', '#9fd0ff'][(i + n) % 3]) : '')).join('')).join('')
        + rect(126, 10, 4, 134, '#0f1220') + rect(232, 10, 4, 134, '#0f1220') + rect(40, 26, 14, 40, '#ffd9a0', 'opacity=".5"') + floor('#8a6a50', '#3f2c22') + rect(8, 104, 18, 64, '#4a5668') + p('M-4 108 Q18 52 40 108 Z', '#3f7348');
      light = ['#ffd0a0', 60, 40, 0.4];
    } else if (kind === 'R') {
      far = rect(0, 0, 360, 216, lin(0, 0, 0, 180, [[0, '#f3e4c8'], [1, '#cdb28a']])) + sky(126, 24, 108, 88, '#9fd4f0', '#e9f6f2') + p('M126 96 q18 -18 34 -4 q20 -20 40 -2 q16 -12 34 2 V112 H126 Z', '#8fc08a') + rect(178, 24, 4, 88, '#fff') + `<rect x="123" y="21" width="114" height="94" fill="none" stroke="#a8835a" stroke-width="6"/>` + p('M120 14 Q110 74 126 126 H98 V14 Z', '#6b9c88') + p('M240 14 Q250 74 234 126 H262 V14 Z', '#6b9c88')
        + rect(12, 74, 62, 94, '#8a6240') + [82, 110, 138].map((y) => rect(16, y, 54, 23, '#4f3522')).join('') + [20, 27, 34, 44, 52, 60].map((x, i) => rect(x, 86 + (i % 2) * 3, 6, 19 - (i % 2) * 3, ['#d0574a', '#4d7fb0', '#e0b04a', '#6aa36f', '#a97fc4', '#d9dce3'][i]) + rect(x, 114, 5, 19, ['#33415f', '#c98f58', '#8fb39a', '#b4483f', '#e0b04a', '#5f86a8'][i])).join('') + rect(290, 46, 48, 36, '#fff') + rect(293, 49, 42, 30, '#8fb8c8') + rect(286, 128, 58, 40, '#7a5a3c') + p('M300 128 q-4 -28 14 -30 q18 2 14 30 Z', '#5c9460') + floor('#b98a5c', '#6d4a30');
      light = ['#fff3cf', 180, 60, 0.5];
    } else if (kind === 'N') {
      far = rect(0, 0, 360, 216, lin(0, 0, 0, 180, [[0, '#c9baa0'], [1, '#8f806a']])) + sky(134, 28, 92, 74, '#7a8fa5', '#c9c3b4') + rect(178, 28, 4, 74, '#8a7a5c') + `<rect x="131" y="25" width="98" height="80" fill="none" stroke="#85704e" stroke-width="5"/>` + line('M20 24 H340', 1.5, '#4d4232') + p('M50 24 h38 l-3 44 h-32 Z', '#5f7390') + p('M282 24 h32 l-2 50 h-28 Z', '#a06a62') + p('M250 24 h24 l-1 34 h-22 Z', '#d3cdbd') + circ(180, 12, 8, '#fff6d6')
        + floor('#a89c62', '#5f5732') + [90, 180, 270].map((x) => line(`M${x} 168 L${x + (x - 180) * 0.3} 216`, 2, '#5f5732')).join('') + rect(8, 120, 54, 48, '#4a4a50') + rect(13, 126, 40, 30, '#11141c') + rect(300, 132, 40, 36, '#7a6a52') + rect(304, 124, 30, 9, '#c9c3b4');
      light = ['#fff0c8', 180, 14, 0.35];
    } else if (kind === 'X') {
      far = rect(0, 0, 360, 216, lin(0, 0, 0, 190, [[0, '#4d4a4a'], [1, '#2b2928']])) + sky(148, 32, 64, 52, '#1a2233', '#2f3b4e') + `<rect x="145" y="29" width="70" height="58" fill="none" stroke="#2f2b29" stroke-width="5"/>` + line('M152 34 L170 80', 1.4, '#7a8494', 'opacity=".6"') + line('M180 0 V20', 2, '#151312') + circ(180, 25, 6, '#ffe9a6') + line('M42 14 L56 58 L46 84 L62 124 M56 58 L70 66', 1.8, '#1d1b1a') + line('M300 18 L312 50 L300 74 L306 96', 1.8, '#1d1b1a') + p('M0 0 H60 Q40 30 0 44 Z', '#221f1e', 'opacity=".7"')
        + floor('#3a332e', '#1a1614') + p('M12 176 L18 144 L52 142 L62 176 Z', '#3f3a38') + p('M26 144 q8 -12 18 -2 Z', '#2b2725') + rect(300, 148, 38, 28, '#8a8478') + rect(304, 142, 34, 7, '#8a3a30') + rect(308, 136, 28, 7, '#b9b3a4') + oval(74, 190, 6, 9, '#5f7a5c') + rect(270, 188, 18, 7, '#7a8a94');
      light = ['#ffd98a', 180, 26, 0.32];
    } else if (kind === 'home') {
      far = rect(0, 0, 360, 216, lin(0, 0, 0, 190, [[0, '#ecdfc0'], [1, '#b9a47c']])) + rect(20, 26, 134, 56, '#c9a878') + ['#e2725b', '#5b9bd0', '#e6b84c', '#6eb07a', '#a97fc4', '#e2725b', '#5b9bd0', '#e6b84c'].map((c, i) => rect(26 + i * 16, 32 + (i % 2) * 22, 13, 18, '#fff') + rect(28 + i * 16, 35 + (i % 2) * 22, 9, 9, c)).join('') + rect(208, 58, 136, 6, '#7d5f3c') + [216, 238, 260, 282, 304, 326].map((x, i) => p(`M${x} 64 h15 l2 28 h-19 Z`, ['#b4483f', '#3f6a94', '#c9983a', '#4f8757', '#8d6496', '#5f6b7a'][i])).join('')
        + floor('#b08d5f', '#6d5236') + [22, 46, 70, 270, 294, 318].map((x, i) => rect(x, 180, 17, 9, ['#d0574a', '#4d7fb0', '#e0b04a', '#6aa36f', '#b07fb8', '#7a8594'][i], 'rx="3"')).join('');
      light = ['#fff0c0', 180, 40, 0.45];
    } else {
      far = rect(0, 0, 360, 216, '#a8946a') + [30, 106, 192, 268].map((x) => rect(x, 20, 70, 130, lin(0, 20, 0, 150, [[0, '#fff8e2'], [1, '#e0cfa4']])) + [41, 72, 103].map((dy) => rect(x, 4 + dy, 70, 2, '#7d6238')).join('') + rect(x + 34, 20, 2, 130, '#7d6238')).join('') + rect(0, 12, 360, 9, '#5f4526') + rect(0, 148, 360, 6, '#5f4526') + rect(0, 154, 360, 62, lin(0, 154, 0, 216, [[0, '#a89c58'], [1, '#6b6234']])) + [120, 240].map((x) => line(`M${x} 153 V216`, 3, '#5f562c')).join('');
      light = ['#fff3cf', 230, 60, 0.45];
    }
    const [lc, lx, ly, la] = light;
    return soft(1, far) + rect(0, 0, 360, 216, rad(lx, ly, 150, [[0, lc, la], [1, lc, 0]])) + soft(2, [[40, 40, 7], [96, 24, 4], [300, 30, 6], [330, 70, 4], [250, 20, 3], [20, 96, 4]].map(([x, y, r]) => circ(x, y, r, lc)).join(''), kind === 'X' ? 0.05 : 0.28);
  }
  const vignette = () => rect(0, 0, 360, 216, rad(180, 100, 220, [[0, '#0a0614', 0], [0.62, '#0a0614', 0.05], [1, '#0a0614', 0.62]]));

  // 赤ちゃん。mood: cry(産声) / sleep / sad。80×70 の範囲に描く
  function babyArt(mood) {
    const wrap = 'M4 72 C0 40 16 20 42 20 C68 20 84 40 80 72 Z', f = 'M20 34 C20 16 30 10 42 10 C54 10 64 16 64 34 C64 48 54 55 42 55 C30 55 20 48 20 34 Z';
    const eyes = mood === 'cry' ? line('M28 32 l7 4 l-7 4 M56 32 l-7 4 l7 4', 2.4) : line('M28 36 q4 4 8 0 M48 36 q4 4 8 0', 2.4);
    const mouth = mood === 'cry' ? P('M36 43 Q42 40 48 43 Q48 53 42 53 Q36 53 36 43 Z', '#a8403c', 2) + oval(42, 50, 3.4, 2, '#ff8f84') + p('M24 40 q-7 8 0 11 q7 -3 0 -11 M60 40 q-7 8 0 11 q7 -3 0 -11', '#8fd0ff', edge(1.6)) : mood === 'sad' ? line('M38 47 q4 -3 8 0', 2.2) : line('M38 45 q4 4 8 0', 2.2);
    return P(wrap, '#fff6e2', 2.6) + inside(wrap, p('M0 20 H22 Q10 50 18 76 H0 Z', '#e8d3b0') + [[14, 60], [70, 58], [58, 68], [28, 68]].map(([x, y]) => circ(x, y, 3, '#ffc9a0')).join('')) + p(wrap, 'none', edge(2.6)) + P(f, '#ffdcc6', 2.4) + oval(27, 43, 4.6, 3, '#ff8f84', 'opacity=".7"') + oval(57, 43, 4.6, 3, '#ff8f84', 'opacity=".7"') + eyes + mouth
      + P('M30 15 Q36 6 44 8 Q40 11 43 14 Q50 8 55 16 Q42 12 30 15 Z', '#7a5240', 1.8) + line('M6 66 Q28 40 44 62 Q58 44 78 64', 2.2, '#c9a878');
  }
  Art.baby = (mood) => { start(); return svg('-6 0 96 78', 'aria-hidden="true"', babyArt(mood)); };

  // 表情の描き分けは5段階。暴力や放置のある人は、ランクにかかわらずXの表情にする
  const tone = (x) => (E.personality(x).tag ? 'X' : { SSR: 'SSR', SR: 'SR', HR: 'SR', R: 'R', N: 'R', D: 'N', X: 'X' }[x.rank]);
  const dress = (s, x) => { const role = D.roles[x.role]; return { sex: role.sex, old: role.old, rank: tone(x), tag: E.personality(x).tag, job: x.job || 'staff', look: x.look, glasses: x.look.glasses }; };
  Art.person = (o) => { start(); return svg('-10 -10 182 242', 'aria-hidden="true"', rect(-10, -10, 182, 242, '#a9c8ec') + person(o)); };

  Art.family = (s) => {
    start();
    const q = E.q, par = s.parents;
    const kind = par.form === 'home' ? 'home' : par.form === 'grand' ? 'grand' : par.people.some((x) => x.job === 'dubai') ? 'dubai' : { SSR: 'SSR', SR: 'SR', HR: 'SR', R: 'R', N: 'N', D: 'N', X: 'X' }[par.income.rank];
    const warm = q.warmParents(s);
    const gap = { SSR: 62, SR: 66, HR: 70, R: 76, N: 82, D: 88, X: 94 }[par.bond.rank];
    const spots = par.people.length === 2 ? [180 - gap, 180 + gap] : [172];
    const scale = 0.84;
    const people = par.people.map((x, i) => {
      const away = par.form === 'two' && par.bond.rank === 'X' ? (i ? 4 : -4) : 0;
      flip = i === 1;
      return `<g transform="translate(${spots[i]} ${216 - 232 * scale + 6}) rotate(${away}) scale(${scale * (flip ? -1 : 1)} ${scale}) translate(-100 0)">${person(dress(s, x))}</g>`;
    }).join('');
    flip = false;
    const mood = warm >= 0.7 ? rect(0, 0, 360, 216, '#ffd98a', 'opacity=".12"') : warm < 0.2 ? rect(0, 0, 360, 216, '#1a2150', 'opacity=".34"') : warm < 0.35 ? rect(0, 0, 360, 216, '#2a3568', 'opacity=".18"') : '';
    const heart = par.form === 'two' && par.bond.rank === 'SSR' ? P('M180 48 C170 32 152 40 158 55 C162 66 180 76 180 76 C180 76 198 66 202 55 C208 40 190 32 180 48 Z', '#ff6f6f') : '';
    const rift = par.form === 'two' && par.bond.rank === 'X' ? P('M178 -4 L190 44 L172 78 L188 118 L174 152 L184 176 L178 152 L194 118 L178 80 L197 42 L188 -4 Z', '#1d1426', 1.6) : '';
    const names = par.people.map((x) => { const j = E.personJob(s, x); return D.roles[x.role].label + (j ? `（${j.name}）` : ''); }).join('と');
    const body = room(kind) + rift + heart + people + mood + at(141, 150, babyArt(warm > 0.35 ? 'sleep' : 'sad'), 'scale(.94)');
    return svg('0 0 360 216', `role="img" aria-label="${names}の絵" preserveAspectRatio="xMidYMid slice"`, body);
  };

  // 1人だけの絵(カード用)。職業がわかるように、持ち物まで入れる
  Art.portrait = (s, x) => {
    start();
    const bg = { SSR: '#ffd76a', SR: '#ffd35c', HR: '#cdd8ea', R: '#9fdcb4', N: '#a9ccf5', D: '#e08a86', X: '#8f94a3' }[x.rank];
    const rays = Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 84 96)">${p('M84 96 L64 -90 H104 Z', lite(bg, 0.35))}</g>`).join('');
    return svg('-10 -10 184 242', 'aria-hidden="true"', rect(-10, -10, 184, 242, bg) + (['SSR', 'SR', 'HR'].includes(x.rank) ? rays : circ(84, 96, 84, lite(bg, 0.3))) + person(dress(s, x)));
  };

  // ── 遺伝子の結果(大人になったあなたの予想図) ── 360×190。部屋の中に、8項目ぶんの手がかりを置く
  Art.you = (s) => {
    start();
    const n = (id) => ({ SSR: 4, SR: 3, HR: 3, R: 2, N: 2, D: 1, X: 0 }[s.genes[id].rank]);
    const b = n('mind'), e = n('comm'), v = n('hair'), t = n('teeth'), g = n('face'), k = [0.62, 0.67, 0.72, 0.77, 0.82][n('height')];
    // 窓の天気 = 心の強さ、表情と吹き出し = コミュ力
    const [s1, s2] = [['#3b4668', '#5f6c90'], ['#7f8fae', '#aebbd0'], ['#8fcdf0', '#d6f0f7'], ['#6fc3f5', '#d9f4fb'], ['#5fbcf7', '#fff3c4']][b];
    const cloud = (x, y, c, z) => at(x, y, P('M-20 8 C-32 6 -28 -8 -16 -6 C-14 -18 6 -20 8 -8 C20 -12 28 4 16 8 Z', c, 2), `scale(${z})`);
    const sun = (x, y, r) => Array.from({ length: 10 }, (_, i) => `<g transform="rotate(${i * 36} ${x} ${y})">${line(`M${x} ${y - r - 5} v-6`, 3.4, '#ffb02e')}</g>`).join('') + O(x, y, r, '#ffd23e');
    const W = 'M232 12 H346 V80 H232 Z';
    const view = rect(232, 12, 114, 68, lin(0, 12, 0, 80, [[0, s1], [1, s2]])) + inside(W, (b >= 3 ? sun(318, 34, b === 4 ? 15 : 12) : b === 2 ? sun(306, 36, 11) + cloud(318, 46, '#ffffff', 0.9) : cloud(268, 36, '#8d97ab', 1.1) + cloud(314, 42, '#6d7288', 1.2)) + (b === 0 ? Array.from({ length: 16 }, (_, i) => line(`M${238 + i * 7} ${44 + ((i * 11) % 24)} l-3 9`, 2, '#bcd8f5')).join('') + P('M296 48 l-9 13 h7 l-5 13 l15 -17 h-8 l5 -9 Z', '#ffd23e', 1.6) : '') + (b === 4 ? line('M224 92 A46 46 0 0 1 300 92', 5, '#ff8a7a') + line('M230 94 A40 40 0 0 1 294 94', 5, '#ffd35c') + line('M236 96 A34 34 0 0 1 288 96', 5, '#7cc8ff') : '') + p('M226 82 Q250 66 276 76 T350 70 V90 H226 Z', b >= 2 ? '#8fd08a' : '#5f7f78'));
    const frame = R(228, 8, 122, 76, '#ffffff', 4, 2.4) + view + p(W, 'none', edge(2)) + line('M289 12 V80', 6.4) + line('M289 12 V80', 3.4, '#ffffff') + R(222, 82, 134, 7, '#ffffff', 3, 2.2);
    const wall = rect(0, 0, 360, 190, b <= 1 ? '#c3c9da' : '#fdebd0') + Array.from({ length: 10 }, (_, i) => rect(i * 38, 0, 18, 190, b <= 1 ? '#bac0d3' : '#fbe2bf')).join('');
    // 身長 = 柱の目盛り
    const top = 194 - 232 * k, yTop = top + 13 * k;
    const ruler = R(14, 6, 26, 190, '#e0ac6c', 3, 2.4) + Array.from({ length: 17 }, (_, i) => line(`M15 ${16 + i * 10} h${i % 5 ? 7 : 13}`, i % 5 ? 1.6 : 2.4)).join('') + line(`M14 ${yTop} H96`, 5.4) + line(`M14 ${yTop} H96`, 2.6, '#ff6b57') + P(`M12 ${yTop - 8} l14 8 l-14 8 Z`, '#ff6b57', 2);
    // 体
    const c = HAIR[1], F = ['m3', 'thin', 'm0', 'm1', 'bush'][v];
    const teethRow = [[[86, 0, 7, 8, -12], [95, 1, 6, 10, 9], [103, 0, 8, 6, -8], [112, 1, 5, 9, 14]], [[85, 0, 7, 8, -6], [93, 0, 7, 9, 5], [101, 0, 7, 7, -4], [109, 0, 7, 9, 6]], [[84, 0, 8, 7.5, 0], [92, 0, 8, 7.5, 0], [100, 0, 8, 9, 5], [108, 0, 8, 7.5, 0]], [[84, 0, 8, 8, 0], [92, 0, 8, 8, 0], [100, 0, 8, 8, 0], [108, 0, 8, 8, 0]], [[84, 0, 8, 8.5, 0], [92, 0, 8, 8.5, 0], [100, 0, 8, 8.5, 0], [108, 0, 8, 8.5, 0]]][t];
    const M = 'M81 106 Q100 112 119 106 Q118 128 100 128 Q82 128 81 106 Z';
    const mouth = P(M, '#a8403c', 2.6) + inside(M, oval(100, 127, 11, 6, '#ff8f84') + teethRow.map(([x, dy, w, h, a]) => `<rect x="${x}" y="${106 + dy}" width="${w}" height="${h}" rx="1.6" fill="#ffffff" stroke="#c9b9b4" stroke-width=".8" transform="rotate(${a} ${x + w / 2} 106)"/>`).join('')) + p(M, 'none', edge(2.6));
    const skin = SKIN[0], sk2 = mix(skin, '#d0705c', 0.3);
    const look = [0.62, 0.8, 1, 1.18, 1.36][g];
    const brows = e >= 3 ? 'M69 72 Q79 64 90 69 M110 69 Q121 64 131 72' : e === 2 ? 'M70 73 Q79 69 89 72 M111 72 Q121 69 130 73' : 'M70 70 Q80 68 89 75 M111 75 Q120 68 130 70';
    const head = O(57, 90, 9.5, skin, 2.4) + O(143, 90, 9.5, skin, 2.4) + p(HEAD, skin) + inside(HEAD, (STYLE[F].d ? p(STYLE[F].d, sk2, 'transform="translate(0 6)"') : '') + p('M50 60 C58 104 78 126 106 134 L50 140 Z', sk2, 'opacity=".55"')) + p(HEAD, 'none', edge(2.6)) + oval(69, 105, 8, 5.4, '#ff8f84', `opacity="${e >= 3 ? 0.7 : e === 2 ? 0.4 : 0.12}"`) + oval(131, 105, 8, 5.4, '#ff8f84', `opacity="${e >= 3 ? 0.7 : e === 2 ? 0.4 : 0.12}"`)
      + line(brows, g === 0 ? 5.4 : 3.6, dark(c, 0.15)) + eyes({ sex: 'n', big: look }) + line('M99 98 q3.4 3.4 -1.6 4.6', 2.4, mix(skin, '#a84c3c', 0.55)) + mouth + (g <= 1 ? [[66, 98], [72, 101], [130, 99]].slice(0, 3 - g).map(([x, y]) => circ(x, y, 1.5, '#c98a6a')).join('') : '');
    const front = hairFront(F, c) + (v === 0 ? line('M94 31 Q90 17 98 13 M100 30 Q101 15 109 14 M106 31 Q112 21 119 21', 2, c) : '');
    const body = WEAR.casual() + inside(BODY, p('M0 140 H58 Q34 186 44 240 H0 Z', '#2a1838', 'opacity=".14"') + p('M70 146 Q100 184 130 146 L134 158 Q100 196 66 158 Z', '#2a1838', 'opacity=".14"')) + p(BODY, 'none', edge(2.8));
    const you = `<g transform="translate(134 ${top}) scale(${k}) translate(-100 0)">${neckArt(false, skin, sk2)}${body}${head}${front}${g === 4 ? spark(36, 64, 1.5, '#ffe45c') + spark(168, 40, 1.2, '#ffe45c') + spark(164, 118, 0.9, '#ffe45c') : ''}${t === 4 ? spark(116, 110, 1.1, '#ffffff') : ''}</g>`;
    // 会話
    const [say, w] = [['……', 38], ['あ、はい', 60], ['いい天気', 62], ['それ最高！', 74], ['もっと聞かせて', 98]][n('comm')];
    const talk = P(`M${206 + 9} 94 H${206 + w} q8 0 8 8 v9 q0 8 -8 8 H${206 + 18} l-14 7 l4 -8 q-3 -2 -3 -7 v-9 q0 -8 8 -8 Z`, '#ffffff', 2.2) + `<text x="${210 + w / 2}" y="111" text-anchor="middle" font-size="12.5" font-weight="700" fill="${INK}" font-family="'BIZ UDGothic','Yu Gothic UI',sans-serif">${say}</text>`;
    // 机の上：本 = 勉強、トロフィー = 運動、ハートの置物 = 心
    const desk = P('M196 176 H364 V196 H196 Z', '#c98f58', 2.4) + rect(197, 177, 166, 4, '#e6b27c');
    const N = n('study') + 1;
    const books = Array.from({ length: N }, (_, i) => { const col = ['#e2574c', '#4d8fd0', '#ffc23e', '#5fb06a', '#a07fd0'][i], x = 212 + (i % 2) * 4, y = 167 - i * 8.4; return R(x, y, 42, 8.8, col, 2, 2) + rect(x + 34, y + 2, 7, 4.6, '#ffffff') + line(`M${x + 6} ${y + 2.4} v4`, 2, '#ffffff'); }).join('') + (n('study') === 4 ? at(237, 130, P('M-18 -3 L0 -11 L18 -3 L0 5 Z', '#3a4562', 2) + P('M-9 1 V8 Q0 13 9 8 V1 L0 5 Z', '#3a4562', 2) + line('M16 -2 V8', 2, '#ffd35c')) : '');
    const ms = n('sport'), cupC = ms === 4 ? ['#ffd23e', '#fff3b0'] : ['#dfe6f2', '#ffffff'];
    const sport = ms >= 3 ? at(286, 176, line('M-13 -40 C-24 -40 -22 -24 -10 -24 M13 -40 C24 -40 22 -24 10 -24', 6) + line('M-13 -40 C-24 -40 -22 -24 -10 -24 M13 -40 C24 -40 22 -24 10 -24', 2.8, cupC[0]) + P('M-14 -46 H14 C14 -26 8 -18 0 -18 C-8 -18 -14 -26 -14 -46 Z', cupC[0]) + p('M-9 -42 h5 c0 10 1 14 3 18 c-6 -2 -8 -10 -8 -18 Z', cupC[1]) + P('M-3 -18 H3 V-10 H-3 Z', cupC[0], 2) + R(-12, -11, 24, 11, '#8a5a34', 2, 2.2) + word(0, -28, 12, ms === 4 ? '1' : '3', '#6b4326')) : ms === 2 ? at(286, 162, O(0, 0, 13.5, '#ffffff') + p('M0 -6 l6 4.4 l-2.4 7 h-7.2 l-2.4 -7 Z', INK) + line('M0 -6 V-13 M6 -1.6 L12.6 -4 M3.6 5.4 L8 11 M-3.6 5.4 L-8 11 M-6 -1.6 L-12.6 -4', 1.8)) : at(286, 176, P('M-22 0 V-9 Q-22 -16 -13 -16 H13 Q22 -16 22 -9 V0 Z', '#a9bce0') + oval(-9, -13, 10, 5, '#ffffff', edge(2)) + word(8, -22, 12, 'zzz', '#5f6c90'));
    const m = n('mind'), hc = ['#b9a0a8', '#e08f8f', '#ff8a8a', '#ff6b6b', '#ff4f4f'][m];
    const heart = at(332, 154, (m === 4 ? P('M-18 -14 Q-26 -30 -14 -36 Q-14 -28 -6 -30 Q-4 -42 6 -44 Q4 -34 12 -32 Q22 -28 18 -12 Z', '#ffb02e', 2) : '') + P('M0 -10 C-7 -24 -25 -18 -20 -2 C-16 10 0 21 0 21 C0 21 16 10 20 -2 C25 -18 7 -24 0 -10 Z', hc) + (m >= 3 ? line('M-10 -2 l6 2 M10 -2 l-6 2', 2.4) + line('M-5 8 Q0 12 5 8', 2.2) : m === 2 ? circ(-6, 0, 2, INK) + circ(6, 0, 2, INK) + line('M-3 7 Q0 9 3 7', 2) : line('M-9 0 q3 3 6 0 M3 0 q3 3 6 0 M-3 9 Q0 6 3 9', 2) + (m === 0 ? line('M0 -10 l-4 6 l6 4 l-4 7', 2.4) : '') + `<g transform="rotate(-24 9 -10)">${R(1, -14, 18, 7, '#ffe3b8', 3, 1.6)}</g>`));
    return svg('0 0 360 190', 'role="img" aria-label="大人になったあなたの予想図" preserveAspectRatio="xMidYMin slice"', wall + frame + ruler + you + desk + books + sport + heart + talk);
  };
})(window);
