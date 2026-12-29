// ドット絵。小さなキャンバスに描き、3倍に拡大して表示する。
(function (root) {
  const G = (root.Game = root.Game || {});
  const D = G.data, C = D.config, E = G.engine;
  const Sp = (G.sprites = {});
  const H = 46; // 場面の高さ(ドット)
  const FLOOR = 38;
  let c, W, T; // 描画先・幅・コマ番号

  const px = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const wall = (a, b, f) => { px(0, 0, W, FLOOR, a); px(0, FLOOR - 2, W, 2, b); px(0, FLOOR, W, H - FLOOR, f); };
  const at = (k) => Math.round((W * k) / 100);
  const lamp = (x) => { px(x, 0, 1, 5, '#2a2a36'); px(x - 2, 5, 5, 2, '#ffe08a'); };
  const win = (x, y, w, h, sky) => { px(x - 1, y - 1, w + 2, h + 2, '#8a6d4c'); px(x, y, w, h, sky); px(x + w / 2, y, 1, h, '#8a6d4c'); px(x, y + h / 2, w, 1, '#8a6d4c'); };
  const stars = () => { for (let i = 0; i < 16; i++) if ((i + T) % 9) px((i * 37) % W, (i * 13) % 20, 1, 1, '#cfd6ff'); };
  const desk = (x, y, w) => { px(x, y, w, 2, '#c79a62'); px(x + 1, y + 2, 1, 5, '#6b5137'); px(x + w - 2, y + 2, 1, 5, '#6b5137'); };
  const shelf = (x, y, w, h, tones) => { px(x, y, w, h, '#5f4632'); for (let r = 0; r < Math.floor(h / 8); r++) { px(x + 1, y + 1 + r * 8, w - 2, 6, '#3d2c1f'); for (let i = 0; i < Math.floor((w - 3) / 3); i++) px(x + 2 + i * 3, y + 2 + r * 8 + (i % 2), 2, 5 - (i % 2), tones[(i + r) % tones.length]); } };
  const BOOK = ['#d0574a', '#4d7fb0', '#e0b04a', '#6aa36f', '#a97fc4'];

  // ── 背景 ──
  const BG = {
    booth: () => { px(0, 0, W, H, '#b9dff0'); px(0, FLOOR, W, 8, '#b7a98d'); px(at(54), 8, at(30), 30, '#d8402f'); px(at(54), 5, at(30), 4, '#ffd23e'); px(at(57), 14, at(24), 12, '#fff3d6'); px(at(54), 27, at(30), 2, '#ffd23e'); for (let i = 0; i < 3; i++) { const x = at(6 + i * 9); px(x, 8, 1, 30, '#7d8790'); px(x + 1, 9 + ((T + i) % 3 ? 0 : 1), 7, 17, ['#d8402f', '#ffd23e', '#3f7fc4'][i]); px(x + 3, 12, 3, 10, '#fff'); } },
    track: () => { px(0, 0, W, 24, '#9fd3ef'); px(0, 14, W, 8, '#c9c3b4'); for (let i = 0; i < W; i += 3) px(i, 15 + ((i * 7) % 5), 2, 2, ['#d0574a', '#4d7fb0', '#e0b04a', '#f2efe4'][i % 4]); px(0, 22, W, 16, '#5fa85a'); px(0, 28, W, 6, '#c79a62'); for (let i = 0; i < 4; i++) { const x = ((T * 7 + i * 17) % (W + 30)) - 15; const y = 24 + (i % 2) * 2; px(x, y, 9, 4, ['#6b4630', '#8a5a3a', '#3a2a24', '#a9784c'][i]); px(x + 8, y - 3, 3, 4, ['#6b4630', '#8a5a3a', '#3a2a24', '#a9784c'][i]); px(x + 3, y - 3, 3, 3, BOOK[i]); px(x + (T % 2), y + 4, 1, 3, '#2a2229'); px(x + 7 - (T % 2), y + 4, 1, 3, '#2a2229'); } px(0, 35, W, 1, '#fff'); for (let i = 0; i < W; i += 10) px(i, 35, 1, 5, '#fff'); px(0, FLOOR, W, 8, '#b7a98d'); },
    pachi: () => { px(0, 0, W, H, '#23123a'); for (let i = 0; i < W; i += 7) px(i, 1, 4, 2, (i + T) % 3 ? '#ffd23e' : '#ff5a8a'); for (let i = 0; i < Math.ceil(W / 18); i++) { const x = 3 + i * 18; px(x, 7, 14, 27, '#c9cdd8'); px(x + 1, 8, 12, 15, ['#1c3f8a', '#8a1c4c', '#1c7a5a'][i % 3]); px(x + 4, 11, 6, 5, '#fff'); px(x + 5 + ((T + i) % 3), 12, 2, 3, '#e23a2f'); px(x + 2 + ((T * 3 + i * 5) % 10), 18, 1, 1, '#fff'); px(x + 1, 25, 12, 3, '#ffd23e'); px(x + 4, 30, 6, 2, '#8a8f97'); } px(0, FLOOR, W, 8, '#5a1f3a'); },
    room: (o) => { wall(o.poor ? '#7d7466' : '#d9c7a4', o.poor ? '#5b5449' : '#b09a72', o.poor ? '#5c5040' : '#a9784c'); win(at(12), 7, 18, 13, o.night ? '#1b2447' : '#9fd3ef'); lamp(at(50)); if (!o.poor) shelf(at(84), 12, 16, 25, BOOK); else px(at(84), 28, 12, 8, '#55493b'); },
    living: (o) => { wall(o.poor ? '#857a69' : o.rich ? '#efdcb4' : '#dccaa8', o.poor ? '#5f574a' : '#b49a6d', o.poor ? '#60533f' : '#b07f50'); win(at(40), 6, 20, 13, '#9fd3ef'); px(at(8), 24, 22, 12, o.poor ? '#5d5046' : '#5f86a8'); px(at(8), 20, 4, 16, o.poor ? '#4d423a' : '#4a6f90'); if (o.rich) { px(at(80), 6, 14, 11, '#d5ae5a'); px(at(80) + 2, 8, 10, 7, '#6d8fb3'); px(at(50) - 6, 0, 13, 3, '#f3cf6a'); } },
    grand: () => { wall('#d8c9a2', '#8a6b40', '#b9b06a'); for (let i = 0; i < 4; i++) { const x = at(6 + i * 24); px(x, 6, 18, 30, '#f7f1df'); px(x + 9, 6, 1, 30, '#a88a5a'); px(x, 16, 18, 1, '#a88a5a'); px(x, 26, 18, 1, '#a88a5a'); } },
    kitchen: (o) => { wall('#cfd8d2', '#9aa79f', '#9c8264'); px(at(6), 22, 40, 14, '#7e95a3'); px(at(6), 20, 40, 2, '#e9ecef'); px(at(6) + 6, 15, 7, 5, '#b9c2c8'); if (T % 4 < 2) px(at(6) + 8, 11, 2, 3, '#ffffff99'); px(at(82), 8, 13, 28, '#e4e9ec'); px(at(82), 19, 13, 1, '#a9b4ba'); lamp(at(52)); void o; },
    fridge: () => { px(0, 0, W, H, '#0b0e1d'); px(0, FLOOR, W, 8, '#080a15'); const x = at(62); c.fillStyle = 'rgba(190,225,255,.10)'; c.beginPath(); c.moveTo(x, 6); c.lineTo(0, FLOOR + 8); c.lineTo(x, FLOOR + 8); c.fill(); px(x, 5, 16, 33, '#dfeaf2'); px(x + 2, 7, 12, 29, T % 11 ? '#f7fcff' : '#dcebf5'); [15, 23, 30].forEach((y) => px(x + 2, y, 12, 1, '#b9cbd6')); px(x + 17, 5, 5, 33, '#8d9aa6'); },
    bedroom: () => { px(0, 0, W, H, '#141a33'); px(0, FLOOR, W, 8, '#0f1427'); win(at(70), 6, 18, 14, '#26325f'); px(at(70) + 11, 8, 4, 4, '#f4ecc0'); px(at(8), 29, 30, 3, '#4b5a8a'); px(at(8), 32, 30, 5, '#36426c'); px(at(8), 26, 7, 4, '#d9dfef'); },
    dining: () => { wall('#ecd9b4', '#bd9a66', '#a8764a'); lamp(at(50)); px(at(34), 28, at(32), 3, '#c98f58'); px(at(37), 31, 2, 6, '#7c5736'); px(at(63), 31, 2, 6, '#7c5736'); px(at(44), 25, 6, 3, '#fff'); px(at(54), 25, 6, 3, '#e8925a'); if (T % 4 < 2) { px(at(45), 21, 1, 3, '#ffffffaa'); px(at(56), 20, 1, 3, '#ffffffaa'); } win(at(8), 8, 15, 12, '#f2b56b'); },
    class: () => { wall('#e2dcc4', '#a08f68', '#b98f5d'); px(at(24), 5, at(46), 16, '#6b4f33'); px(at(24) + 1, 6, at(46) - 2, 14, '#2f5d4a'); px(at(28), 9, 14, 1, '#dfe9d8'); px(at(28), 13, 20, 1, '#b9ccb6'); win(at(82), 6, 16, 15, '#9fd3ef'); [14, 46, 78].forEach((k) => desk(at(k), 32, 13)); },
    lockers: () => { wall('#d5d0be', '#9b9172', '#9d8a68'); for (let i = 0; i < Math.floor(W / 11); i++) for (let r = 0; r < 3; r++) { px(2 + i * 11, 6 + r * 10, 9, 8, '#8b9a8f'); px(3 + i * 11, 7 + r * 10, 7, 6, '#4a5850'); if ((i * 3 + r) % 7 !== 3) px(4 + i * 11, 11 + r * 10, 5, 2, '#f2f0e6'); } },
    yard: () => { px(0, 0, W, 30, '#9fd3ef'); px(at(10), 6, 14, 3, '#fff'); px(at(60), 9, 18, 3, '#fff'); px(at(34), 12, at(46), 20, '#e6dcc2'); for (let i = 0; i < 6; i++) px(at(37) + i * 8, 16, 5, 5, '#7fa6bd'); px(at(54), 24, 6, 8, '#7b5b3b'); px(0, 30, W, 16, '#d6bd8c'); px(at(6), 20, 2, 12, '#6b4d32'); px(at(6) - 5, 12, 12, 9, '#e7a4b4'); },
    ground: () => { px(0, 0, W, 26, '#8fd0ee'); for (let i = 0; i < W; i += 9) px(i, 8 + (i % 2), 5, 3, ['#e25d4e', '#f3d04c', '#58a773'][(i / 9) % 3]); px(0, 24, W, 3, '#6da36c'); px(0, 27, W, 19, '#d3a670'); px(0, 34, W, 1, '#f4ead4'); px(0, 42, W, 1, '#f4ead4'); },
    library: () => { wall('#cdbd9b', '#8f7a52', '#8c6a45'); [4, 24, 70, 88].forEach((k) => shelf(at(k), 4, 18, 32, BOOK)); desk(at(40), 30, 22); px(at(44), 28, 8, 2, '#fff'); },
    toys: () => { wall('#f3d7dc', '#d293a2', '#c9b28a'); [6, 74].forEach((k) => { px(at(k), 6, 24, 30, '#8d6a9a'); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) px(at(k) + 2 + i * 7, 8 + r * 9, 5, 6, ['#f3d04c', '#58a7d6', '#e25d4e', '#6dbb74'][(i + r) % 4]); }); px(at(38), 3, at(24), 7, '#e25d4e'); px(at(40), 5, at(20), 3, '#fff'); },
    stage: () => { px(0, 0, W, H, '#4a1f2c'); for (let i = 0; i < W; i += 6) px(i, 0, 3, 33, '#7a2c3c'); px(0, 0, W, 5, '#a63a4a'); c.fillStyle = 'rgba(255,240,180,.16)'; c.beginPath(); c.moveTo(at(50), 0); c.lineTo(at(16), FLOOR); c.lineTo(at(84), FLOOR); c.fill(); px(0, FLOOR - 4, W, 12, '#b98a55'); },
    counter: () => { wall('#d7ddd9', '#9fb0a8', '#a79f8c'); px(at(58), 26, at(42), 12, '#8a745a'); px(at(58), 24, at(42), 2, '#c9b28f'); px(at(66), 5, 22, 8, '#20332c'); px(at(66) + 4, 7, 3, 4, '#ff7b5e'); px(at(66) + 9, 7, 3, 4, '#ff7b5e'); px(at(66) + 14, 7, 3, 4, T % 6 < 3 ? '#ff7b5e' : '#4b2a24'); px(at(10), 28, 16, 3, '#5f86a8'); },
    conbini: () => { px(0, 0, W, H, '#141a33'); stars(); px(at(22), 10, at(64), 28, '#e9f2f1'); px(at(22), 6, at(64), 5, '#3f9c6f'); px(at(22), 8, at(64), 1, '#f2f2f2'); px(at(26), 15, at(24), 16, '#bfe6ee'); px(at(56), 15, at(26), 16, '#bfe6ee'); for (let i = 0; i < 6; i++) px(at(27) + i * 4, 24, 3, 5, BOOK[i % 5]); px(0, FLOOR, W, 8, '#2c3352'); px(at(22), FLOOR, at(64), 3, '#5d6fa0'); },
    alley: () => { px(0, 0, W, H, '#0d1020'); px(0, 0, at(26), FLOOR, '#1c2138'); px(at(78), 0, W, FLOOR, '#1a1f35'); px(at(84), 10, 8, 6, T % 7 ? '#d65a7a' : '#4a2333'); px(at(8), 16, 6, 7, '#e0c15a'); px(0, FLOOR, W, 8, '#151a2e'); for (let i = 0; i < 14; i++) px((i * 29 + T * 3) % W, (i * 17 + T * 9) % 40, 1, 3, '#4b5a8a'); },
    site: () => { px(0, 0, W, FLOOR, '#f2b98a'); px(0, 18, W, 20, '#f6d2a3'); px(at(72), 4, 2, 34, '#d59b2a'); px(at(50), 4, at(40), 2, '#d59b2a'); px(at(56), 6, 1, 10, '#6b5137'); px(at(55), 16, 4, 3, '#8a745a'); for (let i = 0; i < 4; i++) { px(at(6) + i * 9, 12, 1, 26, '#7d8790'); } [14, 22, 30].forEach((y) => px(at(6), y, 30, 1, '#7d8790')); px(0, FLOOR, W, 8, '#a57a4e'); for (let i = 0; i < W; i += 8) px(i, FLOOR, 4, 2, '#f2c230'); },
    office: () => { wall('#d5dbe3', '#a3adba', '#8791a0'); [8, 30, 74].forEach((k) => { win(at(k), 5, 16, 12, '#a9d6ee'); }); [10, 84].forEach((k) => { desk(at(k), 30, 16); px(at(k) + 4, 23, 8, 6, '#2b3346'); px(at(k) + 5, 24, 6, 4, '#8fd0ee'); }); },
    officenight: () => { wall('#39415c', '#2a3047', '#262b40'); [8, 40, 74].forEach((k) => win(at(k), 5, 16, 12, '#10162e')); px(at(74) + 3, 9, 2, 2, '#ffd97a'); [8, 46, 82].forEach((k) => { desk(at(k), 30, 16); px(at(k) + 4, 23, 8, 6, '#151a2c'); px(at(k) + 5, 24, 6, 4, (T + k) % 5 ? '#9fe0ff' : '#7cc4e6'); }); },
    city: () => { px(0, 0, W, FLOOR, '#a9d6ee'); for (let i = 0; i < 9; i++) { const h = 14 + ((i * 7) % 16), x = i * 15 - 2; px(x, FLOOR - h, 13, h, ['#7d8fa8', '#93a3b8', '#6d7f98'][i % 3]); for (let r = 0; r < h / 5 - 1; r++) for (let k = 0; k < 3; k++) px(x + 2 + k * 4, FLOOR - h + 2 + r * 5, 2, 2, '#e9f2f7'); } px(0, FLOOR, W, 8, '#6d7480'); for (let i = 0; i < W; i += 10) px(i, FLOOR + 5, 5, 1, '#e8e2c8'); },
    cafe: () => { wall('#c9a27a', '#8a6544', '#6d4c33'); win(at(8), 6, 24, 16, '#f2d9a6'); lamp(at(50)); lamp(at(72)); px(at(42), 27, 16, 2, '#e9d3b0'); px(at(42) + 7, 29, 2, 8, '#5b4030'); px(at(42) + 3, 24, 3, 3, '#fff'); px(at(42) + 10, 24, 3, 3, '#fff'); shelf(at(84), 8, 15, 24, ['#fff', '#e8925a', '#8fb39a']); },
    park: () => { px(0, 0, W, 28, '#a9ddf0'); px(at(70), 5, 15, 3, '#fff'); px(0, 24, W, 6, '#7fb877'); px(0, 28, W, 18, '#9ccb84'); px(at(14), 14, 3, 20, '#6b4d32'); px(at(14) - 8, 5, 19, 13, '#5f9e5c'); px(at(70), 29, 20, 2, '#a8764a'); px(at(70), 24, 20, 2, '#a8764a'); px(at(70) + 2, 31, 1, 6, '#5b4030'); px(at(70) + 17, 31, 1, 6, '#5b4030'); if (T % 8 < 4) px(at(40), 36, 2, 1, '#6b6f7a'); },
    road: () => { px(0, 0, W, 26, '#a9ddf0'); [4, 34, 68].forEach((k, i) => { px(at(k), 12, 26, 18, ['#e6d3b0', '#d5bfa0', '#dcd2bd'][i]); px(at(k) - 2, 9, 30, 4, ['#a8483c', '#4f6f8f', '#7a6b52'][i]); px(at(k) + 5, 17, 6, 6, '#7fa6bd'); }); px(0, 30, W, 16, '#7a808c'); for (let i = 0; i < W; i += 12) px(i, 40, 7, 1, '#f2eedc'); },
    bus: () => { px(0, 0, W, H, '#d9dfe4'); for (let i = 0; i < 4; i++) { const x = 4 + i * 30; px(x, 6, 25, 15, '#9fd3ef'); px(x + ((T * 2 + i * 9) % 22), 12, 4, 9, '#6da36c'); } px(0, 24, W, 2, '#8fa0ac'); px(0, 38, W, 8, '#7a808c'); [10, 74].forEach((k) => { px(at(k), 26, 14, 12, '#4d7fb0'); }); },
    train: () => { px(0, 0, W, H, '#dfe4e6'); for (let i = 0; i < 4; i++) { const x = 4 + i * 30; px(x, 8, 24, 13, '#8fc4dd'); px(x + ((T * 3 + i * 7) % 20), 11, 4, 10, '#6d7f98'); } for (let i = 0; i < W; i += 11) { px(i + 5, 0, 1, 5, '#8b8f96'); px(i + 4, 5, 3, 3, '#f2f2f2'); } px(0, 26, W, 8, '#5f86a8'); px(0, 38, W, 8, '#8a8f97'); },
    hospital: () => { wall('#e8f0ef', '#a9c7c3', '#c4d0cd'); px(at(8), 27, 28, 3, '#fff'); px(at(8), 30, 28, 5, '#9fcac6'); px(at(8), 24, 6, 4, '#fff'); px(at(8) + 32, 10, 1, 27, '#9aa7ab'); px(at(8) + 30, 10, 5, 7, '#cfe8f5'); px(at(84), 6, 9, 9, '#fff'); px(at(84) + 4, 7, 2, 7, '#e25d4e'); px(at(84) + 1, 10, 7, 2, '#e25d4e'); },
    ward: () => { wall('#f3e6cf', '#cdb58c', '#cdb999'); win(at(8), 6, 20, 14, '#ffc98a'); px(at(28), 28, 34, 3, '#fff'); px(at(28), 31, 34, 5, '#b9d3e0'); px(at(28), 24, 8, 5, '#fff'); person(at(28) + 6, 30, { h: 9, head: 7, hair: '#d9d6d0', vol: 2, top: '#b9d3e0', bottom: '#b9d3e0', sleep: true }); },
    birthroom: () => { wall('#f0e9dc', '#cdbb9c', '#c9bba3'); win(at(8), 6, 20, 14, '#ffd9a0'); px(at(32), 28, 36, 3, '#fff'); px(at(32), 31, 36, 5, '#9fcac6'); px(at(32), 24, 8, 5, '#fff'); person(at(32) + 7, 30, { h: 10, head: 7, hair: '#4b332b', vol: 2, long: true, top: '#e9f2f1', bottom: '#e9f2f1', still: true }); px(at(86), 8, 9, 9, '#fff'); px(at(86) + 4, 9, 2, 7, '#e25d4e'); px(at(86) + 1, 12, 7, 2, '#e25d4e'); },
    // 転落の階段。o.from から o.to へ、主人公が動く
    stairs: (o, s, n) => { const bad = o.to > o.from; px(0, 0, W, H, bad ? '#1a0f18' : '#12241f'); for (let k = 0; k < 4; k++) { const x = at(4 + k * 23.5), y = 28 + k * 5; px(x, y, at(22), H - y, ['#4f8f6b', '#8a7430', '#8a4a32', '#5a2a30'][k]); px(x, y, at(22), 2, ['#7fd0a0', '#d0b250', '#d07a55', '#a04a50'][k]); } const k = Math.min(1, Math.max(0, (n - 2) / 4)); const pos = o.from + (o.to - o.from) * k; const hop = bad ? 0 : Math.sin(k * Math.PI) * 7; person(at(15 + pos * 23.5), 28 + pos * 5 - hop, me(s, { down: bad, tear: false })); },
    bar: () => { px(0, 0, W, H, '#2a1530'); px(0, FLOOR, W, 8, '#1a0d20'); shelf(at(6), 5, 34, 17, ['#e8c25a', '#d65a7a', '#7cb7ff', '#8fdc9f']); px(at(46), 28, at(44), 3, '#8a4a6a'); px(at(48), 31, at(40), 7, '#5a2d46'); px(at(56), 23, 2, 5, '#f7e6a8'); px(at(70), 23, 2, 5, '#f7e6a8'); if (T % 4 < 2) px(at(56), 21, 2, 1, '#fff'); lamp(at(52)); lamp(at(78)); },
    shop: () => { wall('#efe7ea', '#c7b3bb', '#c9b8a6'); [6, 68].forEach((k) => { px(at(k), 8, 32, 1, '#6d6d78'); for (let i = 0; i < 5; i++) px(at(k) + 2 + i * 6, 9, 5, 13 + (i % 2) * 3, ['#d0574a', '#33415f', '#e0b04a', '#8d68b0', '#4c8f9b'][i]); }); px(at(44), 8, 13, 26, '#b9d3e0'); },
    pharmacy: () => { wall('#eef5ee', '#a7cfae', '#cfd8cc'); [4, 22, 82].forEach((k) => shelf(at(k), 4, 17, 25, ['#fff', '#8fd0ee', '#f3b0b0', '#c7e6c0'])); px(at(56), 27, at(34), 11, '#7dbb8a'); px(at(56), 25, at(34), 2, '#fff'); },
    studio: () => { wall('#5b4a78', '#46375f', '#3a2e4f'); px(at(74), 8, 12, 12, '#fff6d6'); px(at(74) + 3, 11, 6, 6, '#5b4a78'); px(at(74) + 6, 20, 1, 18, '#2a2a36'); px(at(10), 10, 20, 13, '#151a2c'); px(at(10) + 1, 11, 18, 11, '#e25d4e'); px(at(10) + 8, 14, 5, 5, '#fff'); if (T % 6 < 3) px(at(74) + 5, 13, 2, 2, '#ff4f4f'); },
    door: () => { px(0, 0, W, H, '#1b2138'); px(0, FLOOR, W, 8, '#2c2f45'); px(at(52), 5, 24, 33, '#0c1022'); c.fillStyle = 'rgba(255,214,130,.16)'; c.fillRect(0, 0, at(52), H); px(at(52) - 1, 5, 1, 33, '#a8855c'); px(at(76), 5, 3, 33, '#8a6b45'); px(at(16), 4, 6, 5, '#ffe08a'); for (let i = 0; i < 6; i++) if ((i + T) % 5) px(at(54) + i * 4, 8 + (i * 5) % 14, 1, 1, '#cfd6ff'); },
    grave: () => { px(0, 0, W, H, '#8e97a8'); px(0, 30, W, 16, '#6f7d6a'); px(at(44), 14, 14, 20, '#5a606e'); px(at(44) - 3, 32, 20, 4, '#4a505c'); for (let i = 0; i < 18; i++) px((i * 23 + T * 2) % W, (i * 19 + T * 8) % 44, 1, 3, '#b9c2d3'); },
    sunset: () => { ['#5b3f6b', '#8d4f6d', '#c9685f', '#ee9a5b', '#f7c66f'].forEach((x, i) => px(0, i * 7, W, 7, x)); px(at(62), 20, 11, 11, '#fff0b0'); px(0, 32, W, 14, '#4f3a48'); for (let i = 0; i < 7; i++) px(i * 19, 26 - (i % 3) * 3, 12, 8 + (i % 3) * 3, '#5d4152'); },
    // 開いたままの、空のカプセル
    unborn: () => { for (let y = 0; y < H; y++) px(0, y, W, 1, ['#dfe0f4', '#e8e8f8', '#f1f0fb', '#f8f6fd'][Math.min(3, Math.floor(y / 11))]); const P = ['#ffd3ec', '#fff3c0', '#cbf7de', '#c9e2ff', '#e4d2ff'], x = at(50); for (let i = 0; i < 26; i++) px((i * 37) % W, (i * 23 + 460 - T) % H, 1 + (i % 2), 1 + (i % 2), P[i % 5]); px(x - 26, 41, 52, 1, '#cfcfe6'); const half = (a, b, up) => { for (let d = 0; d < 11; d++) { const w = Math.round(Math.sqrt(121 - d * d)), y = up ? b - d : b + d; px(a - w - 1, y, w * 2 + 2, 1, '#77729b'); for (let i = -w; i < w; i++) px(a + i, y, 1, 1, up ? (i < -3 ? '#fff' : '#ecebfa') : P[Math.min(4, Math.floor(((i + 11) / 22) * 5))]); } px(a - 12, b, 24, 1, '#77729b'); }; half(x - 13, 30, false); half(x + 14, 40, true); px(x - 22, 29, 19, 2, '#fff'); px(x - 17, 12 + (T % 8 < 4 ? 0 : 1), 9, 11, '#fff'); px(x - 15, 15 + (T % 8 < 4 ? 0 : 1), 5, 1, '#a7a3c4'); px(x - 15, 18 + (T % 8 < 4 ? 0 : 1), 4, 1, '#a7a3c4'); },
    candle: () => { px(0, 0, W, H, '#05060c'); const x = at(50); const f = T % 3; c.fillStyle = 'rgba(255,205,120,.09)'; c.beginPath(); c.arc(x, 20, 17 + f, 0, 7); c.fill(); c.fillStyle = 'rgba(255,205,120,.12)'; c.beginPath(); c.arc(x, 20, 9 + f, 0, 7); c.fill(); px(x - 2, 25, 5, 14, '#efe6d0'); px(x, 23, 1, 2, '#3a3440'); px(x - 1, 19 - (f === 1 ? 1 : 0), 3, 4, '#ffb84a'); px(x, 17 - (f === 1 ? 1 : 0), 1, 3, '#fff0b0'); px(x - 5, 39, 11, 1, '#6b5a3c'); },

    // ── 人を助ける場面 ──
    rain: () => { wall('#9aa39c', '#6f7a74', '#6a6f6c'); for (let i = 0; i < 4; i++) for (let r = 0; r < 3; r++) { px(2 + i * 9, 8 + r * 10, 8, 8, '#8b7a5c'); px(3 + i * 9, 9 + r * 10, 6, 6, '#4f4636'); if ((i + r) % 3) px(4 + i * 9, 13 + r * 10, 4, 2, '#f2f0e6'); } px(at(60), 0, W, 46, '#5f6f80'); px(at(60), 32, W, 14, '#4c5a68'); px(at(60) - 2, 0, 3, 46, '#4a4238'); for (let i = 0; i < 26; i++) px(at(60) + 2 + ((i * 11 + T) % (W - at(60))), (i * 17 + T * 9) % 44, 1, 4, '#a9c0d4'); const x = at(52); px(x + 8, 14, 1, 24, '#e8e2c8'); for (let i = 0; i < 5; i++) px(x + 8 - 9 + i, 14 - i, 19 - i * 2, 1, i % 2 ? '#ffd35c' : '#f0b92a'); },
    mailbox: () => { px(0, 0, W, 26, '#f2b98a'); px(0, 0, W, 9, '#e89a78'); px(0, 24, W, 15, '#8fae86'); for (let i = 0; i < 14; i++) px(i * 9 + 2, 23, 5, 2, '#8fae86'); px(at(52), 6, W, 34, '#d9cbb2'); px(at(48), 3, W, 5, '#7a5a48'); win(at(80), 13, 16, 12, T % 14 < 7 ? '#ffe2a0' : '#f5d48c'); px(at(80) + 9, 13, 7, 12, '#e7dcc6'); px(at(60), 14, 12, 25, '#6b4d38'); px(at(60) + 9, 27, 1, 2, '#ffd35c'); px(0, 38, W, 8, '#a58f74'); px(at(50) - 2, 26, 2, 14, '#5b5f68'); px(at(50) - 6, 20, 10, 8, '#c23b2e'); px(at(50) - 5, 22, 8, 1, '#5c1015'); px(at(50) - 4, T % 10 < 5 ? 19 : 20, 6, 3, '#f7f5ee'); for (let i = 0; i < 5; i++) px(at(4) + i * 9, 30, 2, 10, '#8a6d4c'); px(at(4), 32, 40, 1, '#8a6d4c'); },
    platform: () => { px(0, 0, W, 30, '#a9d6ee'); px(0, 0, W, 5, '#6d7480'); [12, 88].forEach((k) => px(at(k), 5, 3, 29, '#7d8790')); const x = ((T * 7) % (W * 2)) - W; px(x, 13, W, 14, '#e6eaee'); px(x, 22, W, 2, '#3f9c6f'); for (let i = 0; i < 7; i++) px(x + 4 + i * 16, 15, 9, 6, '#4a6078'); px(0, 27, W, 3, '#5b6068'); px(0, 30, W, 16, '#c3c0b6'); px(0, 32, W, 2, '#f2c230'); px(at(26), 34, 30, 2, '#4d7fb0'); px(at(26), 27, 30, 3, '#4d7fb0'); px(at(26) + 3, 36, 2, 5, '#3b4046'); px(at(26) + 25, 36, 2, 5, '#3b4046'); px(at(56), 7, 24, 5, '#23272e'); px(at(56) + 2, 9, 12, 1, T % 6 < 3 ? '#ffb04a' : '#8a5a24'); },

    // ── 長い夜に、誰かが来る ── ひとりの部屋 → ノック → 戸が開いて、灯りと一緒に入ってくる → となりに座る → 朝になる
    // o.who: 来た人、o.flash: 学生のときに助けた場面(先に少しだけ見せる)
    came: (o, s, n) => {
      const m = me(s), F = o.flash ? 9 : 0; // 全体で約10秒(1コマ0.26秒)
      if (n < F) { // 思い出。色のあせた昔の場面
        const young = Object.assign({}, s, { stage: { e: 'elem', m: 'mid', h: 'high', u: 'univ' }[o.id] || 'elem', slot: 0, job: null, prison: null });
        const [bg, ...cast] = o.flash; BG[bg](o, young, n); cast.forEach((x) => { const [name, k] = x.split(':'); CAST[name](at(Number(k || 50)), young); });
        c.fillStyle = 'rgba(226,178,110,.38)'; c.fillRect(0, 0, W, H); px(0, 0, W, 3, '#0a0b14'); px(0, H - 3, W, 3, '#0a0b14');
        const shut = n > F - 3 ? (n - F + 3) / 2 : 0; if (shut > 0) { c.fillStyle = `rgba(5,6,12,${Math.min(1, shut)})`; c.fillRect(0, 0, W, H); }
        return;
      }
      const k = Math.floor((n - F) * 1.5), dawn = Math.max(0, Math.min(1, (k - 27) / 16)), lit = Math.max(0, Math.min(1, (k - 9) / 7));
      const warm = (a, b, d) => fade(fade(a, b, lit), d, dawn);
      px(0, 0, W, H, warm('#141a33', '#4a3f52', '#e8cfa6')); px(0, FLOOR, W, 8, warm('#0f1427', '#3a2f3a', '#b98a5c')); px(0, FLOOR - 1, W, 1, warm('#1f2747', '#5f4f58', '#a87a50'));
      // 窓。月から、朝日へ
      const wx = at(12); px(wx - 1, 5, 22, 16, '#5b4a3a'); px(wx, 6, 20, 14, fade('#26325f', '#ffc98a', dawn)); if (dawn < 0.5) { px(wx + 12, 8, 4, 4, '#f4ecc0'); px(wx + 4, 10, 1, 1, '#cfd6ff'); px(wx + 8, 15, 1, 1, '#cfd6ff'); } else { px(wx + 6, 13, 8, 7, '#fff0b0'); px(wx, 17, 20, 3, '#d98a5a'); } px(wx + 10, 6, 1, 14, '#5b4a3a'); px(wx, 13, 20, 1, '#5b4a3a');
      // 布団
      px(at(4), 36, 26, 4, warm('#36426c', '#5b6790', '#8fa3d0')); px(at(4), 34, 7, 3, warm('#6a7394', '#b9bfd6', '#f3f1e8'));
      // 戸
      const dx = at(80), open = Math.max(0, Math.min(1, (k - 9) / 3));
      px(dx - 1, 5, 18, 34, '#4a3626'); if (open < 1) px(dx, 6, 16, 33, '#6b4d38'); if (open > 0) { px(dx, 6, Math.round(15 * open) + 1, 33, dawn > 0.5 ? '#fff3cf' : '#ffd98a'); px(dx + 15, 6, 2, 33, '#8a6244'); } else px(dx + 2, 23, 2, 2, '#ffd35c');
      if (open > 0 && dawn < 1) { c.fillStyle = `rgba(255,214,130,${0.2 * open * (1 - dawn)})`; c.beginPath(); c.moveTo(dx, 6); c.lineTo(at(30), H); c.lineTo(dx + 16, H); c.lineTo(dx + 16, 6); c.fill(); }
      if (k >= 3 && k < 9 && k % 3 < 2) { px(dx - 5, 18, 3, 1, '#ffe9a6'); px(dx - 6, 22, 4, 1, '#ffe9a6'); px(dx - 5, 26, 3, 1, '#ffe9a6'); } // ノック
      // 自分。うつむいて座っている。人が来ると、顔が上がる
      const X = at(38), near = k >= 19, G0 = FLOOR + 4;
      person(X, G0, Object.assign({}, m, { h: Math.round(m.h * 0.68), head: Math.max(7, Math.round(m.h * 0.34)), sit: true, still: k < 19, down: k < 16, tear: k >= 20 && k < 40, hat: null, bag: null, coat: null })); px(X - 4, G0 - 2, 10, 2, m.bottom);
      // 来た人
      if (k >= 10) {
        const V = VISITOR[o.who](s, m), walk = Math.min(1, (k - 10) / 8), x = Math.round(dx + 4 - (dx + 4 - (X + 15)) * walk);
        if (walk < 1) person(x, G0, Object.assign({}, V, { phase: k }));
        else { person(x, G0, Object.assign({}, V, { h: Math.round(V.h * 0.68), head: Math.max(7, Math.round(V.h * 0.34)), sit: true, bag: null })); px(x - 6, G0 - 2, 10, 2, V.bottom); }
        if (near) { // 持ってきたもの
          const y = G0 - 1, a = X + 7;
          if (o.who === 'friend') { px(x + 8, y - 7, 8, 8, '#f7f5ee'); px(x + 8, y - 4, 8, 1, '#3f9c6f'); px(x + 10, y - 9, 1, 2, '#d9d6cc'); px(x + 13, y - 9, 1, 2, '#d9d6cc'); }
          if (o.who === 'sodan') { px(x + 8, y - 5, 7, 6, '#4d7fb0'); px(x + 9, y - 6, 5, 6, '#f7f5ee'); px(x + 10, y - 4, 3, 1, '#9aa3b5'); px(x + 10, y - 2, 3, 1, '#9aa3b5'); }
          [a - 1, a + 3].forEach((q, i) => { px(q, y - 2, 3, 3, i ? '#e8925a' : '#f7f5ee'); if ((T + i) % 4 < 2) px(q + 1, y - 5, 1, 2, dawn > 0.5 ? '#b98a5c' : '#ffffffaa'); }); // あたたかい飲みもの
          for (let i = 0; i < 6; i++) { const z = (k * 1.2 + i * 9) % 26; px(X + 2 + ((i * 7) % 20), 30 - z, 1, 1, '#ffe08a'); }
        }
      }
      if (k < 3) { c.fillStyle = `rgba(5,6,12,${1 - k / 3})`; c.fillRect(0, 0, W, H); }
    },

    // ── 塀の中 ──
    cell: () => { px(0, 0, W, H, '#2b2f3a'); for (let y = 0; y < FLOOR; y += 6) for (let x = (y % 12 ? 0 : 5) - 5; x < W; x += 11) px(x, y, 10, 5, '#343947'); px(0, FLOOR, W, 8, '#1d2029'); px(at(66), 5, 16, 10, '#8fa9c8'); for (let i = 0; i < 5; i++) px(at(66) + 1 + i * 3.5, 5, 1, 10, '#14161d'); c.fillStyle = 'rgba(170,200,235,.13)'; c.beginPath(); c.moveTo(at(66), 15); c.lineTo(at(66) + 16, 15); c.lineTo(at(50), H); c.lineTo(at(26), H); c.fill(); px(at(74), 32, 24, 2, '#c9cdd6'); px(at(74), 34, 24, 5, '#5b6272'); px(at(74) + 1, 30, 6, 2, '#e8eaf0'); for (let x = 2; x < at(26); x += 6) px(x, 0, 2, H, '#0f1117'); px(0, 21, at(26), 2, '#0f1117'); },
    prisonwork: () => { wall('#a9b1ad', '#7c8682', '#6b7370'); [10, 40, 70].forEach((k) => { px(at(k), 5, 18, 9, '#cfe0ea'); for (let i = 0; i < 6; i++) px(at(k) + i * 3.4, 5, 1, 9, '#3b4046'); }); px(at(48), 28, 40, 3, '#b98a55'); px(at(50), 31, 2, 8, '#6b5137'); px(at(48) + 34, 31, 2, 8, '#6b5137'); for (let i = 0; i < 3; i++) { px(at(50) + i * 12, 21, 9, 7, '#d9b27a'); px(at(50) + i * 12, 21, 9, 1, '#f0d3a2'); } },
    gate: () => { ['#f7c66f', '#f9d692', '#fbe6b8'].forEach((x, i) => px(0, i * 10, W, 10, x)); px(0, 28, W, 18, '#b9ad94'); px(0, 8, at(34), 32, '#8c919b'); px(at(66), 8, W, 32, '#8c919b'); for (let y = 12; y < 40; y += 6) { px(0, y, at(34), 1, '#7b808b'); px(at(66), y, W, 1, '#7b808b'); } px(at(34) - 3, 5, 5, 35, '#6b707b'); px(at(66) - 2, 5, 5, 35, '#6b707b'); for (let i = 0; i < W; i += 5) if (i < at(34) || i > at(66)) { px(i, 5, 3, 1, '#4d525d'); px(i + 1, 4, 1, 3, '#4d525d'); } px(at(45), 16, 12, 6, '#fff3c9'); },

    // ── 製作者 ── 自慢げに立つ → 崖がくずれる → 落ちる → 穴から白旗。くり返す
    maker: (o, s, n) => {
      const k = n % 78, x = at(56), who = { h: 24, top: '#59607f', bottom: '#2f3a57', hair: '#2a2229', vol: 2 };
      const sky = () => ['#f0a56a', '#f2b87a', '#f5cb8f', '#f8dda8', '#fbeac4'].forEach((v, i) => px(0, i * 10, W, 10, v));
      const glasses = (y) => { px(x - 3, y, 3, 3, '#1c1a22'); px(x + 1, y, 3, 3, '#1c1a22'); px(x, y + 1, 1, 1, '#1c1a22'); px(x - 2, y + 1, 1, 1, '#cfe8f5'); px(x + 2, y + 1, 1, 1, '#cfe8f5'); };
      const rock = (a, y, w, l) => { px(a, y, w, l, '#7a5b48'); px(a, y, w, 2, '#7fae5e'); for (let i = 0; i < w * l / 34; i++) px(a + (i * 13) % Math.max(1, w - 3), y + 4 + (i * 7) % Math.max(1, l - 5), 3, 1, '#634737'); };
      if (k < 22) {
        sky(); px(at(82), 8, 9, 9, '#fff3cf');
        for (let i = 0; i < 5; i++) px(at(66) + i * 13, 40 - (i % 3) * 3, 14, 9, '#c98a63');
        const edge = x - 9, drop = k < 16 ? 0 : (k - 15) * (k - 15) * 0.9;
        rock(0, 28, edge, H); rock(edge + (k > 13 ? 1 : 0), 28 + drop, 19, 15);
        if (k > 9) for (let i = 0; i < Math.min(9, (k - 9) * 2); i++) px(edge - 1 + (i % 2), 28 + i * 2, 1, 2, '#2c1d18');
        const m = at(24); px(m - 6, 18, 13, 10, '#d8402f'); px(m - 1, 21, 3, 3, '#ffd23e'); px(m - 3, 25, 7, 2, '#7a1f18'); px(m - 5, 8, 11, 10, '#dff1fa'); ['#ffcf3f', '#5b9dff', '#4fc27a', '#e5383b', '#ffffff', '#ff9f7a'].forEach((v, i) => px(m - 4 + (i % 3) * 3, 11 + Math.floor(i / 3) * 3, 3, 3, v)); px(m - 6, 7, 13, 1, '#d8402f');
        const g = 28 + drop; person(x, g, Object.assign({ still: true }, who)); glasses(g - 20);
        if (k < 14) { px(x + 5, g - 16 - (k % 4 < 2 ? 2 : 0), 2, 4, who.top); px(x + 5, g - 18 - (k % 4 < 2 ? 2 : 0), 2, 2, '#f1c9a5'); } // 手を振る
        else { px(x + 8, g - 25, 2, 5, '#c23a2e'); px(x + 8, g - 19, 2, 2, '#c23a2e'); } // 気づいた
      } else if (k < 38) {
        const f = k - 22; sky();
        for (let y = -20; y < H + 20; y += 1) px(0, y, at(16) + ((((y + f * 9) % 23) + 23) % 23 > 11 ? 3 : 0), 1, (((y + f * 9) % 7) + 7) % 7 ? '#7a5b48' : '#634737'); // 上へ流れる崖
        for (let i = 0; i < 13; i++) px((i * 31 + 20) % W, H - ((f * 11 + i * 17) % (H + 12)), 1, 8, '#fff6df');
        for (let i = 0; i < 5; i++) px(x - 22 + i * 11, 8 + ((i * 13 + f * 2) % 32), 3, 3, '#7a5b48');
        const cy = 23 + Math.round(Math.sin(f * 0.9) * 2); // 90度ずつ回りながら落ちる
        c.save(); c.translate(x, cy); c.rotate((Math.floor(f / 2) % 4) * Math.PI / 2); c.translate(-x, -cy);
        person(x, cy + 12, Object.assign({ still: true }, who)); glasses(cy - 8); px(x - 7, cy - 6, 2, 7, who.top); px(x + 5, cy - 6, 2, 7, who.top); px(x - 7, cy - 8, 2, 2, '#f1c9a5'); px(x + 5, cy - 8, 2, 2, '#f1c9a5');
        c.restore();
      } else {
        const f = k - 38, q = f < 3 ? (f % 2 ? 2 : -1) : 0; sky();
        rock(0, -6, at(16), H); px(0, 34 + q, W, H, '#8a6a52'); px(0, 34 + q, W, 2, '#7fae5e');
        px(x - 5, 34 + q, 11, H, '#2c1d18'); px(x - 9, 38 + q, 4, 4, '#2c1d18'); px(x + 6, 38 + q, 4, 4, '#2c1d18'); // 人の形の穴
        if (f < 9) for (let i = 0; i < 8; i++) { const r = 5 + f * 2; px(x + Math.cos(i * 0.785) * r * 1.6, 32 - Math.abs(Math.sin(i * 0.785)) * r * 0.7, Math.max(1, 6 - f * 0.6), Math.max(1, 5 - f * 0.5), '#ead9bd'); } // 土けむり
        if (f > 10) { const up = Math.min(9, (f - 10) * 2), top = 44 - up; c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); px(x - 3, top, 7, H, '#f1c9a5'); px(x - 4, top, 9, 2, who.hair); if (T % 11) glasses(top + 3); c.restore(); }
        if (f > 13) { const wv = T % 4 < 2 ? 0 : 1, y = Math.max(16, 34 - (f - 13) * 5); px(x + 7, y, 1, 36 - y, '#6b4d32'); px(x + 8, y + wv, 5, 6, '#ffffff'); px(x + 13, y + 1 - wv, 4, 6, '#f0f0f0'); px(x + 6, 33, 3, 3, '#f1c9a5'); } // 白旗
        if (f > 20) { const b = f - 20, y = b < 4 ? b * 7 : b < 7 ? [23, 21, 25][b - 4] : 31, bx = x - 3 - (b > 3 ? Math.min(14, (b - 3) * 4) : 0); px(bx, y, 6, 3, '#ffffff'); px(bx, y + 3, 6, 3, '#e5383b'); } // 頭にカプセル
      }
    },

    // ── 選んだ結果 ── o.mood: plus / flat / minus、o.slope: その前の坂の段数、o.tumble: 転がり落ちた
    mood: (o, s, n) => {
      const k = Math.min(1, Math.max(0, (n - 2) / 6));
      if (o.mood === 'plus') {
        ['#2f5f8a', '#4f8fb0', '#8cc6c9', '#f7d98a'].forEach((x, i) => px(0, i * 10, W, 12, x));
        px(at(84), 6, 11, 11, '#fff0b0'); for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; px(at(84) + 5 + Math.cos(a) * (9 + (T % 4)), 11 + Math.sin(a) * (9 + (T % 4)), 2, 2, '#ffe08a'); }
        for (let i = 0; i < 6; i++) { const x = at(8 + i * 15); px(x, 40 - i * 4, at(15) + 1, H, '#3f7a5c'); px(x, 40 - i * 4, at(15) + 1, 2, '#8fe0ae'); }
        const st = k * 3.99, i = Math.floor(st), f = st - i;
        person(at(15 + (i + f) * 15), 40 - i * 4 - Math.sin(f * Math.PI) * 6 - (f > 0.5 ? 4 : 0), me(s, { down: false }));
        for (let j = 0; j < 9; j++) { const y = 36 - ((n * 2 + j * 7) % 34); px((j * 31 + 9) % W, y, 1, 3, '#fff6cf'); px((j * 31 + 8) % W, y + 1, 3, 1, '#fff6cf'); }
      } else if (o.mood === 'flat') {
        px(0, 0, W, 30, '#a9c3d6'); for (let i = 0; i < 4; i++) px(((i * 37 - n) % (W + 20) + W + 20) % (W + 20) - 16, 5 + (i % 2) * 6, 15, 3, '#dfe9f0');
        for (let i = 0; i < 7; i++) { const x = ((i * 24 - n * 2) % (W + 30) + W + 30) % (W + 30) - 22; px(x, 19 + (i % 3) * 3, 17, 14, ['#8fa3b5', '#9db0c0', '#8295a8'][i % 3]); }
        px(0, 30, W, 16, '#7f8b8f'); for (let i = 0; i < 9; i++) px(((i * 14 - n * 3) % (W + 14) + W + 14) % (W + 14) - 8, 42, 7, 1, '#e8e2c8');
        person(at(48), 40 - (n % 2), me(s, { phase: n }));
      } else {
        const d = Math.min(2, o.slope || 0), tum = o.tumble;
        px(0, 0, W, H, ['#2c1a26', '#210f1a', '#150810'][d]);
        for (let i = 0; i < 4; i++) px(0, i * 5, W, 2, ['#5a2430', '#451a26', '#30121d'][d]);
        const tilt = 0.1 + d * 0.13 + (tum ? 0.12 : 0), y0 = 17 - d * 2;
        for (let x = 0; x < W; x++) { const y = y0 + x * tilt * 0.8; const gap = x > W * 0.52 && x < W * 0.72 && n > 3; px(x, y + (gap ? Math.min(30, (n - 3) * 5) : 0), 1, H, x % 9 ? '#5b3a3e' : '#4a2c32'); px(x, y + (gap ? Math.min(30, (n - 3) * 5) : 0), 1, 1, '#a35a55'); }
        for (let i = 0; i < 8; i++) px(W * 0.52 + ((i * 11) % 22), (y0 + 18 + n * 3 + i * 6) % H, 2, 2, '#7a4a48');
        const x = W * (0.2 + 0.42 * k), drop = k >= 1 ? Math.min(tum ? 40 : 9, (n - 8) * (tum ? 6 : 3)) : 0;
        person(x, y0 + x * tilt * 0.8 + drop, me(s, { down: true, tear: n > 8 }));
        for (let i = 0; i < 12 + d * 10; i++) px((i * 29 + n) % W, (i * 17 + n * (3 + d)) % H, 1, 2, '#8a5a60');
      }
    },

    // ── 途中で終わる人生 ── 場面は死因がわかるところまで。その瞬間は描かず、暗転させる
    d_traffic: (o, s, n) => {
      const k = n % 60;
      if (k > 13 && k < 17) return dark(() => { px(at(40), 22, 6, 5, '#ffe9a6'); px(at(60), 22, 6, 5, '#ffe9a6'); });
      px(0, 0, W, 22, '#a9d6ee'); for (let i = 0; i < 8; i++) { const h = 9 + ((i * 7) % 9); px(i * 16 - 3, 22 - h, 14, h, ['#93a3b8', '#7d8fa8', '#a7b4c4'][i % 3]); }
      px(0, 22, W, 24, '#5d646f'); px(0, 22, W, 2, '#c9c3b4'); for (let i = 0; i < 6; i++) px(at(34), 25 + i * 4, at(24), 2, '#eceae0');
      px(at(90), 4, 2, 20, '#4b5058'); px(at(90) - 3, 4, 7, 11, '#23272e'); px(at(90) - 1, 5, 3, 4, '#4a2320'); px(at(90) - 1, 10, 3, 4, '#4fe08a');
      if (k <= 13) { person(at(12 + k * 2.6), 40, me(s, { phase: k })); if (k > 7) sedan(at(118 - (k - 7) * 8.5), 40, '#c23b2e'); return; }
      sedan(at(74), 41, '#c23b2e'); for (let i = 0; i < 9; i++) px(at(86) + i * 3, 41 + (i % 2), 2, 1, '#33373f');
      shoe(at(46), 38); px(at(39), 41, 7, 4, '#4c6a9a'); px(at(41), 40, 3, 1, '#4c6a9a');
      siren(at(14), 38);
    },
    d_murder: (o, s, n) => {
      const k = n % 64;
      if (k > 15 && k < 20) return dark();
      px(0, 0, W, H, '#0d1124'); for (let i = 0; i < 6; i++) { px(i * 22 - 4, 6 + (i % 3) * 4, 20, 34, i % 2 ? '#171c33' : '#1b213b'); if (i % 2) px(i * 22 + 4, 14, 3, 4, '#e0c15a'); }
      px(0, 36, W, 10, '#242a3f'); px(at(58), 5, 2, 32, '#3b415a'); px(at(58) - 6, 4, 9, 2, '#3b415a'); c.fillStyle = 'rgba(255,225,150,.16)'; c.beginPath(); c.moveTo(at(58) - 4, 6); c.lineTo(at(58) - 22, 44); c.lineTo(at(58) + 14, 44); c.fill();
      if (k <= 15) { person(at(30 + k * 1.7), 42, me(s, { phase: k })); person(at(2 + k * 2.6), 42, { h: 25, hair: '#0a0b12', vol: 4, skin: '#15161f', top: '#0a0b12', bottom: '#0a0b12', phase: k }); return; }
      siren(at(82), 38, true); px(at(48), 40, 9, 2, '#f3f1e8'); px(at(50), 37, 1, 3, '#6aa36f'); px(at(49), 35, 3, 3, '#fff'); px(at(53), 37, 1, 3, '#6aa36f'); px(at(52), 35, 3, 3, '#f7e6a8');
      tape(24, -0.05); tape(31, 0.06);
    },
    d_karoshi: (o, s, n) => {
      px(0, 0, W, H, '#1a2036'); for (let i = 0; i < 4; i++) { px(at(3 + i * 25), 4, 20, 14, '#0c1126'); px(at(3 + i * 25) + 4 + i * 3, 9, 2, 2, i === 1 ? '#ffd97a' : '#2b3558'); }
      px(0, 38, W, 8, '#12172a'); px(at(40), 3, 25, 11, '#0a0d18'); digits(at(40) + 3, 5, '3:12', T % 4 < 3 ? '#ff6b57' : '#c24a3c');
      const lit = n % 40 < 30; c.fillStyle = 'rgba(150,210,255,.10)'; c.fillRect(at(30), 14, at(42), 26);
      px(at(22), 31, at(56), 3, '#7d6a55'); px(at(24), 34, 2, 10, '#54463a'); px(at(76), 34, 2, 10, '#54463a');
      px(at(56), 18, 19, 12, '#0a0d18'); px(at(56) + 1, 19, 17, 10, lit ? '#a9dcff' : '#1d2b40'); if (lit) for (let i = 0; i < 4; i++) px(at(56) + 3, 21 + i * 2, [9, 13, 7, 3][i], 1, '#4d7fb0'); if (lit && T % 4 < 2) px(at(56) + 7, 27, 1, 1, '#1a2036'); px(at(56) + 8, 30, 3, 1, '#0a0d18');
      const m = me(s); px(at(38) - 6, 27, 12, 4, m.top); px(at(38) + 5, 29, 8, 2, m.top); px(at(38) + 3, 23, 9, 7, '#f1c9a5'); px(at(38) + 3, 22, 9, 3, m.hair); px(at(38) + 2, 23, 2, 5, m.hair); px(at(38) + 9, 27, 2, 1, '#8a5a48'); px(at(38) - 5, 34, 9, 9, '#2c3350');
      [26, 29, 31].forEach((x, i) => { px(at(x), 26, 3, 5, ['#3f9c6f', '#c23b2e', '#3f9c6f'][i]); px(at(x), 25, 3, 1, '#c9cdd6'); }); px(at(68) + 9, 23, 6, 8, '#f3f1e8'); for (let i = 0; i < 4; i++) px(at(68) + 10, 24 + i * 2, 4, 1, '#9aa3b5');
    },
    d_rousai: (o, s, n) => {
      const k = n % 60, sea = s.job && s.job.id === 'fisher';
      if (k > 12 && k < 16) return dark();
      if (sea) { px(0, 0, W, 22, '#5a6a80'); px(0, 6, W, 4, '#46546a'); for (let y = 20; y < H; y += 4) for (let x = 0; x < W; x += 9) px(x + ((n + y) % 9), y + ((x + n) % 3), 7, 3, ['#25486b', '#2f5a82', '#1d3a58'][(x + y) % 3]); const y = 22 + (n % 4 < 2 ? 0 : 1); px(at(40), y, 34, 8, '#e8e4d8'); px(at(40) + 3, y + 8, 28, 3, '#c23b2e'); px(at(40) + 20, y - 9, 9, 9, '#cfd8dc'); px(at(40) + 22, y - 7, 5, 3, '#5f86a8'); if (k <= 12) person(at(40) + 9, y + 1, me(s)); else { const b = at(22); px(b - 4, 36, 9, 7, '#ff7a3c'); px(b - 2, 38, 5, 3, '#25486b'); px(b - 4, 38, 2, 2, '#fff'); px(b + 3, 38, 2, 2, '#fff'); } return; }
      BG.site(o); px(at(4), 15, 36, 11, '#f7f5ee'); px(at(4), 15, 36, 1, '#2f9c5a'); px(at(4), 25, 36, 1, '#2f9c5a'); px(at(4) + 5, 17, 3, 7, '#2f9c5a'); px(at(4) + 3, 19, 7, 3, '#2f9c5a'); px(at(4) + 14, 18, 18, 2, '#2f9c5a'); px(at(4) + 14, 22, 12, 1, '#7a8594');
      if (k <= 12) { person(at(56), 42, Object.assign(me(s), { hat: '#f2c230', phase: k })); px(at(46), 2 + Math.max(0, k - 7) * 2.6, 26, 3, '#8a4a32'); return; }
      px(at(44), 40, 28, 3, '#8a4a32'); px(at(46), 37, 24, 3, '#a35a3c'); px(at(62), 38, 10, 4, '#f2c230'); px(at(62) + 2, 36, 6, 2, '#f2c230'); px(at(62) - 1, 42, 12, 1, '#d9a91c'); tape(33, 0.03); siren(at(88), 39);
    },
    d_illness: (o, s, n) => {
      const flat = n % 56 > 26;
      wall('#dfe9ea', '#a9c7c3', '#c4d0cd'); win(at(5), 6, 18, 13, '#8d9fc4'); px(at(14), 28, at(46), 4, '#fff'); px(at(14), 32, at(46), 5, '#9fb9c4'); px(at(14), 17, 2, 21, '#8a98a5'); px(at(14) + 2, 24, 9, 5, '#f7fafc');
      const m = me(s); px(at(14) + 5, 22, 8, 7, '#f1d6bd'); px(at(14) + 4, 21, 3, 7, m.hair); px(at(14) + 9, 25, 2, 1, '#8a5a48'); px(at(14) + 13, 25, at(46) - 15, 6, '#b9d3e0'); px(at(14) + 13, 25, at(46) - 15, 1, '#e4f0f6'); px(at(14) + 8, 27, 5, 2, '#bfe6ee');
      px(at(62), 8, 1, 30, '#9aa7ab'); px(at(62) - 3, 8, 7, 1, '#9aa7ab'); px(at(62) - 2, 10, 5, 7, '#cfe8f5'); if (T % 3) px(at(62), 18 + (T % 3) * 3, 1, 2, '#8fd0ff');
      px(at(72), 10, 24, 17, '#2a2f3a'); px(at(72) + 1, 11, 22, 14, '#07140e'); px(at(72) + 11, 27, 2, 11, '#6b7280');
      for (let i = 0; i < 21; i++) { const p = (i + n * 2) % 14; const y = flat ? 0 : { 4: -2, 5: -6, 6: 4, 7: -1 }[p] || 0; px(at(72) + 1 + i, 18 + y, 1, y ? 2 : 1, flat ? '#ff6b57' : '#5fe08a'); }
    },
    d_heat: (o, s, n) => {
      const old = E.age(s) >= 60, m = me(s);
      if (old) { wall('#e6b98a', '#b98a5a', '#b9a05a'); win(at(8), 6, 22, 16, '#fff0b0'); px(at(8) + 7, 9, 8, 8, '#ff9a3c'); px(at(40), 5, 26, 7, '#eceae0'); px(at(40), 10, 26, 1, '#b9b3a4'); px(at(40) + 21, 6, 2, 1, '#7a7468'); }
      else { px(0, 0, W, 28, '#f7c66f'); px(at(20), 2, 13, 13, '#fff6d6'); px(0, 26, W, 20, '#d9a566'); px(at(70), 14, 2, 18, '#7d8790'); px(at(80), 14, 2, 18, '#7d8790'); px(at(66), 13, at(30), 2, '#7d8790'); }
      px(at(88), 6, 6, 27, '#f7f5ee'); px(at(88) + 2, 8, 2, 20, '#e8d9d0'); px(at(88) + 2, 11, 2, 17, '#e23a2f'); px(at(88) + 1, 27, 4, 4, '#e23a2f'); digits(at(72), 22, '38', '#c23b2e'); px(at(72) + 9, 21, 2, 2, '#c23b2e');
      for (let i = 0; i < 6; i++) { const y = 34 - ((n + i * 5) % 26); px(at(12 + i * 13) + (Math.floor((n + i) / 2) % 2), y, 1, 4, '#fff3c9'); }
      px(at(30), 37, 34, 4, old ? '#d9dfef' : '#c9975a'); px(at(30) + 9, 33, 22, 5, m.top); px(at(30) + 28, 34, 6, 4, m.bottom); px(at(30) + 1, 31, 8, 7, '#f0a98a'); px(at(30), 31, 3, 7, m.hair); px(at(30) + 6, 34, 2, 1, '#8a3a30'); if (T % 4 < 2) px(at(30) + 8, 30, 1, 2, '#8fd0ff');
      if (old) { px(at(20), 27, 9, 9, '#8fb3c4'); px(at(20) + 3, 30, 3, 3, '#5f7f90'); px(at(20) + 4, 36, 1, 5, '#5f7f90'); } else { px(at(20), 38, 3, 6, '#bfe6ee'); px(at(20), 37, 3, 1, '#4d7fb0'); }
    },
    d_bath: (o, s, n) => {
      px(0, 0, W, H, '#cfe0e4'); for (let y = 0; y < 38; y += 7) px(0, y, W, 1, '#b4ccd2'); for (let x = 0; x < W; x += 9) px(x, 0, 1, 38, '#b4ccd2'); px(0, 38, W, 8, '#8fa9b0');
      win(at(8), 5, 20, 12, '#2b3558'); for (let i = 0; i < 7; i++) px(at(8) + 1 + ((i * 7 + n) % 18), 6 + ((i * 5 + n) % 10), 1, 1, '#fff');
      const m = me(s), x = at(34); px(x + 9, 17, 8, 9, '#f3b99a'); px(x + 8, 16, 10, 3, m.hair); px(x + 8, 18, 1, 4, m.hair); px(x + 10, 22, 2, 1, '#8a4a3a'); px(x + 14, 22, 2, 1, '#8a4a3a'); px(x + 9, 14, 8, 2, '#fff');
      px(x, 25, 48, 15, '#f7fafc'); px(x + 3, 25, 42, 3, '#8fd0dc'); px(x - 1, 24, 50, 2, '#dfe9ec'); px(x + 2, 40, 44, 2, '#b9c9ce');
      for (let i = 0; i < 9; i++) { const y = 24 - ((n + i * 4) % 22); px(x + 3 + i * 5 + (Math.floor((n + i) / 3) % 2) * 2, y, 3, 2, 'rgba(255,255,255,.75)'); }
      px(at(88), 27, 5, 8, '#e9f2f1'); px(at(88) + 1, 29, 3, 5, '#a8682e'); px(at(88) - 4, 35, 14, 2, '#8a6d4c'); px(at(88) - 3, 37, 1, 6, '#8a6d4c'); px(at(88) + 8, 37, 1, 6, '#8a6d4c');
    },
    d_disaster: (o, s, n) => {
      const k = n % 64, rise = Math.min(1, Math.max(0, (k - 6) / 22));
      px(0, 0, W, H, '#4a5364'); for (let i = 0; i < 5; i++) px(0, i * 5, W, 2, '#3d4656'); for (let i = 0; i < 30; i++) px((i * 23 + n * 3) % W, (i * 11 + n * 7) % H, 1, 3, '#7f8aa0');
      [40, 58, 76].forEach((q, i) => { px(at(q), 24, 16, 16, ['#cbb893', '#b3a283', '#c4b7a2'][i]); px(at(q) - 2, 20, 20, 5, ['#8a4438', '#4f6f8f', '#6b5f4c'][i]); px(at(q) + 5, 29, 5, 5, '#5f7f90'); }); px(at(92), 8, W, 38, '#4f6b4a');
      px(0, 40, W, 6, '#6d7480'); if (k < 22) person(at(66 - k * 0.8), 42, me(s, { phase: k }));
      for (let x = 0; x < W; x++) { const lead = x / W, up = Math.max(0, rise * 1.5 - lead) * 30, y = H - Math.min(27, up) + Math.sin(x / 4 + n / 2) * 1.5; if (up > 0) { px(x, y, 1, H, '#1f3348'); px(x, y, 1, 2, x % 5 ? '#9fb9cc' : '#e4eef4'); } }
      if (rise >= 1) { px(at(48), 27 + (n % 4 < 2 ? 0 : 1), 9, 2, '#b98a55'); px(at(70), 30, 5, 3, '#ff7a3c'); }
      px(at(6), 4, 1, 16, '#2a2f3a'); px(at(6) - 3, 3, 7, 4, '#c9cdd6'); if (T % 4 < 2) { px(at(6) + 6, 3, 1, 4, '#ff6b57'); px(at(6) + 8, 2, 1, 6, '#ff6b57'); }
    },
    d_feud: (o, s, n) => {
      const k = n % 60; if (k > 15 && k < 20) return dark();
      px(0, 0, W, H, '#0a0c18'); px(0, 0, at(24), 40, '#161a2c'); px(at(80), 0, W, 40, '#161a2c'); px(at(85), 9, 8, 7, T % 9 ? '#d65a7a' : '#8a3a52'); px(0, 38, W, 8, '#12162a');
      if (k <= 15) { const x = at(118 - Math.min(9, k) * 5.2); sedan(x, 41, '#05060c'); c.fillStyle = 'rgba(255,240,180,.18)'; c.beginPath(); c.moveTo(x - 15, 34); c.lineTo(0, 26); c.lineTo(0, 46); c.fill(); person(at(32), 42, me(s, { still: true })); if (k > 9) [58, 66].forEach((q) => person(at(q), 42, { h: 26, wide: 9, hair: '#05060c', skin: '#1b1d29', top: '#05060c', bottom: '#05060c' })); }
      else { px(at(30), 40, 13, 1, '#2b3558'); px(at(32), 36, 9, 3, '#c9cdd6'); px(at(30), 38, 13, 1, '#c9cdd6'); shoe(at(46), 40); }
      for (let i = 0; i < 26; i++) px((i * 29 + n * 2) % W, (i * 17 + n * 9) % H, 1, 4, '#3f4b78');
    },
    // 自死と虐待は、方法も場面も描かない。残されたもの・届かなかった声だけを置く
    // 眠れない夜の部屋 → 暗転 → 明け方の救急車 → 残された場所(理由で変わる) → 葬儀。方法も瞬間も描かない
    d_suicide: (o, s, n) => {
      const m = me(s), why = (s.cur && s.cur.why) || 'heart', bully = why === 'bully';
      const mourner = (k, h, hair, more) => person(at(k), 44, Object.assign({ h, hair, vol: 2, top: '#17171d', bottom: '#17171d', down: true, still: true }, more));
      if (n < 14) {
        const bed = at(26), wx = at(60);
        px(0, 0, W, H, '#1b1f38'); px(0, 39, W, 7, '#14162a'); px(wx - 2, 4, 26, 20, '#5b4a3a'); px(wx, 6, 22, 16, '#0d1024'); [[3, 3], [9, 6], [17, 2]].forEach(([x, y]) => px(wx + x, 6 + y, 1, 1, '#cfd6ff')); px(wx, 16, 22, 6, '#070918'); [[3, 18], [8, 17], [15, 19]].forEach(([x, y], i) => { if (n < 5 + i * 5) px(wx + x, y, 2, 2, '#ffd97a'); }); px(wx + 10, 6, 1, 16, '#5b4a3a');
        px(bed - 19, 26, 2, 15, '#5b4a3a'); px(bed + 19, 31, 2, 10, '#5b4a3a'); px(bed - 17, 32, 36, 6, '#3a4166'); px(bed - 17, 36, 36, 3, '#2b3152'); px(bed - 16, 29, 9, 4, '#565d84');
        const x = bed + 8, d = n % 12 < 6 ? 0 : 1; c.fillStyle = 'rgba(150,200,255,.12)'; c.fillRect(x + 2, 20, 16, 19);
        px(x - 4, 24 + d, 9, 9 - d, m.top); px(x - 3, 32, 12, 4, m.bottom); px(x + 7, 34, 3, 7, m.bottom); px(x + 1, 27 + d, 7, 2, m.top); px(x, 17 + d, 9, 8, '#d9b496'); px(x - 1, 16 + d, 10, 3, m.hair); px(x - 1, 17 + d, 3, 6, m.hair); px(x + 6, 22 + d, 1, 1, '#241c24');
        px(x + 13, 38, 5, 2, '#0d1024'); px(x + 14, 38, 3, 1, '#cfeaff');
        if (bully) { [0, 1, 2].forEach((i) => { if (n > 2 + i * 4) { px(x + 14 + i * 7, 31 - i * 5, 9, 5, '#cfeaff'); px(x + 16 + i * 7, 33 - i * 5, 5, 1, '#8c3034'); } }); px(at(82), 32, 10, 9, '#33415f'); px(at(82) + 2, 30, 6, 3, '#28304a'); } // 消えない通知と、通学かばん
        else if (why === 'money') for (let i = 0; i < 6; i++) { const q = at(56) + ((i * 17) % 40); px(q, 39 + (i % 3) * 2, 8, 4, i % 2 ? '#e8e4d8' : '#c8483a'); px(q + 1, 40 + (i % 3) * 2, 4, 1, '#5a5d67'); } // 床の督促状
      } else if (n < 32) { // 明け方。家の前に救急車が来ている
        ['#3a3f63', '#5d5a7d', '#96788c', '#d59f8e'].forEach((x, i) => px(0, i * 9, W, 10, x)); px(0, 36, W, 10, '#4a4c5c'); px(0, 36, W, 1, '#6b6d7d');
        px(0, 8, at(44), 29, '#8b8078'); px(0, 5, at(44) + 3, 4, '#4f4442'); win(at(7), 14, 12, 10, '#ffe2a0'); px(at(28), 16, 11, 21, '#ffe2a0'); px(at(28) - 1, 15, 13, 1, '#4a3b30'); px(at(28) + 11, 16, 2, 21, '#5a4334');
        siren(at(80), 41);
        const run = Math.min(1, (n - 14) / 8); person(at(68) - run * (at(68) - at(33)), 42, { h: 24, hair: '#2a2229', vol: 1, top: '#dfe8f0', bottom: '#3f5f94', hat: '#f3f1e8', phase: n });
        person(at(50), 44, { h: 23, hair: '#8f8c8a', vol: 1, top: '#5b6675', bottom: '#4a4450', down: true, still: true }); person(at(57), 45, { h: 17, hair: '#6d4a34', vol: 2, long: true, top: '#c08fa0', bottom: '#4a4450', down: true, still: true, tear: true });
      } else if (n < 52) {
        if (bully) { // 教室
          wall('#cfc6ae', '#a89a78', '#a98a5e'); px(at(20), 4, at(60), 15, '#8a6d4c'); px(at(20) + 1, 5, at(60) - 2, 13, '#2f5d4a');
          [18, 50, 82].forEach((k, i) => { const x = at(k); px(x - 9, 31, 18, 2, '#d9b27a'); px(x - 8, 33, 1, 9, '#6b7078'); px(x + 7, 33, 1, 9, '#6b7078'); if (i !== 1) { px(x - 5, 23, 10, 8, i ? '#5a6f94' : '#28304a'); px(x - 4, 16, 8, 8, '#f1c9a5'); px(x - 4, 15, 8, 4, i ? '#4b332b' : '#2a2229'); px(x - 2, 22, 1, 1, '#a87b5e'); px(x + 2, 22, 1, 1, '#a87b5e'); } });
          const x = at(50); px(x - 2, 25, 5, 6, '#f3f1e8'); px(x - 1, 27, 3, 2, '#9fc4d8'); [[-5, 19], [0, 16], [5, 19]].forEach(([q, y]) => { px(x + q / 2, y + 3, 1, 25 - y - 3, '#6aa36f'); px(x + q - 1, y, 4, 4, '#ffffff'); px(x + q, y + 1, 2, 2, '#f7e6a8'); }); // 花瓶
        } else { // 届きつづけた封筒と、鳴りつづける電話
          wall('#a39c98', '#857d78', '#6b645f'); win(at(8), 5, 22, 15, '#c9d3dc'); px(at(30), 29, 42, 2, '#8a6d4c'); px(at(30) + 2, 31, 2, 9, '#5b4a3a'); px(at(30) + 38, 31, 2, 9, '#5b4a3a');
          if (why === 'money') for (let i = 0; i < 7; i++) px(at(30) + 3 + (i % 2), 27 - i * 2, 14, 2, i % 2 ? '#f3f1e8' : '#c8483a');
          else if (why === 'alone') { px(at(30) + 5, 27, 10, 2, '#f3f1e8'); px(at(30) + 17, 25, 3, 4, '#d9e6ee'); px(at(30) + 14, 38, 6, 2, '#6b5344'); px(at(30) + 15, 33, 1, 5, '#6b5344'); for (let i = 0; i < 5; i++) px(at(74) - (i % 2), 38 - i * 2, 9, 2, i % 2 ? '#d9d6cc' : '#bdb9ae'); } // 一人ぶんの食器と、たまった新聞
          else { px(at(30) + 5, 16, 13, 13, '#8a6d4c'); px(at(30) + 6, 17, 11, 11, '#bfe0f0'); px(at(30) + 9, 21, 5, 5, '#f1c9a5'); px(at(30) + 9, 20, 5, 2, m.hair); px(at(30) + 8, 26, 7, 2, m.top); } // 笑っている写真
          px(at(30) + 24, 26, 6, 3, '#17171d'); if (n % 8 < 5) { px(at(30) + 25, 26, 4, 1, '#cfeaff'); const q = n % 2; px(at(30) + 21 - q, 22, 1, 3, '#fff'); px(at(30) + 32 + q, 22, 1, 3, '#fff'); }
          px(at(82), 7, at(100) - at(82), 32, '#efe2c4'); px(at(82) - 1, 7, 1, 32, '#4a3b30'); person(at(90), 41, { h: 23, hair: '#6d4a34', vol: 2, long: true, top: '#7dbb8a', bottom: '#4a5a4e', down: true, still: true, tear: true });
        }
      } else { // 葬儀。遺影と、参列する人
        const x = at(50);
        px(0, 0, W, H, '#d9d6de'); for (let i = 0; i < W; i += 12) px(i, 0, 6, 34, '#2b2b33'); px(0, 0, W, 3, '#17171d'); px(0, 38, W, 8, '#8f8a94'); px(x - 30, 4, 60, 35, '#f3f1f6');
        px(x - 28, 32, 56, 8, '#ffffff'); px(x - 28, 32, 56, 1, '#c9c4d0'); px(x - 20, 26, 40, 6, '#fbfafd'); px(x - 20, 26, 40, 1, '#c9c4d0');
        px(x - 8, 6, 17, 20, '#17171d'); px(x - 6, 8, 13, 16, '#c3d3e0'); px(x - 5, 20, 11, 4, m.top); px(x - 3, 11, 8, 9, '#f1c9a5'); px(x - 4, 10, 10, 3, m.hair); px(x - 4, 11, 1, 5, m.hair); px(x + 5, 11, 1, 5, m.hair); px(x - 1, 15, 1, 2, '#241c24'); px(x + 3, 15, 1, 2, '#241c24'); px(x, 18, 3, 1, '#b3705c'); // 笑っている写真
        for (let i = 0; i < 6; i++) { px(x - 8 + i, 6, 1, 6 - i, '#000'); px(x + 8 - i, 6, 1, 6 - i, '#000'); }
        for (let i = 0; i < 16; i++) { const q = x - 27 + i * 3.5, y = i % 2 ? 29 : 27; if (Math.abs(q - x) < 9) continue; px(q, y + 3, 1, 3, '#6aa36f'); px(q - 1, y, 3, 3, i % 3 ? '#ffffff' : '#f7e6a8'); px(q, y + 1, 1, 1, '#e0b04a'); }
        [-13, 13].forEach((q) => { px(x + q, 28, 2, 5, '#efe6d0'); px(x + q, 25 + (n % 4 < 2 ? 0 : 1), 2, 2, '#ffb84a'); });
        mourner(9, 24, '#8f8c8a', { vol: 1 }); mourner(20, 23, '#6d4a34', { long: true, tear: true }); mourner(82, bully ? 21 : 24, '#2a2229'); mourner(92, bully ? 21 : 23, '#4b332b', { long: true, tear: true });
      }
      const cut = (a, b, e) => (n < a ? 0 : n < b ? (n - a) / (b - a) : n < e ? 1 - (n - b) / (e - b) : 0), shut = Math.max(cut(9, 14, 18), cut(27, 32, 36), cut(47, 52, 57)); if (shut > 0) { c.fillStyle = `rgba(3,4,8,${Math.min(1, shut)})`; c.fillRect(0, 0, W, H); }
    },
    // 閉まったドアの奥でうずくまる子。人が来ては、帰っていく → 窓の灯りが消える → 玄関の花。暴力は描かない
    d_abuse: (o, s, n) => {
      const room = at(46), late = n > 34, m = me(s), g = 41;
      px(0, 0, W, H, late ? '#8d97a6' : '#2b3350'); if (!late) [[62, 4], [74, 9], [90, 3], [97, 12]].forEach(([k, y]) => px(at(k), y, 1, 1, '#cfd6ff'));
      px(room + 12, 22, W, 18, late ? '#77808f' : '#232a44'); px(0, 40, W, 6, late ? '#5b616d' : '#1a1f33');
      px(0, 2, room + 12, 39, late ? '#a89a86' : '#4d4640'); px(0, 0, room + 15, 3, late ? '#6f5a4a' : '#332a28');
      const on = n < 29; // 部屋の中(断面)
      px(3, 8, room - 8, 31, on ? '#4a4152' : '#0c0d14'); px(3, 36, room - 8, 3, on ? '#372f3f' : '#08090e');
      if (on) {
        px(Math.round(room / 2), 8, 1, 4, '#2a2a36'); px(Math.round(room / 2) - 2, 12, 5, 2, n > 22 && n % 6 < 3 ? '#6b6450' : '#e0c98a'); // 切れかけの灯り
        const x = 13, d = n % 10 < 5 ? 0 : 1; // ひざを抱えて、背中を丸めている
        px(x - 4, 29, 6, 8, '#7d86a0'); px(x, 31, 6, 6, '#5a6280'); px(x + 5, 35, 3, 2, '#e3bd9c'); px(x - 2, 31, 7, 2, '#8d96b0'); px(x - 3, 23 + d, 8, 7, '#e3bd9c'); px(x - 4, 22 + d, 9, 3, m.hair); px(x - 4, 24 + d, 2, 4, m.hair); px(x + 3, 27 + d, 1, 1, '#241c24');
        px(room - 18, 34, 6, 3, '#8a7a5c'); px(room - 17, 33, 4, 1, '#5b5344'); // 空の器
      }
      px(room, 14, 10, 27, late ? '#4c6078' : '#2f3d52'); px(room + 1, 15, 8, 25, late ? '#5a7290' : '#38495f'); px(room + 7, 27, 1, 3, '#c9cdd6'); // 玄関
      if (!late) { // 近所の人、先生、役所の人。呼び鈴の前で止まり、帰っていく
        const turn = Math.floor(n / 9), k = n % 9, stop = room + 20;
        if (turn < 3) { const x = k < 4 ? W + 6 - ((W + 6 - stop) * k) / 3.4 : k < 6 ? stop : stop + ((W + 8 - stop) * (k - 5)) / 3.4;
          person(Math.max(stop, x), g + 2, [{ h: 20, hair: '#d9d6d0', vol: 3, top: '#9a7a9c', bottom: '#5f5a66' }, { h: 23, hair: '#4b332b', vol: 2, long: true, top: '#cf6f52', bottom: '#4d5a78' }, { h: 24, hair: '#2a2229', vol: 2, top: '#33415f', bottom: '#28344e', coat: '#f6f7fb', bag: '#6b5137' }][turn]);
          if (k >= 4 && k < 6) { px(stop - 4, 9, 11, 6, '#f3f1e8'); px(stop - 1, 15, 2, 2, '#f3f1e8'); [0, 3, 6].forEach((q) => px(stop - 2 + q, 12, 1, 1, '#4a3b30')); } }
      } else {
        [[-4, '#fff'], [0, '#f7e6a8'], [4, '#f3b0b0'], [12, '#fff'], [16, '#cfe0ff']].forEach(([q, col]) => { px(room + 1 + q, 37, 1, 6, '#6aa36f'); px(room + q, 35, 3, 3, col); }); px(room + 7, 39, 4, 5, '#f3f1e8'); px(room + 8, 40, 2, 2, '#e8925a'); // 花と、ジュース
        [[70, 20, '#d9d6d0', '#9a7a9c'], [81, 23, '#4b332b', '#cf6f52'], [92, 24, '#2a2229', '#33415f']].forEach(([k, h, hair, top]) => person(at(k), g + 2, { h, hair, vol: 2, top, bottom: '#3d434f', down: true, still: true }));
      }
      const shut = n < 30 ? 0 : n < 35 ? (n - 29) / 5 : n < 41 ? 1 - (n - 34) / 7 : 0; if (shut > 0) { c.fillStyle = `rgba(3,4,8,${Math.min(1, shut)})`; c.fillRect(0, 0, W, H); }
    },
  };
  // 2つの色をまぜる
  const fade = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  // 長い夜に来る人。saved は、学生のときに助けた人で、自分と同じだけ年をとっている
  const VISITOR = {
    sodan: () => ({ h: 24, hair: '#4b332b', vol: 2, long: true, top: '#5f86a8', bottom: '#3a4a5c', bag: '#6b5137' }),
    friend: () => ({ h: 24, hair: '#2a2229', vol: 3, top: '#6aa36f', bottom: '#4a5a7a', bag: '#f7f5ee' }),
    tonari: () => ({ h: 21, hair: '#8f8c8a', vol: 3, top: '#c98a6a', bottom: '#5f5a66' }),
    saved: (s, m) => ({ h: Math.max(20, m.h - 1), hair: m.hair === '#2a2229' ? '#4b332b' : m.hair, vol: 2, long: true, top: E.age(s) < 15 ? '#28304a' : E.age(s) < 19 ? '#5a6f94' : '#d98aa0', bottom: '#4a4450' }),
  };
  // 死因の場面で使う部品
  function dark(more) { px(0, 0, W, H, '#050509'); if (more) more(); }
  function sedan(x, g, color) { px(x - 15, g - 9, 31, 7, color); px(x - 8, g - 15, 18, 7, color); px(x - 6, g - 14, 7, 5, '#bcd8e6'); px(x + 2, g - 14, 7, 5, '#bcd8e6'); px(x - 16, g - 7, 2, 3, '#ffe9a6'); [-10, 7].forEach((d) => { px(x + d, g - 4, 6, 6, '#14151b'); px(x + d + 2, g - 2, 2, 2, '#8a8f97'); }); }
  function siren(x, g, police) { px(x - 14, g - 9, 28, 9, '#f3f1e8'); px(x - 14, g - 14, 21, 6, '#f3f1e8'); if (police) px(x - 14, g - 5, 28, 4, '#17171d'); else { px(x - 14, g - 6, 28, 1, '#e23a2f'); px(x - 8, g - 13, 2, 6, '#e23a2f'); px(x - 10, g - 11, 6, 2, '#e23a2f'); } px(x + 2, g - 13, 5, 4, '#8fb3c4'); px(x - 4, g - 16, 6, 2, T % 4 < 2 ? '#ff4a3c' : '#6a1a20'); if (T % 4 < 2) { c.fillStyle = 'rgba(255,70,50,.16)'; c.beginPath(); c.arc(x - 1, g - 15, 14, 0, 7); c.fill(); } [-9, 5].forEach((d) => px(x + d, g - 2, 5, 4, '#14151b')); }
  function tape(y, tilt) { for (let x = 0; x < W; x++) px(x, y + x * tilt, 1, 3, Math.floor(x / 5) % 2 ? '#17171d' : '#f2c230'); }
  function shoe(x, y) { px(x, y, 3, 3, '#f3f1e8'); px(x, y + 2, 7, 2, '#f3f1e8'); px(x, y + 4, 7, 1, '#c23b2e'); }
  const GLYPH = { 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '111', '001', '111'], 8: ['111', '101', '111', '101', '111'], ':': ['0', '1', '0', '1', '0'] };
  function digits(x, y, text, color) { [...text].forEach((ch) => { GLYPH[ch].forEach((row, r) => [...row].forEach((b, i) => { if (b === '1') px(x + i, y + r, 1, 1, color); })); x += GLYPH[ch][0].length + 1; }); }

  // ── 人 ──
  // x は中心、g は足元。h は身長(ドット)
  function person(x, g, o) {
    const h = o.h, head = o.head || Math.max(7, Math.round(h * 0.34)), hw = Math.max(7, head);
    const leg = o.sleep || o.sit ? 0 : Math.max(2, Math.round((h - head) * 0.38));
    const body = Math.max(3, h - head - leg);
    const bw = o.wide || Math.max(5, Math.round(h * 0.28));
    const bob = o.still ? 0 : (T + (o.phase || 0)) % 4 < 2 ? 0 : 1;
    const top = g - h + bob;
    const skin = o.skin || '#f1c9a5';
    if (leg) { px(x - bw / 2, g - leg, 2, leg, o.bottom); px(x + bw / 2 - 2, g - leg, 2, leg, o.bottom); }
    px(x - bw / 2, top + head, bw, body - bob, o.top);
    px(x - bw / 2 - 1, top + head + 1, 1, Math.max(2, body - 2), o.top);
    px(x + bw / 2, top + head + 1, 1, Math.max(2, body - 2), o.top);
    if (o.coat) { px(x - 1, top + head, 2, body - bob, o.coat); }
    // 頭
    const l = Math.round(x - hw / 2);
    px(l + 1, top, hw - 2, head, skin);
    px(l, top + 1, hw, head - 2, skin);
    const vol = o.vol === undefined ? 2 : o.vol;
    if (vol >= 4) { px(l - 1, top - 2, hw + 2, 4, o.hair); px(l - 2, top, 3, 4, o.hair); px(l + hw - 1, top, 3, 4, o.hair); }
    else if (vol === 3) { px(l, top - 1, hw, 3, o.hair); px(l, top + 1, 1, 3, o.hair); px(l + hw - 1, top + 1, 1, 3, o.hair); }
    else if (vol === 2) { px(l + 1, top, hw - 2, 2, o.hair); px(l, top + 1, 1, 2, o.hair); px(l + hw - 1, top + 1, 1, 2, o.hair); }
    else if (vol === 1) { px(l + 1, top, hw - 2, 1, o.hair); }
    else { px(l, top + 2, 1, 2, o.hair); px(l + hw - 1, top + 2, 1, 2, o.hair); }
    if (o.long) { px(l - 1, top + 1, 2, head + 1, o.hair); px(l + hw - 1, top + 1, 2, head + 1, o.hair); }
    const ey = top + Math.round(head * 0.52);
    const blink = o.sleep || (T + (o.phase || 0) * 5) % 17 === 0;
    const e1 = l + Math.round(hw * 0.25), e2 = l + hw - 1 - Math.round(hw * 0.25);
    px(e1, ey + (o.down ? 1 : 0), 1, blink ? 1 : 2, blink ? '#a87b5e' : '#241c24');
    px(e2, ey + (o.down ? 1 : 0), 1, blink ? 1 : 2, blink ? '#a87b5e' : '#241c24');
    if (o.tear) px(e2, ey + 2, 1, 1 + (T % 3), '#8fd0ff');
    if (o.hat) { px(l, top - 2, hw, 3, o.hat); px(l - 1, top + 1, hw + 2, 1, o.hat); }
    if (o.bag) px(x - bw / 2 - 3, top + head, 3, Math.max(4, body - 1), o.bag);
  }

  const JOBWEAR = {
    it: ['#5d6d92', '#2c3350'], nurse: ['#84c8c6', '#84c8c6'], nursery: ['#cf6f52', '#4d5a78'], host: ['#6a3591', '#3a1c52'], build: ['#4f7396', '#3a4a5c', '#f2c230'], apparel: ['#2f2d38', '#7a6b8a'], doctor: ['#f4f8fa', '#4d5a78', null, '#59a7a5'], pharm: ['#f4f8fa', '#4d5a78', null, '#8fb39a'], tube: ['#e25d4e', '#2c3350'], crime: ['#17171d', '#17171d'], freeter: ['#3f9c6f', '#33415f'], office: ['#33415f', '#28344e', null, '#f6f7fb'], gov: ['#5b6675', '#3f4856', null, '#f6f7fb'], care: ['#e8a0a8', '#5b6675'], truck: ['#6d8468', '#43553f', '#566a52'], teacher: ['#7a5a48', '#4a3a36', null, '#f6f7fb'], fire: ['#d9762e', '#3a3a44', '#d8dbe0'], fisher: ['#e6b430', '#e6b430', '#3d6a94'], factory: ['#7d8fa0', '#5d6f80', '#5d6f80'], comic: ['#d24a86', '#d24a86', null, '#fff'], heir: ['#3b2350', '#2c183d', null, '#fff8ec'], soba: ['#3d5c7a', '#28344e', '#fff'], none: ['#8a8f97', '#5f646c'],
  };

  const HAIRTONE = ['#2a2229', '#4b332b', '#6d4a34'];

  // いまの自分。身長・毛量・年齢・仕事が反映される
  function me(s, more) {
    const st = s.stage || 'infant';
    const age = E.age(s);
    const rank = (id) => ({ SSR: 2, SR: 1.4, HR: 0.8, R: 0.2, N: -0.4, D: -1.2, X: -2 }[s.genes[id].rank]);
    const base = age < 6 ? 13 : age < 9 ? 16 : age < 12 ? 18 : age < 15 ? 21 : 24;
    const thin = s.genes.hair.rank;
    const hv = { SSR: 4, SR: 3, HR: 3, R: 2, N: 2, D: 1, X: 1 }[thin] - (age >= 45 && !['SSR', 'SR', 'HR'].includes(thin) ? 1 : 0);
    const o = { h: base + (age < 6 ? 0 : Math.round(rank('height') * (age < 12 ? 0.6 : 1.2))), hair: age >= 65 ? '#d9d6d0' : age >= 55 ? '#8f8c8a' : HAIRTONE[s.genes.hair.i || 0], vol: Math.max(0, hv), top: '#4c8f9b', bottom: '#33415f', down: s.stats && s.stats.kokoro < 25, me: true };
    if (st === 'elem') Object.assign(o, { top: '#e6b84c', bottom: '#4d7fb0', bag: '#b8453c' });
    if (st === 'mid') Object.assign(o, { top: '#28304a', bottom: '#28304a' });
    if (st === 'high') Object.assign(o, { top: '#5a6f94', bottom: '#33415f', coat: '#f2efe4' });
    const job = s.job && !s.job.retired ? s.job.id : st === 'teen' ? 'build' : null;
    if (job && JOBWEAR[job]) { const [a, b, hat, coat] = JOBWEAR[job]; Object.assign(o, { top: a, bottom: b, hat, coat }); }
    if (age >= 65) Object.assign(o, { top: '#8a7a9c', bottom: '#5f5a66', hat: null });
    if (E.jailed(s)) Object.assign(o, { top: '#8b9a86', bottom: '#7a8876', hat: null, coat: null, bag: null });
    return Object.assign(o, more);
  }

  const folkOf = (s) => {
    const r = s.parents ? s.parents.people[0] : null;
    const man = r && (r.role === 'father' || r.role === 'grandpa');
    const old = r && (r.role === 'grandpa' || r.role === 'grandma');
    return { h: man ? 25 : 23, hair: old ? '#d9d6d0' : '#4b332b', vol: 2, long: !man && !old, top: man ? '#5b6675' : '#c08fa0', bottom: '#4a4450', phase: 2 };
  };
  const CAST = {
    me: (x, s) => person(x, FLOOR + 3, me(s)),
    inmate: (x, s) => { const m = me(s, { top: '#8b9a86', bottom: '#7a8876', coat: null, hat: null, bag: null, vol: 1, down: true }); person(x, FLOOR + 3, m); px(x - 3, FLOOR + 3 - m.h + 11, 6, 3, '#f3f1e8'); px(x - 2, FLOOR + 3 - m.h + 12, 4, 1, '#3b4046'); },
    folk: (x, s) => person(x, FLOOR + 3, folkOf(s)),
    oldfolk: (x, s) => person(x, FLOOR + 3, Object.assign(folkOf(s), { h: 20, hair: '#d9d6d0', vol: 1 })),
    kid: (x, s) => person(x, FLOOR + 3, { h: Math.min(22, me(s).h || 17), hair: '#4b332b', vol: 3, top: '#6aa36f', bottom: '#4a5a7a', phase: 1 }),
    kid2: (x, s) => person(x, FLOOR + 3, { h: Math.min(21, (me(s).h || 17) - 1), hair: '#2a2229', vol: 2, long: true, top: '#d98aa0', bottom: '#6b4a6b', phase: 3 }),
    sick: (x) => person(x, FLOOR + 1, { h: 15, head: 8, sit: true, hair: '#2a2229', vol: 2, long: true, skin: '#e3e0dc', top: '#5a6f94', bottom: '#33415f', down: true, still: true }),
    lostkid: (x) => person(x, FLOOR + 3, { h: 14, hair: '#2a2229', vol: 2, top: '#8b93a8', bottom: '#5a6072', down: true, still: true }),
    teen: (x) => person(x, FLOOR + 3, { h: 23, hair: '#4b332b', vol: 3, top: '#5a6f94', bottom: '#33415f', phase: 2 }),
    teenman: (x) => person(x, FLOOR + 3, { h: 23, hair: '#2a2229', vol: 3, top: '#5f6470', bottom: '#33363f', phase: x % 4, down: true }),
    senpai: (x) => person(x, FLOOR + 3, { h: 25, hair: '#d9a93f', vol: 4, top: '#2a2a33', bottom: '#5b3a5a', phase: x % 3 }),
    man: (x) => person(x, FLOOR + 3, { h: 25, hair: '#2a2229', vol: 2, top: '#33415f', bottom: '#28344e', coat: '#f6f7fb', phase: 1 }),
    woman: (x) => person(x, FLOOR + 3, { h: 23, hair: '#6d4a34', vol: 2, long: true, top: '#cf6f52', bottom: '#5a4650', phase: 3 }),
    boss: (x) => person(x, FLOOR + 3, { h: 25, hair: '#8f8c8a', vol: 1, wide: 9, top: '#5a4a3a', bottom: '#3a3028', phase: 2 }),
    teacher: (x) => person(x, FLOOR + 3, { h: 25, hair: '#2a2229', vol: 2, top: '#7a5a48', bottom: '#4a3a36', coat: '#f6f7fb', phase: 2 }),
    clerk: (x) => person(x, FLOOR - 1, { h: 24, hair: '#2a2229', vol: 2, long: true, top: '#5f86a8', bottom: '#5f86a8', phase: 1 }),
    doctor: (x) => person(x, FLOOR + 3, { h: 25, hair: '#4b332b', vol: 2, top: '#f4f8fa', bottom: '#4d5a78', coat: '#59a7a5', phase: 1 }),
    mate: (x, s) => person(x, FLOOR + 3, { h: 23, hair: E.age(s) >= 65 ? '#d9d6d0' : '#6d4a34', vol: 3, long: true, top: '#7dbb8a', bottom: '#4a5a4e', phase: 2 }),
    oldman: (x) => person(x, FLOOR + 3, { h: 20, hair: '#d9d6d0', vol: 1, top: '#8a7a5c', bottom: '#5f5a4c', phase: 3 }),
    oldlady: (x) => person(x, FLOOR + 3, { h: 19, hair: '#d9d6d0', vol: 3, top: '#9a7a9c', bottom: '#5f5a66', phase: 1 }),
    baby: (x) => { px(x - 6, 32, 12, 8, '#d9c7a4'); px(x - 5, 29, 10, 6, '#fdf6e6'); px(x - 2, 28, 5, 5, '#f8d8bb'); px(x - 1, 31, 1, 1, '#241c24'); px(x + 1, 31, 1, 1, '#241c24'); if (T % 2) { px(x + 6, 24, 1, 2, '#8fd0ff'); px(x - 7, 25, 1, 2, '#8fd0ff'); } },
    phone: (x) => { px(x, 26, 4, 6, '#151a2c'); px(x + 1, 27, 2, 4, T % 5 ? '#9fe0ff' : '#fff'); },
    piano: (x) => { px(x, 20, 24, 16, '#1c1a22'); px(x - 2, 27, 26, 3, '#f7f5ee'); for (let i = 0; i < 8; i++) px(x + i * 3, 27, 1, 2, '#1c1a22'); },
    gift: (x) => { px(x, 30, 11, 9, '#b98a55'); px(x + 4, 30, 2, 9, '#e8d9b8'); px(x, 29, 11, 2, '#a5763f'); },
    car: (x) => { px(x - 13, 27, 28, 8, '#4d7fb0'); px(x - 7, 21, 16, 7, '#4d7fb0'); px(x - 5, 22, 6, 5, '#cfe8f5'); px(x + 2, 22, 6, 5, '#cfe8f5'); px(x - 9, 33, 5, 5, '#1c1a22'); px(x + 6, 33, 5, 5, '#1c1a22'); },
    shout: (x) => { for (let i = 0; i < 3; i++) { const k = (T + i) % 4; px(x + i * 5, 14 - k, 2, 6 + k * 2, ['#e25d4e', '#ff8a5e', '#a83a3a'][i]); } },
    neko: (x) => { px(x - 4, 34, 9, 5, '#e6e0d2'); px(x + 3, 30, 5, 5, '#e6e0d2'); px(x + 3, 29, 1, 1, '#c98f58'); px(x + 7, 29, 1, 1, '#c98f58'); px(x - 2, 34, 3, 2, '#c98f58'); px(x + 4, 32, 1, 1, '#241c24'); px(x + 6, 32, 1, 1, '#241c24'); px(x - 6, T % 6 < 3 ? 31 : 32, 2, 4, '#c98f58'); px(x - 3, 39, 1, 1, '#b9b3a4'); px(x + 3, 39, 1, 1, '#b9b3a4'); },
    robot: (x) => { px(x - 6, 20, 13, 10, '#dfe6ec'); px(x - 4, 22, 9, 5, '#16283a'); px(x - 3, 23, 2, 2, T % 9 ? '#5fe0c0' : '#16283a'); px(x + 2, 23, 2, 2, T % 9 ? '#5fe0c0' : '#16283a'); px(x, 16, 1, 4, '#8a98a5'); px(x - 1, 15, 3, 2, T % 4 < 2 ? '#ff7b5e' : '#8a4a3e'); px(x - 4, 31, 9, 8, '#a9b8c5'); },
    flower: (x) => { px(x - 6, 32, 1, 6, '#6aa36f'); px(x - 7, 30, 3, 3, '#fff'); px(x + 5, 32, 1, 6, '#6aa36f'); px(x + 4, 30, 3, 3, '#f7e6a8'); },
    paper: (x) => { px(x - 6, 30, 14, 2, '#a5763f'); px(x - 2, 28, 7, 2, '#f7f5ee'); px(x - 5, 32, 1, 6, '#6b4d32'); px(x + 6, 32, 1, 6, '#6b4d32'); },
  };

  Sp.names = { bg: Object.keys(BG), cast: Object.keys(CAST) };

  // 暮らしぶり。部屋の絵が変わる
  const lookOf = (s) => {
    const val = s.parents ? E.q.val(s, 'income') : 0.5, grown = !!s.job, kane = s.stats ? s.stats.kane : 50;
    return { poor: grown ? kane < 25 : val <= 0.2, rich: grown ? kane > 70 : val >= 0.66 };
  };

  // 場面を表示する要素を作る
  Sp.scene = (spec, s, extra) => {
    const box = document.createElement('div');
    box.className = 'scene';
    box.setAttribute('aria-hidden', 'true');
    const cv = document.createElement('canvas');
    box.append(cv);
    const [bg, ...cast] = spec;
    const look = Object.assign(lookOf(s), extra);
    let frame = Math.floor(Math.random() * 20), n = 0;
    const draw = () => {
      const w = Math.max(80, Math.round((box.clientWidth || 340) / ((box.clientHeight || 138) / H))); // 1ドットの大きさは、場面の高さで決まる
      if (cv.width !== w) { cv.width = w; cv.height = H; }
      c = cv.getContext('2d'); W = w; T = frame++;
      c.clearRect(0, 0, W, H);
      BG[bg](look, s, n++);
      cast.forEach((x) => { const [name, k] = x.split(':'); CAST[name](at(Number(k || 50)), s); });
    };
    requestAnimationFrame(() => {
      draw();
      const calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (calm) { if (look.rest) { n = look.rest; draw(); } return; } // 動かさない設定では、最後のコマを見せる
      const timer = setInterval(() => (box.isConnected ? draw() : clearInterval(timer)), 260);
    });
    return box;
  };

  // PCの画面の下に置く、夜の町。age が進むほど、灯りが減っていく
  Sp.town = (cv, age) => {
    const S = 4, h = 62; cv.width = W = Math.ceil(root.innerWidth / S); cv.height = h; c = cv.getContext('2d'); c.clearRect(0, 0, W, h);
    const n0 = (i) => ((Math.imul(i + 11, 2654435761) >>> 8) % 1000) / 1000;
    const on = 0.34 - Math.min(90, age || 0) * 0.0026;
    for (let x = -6, i = 0; x < W; i++) { const w = 12 + Math.floor(n0(i) * 16), t = 16 + Math.floor(n0(i + 50) * 22); px(x, h - t - 12, w, t + 12, '#171c36'); x += w + 1; } // 遠くの町
    for (let x = -10, i = 0; x < W; i++) { // 団地
      const w = 34 + Math.floor(n0(i + 90) * 18), t = 22 + Math.floor(n0(i + 130) * 20), y = h - t;
      px(x, y, w, t, '#1d2344'); px(x, y, w, 1, '#2b3260'); px(x + 5, y - 4, 7, 4, '#1d2344');
      for (let r = 0; r * 6 + 4 < t; r++) for (let k = 0; k * 6 + 6 < w; k++) { const v = n0(i * 97 + r * 13 + k * 7 + 200); px(x + 3 + k * 6, y + 4 + r * 6, 3, 3, v < on ? (v < on * 0.25 ? '#e2a15a' : '#b79352') : '#12162b'); }
      x += w + 5 + Math.floor(n0(i + 170) * 14);
    }
    for (let x = 18, i = 0; x < W; x += 66, i++) { px(x, h - 30, 1, 30, '#0d1022'); px(x - 4, h - 28, 9, 1, '#0d1022'); for (let k = 0; k < 66; k += 1) px(x + k, h - 27 + Math.round(Math.sin((k / 66) * Math.PI) * 4), 1, 1, '#0d1022'); } // 電線
    px(0, h - 1, W, 1, '#0d1022');
  };

  // 1コマだけ描く(確認用)
  Sp.still = (cv, [bg, ...cast], s, o) => { c = cv.getContext('2d'); W = cv.width; T = o.n; BG[bg](o, s, o.n); cast.forEach((x) => { const [name, k] = x.split(':'); CAST[name](at(Number(k || 50)), s); }); };

  // 年表に添える、動かない小さな絵
  Sp.thumb = (spec, s, extra) => {
    const cv = document.createElement('canvas');
    cv.width = 100; cv.height = H; cv.className = 'thumb'; cv.setAttribute('aria-hidden', 'true');
    Sp.still(cv, spec, s, Object.assign(lookOf(s), { n: 12 }, extra));
    return cv;
  };

  // 人生の道のり。list=[{h}]、pos=いまいる位置(小数)、s=そのときの自分
  Sp.PATH_H = 62;
  Sp.path = (cv, list, pos, s, o) => {
    c = cv.getContext('2d'); W = cv.width; T = o.frame;
    const HH = Sp.PATH_H, L = 9, R = W - 12, last = Math.max(1, list.length - 1), Y = (h) => 56 - h * 0.29;
    const xOf = (i) => L + ((R - L) * i) / last;
    const h = (i) => list[Math.min(list.length - 1, i)].h; // 生まれた直後は、1件しかない
    const hAt = (i) => { const a = Math.floor(i), k = i - a; return h(a) * (1 - k) + h(a + 1) * k; };
    ['#3f6d9c', '#345a86', '#2b4870', '#23385a', '#1c2a47', '#161f37', '#111728'].forEach((x, i) => px(0, i * 9, W, 9, x));
    for (let i = 0; i < 4; i++) px(((i * 41 + 12) + T * 0.1) % (W + 20) - 16, 4 + (i % 3) * 7, 13, 2, '#5f8ab5');
    for (let x = 0; x <= R; x++) {
      const i = Math.max(0, ((x - L) / (R - L)) * last), a = Math.min(last - 1, Math.floor(i)), y = Math.round(Y(hAt(i)));
      const d = x < L || list.length < 2 ? 0 : list[a + 1].h - list[a].h, on = i <= pos;
      px(x, y, 1, HH - y, !on ? '#2b3350' : d > 0 ? '#3f7f5c' : d < 0 ? '#7d3438' : '#59617c');
      px(x, y, 1, 2, !on ? '#46507a' : d > 0 ? '#8fe0ae' : d < 0 ? '#ff8a7a' : '#c3cae0');
    }
    if (!o.early) px(R + 1, Math.round(Y(list[last] ? list[last].h : 0)), W, HH, pos >= last ? '#59617c' : '#2b3350'); // 途中で終わった道は、ここで途切れる
    for (let x = L; x < R; x += 4) px(x, Math.round(Y(list[0].h)), 2, 1, '#ffd35c'); // 生まれた高さ
    let top = 0; list.forEach((x, i) => { if (i <= pos && x.h > list[top].h) top = i; });
    if (top > 0) { const x = Math.round(xOf(top)), y = Math.round(Y(list[top].h)); px(x, y - 11, 1, 11, '#f3f1e8'); px(x + 1, y - 11, 6, 4, '#ffd35c'); }
    person(xOf(pos), Math.round(Y(hAt(pos))) + 1, me(s, { still: !o.walk, bag: null }));
  };

  // 冒頭シーンからも使う
  Sp.with = (ctx, w, t, fn) => { c = ctx; W = w; T = t; fn({ px, person, at }); };
})(window);
