/**
 * とどろき みんなにやさしい街マップ 〜等々力一丁目・周辺エリア〜
 * スマートフォン＆紙マップ連携プロトタイプ
 */
(function () {
  'use strict';

  // 1. 世代・対象別モード定義
  const PERSONAS = {
    all: {
      label: 'すべて表示',
      title: '子どもから高齢者まで、誰もが安心して暮らせる街マップ',
      summary: '等々力一丁目・周辺エリアの施設情報と、段差・坂道・スロープなどの道の状態をまとめて確認できます。',
      color: '#1d70b8'
    },
    parenting: {
      label: '子育て世帯',
      title: '👶 子育て世帯向け：ベビーカー移動・授乳室・遊び場ガイド',
      summary: '授乳室・おむつ交換台のある施設や親子の居場所、ベビーカーで段差を避けて通れるフラットな道を強調表示しています。',
      color: '#d6457a'
    },
    senior: {
      label: '高齢者',
      title: '🧓 高齢者向け：休憩ベンチ・緩やかな道・医療＆公共施設ガイド',
      summary: '途中にベンチやトイレがある休憩スポット、急な坂道を避けた歩きやすいルート、病院・図書館などを優先表示しています。右上の「文字を大きく」もご利用いただけます。',
      color: '#1f8a4c'
    },
    disability: {
      label: '障害のある方',
      title: '♿ 障害のある方向け：スロープ・車いす対応トイレ・段差回避ガイド',
      summary: '車いす対応（だれでも）トイレ、スロープ入口、エレベーター完備施設と、階段・段差・急坂の注意箇所をわかりやすく表示しています。',
      color: '#0d8a72'
    }
  };

  // 2. マップ上の施設データ（添付の紙マップ8施設に完全対応）
  const SPOTS = [
    {
      id: 'park-1chome',
      name: '等々力一丁目公園',
      shortSub: 'ベンチ・トイレあり',
      category: 'park',
      categoryLabel: '公園・休憩場所',
      icon: '🌳',
      x: 170,
      y: 255,
      nodeId: 'N_PARK1',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: '木陰のベンチと多目的トイレがあり、お散歩途中の休憩や子どもの外遊びにぴったりの地域公園です。',
      features: ['ベンチ多数', '多目的トイレ', 'スロープ入口', '遊具あり', '日陰スペース'],
      mobilityNote: '南東側入口は段差のない緩やかなスロープになっており、ベビーカー・車いす・シルバーカーのまま入園できます。',
      hours: '終日開放'
    },
    {
      id: 'babyroom',
      name: 'ベビールーム等々力',
      shortSub: '授乳室・おむつ交換台',
      category: 'parent',
      categoryLabel: '子育て支援',
      icon: '🍼',
      x: 325,
      y: 162,
      nodeId: 'N_BABY',
      personas: ['parenting'],
      paperMapPlacement: true,
      description: '授乳室・おむつ交換台・調乳用のお湯を備えた、赤ちゃん連れでのお出かけ時に頼れる立ち寄りスポットです。',
      features: ['個室授乳室', 'おむつ交換台', '調乳用温水器', 'ベビーカー入室可', '紙マップ配布あり'],
      mobilityNote: '前面道路は歩道が平坦で、入口は自動ドア（段差なし）のためベビーカーを押したままスムーズに入れます。',
      hours: '9:00〜17:00'
    },
    {
      id: 'jidokan',
      name: '等々力児童館',
      shortSub: '遊び場・交流の場',
      category: 'parent',
      categoryLabel: '子育て支援・交流',
      icon: '🎠',
      x: 545,
      y: 172,
      nodeId: 'N_JIDO',
      personas: ['parenting', 'senior'],
      paperMapPlacement: true,
      description: '乳幼児から小学生の遊び場としてはもちろん、地域の多世代交流イベントも開かれるあたたかい交流拠点です。',
      features: ['親子ひろば', '多世代交流イベント', 'おむつ交換・授乳可', 'ベビーカー置場', '紙マップ配布あり'],
      mobilityNote: '入口横にスロープと手すりがあり、中央通りの信号付き横断歩道から平坦な道でアクセスできます。',
      hours: '9:30〜18:00（月・祝休）'
    },
    {
      id: 'library',
      name: '尾山台図書館',
      shortSub: '学習・読書スペース',
      category: 'public',
      categoryLabel: '公共施設',
      icon: '📖',
      x: 345,
      y: 332,
      nodeId: 'N_LIB',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: true,
      description: '絵本コーナーから大活字本、静かな読書・学習スペースまで揃う地域の図書館。涼み処・休憩場所としても安心です。',
      features: ['エレベーター完備', '車いす対応トイレ', '大活字本・児童書', '休憩ソファ', '紙マップ配布拠点'],
      mobilityNote: 'エントランスはスロープ＋自動ドア。館内エレベーターと車いす対応トイレがあり、どなたでも安心して利用できます。',
      hours: '9:00〜19:00（月曜休館）'
    },
    {
      id: 'keikoku-park',
      name: '等々力渓谷公園',
      shortSub: 'ベンチ・車いす対応トイレ',
      category: 'park',
      categoryLabel: '公園・休憩場所',
      icon: '🌲',
      x: 706,
      y: 298,
      nodeId: 'N_KEIKOKU',
      personas: ['parenting', 'senior', 'disability'],
      paperMapPlacement: false,
      description: '豊かな緑と谷沢川のせせらぎを感じられる自然公園。地上広場にはベンチと車いす対応トイレが整備されています。',
      features: ['ベンチ・東屋', '車いす対応トイレ', '自然散策', '地上広場スロープ'],
      mobilityNote: '【ご注意】地上広場まではスロープでアクセス可能ですが、川沿いの渓谷遊歩道へ降りる箇所には階段・急坂があります。',
      hours: '終日開放'
    },
    {
      id: 'hospital',
      name: '玉川病院',
      shortSub: '車いす対応・医療機関',
      category: 'medical',
      categoryLabel: '医療・生活施設',
      icon: '🏥',
      x: 96,
      y: 426,
      nodeId: 'N_HOSP',
      personas: ['senior', 'disability', 'parenting'],
      paperMapPlacement: true,
      description: '地域の総合医療機関。車いす対応エントランスや思いやり乗降スペース、貸出用車いすがあり通院時も安心です。',
      features: ['車いす完全対応', '屋根付きスロープ', '貸出用車いす', '多目的トイレ', '紙マップ配布拠点'],
      mobilityNote: '北側の細い坂道を避け、中央通り・尾山台図書館前を経由するバリアフリー推奨ルートを通ると傾斜が緩やかで安心です。',
      hours: '外来 8:30〜17:00（救急対応あり）'
    },
    {
      id: 'hoikuen',
      name: '等々力保育園',
      shortSub: '保育施設・子育て相談',
      category: 'parent',
      categoryLabel: '子育て支援',
      icon: '🧒',
      x: 292,
      y: 478,
      nodeId: 'N_HOIKU',
      personas: ['parenting'],
      paperMapPlacement: true,
      description: '地域の認可保育施設。送迎時にベビーカーがすれ違いやすい歩道ルートに面しており、地域の子育て情報も掲示しています。',
      features: ['地域子育て掲示板', 'ベビーカー送迎対応', '紙マップ配布あり'],
      mobilityNote: '園の前の通りは段差が少なく見通しの良い平坦ルートです。',
      hours: '7:15〜19:15（日曜休）'
    },
    {
      id: 'odekake-heart',
      name: 'おでかけひろば はぁと',
      shortSub: '親子の居場所',
      category: 'parent',
      categoryLabel: '子育て支援',
      icon: '💗',
      x: 562,
      y: 482,
      nodeId: 'N_HEART',
      personas: ['parenting'],
      paperMapPlacement: true,
      description: '乳幼児と保護者が気軽に立ち寄ってホッと一息つける親子の居場所。スタッフに子育てのちょっとした相談もできます。',
      features: ['授乳・おむつ替え可', '子育て相談スタッフ', 'おもちゃ・絵本', 'ベビーカー置場', '紙マップ配布拠点'],
      mobilityNote: '中央通りの南側交差点からフラットな歩道で到着できます。入口にベビーカー置き場とサポート案内があります。',
      hours: '10:00〜16:00'
    }
  ];

  // 3. 道の安心・注意ポイント（段差・坂道・スロープ・休憩ベンチ）
  const ROAD_POINTS = [
    {
      id: 'ramp-park1',
      name: '一丁目公園 緩やかスロープ入口',
      type: 'ramp',
      typeLabel: 'スロープ（安心）',
      badgeText: 'スロープ',
      icon: '♿',
      x: 238,
      y: 282,
      personas: ['parenting', 'senior', 'disability'],
      detail: '歩道との段差が0cmに解消された幅広スロープです。ベビーカーや車いす、シルバーカーでも安心して入園できます。'
    },
    {
      id: 'ramp-lib',
      name: '尾山台図書館 フラットスロープ',
      type: 'ramp',
      typeLabel: 'スロープ・自動ドア',
      badgeText: 'スロープ',
      icon: '♿',
      x: 392,
      y: 356,
      personas: ['parenting', 'senior', 'disability'],
      detail: '手すり付きスロープと自動ドアが連続しており、雨の日でも滑りにくい舗装になっています。'
    },
    {
      id: 'ramp-hosp',
      name: '玉川病院 屋根付き乗降スロープ',
      type: 'ramp',
      typeLabel: 'スロープ・手すり',
      badgeText: 'スロープ',
      icon: '♿',
      x: 172,
      y: 432,
      personas: ['senior', 'disability', 'parenting'],
      detail: '正面玄関前に手すり付きスロープと屋根付きの乗降スペースがあり、車いす貸出にも対応しています。'
    },
    {
      id: 'slope-west',
      name: '病院北側 やや急な坂道（勾配 約8%）',
      type: 'slope',
      typeLabel: '坂道注意（迂回推奨）',
      badgeText: '坂道注意',
      icon: '⚠️',
      x: 146,
      y: 320,
      personas: ['senior', 'disability', 'parenting'],
      detail: '勾配約8%の坂道です。車いす・シルバーカー・ベビーカーの方は、東側（尾山台図書館前）のバリアフリー推奨ルートへの迂回がおすすめです。'
    },
    {
      id: 'slope-keikoku',
      name: '渓谷西アプローチ 緩やかな坂道（勾配 約6%）',
      type: 'slope',
      typeLabel: '坂道注意',
      badgeText: '坂道',
      icon: '⚠️',
      x: 588,
      y: 248,
      personas: ['senior', 'disability'],
      detail: '谷沢川に向かって緩やかに下る坂道です。お帰りは上り坂になるため、手前の木陰ベンチで一休みすると安心です。'
    },
    {
      id: 'step-keikoku',
      name: '等々力渓谷 遊歩道下り階段',
      type: 'step',
      typeLabel: '段差・階段あり',
      badgeText: '階段注意',
      icon: '🪜',
      x: 702,
      y: 368,
      personas: ['parenting', 'senior', 'disability'],
      detail: '渓谷の川辺へ降りる箇所は石段・階段になっています。車いす・ベビーカーの方は無理をせず、地上広場エリアでお楽しみください。'
    },
    {
      id: 'step-east',
      name: '東側旧歩道 縁石段差（約3cm）・狭幅員',
      type: 'step',
      typeLabel: '段差・狭幅員注意',
      badgeText: '段差注意',
      icon: '⚠️',
      x: 618,
      y: 392,
      personas: ['disability', 'parenting', 'senior'],
      detail: '歩道幅がやや狭く約3cmの縁石段差があります。西側の中央通り（バリアフリー推奨ルート）を通ると段差なく移動できます。'
    },
    {
      id: 'rest-signal',
      name: '中央通り 音響信号＆木陰ベンチ',
      type: 'ramp',
      typeLabel: '安心横断・休憩ベンチ',
      badgeText: 'ベンチ・音響信号',
      icon: '🪑',
      x: 452,
      y: 295,
      personas: ['senior', 'disability', 'parenting'],
      detail: '青信号の時間がゆとりある設定で音響信号も設置。すぐそばの並木に休憩用ベンチがあり安心です。'
    }
  ];

  // 4. バリアフリー経路ネットワーク（ノード＆エッジ：段差・急坂ペナルティ付き）
  const GRAPH_NODES = {
    N_PARK1: { x: 235, y: 280, label: '等々力一丁目公園スロープ口' },
    N_BABY: { x: 325, y: 192, label: 'ベビールーム等々力前' },
    N_JIDO: { x: 545, y: 205, label: '等々力児童館前' },
    N_LIB: { x: 390, y: 362, label: '尾山台図書館前' },
    N_KEIKOKU: { x: 655, y: 298, label: '等々力渓谷公園（地上広場口）' },
    N_HOSP: { x: 155, y: 420, label: '玉川病院スロープ口' },
    N_HOIKU: { x: 288, y: 425, label: '等々力保育園前' },
    N_HEART: { x: 535, y: 445, label: 'おでかけひろば はぁと前' },

    // 交差点ノード
    J_NW: { x: 265, y: 185, label: '一丁目公園北交差点' },
    J_NC: { x: 458, y: 198, label: '中央通り北交差点（信号あり）' },
    J_NE: { x: 602, y: 210, label: '児童館東交差点' },
    J_CW: { x: 220, y: 345, label: '公園南交差点' },
    J_CC: { x: 445, y: 372, label: '中央通り図書館前交差点（音響信号）' },
    J_CE: { x: 585, y: 385, label: '渓谷西交差点' },
    J_SC: { x: 435, y: 442, label: '中央通り南交差点（信号あり）' }
  };

  // dist: 実距離目安(m), safeCost: バリアフリー優先コスト（急坂・段差ルートは高コストにして自動回避）
  const GRAPH_EDGES = [
    { from: 'N_PARK1', to: 'J_NW', dist: 95, safe: true, note: '公園沿いの平坦な並木道' },
    { from: 'J_NW', to: 'N_BABY', dist: 75, safe: true, note: '段差のない広めの歩道' },
    { from: 'N_BABY', to: 'J_NC', dist: 120, safe: true, note: '見通しの良い平坦ルート' },
    { from: 'J_NC', to: 'N_JIDO', dist: 85, safe: true, note: '信号付き横断歩道とスロープ歩道' },
    { from: 'N_JIDO', to: 'J_NE', dist: 65, safe: true, note: '児童館前の平坦歩道' },
    { from: 'J_NE', to: 'N_KEIKOKU', dist: 110, safe: true, note: '緩やかな並木アプローチ（スロープ対応）' },
    { from: 'N_PARK1', to: 'J_CW', dist: 70, safe: true, note: '一丁目公園南スロープ前の平坦路' },
    { from: 'J_CW', to: 'N_LIB', dist: 150, safe: true, note: 'ベンチのある平坦な通り' },
    { from: 'N_LIB', to: 'J_CC', dist: 60, safe: true, note: '図書館スロープ前の広い歩道' },
    { from: 'J_NC', to: 'J_CC', dist: 165, safe: true, note: '中央通りバリアフリー歩道（途中に木陰ベンチ・音響信号）' },
    { from: 'J_CC', to: 'J_CE', dist: 130, safe: true, note: '信号付き横断歩道から東へ向かう歩道' },
    { from: 'J_CE', to: 'N_KEIKOKU', dist: 115, safe: true, note: '地上広場スロープ入口へ続く道' },
    { from: 'J_CW', to: 'N_HOIKU', dist: 105, safe: true, note: '段差の少ない住宅街フラットルート' },
    { from: 'N_HOIKU', to: 'N_HOSP', dist: 125, safe: true, note: '玉川病院正面スロープへ続く緩やかな道' },
    { from: 'N_HOIKU', to: 'J_SC', dist: 135, safe: true, note: '保育園前の平坦で明るい歩道' },
    { from: 'J_CC', to: 'J_SC', dist: 85, safe: true, note: '中央通りの広いフラット歩道' },
    { from: 'J_SC', to: 'N_HEART', dist: 95, safe: true, note: '親子の居場所へ続く段差なし歩道' },

    // 注意区間（バリアフリー検索では自動回避されるエッジ）
    { from: 'J_CW', to: 'N_HOSP', dist: 110, safe: false, caution: '勾配約8%の坂道区間' },
    { from: 'J_CE', to: 'N_HEART', dist: 95, safe: false, caution: '縁石段差（約3cm）・歩道幅が狭い区間' }
  ];

  // QRコード専用アクセスキー（公開サーバー上では、このキーを含むQRコード経由の端末のみロック解除）
  const QR_ACCESS_KEY = 'tdrk2026';

  // 状態管理
  const state = {
    activeView: 'map', // 'map' | 'route' | 'paper'
    persona: 'all',
    selectedItemId: 'library',
    selectedItemType: 'spot', // 'spot' | 'road'
    searchQuery: '',
    zoom: 1,
    layers: {
      safeRoutes: true,
      cautions: true,
      ramps: true
    },
    routeFrom: 'library',
    routeTo: 'hospital'
  };

  // URLクエリパラメータからの初期状態復元（紙マップのQRコード読み取り連携！）
  function applyURLParams() {
    const params = new URLSearchParams(window.location.search);

    // QRコード専用キーの検証・記憶（一度QRで開いたスマホはホーム画面アプリ化後も利用可能）
    const keyParam = params.get('k');
    if (keyParam === QR_ACCESS_KEY) {
      try { localStorage.setItem('todoroki_qr_unlocked', '1'); } catch (_) {}
    }

    const host = window.location.hostname;
    const isLocalEnv =
      window.location.protocol === 'file:' ||
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('192.168.') ||
      host.startsWith('10.') ||
      host.endsWith('.local');

    let isUnlocked = isLocalEnv || keyParam === QR_ACCESS_KEY;
    if (!isUnlocked) {
      try {
        isUnlocked = localStorage.getItem('todoroki_qr_unlocked') === '1';
      } catch (_) {}
    }

    const gateEl = document.getElementById('qr-gate-overlay');
    if (gateEl && !isUnlocked) {
      gateEl.classList.add('locked');
    }

    const mode = params.get('mode');
    if (mode && PERSONAS[mode]) {
      state.persona = mode;
    }
    if (params.get('large') === '1') {
      document.documentElement.classList.add('large-text');
      const btn = document.getElementById('btn-font-size');
      if (btn) btn.setAttribute('aria-pressed', 'true');
    }
    const spotParam = params.get('spot');
    if (spotParam && SPOTS.some((s) => s.id === spotParam)) {
      state.selectedItemId = spotParam;
      state.selectedItemType = 'spot';
    }
    const viewParam = params.get('view');
    if (viewParam === 'paper' || viewParam === 'route' || viewParam === 'map') {
      state.initialView = viewParam;
    }
  }

  // Dijkstra法による安心バリアフリールート探索
  function findSafeRoute(fromSpotId, toSpotId) {
    const fromSpot = SPOTS.find((s) => s.id === fromSpotId);
    const toSpot = SPOTS.find((s) => s.id === toSpotId);
    if (!fromSpot || !toSpot) return null;
    if (fromSpot.id === toSpot.id) {
      return {
        fromSpot,
        toSpot,
        distance: 0,
        minutesWalk: 0,
        minutesSlow: 0,
        points: [[fromSpot.x, fromSpot.y]],
        steps: ['出発地と目的地が同じ施設です。'],
        avoidedCautions: []
      };
    }

    const start = fromSpot.nodeId;
    const goal = toSpot.nodeId;
    const adj = {};
    Object.keys(GRAPH_NODES).forEach((k) => { adj[k] = []; });

    GRAPH_EDGES.forEach((e) => {
      const weight = e.safe ? e.dist : e.dist * 6; // 段差・急坂区間を大きくペナルティ付けして回避
      adj[e.from].push({ to: e.to, weight, edge: e });
      adj[e.to].push({ to: e.from, weight, edge: e });
    });

    const distMap = {};
    const prevMap = {};
    const prevEdge = {};
    const visited = new Set();
    Object.keys(GRAPH_NODES).forEach((k) => { distMap[k] = Infinity; });
    distMap[start] = 0;

    while (true) {
      let u = null;
      let best = Infinity;
      for (const k of Object.keys(GRAPH_NODES)) {
        if (!visited.has(k) && distMap[k] < best) {
          best = distMap[k];
          u = k;
        }
      }
      if (!u || u === goal) break;
      visited.add(u);
      for (const nb of adj[u]) {
        const alt = distMap[u] + nb.weight;
        if (alt < distMap[nb.to]) {
          distMap[nb.to] = alt;
          prevMap[nb.to] = u;
          prevEdge[nb.to] = nb.edge;
        }
      }
    }

    const nodeSeq = [];
    const edgeSeq = [];
    let cur = goal;
    while (cur) {
      nodeSeq.unshift(cur);
      if (prevEdge[cur]) edgeSeq.unshift(prevEdge[cur]);
      cur = prevMap[cur];
    }

    const totalDist = edgeSeq.reduce((acc, e) => acc + e.dist, 0);
    const points = [
      [fromSpot.x, fromSpot.y],
      ...nodeSeq.map((nid) => [GRAPH_NODES[nid].x, GRAPH_NODES[nid].y]),
      [toSpot.x, toSpot.y]
    ];

    const steps = [
      `【出発】${fromSpot.name}（${fromSpot.shortSub}）からスタート`
    ];
    edgeSeq.forEach((e, idx) => {
      const targetNode = GRAPH_NODES[nodeSeq[idx + 1]];
      steps.push(`${e.note}（約${e.dist}m）を進み、${targetNode.label}へ`);
    });
    steps.push(`【到着】${toSpot.name}に到着！（${toSpot.mobilityNote}）`);

    return {
      fromSpot,
      toSpot,
      distance: totalDist,
      minutesWalk: Math.max(1, Math.round(totalDist / 65)),
      minutesSlow: Math.max(2, Math.round(totalDist / 45)), // ベビーカー・高齢者・車いす目安
      points,
      steps
    };
  }

  // SVGマップ上にバリアフリー推奨網・施設ピン・道路状況マーカーを描画
  function renderMapSVG() {
    const safeEdgesGroup = document.getElementById('svg-safe-network');
    const cautionGroup = document.getElementById('svg-road-cautions');
    const rampGroup = document.getElementById('svg-road-ramps');
    const activeRouteGroup = document.getElementById('svg-active-route');
    const spotsGroup = document.getElementById('svg-spots');

    // 1) おすすめバリアフリールート網（オレンジ点線）
    safeEdgesGroup.innerHTML = '';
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
          line.setAttribute('stroke-width', '4');
          line.setAttribute('stroke-dasharray', '7 6');
          line.setAttribute('stroke-linecap', 'round');
          line.setAttribute('opacity', '0.85');
        } else if (state.layers.cautions) {
          line.setAttribute('stroke', '#dc2626');
          line.setAttribute('stroke-width', '3.5');
          line.setAttribute('stroke-dasharray', '3 6');
          line.setAttribute('opacity', '0.65');
        } else {
          return;
        }
        safeEdgesGroup.appendChild(line);
      });
    }

    // 2) 選択中の安心ルートハイライト描画
    activeRouteGroup.innerHTML = '';
    const route = findSafeRoute(state.routeFrom, state.routeTo);
    if (route && route.points.length > 1 && state.activeView === 'route') {
      const pts = route.points.map((p) => p.join(',')).join(' ');
      const glow = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      glow.setAttribute('points', pts);
      glow.setAttribute('fill', 'none');
      glow.setAttribute('stroke', '#fed7aa');
      glow.setAttribute('stroke-width', '13');
      glow.setAttribute('stroke-linecap', 'round');
      glow.setAttribute('stroke-linejoin', 'round');

      const anim = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      anim.setAttribute('points', pts);
      anim.setAttribute('fill', 'none');
      anim.setAttribute('stroke', '#ea580c');
      anim.setAttribute('stroke-width', '6');
      anim.setAttribute('stroke-dasharray', '10 8');
      anim.setAttribute('stroke-linecap', 'round');
      anim.setAttribute('stroke-linejoin', 'round');
      anim.setAttribute('class', 'active-route-line');

      activeRouteGroup.appendChild(glow);
      activeRouteGroup.appendChild(anim);
    }

    // 3) 段差・坂道・スロープマーカー描画
    cautionGroup.innerHTML = '';
    rampGroup.innerHTML = '';
    ROAD_POINTS.forEach((rp) => {
      const isRamp = rp.type === 'ramp';
      if (isRamp && !state.layers.ramps) return;
      if (!isRamp && !state.layers.cautions) return;

      const matchesPersona = state.persona === 'all' || rp.personas.includes(state.persona);
      const isSelected = state.selectedItemType === 'road' && state.selectedItemId === rp.id;

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', `road-node${matchesPersona ? '' : ' dimmed'}${isSelected ? ' selected' : ''}`);
      g.setAttribute('transform', `translate(${rp.x}, ${rp.y})`);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `${rp.name}: ${rp.typeLabel}`);

      const fill = rp.type === 'ramp' ? '#0d8a72' : rp.type === 'slope' ? '#d97706' : '#dc2626';
      g.innerHTML = `
        <circle class="road-ring" r="15" fill="${fill}" stroke="#ffffff" stroke-width="2.5"/>
        <text y="5" text-anchor="middle" font-size="13">${rp.icon}</text>
        <rect x="-34" y="17" width="68" height="17" rx="6" fill="#ffffff" stroke="${fill}" stroke-width="1.2" opacity="0.96"/>
        <text y="29" text-anchor="middle" font-size="9.5" font-weight="800" fill="${fill}">${rp.badgeText}</text>
      `;

      g.addEventListener('click', () => selectItem('road', rp.id));
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectItem('road', rp.id);
        }
      });

      if (isRamp) {
        rampGroup.appendChild(g);
      } else {
        cautionGroup.appendChild(g);
      }
    });

    // 4) 8つの地域施設ピン＆吹き出しラベル描画
    spotsGroup.innerHTML = '';
    const catColors = {
      park: { main: '#1f8a4c', bg: '#f0fdf4' },
      parent: { main: '#d6457a', bg: '#fdf2f8' },
      medical: { main: '#1967b2', bg: '#eff6ff' },
      public: { main: '#6347b5', bg: '#f5f3ff' }
    };

    SPOTS.forEach((spot) => {
      const matchesPersona = state.persona === 'all' || spot.personas.includes(state.persona);
      const isSelected = state.selectedItemType === 'spot' && state.selectedItemId === spot.id;
      const col = catColors[spot.category] || catColors.public;

      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('class', `spot-node${matchesPersona ? '' : ' dimmed'}${isSelected ? ' selected' : ''}`);
      g.setAttribute('transform', `translate(${spot.x}, ${spot.y})`);
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `${spot.name}（${spot.shortSub}）`);

      const boxW = Math.max(122, spot.name.length * 13 + 30);
      const halfW = boxW / 2;

      g.innerHTML = `
        <rect class="spot-ring" x="${-halfW}" y="-46" width="${boxW}" height="36" rx="11"
          fill="${col.bg}" stroke="${col.main}" stroke-width="${isSelected ? 3.2 : 2}"/>
        <text x="0" y="-30" text-anchor="middle" font-size="12" font-weight="800" fill="#111827">${spot.icon} ${spot.name}</text>
        <text x="0" y="-16" text-anchor="middle" font-size="9.5" font-weight="700" fill="${col.main}">（${spot.shortSub}）</text>
        <circle cx="0" cy="0" r="9.5" fill="${col.main}" stroke="#ffffff" stroke-width="2.5"/>
      `;

      g.addEventListener('click', () => selectItem('spot', spot.id));
      g.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectItem('spot', spot.id);
        }
      });

      spotsGroup.appendChild(g);
    });
  }

  function selectItem(type, id) {
    state.selectedItemType = type;
    state.selectedItemId = id;
    renderMapSVG();
    renderDetailCard();
    renderSpotList();
  }

  // 選択中スポットまたは道路ポイントの詳細表示
  function renderDetailCard() {
    const container = document.getElementById('detail-card-container');
    if (state.selectedItemType === 'spot') {
      const spot = SPOTS.find((s) => s.id === state.selectedItemId) || SPOTS[0];
      const catClass = `cat-${spot.category}`;
      const tagsHtml = spot.features.map((f) => `<span class="feature-tag">✓ ${f}</span>`).join('');

      container.innerHTML = `
        <div class="detail-badge-row">
          <span class="cat-pill ${catClass}">${spot.icon} ${spot.categoryLabel}</span>
          <span style="font-size:0.76rem;color:var(--text-sub);font-weight:700;">🕒 ${spot.hours}</span>
        </div>
        <h3 class="detail-title">${spot.name}</h3>
        <p class="detail-desc">${spot.description}</p>
        <div class="feature-tags">${tagsHtml}</div>
        <div class="mobility-note-box">
          <strong>🛣️ 道の安心ポイント：</strong><br>${spot.mobilityNote}
        </div>
        <div class="detail-actions">
          <button type="button" class="btn-primary" id="btn-route-to-here">🧭 ここへの安心ルートを見る</button>
          <button type="button" class="btn-secondary" id="btn-route-from-here">出発地に設定</button>
        </div>
      `;

      document.getElementById('btn-route-to-here').addEventListener('click', () => {
        state.routeTo = spot.id;
        if (state.routeFrom === spot.id) {
          state.routeFrom = spot.id === 'library' ? 'park-1chome' : 'library';
        }
        switchView('route');
      });

      document.getElementById('btn-route-from-here').addEventListener('click', () => {
        state.routeFrom = spot.id;
        if (state.routeTo === spot.id) {
          state.routeTo = spot.id === 'hospital' ? 'library' : 'hospital';
        }
        switchView('route');
      });
    } else {
      const rp = ROAD_POINTS.find((r) => r.id === state.selectedItemId) || ROAD_POINTS[0];
      const catClass = `cat-${rp.type}`;
      container.innerHTML = `
        <div class="detail-badge-row">
          <span class="cat-pill ${catClass}">${rp.icon} ${rp.typeLabel}</span>
          <span style="font-size:0.76rem;color:var(--text-sub);font-weight:700;">移動サポート情報</span>
        </div>
        <h3 class="detail-title">${rp.name}</h3>
        <div class="mobility-note-box" style="margin-top:0.5rem;">
          ${rp.detail}
        </div>
        <p style="font-size:0.8rem;color:var(--text-sub);margin:0;">
          💡 「安心ルート検索」を使うと、急な坂道や段差のある箇所を自動で避けたルートを確認できます。
        </p>
      `;
    }
  }

  // 世代フィルタ＆キーワード検索に対応した施設・道情報リスト描画
  function renderSpotList() {
    const listEl = document.getElementById('spot-list');
    const countEl = document.getElementById('spot-count-badge');
    const q = state.searchQuery.trim().toLowerCase();

    const filteredSpots = SPOTS.filter((s) => {
      const personaMatch = state.persona === 'all' || s.personas.includes(state.persona);
      const queryMatch = !q ||
        s.name.toLowerCase().includes(q) ||
        s.shortSub.toLowerCase().includes(q) ||
        s.features.some((f) => f.toLowerCase().includes(q)) ||
        s.description.toLowerCase().includes(q);
      return personaMatch && queryMatch;
    });

    countEl.textContent = `${filteredSpots.length}件の施設`;

    if (filteredSpots.length === 0) {
      listEl.innerHTML = `<p style="font-size:0.86rem;color:var(--text-sub);padding:0.5rem;">該当する施設が見つかりませんでした。検索語や世代モードを変更してお試しください。</p>`;
      return;
    }

    const bgMap = {
      park: '#e7f6ed',
      parent: '#fcebf2',
      medical: '#e6f0fa',
      public: '#efeafa'
    };

    listEl.innerHTML = filteredSpots.map((s) => {
      const active = state.selectedItemType === 'spot' && state.selectedItemId === s.id;
      return `
        <button type="button" class="spot-list-item${active ? ' active' : ''}" data-spot-id="${s.id}">
          <span class="spot-icon-circle" style="background:${bgMap[s.category] || '#f3f4f6'}">${s.icon}</span>
          <div class="spot-item-body">
            <p class="spot-item-title">${s.name}</p>
            <p class="spot-item-sub">${s.shortSub} ・ ${s.features.slice(0, 3).join(' / ')}</p>
          </div>
        </button>
      `;
    }).join('');

    listEl.querySelectorAll('.spot-list-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectItem('spot', btn.getAttribute('data-spot-id'));
      });
    });
  }

  // 世代別バナー更新
  function renderPersonaBanner() {
    const info = PERSONAS[state.persona] || PERSONAS.all;
    const banner = document.getElementById('persona-banner');
    banner.style.borderLeftColor = info.color;
    banner.innerHTML = `
      <div>
        <strong>${info.title}</strong>
        <span>${info.summary}</span>
      </div>
    `;

    document.querySelectorAll('.persona-btn').forEach((btn) => {
      const active = btn.getAttribute('data-mode') === state.persona;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  // 安心ルート検索パネルの描画
  function renderRoutePlanner() {
    const fromSel = document.getElementById('route-from-select');
    const toSel = document.getElementById('route-to-select');
    if (fromSel.options.length === 0) {
      const opts = SPOTS.map((s) => `<option value="${s.id}">${s.icon} ${s.name}（${s.shortSub}）</option>`).join('');
      fromSel.innerHTML = opts;
      toSel.innerHTML = opts;
    }
    fromSel.value = state.routeFrom;
    toSel.value = state.routeTo;

    const route = findSafeRoute(state.routeFrom, state.routeTo);
    const resBox = document.getElementById('route-result-container');
    if (!route) return;

    resBox.innerHTML = `
      <div class="route-result-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.4rem;">
          <strong style="font-size:1rem;color:#9a3412;">🧡 おすすめバリアフリールート：${route.fromSpot.name} ➔ ${route.toSpot.name}</strong>
          <span class="cat-pill cat-ramp">✓ 急坂・段差を自動回避</span>
        </div>
        <div class="route-metrics">
          <span class="metric-chip">📏 距離：約 ${route.distance} m</span>
          <span class="metric-chip">🚶 徒歩目安：約 ${route.minutesWalk} 分</span>
          <span class="metric-chip">👶♿ ゆっくり移動：約 ${route.minutesSlow} 分</span>
        </div>
        <ol class="route-steps">
          ${route.steps.map((st) => `<li>${st}</li>`).join('')}
        </ol>
      </div>
    `;

    // 道路状況カード一覧も描画
    const roadGrid = document.getElementById('road-points-grid');
    roadGrid.innerHTML = ROAD_POINTS.map((rp) => `
      <div class="road-point-card" data-road-id="${rp.id}">
        <div style="display:flex;align-items:center;gap:0.4rem;margin-bottom:0.35rem;">
          <span class="cat-pill cat-${rp.type}">${rp.icon} ${rp.typeLabel}</span>
        </div>
        <strong style="display:block;font-size:0.92rem;margin-bottom:0.25rem;">${rp.name}</strong>
        <p style="margin:0;font-size:0.8rem;color:var(--text-sub);">${rp.detail}</p>
      </div>
    `).join('');

    roadGrid.querySelectorAll('.road-point-card').forEach((card) => {
      card.addEventListener('click', () => {
        const rid = card.getAttribute('data-road-id');
        switchView('map');
        selectItem('road', rid);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  // 紙マップ＆QRコード連携セクションの描画
  function renderPaperAndQR() {
    const input = document.getElementById('qr-base-url');
    if (!input.value) {
      const isPublicHttps = window.location.protocol === 'https:';
      const cleanUrl = window.location.href.split('?')[0].split('#')[0];
      input.value = (isPublicHttps && cleanUrl.length <= 95)
        ? cleanUrl
        : 'https://sekiya123.github.io/pbl-map-mzq460/';
    }
    const base = input.value.trim() || 'https://todoroki-map.example.jp/';
    const joinChar = base.includes('?') ? '&' : '?';

    const qrItems = [
      {
        title: '① 総合デジタルマップ',
        caption: 'すべての施設・バリアフリー道を表示',
        query: `${joinChar}mode=all&k=${QR_ACCESS_KEY}`,
        mode: 'all',
        large: false,
        color: '#164e87'
      },
      {
        title: '② 子育て世帯向けQR',
        caption: '授乳室・おむつ台・ベビーカー道',
        query: `${joinChar}mode=parenting&k=${QR_ACCESS_KEY}`,
        mode: 'parenting',
        large: false,
        color: '#b83265'
      },
      {
        title: '③ 高齢者向け（大文字）QR',
        caption: 'ベンチ・休憩所・大きな文字で表示',
        query: `${joinChar}mode=senior&large=1&k=${QR_ACCESS_KEY}`,
        mode: 'senior',
        large: true,
        color: '#166534'
      },
      {
        title: '④ 車いす・障害のある方向けQR',
        caption: 'スロープ・多目的トイレ・段差回避',
        query: `${joinChar}mode=disability&k=${QR_ACCESS_KEY}`,
        mode: 'disability',
        large: false,
        color: '#0f766e'
      }
    ];

    const grid = document.getElementById('qr-cards-grid');
    grid.innerHTML = qrItems.map((item, idx) => {
      const targetUrl = `${base}${item.query}`;
      const svg = window.QRGenerator.createQRSVG(targetUrl, { color: item.color, margin: 3 });
      return `
        <div class="qr-item-card">
          <p class="qr-item-title" style="color:${item.color}">${item.title}</p>
          <div class="qr-svg-box">${svg}</div>
          <p class="qr-item-caption">${item.caption}</p>
          <button type="button" class="btn-secondary no-print" style="min-height:34px;padding:0.25rem 0.65rem;font-size:0.76rem;" data-qr-idx="${idx}">
            スマホ画面を試す ➔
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
        renderPersonaBanner();
        renderMapSVG();
        renderSpotList();
        switchView('map');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    // 紙マップ設置施設バッジ描画
    const placementEl = document.getElementById('placement-spots-list');
    placementEl.innerHTML = SPOTS.filter((s) => s.paperMapPlacement)
      .map((s) => `<span class="placement-badge">${s.icon} ${s.name}</span>`)
      .join('');
  }

  // ビュー切り替え（スマホマップ / 安心ルート検索 / 紙マップ＆QR）
  function switchView(viewName) {
    state.activeView = viewName;
    document.querySelectorAll('.view-panel').forEach((el) => {
      el.classList.toggle('active', el.id === `view-${viewName}`);
    });
    document.querySelectorAll('.nav-tab-btn').forEach((btn) => {
      const active = btn.getAttribute('data-view') === viewName;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    // ルート検索画面でも同じインタラクティブマップを上部に共有表示できるようマウント移動
    const mapCard = document.getElementById('shared-map-card');
    const slotMap = document.getElementById('map-slot-home');
    const slotRoute = document.getElementById('map-slot-route');
    if (viewName === 'route') {
      slotRoute.appendChild(mapCard);
      renderRoutePlanner();
    } else if (viewName === 'map') {
      slotMap.appendChild(mapCard);
    } else if (viewName === 'paper') {
      renderPaperAndQR();
    }
    renderMapSVG();
  }

  // イベント初期化
  function initEvents() {
    // 世代タブ切り替え
    document.querySelectorAll('.persona-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.persona = btn.getAttribute('data-mode');
        renderPersonaBanner();
        renderMapSVG();
        renderSpotList();
      });
    });

    // 文字サイズ切り替え（高齢者・弱視の方への配慮）
    const fontBtn = document.getElementById('btn-font-size');
    fontBtn.addEventListener('click', () => {
      const isLarge = document.documentElement.classList.toggle('large-text');
      fontBtn.setAttribute('aria-pressed', isLarge ? 'true' : 'false');
    });

    // ヘッダーQRボタン
    document.getElementById('btn-open-qr').addEventListener('click', () => {
      switchView('paper');
    });

    // 下部ナビゲーション切り替え
    document.querySelectorAll('.nav-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.getAttribute('data-view'));
      });
    });

    // マップレイヤートグル
    document.querySelectorAll('.chip-toggle').forEach((chip) => {
      chip.addEventListener('click', () => {
        const layer = chip.getAttribute('data-layer');
        state.layers[layer] = !state.layers[layer];
        chip.classList.toggle('active', state.layers[layer]);
        chip.setAttribute('aria-pressed', state.layers[layer] ? 'true' : 'false');
        renderMapSVG();
      });
    });

    // マップ拡大・縮小
    const svgEl = document.getElementById('todoroki-svg');
    const applyZoom = () => {
      svgEl.style.transform = `scale(${state.zoom})`;
    };
    document.getElementById('zoom-in').addEventListener('click', () => {
      state.zoom = Math.min(1.6, +(state.zoom + 0.2).toFixed(1));
      applyZoom();
    });
    document.getElementById('zoom-out').addEventListener('click', () => {
      state.zoom = Math.max(1.0, +(state.zoom - 0.2).toFixed(1));
      applyZoom();
    });
    document.getElementById('zoom-reset').addEventListener('click', () => {
      state.zoom = 1.0;
      applyZoom();
    });

    // 検索ボックス
    document.getElementById('spot-search-input').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderSpotList();
    });

    // ルート検索フォーム変更
    document.getElementById('route-from-select').addEventListener('change', (e) => {
      state.routeFrom = e.target.value;
      renderRoutePlanner();
      renderMapSVG();
    });
    document.getElementById('route-to-select').addEventListener('change', (e) => {
      state.routeTo = e.target.value;
      renderRoutePlanner();
      renderMapSVG();
    });
    document.getElementById('btn-swap-route').addEventListener('click', () => {
      const tmp = state.routeFrom;
      state.routeFrom = state.routeTo;
      state.routeTo = tmp;
      renderRoutePlanner();
      renderMapSVG();
    });

    // QRコードURL更新＆印刷
    document.getElementById('qr-base-url').addEventListener('input', () => {
      renderPaperAndQR();
    });
    document.getElementById('btn-print-sheet').addEventListener('click', () => {
      window.print();
    });

    // QRアクセスゲート手動解除フォーム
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
    renderPersonaBanner();
    renderMapSVG();
    renderDetailCard();
    renderSpotList();
    renderPaperAndQR();
    if (state.initialView && state.initialView !== 'map') {
      switchView(state.initialView);
    }
  });
})();
