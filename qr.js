/**
 * 軽量・オフライン対応 SVG QRコード生成モジュール (ISO/IEC 18004 Byte Mode, ECC Level L, V1-V6)
 * 外部API不要でスマートフォンのカメラで実際に読み取れるQRコードを生成します。
 */
(function (global) {
  'use strict';

  // Version 1..6 (ECC Level L) パラメータ
  const VERSIONS = [
    null,
    { v: 1, size: 21, total: 26, data: 19, ecPerBlock: 7, blocks: 1, align: false },
    { v: 2, size: 25, total: 44, data: 34, ecPerBlock: 10, blocks: 1, align: true },
    { v: 3, size: 29, total: 70, data: 55, ecPerBlock: 15, blocks: 1, align: true },
    { v: 4, size: 33, total: 100, data: 80, ecPerBlock: 20, blocks: 1, align: true },
    { v: 5, size: 37, total: 134, data: 108, ecPerBlock: 26, blocks: 1, align: true },
    { v: 6, size: 41, total: 172, data: 136, ecPerBlock: 18, blocks: 2, align: true }
  ];

  // GF(256) 指数・対数テーブル (0x11d)
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      EXP[i] = EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(dataBytes, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const rem = new Uint8Array(ecCount);
    for (let i = 0; i < dataBytes.length; i++) {
      const factor = dataBytes[i] ^ rem[0];
      for (let j = 0; j < ecCount - 1; j++) {
        rem[j] = rem[j + 1] ^ gfMul(gen[j + 1], factor);
      }
      rem[ecCount - 1] = gfMul(gen[ecCount], factor);
    }
    return rem;
  }

  function encodeMatrix(text) {
    const bytes = new TextEncoder().encode(text);
    let cfg = null;
    for (let v = 1; v <= 6; v++) {
      if (bytes.length + 2 <= VERSIONS[v].data) {
        cfg = VERSIONS[v];
        break;
      }
    }
    if (!cfg) {
      // 長すぎる場合は先頭132バイトに切り詰め
      return encodeMatrix(new TextDecoder().decode(bytes.slice(0, 130)));
    }

    // ビットストリーム構築: Mode 0100 (Byte) + 8-bit length + bytes + terminator + pad
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) {
        bits.push((val >> i) & 1);
      }
    };
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    for (let i = 0; i < bytes.length; i++) {
      pushBits(bytes[i], 8);
    }
    const maxBits = cfg.data * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCodewords = new Uint8Array(cfg.data);
    for (let i = 0; i < bits.length / 8; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      dataCodewords[i] = b;
    }
    const pads = [0xec, 0x11];
    let pIdx = 0;
    for (let i = bits.length / 8; i < cfg.data; i++) {
      dataCodewords[i] = pads[pIdx++ % 2];
    }

    // ブロック分割 & RS符号化 & インターリーブ
    const blockSize = cfg.data / cfg.blocks;
    const dataBlocks = [];
    const ecBlocks = [];
    for (let b = 0; b < cfg.blocks; b++) {
      const slice = dataCodewords.slice(b * blockSize, (b + 1) * blockSize);
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, cfg.ecPerBlock));
    }

    const finalBytes = [];
    for (let i = 0; i < blockSize; i++) {
      for (let b = 0; b < cfg.blocks; b++) finalBytes.push(dataBlocks[b][i]);
    }
    for (let i = 0; i < cfg.ecPerBlock; i++) {
      for (let b = 0; b < cfg.blocks; b++) finalBytes.push(ecBlocks[b][i]);
    }

    const size = cfg.size;
    const grid = Array.from({ length: size }, () => new Uint8Array(size));
    const reserved = Array.from({ length: size }, () => new Uint8Array(size));

    const setModule = (r, c, dark) => {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      grid[r][c] = dark ? 1 : 0;
      reserved[r][c] = 1;
    };

    const placeFinder = (top, left) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
          const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const inCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          setModule(top + r, left + c, inOuter && (onBorder || inCore));
        }
      }
    };

    placeFinder(0, 0);
    placeFinder(0, size - 7);
    placeFinder(size - 7, 0);

    // アライメントパターン (V2-V6 は右下 (size-7, size-7))
    if (cfg.align) {
      const cr = size - 7;
      const cc = size - 7;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
          setModule(cr + r, cc + c, dark);
        }
      }
    }

    // タイミングパターン
    for (let i = 8; i < size - 8; i++) {
      if (!reserved[6][i]) setModule(6, i, i % 2 === 0);
      if (!reserved[i][6]) setModule(i, 6, i % 2 === 0);
    }

    // ダークモジュール & フォーマット情報予約
    setModule(size - 8, 8, true);
    for (let i = 0; i < 9; i++) {
      if (!reserved[8][i]) reserved[8][i] = 1;
      if (!reserved[i][8]) reserved[i][8] = 1;
    }
    for (let i = 0; i < 8; i++) {
      reserved[8][size - 1 - i] = 1;
      if (i < 7) reserved[size - 1 - i][8] = 1;
    }

    // データ配置 + Mask 0 ((r + c) % 2 === 0)
    const allBits = [];
    for (const byte of finalBytes) {
      for (let i = 7; i >= 0; i--) allBits.push((byte >> i) & 1);
    }

    let bitIdx = 0;
    let upward = true;
    for (let col = size - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (let step = 0; step < size; step++) {
        const r = upward ? size - 1 - step : step;
        for (let dc = 0; dc < 2; dc++) {
          const c = col - dc;
          if (!reserved[r][c]) {
            let bit = bitIdx < allBits.length ? allBits[bitIdx++] : 0;
            if ((r + c) % 2 === 0) bit ^= 1;
            grid[r][c] = bit;
          }
        }
      }
      upward = !upward;
    }

    // Format Info: ECC Level L (01), Mask 0 (000) -> 0x77c4
    const fmt = 0x77c4;
    const fBit = (idx) => (fmt >> idx) & 1;

    const tlCoords = [
      [8, 0, 14], [8, 1, 13], [8, 2, 12], [8, 3, 11],
      [8, 4, 10], [8, 5, 9], [8, 7, 8], [8, 8, 7],
      [7, 8, 6], [5, 8, 5], [4, 8, 4], [3, 8, 3],
      [2, 8, 2], [1, 8, 1], [0, 8, 0]
    ];
    for (const [r, c, b] of tlCoords) grid[r][c] = fBit(b);

    for (let i = 0; i < 7; i++) {
      grid[size - 1 - i][8] = fBit(14 - i);
    }
    for (let i = 0; i < 8; i++) {
      grid[8][size - 8 + i] = fBit(7 - i);
    }

    return grid;
  }

  function createQRSVG(text, options = {}) {
    const grid = encodeMatrix(text || 'https://example.com');
    const size = grid.length;
    const margin = options.margin ?? 3;
    const fg = options.color || '#1f2937';
    const bg = options.background || '#ffffff';
    const total = size + margin * 2;

    let paths = '';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c]) {
          paths += `M${c + margin},${r + margin}h1v1h-1z`;
        }
      }
    }

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" role="img" aria-label="QRコード: ${text.replace(/"/g, '&quot;')}" shape-rendering="crispEdges">
      <rect width="${total}" height="${total}" fill="${bg}" rx="1.5"/>
      <path d="${paths}" fill="${fg}"/>
    </svg>`;
  }

  global.QRGenerator = { createQRSVG };
})(window);
