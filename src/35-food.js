  // ===== [v15] 매장 음식 진열 · 쇼핑 · 소지품(음식) 시스템 =====================
  // 편의점/마트에 실제 음식이 진열되고, 집어 인벤토리(6~9번)에 넣을 수 있다.
  // 계산대/직원에게 E로 결제하고, 무단 반출 시 직원이 목격하면 신고된다.
  // 음식을 선택하면 손에 들고, 좌클릭으로 던지거나 E로 먹을 수 있다.
  const FOODS = {
      gimbap:   { name: "삼각김밥",   price: 1700, heal: 10, st: 5,  col: "#2f4a34", edge: "#8fbf9a", w: 6, h: 6 },
      ramen:    { name: "컵라면",     price: 1200, heal: 6,  st: 8,  col: "#c23a30", edge: "#e8b0a8", w: 5, h: 7 },
      dosirak:  { name: "도시락",     price: 5500, heal: 24, st: 10, col: "#8a5a2a", edge: "#d8b070", w: 9, h: 6 },
      water:    { name: "생수",       price: 900,  heal: 0,  st: 6,  col: "#7ab0d4", edge: "#d4e8f4", w: 4, h: 7 },
      snack:    { name: "과자",       price: 1500, heal: 4,  st: 6,  col: "#e0a83a", edge: "#f4d8a0", w: 7, h: 5 },
      coffee:   { name: "커피",       price: 1500, heal: 2,  st: 16, col: "#4a2e1c", edge: "#a8845a", w: 4, h: 6 },
      milk:     { name: "우유",       price: 1900, heal: 6,  st: 8,  col: "#e8e4da", edge: "#7ab0d4", w: 4, h: 7 },
      icecream: { name: "아이스크림", price: 1300, heal: 3,  st: 5,  col: "#d97fa4", edge: "#f4d0de", w: 4, h: 7 },
      bread:    { name: "식빵",       price: 2200, heal: 12, st: 6,  col: "#d8b878", edge: "#f0e2c0", w: 7, h: 6 },
      apple:    { name: "사과",       price: 1000, heal: 8,  st: 4,  col: "#c23a30", edge: "#e8a08a", w: 5, h: 5 },
      juice:    { name: "주스",       price: 2100, heal: 4,  st: 10, col: "#e8a13a", edge: "#f8dca0", w: 4, h: 7 },
      yogurt:   { name: "요구르트",   price: 1600, heal: 5,  st: 7,  col: "#f2efe6", edge: "#d97fa4", w: 5, h: 5 },
      // [v42] 낚시로 잡는 생선 — 종합마트 낚싯대로 강/연못에서 획득
      fish:     { name: "붕어",       price: 3000, heal: 12, st: 10, col: "#7a8a6a", edge: "#d8cba0", w: 8, h: 4 },
      trout:    { name: "송어",       price: 5200, heal: 20, st: 14, col: "#6a7a8a", edge: "#e8a0a0", w: 9, h: 4 }
    },
    foodItems = [];
  function addFood(id, x, y) {
    foodItems.push({ id: id, x: x, y: y, taken: !1, respawnT: 0 })
  }
  {
    // [v17] 진열 좌표를 '실존하는 가구'에 맞춰 동적으로 배치한다.
    // 문 통로 확보를 위해 삭제된 선반에는 놓이지 않아 바닥에 떨어진 음식이 생기지 않는다.
    const inB = (b, t) => t.x + t.w / 2 >= b.x && t.x + t.w / 2 <= b.x + b.w && t.y + t.h / 2 >= b.y && t.y + t.h / 2 <= b.y + b.h,
      shelvesOf = b => ft.filter(t => !t.broken && "shelf" === t.kind && inB(b, t)).sort((a, c) => a.y - c.y || a.x - c.x),
      fridgesOf = b => ft.filter(t => !t.broken && "fridge" === t.kind && inB(b, t)).sort((a, c) => a.y - c.y || a.x - c.x),
      tablesOf = b => ft.filter(t => !t.broken && "table" === t.kind && inB(b, t)).sort((a, c) => a.y - c.y || a.x - c.x);
    // 가구 한 개 위에 한 줄 진열 — 가구 폭에 맞춰 간격을 자동 조정한다
    const layRow = (r, ids) => {
      if (!r) return;
      const n = ids.length,
        step = n > 1 ? Math.min(20, (r.w - 16) / (n - 1)) : 0,
        x0 = r.x + (r.w - step * (n - 1)) / 2,
        y = r.y + r.h / 2;
      ids.forEach((t, e) => addFood(t, x0 + step * e, y))
    };
    // 편의점(St): 선반 = 식사·간식, 냉장고 = 음료·냉제과
    const cuSnack = [["gimbap", "ramen", "snack", "bread"], ["snack", "yogurt", "icecream", "bread"], ["gimbap", "ramen", "juice", "dosirak"], ["bread", "snack", "yogurt", "gimbap"]],
      cuDrink = [["water", "milk", "juice"], ["coffee", "yogurt", "icecream"], ["water", "coffee", "juice"], ["water", "juice", "milk"]];
    shelvesOf(St).forEach((r, i) => layRow(r, cuSnack[i % cuSnack.length]));
    fridgesOf(St).forEach((r, i) => layRow(r, cuDrink[i % cuDrink.length]));
    // 마트(Pt): 과일 진열대 신설, 선반 3열 × 좌우 + 냉장고
    ct(Pt.x + 18, Pt.y + 108, 62, 20, "table", {
      solid: !0,
      mat: "wood",
      hp: 60
    }), ct(Pt.x + 18, Pt.y + 144, 62, 20, "table", {
      solid: !0,
      mat: "wood",
      hp: 60
    });
    const martMix = [["ramen", "snack", "gimbap", "bread", "dosirak"], ["water", "juice", "milk", "coffee", "snack"], ["dosirak", "bread", "gimbap", "ramen", "snack"], ["milk", "water", "juice", "yogurt", "icecream"], ["snack", "bread", "ramen", "gimbap", "dosirak"], ["coffee", "juice", "water", "milk", "snack"]];
    shelvesOf(Pt).forEach((r, i) => layRow(r, martMix[i % martMix.length]));
    fridgesOf(Pt).forEach(r => layRow(r, ["icecream", "yogurt", "milk", "juice"]));
    tablesOf(Pt).forEach(r => layRow(r, ["apple", "apple", "apple"]))
  }
  function unpaidFoods() {
    return Ua.foods ? Ua.foods.filter(t => !t.paid) : []
  }
  function unpaidTotal() {
    return unpaidFoods().reduce((t, e) => t + e.price, 0)
  }
  // 던진 음식 투사체
  const FD = [];
  function throwFood() {
    const t = Ua.foods[Ua.fslot],
      e = t && FOODS[t.id];
    if (!e || Ua.dead || Ua.veh || Ua.sitting || Ua.bookT > 0 || Ua.robT >= 0 || Ua.taserT > 1.6) return;
    Ua.cool = .45, Ua.foods.splice(Ua.fslot, 1), Ua.fslot = -1, Rl();
    const a = Hl(),
      l = Ua.x + Math.cos(a) * 16,
      o = Ua.y + Math.sin(a) * 16;
    FD.push({
      x: l,
      y: o,
      dx: Math.cos(a),
      dy: Math.sin(a),
      v: 420,
      dist: 0,
      max: 360,
      id: t.id,
      z: 14,
      vz: 60,
      dead: !1
    }), L.thud(0, .4), vo(.02, l, o, !0)
  }
  function foodSplat(px, py, id, wallHit) {
    const o = FOODS[id].col;
    for (let n = 0; n < 9; n++) x.push({
      x: px + e(-4, 4),
      y: py + e(-4, 4),
      vx: e(-110, 110),
      vy: e(-90, 60),
      life: e(.15, .35),
      max: .35,
      drag: 5,
      len: 1.6,
      w: 1.8,
      col: o
    });
    for (let n = 0; n < 3; n++) v.push({
      x: px + e(-4, 4),
      y: py + e(-4, 4),
      r: e(1.5, 3),
      col: o,
      a: .5,
      age: 0,
      fade: 12
    });
    L.thud(0, .5), wallHit && L.impact("wood", 0, .5)
  }
  // ===== [v15] 음식 시스템 끝 =================================================

  // ===== [v17] 실물 같은 음식 스프라이트 — 종류별 실제 모양을 그린다 ============
  function drawFoodSprite(id, x, y) {
    const d = FOODS[id];
    if (!d) return;
    const W = d.w, H = d.h;
    B.save(), B.translate(x, y);
    if ("gimbap" === id) {
      // 삼각김밥: 김 삼각형 + 밥 + 충전물
      B.fillStyle = "#20342a", B.beginPath(), B.moveTo(0, -H), B.lineTo(W + 1.2, H), B.lineTo(-W - 1.2, H), B.closePath(), B.fill();
      B.fillStyle = "#e8e2d2", B.beginPath(), B.moveTo(0, -H + 2.8), B.lineTo(W - 2.6, H - 1.8), B.lineTo(-W + 2.6, H - 1.8), B.closePath(), B.fill();
      B.fillStyle = "#c88a4a", B.beginPath(), B.arc(0, H - 4.4, 1.8, 0, 6.2832), B.fill();
      B.fillStyle = "rgba(190,60,50,.85)", B.beginPath(), B.arc(-2.6, H - 4.2, 1.1, 0, 6.2832), B.fill()
    } else if ("ramen" === id) {
      // 컵라면: 테이퍼진 컵 + 뚜껑 + 브랜드 밴드
      B.fillStyle = "#d8d3c6", B.beginPath(), B.moveTo(-W, -H + 2.4), B.lineTo(W, -H + 2.4), B.lineTo(W - 1.6, H), B.lineTo(-W + 1.6, H), B.closePath(), B.fill();
      B.fillStyle = "#c23a30", B.fillRect(-W + 1.2, -.4, 2 * W - 2.4, H - 2.6);
      B.fillStyle = "#efe9d6", B.beginPath(), B.ellipse(0, -H + 2.4, W, 2, 0, 0, 6.2832), B.fill();
      B.strokeStyle = "rgba(0,0,0,.25)", B.lineWidth = .8, B.stroke();
      B.fillStyle = "rgba(255,255,255,.85)", B.fillRect(-W + 2.2, 1.2, 2 * W - 4.4, 1.8)
    } else if ("dosirak" === id) {
      // 도시락: 검은 반찬통 + 반찬 칸
      B.fillStyle = "#26262a", f(B, -W, -H, 2 * W, 2 * H, 2), B.fill();
      B.fillStyle = "#3a3a42", f(B, -W + 1.6, -H + 1.6, 2 * W - 3.2, 2 * H - 3.2, 1.5), B.fill();
      B.fillStyle = "#e8e2d2", B.beginPath(), B.ellipse(-2.6, -.4, 3, 2.4, 0, 0, 6.2832), B.fill();
      B.fillStyle = "#c88a4a", B.beginPath(), B.ellipse(2.8, -1.2, 2, 1.5, 0, 0, 6.2832), B.fill();
      B.fillStyle = "#5a8a4a", B.beginPath(), B.ellipse(2.6, 2, 2, 1.4, 0, 0, 6.2832), B.fill()
    } else if ("water" === id) {
      // 생수: 병 몸통 + 파란 라벨 + 뚜껑
      B.fillStyle = "rgba(122,176,212,.9)", f(B, -W, -H + 2.6, 2 * W, 2 * H - 2.6, 2.4), B.fill();
      B.fillStyle = "#3d6f94", f(B, -W + 1, -H + 5.4, 2 * W - 2, H - 6.6, 1), B.fill();
      B.fillStyle = "#e8f2f8", B.fillRect(-W + 1.4, -.8, 2 * W - 2.8, 3);
      B.fillStyle = "#4a90b8", f(B, -1.6, -H - 1, 3.2, 2.6, .8), B.fill()
    } else if ("milk" === id) {
      // 우유: 지붕형(게이블) 팩
      B.fillStyle = "#f2efe6", f(B, -W, -H + 2, 2 * W, 2 * H - 2, 1), B.fill();
      B.fillStyle = "#dcd8cc", B.beginPath(), B.moveTo(-W, -H + 2), B.lineTo(-W + 1.6, -H), B.lineTo(W - 1.6, -H), B.lineTo(W, -H + 2), B.closePath(), B.fill();
      B.fillStyle = "#7ab0d4", B.fillRect(-W + 1, -1, 2 * W - 2, 2.6)
    } else if ("juice" === id) {
      // 주스: 팩 + 빨대
      B.fillStyle = "#e8a13a", f(B, -W, -H + 2, 2 * W, 2 * H - 2, 1), B.fill();
      B.fillStyle = "#dcd8cc", B.beginPath(), B.moveTo(-W, -H + 2), B.lineTo(-W + 1.6, -H), B.lineTo(W - 1.6, -H), B.lineTo(W, -H + 2), B.closePath(), B.fill();
      B.fillStyle = "rgba(255,255,255,.75)", B.fillRect(-W + 1, -1, 2 * W - 2, 2.2);
      B.strokeStyle = "#e8d84a", B.lineWidth = 1, B.beginPath(), B.moveTo(W - 2, -H + 3), B.lineTo(W + 1.2, -H - 2.2), B.stroke()
    } else if ("coffee" === id) {
      // 커피: 종이컵 + 뚜껑 + 컵홀더 밴드
      B.fillStyle = "#e8e4da", f(B, -W, -H, 2 * W, 2 * H, 1.6), B.fill();
      B.fillStyle = "#4a2e1c", f(B, -W, -.4, 2 * W, H - .6, 1), B.fill();
      B.fillStyle = "#8a6a4a", f(B, -W - .4, -H, 2 * W + .8, 2.2, 1), B.fill();
      B.fillStyle = "rgba(255,255,255,.5)", B.fillRect(-W + 1, -2.2, 2 * W - 2, 1.4)
    } else if ("icecream" === id) {
      // 아이스크림: 콘 + 스쿠프
      B.fillStyle = "#d8a868", B.beginPath(), B.moveTo(-W, H), B.lineTo(0, -H + 2), B.lineTo(W, H), B.closePath(), B.fill();
      B.strokeStyle = "rgba(120,80,40,.5)", B.lineWidth = .7, B.stroke();
      B.fillStyle = d.col, B.beginPath(), B.arc(0, -H + 2, W - .4, 0, 6.2832), B.fill();
      B.fillStyle = d.edge, B.beginPath(), B.arc(-1.4, -H + 1.2, 1.2, 0, 6.2832), B.fill()
    } else if ("bread" === id) {
      // 식빵: 껍질 + 안쪽 결
      B.fillStyle = "#c89858", f(B, -W, -H, 2 * W, 2 * H, 2.4), B.fill();
      B.fillStyle = "#ecdcb8", f(B, -W + 1.6, -H + 1.8, 2 * W - 3.2, 2 * H - 3.4, 1.8), B.fill();
      B.fillStyle = "rgba(200,150,88,.6)", B.fillRect(-W + 1.6, -H + 3, 2 * W - 3.2, 1)
    } else if ("apple" === id) {
      // 사과: 하이라이트 + 줄기 + 잎
      B.fillStyle = "#c23a30", B.beginPath(), B.arc(0, .4, W, 0, 6.2832), B.fill();
      B.fillStyle = "rgba(255,255,255,.35)", B.beginPath(), B.arc(-W * .35, -W * .3, W * .34, 0, 6.2832), B.fill();
      B.strokeStyle = "#5a3a1a", B.lineWidth = 1, B.beginPath(), B.moveTo(0, -W + .4), B.lineTo(1, -W - 2), B.stroke();
      B.fillStyle = "#5a8a3a", B.beginPath(), B.ellipse(2.6, -W - 1.6, 2.4, 1.2, -.5, 0, 6.2832), B.fill()
    } else if ("yogurt" === id) {
      // 요구르트: 소병 + 알루미늄 뚜껑 + 라벨
      B.fillStyle = "#f2efe6", f(B, -W, -H + 1, 2 * W, 2 * H - 1, 2), B.fill();
      B.fillStyle = "#d97fa4", B.fillRect(-W + .8, -1.4, 2 * W - 1.6, 3.4);
      B.fillStyle = "#d8d4c8", f(B, -W + .6, -H - .6, 2 * W - 1.2, 2, .8), B.fill()
    } else if ("fish" === id || "trout" === id) {
      // 생선: 유선형 몸통 + 꼬리 + 등지느러미 + 눈 (낚시 보상)
      B.fillStyle = d.col, B.beginPath(), B.ellipse(0, 0, W, H, 0, 0, 6.2832), B.fill();
      B.fillStyle = "rgba(255,255,255,.28)", B.beginPath(), B.ellipse(-1.4, -1.2, W * .72, H * .46, 0, 0, 6.2832), B.fill();
      B.fillStyle = d.edge, B.beginPath(), B.moveTo(W - .5, 0), B.lineTo(W + 4, -H - .5), B.lineTo(W + 4, H + .5), B.closePath(), B.fill();
      B.beginPath(), B.moveTo(-1, -H), B.lineTo(2.2, -H - 3.2), B.lineTo(4, -H), B.closePath(), B.fill();
      B.fillStyle = "#f4f0e6", B.beginPath(), B.arc(-W + 2.4, -.5, 1.4, 0, 6.2832), B.fill();
      B.fillStyle = "#1a1a1a", B.beginPath(), B.arc(-W + 2.7, -.5, .7, 0, 6.2832), B.fill()
    } else {
      // 과자: 봉지 — 양끝 오므라진 크림프 + 라벨 밴드
      B.fillStyle = d.col, B.beginPath(), B.moveTo(-W - 1, -H), B.lineTo(W + 1, -H), B.lineTo(W, H), B.lineTo(-W, H), B.closePath(), B.fill();
      B.fillStyle = "rgba(0,0,0,.18)", B.beginPath(), B.moveTo(-W - 1, -H), B.lineTo(-W + 2, -H), B.lineTo(-W + 1, H), B.lineTo(-W, H), B.closePath(), B.fill();
      B.beginPath(), B.moveTo(W + 1, -H), B.lineTo(W - 2, -H), B.lineTo(W - 1, H), B.lineTo(W, H), B.closePath(), B.fill();
      B.fillStyle = d.edge, f(B, -W + 2, -1.6, 2 * W - 4, 3.4, 1), B.fill();
      B.fillStyle = "rgba(255,255,255,.4)", B.beginPath(), B.ellipse(-W * .3, -H * .4, W * .3, H * .3, -.4, 0, 6.2832), B.fill()
    }
    B.restore()
  }
  // ===== [v17] 음식 스프라이트 끝 ==============================================