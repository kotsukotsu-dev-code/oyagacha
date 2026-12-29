// セーブとエンド図鑑。保存先はこの端末のブラウザの中だけ。
(function (root) {
  const G = (root.Game = root.Game || {});
  const KEY = { play: 'oyagacha.play.v1', book: 'oyagacha.book.v1', opts: 'oyagacha.opts.v1' };

  // UR確認用.html から開いたとき。必ずURが出る。本物のセーブと図鑑には、さわらない(公開したサイトでは働かない)
  const trial = root.location.protocol === 'file:' && root.location.search === '?ur', memo = {};
  if (trial) { G.engine.sureUR = true; document.body.classList.add('trial'); }

  function read(key) {
    if (trial && key !== KEY.opts) return memo[key] ? JSON.parse(memo[key]) : null;
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function write(key, value) {
    if (trial) { if (key !== KEY.opts) memo[key] = JSON.stringify(value); return true; }
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
  }

  G.save = {
    trial,
    available: () => write('oyagacha.test', 1),
    store: (s) => write(KEY.play, s),

    // 続きから遊べるデータだけを返す。更新で出来事が消えた場合なども null
    load() {
      const s = read(KEY.play);
      if (!s || s.v !== G.engine.VERSION || s.step === 'end') return null;
      if (s.step === 'life') {
        const c = s.cur || {};
        if ((c.type === 'event' || c.type === 'result') && !G.engine.event(c.id)) return null;
      }
      return s;
    },

    // 音と演出の設定
    opts: () => Object.assign({ sound: true, fast: false }, read(KEY.opts)),
    setOpt: (k, v) => write(KEY.opts, Object.assign(G.save.opts(), { [k]: v })),

    book: () => read(KEY.book) || {},
    record(id) {
      const book = G.save.book();
      const isNew = !book[id];
      book[id] = (book[id] || 0) + 1;
      write(KEY.book, book);
      return isNew;
    },
  };
})(window);
