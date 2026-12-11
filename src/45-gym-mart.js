  // ===== [v42] 헬스장 · 종합마트 · 농구장 + 생활용품 ==========================
  // 위치: 확장 맵 북서권 하단의 빈 공원 블록(x≈2500..3300, y≈1790..2560).
  //   - 기존 미술관 바로 남쪽, 대로(x=2400/3400, y=2600)로 둘러싸인 접근성 좋은 필지.
  //   - 서쪽: 파워짐(헬스장) / 동쪽: 종합마트 / 두 건물 남쪽: 야외 농구장.
  //   - 헬스장에서 운동하면 Ua.str(힘)이 올라 피해가 세지고 스태미나 소모가 줄어든다.
  //   - 마트에서는 낚싯대·라이터·책·휘발유·운동화·자전거·공·손전등·기타를 판다.
  //   - 농구공은 T(인벤토리)에서 사용해 마우스 방향으로 슛. 골대에 들어가면 +2점.
  // [v48] 3단계 — 남동 주거 블록(6004..7600 × 2645..3246)의 서쪽에 파워짐·종합마트.
  const GYM45 = st({
      x: 6020,
      y: 2680,
      w: 350,
      h: 440,
      name: "파워짐",
      enter: !0,
      doorSide: "b",
      doorPos: 6195,
      doorW: 68,
      floor: "#c9b79a",
      sign: "파워짐",
      signCol: "#b8362e",
      roofCol: "#7a6a5a",
      type: "gym"
    }),
    MART45 = st({
      x: 6380,
      y: 2680,
      w: 425,
      h: 440,
      name: "종합마트",
      enter: !0,
      doorSide: "b",
      doorPos: 6592,
      doorW: 76,
      floor: "#e9e6de",
      sign: "종합마트",
      signCol: "#2a6a4a",
      roofCol: "#6e7a6a",
      type: "mart"
    }),
    COURT45 = { x: 6050, y: 3380, w: 800, h: 280 },
    RIMS45 = [{ x: 6091, y: 3520 }, { x: 6809, y: 3520 }];

  // 기존 공원 소품(나무·벤치·가로등)이 새 건물/코트 안에 걸리면 제거한다.
  // ct()가 만든 충돌벽(p.ob)도 함께 지워야 보이지 않는 벽이 남지 않는다.
  {
    const foot = [GYM45, MART45, COURT45];
    const hit = (x, y) => foot.some(r => x > r.x - 2 && x < r.x + r.w + 2 && y > r.y - 2 && y < r.y + r.h + 2);
    for (let i = ft.length - 1; i >= 0; i--) {
      const p = ft[i];
      if (!hit(p.x + p.w / 2, p.y + p.h / 2)) continue;
      if (p.ob) {
        const zi = Z.indexOf(p.ob);
        zi >= 0 && Z.splice(zi, 1);
      }
      ft.splice(i, 1);
    }
    for (let i = Zt.length - 1; i >= 0; i--) if (hit(Zt[i].x, Zt[i].y)) Zt.splice(i, 1);
  }

  // ---- 건물 내부 -----------------------------------------------------------
  {
    const g = GYM45;
    // 우드 매트 + 운동기구. 문(하단 중앙) 앞 70px는 비워 둔다.
    // 중앙 통로(문 x2675 ↔ 안쪽)를 비우고 기구는 좌우 벽면에 붙인다.
    ct(g.x + 20, g.y + 196, 128, 142, "gymmat45", { mat: "wood" });
    ct(g.x + 26, g.y + 70, 92, 36, "benchpress45", { solid: !0, mat: "metal", hp: 240 });
    ct(g.x + 26, g.y + 148, 112, 22, "dumbbell45", { solid: !0, mat: "metal", hp: 160 });
    ct(g.x + 26, g.y + 246, 90, 20, "pullup45", { solid: !0, mat: "metal", hp: 180 });
    ct(g.x + 42, g.y + 300, 32, 32, "bag45", { solid: !0, mat: "wood", hp: 180 });
    ct(g.x + g.w - 64, g.y + 64, 34, 86, "treadmill45", { solid: !0, mat: "metal", hp: 200 });
    ct(g.x + g.w - 64, g.y + 170, 34, 86, "treadmill45", { solid: !0, mat: "metal", hp: 200 });
    ct(g.x + g.w - 138, g.y + g.h - 82, 112, 30, "counter", { solid: !0, mat: "wood", hp: 160, shop: "gym45" });
    ct(g.x + 18, g.y + g.h - 46, 24, 24, "plant", { solid: !0, mat: "wood", hp: 40 });
    ct(g.x + 150, g.y + 300, 100, 46, "rug", { mat: "wood" });
    ct(g.x + 20, g.y + 12, 160, 18, "poster", { col: "#b8362e" });
    ct(g.x + 206, g.y + 12, 120, 18, "poster", { col: "#2a5a8a" });
  }
  {
    const m = MART45;
    // 진열 선반(좌측 4열) + 냉장고(우측) + 잡화 테이블. 중앙 통로 확보.
    for (let i = 0; i < 4; i++) ct(m.x + 24, m.y + 52 + 58 * i, 154, 22, "shelf", { solid: !0, mat: "wood", hp: 120 });
    ct(m.x + 24, m.y + 296, 154, 22, "shelf", { solid: !0, mat: "wood", hp: 120 });
    for (let i = 0; i < 3; i++) ct(m.x + m.w - 58, m.y + 58 + 76 * i, 44, 60, "fridge", { solid: !0, mat: "metal", hp: 160 });
    ct(m.x + 250, m.y + 58, 90, 44, "table", { solid: !0, mat: "wood", hp: 70 });
    ct(m.x + 250, m.y + 138, 90, 44, "table", { solid: !0, mat: "wood", hp: 70 });
    // shop:"mart"는 기존 음식 계산(pay) 프롬프트와 호환, mart45 플래그는 생활용품 상점 구분
    ct(m.x + m.w - 140, m.y + m.h - 88, 110, 30, "counter", { solid: !0, mat: "wood", hp: 160, shop: "mart", mart45: !0 });
    ct(m.x + 24, m.y + m.h - 52, 34, 26, "carts", { solid: !0, mat: "metal", hp: 60 });
    ct(m.x + m.w - 26, m.y + m.h - 50, 22, 22, "plant", { solid: !0, mat: "wood", hp: 40 });
    // 진열 음식(기존 FOODS 재사용) — 마트다운 볼거리
    const shelfRows = ft.filter(p => "shelf" === p.kind && p.x > m.x && p.x < m.x + m.w && p.y > m.y && p.y < m.y + m.h);
    const mixes = [["ramen", "snack", "gimbap", "bread"], ["water", "juice", "milk", "coffee"], ["dosirak", "bread", "snack", "ramen"], ["milk", "water", "juice", "yogurt"], ["snack", "gimbap", "ramen", "bread"]];
    shelfRows.forEach((r, i2) => {
      const ids = mixes[i2 % mixes.length],
        step = Math.min(22, (r.w - 16) / (ids.length - 1));
      ids.forEach((id, k) => addFood(id, r.x + (r.w - step * (ids.length - 1)) / 2 + step * k, r.y + r.h / 2));
    });
  }
  // ---- 야외 농구장 ---------------------------------------------------------
  ct(COURT45.x, COURT45.y, COURT45.w, COURT45.h, "court45", { solid: !1, mat: "concrete" });
  ct(RIMS45[0].x - 26, RIMS45[0].y - 14, 20, 28, "hoop45", { solid: !0, mat: "metal", hp: 220, mouth: 1 });
  ct(RIMS45[1].x + 6, RIMS45[1].y - 14, 20, 28, "hoop45", { solid: !0, mat: "metal", hp: 220, mouth: -1 });
  ct(COURT45.x + 78, COURT45.y + 230, 150, 26, "scoreboard45", { solid: !1, mat: "metal" });
  ct(COURT45.x + COURT45.w - 228, COURT45.y + 230, 150, 26, "scoreboard45", { solid: !1, mat: "metal" });
  ct(COURT45.x + 12, COURT45.y + 12, 26, 26, "plant", { solid: !0, mat: "wood", hp: 40 });
  ct(COURT45.x + COURT45.w - 38, COURT45.y + 12, 26, 26, "plant", { solid: !0, mat: "wood", hp: 40 });
  // 입구 간판 — 밖에서도 헬스장/마트를 알아보게
  ct(GYM45.x + GYM45.w / 2 - 74, GYM45.y + GYM45.h + 4, 148, 22, "shopSign45", { solid: !1, text: "파워짐", bg: "#8a2f2a" });
  ct(MART45.x + MART45.w / 2 - 82, MART45.y + MART45.h + 4, 164, 22, "shopSign45", { solid: !1, text: "종합마트", bg: "#2a6a4a" });

  // ---- 생활용품 데이터 ------------------------------------------------------
  const MART_STOCK45 = [
    { id: "rod", name: "낚싯대", price: 18e3, unique: 1, ds: "강·호수 물가에서 E → 낚시 (붕어·송어)" },
    { id: "lighter", name: "라이터", price: 1500, unique: 1, ds: "뿌린 휘발유에 불을 붙인다" },
    { id: "book", name: "책", price: 12e3, unique: 1, ds: "T에서 읽기 — 스태미나 회복" },
    { id: "gas", name: "휘발유 1통", price: 4e3, ds: "차에 주유하거나 땅에 뿌려 방화" },
    { id: "sneakers", name: "고품질 운동화", price: 35e3, unique: 1, ds: "이동 속도 +16% (구매 즉시 착용)" },
    { id: "bike", name: "자전거", price: 85e3, unique: 1, ds: "마트 앞에 세워준다 — E로 탑승" },
    { id: "baseball", name: "야구공", price: 6e3, unique: 1, ds: "T에서 사용 — 마우스 방향으로 던지기" },
    { id: "soccer", name: "축구공", price: 14e3, unique: 1, ds: "T에서 사용 — 마우스 방향으로 킥" },
    { id: "basketball", name: "농구공", price: 16e3, unique: 1, ds: "농구장에서 슛 — 골대에 넣으면 +2점" },
    { id: "flashlight", name: "손전등", price: 9e3, unique: 1, ds: "L키로 켜고 끄기 — 밤 시야 확보" },
    { id: "guitar", name: "기타", price: 45e3, unique: 1, ds: "T에서 연주 — 시민들이 반응한다" }
  ];
  const GEAR_NAME45 = {};
  for (const it of MART_STOCK45) GEAR_NAME45[it.id] = it.name;

  let score45 = 0,
    gymTrainer45 = null,
    gymClerk45 = null,
    bobber45 = null,
    puddles45 = [],
    balls45 = [],
    init45Done = !1;

  // ---- 초기화(첫 틱, Ua·R 준비 후) ---------------------------------------
  function initGymMart45() {
    if (init45Done) return;
    init45Done = !0;
    const g = Ua.gear || (Ua.gear = {});
    for (const it of MART_STOCK45) void 0 === g[it.id] && (g[it.id] = 0);
    Ua.str = Ua.str || 0, Ua.strDmg = 1 + .05 * Ua.str, Ua.staEff = 1 + .035 * Ua.str;
    Ua.holdBall45 = null, Ua.fishT45 = 0, Ua.flash45 = !1;
    Ua.trainRep45 = 0, Ua.trainT45 = 0, Ua.trainCd45 = 0, Ua.readCd45 = 0, Ua.guitarT45 = 0;
    // 트레이너 — 근육질 + 민소매(탱크톱) 회색 운동 셔츠 + 흰 머리띠
    // [v44] 사용자 요청: 팔은 셔츠 밖으로 내놓고(민소매), 옷은 몸통만 감싸며 회색.
    const tr = Gl(GYM45.x + 214, GYM45.y + 338, "staff");
    tr.role = "trainer45", tr.nm = "헬스 트레이너", tr.home = { x: GYM45.x + 214, y: GYM45.y + 338 };
    tr.tx = tr.x, tr.ty = tr.y, tr.state = "wander", tr.cs = .84, tr.speed = 70;
    tr.pal.uni = "#8a8f96", tr.pal.trim = "#b4b8bd", tr.pal.pant = "#2a2e36", tr.pal.shoe = "#f2f2ee";
    tr.pal.bag = !1, tr.pal.sbag = !1, tr.pal.jk = null;
    // [v44] 민소매 렌더 플래그 — 팔을 피부색으로, 어깨를 셔츠 밖으로 그린다(ra).
    tr.pal.sleeveless = !0, tr.pal.ss = !1;
    tr.pal.hat = "headband", tr.pal.hatCol = "#f2f2ee";
    gymTrainer45 = tr;
    // 마트 점원 — 초록 앞치마
    const cl = Gl(MART45.x + 300, MART45.y + 330, "staff");
    cl.role = "clerk45", cl.nm = "마트 점원", cl.home = { x: MART45.x + 300, y: MART45.y + 330 };
    cl.tx = cl.x, cl.ty = cl.y, cl.state = "wander", cl.cs = .7;
    cl.pal.uni = "#3a6a4a", cl.pal.pant = "#2f333b", cl.pal.apron = !0;
    cl.pal.bag = !1, cl.pal.sbag = !1;
    gymClerk45 = cl;
  }

  // ---- 마트 상점 UI ---------------------------------------------------------
  function renderMart45() {
    const title = document.getElementById("shopTitle"),
      money = document.getElementById("shopMoney"),
      list = document.getElementById("shopItems"),
      g = Ua.gear || {};
    title.textContent = "종합마트 — 생활용품 · 운동용품";
    money.textContent = "소지금 ₩" + c(Ua.money) + " · 힘 Lv." + (Ua.str || 0) + " (피해 +" + Math.round((Ua.strDmg - 1) * 100) + "%)";
    let html = '<div style="font-size:11px;letter-spacing:2px;opacity:.6;margin:2px 0 8px">— 진열대 —</div>';
    for (const it of MART_STOCK45) {
      const owned = it.unique && (g[it.id] || 0) > 0;
      const cnt = it.id === "gas" && g.gas ? ' <span style="opacity:.6">×' + g.gas + "</span>" : "";
      html += '<div class="sitem' + (owned ? " owned" : "") + '" data-gid="' + it.id + '"><div><div class="nm">' + it.name + cnt + '</div><div class="ds">' + it.ds + '</div></div><div class="pr">' + (owned ? "보유 중" : "₩" + c(it.price)) + "</div></div>";
    }
    list.innerHTML = html;
    for (const el of list.querySelectorAll(".sitem")) el.addEventListener("click", () => buyMart45(el.dataset.gid));
  }

  function openMart45() {
    al = !0, renderMart45(), document.getElementById("shop").classList.add("on"), L.door();
  }

  function buyMart45(id) {
    const it = MART_STOCK45.find(t => t.id === id);
    if (!it) return;
    const g = Ua.gear || (Ua.gear = {});
    if (it.unique && (g[id] || 0) > 0) return Ml("이미 가지고 있다 — " + it.name), void L.dry();
    if (Ua.money < it.price) return Ml("돈이 부족하다 — ₩" + c(it.price)), void L.dry();
    Ua.money -= it.price, kl(), L.cash(), L.register();
    g[id] = (g[id] || 0) + 1;
    if ("sneakers" === id) {
      Ua.strDmg = 1 + .05 * Ua.str, Ml("고품질 운동화 착용 — 이동 속도 +16%");
    } else if ("bike" === id) {
      spawnBike45();
      Ml("자전거 구매 — 마트 앞에 세워뒀다 (E 탑승)");
    } else if ("gas" === id) {
      Ml("휘발유 1통 구매 — T에서 사용 (차 주유 / 방화)");
    } else if ("rod" === id) {
      Ml("낚싯대 구매 — 물가에서 E로 낚시");
    } else if ("flashlight" === id) {
      Ml("손전등 구매 — L키로 켜고 끄기");
    } else if ("baseball" === id || "soccer" === id || "basketball" === id) {
      Ml(it.name + " 구매 — T에서 사용해 던지기/슛");
    } else Ml(it.name + " 구매 완료");
    renderMart45();
  }

  function spawnBike45() {
    const b = Ee("bike", MART45.x + 26, MART45.y + MART45.h + 20, 0, {});
    b.parked = !0, b.ai = null, b.fuel = 100;
    for (let k = 0; k < 8; k++) x.push({
      x: b.x + e(-10, 10), y: b.y + e(-10, 10), vx: e(-40, 40), vy: e(-40, 40),
      life: e(.1, .2), max: .2, drag: 5, len: 1, w: 1, col: "#ffd76a"
    });
    return b;
  }

  // ---- T 인벤토리 생활용품 섹션 --------------------------------------------
  function buildGear45() {
    const box = document.getElementById("invGear");
    if (!box) return;
    const g = Ua.gear || {};
    let html = '<div style="font-size:11px;letter-spacing:1px;margin:2px 0 6px;opacity:.8">힘 Lv.' + (Ua.str || 0) + " — 피해 +" + Math.round((Ua.strDmg - 1) * 100) + "% · 스태미나 소모 -" + Math.round((1 - 1 / Ua.staEff) * 100) + "%</div>";
    let any = !1;
    for (const it of MART_STOCK45) {
      if (!(g[it.id] > 0)) continue;
      any = !0;
      const state = "flashlight" === it.id ? (Ua.flash45 ? "켜짐" : "꺼짐")
        : "sneakers" === it.id ? "착용 중"
        : "gas" === it.id ? "×" + g.gas
        : "bike" === it.id ? "보유"
        : Ua.holdBall45 === it.id ? "들고 있음"
        : "사용";
      html += '<div class="icell" data-g="' + it.id + '"><span class="in">' + it.name + '</span><span class="ia">' + state + "</span></div>";
    }
    if (!any) html += '<div style="font-size:11px;opacity:.5">생활용품이 없다 — 종합마트에서 구매하자</div>';
    box.innerHTML = html;
    for (const el of box.querySelectorAll(".icell")) el.addEventListener("click", () => useGear45(el.dataset.g));
  }

  // ---- 생활용품 사용 -------------------------------------------------------
  function useGear45(id) {
    const g = Ua.gear || {};
    if (!(g[id] > 0)) return Ml("가지고 있지 않다 — 종합마트에서 구매하자"), void L.dry();
    if (invOn30) closeInv30();
    if (Ua.dead) return;
    if ("rod" === id) return void startFishing45();
    if ("lighter" === id) return void igniteGas45();
    if ("gas" === id) return void pourGas45();
    if ("book" === id) return void readBook45();
    if ("sneakers" === id) return void Ml("이미 고품질 운동화를 착용 중이다 (이동 +16%)");
    if ("bike" === id) return void deployBike45();
    if ("flashlight" === id) {
      Ua.flash45 = !Ua.flash45, L.door(), Ml(Ua.flash45 ? "손전등 켬 — 밤 시야가 밝아진다" : "손전등 끔");
      return void (invOn30 === !1 && buildGear45());
    }
    if ("guitar" === id) return void playGuitar45();
    if ("baseball" === id || "soccer" === id || "basketball" === id) {
      if (Ua.holdBall45 === id) {
        // 인벤토리는 일시정지라 마우스 월드 좌표가 낡았다 — 다음 프레임에 현재 조준으로 던진다.
        Ua.pendingThrow45 = id;
        Ml("던질 준비 — 게임으로 돌아가 마우스를 겨냥하세요");
        return;
      }
      if (Ua.holdBall45) return Ml("다른 공을 들고 있다 — 먼저 던져라"), void L.dry();
      // 같은 종류의 공이 바닥에 있으면 회수하고 든다 — 공 개수 1개 유지(무한 생성 방지)
      for (let k = balls45.length - 1; k >= 0; k--) {
        const b = balls45[k];
        if (b.kind !== id) continue;
        const pi = ft.indexOf(b.p);
        pi >= 0 && ft.splice(pi, 1);
        balls45.splice(k, 1);
      }
      Ua.holdBall45 = id, L.door(), Ml(GEAR_NAME45[id] + "을 들었다 — E로 슛/던지기 (T에서 다시 누르면 자동 조준)");
      return;
    }
  }

  function readBook45() {
    if ((Ua.readCd45 || 0) > 0) return Ml("방금 읽었다 — 잠시 쉬자"), void L.dry();
    if (Ua.veh) return Ml("차 안에서는 읽기 힘들다"), void L.dry();
    Ua.readCd45 = 18, Ua.st = Math.min(100, Ua.st + 34), Ua.exhaust = !1;
    L.door(), Ml("책을 읽었다 — 마음이 차분해지고 스태미나 +34"), Tl();
  }

  function playGuitar45() {
    if (Ua.veh || Ua.sitting) return Ml("여기서는 연주하기 어렵다"), void L.dry();
    Ua.guitarT45 = 6, Ua.noteT45 = 0;
    L.init(), L.guitar();
    Ml("기타 연주 시작 — 지나가는 사람들이 발걸음을 멈춘다");
    for (const t of R) {
      if (t.dead || s(t.x, t.y, Ua.x, Ua.y) > 400 * 400) continue;
      if ("staff" === t.behavior || "guard" === t.behavior || "medic" === t.behavior || t.downT > 0) continue;
      t.chatT = 1.4, Math.random() < .3 && Ea(t, ["멋진데요?", "기타 치는 사람이네.", "한 곡 더!"][a(0, 2)], "#f2f2ee");
    }
  }

  function deployBike45() {
    let near = null;
    for (const c of A) if ("bike" === c.kind && !c.wrecked && Math.hypot(c.x - Ua.x, c.y - Ua.y) < 2200) near = c;
    if (near) return Ml("자전거는 근처에 세워져 있다 — E로 탑승"), void L.dry();
    const b = Ee("bike", Ua.x + 34, Ua.y + 8, Ua.ang, {});
    b.parked = !0, b.ai = null, b.fuel = 100;
    Ml("자전거를 꺼냈다"), L.door();
  }

  // ---- 낚시 ----------------------------------------------------------------
  function riverPoint45() {
    let best = null;
    if (typeof EXP === "undefined" || !EXP.river) return null;
    for (const s2 of EXP.river.center) {
      if (Math.abs(s2.x - Ua.x) > 240) continue;
      const edge = Math.abs(Ua.y - s2.y) - s2.w;
      if (edge > 44 || edge < -24) continue;
      if (!best || edge < best.edge) {
        const side = Ua.y >= s2.y ? 1 : -1;
        best = { x: Ua.x, y: s2.y + side * s2.w * .62, edge: Math.max(0, edge) };
      }
    }
    const p = EXP.nePark && EXP.nePark.pond;
    if (p) {
      const dx = Ua.x - p.x, dy = Ua.y - p.y,
        q = Math.hypot(dx / p.rx, dy / p.ry);
      if (q < 1.5) {
        const k = Math.min(1, .9 / Math.max(.2, q));
        const cand = { x: p.x + dx * k, y: p.y + dy * k, edge: Math.max(0, (q - 1) * p.rx) };
        if (!best || cand.edge < best.edge) best = cand;
      }
    }
    return best;
  }

  function startFishing45() {
    if (!(Ua.gear.rod > 0)) return Ml("낚싯대가 없다 — 종합마트에서 구매하자"), void L.dry();
    if (Ua.fishT45 > 0) return Ml("이미 낚싯대를 드리우고 있다 — 가만히 기다려라"), void L.dry();
    if (Ua.dead || Ua.veh || Ua.sitting) return Ml("지금은 낚시할 수 없다"), void L.dry();
    const wp = riverPoint45();
    if (!wp) return Ml("물가(강·연못)에 더 가까이 가야 낚시할 수 있다"), void L.dry();
    removeBobber45();
    bobber45 = ct(wp.x - 5, wp.y - 5, 10, 10, "bobber45", { solid: !1 });
    bobber45.bob45 = { ph: e(0, t) };
    Ua.fishT45 = e(3.4, 5.6), Ua.fishPt45 = { x: wp.x, y: wp.y };
    Ml("낚싯대를 드리웠다 — 움직이면 낚시가 풀린다. 가만히 기다려라…"), L.splash(0, .35);
  }

  function removeBobber45() {
    if (!bobber45) return;
    const i = ft.indexOf(bobber45);
    i >= 0 && ft.splice(i, 1), bobber45 = null;
  }

  function catchFish45() {
    removeBobber45();
    Ua.fishT45 = 0;
    const id = Math.random() < .22 ? "trout" : "fish",
      fd = FOODS[id];
    if (!fd) return;
    if ((Ua.foods || []).length >= 4) {
      Ml("가방이 가득 차 " + fd.name + "을 놓아줬다");
      return;
    }
    Ua.foods.push({ id: id, price: fd.price, paid: !0 }), Ua.fslot = Ua.foods.length - 1;
    L.cash(), Ml(fd.name + "을(를) 낚았다! — E로 먹기 (체력 +" + fd.heal + ")");
    ma(Ua.x, Ua.y - 24, "+" + fd.name, "#7ad0e8", 13);
    Rl();
  }

  // ---- 휘발유·불 -----------------------------------------------------------
  function nearestCar45(rad) {
    let best = null, bd = (rad || 120) * (rad || 120);
    for (const c of A) {
      if (c.wrecked || "bike" === c.kind) continue;
      const d = s(Ua.x, Ua.y, c.x, c.y);
      if (d < bd) bd = d, best = c;
    }
    return best;
  }

  function refuelCar45(car) {
    if (!car || car.wrecked) return Ml("주유할 차가 근처에 없다"), void L.dry();
    if ("bike" === car.kind) return Ml("자전거에는 휘발유를 넣지 않는다"), void L.dry();
    if (!(Ua.gear.gas > 0)) return Ml("휘발유가 없다"), void L.dry();
    if ((car.fuel ?? 100) >= 99.5) return Ml("탱크가 이미 가득하다"), void L.dry();
    Ua.gear.gas--, car.fuel = Math.min(100, (car.fuel ?? 100) + 55);
    L.door(), Ml("휘발유를 넣었다 — 연료 " + Math.round(car.fuel) + "%");
  }

  function pourGas45() {
    if (!(Ua.gear.gas > 0)) return Ml("휘발유가 없다"), void L.dry();
    const car = nearestCar45(120);
    if (car) return void refuelCar45(car);
    Ua.gear.gas--;
    const p = ct(Ua.x - 26 + e(-3, 3), Ua.y - 12 + e(-3, 3), 52, 24, "puddle45", { solid: !1, mat: "concrete" });
    p.puddle45 = { lit: 0, t: 0, seed: Math.random() * 100, cool: 0 };
    puddles45.push(p);
    L.splash(.4, .5), Ml("휘발유를 땅에 뿌렸다 — 라이터로 불을 붙이면 위험하다");
  }

  function igniteGas45() {
    if (!(Ua.gear.lighter > 0)) return Ml("라이터가 없다"), void L.dry();
    let best = null, bd = 78 * 78;
    for (const p of puddles45) {
      if (p.broken || p.puddle45.lit > 0) continue;
      const d = s(Ua.x, Ua.y, p.x + p.w / 2, p.y + p.h / 2);
      if (d < bd) bd = d, best = p;
    }
    if (!best) return Ml("불을 붙일 휘발유가 근처에 없다 — T에서 휘발유를 뿌려라"), void L.dry();
    best.puddle45.lit = 1, best.puddle45.t = 4.6, best.puddle45.cool = .1;
    L.boom(.55), window.scrFlash38 = Math.max(window.scrFlash38 || 0, .16);
    Ml("휘발유에 불이 붙었다! — 당장 물러나!");
  }

  // ---- 공 던지기/농구 ------------------------------------------------------
  function throwBall45(id) {
    if (Ua.dead || Ua.veh || Ua.sitting) return Ml("지금은 던질 수 없다"), void L.dry();
    if (Ua.holdBall45 !== id) Ua.holdBall45 = id;
    let tx = Number.isFinite(Xa.wx) ? Xa.wx : Ua.x + Math.cos(Ua.ang) * 260,
      ty = Number.isFinite(Xa.wy) ? Xa.wy : Ua.y + Math.sin(Ua.ang) * 260;
    let dist = Math.hypot(tx - Ua.x, ty - Ua.y);
    if (dist < 6) tx = Ua.x + Math.cos(Ua.ang) * 120, ty = Ua.y + Math.sin(Ua.ang) * 120, dist = 120;
    const T = Math.min(1.55, Math.max(.46, dist / 240)),
      z0 = "basketball" === id ? 44 : 34,
      rimH = "basketball" === id ? 74 : 8;
    const p = ct(Ua.x - 8, Ua.y - 8, 16, 16, "ball45", { solid: !1, mat: "rubber" });
    const b = {
      kind: id,
      x: Ua.x + Math.cos(Ua.ang) * 16,
      y: Ua.y + Math.sin(Ua.ang) * 16,
      z: z0,
      vx: (tx - Ua.x) / T,
      vy: (ty - Ua.y) / T,
      vz: (rimH - z0 + 180 * T * T) / T,
      ttl: 40,
      scoreCool: 0,
      p: p
    };
    p.ball45 = b;
    balls45.push(b);
    Ua.holdBall45 = null;
    L.thud(0, .45), Ml("던졌다! (" + GEAR_NAME45[id] + ")");
    invOn30 && closeInv30();
  }

  function pickupBall45(b) {
    if (!b || b.dead) return;
    const i = balls45.indexOf(b);
    i >= 0 && balls45.splice(i, 1);
    const j = ft.indexOf(b.p);
    j >= 0 && ft.splice(j, 1);
    Ua.holdBall45 = b.kind;
    Ml(GEAR_NAME45[b.kind] + "을 주웠다 — T에서 사용");
    L.door();
  }

  function scoreBasket45(b) {
    if (b.scoreCool > 0) return;
    for (const rim of RIMS45) {
      if (Math.hypot(b.x - rim.x, b.y - rim.y) < 30) {
        b.scoreCool = 1.2, score45 += 2;
        ma(rim.x, rim.y - 46, "+2", "#ffd23c", 17);
        Ml("슛 성공! +2점 — 총 " + score45 + "점");
        L.cash();
        for (let k = 0; k < 14; k++) x.push({
          x: rim.x + e(-8, 8), y: rim.y + e(-8, 8), vx: e(-120, 120), vy: e(-120, 120),
          life: e(.15, .3), max: .3, drag: 4, len: 1.2, w: 1.2, col: "#ffd23c"
        });
        return;
      }
    }
  }

  // ---- E 상호작용 프롬프트(Kl()의 add 콜백을 받아 사용) --------------------
  function gymMartPrompts45(add) {
    if (Ua.dead) return;
    const g = Ua.gear || {};
    // 헬스 기구
    for (const p of ft) {
      if ("benchpress45" === p.kind) add(p.x + p.w / 2, p.y + p.h / 2, 50, { type: "train45", eq: "bench", label: "벤치프레스 — E 연타로 운동" });
      else if ("treadmill45" === p.kind) add(p.x + p.w / 2, p.y + p.h / 2, 50, { type: "train45", eq: "tread", label: "러닝머신 — E 연타로 유산소" });
      else if ("bag45" === p.kind) add(p.x + p.w / 2, p.y + p.h / 2, 46, { type: "train45", eq: "bag", label: "복싱 백 — E 연타로 타격" });
      else if ("dumbbell45" === p.kind) add(p.x + p.w / 2, p.y + p.h / 2, 44, { type: "train45", eq: "dumb", label: "덤벨 — E 연타로 근력" });
      else if ("pullup45" === p.kind) add(p.x + p.w / 2, p.y + p.h / 2, 44, { type: "train45", eq: "pull", label: "철봉 — E 연타로 턱걸이" });
      else if ("counter" === p.kind && p.mart45) add(p.x + p.w / 2, p.y + p.h / 2, 66, { type: "shopMart45", label: "종합마트 — 생활용품 둘러보기" });
    }
    // 물가 낚시
    if (g.rod > 0 && !Ua.veh && !Ua.sitting) {
      const wp = riverPoint45();
      wp && add(wp.x, wp.y, 66, { type: "fish45", label: "낚시하기 — 가만히 기다린다" });
    }
    // 휘발유 주유
    if (g.gas > 0) {
      const car = nearestCar45(120);
      car && "bike" !== car.kind && (car.fuel ?? 100) < 99.5 && add(car.x, car.y, 74, { type: "refuel45", car: car, label: "휘발유 넣기 — 연료 " + Math.round(car.fuel ?? 100) + "%" });
    }
    // 불 붙이기
    if (g.lighter > 0) {
      for (const p of puddles45) {
        if (p.broken || p.puddle45.lit > 0) continue;
        const d = s(Ua.x, Ua.y, p.x + p.w / 2, p.y + p.h / 2);
        d < 78 * 78 && add(p.x + p.w / 2, p.y + p.h / 2, 70, { type: "ignite45", label: "라이터로 불 붙이기 — 위험!" });
      }
    }
    // 떨어져 있는 공 줍기
    for (const b of balls45) {
      if (b.dead) continue;
      const d = s(Ua.x, Ua.y, b.x, b.y);
      d < 52 * 52 && add(b.x, b.y, 50, { type: "pickBall45", b: b, label: GEAR_NAME45[b.kind] + " 줍기" });
    }
    // 공을 들고 있으면 E = 슛/던지기
    if (Ua.holdBall45) add(Ua.x, Ua.y, 44, { type: "shoot45", label: (Ua.holdBall45 === "basketball" ? "슛! " : "던지기! ") + "— 마우스를 겨냥" });
  }

  // ---- 헬스 운동 -----------------------------------------------------------
  function train45(eq) {
    if ((Ua.trainCd45 || 0) > 0) return;
    if (Ua.dead || Ua.veh || Ua.sitting) return;
    if (Ua.st < 9) return Ml("스태미나가 부족하다 — 잠시 쉬어라"), void L.dry();
    Ua.trainCd45 = .3, Ua.st = Math.max(0, Ua.st - 8), Ua.trainT45 = 7, Ua.trainRep45 = (Ua.trainRep45 || 0) + 1;
    const names = { bench: "벤치프레스", tread: "러닝머신", bag: "복싱 백", dumb: "덤벨", pull: "철봉" };
    L.thud(0, .4);
    for (let k = 0; k < 6; k++) x.push({
      x: Ua.x + e(-8, 8), y: Ua.y + e(-6, 6), vx: e(-50, 50), vy: e(-70, -15),
      life: e(.12, .24), max: .24, drag: 5, len: 1, w: 1.2, col: "#a8d8f0"
    });
    const rep = Ua.trainRep45 % 5;
    if (rep === 0 && (Ua.str || 0) < 10) {
      Ua.str = (Ua.str || 0) + 1, Ua.strDmg = 1 + .05 * Ua.str, Ua.staEff = 1 + .035 * Ua.str;
      ma(Ua.x, Ua.y - 30, "힘 +1", "#ffd23c", 15);
      Ml("힘 Lv." + Ua.str + "! 피해 +" + Math.round((Ua.strDmg - 1) * 100) + "% · 스태미나 소모 -" + Math.round((1 - 1 / Ua.staEff) * 100) + "%");
      Tl();
    } else Ml(names[eq] + " " + rep + "/5 — 좋다, 계속 가자!");
  }

  // ---- 메인 틱(v30Tick에서 호출) ------------------------------------------
  function gymMartTick45(dt) {
    if (!init45Done) return;
    // 주의: 이 파일의 `g`는 파티클 배열(10-core-util)이다. 장비는 Ua.gear로 직접 접근한다.
    // [v42] 인벤토리에서 '던지기'를 예약했다면 게임이 재개된 첫 프레임에 현재 조준으로 발사
    if (Ua.pendingThrow45 && !al) {
      const pid = Ua.pendingThrow45;
      Ua.pendingThrow45 = null;
      Ua.holdBall45 === pid && throwBall45(pid);
    }
    Ua.trainCd45 = Math.max(0, (Ua.trainCd45 || 0) - dt);
    Ua.trainT45 = Math.max(0, (Ua.trainT45 || 0) - dt);
    Ua.readCd45 = Math.max(0, (Ua.readCd45 || 0) - dt);
    Ua.noteT45 = (Ua.noteT45 || 0) - dt;
    // --- 트레이너가 운동 중인 플레이어에게 다가와 조언 ---
    if (gymTrainer45 && !gymTrainer45.dead) {
      const tr = gymTrainer45, d = Math.hypot(tr.x - Ua.x, tr.y - Ua.y);
      if (Ua.trainT45 > 0 && !Ua.veh && !Ua.dead && d < 560 && "flee" !== tr.state && "reporting" !== tr.state && "stun" !== tr.state) {
        if (d > 62) {
          tr.behavior = "normal", tr.state = "wander", tr.tx = Ua.x + 40, tr.ty = Ua.y + 12, tr.path = null;
        } else {
          tr.vx *= .82, tr.vy *= .82, tr.idleT = .4,
          tr.idleBase = Math.atan2(Ua.y - tr.y, Ua.x - tr.x);
          if ((Ua.adviceCd45 || 0) <= 0) {
            Ua.adviceCd45 = 9;
            Ea(tr, ["자세가 무너졌어. 코어에 힘을 줘!", "숨은 내쉬면서! 반동은 천천히.", "오늘 세트 하나 더 가자. 파이팅!", "물 마셔가며 해. 근육은 쉴 때 자라.", "무게보다 정확한 자세가 먼저야."][a(0, 4)], "#ffd76a");
          }
        }
      } else {
        Ua.adviceCd45 = Math.max(0, (Ua.adviceCd45 || 0) - dt);
        if ("staff" !== tr.behavior && "flee" !== tr.state && "reporting" !== tr.state && "stun" !== tr.state)
          tr.behavior = "staff", tr.state = "wander", tr.home = { x: GYM45.x + 214, y: GYM45.y + 338 }, tr.path = null;
      }
    }
    // --- 낚시 ---
    if (Ua.fishT45 > 0) {
      if (Ua.dead || Ua.veh || Ua.sitting || Math.hypot(Ua.vx, Ua.vy) > 42) {
        Ua.fishT45 = 0, removeBobber45(), Ml("움직여서 낚시가 풀렸다");
      } else {
        Ua.fishT45 -= dt;
        if (bobber45) {
          const b = bobber45.bob45,
            dip = Math.sin(tl * 3.1 + b.ph) * .8 + (Ua.fishT45 < 1 ? Math.sin(tl * 22) * 1.6 : 0);
          bobber45.y += (Ua.fishPt45.y + dip - bobber45.y) * Math.min(1, dt * 10);
        }
        Ua.fishT45 <= 0 && catchFish45();
      }
    }
    // --- 기타 연주 ---
    if (Ua.guitarT45 > 0) {
      Ua.guitarT45 -= dt;
      if (Ua.noteT45 <= 0) {
        Ua.noteT45 = .42;
        M.push({ x: Ua.x + e(-10, 10), y: Ua.y - 18, life: 1.3, ph: e(0, t) });
        L.guitar();
      }
      if (Ua.guitarT45 <= 0) Ml("연주를 마쳤다 — 박수 소리가 들린다");
    }
    // --- 휘발유 웅덩이/불 ---
    for (let i = puddles45.length - 1; i >= 0; i--) {
      const p = puddles45[i], pd = p.puddle45;
      if (!pd || p.broken) {
        puddles45.splice(i, 1);
        continue;
      }
      if (pd.lit > 0) {
        pd.t -= dt, pd.cool -= dt;
        if (Math.random() < 18 * dt) g.push({
          x: p.x + e(-14, 14), y: p.y + e(-6, 6), vx: e(-8, 8), vy: e(-38, -12),
          r: e(3, 7), gr: 16, life: e(.3, .7), max: .7, a: .5,
          spr: Math.random() < .5 ? "#e8862a" : "#26262a", drag: 2, ph: e(0, t)
        });
        if (pd.cool <= 0) {
          pd.cool = .42;
          const cx = p.x + p.w / 2, cy = p.y + p.h / 2, RAD45 = 88;
          for (const c of C) if (!c.dead && s(cx, cy, c.x, c.y) < RAD45 * RAD45) Na(c, 11, Math.atan2(c.y - cy, c.x - cx), "boom", 2);
          for (const c of R) if (!c.dead && s(cx, cy, c.x, c.y) < RAD45 * RAD45) Na(c, 11, Math.atan2(c.y - cy, c.x - cx), "boom", 2);
          !Ua.dead && s(cx, cy, Ua.x, Ua.y) < RAD45 * RAD45 && Ol(9, Math.atan2(Ua.y - cy, Ua.x - cx), "boom");
          for (const c of A) !c.wrecked && s(cx, cy, c.x, c.y) < (RAD45 + 26) * (RAD45 + 26) && (c.hp -= 5, c.flashT = .12, c.hp <= 0 && cn(c));
        }
        if (pd.t <= 0) {
          const j = ft.indexOf(p);
          j >= 0 && ft.splice(j, 1);
          puddles45.splice(i, 1);
          v.push({ x: p.x + p.w / 2, y: p.y + p.h / 2, r: 24, col: "#1c1a1a", a: .35, age: 0, fade: 30 });
        }
      }
    }
    // --- 공 물리 ---
    for (let i = balls45.length - 1; i >= 0; i--) {
      const b = balls45[i];
      if (b.dead) {
        balls45.splice(i, 1);
        continue;
      }
      b.ttl -= dt, b.scoreCool = Math.max(0, b.scoreCool - dt);
      if (b.ttl <= 0 || b.x < -100 || b.y < -100 || b.x > j + 100 || b.y > G + 100) {
        b.dead = !0;
        const j2 = ft.indexOf(b.p);
        j2 >= 0 && ft.splice(j2, 1);
        balls45.splice(i, 1);
        continue;
      }
      // 수직
      if (b.z > 0 || b.vz > 0) {
        b.z += b.vz * dt, b.vz -= 360 * dt;
        if (b.z <= 0) {
          b.z = 0;
          if (Math.abs(b.vz) > 46) b.vz = -b.vz * .46, L.thud(0, .22);
          else b.vz = 0;
          b.vx *= .82, b.vy *= .82;
        }
      } else b.vx *= Math.exp(-2.2 * dt), b.vy *= Math.exp(-2.2 * dt);
      // 수평 + 벽 반사
      const nx = b.x + b.vx * dt, ny = b.y + b.vy * dt;
      if (ga(b.x, b.y, nx, ny, !0)) b.x = nx, b.y = ny;
      else b.vx = -b.vx * .55, b.vy = -b.vy * .55;
      b.p.x = b.x - 8, b.p.y = b.y - 8;
      b.p.ball45 = b;
      // 농구 골 판정 — 내려오면서 림 높이를 통과
      if ("basketball" === b.kind && b.vz < 0 && b.z > 30 && b.z < 105) scoreBasket45(b);
    }
  }

  // ---- 렌더 보조: Ln()/In()에서 사용하는 값 ------------------------------
  function scoreText45() {
    return "농구 " + score45 + "점";
  }
