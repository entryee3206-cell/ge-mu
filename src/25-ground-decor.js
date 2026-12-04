  // ===== [v27b] 지면 질감 데코(도로 제외 바닥 현실화) =================================
  // 블록 유형별 장식을 초기 1회 시드 생성해 저장하고, 지면 렌더 시 화면 안 아이템만 그린다.
  // 기존에는 블록·보도·주차장이 단색 fillRect라 전부 플라스틱처럼 보였다.
  //  b=얼룩(타원) t=잔디 tuft d=흙 g=포장 줄눈 c=균열 p=보도 패치 o=기름 얼룩 w=보도 마모 띠
  const gDeco = {
    blk: {},
    sw: {},
    pk: {}
  };
  for (let t = 0; t < J.length; t++)
    for (let q = 0; q < Q.length; q++) {
      const x0 = J[t][0], x1 = J[t][1], y0 = Q[q][0], y1 = Q[q][1],
        tp = yt[t + "," + q], arr = [];
      if ("park" === tp) {
        for (let k = 0; k < 12; k++) arr.push({
          k: "b",
          x: e(x0 + 16, x1 - 16),
          y: e(y0 + 16, y1 - 16),
          rx: e(20, 52),
          ry: e(14, 34),
          rot: e(0, 3),
          c: Math.random() < .5 ? "#93b766" : "#a6c47d",
          a: e(.3, .55)
        });
        for (let k = 0; k < 3; k++) arr.push({
          k: "b",
          x: e(x0 + 20, x1 - 20),
          y: e(y0 + 20, y1 - 20),
          rx: e(24, 40),
          ry: e(16, 26),
          rot: e(0, 3),
          c: "#b3a171",
          a: e(.35, .5)
        });
        for (let k = 0; k < 14; k++) arr.push({
          k: "t",
          x: e(x0 + 18, x1 - 18),
          y: e(y0 + 18, y1 - 18),
          s: e(.8, 1.5),
          ph: e(0, 6)
        });
      } else if ("plaza" === tp) {
        for (let gx = x0 + 34; gx < x1; gx += 34) arr.push({
          k: "g",
          x: gx,
          y: y0,
          x2: gx,
          y2: y1
        });
        for (let gy = y0 + 34; gy < y1; gy += 34) arr.push({
          k: "g",
          x: x0,
          y: gy,
          x2: x1,
          y2: gy
        });
        for (let k = 0; k < 6; k++) arr.push({
          k: "b",
          x: e(x0 + 20, x1 - 20),
          y: e(y0 + 20, y1 - 20),
          rx: e(26, 60),
          ry: e(18, 40),
          rot: e(0, 3),
          c: Math.random() < .5 ? "#cfccbe" : "#ded9c8",
          a: e(.3, .5)
        });
        for (let k = 0; k < 4; k++) arr.push({
          k: "c",
          x: e(x0 + 24, x1 - 24),
          y: e(y0 + 24, y1 - 24),
          l: e(20, 44),
          a: e(.7, 1.3)
        });
      } else if ("school" === tp) {
        for (let k = 0; k < 5; k++) arr.push({
          k: "p",
          x: e(x0 + 18, x1 - 98),
          y: e(y0 + 18, y1 - 68),
          w: e(56, 96),
          h: e(40, 64)
        });
        for (let k = 0; k < 8; k++) arr.push({
          k: "b",
          x: e(x0 + 16, x1 - 16),
          y: e(y0 + 16, y1 - 16),
          rx: e(22, 48),
          ry: e(14, 30),
          rot: e(0, 3),
          c: "#c9c6b6",
          a: e(.3, .48)
        });
        for (let k = 0; k < 5; k++) arr.push({
          k: "c",
          x: e(x0 + 24, x1 - 24),
          y: e(y0 + 24, y1 - 24),
          l: e(22, 48),
          a: e(.7, 1.3)
        });
      } else {
        // shops/food/market/strip — 잡다한 아스팔트·흙 얼룩과 균열
        for (let k = 0; k < 9; k++) arr.push({
          k: "b",
          x: e(x0 + 16, x1 - 16),
          y: e(y0 + 16, y1 - 16),
          rx: e(24, 56),
          ry: e(16, 36),
          rot: e(0, 3),
          c: Math.random() < .5 ? "#d8d5c8" : "#c9c6ba",
          a: e(.25, .45)
        });
        for (let k = 0; k < 4; k++) arr.push({
          k: "c",
          x: e(x0 + 22, x1 - 22),
          y: e(y0 + 22, y1 - 22),
          l: e(18, 40),
          a: e(.7, 1.3)
        });
        Math.random() < .5 && arr.push({
          k: "b",
          x: e(x0 + 30, x1 - 30),
          y: e(y0 + 30, y1 - 30),
          rx: e(16, 30),
          ry: e(12, 22),
          rot: e(0, 3),
          c: "#b9a887",
          a: e(.3, .45)
        });
      }
      gDeco.blk[t + "," + q] = arr
    }
  for (let i = 0; i < et.length; i++) {
    const w = et[i], arr = [];
    // 마모 띠 — 연석 바로 안쪽 5px 어두운 밴드 + 톤 패치 + 시드 균열
    arr.push({
      k: "w",
      c: w.curb
    });
    for (let k = 0; k < 3; k++) arr.push({
      k: "b",
      x: e(w.x + 8, w.x + w.w - 8),
      y: e(w.y + 6, w.y + w.h - 6),
      rx: e(16, 42),
      ry: e(10, 24),
      rot: e(0, 3),
      c: Math.random() < .5 ? "#c2beb2" : "#d2cec2",
      a: e(.3, .5)
    });
    const per = Math.max(2, Math.floor(Math.max(w.w, w.h) / 150));
    for (let k = 0; k < per; k++) arr.push({
      k: "c",
      x: "r" === w.curb || "l" === w.curb ? e(w.x + 6, w.x + w.w - 6) : e(w.x + 10, w.x + w.w - 10),
      y: "r" === w.curb || "l" === w.curb ? e(w.y + 10, w.y + w.h - 10) : e(w.y + 6, w.y + w.h - 6),
      l: e(14, 30),
      a: e(.7, 1.2)
    });
    gDeco.sw[i] = arr
  }
  let pkI = 0;
  for (const w of tt) {
    const arr = [];
    for (let k = 0; k < 5; k++) arr.push({
      k: "o",
      x: e(w.x + 16, w.x + w.w - 16),
      y: e(w.y + 40, w.y + w.h - 40),
      rx: e(5, 13),
      ry: e(3, 8),
      a: e(.16, .34)
    });
    gDeco.pk[pkI++] = arr
  }
  // ===== 지면 질감 데코 끝 ===========================================================
