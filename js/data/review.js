// 人生の振り返り画面の文章
(function (root) {
  const G = (root.Game = root.Game || {});
  G.data = G.data || {};
  G.data.review = {
    title: '人生をふりかえる',
    mood: { plus: ['登った', 'up'], flat: ['平らな道', ''], minus: ['落ちた', 'down'], heavy: ['大きく落ちた', 'down'], tumble: ['転がり落ちた', 'down'], fall: ['転落', 'down'], deep: ['二段の転落', 'down'], help: ['引き上げられた', 'up'], up: ['登った', 'up'], hurt: ['落ちた', 'down'], down: ['落ちた', 'down'], arrest: ['大きく落ちた', 'down'], jail: ['落ちた', 'down'], birth: ['スタート地点', ''], end: ['終点', ''] },
    verdict: {
      up: { head: '登った人生', t: '生まれた場所より、高いところで終わった。' },
      down: { head: '落ちた人生', t: '生まれた場所より、低いところで終わった。' },
      flat: { head: '横ばいの人生', t: '生まれた場所と、ほとんど同じ高さで終わった。' },
      solemn: { head: '途切れた道', t: '登ったか落ちたかで、測るものではない。\nこの先にも、道はあるはずだった。' },
    },
    early: 'その道は、途中で終わっている。',
    best: 'いちばん登った選択', worst: 'いちばん落ちた選択',
    // 途中で終わる場面を、小さな静止画で見せるときのコマ番号
    frame: { traffic: 30, murder: 30, karoshi: 5, rousai: 30, illness: 40, disaster: 40, feud: 40, suicide: 70, abuse: 50 },
  };
})(window);
