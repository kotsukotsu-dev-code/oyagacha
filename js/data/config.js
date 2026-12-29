// 確率・配点・時期の設定。バランス調整はこのファイルで行う。
(function (root) {
  const G = (root.Game = root.Game || {});
  G.data = G.data || {};

  G.data.config = {
    // p は排出率(%)。val は生まれスコアの計算に使う値(0〜1)
    ranks: [
      { id: 'SSR', label: 'SSR', full: 'スーパースペシャルレア', p: 2, val: 1 }, // 虹
      { id: 'SR', label: 'SR', full: 'スーパーレア', p: 5, val: 0.82 },       // 金
      { id: 'HR', label: 'HR', full: 'ハイパーレア', p: 10, val: 0.66 },      // 銀
      { id: 'R', label: 'R', full: 'レア', p: 23, val: 0.5 },                 // 緑
      { id: 'N', label: 'N', full: 'ノーマル', p: 32, val: 0.33 },            // 青
      { id: 'D', label: 'Danger', full: 'デンジャー', p: 18, val: 0.15 },     // 赤
      { id: 'X', label: '最下層', full: '文字どおりの底', p: 10, val: 0 },     // 灰
    ],
    // 親ガチャだけに、ごくまれに出る。中身は「生まれてこないこと」。引いた時点で終わる。p は1回引くごとの確率(%)
    ur: { id: 'UR', label: 'UR', full: 'ウルトラレア', p: 0.03 },

    // 総合ランクの境目(得点率)。上から順に調べる
    totals: {
      parents: [['SSR', 0.82], ['SR', 0.72], ['HR', 0.6], ['R', 0.475], ['N', 0.345], ['D', 0.215], ['X', 0]],
      genes: [['SSR', 0.57], ['SR', 0.515], ['HR', 0.464], ['R', 0.397], ['N', 0.321], ['D', 0.266], ['X', 0]],
      child: [['SSR', 0.85], ['SR', 0.74], ['HR', 0.63], ['R', 0.5], ['N', 0.38], ['D', 0.26], ['X', 0]],
    },
    // 親のSSRは、職業と年収の両方がこの値以上で、性格と夫婦仲に大きな難がないときだけ。SRは年収がこの値以上(人格者がいれば免除)
    gate: { ssr: 0.82, sr: 0.66 },

    // 人格者(尊敬できる親)の出る確率(%)と、総合点への上乗せ(50点満点中)
    noble: { single: 8, house: 5, other: 1, bonus: 12 },

    // 生まれつきの特性・障害がある確率(%)。ガチャのランクには含めない
    trait: 5,

    // 生まれスコアの配点(合計100)
    weights: {
      parents: { income: 17, job: 13, people: 9, pref: 7, bond: 4 }, // 年収＞職業＞性格＞県＞夫婦仲
      genes: { study: 10, sport: 8, face: 9, height: 4, teeth: 3, hair: 3, mind: 7, comm: 6 },
    },

    // 転落判定
    fall: {
      base: 5, slope: 0.25, modMin: -10, modMax: 20, min: 3,
      carry: 0.5, // 選択による補正を次の時期へ持ち越す割合
      deep: 0.9, deepFrom: 65, // 一度に2段階落ちる確率。スコアがdeepFrom以下で0、100でこの値 (高い所から落ちるほど深い)
      deepText: '高い所にいたぶん、落ちるのも二段ぶんだった。',
      levels: ['順調', 'つまずき', '転落', 'どん底'],
    },

    // 選択の結果を「プラス・ふつう・マイナス」に分ける基準と、マイナスが続いたときの落ち方
    //   能力値の増減の合計(下の重みを掛ける)が plus 以上ならプラス、minus 以下ならマイナス
    mood: {
      plus: 4, minus: -3, weight: { fall: -20, bonus: -1.5, oya: 0.5, fufu: 0.4 },
      grow: 0.4,    // マイナスが続くたびに、減り方がこの割合ずつ大きくなる
      rate: 4,      // 坂の段数1つごとに、転落率へ足す値(%)
      tumble: 3,    // 坂がこの段数になると、その場で1段階転落する
      heavy: -12,   // 合計がこれ以下の大きなマイナスは、一度に坂を2段落ちる
      drag: 0.2,    // 坂にいる間は、1段ごとにこの割合だけ、良い効果が目減りする
      after: 1,     // 転がり落ちた直後の坂の段数
      label: { plus: 'プラス', flat: 'ふつう', minus: 'マイナス' },
      slide: ['', '足元が、すこし傾いた。', '坂になっている。つぎに転ぶと、止まれない。'],
      tumbleText: '坂を、転がり落ちた。',
      climb: '坂を、一段のぼり返した。',
    },

    // 人生の振り返り。生まれスコアの高さ(low〜high)から始まり、出来事ごとに上下する(0〜100)
    review: {
      low: 15, high: 80, gap: 12, // 最初と最後の差が gap 以上なら「登った」「落ちた」
      step: { plus: 4, flat: 0, minus: -6, heavy: -10, tumble: -10, fall: -12, deep: -20, help: 10, up: 6, hurt: -5, down: -6, arrest: -12, jail: -6 },
    },

    // 服役。逮捕から min 年以上たった最初の場面で出所する(20歳未満は少年院)
    prison: { min: 4, minYoung: 1 },

    // いじめにあう確率(%)。小・中・高のはじめに1回ずつ判定する
    //   base - 生まれスコア*score - コミュ力*social
    bully: { base: 44, score: 0.24, social: 22, again: 8, min: 5, max: 70, stages: ['elem', 'mid', 'high'] },

    // 途中で人生が終わる確率(%)。選択1回ごとに判定する
    death: {
      // 全体の目標は40%。時期ごとに、青年期まで14%、成人期(壮年期を含む)14%、老年期19%で、通すと約40%になる。
      // scale は、下の確率を目標に合わせるための倍率(自死には掛けない)
      phases: { youth: ['infant', 'elem', 'mid', 'high', 'teen', 'univ', 'work'], adult: ['adult', 'middle'], old: ['old'] },
      goal: { youth: 14, adult: 14, old: 19, all: 40 },
      scale: { youth: 1.3, adult: 0.76, old: 2.45 },
      // 生まれスコアによる倍率。スコア0で poor 倍、100で rich 倍
      poor: 0.7, rich: 0.75, // 生まれの差は、いじめと「長い夜」のほうで大きく開く
      abuse: { infant: 1.6, elem: 0.5 }, // 虐待のある家で暮らしているときだけ
      traffic: { infant: 0.2, elem: 0.25, mid: 0.25, high: 0.3, teen: 0.4, univ: 0.25, work: 0.25, adult: 0.15, middle: 0.15, old: 0.5 },
      murder: { mid: 0.05, high: 0.08, teen: 0.18, univ: 0.08, work: 0.1, adult: 0.08, middle: 0.05, old: 0.05 },
      murderBad: 0.5, // 悪い先輩や犯罪とつながりがあるときの上乗せ
      illness: { univ: 0.05, work: 0.05, adult: 0.2, middle: 0.6, old: 1.8 },
      extra: {
        heat: { mid: 0.05, high: 0.05, teen: 0.1, work: 0.05, adult: 0.05, middle: 0.08, old: 0.5 }, // 熱中症
        bath: { middle: 0.1, old: 0.8 }, // 入浴中の事故
        disaster: { infant: 0.05, elem: 0.05, mid: 0.05, high: 0.05, teen: 0.05, univ: 0.05, work: 0.05, adult: 0.08, middle: 0.08, old: 0.2 }, // 災害
      },
      weak: 2.2, // 体力が20未満のときの病気の倍率
      // 自死。13歳(fromAge)から。起きるのは次の2つ
      //   1. 心・お金・人間関係(zero)のどれかが0になったとき。まず「長い夜」の場面が来る。
      //      助けにつながる確率は help(3回に1回)。つながると、0の値が lift まで戻る。0のまま夜を越えると、そこで終わる
      //   2. 中学・高校(school)でいじめを受けていて、心が kokoro 未満のとき。確率は p(深いときは deepP)%
      suicide: { zero: ['kokoro', 'kane', 'nakama'], lift: 30, help: 1 / 3, night: 14, school: ['mid', 'high'], kokoro: 30, p: 3, deepKokoro: 15, deepP: 5, helped: 0.12, fromAge: 13 },
    },

    // 仕事
    career: {
      stages: ['work', 'adult', 'middle'],
      statPull: 0.5, // 昇進率に能力値(45との差)が効く割合
      goodjob: 6,
      kanePull: 0.22, // お金の能力値が、年収に見合う値へ近づく割合
      // 年収(万円) → お金の能力値の目安
      kaneTable: [[0, 8], [200, 25], [300, 35], [400, 44], [500, 51], [700, 61], [1000, 71], [2000, 84], [4000, 93], [9000, 100]],
      offers: 4,
    },

    // 「縁」で1段階戻れる確率(%) = base + 人間関係*nakama + 心*kokoro
    recover: { base: 10, nakama: 0.22, kokoro: 0.08 },

    // 時期が変わるたびに能力値へ掛ける値。放っておくと、つながりも体力も薄れる
    drift: {
      all: { nakama: 0.91, kokoro: 0.94, kane: 0.97 },
      adult: { tai: 0.95 }, middle: { tai: 0.9 }, old: { tai: 0.9 },
      note: '環境が変わり、人とのつながりは少し薄れた。',
    },

    stats: [
      { id: 'gaku', label: '学力' },
      { id: 'tai', label: '体力' },
      { id: 'miryoku', label: '魅力' },
      { id: 'kokoro', label: '心' },
      { id: 'kane', label: 'お金' },
      { id: 'nakama', label: '人間関係' },
    ],

    // slots の fixed は必ず起きる出来事の候補(上から順に、条件に合う最初の1つ)
    stages: {
      infant: {
        name: '幼少期', icon: '🧸',
        intro: '記憶には残らない。影響だけが残る時期。',
        slots: [{ age: 3 }, { age: 5 }],
      },
      elem: {
        name: '小学生', icon: '🎒',
        intro: 'みんな同じ教室に座る。スタート地点の違いは、出席番号には書かれていない。',
        slots: [{ age: 7 }, { age: 9 }, { age: 11 }],
      },
      mid: {
        name: '中学生', icon: '🏫',
        intro: '「個性を大事に」と書かれたプリントが、同じ制服の全員に配られた。',
        slots: [{ age: 13 }, { age: 14 }, { age: 15, fixed: ['m_course'] }],
      },
      high: {
        name: '高校生', icon: '🚲',
        intro: '青春と呼ばれる時期。呼んでいるのは、だいたい終わった人たちだ。',
        slots: [{ age: 16 }, { age: 17 }, { age: 18, fixed: ['h_course'] }],
      },
      teen: {
        name: '働く10代', icon: '🧱',
        intro: '同い年がテスト勉強をしている時間に、あなたはタイムカードを押す。',
        slots: [{ age: 16 }, { age: 17 }, { age: 18 }],
      },
      univ: {
        name: '大学生', icon: '🎓',
        intro: '人生の夏休み。ただし学費と家賃は、夏休みを取らない。',
        slots: [{ age: 19 }, { age: 20 }, { age: 21, fixed: ['u_shukatsu'] }],
      },
      work: {
        name: '就職', icon: '👔',
        intro: '社会人になった。社会の側は、とくに何も準備していなかった。',
        slots: [{ age: 19, fixed: ['w_job'] }, { age: 20 }, { age: 21 }],
      },
      adult: {
        name: '成人期', icon: '🏙️',
        intro: '「大人」の説明書は届かない。みんな、届いたふりをしている。',
        slots: [
          { age: 26, fixed: ['a_rehire', 'j_it', 'j_nurse', 'j_nursery', 'j_host', 'j_build', 'j_apparel', 'j_doctor', 'j_pharm', 'j_tube', 'j_crime', 'j_freeter'] },
          { age: 28 },
          { age: 30, fixed: ['a_marry', 'a_app'] },
          { age: 32 },
          { age: 34, fixed: ['a_child', 'a_mago'] },
          { age: 38, fixed: ['a_cry'] },
        ],
      },
      middle: {
        name: '壮年期', icon: '🏢',
        intro: '責任は増え、髪と睡眠は減る。どちらも引き継ぎ先はない。',
        slots: [{ age: 45 }, { age: 48 }, { age: 52, fixed: ['d_gacha'] }, { age: 56 }, { age: 60 }],
      },
      old: {
        name: '老年期', icon: '🍵',
        intro: '人生100年時代らしい。90年目以降の予算については、誰も話さない。',
        slots: [{ age: 68 }, { age: 73 }, { age: 78, fixed: ['o_chime'] }],
      },
    },

    // 転落率の気配。数値は出さず、文章で匂わせる
    omens: [
      { max: 8, t: '風は穏やかだ。穏やかすぎて、誰も空を見ていない。' },
      { max: 16, t: 'どこか遠くで、ネジが一本外れる音がした。' },
      { max: 26, t: '足元の床が、少しきしんでいる。' },
      { max: 100, t: '床はもう薄い。下の階の明かりが、透けて見える。' },
    ],

    // 総合ランクへの一言
    verdicts: {
      parents: {
        SSR: '虹色のゆりかご。将来「努力した」と言う権利が付いてくる。',
        SR: 'かなりの当たり。本人たちは「普通だよ」と言う。',
        HR: '当たり。習い事のパンフレットが、もう届いている。',
        R: '普通より少し上。普通がいちばん、説明に困る。',
        N: 'ふつう。統計の、いちばん人が多い場所。',
        D: 'きびしい。「みんな大変だよ」と言う人ほど、だいたい大変ではない。',
        X: '運営に問い合わせたい。運営は存在しない。',
      },
      noble: 'お金の数字には、出てこない当たりがある。',
      genes: {
        SSR: '神に愛されている。愛は、だいたい不公平だ。',
        SR: '恵まれている。履歴書には書けない種類の長所だ。',
        HR: 'いい手札。本人は、まだ気づいていない。',
        R: '平均より少し上。つまり、褒められ方も少しだけ。',
        N: '平均的。集合写真で、よくなじむ。',
        D: '配られたカードで勝負するしかない。カードは少し折れている。',
        X: '伸びしろしかない。伸びる保証はない。',
      },
    },
  };
})(window);
