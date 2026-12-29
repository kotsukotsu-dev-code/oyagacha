// 主人公の仕事。
//   tiers: [役職, 年収(万円)] の一覧。昇進すると右へ進む
//   need: 就ける条件 / lock: 就けないときの理由 / hire: 採用される確率(省略時は必ず)
//   up: 昇進に効く能力値 / rise: 昇進しやすさ(%) / drop: 降格しやすさ(%)
//   load: 1期ごとの心と体への負担
//   hurt: 1期ごとのケガ・病気の確率(%) / die: 1期ごとの死亡率(%) / dieBy: 死因(deaths.js の id)
//   kind: employee(会社勤め) / self(自営・個人) / part(非正規) / crime / none
(function (root) {
  const G = (root.Game = root.Game || {});
  G.data = G.data || {};

  G.data.jobs = [
    {
      id: 'it', name: 'ITエンジニア', kind: 'employee', w: 3,
      need: (s) => s.stats.gaku >= 44, lock: '学力が足りない', hire: (s) => 0.4 + s.stats.gaku / 140,
      tiers: [['テスター', 340], ['エンジニア', 500], ['リードエンジニア', 750], ['CTO', 1400]],
      up: ['gaku'], rise: 24, load: { kokoro: -1, tai: -1 }, hurt: 5, die: 0.4, dieBy: 'karoshi',
      hurtText: '画面を見つづけた首が、ある朝、回らなくなった。\n再起動しても、直らなかった。',
      t: 'バグを直し、バグを生む', join: '初日に渡されたのは、10年前の設計書と、\n「書いた人はもういない」という情報だった。',
    },
    {
      id: 'nurse', name: '看護師', kind: 'employee', w: 2.4,
      need: (s) => s.stats.gaku >= 38 && s.stats.kokoro >= 28, lock: '学力か、心の余裕が足りない', hire: () => 0.85,
      tiers: [['新人看護師', 400], ['看護師', 490], ['主任', 570], ['看護師長', 690]],
      up: ['kokoro', 'nakama'], rise: 24, load: { kokoro: -1, tai: -1 }, hurt: 8, die: 0.35, dieBy: 'karoshi',
      hurtText: '夜勤が続き、階段で足を踏み外した。\n運ばれた先は、自分の病棟だった。',
      t: '人の「ありがとう」と夜勤で動く', join: '国家試験に受かった。\n最初に覚えたのは、早歩きと、早食いだった。',
    },
    {
      id: 'nursery', name: '保育士', kind: 'employee', w: 2.4,
      need: (s) => s.stats.nakama >= 28, lock: '人と過ごすのが、いまは苦しい', hire: () => 0.95,
      tiers: [['保育士', 310], ['クラス担任', 350], ['主任保育士', 430], ['園長', 580]],
      up: ['nakama', 'kokoro'], rise: 22, load: { kokoro: 0, tai: -1 }, hurt: 7, die: 0.15, dieBy: 'illness',
      hurtText: '抱っこの続けすぎで、腰が鳴った。\n園児が、湿布にシールを貼ってくれた。',
      t: '命を預かる。手取りは軽い', join: '初日、12人に「だっこ」と言われた。\n腕は、2本しかなかった。',
    },
    {
      id: 'host', name: 'ホスト', kind: 'self', w: 1.2,
      need: (s) => s.stats.miryoku >= 48, lock: '魅力が足りない',
      tiers: [['新人ホスト', 180], ['ホスト', 460], ['幹部補佐', 1100], ['No.1', 3200]],
      up: ['miryoku'], rise: 26, drop: 16, load: { kokoro: -1, tai: -2 }, hurt: 13, die: 1.4, dieBy: 'murder',
      hurtText: '肝臓の数値が、売上のように伸びた。\n医師は、乾杯してくれなかった。',
      t: '笑顔と肝臓を売る', join: '源氏名を決めた。\n本名より先に、その名前で呼ばれることに慣れた。',
    },
    {
      id: 'build', name: '土木建築', kind: 'employee', w: 2.6,
      need: (s) => s.stats.tai >= 32, lock: '体力が足りない',
      tiers: [['見習い', 300], ['職人', 430], ['職長', 580], ['現場監督', 740]],
      up: ['tai', 'nakama'], rise: 26, load: { kokoro: 1, tai: -1 }, hurt: 17, die: 1.3, dieBy: 'rousai',
      hurtText: '足場から落ちた。命綱が、命をつないだ。\n「安全第一」の看板だけが、無傷だった。',
      t: '地図に残る。腰にも残る', join: '朝礼は7時半。ラジオ体操は全力。\n最初の仕事は、先輩のコーヒーの好みを覚えることだった。',
    },
    {
      id: 'apparel', name: 'アパレル販売員', kind: 'employee', w: 2,
      need: (s) => s.stats.miryoku >= 32, lock: '魅力が足りない', hire: () => 0.9,
      tiers: [['販売員', 270], ['サブリーダー', 330], ['店長', 430], ['エリアマネージャー', 580]],
      up: ['miryoku', 'nakama'], rise: 24, load: { kokoro: -1, tai: -1 }, hurt: 3, die: 0.15, dieBy: 'illness',
      hurtText: '立ちっぱなしの足が、限界を迎えた。\n「お似合いです」と言いながら、泣きそうだった。',
      t: '店の服は、社割で買う制服', join: '「お似合いです」を一日80回言う。\n80回目で、本当に似合う人が来た。',
    },
    {
      id: 'doctor', name: '医者', kind: 'employee', w: 3,
      need: (s) => s.flags.univ && s.stats.gaku >= 74, lock: '医学部を出ていない', hire: () => 0.88,
      tiers: [['研修医', 460], ['勤務医', 1250], ['部長', 1800], ['院長', 3000]],
      up: ['gaku', 'tai'], rise: 32, load: { kokoro: -1, tai: -2 }, hurt: 6, die: 0.6, dieBy: 'karoshi',
      hurtText: '当直明けに、自分が点滴を打たれた。\n打ってくれた後輩は、手つきがよかった。',
      t: '他人の命と、自分の睡眠を交換する', join: '初めて「先生」と呼ばれて、後ろを振り返った。\n誰もいなかった。',
    },
    {
      id: 'pharm', name: '薬剤師', kind: 'employee', w: 2.4,
      need: (s) => s.flags.univ && s.stats.gaku >= 60, lock: '薬学部を出ていない', hire: () => 0.85,
      tiers: [['薬剤師', 480], ['主任薬剤師', 570], ['管理薬剤師', 700], ['薬局経営', 1150]],
      up: ['gaku'], rise: 24, load: { kokoro: 0, tai: 0 }, hurt: 2, die: 0.1, dieBy: 'illness',
      hurtText: '風邪をひいた。効く薬は、全部知っていた。\n休む方法だけ、知らなかった。',
      t: '一日に400回「お大事に」と言う', join: '白衣に袖を通した。\n医者と間違えられるたびに、丁寧に訂正している。',
    },
    {
      id: 'tube', name: 'YouTuber', kind: 'self', w: 1.6,
      need: () => true,
      tiers: [['登録者12人', 1], ['登録者4万人', 240], ['登録者60万人', 2600], ['登録者320万人', 9000]],
      up: ['miryoku'], rise: 13, drop: 24, load: { kokoro: -2, tai: -1 }, hurt: 5, die: 0.4, dieBy: 'karoshi',
      hurtText: '「やってみた」が、失敗した。\n再生数は過去最高だった。骨は、折れていた。',
      t: '安定以外は、すべてある', join: '最初の動画は、再生12回。\nうち9回は、自分だった。',
    },
    {
      id: 'crime', name: '犯罪組織のメンバー', kind: 'crime', w: 2.2,
      need: (s) => !!(s.flags.crime || s.flags.senpai), hidden: true,
      tiers: [['使い走り', 200], ['構成員', 480], ['幹部', 1500], ['最高幹部', 4000]],
      up: ['tai', 'miryoku'], rise: 22, load: { kokoro: -3, nakama: -2 }, hurt: 18, die: 5, dieBy: 'feud', arrest: 15,
      hurtText: '病院の受付で、ケガの理由を聞かれた。\n答えられないので、待合室を出た。',
      t: '保険なし。退職届の出し先もない', join: '電話帳から、友だちの名前が消えていった。\n消したのは、組織ではなく、友だちのほうだった。',
    },
    {
      id: 'freeter', name: 'フリーター', kind: 'part', w: 1.6,
      need: () => true,
      tiers: [['アルバイト', 180], ['時給＋50円', 210], ['バイトリーダー', 260], ['店長より詳しい人', 290]],
      up: ['nakama'], rise: 22, load: { kokoro: 0, tai: -1 }, hurt: 6, die: 0.3, dieBy: 'illness',
      hurtText: '熱が出た。休むと、給料も休む。\n市販の薬と、レシートが増えた。',
      t: '自由。ボーナスからも自由', join: '面接は5分。採用の電話は、帰り道に来た。\n「明日、入れる？」',
    },
    {
      id: 'office', name: '会社員', kind: 'employee', w: 2.6,
      need: (s) => s.stats.gaku >= 26, lock: '学力が足りない', hire: (s) => 0.55 + (s.stats.gaku + s.stats.miryoku) / 400,
      tiers: [['平社員', 340], ['主任', 450], ['課長', 680], ['部長', 950]],
      up: ['gaku', 'nakama'], rise: 22, load: { kokoro: -1, tai: -1 }, hurt: 4, die: 0.35, dieBy: 'karoshi',
      hurtText: '胃に穴があいた。\n産業医は「ストレスですね」と言い、上司は「たるんでるな」と言った。',
      t: '名刺と、満員電車がもらえる', join: '入社式で「君たちは家族だ」と言われた。\n家族の定義に、ノルマが含まれていた。',
    },
    {
      id: 'gov', name: '公務員', kind: 'employee', w: 1.8,
      need: (s) => s.stats.gaku >= 48, lock: '学力が足りない', hire: (s) => 0.1 + s.stats.gaku / 125,
      tiers: [['主事', 330], ['主任', 460], ['係長', 610], ['課長', 850]],
      up: ['gaku'], rise: 22, load: { kokoro: -1, tai: 0 }, hurt: 2, die: 0.15, dieBy: 'illness',
      hurtText: '窓口で怒鳴られる日が続き、声が出なくなった。\n筆談で、もう一人に対応した。',
      t: '安定。ただし窓口は荒れる', join: '最初の配属は「すぐやる課」だった。\nすぐやるための書類が、7枚あった。',
    },
    {
      id: 'care', name: '介護士', kind: 'employee', w: 2,
      need: () => true,
      tiers: [['介護職員', 310], ['介護福祉士', 370], ['ユニットリーダー', 420], ['施設長', 540]],
      up: ['kokoro', 'tai'], rise: 24, load: { kokoro: -1, tai: -1 }, hurt: 11, die: 0.2, dieBy: 'illness',
      hurtText: '腰を痛めた。\n入居者のほうが、湿布に詳しかった。',
      t: '人生の先輩を、毎日起こす', join: '初日に名前を間違えて呼ばれた。\n三年間、その名前で呼ばれている。気に入っている。',
    },
    {
      id: 'truck', name: 'トラック運転手', kind: 'employee', w: 1.8,
      need: () => true,
      tiers: [['見習いドライバー', 360], ['大型ドライバー', 480], ['班長', 540], ['独立', 680]],
      up: ['tai'], rise: 22, load: { kokoro: -1, tai: -1 }, hurt: 10, die: 1.3, dieBy: 'traffic',
      hurtText: '荷台から落ちた。\n荷物は無事だった。最初に確認されたのも、荷物だった。',
      t: '送料無料の、「無料」を運ぶ', join: '高速道路の夜明けを、年に200回見る。\n家の夜明けは、年に数回だ。',
    },
    {
      id: 'teacher', name: '教師', kind: 'employee', w: 2,
      need: (s) => s.flags.univ && s.stats.gaku >= 48, lock: '教員免許がない', hire: () => 0.8,
      tiers: [['新任教師', 380], ['教師', 520], ['学年主任', 670], ['校長', 900]],
      up: ['nakama', 'gaku'], rise: 20, load: { kokoro: -1, tai: -1 }, hurt: 5, die: 0.45, dieBy: 'karoshi',
      hurtText: '声が枯れ、熱が出た。\n代わりの先生は、いなかった。',
      t: '残業代は、一定。残業は、一定ではない', join: '「先生、なんで先生になったの」\n初日の質問に、まだ答えていない。',
    },
    {
      id: 'fire', name: '消防士', kind: 'employee', w: 1.6,
      need: (s) => s.stats.tai >= 58, lock: '体力が足りない', hire: () => 0.75,
      tiers: [['消防士', 380], ['消防士長', 520], ['消防司令', 660], ['消防署長', 850]],
      up: ['tai', 'kokoro'], rise: 22, load: { kokoro: -1, tai: -1 }, hurt: 14, die: 1, dieBy: 'rousai',
      hurtText: '訓練で肩を外した。\n同僚が、救急搬送の訓練を兼ねて運んでくれた。',
      t: '全員が逃げる方向へ、走る', join: '食事の途中で鳴るベルに、すぐ慣れた。\n伸びたラーメンの味にも、慣れた。',
    },
    {
      id: 'fisher', name: '漁師', kind: 'self', w: 1.2,
      need: (s, q) => s.stats.tai >= 40 && q.prefType(s) !== 'metro', lock: '体力が足りない', hidden: true,
      tiers: [['乗組員', 300], ['一人前の漁師', 450], ['船長', 780], ['船主', 1200]],
      up: ['tai'], rise: 22, load: { kokoro: 1, tai: -1 }, hurt: 15, die: 1.4, dieBy: 'rousai',
      hurtText: 'ロープに手を取られた。\n指は無事だった。船長は、初めて青い顔をしていた。',
      t: '上司は海。機嫌は、天気予報で確認する', join: '初日に全部吐いた。二日目も吐いた。\n三日目に、日の出を見た。',
    },
    {
      id: 'factory', name: '工場勤務', kind: 'employee', w: 1.8,
      need: () => true,
      tiers: [['作業員', 320], ['熟練工', 410], ['班長', 520], ['工場長', 760]],
      up: ['tai', 'gaku'], rise: 22, load: { kokoro: -1, tai: -1 }, hurt: 11, die: 0.6, dieBy: 'rousai',
      hurtText: '機械に袖を挟まれた。非常停止ボタンは、ちゃんと効いた。\nボタンを点検していたのは、あなただった。',
      t: '一日に3千回、同じ動きをする', join: '自分の作った部品が、どこで使われているか聞いた。\n班長も、知らなかった。',
    },
    {
      id: 'comic', name: 'お笑い芸人', kind: 'self', w: 1,
      need: (s) => s.stats.miryoku >= 38 && s.stats.nakama >= 32, lock: '魅力が足りない', hidden: true,
      tiers: [['劇場の前座', 12], ['深夜番組', 180], ['レギュラー3本', 1600], ['冠番組', 7000]],
      up: ['miryoku', 'nakama'], rise: 13, drop: 16, load: { kokoro: 1, tai: -1 }, hurt: 5, die: 0.4, dieBy: 'illness',
      hurtText: '体を張った企画で、本当に骨が折れた。\n「おいしいな」と言われ、少しうれしかった。',
      t: '笑われる才能と、笑わせる才能は別', join: '初舞台。客は7人。笑ったのは1人。\nその1人の顔を、いまも覚えている。',
    },
    {
      id: 'heir', name: '親の会社の後継ぎ', kind: 'employee', w: 3,
      need: (s, q) => q.rich(s) && q.val(s, 'income') >= 0.66 && q.hasParents(s), lock: '継ぐ会社がない',
      tiers: [['見習い', 600], ['専務', 1500], ['社長', 3200], ['会長', 4000]],
      up: ['gaku', 'nakama'], rise: 34, load: { kokoro: -1, nakama: -1 }, hurt: 2, die: 0.2, dieBy: 'illness',
      hurtText: 'ゴルフで腰を痛めた。\n労災になるかどうか、顧問弁護士が検討した。',
      t: '面接は、夕食中に終わる', join: '面接は「おう、頼むぞ」で終わった。\n同期の視線は、面接より長かった。',
    },
    // 出来事からだけ就く仕事
    {
      id: 'soba', name: '蕎麦屋', kind: 'self', w: 0, need: () => false,
      tiers: [['店主', 360], ['行列の店主', 620], ['二号店の店主', 900], ['名店の店主', 1300]],
      up: ['nakama', 'kokoro'], rise: 24, load: { kokoro: 3, tai: -1 }, hurt: 5, die: 0.3, dieBy: 'illness',
      hurtText: 'そば打ちで手首を痛めた。\nその週だけ、うどん屋になった。',
      t: '', join: '',
    },
    {
      id: 'none', name: '無職', kind: 'none', w: 0, need: () => false,
      tiers: [['休職中', 0]], up: [], rise: 0, load: { kokoro: -1, nakama: -1 }, hurt: 3, die: 0.4, dieBy: 'illness',
      hurtText: '体調を崩した。\n誰にも連絡しなくていいことが、少しこたえた。',
      t: '', join: '',
    },
  ];
  G.data.jobKeep = 'いまの仕事を続ける';
  G.data.jobFail = '「慎重に検討した結果」と書かれた通知が届いた。\n慎重さは伝わった。結果も伝わった。\nとりあえず、近所の店で働きはじめた。';
  // 服役の文章。adult は20歳以上、young は少年院
  G.data.prison = {
    adult: '判決の日。\n裁判官は、最後に「体に気をつけて」と言った。\n\n扉が三回、閉まる音がした。\n今日から、名前ではなく番号で呼ばれる。',
    young: '少年院に入った。\n部屋の窓は、上のほうに一つ。\n\n「ここは、罰を受ける場所じゃない。やり直す場所だ」\n先生は、そう言って鍵をしめた。',
    stage: '塀の中では、季節は窓の形でしかわからない。',
  };
  G.data.arrest = '早朝、インターホンが鳴った。\n画面には、スーツの人が五人映っていた。\n\n取り調べで、初めて自分の話を最後まで聞いてもらえた。\nそのことが、少し悲しかった。';
})(window);
