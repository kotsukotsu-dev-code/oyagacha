// ゲームの進行。画面の処理は含めない(test.html からも使うため)。
// 状態 s はそのまま JSON で保存できる形にしている。
(function (root) {
  const G = (root.Game = root.Game || {});
  const D = G.data;
  const C = D.config;
  const E = (G.engine = {});

  E.VERSION = 6;
  E.random = Math.random; // テスト時に差し替えられる
  E.sureUR = false; // UR確認用.html から開いたときだけ true

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const chance = (p) => E.random() < p;
  const int = (n) => Math.floor(E.random() * n);
  const pick = (list) => list[int(list.length)];
  const byId = (list, id) => list.find((x) => x.id === id);
  const rankOf = (id) => byId(C.ranks, id);
  const mean = (list) => list.reduce((a, b) => a + b, 0) / list.length;

  function pickWeighted(list, weightOf) {
    const total = list.reduce((sum, x) => sum + weightOf(x), 0);
    let r = E.random() * total;
    for (const x of list) {
      r -= weightOf(x);
      if (r < 0) return x;
    }
    return list[list.length - 1];
  }
  const rollRank = () => pickWeighted(C.ranks, (r) => r.p).id;

  // ── 判定用の関数集(データ側の cond や文章から使う) ──
  const q = (E.q = {
    form: (s) => s.parents.form,
    people: (s) => s.parents.people,
    val: (s, id) => rankOf((id === 'income' || id === 'bond' ? s.parents[id] : s.genes[id]).rank).val,
    warmParents: (s) => mean(s.parents.people.map((p) => rankOf(p.rank).val)),
    hasParents: (s) => ['two', 'father', 'mother'].includes(s.parents.form),
    hasRole: (s, role) => s.parents.people.some((p) => p.role === role),
    rich: (s) => q.val(s, 'income') >= 0.66 && !s.flags.care,
    poor: (s) => q.val(s, 'income') <= 0.2 && !s.flags.care,
    tag: (s, name) => s.parents.people.some((p) => E.personality(p).tag === name),
    badParents: (s) => q.form(s) !== 'home' && s.parents.people.some((p) => p.rank === 'X' || !!E.personality(p).tag),
    badHome: (s) => q.badParents(s) && !s.flags.care, // いま、その家で暮らしている
    abusive: (s) => q.hasParents(s) && !s.flags.care && (q.tag(s, 'violence') || q.tag(s, 'neglect')),
    loudHome: (s) => !s.flags.care && (q.tag(s, 'violence') || (q.form(s) === 'two' && q.val(s, 'bond') === 0)),
    warmth: (s) => (s.flags.care && q.form(s) !== 'home' ? 0.7 : q.warmParents(s)),
    prefType: (s) => D.prefs[s.parents.pref.i][1],
    social: (s) => q.val(s, 'comm'),
    lowLook: (s) => ['face', 'height', 'teeth', 'hair'].some((k) => s.genes[k].rank === 'X'),
    parentRate: (s) => E.partScore(s, 'parents') / 50,
    // いま育ててくれている人の呼び方
    folk: (s) => (q.form(s) === 'home' ? '施設の先生' : s.flags.care ? '里親' : { two: '親', father: '父', mother: '母', grand: '祖母' }[q.form(s)]),
    // 評価の5項目(0〜1)。職業は、いちばん高い人で見る
    factor: (s, id) => {
      if (id === 'job') return Math.max(...s.parents.people.map((p) => (p.job ? rankOf(E.personJob(s, p).rank).val : 0)));
      if (id === 'people') return q.warmParents(s);
      if (id === 'pref') return D.prefMatch[q.prefType(s)][s.parents.income.rank];
      return q.val(s, id);
    },
    noble: (s) => s.parents.people.some((p) => p.noble !== undefined),
    canUp: (s) => !!s.job && s.job.tier < q.job(s).tiers.length - 1,
    trait: (s) => E.trait(s),
    job: (s) => (s.job ? byId(D.jobs, s.job.id) : null),
    kind: (s) => (s.job ? q.job(s).kind : ''),
    employee: (s) => q.kind(s) === 'employee',
    working: (s) => !!s.job && s.job.id !== 'none',
    life: (s) => {
      const v = s.stats;
      return v.kokoro * 0.3 + v.nakama * 0.3 + v.kane * 0.25 + v.tai * 0.15;
    },
    // 満足の基準は、生まれた家の水準で変わる(恵まれた生まれほど、要求が高い)
    gap: (s) => q.life(s) - q.parentRate(s) * 24,
    // 自分の子どもから見た「親ガチャの結果」
    child: (s) => {
      const person = clamp((s.oya + s.stats.kokoro * 0.3) / 100, 0, 1);
      const bond = clamp(s.fufu / 100, 0, 1);
      const income = s.stats.kane / 100;
      return { person, bond, income, total: person * 0.5 + bond * 0.25 + income * 0.25 };
    },
  });

  E.rankFromRate = (v, table) => (table || C.totals.child).find((x) => v >= x[1])[0];

  // ── 親ガチャ ──
  E.newGame = () => ({ v: E.VERSION, step: 'parents', rerolls: 0, seen: {}, picks: null, parents: null, genes: null });

  const look = () => ({ hair: int(4), tone: int(3), skin: int(3), glasses: chance(0.25) });

  // 年収ランクを先に抽選し、合計がその範囲に収まる職業の組み合わせを選ぶ
  function drawJobs(form, range, rare) {
    const jobsFor = (role) => (form.id === 'grand' ? D.grandJobs : D.parentJobs.filter((j) => !j.only || j.only === D.roles[role].sex));
    let best = null;
    for (let n = 0; n < 600; n++) {
      const list = form.roles.map((role) => {
        const job = rare ? byId(D.parentJobs, rare.people[role].job) : pickWeighted(jobsFor(role), (j) => j.w);
        return { job: job.id, man: Math.round((job.min + E.random() * (job.max - job.min)) / 10) * 10 };
      });
      const total = list.reduce((a, x) => a + x.man, 0);
      const miss = total < range.min ? range.min - total : total > range.max ? total - range.max : 0;
      if (!best || miss < best.miss) best = { list, total, miss };
      if (!miss) break;
    }
    return best;
  }

  E.drawParents = (s) => {
    const rare = D.rares.find((x) => chance(x.p / 100)); // レアキャラの親
    const form = rare ? byId(D.forms, rare.form) : pickWeighted(D.forms, (f) => f.p);
    const people = form.roles.map((role) => {
      if (rare) return { role, rank: rare.people[role].rank, rare: rare.id, i: 0, look: Object.assign({}, rare.people[role].look) };
      const rank = rollRank();
      return { role, rank, i: int(D.roles[role].pool[rank].length), look: look() };
    });
    let income = { rank: 'D', man: null }; // 施設は固定
    if (form.id !== 'home') {
      const range = byIdRank(rare ? rare.income : rollRank());
      const got = drawJobs(form, range, rare);
      got.list.forEach((x, k) => Object.assign(people[k], x));
      income = { rank: got.miss ? E.incomeRank(got.total) : range.rank, man: got.total };
    }
    // ごくまれに、人格者がいる。ひとりで働きながら育てる親と、専業で家事をする親に少し多い
    people.forEach((p) => {
      const working = p.man > 0;
      const kind = p.job === 'house' ? 'house' : form.count === 1 && working ? 'single' : 'other';
      if (!rare && chance(C.noble[kind] / 100)) Object.assign(p, { rank: 'SSR', noble: int(D.nobles[kind].length), nobleKind: kind, i: 0 });
      // レーダーチャート用。子育ては性格とつながり、社交性と健康は独立
      const v = rankOf(p.rank).val;
      const old = D.roles[p.role].old;
      p.abil = {
        care: Math.round(clamp(v * 70 + E.random() * 30, 5, 100)),
        social: Math.round(10 + E.random() * 88),
        health: Math.round((old ? 8 : 25) + E.random() * (old ? 60 : 73)),
      };
    });
    const bondRank = rare ? rare.bond[0] : rollRank();
    s.parents = {
      form: form.id, people, income,
      bond: { rank: bondRank, i: rare ? rare.bond[1] : int(D.bonds[form.bond].pool[bondRank].length) },
      pref: { i: rare ? D.prefs.findIndex((x) => x[0] === rare.pref) : int(D.prefs.length) },
    };
  };
  const byIdRank = (rank) => D.incomeRanks.find((x) => x.rank === rank);
  E.incomeRank = (man) => D.incomeRanks.find((x) => man >= x.min).rank;

  E.form = (s) => byId(D.forms, s.parents.form);
  E.personality = (p) => (p.rare ? byId(D.rares, p.rare).people[p.role] : p.noble !== undefined ? { t: D.nobles[p.nobleKind][p.noble] } : D.roles[p.role].pool[p.rank][p.i]);
  E.personJob = (s, p) => (p.job ? byId(s.parents.form === 'grand' ? D.grandJobs : D.parentJobs, p.job) : null);
  E.bond = (s) => {
    const b = D.bonds[E.form(s).bond];
    return { label: b.label, icon: b.icon, rank: s.parents.bond.rank, t: b.pool[s.parents.bond.rank][s.parents.bond.i].t };
  };
  E.pref = (s) => {
    const [name, type, mark] = D.prefs[s.parents.pref.i];
    const v = q.val(s, 'income');
    return { name, mark, type, t: D.prefTypes[type].t, rank: E.rankFromRate(q.factor(s, 'pref'), D.prefRanks), fit: D.prefFit[type][v >= 0.66 ? 'rich' : v <= 0.2 ? 'poor' : 'mid'] };
  };
  E.yen = (man) => (man >= 10000 ? `${(man / 10000).toFixed(1).replace('.0', '')}億円` : `${man.toLocaleString('ja-JP')}万円`);

  // ── 遺伝子ガチャ ──
  E.drawGenes = (s) => {
    s.genes = {};
    D.genes.forEach((item) => {
      const rank = rollRank();
      s.genes[item.id] = { rank, i: int(item.pool[rank].length) };
    });
  };
  E.gene = (s, id) => {
    const item = byId(D.genes, id);
    const got = s.genes[id];
    return { id, label: item.label, icon: item.icon, rank: got.rank, t: item.pool[got.rank][got.i].t };
  };

  // ── 引く ── 1回なら、その結果に決まる。続けて引いたときは picks に候補を残し、E.take で1つを選ぶ
  // 引き直した回数は、その種類を最初に引いた1回をのぞいて数える
  E.pull = (s, kind, n = 1) => {
    s.rerolls += n - (s.seen[kind] ? 0 : 1);
    s.seen[kind] = true;
    const list = Array.from({ length: n }, () => { (kind === 'parents' ? E.drawParents : E.drawGenes)(s); return s[kind]; });
    if (kind === 'parents') { const hit = E.sureUR ? int(n) : list.findIndex(() => chance(C.ur.p / 100)); s.ur = hit < 0 ? null : hit; } // UR。何番目のカプセルか
    s.picks = n > 1 ? { kind, list } : null;
    if (n > 1) s[kind] = null;
    return list;
  };
  E.take = (s, i) => { s[s.picks.kind] = s.picks.list[i]; };

  // ── 得点(親・遺伝子それぞれ50点満点) ──
  E.partScore = (s, kind) => {
    const w = C.weights[kind];
    if (kind === 'genes') return Object.keys(w).reduce((sum, id) => sum + w[id] * rankOf(s.genes[id].rank).val, 0);
    return Math.min(50, Object.keys(w).reduce((sum, id) => sum + w[id] * q.factor(s, id), 0) + (q.noble(s) ? C.noble.bonus : 0));
  };
  E.score = (s) => E.partScore(s, 'parents') + E.partScore(s, 'genes');
  E.partRank = (s, kind) => {
    const rank = E.rankFromRate(E.partScore(s, kind) / 50, C.totals[kind]);
    if (kind === 'genes') return rank;
    const job = q.factor(s, 'job'), income = q.factor(s, 'income');
    const rough = s.parents.bond.rank === 'X' || s.parents.people.some((p) => p.rank === 'X' || p.rank === 'D' || E.personality(p).tag);
    if (rank === 'SSR' && (rough || job < C.gate.ssr || income < C.gate.ssr)) return income >= C.gate.sr || q.noble(s) ? 'SR' : 'HR';
    if (rank === 'SR' && income < C.gate.sr && !q.noble(s)) return 'HR';
    return rank;
  };
  E.rare = (s) => { const p = s.parents && s.parents.people.find((x) => x.rare); return p ? byId(D.rares, p.rare) : null; };
  E.verdict = (s, kind) => (kind === 'parents' && E.rare(s) ? E.rare(s).verdict : kind === 'parents' && q.noble(s) ? C.verdicts.noble : C.verdicts[kind][E.partRank(s, kind)]);
  // 1人ぶんのレーダーチャートの値(0〜100)。施設の職員は、職業と年収を仮の値にする
  E.radar = (s, p) => {
    const job = E.personJob(s, p), v = (rank) => Math.round(rankOf(rank).val * 100);
    return Object.assign({ job: v(job ? job.rank : 'N'), income: v(job ? E.incomeRank(p.man) : 'N'), warm: v(p.rank) }, p.abil || { care: 50, social: 50, health: 50 });
  };
  // 総合点を押し上げた項目と、引き下げた項目
  E.reasons = (s) => {
    const list = E.breakdown(s);
    const good = list.filter((x) => x.val >= 0.66).sort((a, b) => b.val * b.share - a.val * a.share)[0];
    const bad = list.filter((x) => x.val <= 0.33).sort((a, b) => (1 - b.val) * b.share - (1 - a.val) * a.share)[0];
    return { good: q.noble(s) && (!good || good.id !== 'job') ? '人柄' : good && good.label, bad: bad && bad.label };
  };
  // 親の評価の内訳。評価の重い順
  E.breakdown = (s) => {
    const label = { job: '職業', income: '年収', pref: '住んでいる県', people: s.parents.form === 'home' ? '職員の性格' : '性格', bond: E.bond(s).label };
    const ranks = { income: s.parents.income.rank, bond: s.parents.bond.rank, pref: E.pref(s).rank };
    return Object.entries(C.weights.parents).map(([id, w]) => ({ id, label: label[id], share: w * 2, val: q.factor(s, id), rank: ranks[id] || nearRank(q.factor(s, id)) }));
  };
  const nearRank = (v) => C.ranks.reduce((a, b) => (Math.abs(b.val - v) < Math.abs(a.val - v) ? b : a)).id;

  // ── 誕生 ──
  E.birth = (s) => {
    s.flags = {};
    if (q.form(s) === 'home') s.flags = { care: true, careDone: true };
    const v = (id) => q.val(s, id);
    const warm = q.warmParents(s);
    const pref = q.prefType(s);
    s.score = E.score(s);
    s.stats = {
      gaku: 14 + v('study') * 42 + v('income') * 12 + { metro: 5, core: 3, local: 0 }[pref],
      tai: 22 + v('sport') * 40 + v('height') * 8,
      miryoku: 12 + v('face') * 36 + v('height') * 7 + v('teeth') * 8 + v('hair') * 5 + v('comm') * 8,
      kokoro: 16 + v('mind') * 27 + warm * 18 + v('bond') * 8 + v('comm') * 5,
      kane: 8 + v('income') * 66 + { metro: -4, core: 0, local: 4 }[pref],
      nakama: 16 + warm * 10 + v('mind') * 4 + v('bond') * 5 + v('comm') * 23 + { metro: 0, core: 2, local: 4 }[pref],
    };
    const abil = (k) => (mean(s.parents.people.map((p) => (p.abil ? p.abil[k] : 50))) - 50) / 10; // −5〜＋5
    s.stats.kokoro += abil('care');
    s.stats.nakama += abil('social');
    s.stats.tai += abil('health');
    // 生まれつきの特性・障害
    s.trait = chance(C.trait / 100) ? pickWeighted(D.traits, (x) => x.w).id : null;
    if (s.trait) for (const k in E.trait(s).eff) s.stats[k] += E.trait(s).eff[k];
    for (const k in s.stats) s.stats[k] = Math.round(clamp(s.stats[k], 0, 100));
    Object.assign(s, { peak: 0, low: 0, slide: 0, prison: null });
    Object.assign(s, { step: 'life', fall: 0, bonus: 0, oya: 32, fufu: 55, used: [], log: [], stage: 'infant', slot: 0, job: null, bully: null });
    s.cur = s.trait ? { type: 'trait' } : stageCard(s);
    note(s, 'birth', `${E.pref(s).name}に生まれた。`, 'birth', { age: 0 });
  };
  E.trait = (s) => (s.trait ? byId(D.traits, s.trait) : null);

  // ── 転落 ──
  E.fallRate = (s) => {
    const f = C.fall;
    const v = s.stats;
    const state = (v.kokoro < 25 ? 5 : v.kokoro > 70 ? -2 : 0) + (v.nakama < 25 ? 3 : v.nakama > 70 ? -2 : 0) + (v.kane < 15 ? 3 : 0);
    const mod = clamp(s.bonus + state + (s.slide || 0) * C.mood.rate, f.modMin, f.modMax);
    return Math.max(f.min, f.base + (100 - s.score) * f.slope + mod);
  };

  // ── いじめ ──
  E.bullyRate = (s) => {
    const b = C.bully;
    return clamp(b.base - s.score * b.score - q.social(s) * b.social + (s.flags.bullied ? b.again : 0), b.min, b.max);
  };

  // ── 仕事 ──
  E.jobTitle = (s) => {
    const j = q.job(s);
    if (!j) return null;
    const [title, man] = j.tiers[s.job.tier];
    return { name: j.name, title, man, retired: !!s.job.retired };
  };
  E.setJob = (s, id) => { s.job = { id, tier: 0 }; };

  function jobOffers(s) {
    const n = C.career.offers;
    const now = s.job && s.job.id;
    const open = D.jobs.filter((j) => j.w > 0 && j.id !== now && j.need(s, q));
    const out = [];
    while (out.length < n && open.length) {
      const j = pick(open);
      out.push(j.id);
      open.splice(open.indexOf(j), 1);
    }
    // 就けない仕事も1つ見せる(選択肢の数が、人によって違うことを見せるため)
    const shut = D.jobs.filter((j) => j.w > 0 && !j.hidden && j.lock && j.id !== now && !j.need(s, q));
    if (shut.length) out.push(pick(shut).id);
    return out;
  }

  const kaneFor = (man) => {
    const t = C.career.kaneTable;
    for (let i = 1; i < t.length; i++) {
      if (man <= t[i][0]) return t[i - 1][1] + ((man - t[i - 1][0]) / (t[i][0] - t[i - 1][0])) * (t[i][1] - t[i - 1][1]);
    }
    return 100;
  };

  // ── 服役 ──
  // 逮捕されると、出所の場面まで塀の中で過ごす。そのあいだ、外の出来事や仕事は起きない
  function imprison(s) {
    const from = E.age(s), young = from < 20;
    const min = young ? C.prison.minYoung : C.prison.min;
    const path = C.stages[s.stage].slots.slice(s.slot + 1).map((x) => x.age);
    let st = s.stage;
    while ((st = { high: 'work', teen: 'work', work: 'adult', adult: 'middle', middle: 'old' }[st])) path.push(...C.stages[st].slots.map((x) => x.age));
    const out = path.find((a) => a >= from + min) || from + min;
    s.prison = { from, out, young, shown: false };
    Object.assign(s.flags, { crime: true, jailed: true, senpai: false });
    if (young) { s.flags.noHS = true; s.flags.univ = false; }
    s.oya = clamp(s.oya - 8, 0, 100); s.fufu = clamp(s.fufu - 15, 0, 100);
    if (s.job) E.setJob(s, 'none');
  }
  // いま塀の中にいるか。出所の日は、もう自分の服を着ている
  E.jailed = (s) => !!(s.prison && s.prison.shown && !(s.cur && s.cur.type === 'event' && E.event(s.cur.id).release));
  // 逮捕の直後に1回だけ見せる場面
  function prisonCard(s) {
    s.prison.shown = true;
    const years = s.prison.out - s.prison.from;
    note(s, 'fall', s.prison.young ? '少年院に入った。' : `懲役${years}年。塀の中に入った。`, 'jail', { age: s.prison.from });
    return { type: 'prison', years, t: text(D.prison[s.prison.young ? 'young' : 'adult'], s) };
  }

  // 選択1回ごとの、仕事の出来事。何か起きたら表示用のカードを返す
  function careerTick(s) {
    const j = q.job(s);
    if (!j || !C.career.stages.includes(s.stage) || s.job.fresh) {
      if (s.job) s.job.fresh = false;
      return null;
    }
    const age = E.age(s);
    apply(s, { eff: j.load });
    const man = j.tiers[s.job.tier][1];
    const pull = (kaneFor(man) - s.stats.kane) * C.career.kanePull;
    if (pull > 0 || !s.flags.jackpot || s.flags.jackLost) s.stats.kane = Math.round(clamp(s.stats.kane + pull, 0, 100)); // 大金は、すぐには減らない

    if (j.arrest && chance(j.arrest / 100)) {
      const delta = apply(s, { eff: { fall: 1, kane: -12, nakama: -6, kokoro: -3 } });
      note(s, 'fall', '逮捕された。', 'arrest');
      imprison(s);
      return { type: 'career', kind: 'arrest', head: '逮捕', t: D.arrest, delta };
    }
    if (chance(j.hurt / 100)) {
      const delta = apply(s, { eff: { tai: -9, kokoro: -3, bonus: 1 } });
      note(s, 'fall', firstSentence(j.hurtText), 'hurt');
      return { type: 'career', kind: 'hurt', head: 'ケガ・病気', t: j.hurtText, delta };
    }
    const ability = j.up.length ? mean(j.up.map((k) => s.stats[k])) : 0;
    const up = j.rise + (ability - 45) * C.career.statPull + (s.flags.goodjob ? C.career.goodjob : 0) - s.fall * 5;
    if (j.rise && s.job.tier < j.tiers.length - 1 && chance(clamp(up, 4, 65) / 100)) return promote(s);
    if (j.drop && s.job.tier > 0 && chance(j.drop / 100)) {
      s.job.tier--;
      const [title, m] = j.tiers[s.job.tier];
      const delta = apply(s, { eff: { kokoro: -5 } });
      note(s, 'fall', `${j.name}：${title}に下がった。`, 'down');
      return { type: 'career', kind: 'down', head: '人気が落ちた', t: `「${title}」に逆戻りした。\n上がるときは階段で、下がるときは穴だった。`, job: { title, man: m }, delta };
    }
    return null;
  }

  function promote(s) {
    const j = q.job(s);
    if (s.job.tier >= j.tiers.length - 1) return null;
    s.job.tier++;
    const [title, man] = j.tiers[s.job.tier];
    const delta = apply(s, { eff: { kokoro: 3, kane: 3 } });
    note(s, 'help', `${j.name}：${title}になった。`, 'up');
    return { type: 'career', kind: 'up', head: j.kind === 'self' ? '売れた' : '昇進', t: `「${title}」になった。`, job: { title, man }, delta };
  }

  // ── 年表 ──
  // way は config.js の review.step の名前。その分だけ、人生の高さ(h)が上下する。
  // あとで場面を描けるように、そのときの時期・仕事・心・お金も残す
  function note(s, kind, t, way, more) {
    const last = s.log[s.log.length - 1];
    const h = clamp((last ? last.h : clamp(s.score, C.review.low, C.review.high)) + (C.review.step[way] || 0), 0, 100);
    s.log.push(Object.assign({ age: E.age(s), kind, t, way, h: Math.round(h), st: s.stage, sl: s.slot, j: s.job ? s.job.id : null, rt: !!(s.job && s.job.retired), ko: Math.round(s.stats.kokoro), ka: Math.round(s.stats.kane), jail: E.jailed(s) ? (s.prison.young ? 2 : 1) : 0 }, more));
  }
  // 年表の1行から、そのときの自分を作りなおす(絵を描くため)
  E.snap = (s, x) => Object.assign({}, s, { stage: x.st, slot: x.sl, job: x.j ? { id: x.j, tier: 0, retired: x.rt } : null, stats: Object.assign({}, s.stats, { kokoro: x.ko, kane: x.ka }), prison: x.jail ? { shown: true, young: x.jail === 2 } : null, cur: x.way === 'end' ? s.cur : null });

  // 追いつめられている理由。学校でのいじめ、または0になった値。どちらもなければ null
  const empty = (s) => (s.prison || E.age(s) < C.death.suicide.fromAge ? [] : C.death.suicide.zero.filter((k) => s.stats[k] <= 0));
  const bulliedNow = (s) => !!s.flags.bullied && C.death.suicide.school.includes(s.stage);
  E.despair = (s) => (bulliedNow(s) ? 'bully' : { kane: 'money', nakama: 'alone', kokoro: 'heart' }[empty(s)[0]] || null);

  // ── 途中で人生が終わる判定 ──
  E.deathRates = (s) => {
    const d = C.death;
    const st = s.stage;
    const age = E.age(s);
    const v = s.stats;
    const luck = d.poor + (d.rich - d.poor) * (s.score / 100);
    const j = !s.job || s.job.retired ? null : q.job(s);
    const rates = {
      abuse: q.abusive(s) ? (d.abuse[st] || 0) : 0,
      traffic: (d.traffic[st] || 0) * luck,
      murder: ((d.murder[st] || 0) + (age >= 13 && (s.flags.senpai || s.flags.crime) && st !== 'old' ? d.murderBad : 0)) * luck,
      illness: (d.illness[st] || 0) * luck * (v.tai < 20 ? d.weak : 1),
    };
    for (const id in d.extra) rates[id] = (d.extra[id][st] || 0) * luck;
    if (j && j.die && C.career.stages.includes(st)) rates[j.dieBy] = (rates[j.dieBy] || 0) + j.die * luck;
    if (s.prison) return { illness: rates.illness * d.scale[Object.keys(d.phases).find((x) => d.phases[x].includes(st))] }; // 塀の中で起こりうるのは病気だけ
    const scale = d.scale[Object.keys(d.phases).find((x) => d.phases[x].includes(st))];
    for (const id in rates) rates[id] *= scale;
    const k = d.suicide;
    if (age >= k.fromAge && bulliedNow(s) && v.kokoro < k.kokoro) {
      rates.suicide = (v.kokoro < k.deepKokoro ? k.deepP : k.p) * (s.flags.helped ? k.helped : 1);
    }
    return rates;
  };

  function mortal(s) {
    if (s.stage === 'old' && s.slot >= stageOf(s).slots.length - 1) return false; // 最後の選択のあとは、寿命
    const rates = E.deathRates(s);
    let r = E.random() * 100;
    for (const id in rates) {
      r -= rates[id];
      if (r < 0) {
        endEarly(s, id);
        return true;
      }
    }
    return false;
  }

  function endEarly(s, id) {
    const death = byId(D.deaths, id);
    const slots = stageOf(s).slots;
    const nextAge = s.slot + 1 < slots.length ? slots[s.slot + 1].age : E.age(s) + 2;
    s.deathAge = E.age(s) + int(Math.max(1, nextAge - E.age(s)));
    s.step = 'end';
    note(s, 'end', `${death.cause}で、人生が終わった。`, 'end', { age: s.deathAge });
    const why = id === 'suicide' ? E.despair(s) : null;
    s.cur = { type: 'ending', id, early: true, why, t: typeof death.t === 'function' ? death.t(s, why) : death.t };
  }

  // ── 進行 ──
  const stageOf = (s) => C.stages[s.stage];
  E.age = (s) => stageOf(s).slots[Math.min(s.slot, stageOf(s).slots.length - 1)].age;
  E.event = (id) => byId(D.events, id);
  const text = (t, s) => (typeof t === 'function' ? t(s, q) : t);
  E.eventText = (s, ev) => text(ev.t, s);
  E.endings = () => D.endings.concat(D.deaths.map((x) => Object.assign({ type: 'early' }, x)));

  function stageCard(s) {
    const omen = C.omens.find((o) => E.fallRate(s) < o.max) || C.omens[C.omens.length - 1];
    return s.prison ? { type: 'stage', omen: D.prison.stage } : { type: 'stage', omen: omen.t };
  }

  // 増減を反映し、画面表示用の差分を返す
  function apply(s, r) {
    const delta = {};
    for (const k in r.eff || {}) {
      const n = r.eff[k];
      if (k === 'fall') { s.fall = clamp(s.fall + n, 0, 3); s.low = Math.max(s.low || 0, s.fall); }
      else if (k === 'bonus') s.bonus += n;
      else if (k === 'oya' || k === 'fufu') s[k] = clamp(s[k] + n, 0, 100);
      else {
        s.stats[k] = clamp(s.stats[k] + n, 0, 100);
        if (n) delta[k] = n;
      }
    }
    Object.assign(s.flags, r.set || {});
    for (const k in r.add || {}) s.flags[k] = (s.flags[k] || 0) + r.add[k];
    return delta;
  }

  const stagesOf = (ev) => [].concat(ev.stage || []);
  const okNow = (s, ev) => !s.used.includes(ev.id) && (!ev.cond || ev.cond(s, q));

  function nextEvent(s) {
    const slot = stageOf(s).slots[s.slot];
    if (s.prison) {
      const inside = D.events.filter((x) => x.prison);
      const fresh = inside.filter((x) => !s.used.includes(x.id));
      const id = E.age(s) >= s.prison.out ? (s.prison.young ? 'p_outy' : 'p_out') : pick(fresh.length ? fresh : inside).id;
      if (!s.used.includes(id)) s.used.push(id);
      s.cur = { type: 'event', id };
      s.cur.order = shuffled(E.event(id).choices.length);
      return;
    }
    let ev = (slot.fixed || []).map(E.event).find((x) => okNow(s, x));
    const night = E.event('x_night'), zero = empty(s).length > 0;
    if (zero && s.used[s.used.length - 1] === 'x_night') return endEarly(s, 'suicide'); // 夜を越えても、0のまま
    if (!ev) {
      const free = D.events.filter((x) => !x.fixed && stagesOf(x).includes(s.stage) && okNow(s, x));
      const bully = s.bully && s.bully.stage === s.stage && s.bully.slot === s.slot && !s.flags.noHS;
      const must = free.filter((x) => x.must); // 前の選択のつづきになる出来事は、先に起きる
      if ((must.length || zero) && bully) s.bully.slot++;
      const targets = bully ? free.filter((x) => x.bully) : [];
      if (zero) ev = night;
      else if (must.length) ev = pick(must);
      else if (targets.length) ev = pick(targets);
      else if (E.age(s) >= C.death.suicide.fromAge && s.stats.kokoro < C.death.suicide.night && okNow(s, night)) ev = night;
      else {
        const pool = free.filter((x) => !x.bully);
        if (!pool.length) throw new Error(`出来事が足りない: ${s.stage} ${s.slot}`);
        ev = pick(pool); // 起こりうる出来事から、同じ確率で選ぶ
      }
    }
    s.used.push(ev.id);
    s.cur = { type: 'event', id: ev.id };
    if (ev.jobs) s.cur.offers = jobOffers(s);
    s.cur.order = shuffled(choiceList(s, ev).length);
  }

  // 0〜n-1 を混ぜた並び
  function shuffled(n) {
    const list = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) { const j = int(i + 1); [list[i], list[j]] = [list[j], list[i]]; }
    return list;
  }

  // その場面の選択肢。仕事を選ぶ場面では、求人から組み立てる
  function choiceList(s, ev, cur) {
    if (!ev.jobs) return ev.choices;
    const list = (cur || s.cur).offers.map((id) => {
      const j = byId(D.jobs, id);
      const c = {
        l: j.name, sub: `年収${E.yen(j.tiers[0][1])}から。${j.t}`, cond: (x) => j.need(x, q), lock: j.lock,
        ok: { t: j.join, eff: { kokoro: 3 }, job: j.id },
      };
      if (!j.hire) return Object.assign(c, { r: c.ok });
      return Object.assign(c, { check: (x) => j.hire(x, q), ng: { t: D.jobFail, eff: { kokoro: -5 }, job: 'freeter' } });
    });
    if (s.job && s.job.id !== 'none') list.push({ l: D.jobKeep, r: ev.keep });
    return list;
  }
  E.choiceList = choiceList;
  // 画面に出す順(毎回ランダム)。i は元のデータでの番号で、E.choose にはこれを渡す
  E.choices = (s, ev) => {
    const list = choiceList(s, ev);
    return (s.cur.order || list.map((_, i) => i)).map((i) => ({ i, label: list[i].l, sub: list[i].sub, open: !list[i].cond || !!list[i].cond(s, q), lock: list[i].lock }));
  };

  // 結果がプラスか、ふつうか、マイナスか
  const moodSum = (r) => {
    const m = C.mood;
    return Object.entries(r.eff || {}).reduce((sum, [k, n]) => sum + n * (m.weight[k] === undefined ? 1 : m.weight[k]), r.arrest ? -20 : 0);
  };
  E.mood = (r) => {
    const v = moodSum(r);
    return v >= C.mood.plus ? 'plus' : v <= C.mood.minus ? 'minus' : 'flat';
  };

  E.choose = (s, index) => {
    const ev = E.event(s.cur.id);
    const c = choiceList(s, ev)[index];
    if (!c || (c.cond && !c.cond(s, q))) return;
    let r = c.r;
    let ok = null;
    if (c.check) {
      ok = chance(clamp(c.check(s, q), 0.05, 0.95));
      r = ok ? c.ok : c.ng;
    }
    // 長い夜。学生のときに助けた人が、1回だけ必ず来る
    const back = ev.id === 'x_night' && s.flags.saved && !s.flags.repaid ? s.flags.saved : null;
    if (back) { ok = true; r = { t: D.saviors[back].t, eff: { kokoro: 20, nakama: 12, bonus: -5 }, set: { helped: true, repaid: true }, who: 'saved' }; }
    let out = null;
    if (c.outs) { // 宝くじなど、結果が3つ以上あるもの
      r = pickWeighted(c.outs, (x) => x.p);
      out = c.outs.indexOf(r);
    }
    const t = text(r.t, s); // 反映前の状態で文章を決める
    const before = s.fall;
    const mood = E.mood(r);
    // マイナスが続くと坂が急になり、減り方も大きくなる。大きなマイナスは2段落ちる。
    // プラスを選ぶと1段もどるが、坂にいる間は良い効果が目減りする
    const slope = s.slide || 0;
    let eff = r.eff, tumble = false;
    if (mood === 'minus') {
      s.slide = slope + (moodSum(r) <= C.mood.heavy ? 2 : 1);
      eff = Object.fromEntries(Object.entries(r.eff || {}).map(([k, n]) => [k, n < 0 && k !== 'fall' && k !== 'bonus' ? Math.round(n * (1 + slope * C.mood.grow)) : n]));
      if (s.slide >= C.mood.tumble) { tumble = s.fall < 3 && !(eff.fall > 0); s.slide = C.mood.after; if (tumble) eff.fall = (eff.fall || 0) + 1; }
    } else if (mood === 'plus') {
      s.slide = Math.max(0, slope - 1);
      eff = Object.fromEntries(Object.entries(r.eff || {}).map(([k, n]) => [k, n > 0 && k !== 'fall' && k !== 'bonus' ? Math.ceil(n * (1 - slope * C.mood.drag)) : n]));
    }
    if (r.set && r.set.helped) empty(s).forEach((k) => { eff = Object.assign({}, eff, { [k]: Math.max((eff || {})[k] || 0, C.death.suicide.lift) }); }); // 助けにつながると、尽きた値も少し戻る
    const delta = apply(s, Object.assign({}, r, { eff }));
    if (r.arrest) imprison(s);
    if (ev.release) s.prison = null;
    if (r.job) {
      E.setJob(s, r.job);
      s.job.fresh = true; // 就いた直後は、昇進やケガの判定をしない
    }
    const raised = !!r.up && q.canUp(s);
    if (raised) s.job.tier++;
    const v = moodSum(r);
    note(s, 'choice', ev.title, mood === 'minus' && v <= C.mood.heavy ? 'heavy' : mood, Object.assign({ ev: ev.id, l: c.l, r: firstSentence(t), v: Math.round(v) }, r.who && { who: r.who, back }));
    s.cur = { type: 'result', id: ev.id, label: c.l, choice: index, ok, t, delta, fell: s.fall > before, mood, slope, tumble };
    if (r.who) Object.assign(s.cur, { who: r.who, back });
    if (r.set && r.set.saved && !s.flags.repaid) s.cur.saved = r.set.saved;
    if (tumble) note(s, 'fall', C.mood.tumbleText, 'tumble');
    if (r.job) s.cur.job = r.job;
    if (raised) s.cur.raised = true;
    if (c.play) Object.assign(s.cur, { play: c.play, win: r.win || 0, place: r.place });
    if (out !== null) s.cur.out = out;
  };

  // 年表用に、最初の一文だけを取り出す
  const firstSentence = (t) => t.replace(/\n/g, '').split(/(?<=。)/)[0];

  function moveOn(s) {
    if (s.job) s.peak = Math.max(s.peak || 0, E.jobTitle(s).man);
    s.slot++;
    if (s.slot < stageOf(s).slots.length) return nextEvent(s);
    return endStage(s);
  }

  function endStage(s) {
    const usable = (list) => list.filter((x) => !x.cond || x.cond(s, q));
    if (chance(E.fallRate(s) / 100)) {
      const x = pick(usable(D.falls[s.prison ? 'prison' : s.stage]));
      const t = text(x.t, s);
      const already = s.fall >= 3;
      const deep = s.fall < 2 && chance(Math.max(0, (s.score - C.fall.deepFrom) / (100 - C.fall.deepFrom)) * C.fall.deep);
      const delta = apply(s, { eff: Object.assign({ fall: deep ? 2 : 1 }, x.eff), set: x.set });
      if (x.job) E.setJob(s, x.job);
      note(s, 'fall', firstSentence(t), deep ? 'deep' : 'fall', { from: Math.max(0, s.fall - (already ? 0 : deep ? 2 : 1)), to: s.fall });
      s.cur = { type: 'fall', t, delta, already, deep };
      return;
    }
    const h = C.recover;
    if (s.fall > 0 && chance((h.base + s.stats.nakama * h.nakama + s.stats.kokoro * h.kokoro) / 100)) {
      const x = pick(usable(D.helps[s.prison ? 'prison' : s.stage]));
      const t = text(x.t, s);
      const delta = apply(s, { eff: Object.assign({ fall: -1 }, x.eff), set: x.set });
      note(s, 'help', firstSentence(t), 'help', { from: s.fall + 1, to: s.fall });
      s.cur = { type: 'help', t, delta };
      return;
    }
    nextStage(s);
  }

  function nextStage(s) {
    const f = s.flags;
    const next = {
      infant: 'elem', elem: 'mid', mid: f.noHS ? 'teen' : 'high',
      teen: 'work', high: f.univ ? 'univ' : 'work',
      univ: 'adult', work: 'adult', adult: 'middle', middle: 'old', old: null,
    }[s.stage];
    s.bonus *= C.fall.carry;
    drift(s);
    if (!next) return finish(s);
    s.stage = next;
    s.slot = 0;
    if (next === 'old' && s.job) s.job.retired = true;
    s.bully = null;
    if (C.bully.stages.includes(next) && !s.prison && chance(E.bullyRate(s) / 100)) s.bully = { stage: next, slot: int(2) };
    s.cur = stageCard(s);
  }

  function drift(s) {
    for (const rates of [C.drift.all, C.drift[s.stage] || {}]) {
      for (const k in rates) s.stats[k] = Math.round(s.stats[k] * rates[k]);
    }
  }

  function finish(s) {
    s.deathAge = Math.round(79 + s.stats.tai * 0.12 + E.random() * 5);
    // 当てはまる結末のうち、優先度(p)がいちばん高いものから1つを選ぶ
    const match = D.endings.filter((x) => !x.hidden && x.cond(s, q));
    const top = Math.max(...match.map((x) => x.p || 0));
    const end = pick(match.filter((x) => (x.p || 0) === top));
    s.step = 'end';
    note(s, 'end', '人生が終わった。', 'end', { age: s.deathAge });
    s.cur = { type: 'ending', id: end.id, t: text(end.t, s) };
  }

  // 隠し結末：引き直しすぎて、生まれる前に終わる
  E.LIMBO = 300;
  const unborn = (id) => (s) => {
    const end = byId(D.endings, id);
    Object.assign(s, { step: 'end', flags: {}, log: [], deathAge: 0, job: null, parents: null, genes: null, picks: null, ur: null });
    s.cur = { type: 'ending', id: end.id, t: text(end.t, s) };
  };
  E.limbo = unborn('resemara');
  E.unborn = unborn('ur'); // URを引いたとき。その場で終わる

  // 「つぎへ」を押したときの処理
  E.advance = (s) => {
    switch (s.cur.type) {
      case 'trait': s.cur = stageCard(s); return;
      case 'stage': return nextEvent(s);
      case 'result': {
        if (s.prison && !s.prison.shown) { s.cur = prisonCard(s); return; }
        if (mortal(s)) return;
        const card = careerTick(s);
        if (card) { s.cur = card; return; }
        return moveOn(s);
      }
      case 'career':
        if (s.prison && !s.prison.shown) { s.cur = prisonCard(s); return; }
        return moveOn(s);
      case 'prison': return moveOn(s);
      case 'fall':
      case 'help': return nextStage(s);
    }
  };
})(window);
