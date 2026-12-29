// 画面の表示と操作
(function (root) {
  const G = root.Game;
  const D = G.data, C = D.config, E = G.engine, Save = G.save, A = G.audio, Art = G.art, Sp = G.sprites;
  const app = document.getElementById('app');
  const RANK_LABEL = Object.fromEntries([C.ur].concat(C.ranks).map((r) => [r.id, r.label]));
  const TYPE_LABEL = { good: '良い結末', normal: '普通の結末', bad: '悪い結末', ur: 'ウルトラレア' };
  const WIDE = root.matchMedia('(min-width: 1000px)'); // PC向けの、横に広い画面
  let s = null;
  let shownAt = 0;
  let opts = Save.opts();
  A.on = opts.sound;

  // ── 部品 ──
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const k in props || {}) {
      if (k === 'class') el.className = props[k];
      else if (k === 'style') el.style.cssText = props[k];
      else if (k in el && k !== 'list') el[k] = props[k];
      else el.setAttribute(k, props[k]);
    }
    kids.flat(Infinity).forEach((x) => { if (x !== null && x !== undefined && x !== false) el.append(x); });
    return el;
  }
  const rankColor = (rank) => (rank === 'SSR' ? '#ffb04a' : `var(--${rank})`);
  const btn = (label, onTap, cls, props) => h('button', Object.assign({ type: 'button', class: 'btn ' + (cls || ''), onclick: guard(onTap) }, props), label);
  const para = (t, cls) => h('p', { class: 'text ' + (cls || '') }, t);
  const badge = (rank) => h('span', { class: 'rank rank-' + rank }, RANK_LABEL[rank]);
  // 自作のSVG(js/art.js)を表示する
  const drawing = (svg, cls) => { const el = h('div', { class: 'art ' + (cls || '') }); el.innerHTML = svg; return el; };
  const scene = (spec, extra) => Sp.scene(spec, s, extra);

  // 連打で、次の画面の選択肢まで押してしまうのを防ぐ
  function guard(fn) {
    return () => {
      A.unlock();
      if (performance.now() - shownAt <= 280) return;
      A.tap();
      fn();
    };
  }

  function show(cls, ...kids) {
    app.className = 'screen ' + cls;
    app.dataset.slide = s && /^(event|fate|stage-card)/.test(cls) ? s.slide || 0 : 0; // 坂の段数。画面が傾き、暗くなる
    const list = kids.flat().filter(Boolean);
    // 人生の場面は、PCでは左に絵、右に文章と選択肢を置く。スマホでは、書いた順に縦に並ぶ
    const pair = /^(event|fate|stage-card|birth|ending|review)/.test(cls);
    const top = (e) => e.matches('.hud, .review-title'), left = (e) => e.matches('.scene, .moodbox, .steps, .side, .kind, .end-name, .life-view, .life-cap, .road, .road-note, .life-btns, .maker');
    app.replaceChildren(...(pair ? [...list.filter(top), h('div', { class: 'lc' }, list.filter((e) => !top(e) && left(e))), h('div', { class: 'rc' }, list.filter((e) => !top(e) && !left(e)))] : list));
    app.classList.toggle('wide', pair);
    town();
    shownAt = performance.now();
    root.scrollTo(0, 0);
  }

  const keep = () => Save.store(s);

  // PCの画面の下に見える町。年をとるほど、灯りが減る
  function town() { if (WIDE.matches) Sp.town(document.getElementById('town'), s && s.step === 'life' ? E.age(s) : 0); }
  root.addEventListener('resize', town);

  // PCで絵の下に出す、ここまでの道のり。cut は、まだ見せない行の数
  function side(cut) {
    const log = (s.log || []).slice(0, cut ? -cut : undefined), last = log[log.length - 1];
    if (!WIDE.matches || !last) return null;
    const cv = h('canvas', { class: 'side-road', 'aria-hidden': 'true' });
    cv.width = 260; cv.height = Sp.PATH_H;
    Sp.path(cv, log, log.length - 1, E.snap(s, last), { frame: 0, walk: false, early: true });
    return h('aside', { class: 'side' }, h('div', { class: 'row' }, h('h3', {}, 'ここまでの道のり'), h('p', { class: 'side-born' }, '親 ', badge(E.partRank(s, 'parents')), '遺伝子 ', badge(E.partRank(s, 'genes')))), cv,
      h('ul', {}, log.slice(-3).reverse().map((x) => h('li', {}, h('span', {}, `${x.age}歳`), h('b', {}, x.t), wayTag(x)))));
  }

  // 相談窓口。電話番号はタップでかけられる
  const helpline = (id) => {
    const x = D.helplines[id];
    return h('section', { class: 'window tels' }, h('h3', {}, x.lead),
      h('ul', {}, x.list.map((l) => h('li', {}, h('span', {}, l.name), h('a', { href: 'tel:' + l.tel.replace(/-/g, ''), class: 'tel' }, l.tel), h('small', {}, l.note)))),
      x.after && para(x.after, 'dim'));
  };

  // ── タイトル ──
  function title() {
    A.hush();
    const saved = Save.load();
    const book = Save.book();
    const got = D.endings.filter((e) => book[e.id]).length;
    const sound = btn('', () => { opts.sound = !opts.sound; Save.setOpt('sound', opts.sound); A.setOn(opts.sound); label(); }, 'tiny');
    const label = () => { sound.textContent = `音：${opts.sound ? 'あり' : 'なし'}`; };
    label();
    show('title',
      h('div', { class: 'capsules', 'aria-hidden': 'true' }, [0, 1, 2, 3, 4].map(() => h('i', { class: 'capsule' }))),
      h('h1', {}, h('span', { class: 'l1' }, '親ガチャ失敗したら'), h('span', { class: 'l2' }, '人生キツすぎる'), h('span', { class: 'l3' }, '件について')),
      h('div', { class: 'stack' },
        saved && btn('つづきから', () => { s = saved; render(); }, 'primary'),
        btn('はじめから', () => (saved ? confirmNew() : notice()), saved ? '' : 'primary'),
        btn(`エンド図鑑　${got}/${D.endings.length}`, () => bookScreen(title)),
        h('div', { class: 'row minor' }, sound, btn('出典と相談窓口', () => sources(title), 'tiny'), btn('ガチャの確率', () => oddsScreen(title), 'tiny')),
        btn(D.claim.button, () => claim(0), 'tiny')),
      !Save.available() && para('この環境では保存ができません。ページを閉じると最初からになります。', 'note'));
  }

  function confirmNew() {
    show('plain',
      h('h2', {}, 'いまの人生はどうしますか'),
      h('div', { class: 'window' }, para('はじめから遊ぶと、途中の人生は消えます。\nエンド図鑑は残ります。')),
      h('div', { class: 'stack' }, btn('つづきから遊ぶ', () => { s = Save.load(); render(); }, 'primary'), btn('消して、はじめから', notice), btn('もどる', title, 'quiet')));
  }

  function notice() {
    show('plain',
      h('h2', {}, 'はじめる前に'),
      h('div', { class: 'window' }, para(D.notice.text), para(D.notice.fiction), para(D.notice.sound, 'dim')),
      h('div', { class: 'stack' }, btn('はじめる', () => G.opening.play(begin), 'primary'), btn('つらいときの相談窓口', () => sources(notice)), btn('もどる', title, 'quiet')));
  }
  const begin = () => { s = E.newGame(); keep(); render(); };

  function sources(back) {
    show('plain src-page',
      h('h2', {}, '相談窓口'), helpline('child'), helpline('heart'), helpline('gamble'),
      h('h2', {}, '数字の出典'),
      h('div', { class: 'window' }, h('ul', { class: 'src' }, D.sources.map((x) => h('li', {}, h('b', {}, x.t), h('a', { href: x.url, target: '_blank', rel: 'noopener noreferrer' }, x.by)))), para(D.sourceNote, 'dim')),
      h('div', { class: 'stack' }, btn('もどる', back, 'primary')));
  }

  // お問い合わせ・クレーム。k は、何回目の文句か
  function claim(k) {
    const X = D.claim, r = X.replies[k], end = k === X.replies.length - 1;
    A.bad();
    show('plain claim',
      h('h2', {}, X.head),
      Sp.scene(['counter', 'clerk:80'], {}),
      h('div', { class: 'window' }, h('p', { class: 'big', role: 'status' }, r.big), para(r.t), para(X.receipt.replace('{no}', String(k + 1).padStart(7, '0')), 'dim')),
      h('div', { class: 'stack' }, btn(end ? X.over : X.again, () => claim(end ? 0 : k + 1)), btn('おとなしく、もどる', title, 'primary')),
      para(X.note, 'dim note'));
  }

  // ガチャの確率。確率だけを載せる(配点や演出の設定は出さない)
  function oddsScreen(back) {
    const p = (n, d) => n.toFixed(d) + '%';
    const full = (r) => h('span', { class: 'full' }, badge(r.id), h('small', {}, r.full));
    const table = (head, rows) => h('table', { class: 'odds' }, h('thead', {}, h('tr', {}, head.map((x) => h('th', {}, x)))), h('tbody', {}, rows.map((r) => h('tr', {}, r.map((x) => h('td', {}, x))))));
    const jobs = D.parentJobs.slice().sort((a, b) => D.odds.jobs[b.id] - D.odds.jobs[a.id]);
    show('plain odds-page',
      h('h2', {}, 'ガチャの確率'),
      h('div', { class: 'window' }, h('h3', {}, '総合ランク'), table(['ランク', '親', '遺伝子'], [[full(C.ur), p(C.ur.p, 2), '—']].concat(C.ranks.map((r) => [full(r), p(D.odds.parents[r.id], 1), p(D.odds.genes[r.id], 1)]))), para('UR（ウルトラレア）は、親ガチャだけ。引くと、その場で終わります。', 'dim')),
      h('div', { class: 'window' }, h('h3', {}, '1つの項目'), para('性格・夫婦仲・遺伝子の8項目は、どれも同じ確率です。', 'dim'), table(['ランク', '確率'], C.ranks.map((r) => [badge(r.id), p(r.p, 0)]))),
      h('div', { class: 'window' }, h('h3', {}, '家族'), table(['親', '確率'], D.forms.map((f) => [`${f.label}（${f.t}）`, p(f.p, 0)]))),
      h('div', { class: 'window' }, h('h3', {}, 'そのほか'), table(['できごと', '確率'], [
        ['働くひとり親が、尊敬できる人', p(C.noble.single, 0)], ['家事に専念する親が、尊敬できる人', p(C.noble.house, 0)], ['そのほかの親が、尊敬できる人', p(C.noble.other, 0)], ...D.rares.map((x) => [`レアキャラ「${x.name}」`, p(x.p, 0)]), ['生まれつきの特性・障害がある', p(C.trait, 0)]])),
      h('details', { class: 'window', open: WIDE.matches }, h('summary', {}, '親の職業'), table(['職業', '確率'], jobs.map((j) => [j.name, p(D.odds.jobs[j.id], D.odds.jobs[j.id] < 1 ? 2 : 1)]))),
      h('div', { class: 'stack' }, btn('もどる', back, 'primary')));
  }

  // ── ガチャ ──
  const GACHA = {
    parents: { name: '親ガチャ', ok: 'この家に生まれる', lead: '親は選べない。ただし、このゲームでは引き直せる。\nハンドルは、つかんでぐるっと回せます。', pick: '10の家から、ひとつ選ぶ', next: () => { s.step = 'genes'; } },
    genes: { name: '遺伝子ガチャ', ok: 'この体で生まれる', lead: '体も性格も、選べない。ただし、このゲームでは引き直せる。\nハンドルは、つかんでぐるっと回せます。', pick: '10の体から、ひとつ選ぶ', next: () => { s.step = 'birth'; } },
  };
  const gachaHead = (kind) => h('header', { class: 'gacha-head' }, h('h2', {}, GACHA[kind].name), h('span', { class: 'count' }, `生まれ直し ${s.rerolls}回`), quit());
  // 途中でタイトルへ戻る。続きは「つづきから」
  const quit = () => btn('中断', () => { keep(); title(); }, 'tiny quit', { title: '自動で保存されています' });

  function gacha(kind) {
    if (s.ur != null) { s.hitAt = s.rerolls + 2 - (s.picks ? s.picks.list.length - s.ur : 1); E.unborn(s); keep(); return render(true); } // UR。生まれずに終わる
    if (s[kind]) return kind === 'parents' ? parentsResult() : genesResult();
    if (s.picks && s.picks.kind === kind) return choose(kind);
    pull(kind);
  }

  // 実際に引く画面。n を渡すと、すぐにその回数ぶん回す
  function pull(kind, n) {
    if (n && s.seen[kind] && s.rerolls + n >= E.LIMBO) { s.rerolls = E.LIMBO; E.limbo(s); keep(); return render(true); } // 引き直しすぎた
    const done = () => { if (app.contains(box)) { gacha(kind); app.classList.add('fresh'); } };
    const box = G.gacha.machine({ kind, fast: opts.fast, done, draw: (k) => {
      stop();
      const list = E.pull(s, kind, k);
      keep();
      return list.map((x, i) => i === s.ur ? 'UR' : E.partRank(Object.assign({}, s, { [kind]: x }), kind));
    } });
    const go = (k) => { stop(); box.spin(k); if (!WIDE.matches && root.innerHeight < 620) box.scrollIntoView({ block: 'center' }); }; // 低い画面では、機械が見える位置まで動かす
    const one = btn('1回 引く', () => go(1), n ? '' : 'primary'), ten = btn('10回 続けて引く', () => go(10), 'primary');
    const speed = btn('', () => { opts.fast = !opts.fast; Save.setOpt('fast', opts.fast); pull(kind); }, 'tiny');
    const stop = () => [one, ten, speed, app.querySelector('.quit')].forEach((b) => { b.disabled = true; });
    speed.textContent = `演出：${opts.fast ? '短い' : 'ふつう'}`;
    show('gacha pulling', gachaHead(kind), box, para(s.rerolls >= E.LIMBO - 60 ? D.limboNote : GACHA[kind].lead, 'lead'), h('div', { class: 'stack' }, h('div', { class: 'pair' }, one, ten), speed), rates(kind));
    if (n) go(n);
  }

  // PCで機械の横に出す、ランクの一覧
  const rates = (kind) => WIDE.matches && h('aside', { class: 'window rates' }, h('h3', {}, '出てくるランク'), h('ul', {}, (kind === 'parents' ? [C.ur] : []).concat(C.ranks).map((r) => h('li', { class: 'cap-' + r.id }, h('i', {}), badge(r.id), h('span', {}, r.full), h('b', {}, r.id === 'UR' ? `${r.p}%` : `${D.odds[kind][r.id].toFixed(1)}%`)))));

  // 10回続けて引いた結果から、ひとつ選ぶ。良い順に並べる
  function choose(kind) {
    const order = C.ranks.map((r) => r.id);
    const list = s.picks.list.map((x, i) => { const v = Object.assign({}, s, { [kind]: x }); return { i, v, rank: E.partRank(v, kind) }; }).sort((a, b) => order.indexOf(a.rank) - order.indexOf(b.rank) || E.partScore(b.v, kind) - E.partScore(a.v, kind));
    const body = (x) => {
      if (kind === 'parents') {
        const jobs = x.v.parents.people.map((p) => E.personJob(x.v, p)).filter(Boolean).map((j) => j.name).join('・');
        const man = x.v.parents.income.man;
        return [drawing(Art.family(x.v), 'mini'), h('span', { class: 'top' }, badge(x.rank), h('em', {}, `約${share(kind, x.rank)}%`)), h('b', {}, man === null ? '施設で育つ' : `年収${E.yen(man)}`), h('small', {}, `${jobs || E.form(x.v).label}／${E.pref(x.v).name}`)];
      }
      return [h('span', { class: 'top' }, badge(x.rank), h('em', {}, `約${share(kind, x.rank)}%`)), h('span', { class: 'dots' }, D.genes.map((g) => { const r = x.v.genes[g.id].rank; return h('i', { class: 'r-' + r }, h('span', {}, g.icon), h('small', {}, SHORT[r])); }))];
    };
    show('gacha picking ' + kind, gachaHead(kind), h('h3', { class: 'pick-head' }, GACHA[kind].pick),
      h('ul', { class: 'picks' }, list.map((x) => h('li', {}, h('button', { type: 'button', class: 'pick r-' + x.rank, 'data-i': x.i, onclick: guard(() => { E.take(s, x.i); keep(); gacha(kind); }) }, body(x))))),
      para('押すと、くわしい内容が見られます。%は、社会全体でのめずらしさ。', 'dim'),
      h('div', { class: 'stack sticky pair' }, btn('1回 引き直す', () => pull(kind, 1)), btn('10回 引き直す', () => pull(kind, 10))));
  }
  const SHORT = Object.assign({}, RANK_LABEL, { D: 'DGR', X: '底' });
  const share = (kind, rank) => { const v = D.odds[kind][rank]; return v < 10 ? v.toFixed(1) : Math.round(v); };

  const card = (i, rank, media, head, body, mark) => h('li', { class: 'card r-' + rank, style: `--i:${i}` }, media, h('div', {}, h('div', { class: 'row' }, h('b', {}, head), mark || badge(rank)), body));
  const icon = (x) => h('span', { class: 'ic', 'aria-hidden': 'true' }, x);
  // 総合ランク。社会全体の何%かも書く(ゲームの中の社会での割合。排出率の実測値)
  const total = (kind, i) => { const rank = E.partRank(s, kind); return h('div', { class: 'grand r-' + rank, style: `--i:${i}` }, h('span', {}, '総合'), badge(rank), h('p', {}, E.verdict(s, kind)), h('p', { class: 'share' }, kind === 'parents' ? '社会全体の ' : '生まれてくる人の ', h('b', {}, `約${share(kind, rank)}%`), kind === 'parents' ? ' の家庭' : '')); };
  const footer = (kind) => {
    const ok = btn(GACHA[kind].ok, () => { GACHA[kind].next(); s.picks = null; keep(); render(); if (s.step === 'birth') labor(); }, 'primary');
    return s.picks ? h('div', { class: 'stack sticky' }, btn('一覧へ', () => { s[kind] = null; keep(); gacha(kind); }), ok)
      : h('div', { class: 'stack sticky three' }, btn('1回', () => pull(kind, 1), '', { 'aria-label': '1回 引き直す' }), btn('10回', () => pull(kind, 10), '', { 'aria-label': '10回 引き直す' }), ok);
  };

  // 1人ぶんのレーダーチャート。p がなければ「いない」
  function radar(sex, p) {
    const X = 100, Y = 101, R = 62, items = D.radar;
    const spot = (i, r) => { const a = (i / items.length) * Math.PI * 2 - Math.PI / 2; return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; };
    const ring = (r) => `<polygon class="grid" points="${items.map((_, i) => spot(i, r).map((v) => v.toFixed(1)).join()).join(' ')}"/>`;
    const v = p && E.radar(s, p);
    const labels = items.map((it, i) => { const [x, y] = spot(i, R + (i % 3 ? 19 : 17)); return `<text x="${x}" y="${y + (i === 0 ? -8 : i === 3 ? 6 : 0)}">${it.label}</text>` + (v ? `<text class="v" x="${x}" y="${y + (i === 0 ? 7 : i === 3 ? 21 : 15)}">${v[it.id]}</text>` : ''); }).join('');
    const shape = v ? `<polygon class="shape" points="${items.map((it, i) => spot(i, R * (0.06 + 0.94 * v[it.id] / 100)).map((n) => n.toFixed(1)).join()).join(' ')}"/>` : '';
    const el = h('section', { class: `radar ${sex}${p ? '' : ' none'}` });
    const name = p ? D.roles[p.role].label : sex === 'm' ? '父' : '母';
    const read = v ? items.map((it) => `${it.label}${v[it.id]}`).join('、') : 'いない';
    el.innerHTML = `<h3>${name}</h3><svg viewBox="0 0 200 200" role="img" aria-label="${name}の能力。${read}">${ring(R)}${ring(R * 2 / 3)}${ring(R / 3)}${shape}${labels}</svg>`;
    const job = p && E.personJob(s, p);
    el.append(h('p', {}, p ? (job ? job.name : '施設の職員') : D.radarNone[sex]));
    return el;
  }
  // 左が男性、右が女性
  const radars = () => h('div', { class: 'radars' }, ['m', 'f'].map((sex) => radar(sex, s.parents.people.find((p) => D.roles[p.role].sex === sex))));

  function parentsResult() {
    const form = E.form(s), bond = E.bond(s), pref = E.pref(s), income = s.parents.income;
    let i = 1;
    const people = s.parents.people.map((p) => {
      const job = E.personJob(s, p), noble = p.noble !== undefined;
      return card(i++, p.rank, drawing(Art.portrait(s, p), 'face'), E.personality(p).mark ? [D.roles[p.role].label, h('span', { class: 'rare' }, 'レアキャラ')] : D.roles[p.role].label, [
        job && h('p', { class: 'job jobrow' }, h('span', {}, `${job.name}　`, h('span', { class: 'nb' }, p.man ? '年収' + E.yen(p.man) : '収入なし')), badge(job.rank)),
        job && h('p', { class: 'dim' }, job.t),
        h('p', { class: 'jobrow' }, h('b', { class: noble ? 'noble' : '' }, noble ? '性格　尊敬できる人' : '性格'), badge(p.rank)),
        h('p', {}, E.personality(p).t)], h('span'));
    });
    const why = E.reasons(s);
    show('gacha parents', gachaHead('parents'),
      drawing(Art.family(s), 'hero'),
      h('div', { class: 'form' }, h('span', {}, '親'), h('b', {}, form.label), h('p', {}, form.t)),
      total('parents', 0),
      h('div', { class: 'window rating' },
        h('ul', { class: 'parts' }, E.breakdown(s).map((x) => h('li', {}, h('span', {}, x.label === '住んでいる県' ? '県' : x.label), h('i', { style: `--v:${Math.round(x.val * 100)};--c:${rankColor(x.rank)}` }), badge(x.rank)))),
        (why.good || why.bad) && h('p', { class: 'why' }, why.good && h('span', {}, '押し上げた ', h('b', {}, why.good)), why.bad && h('span', {}, '足を引っぱった ', h('b', { class: 'ng' }, why.bad)))),
      radars(),
      h('ul', { class: 'cards' }, people,
        card(i++, income.rank, icon('💴'), '世帯年収', income.man === null ? h('p', {}, D.homeIncome) : [h('p', { class: 'job' }, E.yen(income.man)), h('p', {}, D.incomeRanks.find((x) => x.rank === income.rank).t), h('p', { class: 'share' }, `${D.society.income[income.rank][0]}は、子どものいる世帯の `, h('b', {}, `${D.society.income[income.rank][1]}%`)), h('p', { class: 'dim' }, D.society.by)]),
        card(i++, pref.rank, icon('🗾'), pref.name, [h('p', {}, `${pref.mark}で知られる。${pref.t}`), h('p', {}, pref.fit)]),
        card(i++, bond.rank, icon(bond.icon), bond.label, h('p', {}, bond.t))),
      para(D.rankNote, 'dim'),
      footer('parents'));
  }

  // 遺伝子の結果。スマホでは1画面に収め、項目を押すと説明が出る。PCでは左にチャート、右に説明を並べる
  function genesResult() {
    const list = D.genes.map((g) => Object.assign({ id: g.id }, E.gene(s, g.id)));
    const rank = E.partRank(s, 'genes');
    const say = h('div', { class: 'gene-say r-' + rank, role: 'status' });
    const tell = (label, rk, t, more) => { say.className = 'gene-say r-' + rk; say.replaceChildren(h('div', {}, h('b', {}, label), badge(rk), more ? h('span', { class: 'share' }, more) : ''), h('p', {}, t)); };
    const all = () => tell('総合', rank, E.verdict(s, 'genes'), `生まれてくる人の 約${share('genes', rank)}%`);
    all();
    const chips = list.map((x) => {
      const b = h('button', { type: 'button', class: 'gene r-' + x.rank, 'aria-label': `${x.label} ${RANK_LABEL[x.rank]}。${x.t}`, onclick: () => {
        const on = b.classList.contains('on');
        chips.forEach((c) => c.classList.remove('on'));
        if (on) return all();
        b.classList.add('on'); A.tap(); tell(x.label, x.rank, x.t);
      } }, h('i', { 'aria-hidden': 'true' }, x.icon), h('b', {}, x.label), h('span', { class: 'rank rank-' + x.rank }, SHORT[x.rank]), h('p', {}, x.t));
      return b;
    });
    show('gacha genes', gachaHead('genes'), drawing(Art.you(s), 'hero'), say, geneRadar(list), h('div', { class: 'gene-list' }, D.geneGroups.map((g) => h('section', { class: 'gene-group g-' + g.id }, h('h3', {}, g.label), h('div', {}, chips.filter((_, i) => D.genes[i].group === g.id))))), footer('genes'));
  }
  function geneRadar(list) {
    const X = 150, Y = 104, R = 74, n = list.length;
    const spot = (i, r) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [X + Math.cos(a) * r, Y + Math.sin(a) * r]; };
    const poly = (cls, f) => `<polygon class="${cls}" points="${list.map((x, i) => spot(i, f(x)).map((v) => v.toFixed(1)).join()).join(' ')}"/>`;
    const val = (x) => C.ranks.find((k) => k.id === x.rank).val;
    const dots = list.map((x, i) => { const [a, b] = spot(i, R * (0.08 + 0.92 * val(x))); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="3.6" fill="${rankColor(x.rank)}"/>`; }).join('');
    const labels = list.map((x, i) => { const [a, b] = spot(i, R + 13), k = Math.cos((i / n) * Math.PI * 2 - Math.PI / 2); return `<text x="${a.toFixed(1)}" y="${(b + 5).toFixed(1)}" style="text-anchor:${k > 0.2 ? 'start' : k < -0.2 ? 'end' : 'middle'}">${D.geneShort[x.id]}</text>`; }).join('');
    const el = h('section', { class: 'radar gene-radar' });
    el.innerHTML = `<h3>遺伝子</h3><svg viewBox="28 6 244 196" role="img" aria-label="遺伝子の能力。${list.map((x) => x.label + RANK_LABEL[x.rank]).join('、')}">${[1, 0.75, 0.5, 0.25].map((k) => poly('grid', () => R * k)).join('')}${poly('shape', (x) => R * (0.08 + 0.92 * val(x)))}${dots}${labels}</svg>`;
    return el;
  }

  // ── 誕生 ──
  // 産声の演出。下には次の画面をもう出してあり、終わると消える
  function labor() {
    const n = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), T = D.birth.show;
    const time = `${n(0, 1) ? '午前' : '午後'}${n(0, 11)}時${n(1, 59)}分`;
    G.fx.birth(T.fact.replace('{time}', time).replace('{pref}', E.pref(s).name).replace('{weight}', n(2500, 3600).toLocaleString()), opts.fast, () => {});
  }
  function birth() {
    const B = D.birth, form = s.parents.form, pref = E.pref(s);
    const warm = E.q.warmParents(s);
    const hello = B.hello[form === 'home' ? 'home' : 'family'].find((x) => warm >= x.min).t;
    show('birth',
      scene(B.scene[form]),
      h('div', { class: 'window' }, para(`${pref.mark}で知られる、${pref.name}。`), para(B.place[form](E.q.val(s, 'income'))), para(hello), para(B.last)),
      h('div', { class: 'stack' }, btn('人生をはじめる', () => { E.birth(s); keep(); render(); }, 'primary'), btn('中断して、タイトルへもどる', () => { keep(); title(); }, 'quiet')));
  }

  // ── 人生 ──
  const jobText = (j) => (j.retired ? `元・${j.name}` : j.man ? `${j.name}　${j.title}　年収${E.yen(j.man)}` : j.name);
  const inJail = () => E.jailed(s);
  // hush が true のときは、まだ結果を見せていないので、数値を出さない
  function hud(hush) {
    const stage = C.stages[s.stage];
    const job = E.jobTitle(s);
    return h('header', { class: hush ? 'hud hush' : 'hud' },
      h('div', { class: 'row' },
        h('div', {}, h('b', { class: 'age' }, `${E.age(s)}歳`), h('span', { class: 'stage' }, stage.name)),
        h('div', {}, s.slide > 0 && h('span', { class: 'slope', role: 'img', 'aria-label': `下り坂 ${s.slide}段` }, '▼'.repeat(s.slide)), h('span', { class: `state state-${s.fall}` }, C.fall.levels[s.fall]), btn('中断', () => { keep(); title(); }, 'tiny', { title: '自動で保存されています' }))),
      (job || s.trait || inJail()) && h('p', { class: 'jobline' }, job && !inJail() && [h('span', {}, '仕事'), jobText(job)], s.trait && h('b', { class: 'tag' }, E.trait(s).short), inJail() && h('b', { class: 'tag jail' }, s.prison.young ? '少年院' : '服役中')),
      h('ul', { class: 'stats' }, C.stats.map((x) => {
        const v = s.stats[x.id];
        return h('li', { 'aria-label': `${x.label} ${v}` }, h('span', {}, x.label), h('i', { class: v < 20 ? 'bar low' : 'bar', style: `--v:${Math.max(v > 0 ? 1 : 0, Math.round(v / 10))}` }));
      })));
  }

  const deltas = (d) => {
    const items = C.stats.filter((x) => d && d[x.id]).map((x) => {
      const n = d[x.id];
      const mark = (n > 0 ? '▲' : '▼').repeat(Math.abs(n) >= 8 ? 2 : 1);
      return h('li', { class: n > 0 ? 'up' : 'down' }, `${x.label} ${mark}`);
    });
    return items.length ? h('ul', { class: 'deltas' }, items) : null;
  };
  const next = (label) => h('div', { class: 'stack' }, btn(label || 'つぎへ', () => { E.advance(s); keep(); render(); }, 'primary', { id: 'next' }));
  // 長い夜に、助けが来た場面。back は、学生のときに助けた人
  const came = (x) => [['came'], { who: x.who, flash: x.back ? D.scenes[D.saviors[x.back].ev] : null, id: x.back && D.saviors[x.back].ev[0] }];
  const cameScene = (x) => scene(...came(x));
  const evScene = (ev) => scene(D.scenes[ev.id] || D.scenes.stage[s.stage]);

  const LIFE = {
    trait() {
      const x = E.trait(s);
      show('stage-card', scene(D.birth.scene[s.parents.form]), side(),
        h('div', { class: 'window' }, h('p', { class: 'dim' }, 'もって生まれたもの'), h('h2', { class: 'trait-name' }, x.name), para(x.t), para(D.traitNote, 'omen')),
        h('div', { class: 'window' }, h('h3', {}, 'あると助かること'), para(x.ask)),
        next());
    },
    stage() {
      const stage = C.stages[s.stage];
      show('stage-card', hud(), scene(inJail() ? D.scenes.prison.adult : D.scenes.stage[s.stage]), side(),
        h('div', { class: 'window' }, h('h2', {}, stage.name), !inJail() && para(stage.intro), s.stage !== 'infant' && para(C.drift.note, 'dim'), para(s.cur.omen, 'omen')),
        next());
    },
    event() {
      const ev = E.event(s.cur.id);
      show(ev.serious ? 'event serious' : 'event', hud(), evScene(ev), side(),
        h('div', { class: 'window' }, h('h2', {}, ev.title), para(E.eventText(s, ev))),
        h('div', { class: 'stack choices' }, E.choices(s, ev).map((c, n) => (c.open
          ? h('button', { type: 'button', class: 'btn choice', 'data-n': n + 1, onclick: guard(() => { E.choose(s, c.i); keep(); render(true); }) }, h('span', {}, c.label), c.sub && h('small', {}, c.sub))
          : h('button', { type: 'button', class: 'btn choice locked', disabled: true, 'data-n': n + 1 }, h('span', {}, c.label), h('small', {}, `選べない：${c.lock}`))))),
        ev.help && helpline(ev.help));
    },
    result(live) {
      const cur = s.cur, ev = E.event(cur.id), job = (cur.job || cur.raised) && E.jobTitle(s);
      if (live && cur.play && !cur.shown && !root.matchMedia('(prefers-reduced-motion: reduce)').matches) { // 賭けごとは、結果の前に演出を見せる
        cur.shown = true;
        const box = G.chance.box({ kind: cur.play, win: cur.win, place: cur.place, done: () => { if (s.cur === cur && app.contains(box)) LIFE.result(true); } });
        return show('event chancing', hud(true), evScene(ev), side(1), h('p', { class: 'picked' }, cur.label), box, h('div', { class: 'stack' }, btn('結果を見る', box.skip, 'quiet', { id: 'next' })));
      }
      const quiet = ev.help === 'heart' || !cur.mood; // 命にかかわる場面では、判定の演出を出さない
      if (live && cur.who) A.help();
      if (live && !quiet) ({ plus: A.plus, flat: A.flat2, minus: () => A.minus(cur.slope, cur.tumble) })[cur.mood]();
      const view = cur.job ? jobScene() : cur.who ? cameScene(cur) : quiet ? evScene(ev) : scene(['mood'], { mood: cur.mood, slope: cur.slope, tumble: cur.tumble });
      const word = quiet ? '' : cur.tumble ? C.mood.tumbleText : cur.mood === 'minus' ? C.mood.slide[s.slide] : cur.mood === 'plus' && cur.slope > 0 ? C.mood.climb : '';
      show(`event${ev.serious ? ' serious' : ''}${quiet ? '' : ` m-${cur.mood}${cur.tumble ? ' m-tumble' : ''}${live ? ' m-live' : ''}`}`, hud(),
        h('div', { class: 'moodbox' }, view, !quiet && h('b', { class: 'stamp-mood' }, C.mood.label[cur.mood])), side(),
        h('div', { class: 'window' }, h('p', { class: 'picked' }, cur.label), para(cur.t),
          job && h('div', { class: 'newjob' }, h('span', {}, cur.raised ? '昇進' : 'あなたの仕事'), h('b', {}, job.name), h('p', {}, job.man ? `${job.title}　年収${E.yen(job.man)}` : job.title)),
          cur.back && para(D.savedBack, 'omen'), deltas(cur.delta), cur.saved && h('p', { class: 'saved' }, D.saviors[cur.saved].note), word && h('p', { class: 'slope-word' }, word)),
        next(), ev.help && helpline(ev.help));
    },
    career(live) {
      const cur = s.cur;
      if (live) (cur.kind === 'up' ? A.up : cur.kind === 'arrest' ? A.fall : A.bad)();
      show('fate career ' + cur.kind, hud(), cur.kind === 'up' ? jobScene() : scene(D.scenes.career[cur.kind]), side(),
        h('div', { class: 'window' }, h('h2', {}, cur.head), para(cur.t), cur.job && h('p', { class: 'job' }, `${cur.job.title}　年収${E.yen(cur.job.man)}`), deltas(cur.delta)),
        next());
    },
    prison(live) {
      const cur = s.cur, young = s.prison && s.prison.young;
      if (live) A.slam();
      show('fate career arrest', hud(), scene(D.scenes.prison[young ? 'young' : 'adult']), side(), h('div', { class: 'window' }, h('h2', {}, young ? '少年院' : `懲役${cur.years}年`), para(cur.t)), next());
    },
    fall(live) { fate(true, live); },
    help(live) { fate(false, live); },
  };
  const jobScene = () => scene(D.scenes.job[s.job.id] || D.scenes.job.other);

  function fate(down, live) {
    const cur = s.cur;
    if (live) (down ? A.fall : A.help)();
    const from = down ? Math.max(0, s.fall - (cur.already ? 0 : cur.deep ? 2 : 1)) : s.fall + 1;
    show(down ? 'fate fall' : 'fate help', hud(),
      scene(['stairs'], { from: Math.min(3, from), to: s.fall }),
      h('ol', { class: 'steps', 'aria-label': `いまの状態は${C.fall.levels[s.fall]}` }, C.fall.levels.map((x, i) => h('li', { class: i === s.fall ? 'here' : '' }, x))), side(),
      h('div', { class: 'window' }, h('h2', {}, down ? '暗転' : '縁'), para(cur.t), cur.deep && para(C.fall.deepText, 'dim'), deltas(cur.delta)),
      next());
  }

  // ── 結末 ──
  function ending(live) {
    const end = E.endings().find((x) => x.id === s.cur.id);
    const early = !!s.cur.early;
    if (!s.recorded) { s.isNew = Save.record(end.id); s.recorded = true; keep(); }
    if (live) { if (early) A.bed('rain'); else (end.type === 'bad' ? A.bad : A.help)(); }
    const child = !early && s.flags.child && E.q.child(s);
    const kidRow = (label, v) => h('li', {}, h('span', {}, label), badge(E.rankFromRate(v)));
    const born = (label, right) => h('li', {}, h('span', {}, label), right);
    const leave = (fn) => () => { A.hush(); fn(); };
    show('ending ' + (early ? 'early' : end.type),
      scene(early ? D.scenes.death[end.id] || D.scenes.end.early : D.scenes.end[end.id]),
      h('p', { class: 'kind' }, end.type === 'ur' ? `ウルトラレア　確率 ${C.ur.p}%` : end.hidden ? '生まれる前に、終了' : early ? `享年${s.deathAge}　${end.cause}` : `${s.deathAge}歳、人生終了　${TYPE_LABEL[end.type]}`),
      h('h2', { class: 'end-name' }, end.name, s.isNew && !early && h('span', { class: 'new' }, 'NEW')), !end.hidden && !end.solemn && side(),
      h('div', { class: 'window' }, para(s.cur.t), end.after && para(end.after, 'dim after')),
      end.type === 'ur' && h('section', { class: 'maker' }, scene(['maker'], { rest: 66 }), para(D.maker.t)),
      end.help && helpline(end.help),
      child && h('section', { class: 'window kid' },
        h('h3', {}, 'あなたの子どもが引いた、親ガチャの結果'),
        h('ul', {}, kidRow('世帯年収', child.income), kidRow('親の性格', child.person), kidRow('夫婦仲', child.bond)),
        h('p', { class: 'total' }, '総合 ', badge(E.rankFromRate(child.total)))),
      !end.solemn && h('p', { class: 'reborn' }, end.type === 'ur' ? `${s.hitAt}回目で、引き当てました。` : s.rerolls ? `あなたは、生まれるまでに${s.rerolls}回、生まれ直しました。` : 'あなたは、一度も生まれ直しませんでした。'),
      s.parents && h('details', { class: 'window' }, h('summary', {}, '生まれたときのガチャ'),
        h('ul', { class: 'born' },
          born('親', h('b', {}, `${E.form(s).label}(${E.form(s).t})`)),
          s.parents.people.map((p) => { const j = E.personJob(s, p); return born(D.roles[p.role].label + (j ? `(${j.name})` : '') + 'の性格', badge(p.rank)); }),
          born('世帯年収', badge(s.parents.income.rank)), born(E.bond(s).label, badge(E.bond(s).rank)), born(`都道府県(${E.pref(s).name})`, badge(E.pref(s).rank)), born('親の総合', badge(E.partRank(s, 'parents'))),
          s.trait && born('生まれつきの特性', h('b', {}, E.trait(s).name)),
          s.genes && D.genes.map((g) => born(g.label, badge(s.genes[g.id].rank))))),
      h('div', { class: 'stack' }, !end.hidden && btn(D.review.title, () => review(end), 'primary'), btn(end.solemn ? '別の人生を、はじめから遊ぶ' : 'もう一度、生まれる', leave(begin), end.hidden ? 'primary' : ''), btn('エンド図鑑', leave(() => bookScreen(() => ending()))), end.type === 'ur' && btn('つらいときの相談窓口', leave(() => sources(() => ending()))), btn('タイトルへ', leave(title), 'quiet')));
  }

  // ── 人生の振り返り ── 生まれてから終わるまでを、道の高さとドット絵でたどる
  function lifeScene(x, end) {
    const S = D.scenes, stage = S.stage[x.st];
    if (x.way === 'birth') return [D.birth.scene[s.parents.form]];
    if (x.way === 'end') return s.cur.early ? [S.death[end.id] || S.end.early, { n: D.review.frame[end.id] || 12 }] : [S.end[end.id]];
    if (x.kind === 'choice' && x.who) { const [spec, o] = came(x); return [spec, Object.assign({ n: 66 }, o)]; }
    if (x.kind === 'choice') return [S[x.ev] || stage];
    if (x.way === 'tumble') return [['mood'], { mood: 'minus', slope: 2, tumble: true }];
    if (x.way === 'up') return [S.job[x.j] || S.job.other];
    if (x.way === 'jail') return [S.prison[s.prison && s.prison.young ? 'young' : 'adult']];
    if (S.career[x.way]) return [S.career[x.way]];
    return [['stairs'], { from: Math.min(3, x.from), to: x.to }];
  }
  const wayTag = (x) => { const [t, cls] = D.review.mood[x.way]; return h('b', { class: 'way ' + cls }, t); };

  function review(end) {
    const log = s.log, T = D.review, last = log.length - 1, early = !!s.cur.early;
    const still = root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let at = 0, pos = 0, playing = !still, since = performance.now(), frame = 0;
    const view = h('div', { class: 'life-view' }), cap = h('div', { class: 'window life-cap' });
    const road = h('canvas', { class: 'road', role: 'img', 'aria-label': `人生の高さの移り変わり。最初は${log[0].h}、最後は${log[last].h}（100点満点）` });
    const play = btn('', () => { if (at >= last) go(0); playing = !playing; since = performance.now(); label(); }, '');
    const label = () => { play.textContent = playing ? '止める' : at >= last ? '最初から見る' : '自動で進む'; };
    const go = (i) => {
      const from = at;
      at = Math.max(0, Math.min(last, i)); since = performance.now();
      if (still || Math.abs(at - from) !== 1) pos = at;
      const x = log[at], [spec, extra] = lifeScene(x, end);
      view.replaceChildren(Sp.scene(spec, E.snap(s, x), Object.assign({}, extra, { n: undefined })));
      cap.replaceChildren(...[h('p', { class: 'life-head' }, h('span', {}, `${x.age}歳`), h('b', {}, x.t), wayTag(x)), x.l && h('p', { class: 'picked' }, x.l), x.r && para(x.r, 'dim')].filter(Boolean));
      if (at >= last) { playing = false; sum.hidden = false; }
      label();
    };
    const step = (d) => () => { playing = false; go(at + d); };

    // まとめ
    const n = (...ways) => log.filter((x) => ways.includes(x.way)).length;
    const gap = log[last].h - log[0].h, v = end.solemn ? T.verdict.solemn : T.verdict[gap >= C.review.gap ? 'up' : gap <= -C.review.gap ? 'down' : 'flat'];
    const picks = log.filter((x) => x.kind === 'choice'), peak = log.reduce((a, b) => (b.h > a.h ? b : a)), low = log.reduce((a, b) => (b.h < a.h ? b : a));
    const best = picks.reduce((a, b) => (b.v > (a ? a.v : 0) ? b : a), null), worst = picks.reduce((a, b) => (b.v < (a ? a.v : 0) ? b : a), null);
    const row = (a, b) => h('li', {}, h('span', {}, a), h('b', {}, b));
    const fork = (name, x, cls) => x && h('div', { class: 'fork ' + cls }, h('p', {}, name), h('div', {}, Sp.thumb(...((a) => [a[0], E.snap(s, x), a[1]])(lifeScene(x, end))), h('div', {}, h('span', {}, `${x.age}歳　${x.t}`), h('b', {}, x.l))));
    const job = E.jobTitle(s);
    const sum = h('section', { class: 'window life-sum', hidden: true },
      h('h3', { class: end.solemn ? '' : gap >= C.review.gap ? 'up' : gap <= -C.review.gap ? 'down' : '' }, v.head), para(v.t), early && !end.solemn && para(T.early, 'dim'),
      h('ul', { class: 'born' }, row('生まれた高さ', log[0].h), row('終わった高さ', `${log[last].h}（${gap > 0 ? '+' : ''}${gap}）`), row('いちばん高かったとき', `${peak.age}歳　${peak.h}`), row('いちばん低かったとき', `${low.age}歳　${low.h}`),
        row('選んだ結果', `プラス${n('plus')}　ふつう${n('flat')}　マイナス${n('minus', 'heavy')}`), row('転落', `${n('tumble', 'fall', 'deep')}回`), row('縁に助けられた', `${n('help')}回`), job && row('最後の仕事', `${job.name}　${job.title}`)),
      !end.solemn && [fork(T.best, best, 'up'), fork(T.worst, worst, 'down')]);

    const list = h('ol', { class: 'log life-log' }, log.map((x) => { const [spec, extra] = lifeScene(x, end); return h('li', {}, h('span', {}, `${x.age}歳`), Sp.thumb(spec, E.snap(s, x), extra), h('div', {}, wayTag(x), h('b', {}, x.t), x.l && h('p', {}, x.l))); }));
    road.onclick = (e) => { const r = road.getBoundingClientRect(), w = road.width; playing = false; go(Math.round((((e.clientX - r.left) / r.width) * w - 9) / ((w - 21) / Math.max(1, last)))); };

    show('review', h('h2', { class: 'review-title' }, T.title), view, cap, road,
      h('p', { class: 'road-note' }, h('span', {}, '0歳'), h('span', {}, '黄色い点線は、生まれた高さ'), h('span', {}, `${s.deathAge}歳`)),
      h('div', { class: 'life-btns' }, btn('前へ', step(-1)), play, btn('次へ', step(1)), btn('最後へ', step(last))),
      sum, end.help && helpline(end.help),
      h('details', { class: 'window', open: WIDE.matches }, h('summary', {}, 'この人生の年表'), list),
      h('div', { class: 'stack' }, btn('結末へもどる', () => ending(false), 'quiet')));
    go(0);
    const draw = () => {
      if (!road.isConnected && frame) return;
      const w = Math.max(100, Math.round((road.clientWidth || 340) / 3));
      if (road.width !== w || road.height !== Sp.PATH_H) { road.width = w; road.height = Sp.PATH_H; }
      const walk = pos !== at; pos += Math.max(-0.2, Math.min(0.2, at - pos)); if (Math.abs(at - pos) < 0.01) pos = at;
      Sp.path(road, log, pos, E.snap(s, log[Math.round(pos)]), { frame: frame++, walk, early });
      if (playing && performance.now() - since > (log[at].l ? 1700 : 1200)) go(at + 1);
      setTimeout(draw, 90);
    };
    draw();
  }

  // エンド図鑑。スクロールせずに、全部を1画面で見せる。スマホでは、押すと下に説明が出る
  function bookScreen(back, early) {
    const book = Save.book();
    const met = D.deaths.filter((e) => book[e.id]), list = early ? met : D.endings;
    const say = h('div', { class: 'book-say', role: 'status' }, h('p', {}, early ? '集めるものではないので、数には入れていません。' : '押すと、出し方のヒントが出ます。'));
    const tiles = list.map((e) => {
      const got = !!book[e.id], name = got ? e.name : '？？？', t = !got ? e.how : early ? e.cause : `${TYPE_LABEL[e.type]}　${book[e.id]}回`, more = early ? '' : got ? e.how : e.hint;
      const b = h('button', { type: 'button', class: `tile${got ? ' got ' + (e.type || 'early') : ''}`, 'aria-label': `${name}。${t}`, title: more, onclick: () => {
        tiles.forEach((x) => x.classList.toggle('on', x === b)); A.unlock(); A.tap();
        say.replaceChildren(h('b', {}, got && !early ? `${name}　${book[e.id]}回` : name), h('p', {}, got && !early ? `出し方：${e.how}` : t));
      } }, h('i', { 'aria-hidden': 'true' }, got ? e.icon : '？'), h('b', {}, got ? name : ''), h('p', {}, t));
      return b;
    });
    show('book-page' + (early ? ' few' : ''),
      h('div', { class: 'row' }, h('h2', {}, early ? '途中で終わった人生' : 'エンド図鑑'), !early && h('span', { class: 'count' }, `${list.filter((e) => book[e.id]).length} / ${list.length}`)),
      h('ul', { class: 'book' }, tiles.map((b) => h('li', {}, b))), say,
      h('div', { class: 'stack pair' }, early ? btn('エンド図鑑へ', () => bookScreen(back)) : met.length > 0 && btn('途中で終わった人生', () => bookScreen(back, true)), btn('もどる', back, 'primary')));
  }

  // live は「いま起きた」ときだけ true。再開したときは、効果音を鳴らさない
  function render(live) {
    ({ parents: () => gacha('parents'), genes: () => gacha('genes'), birth, life: () => LIFE[s.cur.type](live !== false), end: () => ending(live !== false) })[s.step]();
  }

  // PC向け：数字キーで選択、Enterで次へ
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.ctrlKey || e.altKey || e.metaKey || document.querySelector('.opening')) return;
    if (/^[1-9]$/.test(e.key)) {
      const b = app.querySelector(`.choice[data-n="${e.key}"]:not(:disabled)`);
      if (b) b.click();
    } else if (e.key === 'Enter' && document.activeElement === document.body) {
      const b = app.querySelector('#next');
      if (b) { e.preventDefault(); b.click(); }
    }
  });

  if (Save.trial) begin(); else title(); // UR確認用は、すぐ親ガチャから
})(window);
