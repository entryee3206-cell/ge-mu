  // ===== [v41] 도시 확장 — 2배 맵 · 굴곡 강/수변공원 · 다리 · 4개 지구 · 새 교통지점 ====
  // 규칙:
  //  - 기존 도시(0..3800, 0..3000)는 손대지 않는다. N/$에 추가된 대로가 원도심을 감싼다.
  //  - 세로 2/3 지점(y≈4000)에 굴곡 강을 두고, 북·남 양안에 잔디밭 + 모래밭을 만든다.
  //    (강/수변은 도로 위에 덮여 그려지므로 강가 도로는 자연스럽게 잘린다)
  //  - 지구별 격자 변주: NW 원도심(1000px) · NE 벽돌(브릭) 격자 · SW 계단식 가로 ·
  //    SE 어긋난 세로 · 남서 3분할 · 남동 창고형(세로 다수/가로 소수) + 대각 대로.
  //  - 새 교통지점: 중앙 원형교차로 + 동/남서/남동 원형·타원 교차로, 광장 분수,
  //    대각선 대로(boulevard). 해당 교차로의 신호등은 그리지 않는다.
  //  - 물리: 강은 Z 벽(water 플래그)으로 막고, 다리 구간만 비운다. LOS/총알은 물을 통과.
  const EXP = (function () {
    const W = j,
      H = G,
      RIVER_Y0 = 3795,
      RIVER_Y1 = 4205,
      RIVER_CY = (RIVER_Y0 + RIVER_Y1) / 2,
      BRIDGE_W = 220;
    const BRIDGES = [1400, 3400, 5400].map(x => ({ x: x, y: RIVER_Y0, w: BRIDGE_W, h: RIVER_Y1 - RIVER_Y0 }));

    // 결정적 난수 — 새로고침마다 도시가 바뀌지 않게
    let seed = 0x2f6e2b1 >>> 0;
    const rnd = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const occupied = [];
    for (const b of it) occupied.push({ x: b.x, y: b.y, w: b.w, h: b.h });
    // [v41e] 원도심 가장자리 보존 구역 — x=3800/y=3000 제거로 합쳐진 큰 블록 안에서
    //   기존 동쪽/남쪽 가장자리 주택이 새 건물·골목과 겹치지 않도록 비워 둔다.
    const keepOut = [
      { x: 3495, y: 0, w: 225, h: 3000 },   // 옛 동쪽 가장자리 주택
      { x: 0, y: 2695, w: 3715, h: 210 }    // 옛 남쪽 가장자리 주택
    ];

    const minorRoads = [], minorCross = [], landmarks = [];
    const plazas = [], trees = [];
    const roundabouts = [
      { x: 5400, y: 1500, r: 112, type: "monument" }               // 북동
    ];
    const noSignals = {};
    for (const r of roundabouts) noSignals[r.x + "," + r.y] = 1;

    // ---- 기하 util -------------------------------------------------------
    function overlaps(a, b, pad) {
      pad = pad || 0;
      return a.x < b.x + b.w + pad && a.x + a.w + pad > b.x &&
        a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;
    }
    function hitsOccupied(r, pad) {
      for (const o of occupied) if (overlaps(r, o, pad)) return true;
      return false;
    }
    function hitsKeepOut(r) {
      for (const k of keepOut) if (overlaps(r, k, 0)) return true;
      return false;
    }
    function keepOutV(x, y0, y1) {
      for (const k of keepOut)
        if (x >= k.x && x <= k.x + k.w && y1 > k.y && y0 < k.y + k.h) return true;
      return false;
    }
    function keepOutH(y, x0, x1) {
      for (const k of keepOut)
        if (y >= k.y && y <= k.y + k.h && x1 > k.x && x0 < k.x + k.w) return true;
      return false;
    }
    // 보존 구역과 겹치면 가장 큰 자유 사각형으로 잘라 낸다(건물이 통째로 사라지지 않게).
    function shrinkKeepOut(r) {
      for (const k of keepOut) {
        if (!overlaps(r, k, 0)) continue;
        const top = k.y - r.y,
          bottom = (r.y + r.h) - (k.y + k.h),
          left = k.x - r.x,
          right = (r.x + r.w) - (k.x + k.w);
        const opts = [];
        if (top > 0) opts.push({ x: r.x, y: r.y, w: r.w, h: top, area: top * r.w });
        if (bottom > 0) opts.push({ x: r.x, y: k.y + k.h, w: r.w, h: bottom, area: bottom * r.w });
        if (left > 0) opts.push({ x: r.x, y: r.y, w: left, h: r.h, area: left * r.h });
        if (right > 0) opts.push({ x: k.x + k.w, y: r.y, w: right, h: r.h, area: right * r.h });
        opts.sort((a, b) => b.area - a.area);
        if (!opts.length) return null;
        r = { x: opts[0].x, y: opts[0].y, w: opts[0].w, h: opts[0].h };
      }
      return r;
    }
    function circRectDist(cx, cy, r) {
      const px = Math.max(r.x, Math.min(cx, r.x + r.w)),
        py = Math.max(r.y, Math.min(cy, r.y + r.h));
      return Math.hypot(cx - px, cy - py);
    }
    function nearAnyCircle(r, pad) {
      for (const c of roundabouts) {
        const rad = (c.r || Math.max(c.rx, c.ry)) + pad;
        if (circRectDist(c.x, c.y, r) < rad) return true;
      }
      for (const p of plazas)
        if (circRectDist(p.x, p.y, r) < p.r + pad) return true;
      return false;
    }
    function lineHitsLandmark(x, y0, y1) {
      for (const L of landmarks)
        if (x > L.x - 36 && x < L.x + L.w + 36 && y1 > L.y - 36 && y0 < L.y + L.h + 36) return true;
      return false;
    }
    function lineHitsLandmarkH(y, x0, x1) {
      for (const L of landmarks)
        if (y > L.y - 36 && y < L.y + L.h + 36 && x1 > L.x - 36 && x0 < L.x + L.w + 36) return true;
      return false;
    }
    function lineHitsCircle(x, y0, y1) {
      for (const c of roundabouts)
        if (x > c.x - (c.rx || c.r) - 26 && x < c.x + (c.rx || c.r) + 26 && y1 > c.y - 120 && y0 < c.y + 120) return true;
      for (const p of plazas)
        if (x > p.x - p.r - 26 && x < p.x + p.r + 26 && y1 > p.y - p.r - 26 && y0 < p.y + p.r + 26) return true;
      return false;
    }
    function lineHitsCircleH(y, x0, x1) {
      for (const c of roundabouts)
        if (y > c.y - (c.ry || c.r) - 26 && y < c.y + (c.ry || c.r) + 26 && x1 > c.x - 120 && x0 < c.x + 120) return true;
      for (const p of plazas)
        if (y > p.y - p.r - 26 && y < p.y + p.r + 26 && x1 > p.x - p.r - 26 && x0 < p.x + p.r + 26) return true;
      return false;
    }

    // ---- 랜드마크 ---------------------------------------------------------
    function landmark(x, y, w, h, col, sign, type, floor, doorW) {
      const b = st({
        x: x, y: y, w: w, h: h,
        enter: !0, doorSide: "b", doorPos: x + w / 2, doorW: doorW || 64,
        floor: floor || "#e6e1d6",
        sign: sign, signCol: "#3a3a44", roofCol: col, type: type || "flat"
      });
      landmarks.push({ x: x, y: y, w: w, h: h, sign: sign });
      occupied.push({ x: x, y: y, w: w, h: h });
      return b;
    }
    landmark(2515, 1615, 340, 160, "#c8c0b0", "시립미술관", "museum", "#ddd8cc", 70);
    landmark(4515, 1655, 620, 560, "#7a8a5a", "시립 스타디움", "stadium", "#5f7a4f", 90);
    // [v41d] 북동 추가 랜드마크 — 도서관 / 중앙시장
    landmark(5540, 1650, 430, 320, "#b0a88a", "시립도서관", "library", "#e2dccc", 70);
    landmark(6580, 1660, 340, 300, "#b58a5a", "중앙시장", "market", "#e6d6b8", 80);

    // ---- 광장 (건물 배치 전에 정의) --------------------------------------
    plazas.push(
      { x: 7050, y: 1850, r: 88, type: "garden" },
      // [v47] 북서 분수 광장 — 블록(1495..2305 × 2695..3605)의 남쪽을 가득 채우는
      //   대형 원형 광장. r=360이면 생성 건물·골목이 모두 비켜서고, 북쪽 원도심
      //   주택 열(…2885) 바로 아래까지 닿는다.
      { x: 1900, y: 3245, r: 360, type: "fountain" },
      { x: 4550, y: 3350, r: 78, type: "garden" },
      { x: 7047, y: 950, r: 92, type: "fountain" }, // 북동 공원 중앙광장
      { x: 4050, y: 1000, r: 70, type: "garden" },   // 북동 포켓파크
      { x: 3800, y: 3000, r: 130, type: "grand" }    // 지도 중앙 원형광장(교차로 제거 후)
    );
    // 북동 공원 — 십자 산책로 + 연못
    const nePark = {
      x: 6495, y: 495, w: 1105, h: 910,
      paths: [
        { x: 6535, y: 926, w: 1025, h: 46 },
        { x: 7012, y: 535, w: 46, h: 830 }
      ],
      pond: { x: 6760, y: 760, rx: 105, ry: 62 }
    };

    // ---- 골목(마이너 도로) 생성 ------------------------------------------
    const MW = 38, SWK = 12;
    function addMinorV(x, y0, y1) {
      if (y1 - y0 < 60) return false;
      tt.push({ x: x - MW / 2, y: y0, w: MW, h: y1 - y0 });
      et.push({ x: x - MW / 2 - SWK, y: y0, w: SWK, h: y1 - y0, curb: "r" });
      et.push({ x: x + MW / 2, y: y0, w: SWK, h: y1 - y0, curb: "l" });
      ot.push({ x1: x, y1: y0, x2: x, y2: y1 });
      minorRoads.push({ x: x - MW / 2, y: y0, w: MW, h: y1 - y0 });
      return true;
    }
    function addMinorH(y, x0, x1) {
      if (x1 - x0 < 60) return false;
      tt.push({ x: x0, y: y - MW / 2, w: x1 - x0, h: MW });
      et.push({ x: x0, y: y - MW / 2 - SWK, w: x1 - x0, h: SWK, curb: "b" });
      et.push({ x: x0, y: y + MW / 2, w: x1 - x0, h: SWK, curb: "t" });
      ot.push({ x1: x0, y1: y, x2: x1, y2: y });
      minorRoads.push({ x: x0, y: y - MW / 2, w: x1 - x0, h: MW });
      return true;
    }

    const roofPal = [
      ["#8a6a5a", "#7a8a6a", "#6a7a8a", "#9a8a5a", "#8a5a4a", "#7a6a7a", "#8a7a62"],
      ["#8a7a62", "#8d9096", "#a09a8c", "#7f8a92", "#9a8f84", "#8c94a0"],
      ["#6a7a5a", "#7a7a82", "#8a8a76", "#5a6b7a", "#8a7a62", "#6e7a88"],
      ["#6e5a4a", "#5a5a62", "#7a6a5a", "#4a5a5a", "#6a6a72", "#8a7050", "#7a6a4a"]
    ];

    function fillBlock(bx0, bx1, by0, by1, vx, hy, pal, emptyP, opt) {
      opt = opt || {};
      const edge = opt.edge || 44, lane = opt.lane || 36,
        gap = opt.gap || 18, splitW = opt.splitW || 300, splitH = opt.splitH || 320,
        minW = opt.minW || 82, minH = opt.minH || 82,
        court = opt.court || 0, courtTrees = !!opt.courtTrees;
      const xs = [bx0].concat(vx, [bx1]),
        ys = [by0].concat(hy, [by1]),
        vset = new Set(vx),
        hset = new Set(hy);
      for (let a = 0; a < xs.length - 1; a++)
        for (let b = 0; b < ys.length - 1; b++) {
          const eL = vset.has(xs[a]) ? lane : edge,
            eR = vset.has(xs[a + 1]) ? lane : edge,
            eT = hset.has(ys[b]) ? lane : edge,
            eB = hset.has(ys[b + 1]) ? lane : edge;
          let r = {
            x: xs[a] + eL, y: ys[b] + eT,
            w: (xs[a + 1] - eR) - (xs[a] + eL),
            h: (ys[b + 1] - eB) - (ys[b] + eT)
          };
          if (r.w < minW || r.h < minH) continue;
          if (rnd() < emptyP) continue;
          r = shrinkKeepOut(r);
          if (!r || r.w < minW || r.h < minH) continue;
          // 안쪽 마당(코트) — 건물을 채우지 않고 나무만 두어 블록 안쪽을 비운다.
          if (courtTrees && rnd() < court) {
            const n = 2 + ((rnd() * 2) | 0);
            for (let k = 0; k < n; k++)
              trees.push({
                x: r.x + r.w * (.22 + .56 * rnd()),
                y: r.y + r.h * (.22 + .56 * rnd()),
                r: 5 + rnd() * 3
              });
            continue;
          }
          // 큰 필지는 건물 2동 + 사이 마당(코트)으로 나눈다.
          const pieces = [];
          (function split(q, d) {
            if (d > 0 && q.w > splitW) {
              const w = (q.w - gap) / 2;
              if (courtTrees) trees.push({ x: q.x + w + gap / 2, y: q.y + q.h / 2, r: 5 + rnd() * 2.5 });
              split({ x: q.x, y: q.y, w: w, h: q.h }, 0);
              split({ x: q.x + w + gap, y: q.y, w: w, h: q.h }, 0);
            } else if (d > 0 && q.h > splitH) {
              const h = (q.h - gap) / 2;
              if (courtTrees) trees.push({ x: q.x + q.w / 2, y: q.y + h + gap / 2, r: 5 + rnd() * 2.5 });
              split({ x: q.x, y: q.y, w: q.w, h: h }, 0);
              split({ x: q.x, y: q.y + h + gap, w: q.w, h: h }, 0);
            } else pieces.push(q);
          })(r, 1);
          for (const q of pieces) {
            if (q.w < minW - 4 || q.h < minH - 4) continue;
            if (q.x < 6 || q.y < 6 || q.x + q.w > W - 6 || q.y + q.h > H - 6) continue;
            if (nearAnyCircle(q, 30)) continue;
            if (hitsKeepOut(q)) continue;
            if (hitsOccupied(q, 6)) continue;
            const col = pal[(rnd() * pal.length) | 0];
            st({ x: q.x, y: q.y, w: q.w, h: q.h, enter: !1, roofCol: col, sign: "", type: "house" });
            occupied.push({ x: q.x, y: q.y, w: q.w, h: q.h });
          }
        }
    }

    // [v41b] 골목 정리 — 블록 비율(fraction) 대신 **절대 좌표 격자**로 골목을 만든다.
    //   비율 방식은 블록마다 폭이 달라 골목이 어긋나고, 큰 대로를 사이에 두고 끊겨 보였다.
    //   같은 배수 좌표(예: 300px)에 골목을 두면 대로 건너편 골목과 일직선으로 이어진다.
    function gridLines(b0, b1, spacing, margin, minBlock, off) {
      const out = [];
      off = off || 0;
      if (!spacing || b1 - b0 < minBlock) return out;
      for (let v = Math.ceil((b0 + margin - off) / spacing) * spacing + off; v <= b1 - margin; v += spacing) out.push(v);
      return out;
    }

    function genDistrict(x0, x1, y0, y1, sx, sy, pal, emptyP, opt, off) {
      for (let i = 0; i < J.length; i++) {
        const bx0 = J[i][0], bx1 = J[i][1];
        if (bx1 <= x0 || bx0 >= x1) continue;
        for (let k = 0; k < Q.length; k++) {
          const by0 = Q[k][0], by1 = Q[k][1];
          if (by1 <= y0 || by0 >= y1) continue;
          if (by0 >= RIVER_Y0 - 1 && by0 <= RIVER_Y1 + 1) continue; // 강 블록
          const cx = (bx0 + bx1) / 2, cy = (by0 + by1) / 2;
          if (cx < x0 || cx > x1 || cy < y0 || cy > y1) continue;
          if ("park" === yt[i + "," + k]) continue;
          const vx = [], hy = [];
          for (const x of gridLines(bx0, bx1, sx, 72, 300, off))
            if (!keepOutV(x, by0, by1) && !lineHitsLandmark(x, by0, by1) && !lineHitsCircle(x, by0, by1) && addMinorV(x, by0, by1)) vx.push(x);
          for (const y of gridLines(by0, by1, sy, 72, 300, off))
            if (!keepOutH(y, bx0, bx1) && !lineHitsLandmarkH(y, bx0, bx1) && !lineHitsCircleH(y, bx0, bx1) && addMinorH(y, bx0, bx1)) hy.push(y);
          fillBlock(bx0, bx1, by0, by1, vx, hy, pal, emptyP, opt);
        }
      }
    }

    // NW 원도심은 그대로. 새 지구만 격자 간격으로 결을 다르게 준다(골목은 일직선 정렬).
    // NE — 조밀 격자(세로 300 / 가로 320)
    genDistrict(3800, W, 0, 3000, 300, 320, roofPal[0], 0.08);
    // SW 강북 띠 — 가로 골목만(280)
    genDistrict(0, 3800, 3000, RIVER_Y0, 0, 280, roofPal[1], 0.10);
    // SE 강북 띠 — 세로 골목만(300)
    genDistrict(3800, W, 3000, RIVER_Y0, 300, 0, roofPal[2], 0.10);

    // [v41d] 아래 도시는 비운다 — 강 남쪽에는 도로·건물을 만들지 않는다(초지).
    //  (강변 산책로/오버룩만 유지)

    // [v41d] 북동 정원 — 대로변 가로수 + 공원 내부 수목
    for (const x of [4250, 5400, 6300])
      for (let y = 140; y < 2920; y += 170) {
        if ($.some(hy => Math.abs(y - hy) < 120)) continue;
        if (roundabouts.some(r => Math.hypot(x - r.x, y - r.y) < (r.rx || r.r) + 40)) continue;
        trees.push({ x: x - 88, y: y, r: 5 + rnd() * 2.5 }, { x: x + 88, y: y, r: 5 + rnd() * 2.5 });
      }
    for (const y of [400, 1500, 2600])
      for (let x = 3900; x < 7500; x += 170) {
        if (N.some(nx => Math.abs(x - nx) < 120)) continue;
        if (roundabouts.some(r => Math.hypot(x - r.x, y - r.y) < (r.rx || r.r) + 40)) continue;
        trees.push({ x: x, y: y - 88, r: 5 + rnd() * 2.5 }, { x: x, y: y + 88, r: 5 + rnd() * 2.5 });
      }
    for (let gy = 560; gy < 1360; gy += 110)
      for (let gx = 6570; gx < 7560; gx += 115) {
        const x = gx + (rnd() - .5) * 26, y = gy + (rnd() - .5) * 26;
        if (Math.hypot(x - 7047, y - 950) < 112) continue;
        if (((x - 6760) / 120) ** 2 + ((y - 760) / 78) ** 2 < 1) continue;
        if (x > 7010 && x < 7075) continue;
        if (y > 915 && y < 982) continue;
        trees.push({ x: x, y: y, r: 5 + rnd() * 2.5 });
      }
    // ---- 굴곡 강 + 수변(잔디/모래/산책로) --------------------------------
    // 중심선: 완만한 두 사인파(진폭 42). 폭도 74..88로 완만히 넓고 좁아진다.
    // 수변 총 폭(강+모래+잔디+산책로) = 최대 88+70=158 < 205(강 띠 반폭) → 도로 침범 없음.
    const riverCenter = x => RIVER_CY + 30 * Math.sin(x / 560 + 0.4) + 12 * Math.sin(x / 210 + 1.7);
    const riverHalf = x => 74 + 14 * (.5 + .5 * Math.sin(x / 430 + 2.1));
    const STEP = 40, samples = [];
    for (let x = 0; x < W; x += STEP) samples.push({ x: x, y: riverCenter(x), w: riverHalf(x) });
    samples.push({ x: W, y: riverCenter(W), w: riverHalf(W) });
    function bandPoly(extra) {
      const top = [], bot = [];
      for (const s of samples) {
        const h = Math.max(8, s.w + extra);
        top.push([s.x, s.y - h]), bot.push([s.x, s.y + h]);
      }
      return top.concat(bot.reverse());
    }
    const river = {
      promenade: bandPoly(70), // 바깥 산책로(돌)
      grass: bandPoly(52),
      sand: bandPoly(16),
      wet: bandPoly(6),        // 젖은 모래
      water: bandPoly(0),      // 얕은 물
      waterMid: bandPoly(-16),
      waterDeep: bandPoly(-32),
      center: samples.map(s => ({ x: s.x, y: s.y, w: s.w })),
      islands: [
        { x: 2100, y: riverCenter(2100), rx: 64, ry: 18 },
        { x: 4700, y: riverCenter(4700), rx: 56, ry: 16 },
        { x: 6250, y: riverCenter(6250), rx: 70, ry: 20 }
      ]
    };
    const grassTufts = [], sandPebbles = [], reeds = [], lamps = [];
    for (let x = 50; x < W; x += 60) {
      const yc = riverCenter(x), w = riverHalf(x);
      for (const dir of [-1, 1]) {
        const jx = x + (rnd() - .5) * 46;
        grassTufts.push({ x: jx, y: yc + dir * (w + 18 + rnd() * 30), s: .8 + rnd() * .9, ph: rnd() * 6 });
        if (rnd() < .45)
          sandPebbles.push({ x: jx + (rnd() - .5) * 20, y: yc + dir * (w + 4 + rnd() * 10), r: 1.2 + rnd() * 1.8, c: rnd() < .5 ? "#a99572" : "#8f7d5e" });
        if (rnd() < .6)
          reeds.push({ x: jx, y: yc + dir * (w + 1 + rnd() * 7), h: 4 + rnd() * 6, ph: rnd() * 6 });
      }
    }
    for (let x = 140; x < W; x += 280) {
      if (BRIDGES.some(b => Math.abs(x - b.x) < 160)) continue;
      const yc = riverCenter(x), w = riverHalf(x);
      lamps.push({ x: x, y: yc - (w + 58) }, { x: x, y: yc + (w + 58) });
    }
    // 강변/산책로 가로수
    for (let x = 110; x < W - 110; x += 190) {
      if (BRIDGES.some(b => Math.abs(x - b.x) < 180)) continue;
      const yc = riverCenter(x), w = riverHalf(x), jx = x + (rnd() - .5) * 40;
      trees.push({ x: jx, y: yc - (w + 42), r: 6 + rnd() * 3 });
      trees.push({ x: jx, y: yc + (w + 42), r: 6 + rnd() * 3 });
    }
    for (const is of river.islands) trees.push({ x: is.x + (rnd() - .5) * 12, y: is.y, r: 6.5 });
    // 강과 만나는 비-다리 도로 끝 — 강변 광장(오버룩)으로 마무리한다.
    const bridgeXs = new Set(BRIDGES.map(b => b.x)), overlooks = [];
    for (const nx of N) {
      if (bridgeXs.has(nx)) continue;
      const yc = riverCenter(nx), w = riverHalf(nx);
      overlooks.push({ x: nx, y: yc - (w + 58), dir: -1, w: w });
      overlooks.push({ x: nx, y: yc + (w + 58), dir: 1, w: w });
      trees.push({ x: nx - 52, y: yc - (w + 58), r: 5.5 }, { x: nx + 52, y: yc - (w + 58), r: 5.5 });
      trees.push({ x: nx - 52, y: yc + (w + 58), r: 5.5 }, { x: nx + 52, y: yc + (w + 58), r: 5.5 });
    }


    // 강 충돌: 80px 슬라이스 Z. 다리 폭 구간은 잘라낸다. prop 플래그로 mergeGaps 제외.
    const waterZ = [];
    function bridgeClips(x0, x1) {
      let segs = [[x0, x1]];
      for (const b of BRIDGES) {
        const l = b.x - b.w / 2, r = b.x + b.w / 2, out = [];
        for (const [a, c] of segs) {
          if (c <= l || a >= r) out.push([a, c]);
          else {
            if (a < l) out.push([a, Math.min(c, l)]);
            if (c > r) out.push([Math.max(a, r), c]);
          }
        }
        segs = out;
      }
      return segs;
    }
    for (let x = 0; x < W; x += 80) {
      const x1 = Math.min(W, x + 80);
      const hh = Math.max(riverHalf(x), riverHalf(x1)) + 6;
      const yT = Math.min(riverCenter(x), riverCenter(x1)) - hh,
        yB = Math.max(riverCenter(x), riverCenter(x1)) + hh;
      for (const [a, c] of bridgeClips(x, x1))
        if (c - a > 2) waterZ.push({ x: a, y: yT, w: c - a, h: yB - yT });
    }
    for (const s of waterZ)
      X(s.x, s.y, s.w, s.h, "concrete", { water: 1, prop: { kind: "water" } });

    // 다리 위 보행 통로 — 다리 중앙을 네비로 연다.
    const bridgeClear = BRIDGES.map(b => ({
      x: b.x - 70, y: RIVER_Y0 - 245, w: 140, h: (RIVER_Y1 - RIVER_Y0) + 490
    }));

    return {
      W: W, H: H,
      river: river, waterZ: waterZ, bridges: BRIDGES, bridgeClear: bridgeClear,
      riverDecor: { grassTufts: grassTufts, sandPebbles: sandPebbles, reeds: reeds, lamps: lamps },
      overlooks: overlooks, nePark: nePark,
      roundabouts: roundabouts, noSignals: noSignals, plazas: plazas,
      trees: trees,
      minorRoads: minorRoads, minorCross: minorCross,
      landmarks: landmarks
    };
  })();
