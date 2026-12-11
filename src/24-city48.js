  // ===== [v48] 북부 도시 재설계 — 도로 위계 · 블록 · 용도 =====================
  // 참고 이미지의 구성:
  //  - 중앙 세로축이 도시를 관통하는 **주축(4차로 대로)**. 상업 코어는 그 서쪽,
  //    큰 공원은 동쪽에 붙는다. 좌우 2500/5100은 2차로 이면도로로 내린다.
  //  - 상업 코어/공원/시빅 캠퍼스/놀이터/공터를 지구별로 배치하고, 주차장을 코어에 둔다.
  //  - 이면도로는 지구마다 위치를 달리해 T자 교차와 크기 다른 블록을 만든다.
  //  - 골목(1차로)은 블록 안 주차장/집 앞 진입로(막다른 길은 진입로만).
  //
  // 좌표계: j×G(7600×6000). 강(y≈3795..4205)과 남쪽 초지는 그대로 두되,
  //   교량이 허허벌판에서 끊기지 않도록 남안 순환도로를 함께 깐다.
  let CITY48_STAGE = 2; // 1=도로만, 2=최종 지면색+앵커+수목(클린), 3=추가 지면 질감
  const CITY48 = (function () {
    const W = j, H = G, NORTH = 3795;
    const AX = [3800];              // 세로 대로(4차로) — 도시의 주축
    const AY = [1250, 2550];        // 가로 대로(4차로)
    const AH = 65, ASW = 30;        // 대로 아스팔트 반폭 / 보도 폭
    const SH = 38, SSW = 16, SHALF = SH + SSW; // 이면도로(2차로)
    const ALLEY_W = 38;

    // ---- 도로 배열 초기화 -------------------------------------------------
    tt.length = 0; et.length = 0; ot.length = 0; at.length = 0; lt.length = 0; nt.length = 0;
    N.length = 0; for (const x of AX) N.push(x);
    $.length = 0; for (const y of AY) $.push(y);

    // ---- 지구 격자: 대로/외곽 이면도로로 나뉜 4열 × 3행 -------------------
    const COLS = [
      { x0: 0, x1: 2500 - SHALF },            // 서쪽 외곽
      { x0: 2500 + SHALF, x1: 3800 - AH - ASW }, // 중앙 서쪽(상업 코어)
      { x0: 3800 + AH + ASW, x1: 5100 - SHALF }, // 중앙 동쪽(대공원)
      { x0: 5100 + SHALF, x1: W }              // 동쪽 외곽
    ];
    const ROWS = [
      { y0: 0, y1: AY[0] - AH - ASW },
      { y0: AY[0] + AH + ASW, y1: AY[1] - AH - ASW },
      { y0: AY[1] + AH + ASW, y1: NORTH }
    ];
    // 행 우선(위→아래, 왼→오른쪽). v=세로 이면도로 x, h=가로 이면도로 y.
    const SBL = [
      // R0 — 북부 주택 + 북동 시빅/연못
      { v: [1180], h: [620] },
      { v: [3200], h: [700] },
      { v: [4400], h: [900] },
      { v: [6300], h: [520] },
      // R1 — 상업 코어(서쪽) / 대공원(동쪽) / 동부
      { v: [1580], h: [1750] },
      { v: [3100], h: [1900] },
      { v: [], h: [] },
      { v: [6600], h: [1850] },
      // R2 — 남부 주택 + 남서 공원 + 남동 놀이터
      { v: [900], h: [3000] },
      { v: [3200], h: [3100] },
      { v: [4400], h: [3300] },
      { v: [5950], h: [3300] }
    ];

    // ---- 도로 구간 목록 ---------------------------------------------------
    const segV = [], segH = [], cells = [];
    for (const x of AX) segV.push({ x: x, y0: 0, y1: NORTH, half: AH, sw: ASW, a: true });
    for (const y of AY) segH.push({ y: y, x0: 0, x1: W, half: AH, sw: ASW, a: true });
    // 좌우 2500/5100 — 2차로로 내린 도시 외곽선(전 높이)
    for (const x of [2500, 5100]) segV.push({ x: x, y0: 0, y1: NORTH, half: SH, sw: SSW, a: false, outer: true });
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 4; c++) {
        const col = COLS[c], row = ROWS[r], plan = SBL[r * 4 + c];
        cells.push({ x0: col.x0, x1: col.x1, y0: row.y0, y1: row.y1, v: plan.v, h: plan.h, r: r, c: c });
        for (const x of plan.v) segV.push({ x: x, y0: row.y0, y1: row.y1, half: SH, sw: SSW, a: false, r: r, c: c });
        for (const y of plan.h) segH.push({ y: y, x0: col.x0, x1: col.x1, half: SH, sw: SSW, a: false, r: r, c: c });
      }

    // ---- 부분 이면도로(큰 필지를 T자로 자르는 골목) ------------------------
    //  슈퍼블록 전체를 가로지르지 않고, 큰 블록 하나만 잘라 4-way 반복을 늘리지 않는다.
    const PARTIAL = [
      { v: 800, y0: 1804, y1: 2455 },   // 서부 큰 주거 필지
      { v: 1700, y0: 2645, y1: 2946 },  // 남서 얕은 필지
      { v: 7000, y0: 2645, y1: 3246 },  // 남동 체육관/마트 동쪽 필지
      { v: 6000, y0: 1904, y1: 2455 },  // 사무동/차량판매 사이 서비스 도로
      { v: 7100, y0: 1345, y1: 1796 },  // 동부 주거 필지 1
      { v: 7100, y0: 1904, y1: 2455 },  // 동부 주거 필지 2
      { h: 280, x0: 0, x1: 1126 },      // 북서 진입 골목
      { h: 3400, x0: 954, x1: 2446 },   // 남서 큰 주거 필지
      { h: 450, x0: 3895, x1: 4346 },   // 북중앙 tall 필지 1
      { h: 450, x0: 4454, x1: 5046 }    // 북중앙 tall 필지 2
    ];
    for (const p of PARTIAL) {
      if (p.v !== undefined) segV.push({ x: p.v, y0: p.y0, y1: p.y1, half: SH, sw: SSW, a: false, partial: true });
      else segH.push({ y: p.h, x0: p.x0, x1: p.x1, half: SH, sw: SSW, a: false, partial: true });
    }

    // ---- 기하 helper -------------------------------------------------------
    function cuts(a0, a1, cs) {
      let segs = [[a0, a1]];
      for (const [c0, c1] of cs) {
        const out = [];
        for (const [s0, s1] of segs) {
          if (s1 <= c0 || s0 >= c1) out.push([s0, s1]);
          else { if (s0 < c0) out.push([s0, c0]); if (s1 > c1) out.push([c1, s1]); }
        }
        segs = out;
      }
      return segs.filter(([s0, s1]) => s1 - s0 > 8);
    }
    const vAsp = v => [v.a ? 0 : Math.max(0, v.y0 - v.half), v.a ? NORTH : Math.min(NORTH, v.y1 + v.half)];
    const hAsp = h => [h.a ? 0 : Math.max(0, h.x0 - h.half), h.a ? W : Math.min(W, h.x1 + h.half)];
    function cutsForVStrip(x0, x1, y0, y1) {
      const cs = [];
      for (const h of segH) {
        const [ax0, ax1] = hAsp(h);
        if (ax1 <= x0 || ax0 >= x1) continue;
        const cy0 = h.y - h.half, cy1 = h.y + h.half;
        if (cy1 <= y0 || cy0 >= y1) continue;
        cs.push([cy0, cy1]);
      }
      return cs;
    }
    function cutsForHStrip(y0, y1, x0, x1) {
      const cs = [];
      for (const v of segV) {
        const [ay0, ay1] = vAsp(v);
        if (ay1 <= y0 || ay0 >= y1) continue;
        const cx0 = v.x - v.half, cx1 = v.x + v.half;
        if (cx1 <= x0 || cx0 >= x1) continue;
        cs.push([cx0, cx1]);
      }
      return cs;
    }

    // ---- 1) 아스팔트 ------------------------------------------------------
    for (const v of segV) {
      const [a, b] = vAsp(v);
      tt.push({ x: v.x - v.half, y: a, w: 2 * v.half, h: b - a });
    }
    for (const h of segH) {
      const [a, b] = hAsp(h);
      tt.push({ x: a, y: h.y - h.half, w: b - a, h: 2 * h.half });
    }

    // ---- 2) 보도 (모든 교차부에서 끊는다) ---------------------------------
    for (const v of segV) {
      const [ay0, ay1] = v.a ? [0, NORTH] : [v.y0, v.y1];
      const strips = [[v.x - v.half - v.sw, "r"], [v.x + v.half, "l"]];
      for (const [sx, curb] of strips) {
        const cs = cutsForVStrip(sx, sx + v.sw, ay0, ay1);
        for (const [a, b] of cuts(ay0, ay1, cs)) et.push({ x: sx, y: a, w: v.sw, h: b - a, curb: curb });
      }
    }
    for (const h of segH) {
      const [ax0, ax1] = h.a ? [0, W] : [h.x0, h.x1];
      const strips = [[h.y - h.half - h.sw, "b"], [h.y + h.half, "t"]];
      for (const [sy, curb] of strips) {
        const cs = cutsForHStrip(sy, sy + h.sw, ax0, ax1);
        for (const [a, b] of cuts(ax0, ax1, cs)) et.push({ x: a, y: sy, w: b - a, h: h.sw, curb: curb });
      }
    }

    // ---- 3) 차선 — 교차부에서 끊는다 --------------------------------------
    function lineCutsV(v, lx) {
      const cs = [];
      for (const h of segH) {
        const [ax0, ax1] = hAsp(h);
        if (lx < ax0 || lx > ax1) continue;
        const cy0 = h.y - h.half, cy1 = h.y + h.half;
        if (cy1 <= v.y0 || cy0 >= v.y1) continue;
        cs.push([cy0, cy1]);
      }
      return cs;
    }
    function lineCutsH(h, ly) {
      const cs = [];
      for (const v of segV) {
        const [ay0, ay1] = vAsp(v);
        if (ly < ay0 || ly > ay1) continue;
        const cx0 = v.x - v.half, cx1 = v.x + v.half;
        if (cx1 <= h.x0 || cx0 >= h.x1) continue;
        cs.push([cx0, cx1]);
      }
      return cs;
    }
    for (const v of segV) {
      const lines = v.a ? [v.x - v.half + 7, v.x + v.half - 7] : [v.x];
      for (const lx of lines) {
        const segs = cuts(v.y0, v.y1, lineCutsV(v, lx));
        for (const [a, b] of segs) ot.push({ x1: lx, y1: a, x2: lx, y2: b });
      }
      if (v.a) {
        const segs = cuts(v.y0, v.y1, lineCutsV(v, v.x));
        for (const [a, b] of segs)
          for (let y = a + 30; y < b - 56; y += 58) at.push({ x: v.x - 1.5, y: y, w: 3, h: 26 });
      }
    }
    for (const h of segH) {
      const lines = h.a ? [h.y - h.half + 7, h.y + h.half - 7] : [h.y];
      for (const ly of lines) {
        const segs = cuts(h.x0, h.x1, lineCutsH(h, ly));
        for (const [a, b] of segs) ot.push({ x1: a, y1: ly, x2: b, y2: ly });
      }
      if (h.a) {
        const segs = cuts(h.x0, h.x1, lineCutsH(h, h.y));
        for (const [a, b] of segs)
          for (let x = a + 30; x < b - 56; x += 58) at.push({ x: x, y: h.y - 1.5, w: 26, h: 3 });
      }
    }

    // ---- 4) 블록 = 지구 안에서 이면도로로 나뉜 사각형 ---------------------
    function bands(a0, a1, lines, half) {
      const out = [];
      let cur = a0;
      for (const p of lines.slice().sort((a, b) => a - b)) {
        if (p - half - cur > 120) out.push([cur, p - half]);
        cur = Math.max(cur, p + half);
      }
      if (a1 - cur > 120) out.push([cur, a1]);
      return out;
    }
    const blocks = [], districts = [];
    for (const sb of cells) {
      const xs = bands(sb.x0, sb.x1, sb.v, SHALF),
        ys = bands(sb.y0, sb.y1, sb.h, SHALF);
      districts.push({ x: sb.x0, y: sb.y0, w: sb.x1 - sb.x0, h: sb.y1 - sb.y0, r: sb.r, c: sb.c });
      for (const [bx0, bx1] of xs)
        for (const [by0, by1] of ys)
          blocks.push({ x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0, r: sb.r, c: sb.c, i: blocks.length });
    }

    // 부분 이면도로가 지나는 큰 블록을 둘로 자른다(부분도로는 위에서 이미 도로로 깔림).
    for (const p of PARTIAL) {
      const i = blocks.findIndex(b => p.v !== undefined
        ? b.x < p.v && p.v < b.x + b.w && b.y <= p.y0 + 2 && b.y + b.h >= p.y1 - 2
        : b.y < p.h && p.h < b.y + b.h && b.x <= p.x0 + 2 && b.x + b.w >= p.x1 - 2);
      if (i < 0) continue;
      const b = blocks[i];
      if (p.v !== undefined) {
        const l = p.v - SHALF, r = p.v + SHALF;
        if (l <= b.x + 10 || r >= b.x + b.w - 10) continue;
        blocks.splice(i, 1,
          { x: b.x, y: b.y, w: l - b.x, h: b.h, r: b.r, c: b.c },
          { x: r, y: b.y, w: b.x + b.w - r, h: b.h, r: b.r, c: b.c });
      } else {
        const t = p.h - SHALF, btm = p.h + SHALF;
        if (t <= b.y + 10 || btm >= b.y + b.h - 10) continue;
        blocks.splice(i, 1,
          { x: b.x, y: b.y, w: b.w, h: t - b.y, r: b.r, c: b.c },
          { x: b.x, y: btm, w: b.w, h: b.y + b.h - btm, r: b.r, c: b.c });
      }
    }
    blocks.forEach((b, i) => b.i = i);

    // ---- 5) 블록 용도 -----------------------------------------------------
    function inRect(x, y, r) { return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h; }
    const parks = [
      { x: 3895, y: 1345, w: 1151, h: 1110 }   // 중앙 대공원(상업 코어 바로 동쪽)
    ];
    // 남서는 정형 공원 대신 운동장/필드 — 중앙 공원과 성격을 분리한다.
    const fields = [{ x: 0, y: 3054, w: 846, h: 741 }];
    const civic = [{ x: 6354, y: 0, w: 1246, h: 466 }]; // 북동 시빅 캠퍼스
    const woods = [{ x: 6354, y: 574, w: 1246, h: 581 }]; // 연못이 있는 자연 숲
    const plays = [{ x: 6700, y: 3250, w: 840, h: 480 }];
    const vacants = [
      { x: 230, y: 760, w: 700, h: 340 },      // 북서 공터
      { x: 5550, y: 1400, w: 700, h: 340 },    // 동부 공터
      { x: 5500, y: 2700, w: 700, h: 340 }     // 남동 공터
    ];
    const comSpots = [
      { x: 5154, y: 0, w: 1051, h: 466 },      // 북동 시빅 앞 상점가
      { x: 3854, y: 3154, w: 1151, h: 641 }    // 리버사이드 상점가
    ];
    function useFor(b) {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      for (const p of parks) if (inRect(cx, cy, p)) return "park";
      for (const p of fields) if (inRect(cx, cy, p)) return "field";
      for (const p of civic) if (inRect(cx, cy, p)) return "civic";
      for (const p of woods) if (inRect(cx, cy, p)) return "wood";
      for (const p of plays) if (inRect(cx, cy, p)) return "play";
      for (const p of vacants) if (inRect(cx, cy, p)) return "vacant";
      for (const p of comSpots) if (inRect(cx, cy, p)) return "com";
      // 중앙 상업 코어 — 중앙 대로 서쪽(2554..3705) + 서쪽 이면도로 동편
      if (cx > 2554 && cx < 3705 && cy > 1100 && cy < 2700) return "com";
      if (cx > 1634 && cx < 2446 && cy > 1200 && cy < 2700) return "com";
      return "res";
    }
    for (const b of blocks) b.use = useFor(b);

    // ---- 5b) 앵커(포인트) -------------------------------------------------
    const parkingLots = [
      { x: 2600, y: 1980, w: 380, h: 220 },  // 코어 대형 주차장(남서)
      { x: 3250, y: 1510, w: 290, h: 150 },  // 코어 북동
      { x: 2210, y: 2060, w: 236, h: 140 },  // 서쪽 상업 접점(이면도로변)
      { x: 3300, y: 1980, w: 320, h: 200 },  // 코어 남동(대로에서 안쪽)
      { x: 5260, y: 300, w: 260, h: 120 },   // 북동 상점가
      { x: 3950, y: 3450, w: 260, h: 130 },  // 리버사이드 상점가
      { x: 6520, y: 320, w: 180, h: 120 },   // 시빅 캠퍼스
      { x: 5250, y: 700, w: 260, h: 130 },   // 동부 근린(이면도로변)
      { x: 3300, y: 800, w: 300, h: 180 },   // 병원 맞은편 주차장
      { x: 7120, y: 2680, w: 360, h: 200 },  // 체육관/종합마트 주차장
      { x: 1100, y: 2000, w: 280, h: 160 }   // 서부 근린 주차장
    ];
    const parkingAccess = [];
    for (const p of parkingLots) {
      const b = blocks.find(bb => p.x >= bb.x && p.x + p.w <= bb.x + bb.w && p.y >= bb.y && p.y + p.h <= bb.y + bb.h);
      if (!b) continue;
      const dT = p.y - b.y, dB = (b.y + b.h) - (p.y + p.h),
        dL = p.x - b.x, dR = (b.x + b.w) - (p.x + p.w);
      const m = Math.min(dT, dB, dL, dR);
      const cxp = p.x + p.w / 2, cyp = p.y + p.h / 2;
      let a;
      // 진입로는 블록 안쪽에서 끝낸다 — 보도 위로 회색 조각이 삐져나오지 않게.
      if (m === dT) a = { x: cxp - 15, y: b.y, w: 30, h: p.y - b.y };
      else if (m === dB) a = { x: cxp - 15, y: p.y + p.h, w: 30, h: (b.y + b.h) - (p.y + p.h) };
      else if (m === dL) a = { x: b.x, y: cyp - 15, w: p.x - b.x, h: 30 };
      else a = { x: p.x + p.w, y: cyp - 15, w: (b.x + b.w) - (p.x + p.w), h: 30 };
      if (a.w > 0 && a.h > 0) tt.push(a), parkingAccess.push(a);
    }
    const parkPaths = [
      // 중앙 대공원 — 십자 산책로
      { x: 3895, y: 1884, w: 1151, h: 32 },
      { x: 4455, y: 1345, w: 31, h: 1110 }
    ];
    const plazaCircles = [
      { x: 4470, y: 1900, r: 96, type: "park" },
      { x: 3600, y: 3735, r: 60, type: "overlook" }
    ];
    const squares = [
      { x: 2640, y: 1390, w: 270, h: 190, type: "market" }, // 상업 코어 마켓 광장
      { x: 3895, y: 1850, w: 120, h: 100, type: "gate" },   // 중앙 대로 건너 공원 입구 광장
      { x: 60, y: 1360, w: 220, h: 170, type: "pocket" },   // 서부 포켓파크
      { x: 6654, y: 1954, w: 220, h: 170, type: "pocket" }  // 동부 포켓파크
    ];
    const playArea = { x: 6880, y: 3420, w: 360, h: 220 };
    const trees = [];
    let seed = 0x51d3a7 >>> 0;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const tree = (x, y, r) => trees.push({ x: x, y: y, r: r || (4.5 + rnd() * 2.5) });
    // 가로수 — 중앙 대로 + 가로 대로 + 좌우 이면도로 (간격을 조금씩 흔들어 기계적 반복 제거)
    for (const x of AX)
      for (let y = 180, k = 0; y < NORTH - 140; k++, y += 150 + (k % 4) * 34) {
        if (AY.some(ay => Math.abs(y - ay) < 140)) continue;
        tree(x - 82, y), tree(x + 82, y);
      }
    for (const y of AY)
      for (let x = 180, k = 0; x < W - 140; k++, x += 155 + (k % 5) * 28) {
        if (AX.some(ax => Math.abs(x - ax) < 140)) continue;
        if ([2500, 5100].some(ox => Math.abs(x - ox) < 130)) continue;
        tree(x, y - 82), tree(x, y + 82);
      }
    for (const x of [2500, 5100])
      for (let y = 180, k = 0; y < NORTH - 140; k++, y += 160 + (k % 3) * 40) {
        if (AY.some(ay => Math.abs(y - ay) < 140)) continue;
        tree(x - 46, y, 4.2 + rnd() * 1.6), tree(x + 46, y, 4.2 + rnd() * 1.6);
      }
    // 공원 수목 — 산책로/광장은 비워 둔다
    for (const p of parks) {
      for (let k = 0; k < 26; k++) {
        const x = p.x + 24 + rnd() * (p.w - 48), y = p.y + 24 + rnd() * (p.h - 48);
        if (Math.hypot(x - (p.x + p.w / 2), y - (p.y + p.h / 2)) < 120) continue;
        if (Math.abs(y - (p.y + p.h / 2)) < 34 || Math.abs(x - (p.x + p.w / 2)) < 34) continue;
        tree(x, y, 5 + rnd() * 3);
      }
    }
    // 전망광장 나무 (공원 중앙은 분수로 대체)
    tree(3600, 3735, 9);
    // 운동장 가장자리 수목(필드 안쪽은 비움)
    for (const p of fields)
      for (let k = 0; k < 12; k++) {
        const side = k % 4;
        if (side === 0) tree(p.x + 30 + rnd() * (p.w - 60), p.y + 14, 5 + rnd() * 2);
        else if (side === 1) tree(p.x + 30 + rnd() * (p.w - 60), p.y + p.h - 14, 5 + rnd() * 2);
        else if (side === 2) tree(p.x + 14, p.y + 40 + rnd() * (p.h - 80), 5 + rnd() * 2);
        else tree(p.x + p.w - 14, p.y + 40 + rnd() * (p.h - 80), 5 + rnd() * 2);
      }
    // 자연 숲(연못 블록)
    for (const p of woods)
      for (let k = 0; k < 22; k++)
        tree(p.x + 24 + rnd() * (p.w - 48), p.y + 24 + rnd() * (p.h - 48), 5 + rnd() * 3);
    // 공터 — 마른 풀 사이 나무
    for (const p of vacants)
      for (let k = 0; k < 8; k++)
        tree(p.x + 24 + rnd() * (p.w - 48), p.y + 24 + rnd() * (p.h - 48), 4.5 + rnd() * 2.5);
    // 시빅 캠퍼스·광장 주변 수목
    for (const p of civic)
      for (let k = 0; k < 8; k++)
        tree(p.x + 30 + rnd() * (p.w - 60), p.y + 20 + rnd() * 26, 5 + rnd() * 2);
    for (const s of squares) tree(s.x + 18, s.y + 18, 5), tree(s.x + s.w - 18, s.y + s.h - 18, 5);
    // 주택가 마당 나무
    for (const b of blocks)
      if (b.use === "res") {
        tree(b.x + b.w * (0.18 + rnd() * 0.64), b.y + b.h * (0.18 + rnd() * 0.64), 4.5 + rnd() * 2);
        tree(b.x + b.w * (0.18 + rnd() * 0.64), b.y + b.h * (0.18 + rnd() * 0.64), 4.5 + rnd() * 2);
      }

    // ---- 6) 골목 스텁 제거 -----------------------------------------------
    //  짧은 1차로 스텁이 도로/보도 위에 끊긴 회색 조각처럼 보여 제거했다.
    //  주차장은 아래 진입로(블록 안쪽)만으로 도로와 연결된다.
    const alleys = [];

    // ---- 7) 횡단보도/정지선 ----------------------------------------------
    //  · 대로 교차점(중앙축×가로 대로): 신호등 + 정지선 + 4방향 횡단보도
    for (const ix of AX)
      for (const iy of AY) {
        lt.push({ x: ix - AH, y: iy - AH - ASW - 18, w: 2 * AH, h: 18, vert: false });
        lt.push({ x: ix - AH, y: iy + AH + ASW + 2, w: 2 * AH, h: 18, vert: false });
        lt.push({ x: ix - AH - ASW - 18, y: iy - AH, w: 18, h: 2 * AH, vert: true });
        lt.push({ x: ix + AH + ASW + 2, y: iy - AH, w: 18, h: 2 * AH, vert: true });
        nt.push({ x: ix + 8, y: iy - AH - 26, w: 51, h: 4 });
        nt.push({ x: ix - AH - 26, y: iy + 8, w: 4, h: 51 });
        nt.push({ x: ix + AH + 20, y: iy + 8, w: 4, h: 51 });
        nt.push({ x: ix + 8, y: iy + AH + 20, w: 51, h: 4 });
      }
    //  · 좌우 이면도로(2500/5100) × 가로 대로: 신호 없는 횡단보도(보행 연결)
    for (const ix of [2500, 5100])
      for (const iy of AY) {
        lt.push({ x: ix - SH - SSW, y: iy - AH, w: SSW, h: 2 * AH, vert: true });
        lt.push({ x: ix + SH, y: iy - AH, w: SSW, h: 2 * AH, vert: true });
        lt.push({ x: ix - SH, y: iy - AH - ASW + 4, w: 2 * SH, h: SSW, vert: false });
        lt.push({ x: ix - SH, y: iy + AH + 10, w: 2 * SH, h: SSW, vert: false });
      }
    //  · 중앙축(3800) × 코어 내부도로(1900): 도시 중심 보행 연결
    lt.push({ x: 3800 - SH - SSW, y: 1900 - AH, w: SSW, h: 2 * AH, vert: true });
    lt.push({ x: 3800 + SH, y: 1900 - AH, w: SSW, h: 2 * AH, vert: true });
    lt.push({ x: 3800 - SH, y: 1900 - AH - ASW + 4, w: 2 * SH, h: SSW, vert: false });
    lt.push({ x: 3800 - SH, y: 1900 + AH + 10, w: 2 * SH, h: SSW, vert: false });

    // ---- 8) 남안 순환도로 — 교량이 허허벌판에서 끊기지 않게 ----------------
    const southRoads = [
      { x: 3800 - AH, y: 4205, w: 2 * AH, h: 283, main: true },
      { x: 5100 - SH, y: 4205, w: 2 * SH, h: 283, main: false },
      { x: 3800 - SH, y: 4450, w: (5100 + SH) - (3800 - SH), h: 2 * SH, main: false }
    ];

    // ---- 9) 레거시 격자(J/Q)는 대로 단위로만 유지 -------------------------
    J.length = 0; J.push([0, AX[0] - AH - ASW], [AX[0] + AH + ASW, W]);
    Q.length = 0; Q.push([0, AY[0] - AH - ASW], [AY[0] + AH + ASW, AY[1] - AH - ASW], [AY[1] + AH + ASW, NORTH]);
    for (const k in yt) delete yt[k];
    for (let a = 0; a < J.length; a++) for (let b = 0; b < Q.length; b++) yt[a + "," + b] = "strip";

    return {
      W: W, H: H, NORTH: NORTH,
      AX: AX, AY: AY, AH: AH, ASW: ASW, SH: SH, SSW: SSW, ALLEY_W: ALLEY_W,
      blocks: blocks, districts: districts, cells: cells, alleys: alleys,
      parkingLots: parkingLots, parkingAccess: parkingAccess,
      parkPaths: parkPaths, plazaCircles: plazaCircles, squares: squares,
      civic: civic, fields: fields, woods: woods, plays: plays, vacants: vacants, playArea: playArea,
      sewer: { x: 5200, y: 2685, w: 480, h: 520 },
      trees: trees, southRoads: southRoads,
      roadsX: segV.map(v => v.x), roadsY: segH.map(h => h.y),
      intersections: AX.map(x => AY.map(y => ({ x: x, y: y }))).flat(),
      blockAt: function (x, y) {
        for (const b of blocks) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return b;
        return null;
      },
      groundCol: function (use) {
        if (CITY48_STAGE < 2) return "#c3c7ac";
        return use === "com" ? "#c9c7c0" : use === "park" ? "#78a052" :
          use === "wood" ? "#6f9450" : use === "field" ? "#86a85a" :
            use === "civic" ? "#c8bf98" :
            use === "play" ? "#9cba72" : use === "vacant" ? "#a9b58a" :
              use === "res" ? "#a3bd7a" : "#c3c7ac";
      }
    };
  })();

  // ---- [v48] 주차장 렌더 — 콘크리트 바닥 + 주차선 + 중앙 통로 -----------------
  function drawParkingLot48(t) {
    B.fillStyle = "#c6c3b8", B.fillRect(t.x, t.y, t.w, t.h);
    B.strokeStyle = "rgba(60,58,52,.28)", B.lineWidth = 1, B.strokeRect(t.x + .5, t.y + .5, t.w - 1, t.h - 1);
    // P 표지 + 장애인(파랑)/EV(초록) 배색 주차면
    B.save();
    B.fillStyle = "#2a5a9a", B.fillRect(t.x + 3, t.y + 3, 18, 18);
    B.fillStyle = "#f4f7fb", B.font = "bold 12px ui-monospace, Menlo, Consolas, monospace";
    B.textAlign = "center", B.textBaseline = "middle", B.fillText("P", t.x + 12, t.y + 13);
    B.restore();
    const step = 34;
    if (t.w >= t.h) {
      const aisle = Math.max(22, t.h * .28), stall = (t.h - aisle) / 2, y1 = t.y + stall, y2 = t.y + t.h - stall;
      B.fillStyle = "#3a6ea8", B.fillRect(t.x + 24, t.y + 5, 26, stall - 10);
      B.fillStyle = "#3a8a5a", B.fillRect(t.x + 58, t.y + 5, 26, stall - 10);
      B.strokeStyle = "rgba(255,255,255,.72)", B.lineWidth = 1.2, B.beginPath();
      for (let x = t.x + 16; x < t.x + t.w - 10; x += step) {
        B.moveTo(x, t.y + 5), B.lineTo(x, y1 - 4);
        B.moveTo(x, y2 + 4), B.lineTo(x, t.y + t.h - 5);
      }
      B.moveTo(t.x + 6, y1), B.lineTo(t.x + t.w - 6, y1);
      B.moveTo(t.x + 6, y2), B.lineTo(t.x + t.w - 6, y2);
    } else {
      const aisle = Math.max(22, t.w * .28), stall = (t.w - aisle) / 2, x1 = t.x + stall, x2 = t.x + t.w - stall;
      B.fillStyle = "#3a6ea8", B.fillRect(t.x + 5, t.y + 24, stall - 10, 26);
      B.fillStyle = "#3a8a5a", B.fillRect(t.x + 5, t.y + 58, stall - 10, 26);
      B.strokeStyle = "rgba(255,255,255,.72)", B.lineWidth = 1.2, B.beginPath();
      for (let y = t.y + 16; y < t.y + t.h - 10; y += step) {
        B.moveTo(t.x + 5, y), B.lineTo(x1 - 4, y);
        B.moveTo(x2 + 4, y), B.lineTo(t.x + t.w - 5, y);
      }
      B.moveTo(x1, t.y + 6), B.lineTo(x1, t.y + t.h - 6);
      B.moveTo(x2, t.y + 6), B.lineTo(x2, t.y + t.h - 6);
    }
    B.stroke();
    if (t.w >= t.h) {
      const aisle = Math.max(22, t.h * .28);
      B.fillStyle = "rgba(0,0,0,.04)", B.fillRect(t.x + 4, t.y + (t.h - aisle) / 2, t.w - 8, aisle);
    } else {
      const aisle = Math.max(22, t.w * .28);
      B.fillStyle = "rgba(0,0,0,.04)", B.fillRect(t.x + (t.w - aisle) / 2, t.y + 4, aisle, t.h - 8);
    }
  }

  // ---- [v48] 앵커 렌더 — 산책로/광장/운동장/놀이터 (2단계부터 표시) ----------
  function drawCityAnchors48(e, a, l, o) {
    if (CITY48_STAGE < 2) return;
    const vis = (x, y, w, h) => !(x > l || y > o || x + w < e || y + h < a);
    const pave = (x, y, w, h) => {
      B.fillStyle = "#d8d4c8", B.fillRect(x, y, w, h);
      B.strokeStyle = "rgba(120,115,105,.28)", B.lineWidth = 1, B.strokeRect(x + .5, y + .5, w - 1, h - 1);
      B.strokeStyle = "rgba(120,115,105,.10)", B.beginPath();
      for (let gx = x + 28; gx < x + w; gx += 28) B.moveTo(gx, y), B.lineTo(gx, y + h);
      for (let gy = y + 28; gy < y + h; gy += 28) B.moveTo(x, gy), B.lineTo(x + w, gy);
      B.stroke();
    };
    for (const p of CITY48.parkPaths)
      if (vis(p.x, p.y, p.w, p.h)) pave(p.x, p.y, p.w, p.h);
    for (const c of CITY48.plazaCircles) {
      if (!vis(c.x - c.r - 4, c.y - c.r - 4, c.r * 2 + 8, c.r * 2 + 8)) continue;
      B.fillStyle = "#d8d4c8", B.beginPath(), B.arc(c.x, c.y, c.r, 0, t), B.fill();
      B.strokeStyle = "#b4afa2", B.lineWidth = 3, B.beginPath(), B.arc(c.x, c.y, c.r - 2, 0, t), B.stroke();
      B.strokeStyle = "rgba(120,115,105,.3)", B.lineWidth = 1.2, B.beginPath(), B.arc(c.x, c.y, c.r - 16, 0, t), B.stroke();
      if ("overlook" === c.type) {
        B.strokeStyle = "rgba(90,95,90,.35)", B.lineWidth = 2, B.beginPath(), B.arc(c.x, c.y, c.r - 28, 0, t), B.stroke();
        B.strokeStyle = "rgba(90,95,90,.22)", B.lineWidth = 1.2, B.beginPath();
        for (let i = 0; i < 8; i++) {
          const a2 = i / 8 * t;
          B.moveTo(c.x + Math.cos(a2) * (c.r - 46), c.y + Math.sin(a2) * (c.r - 46));
          B.lineTo(c.x + Math.cos(a2) * (c.r - 28), c.y + Math.sin(a2) * (c.r - 28));
        }
        B.stroke();
      } else {
        // 공원 중앙 분수
        if (c.r > 80 && typeof drawFountain45 === "function") drawFountain45(c.x, c.y, Math.min(36, c.r * .38), 0);
        else {
          B.fillStyle = "rgba(0,0,0,.12)", B.beginPath(), B.ellipse(c.x + 3, c.y + 4, 10, 6, 0, 0, t), B.fill();
        }
      }
    }
    for (const s of CITY48.squares) {
      if (!vis(s.x, s.y, s.w, s.h)) continue;
      // 포켓파크는 잔디 + 십자 산책로(회색 슬래브로 보이던 문제 수정)
      if ("pocket" === s.type) {
        B.fillStyle = "#8fae62", B.fillRect(s.x, s.y, s.w, s.h);
        B.strokeStyle = "rgba(90,120,70,.45)", B.lineWidth = 2, B.strokeRect(s.x + 1, s.y + 1, s.w - 2, s.h - 2);
        B.fillStyle = "#d8d4c8";
        B.fillRect(s.x + s.w / 2 - 7, s.y, 14, s.h);
        B.fillRect(s.x, s.y + s.h / 2 - 7, s.w, 14);
        continue;
      }
      pave(s.x, s.y, s.w, s.h);
      const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
      if ("market" === s.type && typeof drawFountain45 === "function") drawFountain45(cx, cy, 26, 0);
      else if ("gate" === s.type && typeof drawFountain45 === "function") drawFountain45(cx, cy, 20, 0);
    }
    // 운동장 — 잔디 블록 안 축구/필드 라인
    for (const f of CITY48.fields) {
      const x = f.x + 40, y = f.y + 40, w = f.w - 80, h = f.h - 80;
      if (!vis(x, y, w, h)) continue;
      B.fillStyle = "#7fa45a", B.fillRect(x, y, w, h);
      B.strokeStyle = "rgba(255,255,255,.65)", B.lineWidth = 2, B.strokeRect(x, y, w, h);
      const cx = x + w / 2, cy = y + h / 2;
      B.beginPath(), B.moveTo(cx, y), B.lineTo(cx, y + h), B.stroke();
      B.beginPath(), B.arc(cx, cy, Math.min(w, h) * .12, 0, t), B.stroke();
      B.strokeRect(x + 8, cy - h * .22, w * .16, h * .44);
      B.strokeRect(x + w - 8 - w * .16, cy - h * .22, w * .16, h * .44);
      B.fillStyle = "rgba(255,255,255,.75)";
      B.fillRect(x + 2, cy - 26, 6, 52);
      B.fillRect(x + w - 8, cy - 26, 6, 52);
    }
    // 놀이터 — 잔디 블록 안 모래 놀이 영역
    const pa = CITY48.playArea;
    if (vis(pa.x, pa.y, pa.w, pa.h)) {
      B.fillStyle = "#dccfa4", B.beginPath(), B.roundRect ? B.roundRect(pa.x, pa.y, pa.w, pa.h, 18) : B.rect(pa.x, pa.y, pa.w, pa.h), B.fill();
      B.strokeStyle = "rgba(150,120,60,.35)", B.lineWidth = 2, B.stroke();
      B.fillStyle = "rgba(180,150,90,.25)";
      for (let i = 0; i < 18; i++) {
        const px = pa.x + 18 + (i * 37) % (pa.w - 36), py = pa.y + 18 + (i * 53) % (pa.h - 36);
        B.beginPath(), B.arc(px, py, 2.4, 0, t), B.fill();
      }
    }
    // 시빅 캠퍼스 — 육상 트랙 + 그린 필드
    for (const f of CITY48.civic) {
      if (!vis(f.x, f.y, f.w, f.h)) continue;
      const cx = f.x + f.w * 0.62, cy = f.y + f.h * 0.5, rx = f.w * 0.29, ry = f.h * 0.33;
      B.fillStyle = "#8fae62", B.fillRect(f.x + 14, f.y + 14, f.w - 28, f.h - 28);
      B.strokeStyle = "#c9a26a", B.lineWidth = 30, B.beginPath(), B.ellipse(cx, cy, rx, ry, 0, 0, t), B.stroke();
      B.strokeStyle = "rgba(255,255,255,.55)", B.lineWidth = 1.2, B.beginPath(), B.ellipse(cx, cy, rx + 15, ry + 15, 0, 0, t), B.stroke();
      B.strokeStyle = "rgba(255,255,255,.4)", B.beginPath(), B.ellipse(cx, cy, rx - 15, ry - 15, 0, 0, t), B.stroke();
      B.fillStyle = "#7fa45a", B.beginPath(), B.ellipse(cx, cy, rx - 16, ry - 16, 0, 0, t), B.fill();
      B.strokeStyle = "rgba(255,255,255,.45)", B.lineWidth = 1.4, B.beginPath(), B.moveTo(cx - rx + 18, cy), B.lineTo(cx + rx - 18, cy), B.stroke();
      B.strokeStyle = "rgba(255,255,255,.45)", B.beginPath(), B.arc(cx, cy, Math.min(rx, ry) * .28, 0, t), B.stroke();
      // 학교 건물은 3단계에서 실제 st()로 배치된다(가짜 블록 제거).
    }
  }

  // ---- [v48] 도시 디테일 — 차선 화살표·가로명 표지·속도 표지 -----------------
  function drawCityDetails48(e, a, l, o) {
    if (CITY48_STAGE < 2) return;
    const vis = (x, y, w, h) => !(x > l || y > o || x + w < e || y + h < a);
    const arrow = (x, y, ang) => {
      if (!vis(x - 8, y - 16, 16, 32)) return;
      B.save(), B.translate(x, y), B.rotate(ang);
      B.fillStyle = "rgba(245,245,238,.72)";
      B.fillRect(-1.6, -9, 3.2, 14);
      B.beginPath(), B.moveTo(0, -16), B.lineTo(5.2, -7), B.lineTo(-5.2, -7), B.closePath(), B.fill();
      B.restore();
    };
    for (const ix of CITY48.AX)
      for (const iy of CITY48.AY) {
        const off = CITY48.AH + CITY48.ASW + 70; // 횡단보도(±113) 밖으로
        // 세로 대로 접근 — 북쪽(남행)은 서측 차로, 남쪽(북행)은 동측 차로
        for (const lx of [ix - 44, ix - 15]) arrow(lx, iy - off, Math.PI);
        for (const lx of [ix + 15, ix + 44]) arrow(lx, iy + off, 0);
        // 가로 대로 접근 — 서쪽(동행)은 남측 차로, 동쪽(서행)은 북측 차로
        for (const ly of [iy + 15, iy + 44]) arrow(ix - off, ly, Math.PI / 2);
        for (const ly of [iy - 15, iy - 44]) arrow(ix + off, ly, -Math.PI / 2);
        // 가로명 표지(모서리)
        const sx = ix + CITY48.AH + CITY48.ASW + 24, sy = iy - CITY48.AH - CITY48.ASW - 50;
        if (vis(sx - 16, sy - 20, 34, 34)) {
          B.fillStyle = "#5a5f66", B.fillRect(sx - 1.5, sy, 3, 26);
          B.fillStyle = "#2f6b47", B.fillRect(sx - 14, sy - 6, 28, 7), B.fillRect(sx - 3.5, sy - 18, 7, 28);
          B.strokeStyle = "rgba(255,255,255,.55)", B.lineWidth = 1;
          B.strokeRect(sx - 14, sy - 6, 28, 7), B.strokeRect(sx - 3.5, sy - 18, 7, 28);
        }
      }
    // 속도 표지 2곳
    for (const [sx, sy] of [[CITY48.AX[0] - CITY48.AH - CITY48.ASW - 22, CITY48.AY[0] + 140],
    [CITY48.AX[0] + CITY48.AH + CITY48.ASW + 22, CITY48.AY[1] - 140]]) {
      if (!vis(sx - 9, sy - 20, 18, 30)) continue;
      B.fillStyle = "#5a5f66", B.fillRect(sx - 1, sy - 8, 2, 22);
      B.fillStyle = "#f2f2ee", B.beginPath(), B.arc(sx, sy - 10, 7, 0, t), B.fill();
      B.strokeStyle = "#c23a30", B.lineWidth = 1.6, B.beginPath(), B.arc(sx, sy - 10, 6, 0, t), B.stroke();
    }
  }

  // ---- [v48] 남안 순환도로 렌더 (강 남쪽 초지 위에) -------------------------
  function drawSouthRoads48() {
    if (CITY48_STAGE < 2) return;
    for (const r of CITY48.southRoads) {
      B.fillStyle = "#6e6e72", B.fillRect(r.x, r.y, r.w, r.h);
      B.strokeStyle = "rgba(255,255,255,.4)", B.lineWidth = 1;
      if (r.main) B.beginPath(), B.moveTo(r.x + r.w / 2, r.y), B.lineTo(r.x + r.w / 2, r.y + r.h), B.stroke();
      else B.beginPath(), B.moveTo(r.x, r.y + r.h / 2), B.lineTo(r.x + r.w, r.y + r.h / 2), B.stroke();
    }
  }
