/**
 * せたがや・玉川エリア みんなにやさしい街マップ（尾山台・等々力・上野毛・九品仏・深沢・二子玉川）
 * 世代別フィルタ × 国分寺崖線・坂道/段差バリアフリーナビ × 紙マップQR連携
 */
(function () {
  'use strict';

  const QR_ACCESS_KEY = 'tdrk2026';
  const DEFAULT_PUBLIC_URL = 'https://sekiya123.github.io/pbl-map-mzq460/';

  // エリアプリセット（ワンタップで該当地域へスムーズに移動）
  const AREAS = {
    all: { label: '世田谷・玉川広域', center: [35.6085, 139.6475], zoom: 14 },
    oyamadai: { label: '尾山台', center: [35.6052, 139.6534], zoom: 16 },
    todoroki: { label: '等々力', center: [35.6075, 139.6478], zoom: 15 },
    kaminoge: { label: '上野毛・二子玉川', center: [35.6112, 139.6335], zoom: 15 },
    fukasawa: { label: '九品仏・深沢', center: [35.6102, 139.6592], zoom: 15 }
  };

  // 世代・対象別モード
  const PERSONAS = {
    all: {
      label: 'すべて表示',
      title: '世田谷・玉川地域（尾山台〜等々力〜二子玉川・深沢）総合ガイド',
      summary: '子育て施設・休憩スポット・医療機関から、国分寺崖線特有の急な坂道や段差を避けるフラットルートまで広域で確認できます。',
      color: '#0f766e'
    },
    parenting: {
      label: '子育て世帯',
      title: '子育て世帯モード：授乳室・おむつ交換台・ベビーカー安心ルート',
      summary: '尾山台・等々力・二子玉川周辺の授乳室やおでかけひろば、ベビーカーで段差や急坂を避けて歩ける商店街・緑道ルートを優先表示しています。',
      color: '#e11d48'
    },
    senior: {
      label: '高齢者',
      title: '高齢者モード：休憩ベンチ・医療機関・坂道を避けた緩やかな道',
      summary: '木陰のベンチや多目的トイレのある公園・図書館・総合支所と、国分寺崖線の急坂を避けた歩きやすいルートを優先表示しています。',
      color: '#059669'
    },
    disability: {
      label: '障害のある方',
      title: 'バリアフリーモード：スロープ・だれでもトイレ・エレベーター・段差回避',
      summary: '駅エレベーター・スロープ改札・車いす対応トイレ完備の施設と、階段・狭幅員・急勾配の注意箇所を強調表示しています。',
      color: '#0284c7'
    }
  };

  // 世田谷広域 16施設データ（実座標）
  const SPOTS = [
    // --- 尾山台エリア ---
    {
      id: 'oyamadai-st',
      name: '尾山台駅（東急大井町線）',
      area: 'oyamadai',
      areaLabel: '尾山台',
      shortSub: 'スロープ改札・商店街直結',
      category: 'station',
      categoryLabel: '駅・交通',
      markerGlyph: '🚉',
      lat: 35.6069,
      lng: 139.6540,
      nodeId: 'N_OYA_ST',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: 'ハッピーロード尾山台に直結する地域の玄関口。上下線ホームそれぞれにスロープ改札と多機能トイレが整備されています。',
      features: ['スロープ改札', '車いす対応トイレ', '商店街フラット直結', '点字ブロック'],
      mobilityNote: '改札からハッピーロード尾山台・尾山台図書館方面へは段差のない平坦な道が続いています。',
      hours: '始発〜終電'
    },
    {
      id: 'happy-road',
      name: 'ハッピーロード尾山台商店街',
      area: 'oyamadai',
      areaLabel: '尾山台',
      shortSub: '平坦な歩道・歩行者天国時間あり',
      category: 'shopping',
      categoryLabel: '商店街・生活',
      markerGlyph: '🛍️',
      lat: 35.6048,
      lng: 139.6531,
      nodeId: 'N_HAPPY',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: true,
      description: '尾山台駅から環八通りまで南北に伸びる温かい商店街。カラー舗装された平坦な通りで、夕方は歩行者専用時間帯もあり安心です。',
      features: ['平坦ストレート', '夕方歩行者天国(16-18時)', 'ベビーカー歓迎店多数', '休憩スポット'],
      mobilityNote: '台地上に位置するため勾配がほとんどなく、ベビーカーやシルバーカー、車いすでも快適に移動できます。',
      hours: '店舗により異なる（歩行者天国 16:00〜18:00）'
    },
    {
      id: 'library',
      name: '世田谷区立 尾山台図書館・地区会館',
      area: 'oyamadai',
      areaLabel: '尾山台',
      shortSub: 'エレベーター・だれでもトイレ・休憩',
      category: 'public',
      categoryLabel: '公共施設',
      markerGlyph: '📖',
      lat: 35.6060,
      lng: 139.6537,
      nodeId: 'N_LIB',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: true,
      description: '尾山台駅すぐ南にある地域の知と憩いの拠点。絵本コーナー・大活字本・読書席があり、外出時の休憩や涼み処としても頼れます。',
      features: ['エレベーター完備', '車いす対応トイレ', '児童書・絵本コーナー', '大活字本', '紙マップ配布拠点'],
      mobilityNote: '入口スロープと自動ドアからエレベーターへ段差ゼロで直結しています。',
      hours: '9:00〜19:00（月曜休館）'
    },
    {
      id: 'odekake-heart',
      name: 'おでかけひろば（尾山台子育て拠点）',
      area: 'oyamadai',
      areaLabel: '尾山台',
      shortSub: '親子の居場所・授乳・おむつ替え',
      category: 'parent',
      categoryLabel: '子育て支援',
      markerGlyph: '💗',
      lat: 35.6076,
      lng: 139.6556,
      nodeId: 'N_HEART',
      personas: ['parenting'],
      paperMapPlacement: true,
      description: '乳幼児と保護者が気軽に立ち寄ってリフレッシュできる親子の居場所。専門スタッフへの子育て相談や地域情報の収集もできます。',
      features: ['授乳スペース', 'おむつ交換台', 'ベビーカー置場', '子育て相談', '紙マップ配布拠点'],
      mobilityNote: '尾山台駅から大井町線沿いの平坦な住宅街ルートで段差なくアクセスできます。',
      hours: '10:00〜16:00'
    },
    {
      id: 'tcu-campus',
      name: '東京都市大学 世田谷キャンパス周辺',
      area: 'oyamadai',
      areaLabel: '尾山台・玉川',
      shortSub: '地域連携拠点・多摩堤通り側フラット',
      category: 'public',
      categoryLabel: '大学・地域拠点',
      markerGlyph: '🎓',
      lat: 35.5990,
      lng: 139.6522,
      nodeId: 'N_TCU',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: true,
      description: '地域連携イベントや防災拠点としても機能する大学キャンパス周辺エリア。南側の多摩堤通り沿いは平坦な歩道が続きます。',
      features: ['バリアフリー校舎', '地域開放イベント', '広域避難場所周辺', '紙マップ提案拠点'],
      mobilityNote: '【坂道注意】尾山台駅方面からは国分寺崖線の下り坂（寮の坂など）があります。車いす・ベビーカーは勾配の緩やかな迂回ルートやバス利用が安心です。',
      hours: '施設日程に準ずる'
    },

    // --- 等々力エリア ---
    {
      id: 'todoroki-st',
      name: '等々力駅（東急大井町線）',
      area: 'todoroki',
      areaLabel: '等々力',
      shortSub: 'スロープ改札・渓谷＆支所最寄り',
      category: 'station',
      categoryLabel: '駅・交通',
      markerGlyph: '🚉',
      lat: 35.6086,
      lng: 139.6481,
      nodeId: 'N_TODO_ST',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: '玉川総合支所や等々力渓谷への最寄り駅。スロープ通路と多機能トイレを備え、駅前の商店街・支所へフラットに移動できます。',
      features: ['スロープ通路', '多機能トイレ', '音響案内・点字', 'バス乗継拠点'],
      mobilityNote: '踏切前後の歩道は幅員に注意が必要ですが、玉川総合支所方面へはフラットにアクセス可能です。',
      hours: '始発〜終電'
    },
    {
      id: 'tamagawa-office',
      name: '世田谷区 玉川総合支所（ベビールーム等々力）',
      area: 'todoroki',
      areaLabel: '等々力',
      shortSub: '授乳室・福祉相談・だれでもトイレ',
      category: 'public',
      categoryLabel: '公共・子育て・福祉',
      markerGlyph: '🏛️',
      lat: 35.6094,
      lng: 139.6476,
      nodeId: 'N_OFFICE',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: true,
      description: 'リニューアルされたユニバーサルデザインの新庁舎。清潔な授乳室（ベビールーム）・おむつ交換台、高齢者・障害福祉窓口、休憩ロビーを完備しています。',
      features: ['個室授乳室・調乳器', 'おむつ交換台', '大型エレベーター', 'だれでもトイレ', '紙マップ主要配布拠点'],
      mobilityNote: '等々力駅から徒歩2分。広場から段差ゼロのフラットエントランスで、どなたでも安心して来庁できます。',
      hours: '8:30〜17:00（区民ロビー・一部施設は土日開館あり）'
    },
    {
      id: 'keikoku-park',
      name: '等々力渓谷公園（地上広場・日本庭園上）',
      area: 'todoroki',
      areaLabel: '等々力',
      shortSub: 'ベンチ・車いす対応トイレ・緑陰',
      category: 'park',
      categoryLabel: '公園・休憩場所',
      markerGlyph: '🌲',
      lat: 35.6052,
      lng: 139.6463,
      nodeId: 'N_KEIKOKU',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: '東京23区唯一の渓谷として知られる自然公園。地上部の広場や書院周辺にはベンチと車いす対応トイレがあり、豊かな緑を楽しめます。',
      features: ['木陰ベンチ', '車いす対応トイレ', '自然散策広場'],
      mobilityNote: '【階段注意】ゴルフ橋脇など渓谷の川沿いへ降りる箇所は急な階段があります。車いす・ベビーカーの方は地上広場ルートをご利用ください。',
      hours: '終日開放（日本庭園は時間制限あり）'
    },
    {
      id: 'park-1chome',
      name: '等々力一丁目公園・周辺憩い広場',
      area: 'todoroki',
      areaLabel: '等々力',
      shortSub: 'ベンチ・トイレ・スロープ入口',
      category: 'park',
      categoryLabel: '公園・休憩場所',
      markerGlyph: '🌳',
      lat: 35.6015,
      lng: 139.6476,
      nodeId: 'N_PARK1',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: '落ち着いた住宅街にある地域の公園。日当たりの良いベンチやトイレ、遊具があり、多世代のちょっとした一休みに最適です。',
      features: ['休憩ベンチ', 'トイレあり', 'スロープ入口', '子どもの遊具'],
      mobilityNote: '公園入口の段差が解消されており、ベビーカーやシルバーカーでもスムーズに入園できます。',
      hours: '終日開放'
    },
    {
      id: 'jidokan',
      name: '世田谷区立 等々力児童館・子育てひろば',
      area: 'todoroki',
      areaLabel: '等々力・中町',
      shortSub: '遊び場・多世代交流・授乳可',
      category: 'parent',
      categoryLabel: '子育て支援・交流',
      markerGlyph: '🎠',
      lat: 35.6132,
      lng: 139.6498,
      nodeId: 'N_JIDO',
      personas: ['parenting', 'senior'],
      paperMapPlacement: true,
      description: '乳幼児親子から中高生、地域のシニア世代との交流イベントまで行われる地域の児童館。雨の日の遊び場としても人気です。',
      features: ['乳幼児専用タイム', '授乳・おむつ交換', 'ベビーカー置場', 'スロープ入口', '紙マップ配布拠点'],
      mobilityNote: '等々力駅から北側の平坦な台地ルート（中町方面）を通って坂道なしで到着できます。',
      hours: '9:30〜18:00（月・祝休）'
    },
    {
      id: 'hoikuen',
      name: '等々力保育園（地域子育て支援）',
      area: 'todoroki',
      areaLabel: '等々力',
      shortSub: '保育施設・地域育児相談',
      category: 'parent',
      categoryLabel: '子育て支援',
      markerGlyph: '🧒',
      lat: 35.6072,
      lng: 139.6502,
      nodeId: 'N_HOIKU',
      personas: ['parenting'],
      paperMapPlacement: true,
      description: '等々力と尾山台の中間エリアに位置する保育施設。周辺の落ち着いた生活道路はベビーカー送迎でも通りやすい平坦区間です。',
      features: ['地域子育て情報', 'ベビーカー送迎対応', '紙マップ配布拠点'],
      mobilityNote: '尾山台駅・等々力駅の双方から平坦な道でアクセス可能です。',
      hours: '7:15〜19:15（日曜休）'
    },

    // --- 上野毛・瀬田・二子玉川エリア ---
    {
      id: 'kaminoge-st',
      name: '上野毛駅（東急大井町線）',
      area: 'kaminoge',
      areaLabel: '上野毛',
      shortSub: 'エレベーター完備・多機能トイレ',
      category: 'station',
      categoryLabel: '駅・交通',
      markerGlyph: '🚉',
      lat: 35.6120,
      lng: 139.6389,
      nodeId: 'N_KAMI_ST',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: '安藤忠雄氏設計の大屋根が特徴的な駅舎。エレベーターと幅広改札、多機能トイレが整ったバリアフリー対応駅です。',
      features: ['エレベーター完備', '多機能トイレ', '屋根付き駅前広場', 'バス停直結'],
      mobilityNote: 'ホームから地上改札口までエレベーター1本で段差なく移動できます。',
      hours: '始発〜終電'
    },
    {
      id: 'hospital',
      name: '日産厚生会 玉川病院',
      area: 'kaminoge',
      areaLabel: '瀬田・上野毛',
      shortSub: '地域中核病院・車いす完全対応',
      category: 'medical',
      categoryLabel: '医療・生活施設',
      markerGlyph: '🏥',
      lat: 35.6119,
      lng: 139.6274,
      nodeId: 'N_HOSP',
      personas: ['senior', 'disability', 'parenting'],
      paperMapPlacement: true,
      description: '世田谷区玉川地域を支える総合病院。屋根付きの思いやり乗降場、手すり付きスロープ、貸出用車いす、院内多目的トイレを完備しています。',
      features: ['屋根付きスロープ', '貸出用車いす', '多目的トイレ・オストメイト', 'コミュニティバス発着', '紙マップ配布拠点'],
      mobilityNote: '二子玉川駅・上野毛駅方面からのバス路線も充実しており、正面玄関まで段差ゼロで入れます。',
      hours: '外来 8:30〜17:00（救急対応あり）'
    },
    {
      id: 'futako-park',
      name: '世田谷区立 二子玉川公園',
      area: 'kaminoge',
      areaLabel: '二子玉川',
      shortSub: 'エレベーター・授乳室・多摩川眺望ベンチ',
      category: 'park',
      categoryLabel: '公園・休憩場所',
      markerGlyph: '🌿',
      lat: 35.6104,
      lng: 139.6310,
      nodeId: 'N_FUTAKO',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: true,
      description: 'ユニバーサルデザインを取り入れた広大な区立公園。エレベーターや緩やかなスロープ、ビジターセンター内の授乳室、カフェ、眺望ベンチが揃います。',
      features: ['エレベーター・スロープ完備', '授乳室・おむつ台', 'だれでもトイレ', '多摩川眺望ベンチ', '紙マップ配布拠点'],
      mobilityNote: '高低差のある河川敷側へも園内エレベーターと長大な緩勾配スロープで安心して移動できます。',
      hours: '終日開放（ビジターセンター 8:30〜17:00）'
    },

    // --- 九品仏・深沢エリア ---
    {
      id: 'kuhombutsu-st',
      name: '九品仏駅・浄真寺参道エリア',
      area: 'fukasawa',
      areaLabel: '九品仏',
      shortSub: 'スロープ改札・緑豊かな平坦参道',
      category: 'park',
      categoryLabel: '駅・散策・休憩',
      markerGlyph: '🍁',
      lat: 35.6068,
      lng: 139.6605,
      nodeId: 'N_KUHO',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: '尾山台の東隣に位置する緑豊かなエリア。駅前から浄真寺へと続く参道は車の進入が少なく平坦で、木陰のベンチで静かに休憩できます。',
      features: ['スロープ改札', '歩行者中心の平坦参道', '境内ベンチ・緑陰', '多目的トイレ'],
      mobilityNote: '尾山台駅から線路沿いに東へ約650m、坂道がまったくないフラットなお散歩コースで結ばれています。',
      hours: '境内 6:00〜16:30'
    },
    {
      id: 'nomikawa-greenway',
      name: '深沢・呑川緑道（桜並木フラット遊歩道）',
      area: 'fukasawa',
      areaLabel: '深沢',
      shortSub: '車が入らない平坦遊歩道・ベンチ点在',
      category: 'park',
      categoryLabel: '緑道・お散歩コース',
      markerGlyph: '🌸',
      lat: 35.6145,
      lng: 139.6572,
      nodeId: 'N_FUKASAWA',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: '深沢エリアを流れる呑川沿いに整備された歩行者専用緑道。自動車を気にせずベビーカーやシニアのウォーキングを楽しめる人気の安心ルートです。',
      features: ['歩行者専用遊歩道', '休憩ベンチ点在', '桜並木の木陰', '緩やかな勾配'],
      mobilityNote: '車止めポールはベビーカー・車いすが通過しやすい幅に配慮されている区間が多く、安心して散策できます。',
      hours: '終日開放'
    }
  ];

  // 世田谷・玉川エリアの地形（国分寺崖線など）に基づく道路チェックポイント
  const ROAD_POINTS = [
    {
      id: 'rp-happy-flat',
      name: 'ハッピーロード尾山台 フラット歩行空間',
      areaLabel: '尾山台',
      type: 'ramp',
      typeLabel: '安心フラット区間',
      shortBadge: '平坦・安心道',
      lat: 35.6055,
      lng: 139.6534,
      personas: ['parenting', 'senior', 'disability'],
      detail: '段差が極めて少なく路面も滑らかな商店街ストリート。16〜18時は歩行者天国となり、ベビーカーや高齢の方も落ち着いて歩けます。'
    },
    {
      id: 'rp-office-deck',
      name: '玉川総合支所 バリアフリーエントランス＆音響信号',
      areaLabel: '等々力',
      type: 'ramp',
      typeLabel: 'スロープ・音響信号',
      shortBadge: 'スロープ・信号',
      lat: 35.6091,
      lng: 139.6479,
      personas: ['parenting', 'senior', 'disability'],
      detail: '目黒通り・等々力駅前から総合支所へ段差なしで入れる幅広アプローチ。前面交差点には音響信号も整備されています。'
    },
    {
      id: 'rp-kaminoge-ev',
      name: '上野毛駅 大屋根エレベーター＆バス乗継広場',
      areaLabel: '上野毛',
      type: 'ramp',
      typeLabel: 'エレベーター・屋根付き',
      shortBadge: 'EV・屋根あり',
      lat: 35.6117,
      lng: 139.6386,
      personas: ['parenting', 'senior', 'disability'],
      detail: '雨に濡れずに改札・エレベーター・バス乗り場を移動できるユニバーサルデザイン空間です。'
    },
    {
      id: 'rp-futako-ev',
      name: '二子玉川公園 立体スロープ＆エレベーター棟',
      areaLabel: '二子玉川',
      type: 'ramp',
      typeLabel: 'エレベーター・スロープ',
      shortBadge: 'EV・スロープ',
      lat: 35.6108,
      lng: 139.6316,
      personas: ['parenting', 'senior', 'disability'],
      detail: '堤防上の公園広場と地上道路・河川敷の高低差を解消するエレベーターと緩やかなロングスロープが設置されています。'
    },
    {
      id: 'rp-cliff-oyamadai',
      name: '国分寺崖線の急坂（尾山台2丁目・寮の坂周辺／勾配9%超）',
      areaLabel: '尾山台',
      type: 'slope',
      typeLabel: '急な坂道注意（国分寺崖線）',
      shortBadge: '急坂注意 9%',
      lat: 35.6016,
      lng: 139.6524,
      personas: ['parenting', 'senior', 'disability'],
      detail: '台地から多摩川低地（都市大・多摩堤通り方面）へ下る国分寺崖線特有の急勾配区間です。車いすやシルバーカーの方は環八・目黒通り側の緩勾配歩道やバスの利用が安心です。'
    },
    {
      id: 'rp-cliff-meguro',
      name: '目黒通り 等々力〜玉川間の長い坂道（勾配約6〜7%）',
      areaLabel: '等々力',
      type: 'slope',
      typeLabel: '長い坂道注意',
      shortBadge: '長い坂道',
      lat: 35.6042,
      lng: 139.6442,
      personas: ['senior', 'disability'],
      detail: '歩道幅は確保されていますが長い傾斜が続きます。上り移動の際は途中で一休みできる公園ベンチの活用がおすすめです。'
    },
    {
      id: 'rp-keikoku-stairs',
      name: '等々力渓谷 ゴルフ橋たもとの渓谷下り階段',
      areaLabel: '等々力',
      type: 'step',
      typeLabel: '階段・段差あり',
      shortBadge: '階段あり',
      lat: 35.6074,
      lng: 139.6468,
      personas: ['parenting', 'senior', 'disability'],
      detail: '渓谷底の遊歩道へ降りる入口は急な石段・階段になっています。ベビーカー・車いすの方は無理をせず地上の公園広場ルートをご利用ください。'
    },
    {
      id: 'rp-kaminoge-cliff',
      name: '上野毛自然公園・稲荷丸周辺の急階段・急坂',
      areaLabel: '上野毛',
      type: 'step',
      typeLabel: '急階段・急坂注意',
      shortBadge: '急階段注意',
      lat: 35.6096,
      lng: 139.6372,
      personas: ['parenting', 'senior', 'disability'],
      detail: '崖線沿いに急な階段があります。二子玉川方面へ移動する際は北側の台地ルートまたは二子玉川公園エレベーター経由が安全です。'
    }
  ];

  // 広域バリアフリー歩行ネットワーク（実座標ノード＆エッジ）
  const GRAPH_NODES = {
    N_KUHO:     { lat: 35.6068, lng: 139.6605, label: '九品仏駅前・参道口' },
    N_FUKASAWA: { lat: 35.6145, lng: 139.6572, label: '深沢・呑川緑道ベンチ広場' },
    N_HEART:    { lat: 35.6076, lng: 139.6556, label: '尾山台おでかけひろば前' },
    N_OYA_ST:   { lat: 35.6069, lng: 139.6540, label: '尾山台駅スロープ改札前' },
    N_LIB:      { lat: 35.6060, lng: 139.6537, label: '尾山台図書館前' },
    N_HAPPY:    { lat: 35.6048, lng: 139.6531, label: 'ハッピーロード尾山台中央' },
    N_HAPPY_S:  { lat: 35.6028, lng: 139.6520, label: 'ハッピーロード南（環八交差点）' },
    N_TCU:      { lat: 35.5990, lng: 139.6522, label: '東京都市大学 世田谷キャンパス前' },
    N_HOIKU:    { lat: 35.6072, lng: 139.6502, label: '等々力保育園前フラット通り' },
    N_TODO_ST:  { lat: 35.6086, lng: 139.6481, label: '等々力駅前' },
    N_OFFICE:   { lat: 35.6094, lng: 139.6476, label: '玉川総合支所バリアフリー広場' },
    N_JIDO:     { lat: 35.6132, lng: 139.6498, label: '等々力児童館前' },
    N_KEIKOKU:  { lat: 35.6052, lng: 139.6463, label: '等々力渓谷公園（地上広場口）' },
    N_PARK1:    { lat: 35.6015, lng: 139.6476, label: '等々力一丁目公園前' },
    N_KAMI_ST:  { lat: 35.6120, lng: 139.6389, label: '上野毛駅エレベーター口' },
    N_SETA_FLAT:{ lat: 35.6124, lng: 139.6332, label: '瀬田・上野毛通りフラット歩道' },
    N_FUTAKO:   { lat: 35.6104, lng: 139.6310, label: '二子玉川公園エレベーター広場' },
    N_HOSP:     { lat: 35.6119, lng: 139.6274, label: '玉川病院正面スロープ口' }
  };

  // Haversine 距離計算 (m)
  function calcDistM(a, b) {
    const R = 6371000;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const s =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(s)));
  }

  const RAW_EDGES = [
    { from: 'N_KUHO', to: 'N_HEART', safe: true, note: '大井町線沿いの平坦で静かな並木通り' },
    { from: 'N_KUHO', to: 'N_FUKASAWA', safe: true, note: '九品仏川・呑川緑道へ続くフラットな散策道' },
    { from: 'N_FUKASAWA', to: 'N_JIDO', safe: true, note: '深沢・中町エリアの平坦な生活歩道（ベンチ点在）' },
    { from: 'N_HEART', to: 'N_OYA_ST', safe: true, note: '尾山台駅北側の段差なし歩道' },
    { from: 'N_OYA_ST', to: 'N_LIB', safe: true, note: 'ハッピーロード北側のフラット区間' },
    { from: 'N_LIB', to: 'N_HAPPY', safe: true, note: 'ハッピーロード尾山台のカラー舗装平坦路' },
    { from: 'N_HAPPY', to: 'N_HAPPY_S', safe: true, note: '商店街南側の見通しの良い平坦歩道' },
    { from: 'N_OYA_ST', to: 'N_HOIKU', safe: true, note: '尾山台〜等々力を結ぶ台地上の平坦ルート' },
    { from: 'N_HOIKU', to: 'N_TODO_ST', safe: true, note: '段差の少ない等々力駅東アプローチ' },
    { from: 'N_TODO_ST', to: 'N_OFFICE', safe: true, note: '玉川総合支所前のバリアフリー幅広歩道' },
    { from: 'N_OFFICE', to: 'N_JIDO', safe: true, note: '目黒通り北側・中町台地のフラット歩道' },
    { from: 'N_TODO_ST', to: 'N_KEIKOKU', safe: true, note: '渓谷階段を避けて地上広場へ入るフラット歩道' },
    { from: 'N_HAPPY_S', to: 'N_KEIKOKU', safe: true, note: '環八通り歩道（押しボタン・音響信号あり）' },
    { from: 'N_KEIKOKU', to: 'N_PARK1', safe: true, note: '等々力一丁目の緩やかな住宅街ルート' },
    { from: 'N_PARK1', to: 'N_TCU', safe: true, note: '等々力一丁目〜都市大方面の比較的緩やかな下り歩道' },
    { from: 'N_OFFICE', to: 'N_KAMI_ST', safe: true, note: '等々力〜上野毛を結ぶ台地上の平坦歩道' },
    { from: 'N_KAMI_ST', to: 'N_SETA_FLAT', safe: true, note: '上野毛通り沿いの整備されたフラット歩道' },
    { from: 'N_SETA_FLAT', to: 'N_FUTAKO', safe: true, note: '二子玉川公園エレベーター棟へ接続する緩やかルート' },
    { from: 'N_SETA_FLAT', to: 'N_HOSP', safe: true, note: '瀬田エリアから玉川病院スロープ玄関へ続く道' },
    { from: 'N_FUTAKO', to: 'N_HOSP', safe: true, note: '公園北側から病院乗降場へのバリアフリー歩道' },

    // 国分寺崖線の急坂・階段注意エッジ（バリアフリー探索ではペナルティ回避）
    { from: 'N_HAPPY_S', to: 'N_TCU', safe: false, note: '⚠️ 国分寺崖線の急坂区間（寮の坂周辺・勾配9%超）' },
    { from: 'N_KAMI_ST', to: 'N_FUTAKO', safe: false, note: '⚠️ 上野毛崖線沿いの急坂・階段区間' }
  ];

  const GRAPH_EDGES = RAW_EDGES.map((e) => ({
    ...e,
    dist: calcDistM(GRAPH_NODES[e.from], GRAPH_NODES[e.to])
  }));

  // 東急大井町線 路線ライン（視覚ガイド用）
  const OIMACHI_LINE_COORDS = [
    [35.6115, 139.6266], // 二子玉川方面
    [35.6120, 139.6389], // 上野毛駅
    [35.6086, 139.6481], // 等々力駅
    [35.6069, 139.6540], // 尾山台駅
    [35.6055, 139.6608]  // 九品仏駅
  ];

  // アプリ状態
  const state = {
    activeView: 'map',
    area: 'all',
    persona: 'all',
    selectedType: 'spot',
    selectedId: 'tamagawa-office',
    searchQuery: '',
    layers: {
      safeRoutes: true,
      cautions: true,
      ramps: true
    },
    routeFrom: 'oyamadai-st',
    routeTo: 'tamagawa-office'
  };

  let map = null;
  let layerGroupNetwork = null;
  let layerGroupRoute = null;
  let layerGroupRamps = null;
  let layerGroupCautions = null;
  let layerGroupSpots = null;
  let userLocationMarker = null;

  // URLクエリパラメータ＆QRキーゲート検証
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
    if (gateEl && !unlocked) {
      gateEl.classList.add('locked');
    }

    const mode = params.get('mode');
    if (mode && PERSONAS[mode]) state.persona = mode;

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
    if (viewParam === 'paper' || viewParam === 'route' || viewParam === 'map') {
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
        coords: [[fromSpot.lat, fromSpot.lng]],
        steps: ['出発地と目的地に同じ施設が選択されています。']
      };
    }

    const adj = {};
    Object.keys(GRAPH_NODES).forEach((k) => { adj[k] = []; });
    GRAPH_EDGES.forEach((e) => {
      const weight = e.safe ? e.dist : e.dist * 4.5; // 国分寺崖線の急坂・階段にペナルティを付与し平坦迂回路を優先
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

    const totalDist = edges.reduce((sum, e) => sum + e.dist, 0);
    const coords = [
      [fromSpot.lat, fromSpot.lng],
      ...nodes.map((nid) => [GRAPH_NODES[nid].lat, GRAPH_NODES[nid].lng]),
      [toSpot.lat, toSpot.lng]
    ];

    const steps = [`【出発】${fromSpot.name}（${fromSpot.areaLabel}）`];
    edges.forEach((e, i) => {
      const nextLabel = GRAPH_NODES[nodes[i + 1]].label;
      steps.push(`${e.note}（約${e.dist}m）を進み、${nextLabel}へ`);
    });
    steps.push(`【到着】${toSpot.name}（${toSpot.mobilityNote}）`);

    return {
      fromSpot,
      toSpot,
      distance: totalDist,
      minWalk: Math.max(1, Math.round(totalDist / 75)),
      minGentle: Math.max(2, Math.round(totalDist / 50)),
      coords,
      steps
    };
  }

  // Leaflet マップ初期化
  function initLeafletMap() {
    if (!window.L) return;

    map = L.map('setagaya-map', {
      center: AREAS.all.center,
      zoom: AREAS.all.zoom,
      zoomControl: false
    });

    L.control.zoom({ position: 'topright' }).addTo(map);

    // ローカル(file://)でも公開Web(https://)でも403ブロックされず、日本語地名・階段・地形が鮮明な国土地理院「淡色地図」＋Cartoモダン地図
    const gsiPaleLayer = L.tileLayer('https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png', {
      maxNativeZoom: 18,
      maxZoom: 19,
      attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">国土地理院</a>'
    });

    const cartoVoyagerLayer = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      subdomains: 'abcd',
      maxNativeZoom: 19,
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap &copy; CARTO'
    });

    // 標準で見やすいモダン街路地図を表示し、右上ボタンで国土地理院の詳細地形図とも切替可能（エラー時は自動フォールバック）
    let fallbackTriggered = false;
    cartoVoyagerLayer.on('tileerror', () => {
      if (!fallbackTriggered && map) {
        fallbackTriggered = true;
        map.removeLayer(cartoVoyagerLayer);
        gsiPaleLayer.addTo(map);
      }
    });
    cartoVoyagerLayer.addTo(map);
    L.control.layers(
      {
        'モダン地図（見やすい街路）': cartoVoyagerLayer,
        '詳細地形・施設地図（国土地理院）': gsiPaleLayer
      },
      null,
      { position: 'topright', collapsed: true }
    ).addTo(map);

    // 東急大井町線 路線ガイドライン
    L.polyline(OIMACHI_LINE_COORDS, {
      color: '#f97316',
      weight: 3,
      opacity: 0.55,
      dashArray: '6, 6'
    }).addTo(map);

    layerGroupNetwork = L.layerGroup().addTo(map);
    layerGroupRoute = L.layerGroup().addTo(map);
    layerGroupRamps = L.layerGroup().addTo(map);
    layerGroupCautions = L.layerGroup().addTo(map);
    layerGroupSpots = L.layerGroup().addTo(map);

    renderMapLayers();
  }

  // マップ上の全レイヤー描画
  function renderMapLayers() {
    if (!map) return;

    layerGroupNetwork.clearLayers();
    layerGroupRoute.clearLayers();
    layerGroupRamps.clearLayers();
    layerGroupCautions.clearLayers();
    layerGroupSpots.clearLayers();

    // 1) バリアフリー推奨ルート網 ＆ 急坂注意区間ライン
    if (state.layers.safeRoutes) {
      GRAPH_EDGES.forEach((e) => {
        const p1 = [GRAPH_NODES[e.from].lat, GRAPH_NODES[e.from].lng];
        const p2 = [GRAPH_NODES[e.to].lat, GRAPH_NODES[e.to].lng];
        if (e.safe) {
          L.polyline([p1, p2], {
            color: '#0d9488',
            weight: 4,
            opacity: 0.62,
            dashArray: '8, 7'
          }).addTo(layerGroupNetwork);
        } else if (state.layers.cautions) {
          L.polyline([p1, p2], {
            color: '#dc2626',
            weight: 4,
            opacity: 0.65,
            dashArray: '3, 7'
          }).addTo(layerGroupNetwork);
        }
      });
    }

    // 2) ルート検索モード時のハイライト経路描画
    if (state.activeView === 'route') {
      const route = findSafeRoute(state.routeFrom, state.routeTo);
      if (route && route.coords.length > 1) {
        L.polyline(route.coords, {
          color: '#99f6e4',
          weight: 12,
          opacity: 0.85,
          lineCap: 'round'
        }).addTo(layerGroupRoute);

        const mainLine = L.polyline(route.coords, {
          color: '#0f766e',
          weight: 5.5,
          opacity: 0.98,
          lineCap: 'round'
        }).addTo(layerGroupRoute);

        map.fitBounds(mainLine.getBounds(), { padding: [45, 45], maxZoom: 16 });
      }
    }

    // 3) 坂道・段差・スロープポイント
    ROAD_POINTS.forEach((rp) => {
      const isRamp = rp.type === 'ramp';
      if (isRamp && !state.layers.ramps) return;
      if (!isRamp && !state.layers.cautions) return;

      const matchesPersona = state.persona === 'all' || rp.personas.includes(state.persona);
      const bg = rp.type === 'ramp' ? '#0d9488' : rp.type === 'slope' ? '#d97706' : '#dc2626';
      const prefix = rp.type === 'ramp' ? '♿' : '⚠️';

      const icon = L.divIcon({
        className: `custom-map-pin${matchesPersona ? '' : ' pin-dimmed'}`,
        html: `<div class="road-badge-pin" style="background:${bg};">${prefix} ${rp.shortBadge}</div>`,
        iconSize: [96, 26],
        iconAnchor: [48, 13]
      });

      const marker = L.marker([rp.lat, rp.lng], { icon });
      marker.on('click', () => selectEntity('road', rp.id, false));
      marker.bindTooltip(`${rp.name}`, { direction: 'top', offset: [0, -10] });

      if (isRamp) marker.addTo(layerGroupRamps);
      else marker.addTo(layerGroupCautions);
    });

    // 4) 16の地域施設マーカー
    const colorByCategory = {
      park: '#059669',
      parent: '#e11d48',
      medical: '#2563eb',
      public: '#6d28d9',
      station: '#ea580c',
      shopping: '#ca8a04'
    };

    SPOTS.forEach((spot) => {
      const matchesPersona = state.persona === 'all' || spot.personas.includes(state.persona);
      const matchesArea = state.area === 'all' || spot.area === state.area;
      const isSelected = state.selectedType === 'spot' && state.selectedId === spot.id;
      const dimmed = !(matchesPersona && matchesArea) && !isSelected;
      const pinColor = colorByCategory[spot.category] || '#0f766e';

      const icon = L.divIcon({
        className: `custom-map-pin${isSelected ? ' pin-selected' : ''}${dimmed ? ' pin-dimmed' : ''}`,
        html: `
          <div class="pin-bubble" style="background:${pinColor};">
            <span class="pin-bubble-inner">${spot.markerGlyph}</span>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 34]
      });

      const marker = L.marker([spot.lat, spot.lng], {
        icon,
        zIndexOffset: isSelected ? 900 : matchesPersona ? 300 : 50
      });
      marker.bindTooltip(`<strong>${spot.name}</strong><br><span style="font-size:11px;">${spot.shortSub}</span>`, {
        direction: 'top',
        offset: [0, -32]
      });
      marker.on('click', () => selectEntity('spot', spot.id, false));
      marker.addTo(layerGroupSpots);
    });
  }

  // スポットまたは道路チェックポイントを選択
  function selectEntity(type, id, flyToTarget = true) {
    state.selectedType = type;
    state.selectedId = id;
    renderMapLayers();
    renderInspector();
    renderDirectory();

    if (flyToTarget && map) {
      const item = type === 'spot'
        ? SPOTS.find((s) => s.id === id)
        : ROAD_POINTS.find((r) => r.id === id);
      if (item) {
        map.flyTo([item.lat, item.lng], Math.max(map.getZoom(), 15), { duration: 0.6 });
      }
    }
  }

  // 右側：選択施設・道路インスペクターカード描画
  function renderInspector() {
    const box = document.getElementById('inspector-container');
    if (state.selectedType === 'spot') {
      const spot = SPOTS.find((s) => s.id === state.selectedId) || SPOTS[0];
      const specsHtml = spot.features.map((f) => `<span class="spec-chip">${f}</span>`).join('');

      box.innerHTML = `
        <div class="inspector-top">
          <span class="badge-tag tag-${spot.category}">${spot.markerGlyph} ${spot.categoryLabel}</span>
          <span class="area-label-muted">📍 世田谷区・${spot.areaLabel}エリア ｜ ${spot.hours}</span>
        </div>
        <h3 class="inspector-title">${spot.name}</h3>
        <p class="inspector-desc">${spot.description}</p>
        <div class="spec-chips">${specsHtml}</div>
        <div class="access-callout">
          <strong>移動・バリアフリー情報</strong><br>
          ${spot.mobilityNote}
        </div>
        <div class="action-row">
          <button type="button" class="btn-solid" id="btn-nav-to">ここへの安心ルートを検索</button>
          <button type="button" class="btn-outline" id="btn-nav-from">出発地に設定</button>
        </div>
      `;

      document.getElementById('btn-nav-to').addEventListener('click', () => {
        state.routeTo = spot.id;
        if (state.routeFrom === spot.id) {
          state.routeFrom = spot.id === 'oyamadai-st' ? 'todoroki-st' : 'oyamadai-st';
        }
        switchView('route');
      });

      document.getElementById('btn-nav-from').addEventListener('click', () => {
        state.routeFrom = spot.id;
        if (state.routeTo === spot.id) {
          state.routeTo = spot.id === 'tamagawa-office' ? 'library' : 'tamagawa-office';
        }
        switchView('route');
      });
    } else {
      const rp = ROAD_POINTS.find((r) => r.id === state.selectedId) || ROAD_POINTS[0];
      box.innerHTML = `
        <div class="inspector-top">
          <span class="badge-tag tag-${rp.type}">${rp.typeLabel}</span>
          <span class="area-label-muted">📍 ${rp.areaLabel}エリア 地形・道路ポイント</span>
        </div>
        <h3 class="inspector-title">${rp.name}</h3>
        <div class="access-callout" style="margin-top:0.6rem;">
          ${rp.detail}
        </div>
        <p style="margin:0;font-size:0.78rem;color:var(--text-muted);">
          「安心ルート検索」タブでは、国分寺崖線の急な坂道や階段のある区間を自動で避けたフラットルートを確認できます。
        </p>
      `;
    }
  }

  // 右下：施設ディレクトリ一覧描画
  function renderDirectory() {
    const listEl = document.getElementById('directory-list');
    const countBadge = document.getElementById('directory-count');
    const q = state.searchQuery.trim().toLowerCase();

    const filtered = SPOTS.filter((s) => {
      const matchPersona = state.persona === 'all' || s.personas.includes(state.persona);
      const matchArea = state.area === 'all' || s.area === state.area;
      const matchQuery = !q ||
        s.name.toLowerCase().includes(q) ||
        s.areaLabel.toLowerCase().includes(q) ||
        s.shortSub.toLowerCase().includes(q) ||
        s.features.some((f) => f.toLowerCase().includes(q)) ||
        s.description.toLowerCase().includes(q);
      return matchPersona && matchArea && matchQuery;
    });

    countBadge.textContent = `${filtered.length} スポット`;

    if (filtered.length === 0) {
      listEl.innerHTML = `<p style="font-size:0.84rem;color:var(--text-muted);padding:0.6rem;">条件に一致するスポットがありません。エリアまたは世代フィルターを「すべて」に戻してお試しください。</p>`;
      return;
    }

    const avatarBg = {
      park: '#ecfdf5',
      parent: '#fff1f2',
      medical: '#eff6ff',
      public: '#f5f3ff',
      station: '#fff7ed',
      shopping: '#fefce8'
    };

    listEl.innerHTML = filtered.map((s) => {
      const active = state.selectedType === 'spot' && state.selectedId === s.id;
      return `
        <button type="button" class="dir-item${active ? ' active' : ''}" data-spot-id="${s.id}">
          <span class="dir-avatar" style="background:${avatarBg[s.category] || '#f1f5f9'}">${s.markerGlyph}</span>
          <div class="dir-body">
            <div class="dir-title-row">
              <p class="dir-name">${s.name}</p>
              <span class="dir-area-badge">${s.areaLabel}</span>
            </div>
            <p class="dir-sub">${s.shortSub} ・ ${s.features.slice(0, 2).join(' / ')}</p>
          </div>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('.dir-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectEntity('spot', btn.getAttribute('data-spot-id'), true);
      });
    });
  }

  // 世代コンテキストバー更新
  function renderPersonaBar() {
    const p = PERSONAS[state.persona] || PERSONAS.all;
    const bar = document.getElementById('persona-context-bar');
    bar.style.borderLeftColor = p.color;
    bar.innerHTML = `
      <div>
        <strong style="color:var(--text-primary);display:block;margin-bottom:2px;">${p.title}</strong>
        <span>${p.summary}</span>
      </div>
    `;

    document.querySelectorAll('.persona-pill').forEach((btn) => {
      const active = btn.getAttribute('data-mode') === state.persona;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  // ルートプランナー画面描画
  function renderRoutePlanner() {
    const fromSel = document.getElementById('route-from-select');
    const toSel = document.getElementById('route-to-select');
    if (fromSel.options.length === 0) {
      const opts = SPOTS.map((s) => `<option value="${s.id}">[${s.areaLabel}] ${s.name}</option>`).join('');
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
            <strong style="font-size:0.98rem;color:var(--text-primary);">
              推奨バリアフリールート：${route.fromSpot.name} ➔ ${route.toSpot.name}
            </strong>
            <span class="badge-tag tag-ramp">✓ 国分寺崖線の急坂・階段を自動回避</span>
          </div>
          <div class="kpi-strip">
            <span class="kpi-pill">移動距離：約 ${route.distance.toLocaleString()} m</span>
            <span class="kpi-pill">通常徒歩：約 ${route.minWalk} 分</span>
            <span class="kpi-pill">ベビーカー・シニア・車いす目安：約 ${route.minGentle} 分</span>
          </div>
          <ol class="step-timeline">
            ${route.steps.map((st) => `<li>${st}</li>`).join('')}
          </ol>
        </div>
      `;
    }

    const hazardGrid = document.getElementById('road-points-grid');
    hazardGrid.innerHTML = ROAD_POINTS.map((rp) => `
      <div class="hazard-card" data-road-id="${rp.id}">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:0.4rem;">
          <span class="badge-tag tag-${rp.type}">${rp.typeLabel}</span>
          <span class="area-label-muted">${rp.areaLabel}</span>
        </div>
        <strong style="display:block;font-size:0.9rem;margin-bottom:0.3rem;">${rp.name}</strong>
        <p style="margin:0;font-size:0.8rem;color:var(--text-secondary);">${rp.detail}</p>
      </div>
    `).join('');

    hazardGrid.querySelectorAll('.hazard-card').forEach((card) => {
      card.addEventListener('click', () => {
        const rid = card.getAttribute('data-road-id');
        switchView('map');
        selectEntity('road', rid, true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // 紙マップ＆QRコード画面描画
  function renderPaperAndQR() {
    const input = document.getElementById('qr-base-url');
    if (!input.value) {
      const isPublicHttps = window.location.protocol === 'https:';
      const cleanUrl = window.location.href.split('?')[0].split('#')[0];
      input.value = (isPublicHttps && cleanUrl.length <= 95) ? cleanUrl : DEFAULT_PUBLIC_URL;
    }
    const base = input.value.trim() || DEFAULT_PUBLIC_URL;
    const joinChar = base.includes('?') ? '&' : '?';

    const qrItems = [
      {
        title: '① 広域総合マップ',
        caption: '尾山台〜等々力〜二子玉川・深沢',
        query: `${joinChar}mode=all&k=${QR_ACCESS_KEY}`,
        mode: 'all',
        large: false,
        color: '#0f172a'
      },
      {
        title: '② 子育て世帯モード',
        caption: '授乳室・おむつ台・平坦ルート',
        query: `${joinChar}mode=parenting&k=${QR_ACCESS_KEY}`,
        mode: 'parenting',
        large: false,
        color: '#be123c'
      },
      {
        title: '③ 高齢者モード（大文字）',
        caption: '休憩ベンチ・急坂回避・拡大文字',
        query: `${joinChar}mode=senior&large=1&k=${QR_ACCESS_KEY}`,
        mode: 'senior',
        large: true,
        color: '#047857'
      },
      {
        title: '④ バリアフリーモード',
        caption: 'スロープ・EV・多目的トイレ',
        query: `${joinChar}mode=disability&k=${QR_ACCESS_KEY}`,
        mode: 'disability',
        large: false,
        color: '#0369a1'
      }
    ];

    const grid = document.getElementById('qr-cards-grid');
    grid.innerHTML = qrItems.map((item, idx) => {
      const url = `${base}${item.query}`;
      const svg = window.QRGenerator.createQRSVG(url, { color: item.color, margin: 3 });
      return `
        <div class="qr-tile">
          <strong style="font-size:0.86rem;color:${item.color};">${item.title}</strong>
          <div class="qr-frame">${svg}</div>
          <span style="font-size:0.74rem;color:var(--text-muted);">${item.caption}</span>
          <button type="button" class="btn-outline no-print" style="min-height:32px;padding:0.2rem 0.65rem;font-size:0.74rem;" data-qr-idx="${idx}">
            このモードでプレビュー
          </button>
        </div>
      `;
    }).join('');

    grid.querySelectorAll('[data-qr-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = qrItems[Number(btn.getAttribute('data-qr-idx'))];
        state.persona = item.mode;
        if (item.large) {
          document.documentElement.classList.add('large-text');
          document.getElementById('btn-font-size').setAttribute('aria-pressed', 'true');
        }
        renderPersonaBar();
        renderDirectory();
        switchView('map');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const placementEl = document.getElementById('placement-spots-list');
    placementEl.innerHTML = SPOTS.filter((s) => s.paperMapPlacement)
      .map((s) => `<span class="spot-mini-pill">${s.markerGlyph} ${s.name}</span>`)
      .join('');
  }

  // ビュー切り替え
  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll('.view-panel').forEach((el) => {
      el.classList.toggle('active', el.id === `view-${viewName}`);
    });
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      const active = btn.getAttribute('data-view') === viewName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    const mapStage = document.getElementById('shared-map-stage');
    const slotHome = document.getElementById('map-slot-home');
    const slotRoute = document.getElementById('map-slot-route');

    if (viewName === 'route') {
      slotRoute.appendChild(mapStage);
      renderRoutePlanner();
    } else if (viewName === 'map') {
      slotHome.appendChild(mapStage);
    } else if (viewName === 'paper') {
      renderPaperAndQR();
    }

    if (map) {
      setTimeout(() => {
        map.invalidateSize();
        renderMapLayers();
      }, 60);
    }
  }

  function initEvents() {
    // 世代ピル切替
    document.querySelectorAll('.persona-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.persona = btn.getAttribute('data-mode');
        renderPersonaBar();
        renderMapLayers();
        renderDirectory();
      });
    });

    // エリアジャンプチップ（広域 / 尾山台 / 等々力 / 上野毛・二子玉川 / 九品仏・深沢）
    document.querySelectorAll('.area-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const areaKey = chip.getAttribute('data-area');
        state.area = areaKey;
        document.querySelectorAll('.area-chip').forEach((c) => {
          c.classList.toggle('active', c.getAttribute('data-area') === areaKey);
        });
        const cfg = AREAS[areaKey] || AREAS.all;
        if (map) {
          map.flyTo(cfg.center, cfg.zoom, { duration: 0.65 });
        }
        renderMapLayers();
        renderDirectory();
      });
    });

    // レイヤートグル
    document.querySelectorAll('.layer-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-layer');
        state.layers[key] = !state.layers[key];
        btn.classList.toggle('active', state.layers[key]);
        btn.setAttribute('aria-pressed', state.layers[key] ? 'true' : 'false');
        renderMapLayers();
      });
    });

    // 現在地ボタン（GPS）
    const gpsBtn = document.getElementById('btn-locate-me');
    if (gpsBtn) {
      gpsBtn.addEventListener('click', () => {
        if (!navigator.geolocation || !map) return;
        gpsBtn.textContent = '測位中...';
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            gpsBtn.textContent = '📍 現在地';
            const latlng = [pos.coords.latitude, pos.coords.longitude];
            if (userLocationMarker) map.removeLayer(userLocationMarker);
            userLocationMarker = L.circleMarker(latlng, {
              radius: 9,
              fillColor: '#2563eb',
              color: '#ffffff',
              weight: 3,
              fillOpacity: 0.95
            }).addTo(map).bindPopup('あなたの現在地').openPopup();
            map.flyTo(latlng, 16);
          },
          () => {
            gpsBtn.textContent = '📍 現在地';
            alert('現在地を取得できませんでした。端末の位置情報設定をご確認ください。');
          },
          { enableHighAccuracy: true, timeout: 8000 }
        );
      });
    }

    // 文字サイズ変更
    const fontBtn = document.getElementById('btn-font-size');
    fontBtn.addEventListener('click', () => {
      const large = document.documentElement.classList.toggle('large-text');
      fontBtn.setAttribute('aria-pressed', large ? 'true' : 'false');
    });

    // ヘッダーQRボタン
    document.getElementById('btn-open-qr').addEventListener('click', () => {
      switchView('paper');
    });

    // 下部ドックナビ
    document.querySelectorAll('.dock-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.getAttribute('data-view'));
      });
    });

    // 検索入力
    document.getElementById('spot-search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderDirectory();
    });

    // ルート検索操作
    document.getElementById('route-from-select').addEventListener('change', (e) => {
      state.routeFrom = e.target.value;
      renderRoutePlanner();
      renderMapLayers();
    });
    document.getElementById('route-to-select').addEventListener('change', (e) => {
      state.routeTo = e.target.value;
      renderRoutePlanner();
      renderMapLayers();
    });
    document.getElementById('btn-swap-route').addEventListener('click', () => {
      const tmp = state.routeFrom;
      state.routeFrom = state.routeTo;
      state.routeTo = tmp;
      renderRoutePlanner();
      renderMapLayers();
    });

    // QR URL変更＆印刷
    document.getElementById('qr-base-url').addEventListener('input', renderPaperAndQR);
    document.getElementById('btn-print-sheet').addEventListener('click', () => window.print());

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
    renderPersonaBar();
    initLeafletMap();
    renderInspector();
    renderDirectory();
    renderPaperAndQR();
    if (state.initialView && state.initialView !== 'map') {
      switchView(state.initialView);
    }
  });
})();
