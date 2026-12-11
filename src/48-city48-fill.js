  // ===== [v48] 3단계 — 새 블록에 상가·주택·디테일 채우기 =====================
  //  · 상업 블록: 도로 접면을 따라 크기가 다른 상가를 빽빽하게(플랫 지붕, 간판).
  //  · 주택 블록: 도로를 향해 작은 집을 줄지어(앞마당·울타리·뒷마당).
  //  · 공원/숲/시빅/놀이터/공터 블록은 건물을 넣지 않는다.
  //  · 기능 건물(병원·경찰서·은행·무기상점 등) 주변 80px는 비워 출입구/앞마당을 보장.
  //  · 모든 배치는 점유 목록과 충돌 검사를 통과한 것만 추가한다(겹침 0).
  (function () {
    const W = CITY48.W, NORTH = CITY48.NORTH;
    // 운동장 클럽하우스(작은 배경 건물) — 필지 모서리
    st({ x: 40, y: 3100, w: 150, h: 100, enter: !1, type: "house", roofCol: "#8a7a62", sign: "클럽하우스", signCol: "#3a4a3a" });
    const taken = [], built = [];
    const put = (x, y, w, h, pad) => {
      pad = pad || 0;
      const r = { x: x - pad, y: y - pad, w: w + pad * 2, h: h + pad * 2 };
      taken.push(r);
      return r;
    };
    const putBuilt = (x, y, w, h) => built.push({ x: x, y: y, w: w, h: h });
    // 기능 건물 — 출입구 쪽 여유(80px)를 남긴다.
    for (const b of it) {
      put(b.x, b.y, b.w, b.h, b.enter ? 80 : 10);
      putBuilt(b.x, b.y, b.w, b.h);
    }
    // 하수도 울타리
    put(CITY48.sewer.x - 44, CITY48.sewer.y - 44, CITY48.sewer.w + 88, CITY48.sewer.h + 88, 4);
    putBuilt(CITY48.sewer.x - 44, CITY48.sewer.y - 44, CITY48.sewer.w + 88, CITY48.sewer.h + 88);
    // 주차장·광장·공원 산책로·놀이 영역·농구장
    for (const p of CITY48.parkingLots) put(p.x, p.y, p.w, p.h, 2);
    for (const s of CITY48.squares) put(s.x, s.y, s.w, s.h, 2);
    for (const p of CITY48.parkPaths) put(p.x, p.y, p.w, p.h, 2);
    for (const c of CITY48.plazaCircles) put(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2, 2);
    put(CITY48.playArea.x, CITY48.playArea.y, CITY48.playArea.w, CITY48.playArea.h, 4);
    if (typeof COURT45 !== "undefined") {
      put(COURT45.x, COURT45.y, COURT45.w, COURT45.h, 8);
      putBuilt(COURT45.x, COURT45.y, COURT45.w, COURT45.h);
    }
    // 도로·보도 — 어떤 건물도 도로/보도 위에 놓이지 않게
    for (const r of tt) put(r.x, r.y, r.w, r.h, 1);
    for (const r of et) put(r.x, r.y, r.w, r.h, 1);

    const hit = (x, y, w, h) => {
      for (const r of taken)
        if (x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y) return true;
      return false;
    };
    let seed = 0x7b1a44 >>> 0;
    const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const shopCols = ["#8d9096", "#a09a8c", "#7f8a92", "#9a8f84", "#8c94a0", "#96908a", "#a89a82", "#8a8a7a"];
    const shopSigns = ["상가", "카페", "식당", "분식", "치킨", "약국", "서점", "문구", "편의점", "세탁", "미용실", "부동산", "핸드폰", "베이커리", "국밥", "커피"];
    const houseCols = ["#8a6a5a", "#7a8a6a", "#6a7a8a", "#9a8a5a", "#8a5a4a", "#7a6a7a", "#8a7a62", "#6e5a4a", "#5a5a62", "#7a6a5a"];
    const newB = (x, y, w, h, opt) => {
      if (x < 4 || y < 4 || x + w > W - 4 || y + h > NORTH - 4) return null;
      if (hit(x, y, w, h)) return null;
      const b = st(Object.assign({ x: x, y: y, w: w, h: h, enter: !1, roofCol: shopCols[0] }, opt));
      put(x, y, w, h, 2);
      putBuilt(x, y, w, h);
      return b;
    };
    // 상가 — 도로 접면을 따라
    const shopRow = (b, side) => {
      if (side === "t" && b.y <= 2) return;
      if (side === "l" && b.x <= 2) return;
      if (side === "r" && b.x + b.w >= W - 2) return;
      const inset = 8, gap = 8 + rnd() * 12;
      let along = side === "t" || side === "b" ? b.x + inset : b.y + inset;
      const end = side === "t" || side === "b" ? b.x + b.w - inset : b.y + b.h - inset;
      while (along < end - 54) {
        const len = Math.min(end - along, 90 + rnd() * 95);
        if (len < 54) break;
        const dep = 100 + rnd() * 45;
        let x, y, w, h;
        if (side === "t") { x = along; y = b.y + inset; w = len; h = dep; }
        else if (side === "b") { x = along; y = b.y + b.h - inset - dep; w = len; h = dep; }
        else if (side === "l") { x = b.x + inset; y = along; w = dep; h = len; }
        else { x = b.x + b.w - inset - dep; y = along; w = dep; h = len; }
        const sign = rnd() < .55 ? shopSigns[(rnd() * shopSigns.length) | 0] : "";
        newB(x, y, w, h, {
          style: "flat", type: "shop", roofCol: shopCols[(rnd() * shopCols.length) | 0],
          sign: sign, signCol: "#3a3a44"
        });
        along += len + gap;
      }
    };
    // 주택 — 도로를 향해 줄지어 + 앞마당 울타리
    const fence = (x, y, w, h, side) => {
      if (rnd() > .45) return;
      const gate = 28;
      if (side === "t" || side === "b") {
        const fy = side === "t" ? y - 8 : y + h + 4, mid = x + w / 2;
        const segs = [[x + 3, mid - gate / 2], [mid + gate / 2, x + w - 3]];
        for (const [a, c] of segs) if (c - a > 6) ct(a, fy, c - a, 4, "fence", { solid: !0, mat: "metal", hp: 200 });
      } else {
        const fx = side === "l" ? x - 8 : x + w + 4, mid = y + h / 2;
        const segs = [[y + 3, mid - gate / 2], [mid + gate / 2, y + h - 3]];
        for (const [a, c] of segs) if (c - a > 6) ct(fx, a, 4, c - a, "fence", { solid: !0, mat: "metal", hp: 200 });
      }
    };
    const houseRow = (b, side) => {
      if (side === "t" && b.y <= 2) return;
      if (side === "l" && b.x <= 2) return;
      if (side === "r" && b.x + b.w >= W - 2) return;
      const inset = 26 + rnd() * 10, gap = 24 + rnd() * 22;
      const shortSide = (side === "t" || side === "b") ? b.h : b.w;
      const dep = Math.min(190, Math.max(112, shortSide * .52));
      let along = (side === "t" || side === "b" ? b.x : b.y) + 12;
      const end = (side === "t" || side === "b" ? b.x + b.w : b.y + b.h) - 12;
      while (along < end - 150) {
        const len = Math.min(end - along, 175 + rnd() * 85);
        if (len < 150) break;
        let x, y, w, h;
        if (side === "t") { x = along; y = b.y + inset; w = len; h = dep; }
        else if (side === "b") { x = along; y = b.y + b.h - inset - dep; w = len; h = dep; }
        else if (side === "l") { x = b.x + inset; y = along; w = dep; h = len; }
        else { x = b.x + b.w - inset - dep; y = along; w = dep; h = len; }
        const hb = newB(x, y, w, h, {
          type: "house", roofCol: houseCols[(rnd() * houseCols.length) | 0], sign: ""
        });
        if (hb) fence(x, y, w, h, side);
        along += len + gap;
      }
    };
    for (const b of CITY48.blocks) {
      if (b.use === "com") {
        shopRow(b, "t"); shopRow(b, "b"); shopRow(b, "l"); shopRow(b, "r");
      } else if (b.use === "res") {
        houseRow(b, "t"); houseRow(b, "b"); houseRow(b, "l"); houseRow(b, "r");
        // 강변 블록은 강 쪽(남측)에도 한 줄
        if (b.y + b.h >= NORTH - 2) houseRow(b, "b");
      }
    }
    // 뒷마당 창고 — 큰 주거 필지 중앙(집·울타리·주차장이 비켜 간 자리만)
    for (const b of CITY48.blocks)
      if (b.use === "res" && b.w > 480 && b.h > 360)
        newB(b.x + b.w / 2 - 30, b.y + b.h / 2 - 22, 60, 45, { type: "house", roofCol: "#7a6a5a", sign: "" });
    // 건물·주차장·광장·놀이영역·도로 위의 수목 제거
    const noTree = built.slice();
    for (const p of CITY48.parkingLots) noTree.push(p);
    for (const s of CITY48.squares) if ("pocket" !== s.type) noTree.push(s);
    noTree.push(CITY48.playArea);
    for (const r of tt) noTree.push(r);
    for (let i = EXP.trees.length - 1; i >= 0; i--) {
      const tr = EXP.trees[i];
      let cut = !1;
      for (const r of noTree)
        if (tr.x > r.x - 4 && tr.x < r.x + r.w + 4 && tr.y > r.y - 4 && tr.y < r.y + r.h + 4) { cut = !0; break; }
      if (cut) EXP.trees.splice(i, 1);
    }
    // 주차된 차량 — 주차면 안에 (P표지/배색면과 겹치지 않게 안쪽부터)
    const parkCars = (p) => {
      const wide = p.w >= p.h;
      const aisle = Math.max(22, (wide ? p.h : p.w) * .28), stall = ((wide ? p.h : p.w) - aisle) / 2;
      if (stall < 44) return;
      const n = Math.floor(((wide ? p.w : p.h) - 40) / 68);
      for (let i = 0; i < n; i++) {
        if (i % 2) continue;
        const along = (wide ? p.x : p.y) + 38 + i * 68;
        if (wide) {
          Ee("car", along, p.y + stall * .55, Math.PI / 2, { parked: !0 });
          if (i % 4 === 0) Ee("car", along, p.y + p.h - stall * .55, Math.PI / 2, { parked: !0 });
        } else {
          Ee("car", p.x + stall * .55, along, 0, { parked: !0 });
          if (i % 4 === 0) Ee("car", p.x + p.w - stall * .55, along, 0, { parked: !0 });
        }
      }
    };
    for (const p of CITY48.parkingLots) parkCars(p);
    // 자동차 판매점 전시 차량(대로변 앞마당, 출입문 동쪽을 비움)
    for (let i = 0; i < 3; i++) Ee("car", 6070 + i * 80, 2335, 0, { parked: !0 });
    // 가로등 — 중앙 대로/가로 대로 보도
    const lampY = [280, 760, 1450, 2200, 2900, 3500];
    for (const y of lampY) {
      if (y > NORTH - 80) continue;
      Vt(3800 - 89, y); Vt(3800 + 89, y);
    }
    for (const x of [700, 1500, 2300, 3000, 4600, 5600, 6600, 7300]) {
      Vt(x, 1250 - 89); Vt(x, 2550 + 89);
    }
    // 공원/광장 벤치
    _t(4470, 1780, Math.PI / 2); _t(4470, 2020, -Math.PI / 2);
    _t(4230, 1900, 0); _t(4710, 1900, Math.PI);
    _t(200, 3070, 0); _t(600, 3070, 0);
    _t(2800, 1470, -Math.PI / 2); _t(3955, 1955, 0);
    // 거리 소품 — 쓰레기통/소화전(보도 위, 출입구와 겹치지 않게)
    $t(3711, 1600); $t(3889, 2200); $t(2600, 1330); $t(3000, 1170);
    Nt(3711, 1150); Nt(3889, 2650);
    // 마켓 노점·화단·테이블·자판기
    ct(2655, 1400, 60, 28, "stall", { solid: !0, mat: "wood", hp: 90 });
    ct(2820, 1540, 60, 28, "stall", { solid: !0, mat: "wood", hp: 90 });
    ct(2650, 1550, 30, 14, "planter46", { solid: !0, mat: "wood", hp: 50 });
    ct(2860, 1415, 30, 14, "planter46", { solid: !0, mat: "wood", hp: 50 });
    ct(2690, 1528, 34, 26, "table", { solid: !0, mat: "wood", hp: 60 });
    ct(2670, 1534, 16, 16, "chair", { solid: !0, mat: "wood", hp: 30, sittable: !0, face: Math.PI / 2 });
    ct(2645, 1470, 20, 30, "vending", { solid: !0, mat: "metal", hp: 90 });
    ct(2890, 1460, 20, 30, "vending", { solid: !0, mat: "metal", hp: 90 });
    // 중앙 공원 가장자리 수풀 + 공원 가로등
    for (let i = 0; i < 6; i++) {
      const hx = 3960 + i * 180;
      if (Math.abs(hx - 4470) < 50) continue;
      ct(hx, 1358, 18, 14, "hedge46", { solid: !0, mat: "wood", hp: 40 });
      ct(hx, 2435, 18, 14, "hedge46", { solid: !0, mat: "wood", hp: 40 });
    }
    for (const [px, py] of [[3930, 1385], [5000, 1385], [3930, 2415], [5000, 2415]]) Vt(px, py);
    // 자전거 거치 — 공원 게이트/운동장
    Ee("bike", 3940, 1975, 0, { parked: !0 });
    Ee("bike", 830, 3070, 0, { parked: !0 });
  })();
