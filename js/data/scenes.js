// 出来事ごとのドット絵の指定。 [背景, 登場する人・物, ...]
//   人・物: me=自分 / me:x=60(横位置%) のように書く。使える名前は sprites.js を参照
(function (root) {
  const G = (root.Game = root.Game || {});
  G.data = G.data || {};
  G.data.scenes = {
    x_night: ['bedroom', 'me:50'], came: ['came'],
    e_kasa: ['rain', 'kid:34', 'me:52'], m_print: ['mailbox', 'me:36'], h_eki: ['platform', 'sick:36', 'me:52'],
    i_fridge: ['fridge', 'me:42'], i_hoiku: ['counter', 'folk:36', 'me:46', 'clerk:72'], i_edu: ['living', 'me:40', 'piano:62'], i_toy: ['toys', 'me:46', 'folk:66'], i_play: ['stage', 'kid:24', 'kid2:38', 'me:52', 'kid:66', 'kid2:80'], i_pickup: ['yard', 'me:44', 'folk:56', 'kid:76'],
    e_care: ['dining', 'me:36', 'woman:66'], e_bag: ['class', 'me:40', 'teacher:70'], e_bagrace: ['class', 'kid:30', 'me:50', 'kid2:70'], e_essay: ['class', 'me:42', 'teacher:70'], e_name: ['class', 'me:26', 'kid:62', 'kid2:74', 'kid:86'], e_shokudo: ['dining', 'me:36', 'woman:58', 'kid:80'], e_game: ['room', 'kid:34', 'me:52', 'kid2:68'], e_relay: ['ground', 'me:34', 'kid:56', 'kid2:76'],
    m_group: ['room', 'me:50', 'phone:58'], m_juku: ['library', 'me:48'], m_voice: ['bedroom', 'me:36', 'shout:78'], m_senpai: ['conbini', 'me:36', 'senpai:60', 'senpai:72'], m_young: ['kitchen', 'me:44', 'kid:66'], m_uwabaki: ['lockers', 'me:48'], m_love: ['class', 'me:40', 'kid2:60'], m_course: ['class', 'me:44', 'teacher:70'],
    h_loan: ['living', 'me:40', 'folk:64'], h_festival: ['stage', 'me:42', 'kid:58', 'kid2:74'], h_silent: ['class', 'me:24', 'kid:64', 'kid2:76', 'kid:88'], h_viral: ['room', 'me:46', 'phone:54'], h_quit: ['lockers', 'me:30', 'teacher:70'], h_club: ['ground', 'me:34', 'kid:64', 'kid2:80'], h_course: ['room', 'me:48'],
    t_genba: ['site', 'me:40', 'boss:64'], t_kounin: ['bus', 'me:46'], t_yami: ['alley', 'me:44', 'phone:52'],
    u_loan: ['conbini', 'me:48'], u_multi: ['cafe', 'me:38', 'man:62'], u_free: ['park', 'me:46'], u_shukatsu: ['office', 'me:36', 'man:64', 'woman:76'],
    w_job: ['counter', 'me:42', 'clerk:72'], w_first: ['city', 'me:48'], w_home: ['officenight', 'me:36', 'man:60', 'woman:78'], w_shikaku: ['room', 'me:42', 'man:64'],
    a_rehire: ['counter', 'me:42', 'clerk:72'], a_tenshoku: ['train', 'me:48', 'man:24', 'woman:74'], a_expect: ['office', 'me:38', 'boss:64'], a_invest: ['room', 'me:48', 'phone:56'], a_friend: ['bedroom', 'me:46', 'phone:54'], a_marry: ['park', 'me:42', 'mate:56'], a_app: ['room', 'me:48', 'phone:56'], a_child: ['living', 'me:38', 'mate:58'], a_mago: ['room', 'me:44', 'gift:60'], a_cry: ['bedroom', 'me:42', 'baby:62'],
    j_it: ['officenight', 'me:40', 'man:70'], j_nurse: ['hospital', 'me:48'], j_nursery: ['room', 'me:46', 'gift:62'], j_host: ['bar', 'me:40', 'woman:62'], j_build: ['site', 'me:36', 'boss:66'], j_apparel: ['shop', 'me:42', 'woman:66'], j_doctor: ['hospital', 'me:40', 'woman:66'], j_pharm: ['pharmacy', 'me:46', 'oldman:74'], j_tube: ['studio', 'me:50'], j_crime: ['alley', 'me:32', 'teenman:58', 'teenman:70', 'teenman:82'], j_freeter: ['conbini', 'me:44', 'man:68'],
    d_kaigo: ['living', 'me:42', 'oldfolk:62'], d_taishoku: ['office', 'me:46'], d_kenshin: ['hospital', 'me:42', 'doctor:66'], d_dousou: ['bar', 'me:34', 'man:54', 'woman:70'], d_shumi: ['room', 'me:44', 'gift:60'], d_gacha: ['kitchen', 'me:36', 'teen:64'],
    p_work: ['prisonwork', 'inmate:40', 'boss:72'], p_letter: ['cell', 'inmate:46', 'paper:60'], p_book: ['cell', 'inmate:44'], p_out: ['gate', 'me:44'], p_outy: ['gate', 'me:40', 'oldman:62'],
    e_trait: ['class', 'me:40', 'teacher:70'], h_trait: ['class', 'me:36', 'kid:64'], a_trait: ['room', 'me:44', 'paper:64'],
    g_kuji: ['booth', 'me:34', 'clerk:66'], g_keiba: ['track', 'me:30', 'oldman:46'], g_pachi: ['pachi', 'me:42', 'man:20', 'oldlady:66'], g_kuji2: ['booth', 'man:18', 'me:34', 'clerk:66', 'woman:50'], g_izon: ['bedroom', 'me:46', 'phone:54'], g_oku: ['living', 'me:26', 'man:54', 'woman:66', 'oldman:78', 'boss:90'],
    i_name: ['living', 'me:42', 'folk:58'], e_natsu: ['class', 'me:44', 'kid:20', 'teacher:72'], t_heya: ['room', 'me:40', 'teenman:64'], u_senkyo: ['counter', 'me:42', 'clerk:72'],
    a_house: ['living', 'me:40', 'man:66'], a_yuukyuu: ['office', 'me:38', 'boss:66'], a_neko: ['alley', 'me:42', 'neko:58'], d_ai: ['office', 'me:38', 'robot:62'], d_chounai: ['door', 'me:36'],
    o_ore: ['grand', 'me:46', 'phone:56'], o_sumaho: ['class', 'me:38', 'teacher:66', 'oldlady:22', 'oldman:84'],
    o_nenkin: ['room', 'me:48'], o_menkyo: ['road', 'me:32', 'car:66'], o_letter: ['grand', 'me:48'], o_chime: ['door', 'me:36', 'lostkid:62'],
  };
  // 時期のはじめ・運の出来事・結末
  G.data.scenes.stage = { infant: ['living', 'me:50'], elem: ['yard', 'me:46', 'kid:64'], mid: ['class', 'me:48'], high: ['road', 'me:48'], teen: ['site', 'me:46'], univ: ['park', 'me:46', 'kid2:64'], work: ['city', 'me:48'], adult: ['city', 'me:48'], middle: ['train', 'me:48', 'man:70'], old: ['park', 'me:48'] };
  G.data.scenes.job = { it: ['officenight', 'me:40', 'man:70'], nurse: ['hospital', 'me:48'], nursery: ['toys', 'me:46', 'lostkid:62'], host: ['bar', 'me:40'], build: ['site', 'me:42'], apparel: ['shop', 'me:46'], doctor: ['hospital', 'me:46'], pharm: ['pharmacy', 'me:46'], tube: ['studio', 'me:50'], crime: ['alley', 'me:46'], freeter: ['conbini', 'me:46'], truck: ['road', 'me:32', 'car:66'], care: ['living', 'me:42', 'oldman:62'], teacher: ['class', 'me:46', 'kid:70'], fire: ['road', 'me:46'], fisher: ['sunset', 'me:46'], comic: ['stage', 'me:50'], factory: ['site', 'me:46'], heir: ['living', 'me:46'], soba: ['dining', 'me:46'], none: ['park', 'me:46'], other: ['office', 'me:46'] };
  G.data.scenes.career = { hurt: ['hospital', 'me:46', 'doctor:66'], down: ['bedroom', 'me:46'], arrest: ['alley', 'me:46', 'man:62'] };
  G.data.scenes.prison = { adult: ['cell', 'inmate:46'], young: ['cell', 'inmate:46'] };
  // 途中で終わる人生。死因ごとの場面
  G.data.scenes.death = Object.fromEntries(['abuse', 'suicide', 'murder', 'traffic', 'karoshi', 'rousai', 'illness', 'heat', 'bath', 'disaster', 'feud'].map((id) => [id, ['d_' + id]]));
  G.data.scenes.end = {
    chain: ['grave', 'flower:50'], break: ['ward', 'mate:62'], door: ['door', 'me:36', 'lostkid:62'], foster: ['ward', 'mate:62', 'teen:76'], michi: ['class', 'me:40', 'kid:56', 'kid2:70', 'lostkid:84'],
    nariagari: ['office', 'me:46', 'man:66', 'woman:78'], nanahikari: ['living', 'me:46'], tenraku: ['alley', 'me:46'], hei: ['cell', 'inmate:46'], ura: ['alley', 'paper:50'],
    okunezumi: ['sunset', 'me:44', 'neko:58'], okumatsuro: ['booth', 'me:34'], saishuu: ['track', 'me:30', 'paper:46'], fugou: ['living', 'paper:50'], suki: ['stage', 'me:48'], star: ['stage', 'me:48', 'flower:64'],
    meijin: ['site', 'teenman:46'], shiranai: ['hospital', 'woman:44', 'man:62', 'teen:76'], yunomi: ['grand', 'me:42', 'mate:60'], rikon: ['park', 'me:44'], engawa: ['grand', 'oldman:36', 'me:50', 'oldlady:64'], korobi: ['stairs'], hachigo: ['room', 'me:44'],
    shougakukin: ['room', 'me:44', 'paper:62'], neko: ['room', 'neko:52'], teiki: ['train', 'me:48'], nikki: ['room', 'paper:50'], resemara: ['candle'], ur: ['unborn'], gouun: ['booth', 'me:34', 'clerk:66', 'kid:18', 'neko:50'], gyakuten: ['stage', 'me:46', 'man:64', 'woman:76', 'flower:55'],
    alone: ['bedroom', 'paper:50'], daioujou: ['ward', 'mate:62', 'kid:74', 'kid2:84', 'woman:92'], heibon: ['sunset', 'me:48'], early: ['candle'],
  };
})(window);
