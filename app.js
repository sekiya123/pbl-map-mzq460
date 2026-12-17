/**
 * みんなにやさしい街マップ｜等々力駅・尾山台駅周辺エリア
 * スマホ特化 Googleマップ風フルスクリーン マルチタッチ（ピンチ拡大縮小・スワイプ移動・ダブルタップ）対応
 */
(function () {
  'use strict';

  const QR_ACCESS_KEY = 'tdrk2026';

  const MODE_HINTS = {
    all: '✨ 指でピンチ拡大・スワイプ移動できます。気になるイラストをタップ！',
    parenting: '👶 授乳室・おむつ交換台・親子で過ごせる場所をハイライト中',
    senior: '🪑 休憩ベンチ・トイレ・病院・坂の少ないルート向けスポットを表示中',
    disability: '♿ 段差なし入口・エレベーター・多目的トイレ対応スポットを表示中'
  };

  // 等々力駅〜尾山台駅周辺 12スポット（1200x720 ワールド座標）
  const SPOTS = [
    {
      id: 'tamagawa-office',
      name: '玉川総合支所（ベビールーム等々力）',
      tinyName: '支所・授乳室',
      area: 'todoroki',
      areaLabel: '等々力駅周辺',
      shortSub: '授乳室・おむつ台・福祉窓口',
      category: 'public',
      categoryLabel: '公共・子育て・福祉',
      glyph: '🏛️',
      x: 293,
      y: 134,
      nodeId: 'N_OFFICE',
      personas: ['parenting', 'senior', 'disability'],
      description: '等々力駅すぐ北側のバリアフリー新庁舎。個室授乳室（ベビールーム）・おむつ交換台・調乳器、だれでもトイレ、くらし・福祉の相談窓口を完備しています。',
      features: ['個室授乳室・調乳器', 'おむつ交換台', '大型エレベーター', 'だれでもトイレ'],
      mobilityNote: '駅前広場から段差ゼロのフラットエントランス（自動ドア）でスムーズに入館できます。',
      hours: '8:30〜17:00'
    },
    {
      id: 'jidokan',
      name: '等々力児童館',
      tinyName: '児童館',
      area: 'todoroki',
      areaLabel: '等々力駅周辺',
      shortSub: '遊び場・多世代交流',
      category: 'parent',
      categoryLabel: '子育て支援・交流',
      glyph: '🎠',
      x: 593,
      y: 118,
      nodeId: 'N_JIDO',
      personas: ['parenting', 'senior'],
      description: '乳幼児から小学生の遊び場としてはもちろん、地域の幅広い世代が集まる交流イベントも開かれるあたたかい地域拠点です。',
      features: ['親子ひろば', '多世代交流', '授乳・おむつ替え可', 'ベビーカー置場'],
      mobilityNote: '目黒通り北側の平坦な歩道からスロープ入口を通って段差なく入れます。',
      hours: '9:30〜18:00（月・祝休）'
    },
    {
      id: 'todoroki-st',
      name: '等々力駅（東急大井町線）',
      tinyName: '等々力駅',
      area: 'todoroki',
      areaLabel: '等々力駅周辺',
      shortSub: 'スロープ改札・多機能トイレ',
      category: 'station',
      categoryLabel: '駅・交通',
      glyph: '🚉',
      x: 372,
      y: 237,
      nodeId: 'N_TODO_ST',
      personas: ['parenting', 'senior', 'disability'],
      description: '玉川総合支所や等々力渓谷の最寄り駅。スロープ改札と多機能トイレがあり、総合支所や渓谷地上広場へ歩いてアクセスできます。',
      features: ['スロープ通路', '車いす対応トイレ', '点字・音響案内'],
      mobilityNote: '改札口から総合支所方面へは平坦な駅前広場ルートで移動できます。',
      hours: '始発〜終電'
    },
    {
      id: 'hospital',
      name: '玉川病院（地域医療連携）',
      tinyName: '玉川病院',
      area: 'todoroki',
      areaLabel: '等々力・西エリア',
      shortSub: '車いす対応・屋根付きスロープ',
      category: 'medical',
      categoryLabel: '医療・生活施設',
      glyph: '🏥',
      x: 125,
      y: 270,
      nodeId: 'N_HOSP',
      personas: ['senior', 'disability', 'parenting'],
      description: '地域の安心を支える総合医療機関。屋根付きの乗降スペースや手すり付きスロープ、貸出用車いす、院内多目的トイレを備えています。',
      features: ['車いす完全対応', '屋根付きスロープ', '貸出用車いす', '多目的トイレ'],
      mobilityNote: '正面玄関まで段差ゼロのフラットアプローチが整備されています。',
      hours: '外来 8:30〜17:00'
    },
    {
      id: 'keikoku-park',
      name: '等々力渓谷公園（地上広場）',
      tinyName: '渓谷公園',
      area: 'todoroki',
      areaLabel: '等々力駅周辺',
      shortSub: 'ベンチ・車いす対応トイレ',
      category: 'park',
      categoryLabel: '公園・休憩場所',
      glyph: '🌲',
      x: 280,
      y: 418,
      nodeId: 'N_KEIKOKU',
      personas: ['parenting', 'senior', 'disability'],
      description: '豊かな緑と谷沢川のせせらぎを感じられる自然公園。地上部の広場には木陰のベンチと車いす対応トイレが整備されています。',
      features: ['木陰ベンチ', '車いす対応トイレ', '自然散策広場'],
      mobilityNote: '【階段注意】ゴルフ橋たもとから川辺へ降りる入口は急な階段があります。ベビーカー・車いすは地上広場ルートをご利用ください。',
      hours: '終日開放'
    },
    {
      id: 'hoikuen',
      name: '等々力保育園',
      tinyName: '保育園',
      area: 'todoroki',
      areaLabel: '等々力〜尾山台間',
      shortSub: '保育施設・地域子育て相談',
      category: 'parent',
      categoryLabel: '子育て支援',
      glyph: '🧒',
      x: 582,
      y: 414,
      nodeId: 'N_HOIKU',
      personas: ['parenting'],
      description: '等々力駅と尾山台駅の中間の落ち着いた住宅街にある認可保育施設。ベビーカー送迎でも通りやすい平坦な生活道路に面しています。',
      features: ['地域子育て情報', 'ベビーカー送迎対応'],
      mobilityNote: '等々力駅・尾山台駅のどちらからも坂道のない台地上の平坦ルートでアクセス可能です。',
      hours: '7:15〜19:15（日曜休）'
    },
    {
      id: 'park-1chome',
      name: '等々力一丁目公園',
      tinyName: '一丁目公園',
      area: 'todoroki',
      areaLabel: '等々力駅周辺',
      shortSub: 'ベンチ・トイレ・スロープ口',
      category: 'park',
      categoryLabel: '公園・休憩場所',
      glyph: '🌳',
      x: 211,
      y: 594,
      nodeId: 'N_PARK1',
      personas: ['parenting', 'senior', 'disability'],
      description: '日当たりの良いベンチとトイレ、遊具が揃う地域公園。お散歩途中の休憩や子どもの外遊びにぴったりの憩いスポットです。',
      features: ['休憩ベンチ多数', '多目的トイレ', 'スロープ入口', '遊具あり'],
      mobilityNote: '入口の段差が解消された緩やかなスロープで、ベビーカーやシルバーカーでも安心です。',
      hours: '終日開放'
    },
    {
      id: 'oyamadai-st',
      name: '尾山台駅（東急大井町線）',
      tinyName: '尾山台駅',
      area: 'oyamadai',
      areaLabel: '尾山台駅周辺',
      shortSub: 'スロープ改札・商店街直結',
      category: 'station',
      categoryLabel: '駅・交通',
      glyph: '🚉',
      x: 913,
      y: 255,
      nodeId: 'N_OYA_ST',
      personas: ['parenting', 'senior', 'disability'],
      description: 'ハッピーロード尾山台商店街に直結する駅。上下線ホームそれぞれにスロープ改札と車いす対応トイレがあり、段差なく街へ出られます。',
      features: ['スロープ改札', '車いす対応トイレ', '商店街フラット直結'],
      mobilityNote: '改札を出るとそのまま平坦な石畳風の商店街へつながっています。',
      hours: '始発〜終電'
    },
    {
      id: 'odekake-heart',
      name: 'おでかけひろば はぁと',
      tinyName: 'はぁと',
      area: 'oyamadai',
      areaLabel: '尾山台駅周辺',
      shortSub: '親子の居場所・授乳・相談',
      category: 'parent',
      categoryLabel: '子育て支援',
      glyph: '💗',
      x: 1063,
      y: 183,
      nodeId: 'N_HEART',
      personas: ['parenting'],
      description: '乳幼児と保護者が気軽に立ち寄ってホッと一息つける親子の居場所。おもちゃや絵本があり、スタッフに子育て相談もできます。',
      features: ['授乳・おむつ替え可', '子育て相談スタッフ', 'ベビーカー置場'],
      mobilityNote: '尾山台駅から北東側の平坦な歩道を通ってベビーカーで楽にアクセスできます。',
      hours: '10:00〜16:00'
    },
    {
      id: 'library',
      name: '尾山台図書館・尾山台地区会館',
      tinyName: '図書館',
      area: 'oyamadai',
      areaLabel: '尾山台駅周辺',
      shortSub: 'EV・車いす対応トイレ・読書席',
      category: 'public',
      categoryLabel: '公共施設',
      glyph: '📖',
      x: 728,
      y: 306,
      nodeId: 'N_LIB',
      personas: ['parenting', 'senior', 'disability'],
      description: '尾山台駅すぐ近くにある地域の図書館。絵本コーナー・大活字本・静かな読書席があり、外出時の休憩や涼み処としても安心です。',
      features: ['エレベーター完備', '車いす対応トイレ', '児童書・大活字本', '休憩ソファ'],
      mobilityNote: 'エントランスは緩やかなスロープと自動ドアになっており、館内エレベーターへ直結しています。',
      hours: '9:00〜19:00（月曜休館）'
    },
    {
      id: 'happy-road',
      name: 'ハッピーロード尾山台商店街',
      tinyName: '商店街',
      area: 'oyamadai',
      areaLabel: '尾山台駅周辺',
      shortSub: '平坦カラー舗装・夕方歩行者天国',
      category: 'shopping',
      categoryLabel: '商店街・生活',
      glyph: '🛍️',
      x: 989,
      y: 418,
      nodeId: 'N_HAPPY',
      personas: ['parenting', 'senior', 'disability'],
      description: '尾山台駅から環八通りまで続く活気ある商店街。路面が滑らかで勾配がほとんどなく、16〜18時は歩行者天国になる多世代にやさしい通りです。',
      features: ['段差の少ないカラー舗装', '歩行者天国(16〜18時)', 'ベンチ・休憩スポット'],
      mobilityNote: 'ベビーカーや車いす、お買い物カートでも安心して移動できる尾山台エリアのメイン安心ルートです。',
      hours: '歩行者天国 16:00〜18:00'
    },
    {
      id: 'tcu-campus',
      name: '東京都市大学 世田谷キャンパス',
      tinyName: '都市大',
      area: 'oyamadai',
      areaLabel: '尾山台・南エリア',
      shortSub: '地域連携拠点・多摩堤通り沿い',
      category: 'public',
      categoryLabel: '大学・地域拠点',
      glyph: '🎓',
      x: 837,
      y: 645,
      nodeId: 'N_TCU',
      personas: ['parenting', 'senior', 'disability'],
      description: '尾山台駅から南へ進んだ多摩堤通り近くにある大学キャンパス。地域開放イベントや防災拠点としても親しまれています。',
      features: ['バリアフリー校舎', '地域連携イベント', '多摩堤通り平坦歩道'],
      mobilityNote: '【坂道注意】尾山台駅側から直進南下する道には国分寺崖線の急坂（寮の坂など）があります。中央通り側の緩勾配ルートへの迂回がおすすめです。',
      hours: '施設日程に準ずる'
    }
  ];

  // 坂道・段差・スロープ確認ポイント
  const ROAD_POINTS = [
    {
      id: 'rp-office-ramp',
      name: '玉川総合支所 フラット広場＆音響信号',
      areaLabel: '等々力駅周辺',
      type: 'ramp',
      typeLabel: 'スロープ・音響信号',
      x: 433,
      y: 165,
      personas: ['parenting', 'senior', 'disability'],
      detail: '目黒通り交差点の音響信号と、段差ゼロで支所・ベビールームへ入れる幅広スロープ広場が連続しています。'
    },
    {
      id: 'rp-hosp-ramp',
      name: '玉川病院 屋根付き乗降スロープ',
      areaLabel: '等々力・西エリア',
      type: 'ramp',
      typeLabel: '屋根付きスロープ',
      x: 177,
      y: 350,
      personas: ['senior', 'disability', 'parenting'],
      detail: '雨の日も濡れずに車いすやベビーカーで乗降できる手すり付きスロープエントランスです。'
    },
    {
      id: 'rp-keikoku-stairs',
      name: '等々力渓谷 ゴルフ橋たもとの下り階段',
      areaLabel: '等々力駅周辺',
      type: 'step',
      typeLabel: '階段・段差注意',
      x: 381,
      y: 329,
      personas: ['parenting', 'senior', 'disability'],
      detail: '渓谷の川沿い遊歩道へ降りる入口は急な階段になっています。ベビーカー・車いすの方は地上広場側のフラット歩道をご利用ください。'
    },
    {
      id: 'rp-park1-ramp',
      name: '等々力一丁目公園 緩やかスロープ口',
      areaLabel: '等々力駅周辺',
      type: 'ramp',
      typeLabel: '段差なしスロープ口',
      x: 329,
      y: 543,
      personas: ['parenting', 'senior', 'disability'],
      detail: '歩道と公園の境目に段差がなく、ベビーカー・車いす・シルバーカーのまま園内のベンチやトイレへ進めます。'
    },
    {
      id: 'rp-lib-ramp',
      name: '尾山台図書館 スロープ＆エレベーター直結口',
      areaLabel: '尾山台駅周辺',
      type: 'ramp',
      typeLabel: 'スロープ・EV完備',
      x: 802,
      y: 337,
      personas: ['parenting', 'senior', 'disability'],
      detail: '手すり付きスロープと自動ドアから館内エレベーター・車いす対応トイレへスムーズに移動できます。'
    },
    {
      id: 'rp-happy-flat',
      name: 'ハッピーロード尾山台 フラット歩行空間',
      areaLabel: '尾山台駅周辺',
      type: 'ramp',
      typeLabel: '平坦・歩行者天国',
      x: 890,
      y: 458,
      personas: ['parenting', 'senior', 'disability'],
      detail: '段差や傾斜がほとんどない滑らかなカラー舗装ストリート。16〜18時は歩行者天国になりさらに安心です。'
    },
    {
      id: 'rp-cliff-slope',
      name: '国分寺崖線の急坂（寮の坂周辺・勾配約9%）',
      areaLabel: '尾山台・南エリア',
      type: 'slope',
      typeLabel: '急な坂道注意（迂回推奨）',
      x: 877,
      y: 573,
      personas: ['parenting', 'senior', 'disability'],
      detail: '環八通りから南側（都市大・多摩堤通り方面）へ下る急な坂道です。中央通り側の緩やかな迂回ルートを通ると安心です。'
    },
    {
      id: 'rp-west-slope',
      name: '渓谷南エリアの坂道（勾配約6%）',
      areaLabel: '等々力駅周辺',
      type: 'slope',
      typeLabel: '坂道注意',
      x: 476,
      y: 555,
      personas: ['senior', 'disability'],
      detail: '緩やかに傾斜する坂道区間です。上り移動の際は一丁目公園や図書館のベンチで一休みしながら進むのがおすすめです。'
    }
  ];

  // バリアフリー経路ネットワーク
  const GRAPH_NODES = {
    N_HOSP:    { x: 133,  y: 316, label: '玉川病院スロープ口' },
    N_OFFICE:  { x: 368,  y: 134, label: '玉川総合支所前広場' },
    N_JIDO:    { x: 593,  y: 129, label: '等々力児童館前' },
    N_TODO_ST: { x: 365,  y: 237, label: '等々力駅スロープ改札前' },
    N_GOLF_W:  { x: 355,  y: 319, label: '等々力通り・渓谷地上口' },
    N_KEIKOKU: { x: 307,  y: 418, label: '等々力渓谷公園（地上広場）' },
    N_KAN8_W:  { x: 334,  y: 496, label: '等々力一丁目北交差点' },
    N_PARK1:   { x: 323,  y: 572, label: '等々力一丁目公園スロープ口' },
    N_MID_N:   { x: 590,  y: 244, label: '大井町線沿い中央フラット道' },
    N_MID_C:   { x: 587,  y: 321, label: '等々力・尾山台連絡歩道' },
    N_HOIKU:   { x: 582,  y: 414, label: '等々力保育園前' },
    N_KAN8_C:  { x: 580,  y: 504, label: '環八中央交差点（音響信号）' },
    N_SOUTH_C: { x: 577,  y: 669, label: '多摩堤通り緩勾配連絡口' },
    N_LIB:     { x: 763,  y: 324, label: '尾山台図書館スロープ前' },
    N_OYA_N:   { x: 920,  y: 122, label: '尾山台北交差点' },
    N_HEART:   { x: 1072, y: 190, label: 'おでかけひろば はぁと前' },
    N_OYA_ST:  { x: 913,  y: 255, label: '尾山台駅スロープ改札前' },
    N_HAPPY_N: { x: 905,  y: 327, label: 'ハッピーロード北口' },
    N_HAPPY:   { x: 895,  y: 418, label: 'ハッピーロード尾山台中央' },
    N_KAN8_E:  { x: 882,  y: 512, label: 'ハッピーロード南（環八信号）' },
    N_TCU:     { x: 845,  y: 671, label: '東京都市大学正門前' }
  };

  const GRAPH_EDGES = [
    { from: 'N_HOSP', to: 'N_GOLF_W', dist: 240, safe: true, note: '段差の少ない病院連絡歩道' },
    { from: 'N_HOSP', to: 'N_OFFICE', dist: 260, safe: true, note: '目黒通り沿いの幅広歩道' },
    { from: 'N_OFFICE', to: 'N_TODO_ST', dist: 120, safe: true, note: '総合支所〜等々力駅のフラット広場' },
    { from: 'N_OFFICE', to: 'N_JIDO', dist: 250, safe: true, note: '目黒通り北側の平坦な歩道' },
    { from: 'N_TODO_ST', to: 'N_GOLF_W', dist: 110, safe: true, note: '等々力駅南側の歩道（渓谷階段を避けて地上側へ）' },
    { from: 'N_GOLF_W', to: 'N_KEIKOKU', dist: 110, safe: true, note: '渓谷公園の地上広場アプローチ（段差なし）' },
    { from: 'N_KEIKOKU', to: 'N_KAN8_W', dist: 120, safe: true, note: '緑陰のある緩やかな公園沿い歩道' },
    { from: 'N_KAN8_W', to: 'N_PARK1', dist: 95, safe: true, note: '等々力一丁目公園スロープ入口への道' },
    { from: 'N_TODO_ST', to: 'N_MID_N', dist: 310, safe: true, note: '等々力駅〜尾山台方面を結ぶ台地上の平坦路' },
    { from: 'N_JIDO', to: 'N_MID_N', dist: 150, safe: true, note: '児童館南側の静かなフラット通り' },
    { from: 'N_MID_N', to: 'N_MID_C', dist: 100, safe: true, note: '見通しの良い平坦な住宅街歩道' },
    { from: 'N_GOLF_W', to: 'N_MID_C', dist: 280, safe: true, note: '段差の少ない東西連絡ルート' },
    { from: 'N_MID_C', to: 'N_HOIKU', dist: 110, safe: true, note: '保育園前の明るい平坦歩道' },
    { from: 'N_HOIKU', to: 'N_KAN8_C', dist: 115, safe: true, note: '環八交差点（音響信号）へ続く平坦歩道' },
    { from: 'N_KAN8_W', to: 'N_KAN8_C', dist: 290, safe: true, note: '環八通り沿いの整備された広い歩道' },
    { from: 'N_MID_C', to: 'N_LIB', dist: 210, safe: true, note: '尾山台図書館スロープ口へ続くフラット歩道' },
    { from: 'N_MID_N', to: 'N_OYA_ST', dist: 380, safe: true, note: '大井町線沿いの坂がない快適ルート' },
    { from: 'N_JIDO', to: 'N_OYA_N', dist: 370, safe: true, note: '台地上の平坦な並木道' },
    { from: 'N_OYA_N', to: 'N_HEART', dist: 180, safe: true, note: 'おでかけひろばへ続く平坦な歩道' },
    { from: 'N_OYA_N', to: 'N_OYA_ST', dist: 160, safe: true, note: '尾山台駅北側のフラット通り' },
    { from: 'N_HEART', to: 'N_OYA_ST', dist: 190, safe: true, note: 'ベビーカーで通りやすい駅北東アプローチ' },
    { from: 'N_OYA_ST', to: 'N_HAPPY_N', dist: 90, safe: true, note: '尾山台駅改札からハッピーロード直結区間' },
    { from: 'N_LIB', to: 'N_HAPPY_N', dist: 150, safe: true, note: '図書館〜商店街を結ぶ段差なし歩道' },
    { from: 'N_HAPPY_N', to: 'N_HAPPY', dist: 120, safe: true, note: 'ハッピーロード尾山台のカラー舗装平坦路' },
    { from: 'N_HAPPY', to: 'N_KAN8_E', dist: 125, safe: true, note: '商店街南側のフラット歩行空間' },
    { from: 'N_KAN8_C', to: 'N_KAN8_E', dist: 320, safe: true, note: '環八通りの広い歩道' },
    { from: 'N_KAN8_C', to: 'N_SOUTH_C', dist: 230, safe: true, note: '急坂を避けた比較的緩やかな連絡歩道' },
    { from: 'N_PARK1', to: 'N_SOUTH_C', dist: 290, safe: true, note: '多摩堤通り沿いの平坦な歩道' },
    { from: 'N_SOUTH_C', to: 'N_TCU', dist: 280, safe: true, note: '多摩堤通りのフラットなキャンパス前歩道' },
    { from: 'N_KAN8_E', to: 'N_TCU', dist: 210, safe: false, note: '⚠️ 国分寺崖線の急坂（寮の坂周辺・勾配約9%）' }
  ];

  // アプリ状態
  const state = {
    activeView: 'map', // 'map' | 'list' | 'route'
    area: 'all',
    persona: 'all',
    selectedType: null, // 'spot' | 'road' | null
    selectedId: null,
    searchQuery: '',
    layers: {
      safeRoutes: true,
      cautions: true,
      ramps: true
    },
    routeFrom: 'oyamadai-st',
    routeTo: 'tamagawa-office',
    showRouteOnMap: false
  };

  // =========================================================
  // マルチタッチ対応 カメラ＆ジェスチャーエンジン
  // =========================================================
  const cam = {
    cx: 600,
    cy: 365,
    zoom: 1.0,
    minZoom: 0.72,
    maxZoom: 4.5,
    animFrame: null
  };

  let wasDragged = false;

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  // コンテナの縦横比に完全一致する viewBox 幅・高さを計算（レターボックス余白ゼロ＆指追従1:1）
  function getViewSize(zoom) {
    const canvas = document.getElementById('gesture-map-canvas');
    const cw = (canvas && canvas.clientWidth) || window.innerWidth || 390;
    const ch = (canvas && canvas.clientHeight) || (window.innerHeight - 118) || 600;
    const aspect = cw / Math.max(1, ch);

    let baseW, baseH;
    if (aspect >= 1200 / 720) {
      // 横長画面（PC・タブレット横）
      baseH = 740;
      baseW = baseH * aspect;
    } else {
      // 縦長スマホ画面：最初からアイコンが見やすく指で左右スワイプしやすいスケールに設定
      baseW = cw < 560 ? 880 : 1200;
      baseH = baseW / aspect;
    }
    return { vw: baseW / zoom, vh: baseH / zoom };
  }

  function applyCamera() {
    const svg = document.getElementById('neighborhood-svg');
    if (!svg) return;
    const { vw, vh } = getViewSize(cam.zoom);
    cam.cx = clamp(cam.cx, -80, 1280);
    cam.cy = clamp(cam.cy, -60, 780);
    const vx = cam.cx - vw / 2;
    const vy = cam.cy - vh / 2;
    svg.setAttribute('viewBox', `${vx.toFixed(2)} ${vy.toFixed(2)} ${vw.toFixed(2)} ${vh.toFixed(2)}`);
  }

  // 滑らかなカメラ移動アニメーション
  function animateCameraTo(targetCx, targetCy, targetZoom, duration = 300) {
    if (cam.animFrame) cancelAnimationFrame(cam.animFrame);
    const startCx = cam.cx;
    const startCy = cam.cy;
    const startZoom = cam.zoom;
    const endZoom = clamp(targetZoom, cam.minZoom, cam.maxZoom);
    const t0 = performance.now();

    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      cam.cx = startCx + (targetCx - startCx) * ease;
      cam.cy = startCy + (targetCy - startCy) * ease;
      cam.zoom = startZoom + (endZoom - startZoom) * ease;
      applyCamera();
      if (p < 1) {
        cam.animFrame = requestAnimationFrame(step);
      } else {
        cam.animFrame = null;
      }
    }
    cam.animFrame = requestAnimationFrame(step);
  }

  // 画面上の任意座標 (u, v in 0..1) を中心にズーム
  function zoomAtScreenRatio(newZoom, u, v) {
    const targetZ = clamp(newZoom, cam.minZoom, cam.maxZoom);
    const oldSize = getViewSize(cam.zoom);
    const anchorWx = (cam.cx - oldSize.vw / 2) + u * oldSize.vw;
    const anchorWy = (cam.cy - oldSize.vh / 2) + v * oldSize.vh;

    const newSize = getViewSize(targetZ);
    cam.zoom = targetZ;
    cam.cx = (anchorWx - u * newSize.vw) + newSize.vw / 2;
    cam.cy = (anchorWy - v * newSize.vh) + newSize.vh / 2;
    applyCamera();
  }

  // タッチジェスチャー（1本指パン・2本指ピンチズーム＆同時パン・ダブルタップ）＆PCマウス操作初期化
  function initMapGestures() {
    const canvas = document.getElementById('gesture-map-canvas');
    if (!canvas) return;

    let mode = 'idle'; // 'idle' | 'pan' | 'pinch'
    let anchorWx = 0;
    let anchorWy = 0;
    let pinchStartDist = 1;
    let pinchStartZoom = 1;
    let downX = 0;
    let downY = 0;
    let maxMovedPx = 0;
    let lastTapTime = 0;
    let lastTapX = 0;
    let lastTapY = 0;

    function getRatio(clientX, clientY) {
      const r = canvas.getBoundingClientRect();
      return {
        u: (clientX - r.left) / Math.max(1, r.width),
        v: (clientY - r.top) / Math.max(1, r.height)
      };
    }

    function worldAt(clientX, clientY) {
      const { u, v } = getRatio(clientX, clientY);
      const { vw, vh } = getViewSize(cam.zoom);
      return {
        wx: (cam.cx - vw / 2) + u * vw,
        wy: (cam.cy - vh / 2) + v * vh
      };
    }

    // --- スマホ マルチタッチイベント ---
    canvas.addEventListener('touchstart', (e) => {
      if (cam.animFrame) {
        cancelAnimationFrame(cam.animFrame);
        cam.animFrame = null;
      }

      if (e.touches.length === 1) {
        mode = 'pan';
        const t = e.touches[0];
        downX = t.clientX;
        downY = t.clientY;
        maxMovedPx = 0;
        wasDragged = false;
        const w = worldAt(t.clientX, t.clientY);
        anchorWx = w.wx;
        anchorWy = w.wy;
      } else if (e.touches.length >= 2) {
        mode = 'pinch';
        wasDragged = true;
        maxMovedPx = 99;
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const midX = (t1.clientX + t2.clientX) / 2;
        const midY = (t1.clientY + t2.clientY) / 2;
        pinchStartDist = Math.max(10, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));
        pinchStartZoom = cam.zoom;
        const w = worldAt(midX, midY);
        anchorWx = w.wx;
        anchorWy = w.wy;
      }
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      e.preventDefault(); // ブラウザのスクロール・バウンスを完全防止

      if (mode === 'pan' && e.touches.length === 1) {
        const t = e.touches[0];
        const moved = Math.hypot(t.clientX - downX, t.clientY - downY);
        if (moved > maxMovedPx) maxMovedPx = moved;
        if (maxMovedPx > 8) wasDragged = true;

        const { u, v } = getRatio(t.clientX, t.clientY);
        const { vw, vh } = getViewSize(cam.zoom);
        cam.cx = (anchorWx - u * vw) + vw / 2;
        cam.cy = (anchorWy - v * vh) + vh / 2;
        applyCamera();
      } else if (e.touches.length >= 2) {
        mode = 'pinch';
        wasDragged = true;
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const midX = (t1.clientX + t2.clientX) / 2;
        const midY = (t1.clientY + t2.clientY) / 2;
        const dist = Math.max(10, Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY));

        const nextZoom = clamp(pinchStartZoom * (dist / pinchStartDist), cam.minZoom, cam.maxZoom);
        const { u, v } = getRatio(midX, midY);
        const { vw, vh } = getViewSize(nextZoom);

        cam.zoom = nextZoom;
        cam.cx = (anchorWx - u * vw) + vw / 2;
        cam.cy = (anchorWy - v * vh) + vh / 2;
        applyCamera();
      }
    }, { passive: false });

    canvas.addEventListener('touchend', (e) => {
      // 2本指ピンチから片方の指を離して1本指になった時、ジャンプしないよう再アンカー
      if (e.touches.length === 1) {
        mode = 'pan';
        const t = e.touches[0];
        const w = worldAt(t.clientX, t.clientY);
        anchorWx = w.wx;
        anchorWy = w.wy;
        return;
      }

      if (e.touches.length === 0) {
        mode = 'idle';
        if (!wasDragged && e.changedTouches.length === 1) {
          const t = e.changedTouches[0];
          const now = Date.now();
          const targetEl = document.elementFromPoint(t.clientX, t.clientY);
          const hitNode = targetEl && targetEl.closest('.svg-spot-node, .svg-road-node');

          // 空白部分のダブルタップでスムーズ拡大
          if (!hitNode && now - lastTapTime < 280 && Math.hypot(t.clientX - lastTapX, t.clientY - lastTapY) < 30) {
            const nextZ = cam.zoom > 3.1 ? 1.0 : Math.min(cam.maxZoom, cam.zoom * 1.75);
            const { wx, wy } = worldAt(t.clientX, t.clientY);
            animateCameraTo(wx, wy, nextZ, 230);
            lastTapTime = 0;
          } else {
            lastTapTime = now;
            lastTapX = t.clientX;
            lastTapY = t.clientY;
            // 空白シングルタップで下部詳細シートを閉じて地図を広く見せる
            if (!hitNode && state.selectedId) {
              closeBottomSheet();
            }
          }
        }
      }
    });

    // --- PC マウスドラッグ＆ホイールズーム対応 ---
    let mouseDown = false;
    canvas.addEventListener('mousedown', (e) => {
      if (e.button !== 0) return;
      mouseDown = true;
      canvas.classList.add('dragging');
      downX = e.clientX;
      downY = e.clientY;
      maxMovedPx = 0;
      wasDragged = false;
      const w = worldAt(e.clientX, e.clientY);
      anchorWx = w.wx;
      anchorWy = w.wy;
    });

    window.addEventListener('mousemove', (e) => {
      if (!mouseDown) return;
      const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (moved > maxMovedPx) maxMovedPx = moved;
      if (maxMovedPx > 6) wasDragged = true;

      const { u, v } = getRatio(e.clientX, e.clientY);
      const { vw, vh } = getViewSize(cam.zoom);
      cam.cx = (anchorWx - u * vw) + vw / 2;
      cam.cy = (anchorWy - v * vh) + vh / 2;
      applyCamera();
    });

    window.addEventListener('mouseup', (e) => {
      if (!mouseDown) return;
      mouseDown = false;
      canvas.classList.remove('dragging');
      if (!wasDragged) {
        const hitNode = e.target && e.target.closest && e.target.closest('.svg-spot-node, .svg-road-node');
        if (!hitNode && canvas.contains(e.target) && state.selectedId) {
          closeBottomSheet();
        }
      }
    });

    canvas.addEventListener('wheel', (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const { u, v } = getRatio(e.clientX, e.clientY);
      zoomAtScreenRatio(cam.zoom * factor, u, v);
    }, { passive: false });

    window.addEventListener('resize', () => {
      if (state.activeView === 'map') applyCamera();
    });
  }

  // URLパラメータ＆QRロック処理
  function applyURLParams() {
    const params = new URLSearchParams(window.location.search);
    const keyParam = params.get('k');
    if (keyParam === QR_ACCESS_KEY) {
      try { localStorage.setItem('todoroki_qr_unlocked', '1'); } catch (_) {}
    }

    const host = window.location.hostname;
    const isLocal =
      window.location.protocol === 'file:' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      host.endsWith('.local');

    let unlocked = isLocal || keyParam === QR_ACCESS_KEY;
    if (!unlocked) {
      try { unlocked = localStorage.getItem('todoroki_qr_unlocked') === '1'; } catch (_) {}
    }
    const gateEl = document.getElementById('qr-gate-overlay');
    if (gateEl && !unlocked) gateEl.classList.add('locked');

    const mode = params.get('mode');
    if (mode === 'rest') state.persona = 'senior';
    else if (mode === 'stepfree') state.persona = 'disability';
    else if (mode && ['all', 'parenting', 'senior', 'disability'].includes(mode)) {
      state.persona = mode;
    }

    if (params.get('large') === '1') {
      document.documentElement.classList.add('large-text');
      const btn = document.getElementById('btn-font-size');
      if (btn) btn.setAttribute('aria-pressed', 'true');
    }

    const spotParam = params.get('spot');
    if (spotParam && SPOTS.some((s) => s.id === spotParam)) {
      state.selectedType = 'spot';
      state.selectedId = spotParam;
    }

    const viewParam = params.get('view');
    if (viewParam === 'route' || viewParam === 'list' || viewParam === 'map') {
      state.initialView = viewParam;
    }
  }

  // Dijkstra バリアフリー経路探索
  function findSafeRoute(fromId, toId) {
    const fromSpot = SPOTS.find((s) => s.id === fromId);
    const toSpot = SPOTS.find((s) => s.id === toId);
    if (!fromSpot || !toSpot) return null;
    if (fromSpot.id === toSpot.id) {
      return {
        fromSpot,
        toSpot,
        distance: 0,
        minWalk: 0,
        minGentle: 0,
        points: [[fromSpot.x, fromSpot.y]],
        steps: ['出発スポットと到着スポットが同じです。']
      };
    }

    const adj = {};
    Object.keys(GRAPH_NODES).forEach((k) => { adj[k] = []; });
    GRAPH_EDGES.forEach((e) => {
      const weight = e.safe ? e.dist : e.dist * 5;
      adj[e.from].push({ to: e.to, weight, edge: e });
      adj[e.to].push({ to: e.from, weight, edge: e });
    });

    const dist = {};
    const prev = {};
    const prevEdge = {};
    const visited = new Set();
    Object.keys(GRAPH_NODES).forEach((k) => { dist[k] = Infinity; });
    dist[fromSpot.nodeId] = 0;

    while (true) {
      let u = null;
      let best = Infinity;
      for (const k of Object.keys(GRAPH_NODES)) {
        if (!visited.has(k) && dist[k] < best) {
          best = dist[k];
          u = k;
        }
      }
      if (!u || u === toSpot.nodeId) break;
      visited.add(u);
      for (const nb of adj[u]) {
        const alt = dist[u] + nb.weight;
        if (alt < dist[nb.to]) {
          dist[nb.to] = alt;
          prev[nb.to] = u;
          prevEdge[nb.to] = nb.edge;
        }
      }
    }

    const nodes = [];
    const edges = [];
    let cur = toSpot.nodeId;
    while (cur) {
      nodes.unshift(cur);
      if (prevEdge[cur]) edges.unshift(prevEdge[cur]);
      cur = prev[cur];
    }

    const totalDist = edges.reduce((s, e) => s + e.dist, 0);
    const points = [
      [fromSpot.x, fromSpot.y],
      ...nodes.map((nid) => [GRAPH_NODES[nid].x, GRAPH_NODES[nid].y]),
      [toSpot.x, toSpot.y]
    ];

    const steps = [`【出発】${fromSpot.name}（${fromSpot.shortSub}）`];
    edges.forEach((e, idx) => {
      steps.push(`${e.note}（約${e.dist}m）を進み、${GRAPH_NODES[nodes[idx + 1]].label}へ`);
    });
    steps.push(`【到着】${toSpot.name}（${toSpot.mobilityNote}）`);

    return {
      fromSpot,
      toSpot,
      distance: totalDist,
      minWalk: Math.max(1, Math.round(totalDist / 75)),
      minGentle: Math.max(2, Math.round(totalDist / 50)),
      points,
      steps
    };
  }

  // ミニイラスト＆ピクトグラムSVG描画
  function renderMapSVG() {
    const netG = document.getElementById('svg-safe-network');
    const routeG = document.getElementById('svg-active-route');
    const rampG = document.getElementById('svg-road-ramps');
    const cautionG = document.getElementById('svg-road-cautions');
    const spotsG = document.getElementById('svg-spots');
    if (!netG) return;

    // 1) おすすめ安心ルート網
    netG.innerHTML = '';
    if (state.layers.safeRoutes) {
      GRAPH_EDGES.forEach((e) => {
        const a = GRAPH_NODES[e.from];
        const b = GRAPH_NODES[e.to];
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', a.x);
        line.setAttribute('y1', a.y);
        line.setAttribute('x2', b.x);
        line.setAttribute('y2', b.y);
        if (e.safe) {
          line.setAttribute('stroke', '#f59e0b');
          line.setAttribute('stroke-width', '3.6');
          line.setAttribute('stroke-dasharray', '7 6');
          line.setAttribute('stroke-linecap', 'round');
          line.setAttribute('opacity', '0.8');
        } else if (state.layers.cautions) {
          line.setAttribute('stroke', '#dc2626');
          line.setAttribute('stroke-width', '3.5');
          line.setAttribute('stroke-dasharray', '3 6');
          line.setAttribute('opacity', '0.65');
        } else {
          return;
        }
        netG.appendChild(line);
      });
    }

    // 2) アクティブ安心ルートハイライト
    routeG.innerHTML = '';
    const banner = document.getElementById('map-route-banner');
    if (state.showRouteOnMap) {
      const route = findSafeRoute(state.routeFrom, state.routeTo);
      if (route && route.points.length > 1) {
        const pts = route.points.map((p) => p.join(',')).join(' ');
        const glow = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        glow.setAttribute('points', pts);
        glow.setAttribute('fill', 'none');
        glow.setAttribute('stroke', '#99f6e4');
        glow.setAttribute('stroke-width', '14');
        glow.setAttribute('stroke-linecap', 'round');
        glow.setAttribute('stroke-linejoin', 'round');

        const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        line.setAttribute('points', pts);
        line.setAttribute('fill', 'none');
        line.setAttribute('stroke', '#0f766e');
        line.setAttribute('stroke-width', '6');
        line.setAttribute('stroke-dasharray', '10 8');
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('stroke-linejoin', 'round');
        line.setAttribute('class', 'svg-active-route');

        routeG.appendChild(glow);
        routeG.appendChild(line);

        document.getElementById('map-route-banner-text').textContent =
          `🧭 ${route.fromSpot.tinyName} ➔ ${route.toSpot.tinyName}（約${route.distance}m / ゆっくり約${route.minGentle}分）`;
        banner.classList.add('visible');
      }
    } else if (banner) {
      banner.classList.remove('visible');
    }

    // 3) 坂道・階段・スロープ（文字なしピクトグラム）
    rampG.innerHTML = '';
    cautionG.innerHTML = '';

    function getRoadPictogram(rp) {
      if (rp.id === 'rp-happy-flat') {
        return `<path d="M-6,1 H6 M-5,-3 H5 M-4,1 V5 M4,1 V5" stroke="#ffffff" stroke-width="1.9" stroke-linecap="round"/>`;
      }
      if (rp.type === 'ramp') {
        return `
          <path d="M-6,5 L6,0" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/>
          <circle cx="-1" cy="-2.5" r="2.6" fill="none" stroke="#ffffff" stroke-width="1.7"/>
          <circle cx="-1" cy="-6.5" r="1.3" fill="#ffffff"/>
        `;
      }
      if (rp.type === 'slope') {
        return `
          <polygon points="-6,5 6,5 6,-4" fill="#ffffff" opacity="0.92"/>
          <path d="M-5,1 L3,-5 M0,-5 L3,-5 L3,-2" fill="none" stroke="#ffffff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>
        `;
      }
      return `<path d="M-6,5 H-2 V1 H2 V-3 H6" fill="none" stroke="#ffffff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`;
    }

    ROAD_POINTS.forEach((rp) => {
      const isRamp = rp.type === 'ramp';
      if (isRamp && !state.layers.safeRoutes && !state.layers.cautions) return;
      if (!isRamp && !state.layers.cautions) return;

      const matchPersona = state.persona === 'all' || rp.personas.includes(state.persona);
      const isSelected = state.selectedType === 'road' && state.selectedId === rp.id;
      const fill = rp.type === 'ramp' ? '#0d9488' : rp.type === 'slope' ? '#d97706' : '#dc2626';

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', `svg-road-node${matchPersona || isSelected ? '' : ' svg-node-dimmed'}`);
      g.setAttribute('transform', `translate(${rp.x}, ${rp.y})`);
      g.setAttribute('filter', 'url(#pinShadow)');

      g.innerHTML = `
        <title>${rp.name}</title>
        <circle r="24" fill="transparent"/>
        ${isSelected ? `<circle r="21" fill="none" stroke="#1e293b" stroke-width="2.6" stroke-dasharray="4 3"/>` : ''}
        <circle r="15.5" fill="${fill}" stroke="#ffffff" stroke-width="2.5"/>
        <g transform="scale(1.15)">
          ${getRoadPictogram(rp)}
        </g>
      `;
      g.addEventListener('click', (ev) => {
        if (wasDragged) return;
        ev.stopPropagation();
        openEntitySheet('road', rp.id, false);
      });
      if (isRamp) rampG.appendChild(g);
      else cautionG.appendChild(g);
    });

    // 4) 12スポットのミニイラストバッジ
    spotsG.innerHTML = '';
    const palette = {
      park:     { main: '#059669' },
      parent:   { main: '#e11d48' },
      medical:  { main: '#2563eb' },
      public:   { main: '#6d28d9' },
      station:  { main: '#ea580c' },
      shopping: { main: '#b45309' }
    };

    function getSpotMiniIllustration(id) {
      switch (id) {
        case 'todoroki-st':
        case 'oyamadai-st':
          return `
            <rect x="-9" y="-10" width="18" height="17" rx="4" fill="#fb923c" stroke="#c2410c" stroke-width="1.4"/>
            <rect x="-6.5" y="-7.5" width="13" height="6" rx="1.5" fill="#e0f2fe"/>
            <circle cx="-4.5" cy="2.5" r="1.6" fill="#fef08a"/>
            <circle cx="4.5" cy="2.5" r="1.6" fill="#fef08a"/>
            <line x1="-6" y1="9.5" x2="-9" y2="12.5" stroke="#78350f" stroke-width="1.5" stroke-linecap="round"/>
            <line x1="6" y1="9.5" x2="9" y2="12.5" stroke="#78350f" stroke-width="1.5" stroke-linecap="round"/>
          `;
        case 'tamagawa-office':
          return `
            <rect x="-5" y="-4" width="10" height="13" rx="3" fill="#fbcfe8" stroke="#db2777" stroke-width="1.4"/>
            <path d="M-3,-4 V-7 H3 V-4" fill="#f472b6" stroke="#db2777" stroke-width="1.2"/>
            <path d="M0,-7 V-10" stroke="#db2777" stroke-width="2" stroke-linecap="round"/>
            <line x1="-2.5" y1="0" x2="2.5" y2="0" stroke="#db2777" stroke-width="1.2"/>
            <line x1="-2.5" y1="4" x2="2.5" y2="4" stroke="#db2777" stroke-width="1.2"/>
          `;
        case 'hospital':
          return `
            <rect x="-9" y="-9" width="18" height="18" rx="3" fill="#ffffff" stroke="#2563eb" stroke-width="1.6"/>
            <path d="M0,-5 V5 M-5,0 H5" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
          `;
        case 'keikoku-park':
          return `
            <polygon points="-4,-10 -10,2 2,2" fill="#16a34a"/>
            <polygon points="5,-7 -1,4 11,4" fill="#22c55e"/>
            <rect x="-5" y="2" width="2.2" height="5" fill="#78350f"/>
            <rect x="4" y="4" width="2.2" height="4" fill="#78350f"/>
            <path d="M-8,9 Q0,6 8,9" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round"/>
          `;
        case 'park-1chome':
          return `
            <rect x="-2" y="2" width="3.5" height="7" fill="#78350f"/>
            <circle cx="-0.5" cy="-3" r="8" fill="#22c55e"/>
            <circle cx="-3.5" cy="-5" r="3" fill="#86efac" opacity="0.7"/>
            <line x1="3" y1="7.5" x2="10" y2="7.5" stroke="#b45309" stroke-width="2.2" stroke-linecap="round"/>
          `;
        case 'library':
          return `
            <path d="M0,-6 Q-6,-8 -10,-5 V7 Q-6,4 0,6 Q6,4 10,7 V-5 Q6,-8 0,-6 Z" fill="#ede9fe" stroke="#6d28d9" stroke-width="1.5" stroke-linejoin="round"/>
            <line x1="0" y1="-6" x2="0" y2="6" stroke="#6d28d9" stroke-width="1.4"/>
          `;
        case 'jidokan':
          return `
            <rect x="-9" y="0" width="8" height="8" rx="1.5" fill="#fb7185"/>
            <rect x="1" y="0" width="8" height="8" rx="1.5" fill="#38bdf8"/>
            <polygon points="0,-10 -6,-1 6,-1" fill="#fbbf24"/>
          `;
        case 'hoikuen':
          return `
            <line x1="0" y1="1" x2="0" y2="9" stroke="#16a34a" stroke-width="2" stroke-linecap="round"/>
            <path d="M0,6 Q5,3 7,5" fill="none" stroke="#16a34a" stroke-width="1.8" stroke-linecap="round"/>
            <path d="M-7,-6 L-4,-1 L0,-7 L4,-1 L7,-6 C7,1 4,3 0,3 C-4,3 -7,1 -7,-6 Z" fill="#f43f5e"/>
          `;
        case 'odekake-heart':
          return `<path d="M0,8 L-7.5,0.5 A4.8,4.8 0 0,1 -0.5,-6 L0,-5.3 L0.5,-6 A4.8,4.8 0 0,1 7.5,0.5 Z" fill="#fb7185" stroke="#e11d48" stroke-width="1.2"/>`;
        case 'happy-road':
          return `
            <rect x="-8" y="-2" width="16" height="10" rx="1.5" fill="#ffffff" stroke="#b45309" stroke-width="1.4"/>
            <path d="M-10,-2 L-7,-8 H7 L10,-2 Z" fill="#f59e0b"/>
            <line x1="-3.5" y1="-8" x2="-3.5" y2="-2" stroke="#ffffff" stroke-width="2"/>
            <line x1="3.5" y1="-8" x2="3.5" y2="-2" stroke="#ffffff" stroke-width="2"/>
          `;
        default:
          return `
            <polygon points="0,-8 -11,-2 0,4 11,-2" fill="#4f46e5"/>
            <path d="M-6,1 V6 C-6,8 6,8 6,6 V1" fill="#818cf8"/>
            <line x1="9" y1="-1" x2="9" y2="6" stroke="#f59e0b" stroke-width="1.6"/>
          `;
      }
    }

    SPOTS.forEach((spot) => {
      const matchPersona = state.persona === 'all' || spot.personas.includes(state.persona);
      const isSelected = state.selectedType === 'spot' && state.selectedId === spot.id;
      const dimmed = !matchPersona && !isSelected;
      const col = palette[spot.category] || palette.public;
      const shortTag = spot.tinyName;
      const tagW = shortTag.length * 13.5 + 18;

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', `svg-spot-node${dimmed ? ' svg-node-dimmed' : ''}`);
      g.setAttribute('transform', `translate(${spot.x}, ${spot.y})`);
      g.setAttribute('filter', 'url(#pinShadow)');

      g.innerHTML = `
        <title>${spot.name}</title>
        <circle cx="0" cy="4" r="32" fill="transparent"/>
        ${isSelected ? `<circle cx="0" cy="-8" r="31" fill="${col.main}" opacity="0.24"/>` : ''}
        <circle cx="0" cy="-8" r="23.5" fill="#ffffff" stroke="${isSelected ? '#1e293b' : col.main}" stroke-width="${isSelected ? 3.5 : 2.6}"/>
        <g transform="translate(0, -8) scale(1.2)">
          ${getSpotMiniIllustration(spot.id)}
        </g>
        <rect x="${-tagW / 2}" y="18" width="${tagW}" height="22" rx="11"
          fill="${isSelected ? '#1e293b' : '#ffffff'}"
          stroke="${isSelected ? '#1e293b' : col.main}" stroke-width="1.6"/>
        <text x="0" y="33.5" text-anchor="middle" font-size="13" font-weight="900"
          fill="${isSelected ? '#ffffff' : '#1e293b'}">${shortTag}</text>
      `;
      g.addEventListener('click', (ev) => {
        if (wasDragged) return;
        ev.stopPropagation();
        openEntitySheet('spot', spot.id, false);
      });
      spotsG.appendChild(g);
    });
  }

  // Googleマップ風 下部ポップアップシートを開く
  function openEntitySheet(type, id, flyTo = true) {
    state.selectedType = type;
    state.selectedId = id;
    renderMapSVG();

    const sheet = document.getElementById('map-bottom-sheet');
    const body = document.getElementById('bottom-sheet-body');

    if (type === 'spot') {
      const spot = SPOTS.find((s) => s.id === id);
      if (!spot) return;
      if (flyTo) {
        animateCameraTo(spot.x, spot.y + 35, Math.max(cam.zoom, 1.45), 300);
      }
      const chips = spot.features.map((f) => `<span class="spec-chip">${f}</span>`).join('');
      body.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:0.35rem;padding-right:34px;">
          <span class="badge-tag tag-${spot.category}">${spot.glyph} ${spot.categoryLabel}</span>
          <span style="font-size:0.8rem;color:var(--text-muted);font-weight:700;">${spot.hours}</span>
        </div>
        <h3 style="margin:0 0 0.35rem;font-size:1.18rem;font-weight:900;">${spot.name}</h3>
        <p style="margin:0;font-size:0.92rem;color:var(--text-secondary);">${spot.description}</p>
        <div class="spec-chips">${chips}</div>
        <div style="font-size:0.88rem;color:var(--text-primary);background:var(--bg-warm-tint);border:1px solid #f3e3c3;padding:0.6rem 0.75rem;border-radius:10px;margin-bottom:0.8rem;">
          <strong>🛣️ 道のあんしん情報：</strong>${spot.mobilityNote}
        </div>
        <div style="display:flex;gap:0.55rem;">
          <button type="button" class="btn-solid" style="flex:1;" id="sheet-route-to">🧭 ここへ安心ルート案内</button>
          <button type="button" class="btn-outline" id="sheet-route-from">出発地に設定</button>
        </div>
      `;

      document.getElementById('sheet-route-to').addEventListener('click', () => {
        state.routeTo = spot.id;
        if (state.routeFrom === spot.id) {
          state.routeFrom = spot.id === 'oyamadai-st' ? 'todoroki-st' : 'oyamadai-st';
        }
        showRouteDirectlyOnMap();
      });

      document.getElementById('sheet-route-from').addEventListener('click', () => {
        state.routeFrom = spot.id;
        if (state.routeTo === spot.id) {
          state.routeTo = spot.id === 'tamagawa-office' ? 'library' : 'tamagawa-office';
        }
        switchView('route');
      });
    } else {
      const rp = ROAD_POINTS.find((r) => r.id === id);
      if (!rp) return;
      if (flyTo) {
        animateCameraTo(rp.x, rp.y + 30, Math.max(cam.zoom, 1.55), 300);
      }
      body.innerHTML = `
        <div style="margin-bottom:0.35rem;padding-right:34px;">
          <span class="badge-tag tag-${rp.type}">${rp.typeLabel}</span>
        </div>
        <h3 style="margin:0 0 0.4rem;font-size:1.14rem;font-weight:900;">${rp.name}</h3>
        <p style="margin:0;font-size:0.92rem;color:var(--text-secondary);">${rp.detail}</p>
      `;
    }

    sheet.classList.add('open');
  }

  function closeBottomSheet() {
    state.selectedType = null;
    state.selectedId = null;
    document.getElementById('map-bottom-sheet').classList.remove('open');
    renderMapSVG();
  }

  // ルートをマップ上に描画して経路全体が見える位置へスムーズにカメラ移動
  function showRouteDirectlyOnMap() {
    state.showRouteOnMap = true;
    closeBottomSheet();
    switchView('map');
    const route = findSafeRoute(state.routeFrom, state.routeTo);
    if (route && route.points.length > 1) {
      const xs = route.points.map((p) => p[0]);
      const ys = route.points.map((p) => p[1]);
      const minX = Math.min(...xs), maxX = Math.max(...xs);
      const minY = Math.min(...ys), maxY = Math.max(...ys);
      const cx = (minX + maxX) / 2;
      const cy = (minY + maxY) / 2;
      const spanW = Math.max(380, (maxX - minX) * 1.45);
      const baseSize = getViewSize(1.0);
      const fitZoom = clamp(baseSize.vw / spanW, 0.85, 2.0);
      animateCameraTo(cx, cy, fitZoom, 340);
    }
    renderMapSVG();
  }

  // タブ2：施設一覧カード描画
  function renderSpotListTab() {
    const grid = document.getElementById('spot-cards-grid');
    const countBadge = document.getElementById('directory-count');
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = SPOTS.filter((s) => {
      const matchPersona = state.persona === 'all' || s.personas.includes(state.persona);
      const matchQuery = !q ||
        s.name.toLowerCase().includes(q) ||
        s.areaLabel.toLowerCase().includes(q) ||
        s.shortSub.toLowerCase().includes(q) ||
        s.features.some((f) => f.toLowerCase().includes(q)) ||
        s.description.toLowerCase().includes(q);
      return matchPersona && matchQuery;
    });

    countBadge.textContent = `${filtered.length} スポット`;

    if (filtered.length === 0) {
      grid.innerHTML = `<p style="font-size:0.86rem;color:var(--text-muted);">該当するスポットが見つかりませんでした。</p>`;
      return;
    }

    grid.innerHTML = filtered.map((s) => `
      <div class="spot-card-item">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:0.4rem;margin-bottom:0.4rem;">
            <span class="badge-tag tag-${s.category}">${s.glyph} ${s.categoryLabel}</span>
            <span style="font-size:0.78rem;color:var(--text-muted);font-weight:700;">${s.areaLabel}</span>
          </div>
          <h3 style="margin:0 0 0.3rem;font-size:1.08rem;font-weight:900;">${s.name}</h3>
          <p style="margin:0;font-size:0.88rem;color:var(--text-secondary);">${s.description}</p>
          <div class="spec-chips">
            ${s.features.map((f) => `<span class="spec-chip">${f}</span>`).join('')}
          </div>
        </div>
        <div style="display:flex;gap:0.5rem;">
          <button type="button" class="btn-solid" style="flex:1;" data-jump-spot="${s.id}">
            🗺️ マップで見る
          </button>
          <button type="button" class="btn-outline" data-route-spot="${s.id}">
            🧭 ルート
          </button>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-jump-spot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-jump-spot');
        switchView('map');
        setTimeout(() => openEntitySheet('spot', sid, true), 40);
      });
    });

    grid.querySelectorAll('[data-route-spot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sid = btn.getAttribute('data-route-spot');
        state.routeTo = sid;
        if (state.routeFrom === sid) {
          state.routeFrom = sid === 'oyamadai-st' ? 'todoroki-st' : 'oyamadai-st';
        }
        switchView('route');
      });
    });
  }

  // タブ3：安心ルート検索描画
  function renderRouteTab() {
    const fromSel = document.getElementById('route-from-select');
    const toSel = document.getElementById('route-to-select');
    if (fromSel.options.length === 0) {
      const opts = SPOTS.map((s) => `<option value="${s.id}">[${s.areaLabel.replace('駅周辺', '')}] ${s.name}</option>`).join('');
      fromSel.innerHTML = opts;
      toSel.innerHTML = opts;
    }
    fromSel.value = state.routeFrom;
    toSel.value = state.routeTo;

    const route = findSafeRoute(state.routeFrom, state.routeTo);
    const out = document.getElementById('route-result-container');
    if (route) {
      out.innerHTML = `
        <div class="route-summary-panel">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
            <strong style="font-size:0.96rem;color:var(--text-primary);">
              ${route.fromSpot.name} ➔ ${route.toSpot.name}
            </strong>
            <span class="badge-tag tag-ramp">✓ 急坂・渓谷階段を自動回避</span>
          </div>
          <div class="kpi-strip">
            <span class="kpi-pill">📏 距離：約 ${route.distance.toLocaleString()} m</span>
            <span class="kpi-pill">🚶 徒歩：約 ${route.minWalk} 分</span>
            <span class="kpi-pill">🌿 ゆっくり・ベビーカー・車いす：約 ${route.minGentle} 分</span>
          </div>
          <ol class="step-timeline">
            ${route.steps.map((st) => `<li>${st}</li>`).join('')}
          </ol>
          <button type="button" class="btn-solid" style="width:100%;" id="btn-show-route-on-map">
            🗺️ マップ上でこのルートを指で拡大確認する
          </button>
        </div>
      `;

      document.getElementById('btn-show-route-on-map').addEventListener('click', () => {
        showRouteDirectlyOnMap();
      });
    }

    const hazardGrid = document.getElementById('road-points-grid');
    hazardGrid.innerHTML = ROAD_POINTS.map((rp) => `
      <div class="hazard-card" data-road-id="${rp.id}">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.35rem;">
          <span class="badge-tag tag-${rp.type}">${rp.typeLabel}</span>
          <span style="font-size:0.72rem;color:var(--text-muted);font-weight:600;">${rp.areaLabel}</span>
        </div>
        <strong style="display:block;font-size:0.9rem;margin-bottom:0.25rem;">${rp.name}</strong>
        <p style="margin:0;font-size:0.8rem;color:var(--text-secondary);">${rp.detail}</p>
      </div>
    `).join('');

    hazardGrid.querySelectorAll('.hazard-card').forEach((card) => {
      card.addEventListener('click', () => {
        const rid = card.getAttribute('data-road-id');
        switchView('map');
        setTimeout(() => openEntitySheet('road', rid, true), 40);
      });
    });
  }

  // スタイル切替チップ＆ヒントバーの同期更新
  function syncPersonaChips() {
    document.querySelectorAll('.float-persona-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-mode') === state.persona);
    });
    const hintEl = document.getElementById('map-mode-hint');
    if (hintEl) {
      hintEl.textContent = MODE_HINTS[state.persona] || MODE_HINTS.all;
    }
  }

  // タブ切り替え
  function switchView(viewName) {
    state.activeView = viewName;
    document.body.classList.toggle('map-fullscreen-active', viewName === 'map');

    document.querySelectorAll('.view-panel').forEach((el) => {
      el.classList.toggle('active', el.id === `view-${viewName}`);
    });
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      const active = btn.getAttribute('data-view') === viewName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    if (viewName === 'map') {
      applyCamera();
      renderMapSVG();
    } else if (viewName === 'list') {
      renderSpotListTab();
    } else if (viewName === 'route') {
      renderRouteTab();
      window.scrollTo({ top: 0 });
    }
  }

  function initEvents() {
    // 世代フィルター（マップ上＆一覧タブ共通）
    document.querySelectorAll('.float-persona-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.persona = btn.getAttribute('data-mode');
        syncPersonaChips();
        renderMapSVG();
        renderSpotListTab();
      });
    });

    // エリアジャンプ（全体 / 等々力駅側 / 尾山台駅側）
    document.querySelectorAll('.area-jump-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const area = btn.getAttribute('data-area');
        state.area = area;
        document.querySelectorAll('.area-jump-btn').forEach((b) => {
          b.classList.toggle('active', b.getAttribute('data-area') === area);
        });
        if (area === 'todoroki') {
          animateCameraTo(330, 340, 1.4, 280);
        } else if (area === 'oyamadai') {
          animateCameraTo(860, 340, 1.4, 280);
        } else {
          animateCameraTo(600, 365, 1.0, 280);
        }
      });
    });

    // レイヤートグル（安心道 / 坂・階段）
    document.querySelectorAll('.layer-toggle-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-layer');
        state.layers[key] = !state.layers[key];
        btn.classList.toggle('active', state.layers[key]);
        renderMapSVG();
      });
    });

    // ルート表示解除ボタン
    document.getElementById('btn-clear-map-route').addEventListener('click', () => {
      state.showRouteOnMap = false;
      renderMapSVG();
    });

    // 補助ズームボタン
    document.getElementById('btn-zoom-in').addEventListener('click', () => {
      animateCameraTo(cam.cx, cam.cy, cam.zoom * 1.4, 200);
    });
    document.getElementById('btn-zoom-out').addEventListener('click', () => {
      animateCameraTo(cam.cx, cam.cy, cam.zoom / 1.4, 200);
    });
    document.getElementById('btn-zoom-reset').addEventListener('click', () => {
      state.area = 'all';
      document.querySelectorAll('.area-jump-btn').forEach((b) => b.classList.toggle('active', b.getAttribute('data-area') === 'all'));
      animateCameraTo(600, 365, 1.0, 260);
    });

    // ボトムシート閉じるボタン
    document.getElementById('btn-close-sheet').addEventListener('click', closeBottomSheet);

    // 文字拡大ボタン
    const fontBtn = document.getElementById('btn-font-size');
    fontBtn.addEventListener('click', () => {
      const large = document.documentElement.classList.toggle('large-text');
      fontBtn.setAttribute('aria-pressed', large ? 'true' : 'false');
    });

    // 下部3タブ切り替え
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
    });

    // 一覧タブ検索
    document.getElementById('spot-search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderSpotListTab();
    });

    // ルートタブ操作
    document.getElementById('route-from-select').addEventListener('change', (e) => {
      state.routeFrom = e.target.value;
      renderRouteTab();
    });
    document.getElementById('route-to-select').addEventListener('change', (e) => {
      state.routeTo = e.target.value;
      renderRouteTab();
    });
    document.getElementById('btn-swap-route').addEventListener('click', () => {
      const tmp = state.routeFrom;
      state.routeFrom = state.routeTo;
      state.routeTo = tmp;
      renderRouteTab();
    });

    // QRゲート手動解除
    const gateForm = document.getElementById('qr-gate-form');
    if (gateForm) {
      gateForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = document.getElementById('qr-gate-input').value.trim();
        if (val === QR_ACCESS_KEY) {
          try { localStorage.setItem('todoroki_qr_unlocked', '1'); } catch (_) {}
          document.getElementById('qr-gate-overlay').classList.remove('locked');
        } else {
          document.getElementById('qr-gate-error').style.display = 'block';
        }
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyURLParams();
    initEvents();
    initMapGestures();
    syncPersonaChips();
    applyCamera();
    renderMapSVG();
    renderSpotListTab();
    renderRouteTab();

    if (state.selectedId && state.selectedType === 'spot') {
      openEntitySheet('spot', state.selectedId, true);
    }
    if (state.initialView && state.initialView !== 'map') {
      switchView(state.initialView);
    }
  });
})();
