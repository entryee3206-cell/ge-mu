  // ===== [v43] 강변·광장 활기 — 분수 연출, 관광객, 버스킹, 소매치기 ==============
  //  - 분수 광장(1900,3245,r=360)·그랜드 광장(3800,3000)·북동 공원 광장을 중심으로 꾸민다.
  //    (강변 오버룩의 분수·페스티벌 장식은 v44에서 삭제 — 평범한 도시 광장 연출만 남긴다)
  //  - drawFountain45(): 계단식 분수 + 물줄기/물방울 + 야간 조명. 기존 광장/오버룩 렌더에서 호출.
  //  - drawPlazaDecor46(): 광장 테두리 화단·꽃잎·가로등 불빛.
  //  - initPlazaLife46(): 관광객·버스커·구경꾼·소매치기·화가·아이·노점상 스폰.
  //  - [v45] 파라솔 테이블/돗자리/피크닉 배우를 제거하고, 가장자리에 벤치·수풀·
  //    화단·볼라드등을 링으로 배치해 '평범하고 깔끔한 도시 광장'으로 정리했다.
  //  - plazaTick46(): 사진 타이머, 구경꾼 시선/박수, 소매치기 범행, 화가/피크닉 자세.
  const PLAZA46 = (() => {
    const fp = (EXP.plazas || []).find(p => "fountain" === p.type && p.x < 3000) || { x: 1900, y: 3245, r: 360 };
    const gp = (EXP.plazas || []).find(p => "grand" === p.type) || { x: 3800, y: 3000, r: 130 };
    const park = (EXP.plazas || []).find(p => "fountain" === p.type && p.x > 6000) || { x: 7047, y: 950, r: 92 };
    const ov = (EXP.overlooks || []).find(o => Math.abs(o.x - 2400) < 2 && o.dir < 0) || { x: 2400, y: 3830, dir: -1, w: 88 };
    // [v44] 광장 램프/가로등 좌표 — drawPlazaDecor46이 야간 조명·전구줄을 그릴 때 쓴다.
    return { fp: fp, gp: gp, park: park, river: ov, lamps: [] };
  })();
  let init46Done = !1;
  const plaza46 = { tourists: [], buskers: [], audiences: [], pickpockets: [], painters: [], picnics: [], kids: [], vendors: [], sitters: [], offices: [], pigeons: [], feeder: null };

  // ---- 분수 렌더(기존 광장/오버룩 + 신규 광장 공용) ------------------------
  function drawFountain45(x, y, r, big) {
    big = !!big;
    const night = kn() > .16,
      t46 = tl;
    B.save();
    // 바닥 그림자 / 외곽 석조 물받이
    B.fillStyle = "rgba(0,0,0,.18)", B.beginPath(), B.ellipse(x + 3, y + 4, r * 1.08, r * .98, 0, 0, t), B.fill();
    B.fillStyle = "#9a978c", B.beginPath(), B.arc(x, y, r, 0, t), B.fill();
    B.strokeStyle = "rgba(255,255,255,.16)", B.lineWidth = 1.2, B.beginPath(), B.arc(x, y, r - 1.4, 0, t), B.stroke();
    B.fillStyle = "#7f8a92", B.beginPath(), B.arc(x, y, r * .93, 0, t), B.fill();
    B.fillStyle = "#c9c4b8", B.beginPath(), B.arc(x, y, r * .86, 0, t), B.fill();
    // 테두리 모자이크 타일 — 두 겹
    for (let ring = 0; ring < 2; ring++) {
      const rr = r * (ring ? .985 : .915), n = ring ? 36 : 30, off = ring ? .08 : .19;
      for (let i = 0; i < n; i++) {
        const a = i / n * t + off;
        B.fillStyle = (i + ring) % 3 ? "rgba(238,232,218,.5)" : "rgba(150,120,80,.5)";
        B.save(), B.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr), B.rotate(a);
        B.fillRect(-1.4, -1.4, 2.8, 2.8), B.restore()
      }
    }
    // 물그릇
    const wg = B.createRadialGradient(x - r * .2, y - r * .2, r * .08, x, y, r * .82);
    wg.addColorStop(0, "#b8e2f0"), wg.addColorStop(.42, "#69a2c0"), wg.addColorStop(.82, "#3f7798"), wg.addColorStop(1, "#2f5a78");
    B.fillStyle = wg, B.beginPath(), B.arc(x, y, r * .82, 0, t), B.fill();
    // 잔물결
    B.strokeStyle = "rgba(225,245,255,.34)", B.lineWidth = 1;
    for (let k = 0; k < 4; k++) {
      const ph = .5 + .5 * Math.sin(t46 * 1.5 + k * 1.7);
      B.globalAlpha = .14 + .26 * ph;
      B.beginPath(), B.arc(x, y, r * (.2 + .15 * k + .03 * ph), 0, t), B.stroke()
    }
    B.globalAlpha = 1;
    // 중앙 기단 + 상부 물그릇(큰 분수는 3단)
    const tiers = big ? [.4, .28, .18] : [.34, .24],
      basinR = tiers[0];
    B.fillStyle = "#b8b2a6", B.beginPath(), B.arc(x, y, r * basinR, 0, t), B.fill();
    B.fillStyle = "#948e82", B.beginPath(), B.arc(x, y, r * basinR * .82, 0, t), B.fill();
    B.fillStyle = "#6f9cba", B.beginPath(), B.arc(x, y, r * tiers[1], 0, t), B.fill();
    B.fillStyle = "#d8ecf4", B.beginPath(), B.arc(x - r * .04, y - r * .04, r * tiers[1] * .42, 0, t), B.fill();
    if (big) {
      B.fillStyle = "#b8b2a6", B.beginPath(), B.arc(x, y, r * tiers[2], 0, t), B.fill();
      B.fillStyle = "#8fa9b8", B.beginPath(), B.arc(x, y, r * tiers[2] * .72, 0, t), B.fill();
      B.fillStyle = "#e4f4fa", B.beginPath(), B.arc(x - r * .02, y - r * .02, r * tiers[2] * .3, 0, t), B.fill()
    }
    // 낙수 — 상부 그릇 테두리에서 아래 물그릇으로 떨어지는 물줄기/물방울
    const topR = r * (big ? tiers[2] * .92 : tiers[1] * .92),
      landR = r * (big ? tiers[1] * .98 : basinR * .9),
      streams = big ? 20 : 14;
    B.lineCap = "round";
    for (let i = 0; i < streams; i++) {
      const a = i / streams * t + .13,
        sx = x + Math.cos(a) * topR, sy = y + Math.sin(a) * topR,
        ex = x + Math.cos(a) * (landR + r * .05), ey = y + Math.sin(a) * (landR + r * .05),
        cx = (sx + ex) / 2 + Math.cos(a) * r * .05, cy = (sy + ey) / 2 + Math.sin(a) * r * .05;
      B.strokeStyle = "rgba(205,240,255,.42)", B.lineWidth = big ? 1.5 : 1.2;
      B.beginPath(), B.moveTo(sx, sy), B.quadraticCurveTo(cx, cy, ex, ey), B.stroke();
      // 낙하 물방울
      const u = (t46 * .75 + i * .137) % 1,
        px = (1 - u) * (1 - u) * sx + 2 * (1 - u) * u * cx + u * u * ex,
        py = (1 - u) * (1 - u) * sy + 2 * (1 - u) * u * cy + u * u * ey;
      B.fillStyle = "rgba(238,252,255,.92)";
      B.beginPath(), B.arc(px, py, (big ? 1.9 : 1.5) * (.7 + .5 * (1 - u)), 0, t), B.fill();
      // 착수 지점 물보라
      B.strokeStyle = "rgba(230,250,255,.5)", B.lineWidth = 1;
      B.globalAlpha = .4 + .4 * (1 - u);
      B.beginPath(), B.arc(ex, ey, r * .025 + r * .02 * (1 - u), .2, 2.4), B.stroke();
      B.globalAlpha = 1
    }
    // 중앙 분사 — 위로 솟았다가 퍼지는 물줄기
    B.fillStyle = "rgba(240,252,255,.92)";
    B.beginPath(), B.arc(x, y, r * (big ? .075 : .06), 0, t), B.fill();
    const jets = big ? 14 : 10;
    for (let i = 0; i < jets; i++) {
      const a = i / jets * t + .18,
        ph = t46 * 1.4 + i * .79,
        len = r * (.52 + .08 * Math.sin(ph)),
        ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len,
        cx = x + Math.cos(a) * len * .45 - Math.sin(a) * r * .16,
        cy = y + Math.sin(a) * len * .45 + Math.cos(a) * r * .16;
      B.strokeStyle = "rgba(215,245,255,.38)", B.lineWidth = big ? 1.7 : 1.3;
      B.beginPath(), B.moveTo(x, y), B.quadraticCurveTo(cx, cy, ex, ey), B.stroke();
      const u = .2 + .66 * ((t46 * .5 + i * .17) % 1),
        px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * cx + u * u * ex,
        py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * cy + u * u * ey;
      B.fillStyle = "rgba(240,253,255,.92)";
      B.beginPath(), B.arc(px, py, big ? 1.8 : 1.4, 0, t), B.fill()
    }
    // 중앙 물기둥 하이라이트 + 물안개
    B.strokeStyle = "rgba(235,250,255,.65)", B.lineWidth = big ? 2.4 : 1.8;
    B.beginPath(), B.moveTo(x, y - r * .04), B.lineTo(x, y - r * (big ? .18 : .13)), B.stroke();
    B.globalAlpha = .1 + .04 * Math.sin(t46 * 1.4);
    B.fillStyle = "rgba(220,245,255,.9)";
    B.beginPath(), B.arc(x, y, r * (big ? .88 : .82), 0, t), B.fill();
    B.globalAlpha = 1;
    // 꽃 테두리 — 큰 분수만
    if (r >= 24) {
      for (let i = 0; i < 24; i++) {
        const a = i / 24 * t + .3, rr = r * 1.1;
        B.fillStyle = ["#d97fa4", "#e8c24a", "#f2efe6", "#c95a4a"][i % 4];
        B.beginPath(), B.arc(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 1.9, 0, t), B.fill();
        B.fillStyle = "rgba(74,115,52,.65)";
        B.fillRect(x + Math.cos(a) * rr - .8, y + Math.sin(a) * rr + 1.2, 1.6, 2.2)
      }
    }
    // 야간 조명
    if (night) {
      const ng = B.createRadialGradient(x, y, r * .3, x, y, r * 2.4);
      ng.addColorStop(0, "rgba(255,226,150,.26)"), ng.addColorStop(.5, "rgba(255,214,120,.1)"), ng.addColorStop(1, "rgba(255,214,120,0)");
      B.globalCompositeOperation = "lighter", B.fillStyle = ng;
      B.beginPath(), B.arc(x, y, r * 2.4, 0, t), B.fill();
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * t + t46 * .12;
        B.fillStyle = "rgba(255,226,150," + (.28 + .3 * Math.sin(t46 * 2 + i)).toFixed(3) + ")";
        B.beginPath(), B.arc(x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72, 1.7, 0, t), B.fill()
      }
      B.globalCompositeOperation = "source-over"
    }
    B.restore()
  }

  // ---- 광장 바닥 타일 -------------------------------------------------------
  // [v44] 광장 전체를 석재 타일로 포장하고, 동심원·방사선·중앙 메달리온을 넣는다.
  // drawFountain45보다 먼저 호출되어 분수 아래 깔린다(99-main 광장 렌더에서 호출).
  function drawPlazaGround46(p) {
    if (!p || !p.r) return;
    const x = p.x, y = p.y, R = p.r, grand = "grand" === p.type;
    B.save();
    B.beginPath(), B.arc(x, y, R - 1.5, 0, t), B.clip();
    // 기본 바닥 — 따뜻한 석재
    B.fillStyle = "#ded8ca", B.fillRect(x - R, y - R, R * 2, R * 2);
    // 18px 타일 체커
    const tw = grand ? 20 : 18, off = grand ? 0 : 9;
    for (let yy = y - R; yy < y + R; yy += tw) {
      for (let xx = x - R; xx < x + R; xx += tw) {
        const odd = ((Math.floor((xx - x + off) / tw) + Math.floor((yy - y) / tw)) & 1) === 0;
        B.fillStyle = odd ? "#e6e0d2" : "#d6d0c2";
        B.fillRect(xx + .5, yy + .5, tw - 1, tw - 1)
      }
    }
    // 큰 동심원 밴드 — 타일 위에 이중 테두리
    for (const [rr, col, lw] of [[.94, "#b4aea0", 3], [.86, "#a49e90", 1.2], [.62, "rgba(140,132,118,.5)", 1.2], [.38, "rgba(140,132,118,.45)", 1]]) {
      B.strokeStyle = col, B.lineWidth = lw, B.beginPath(), B.arc(x, y, R * rr, 0, t), B.stroke()
    }
    // 방사선 타일 줄눈
    B.strokeStyle = "rgba(150,142,128,.35)", B.lineWidth = 1;
    const spokes = grand ? 16 : 12;
    for (let i = 0; i < spokes; i++) {
      const a = i / spokes * t;
      B.beginPath(), B.moveTo(x + Math.cos(a) * R * .16, y + Math.sin(a) * R * .16);
      B.lineTo(x + Math.cos(a) * R * .9, y + Math.sin(a) * R * .9), B.stroke()
    }
    // 중앙 메달리온 — 분수 아래 깔리는 원형 장식
    B.fillStyle = "#cbc5b7", B.beginPath(), B.arc(x, y, R * .46, 0, t), B.fill();
    B.strokeStyle = "#a8a294", B.lineWidth = 2, B.beginPath(), B.arc(x, y, R * .46, 0, t), B.stroke();
    if (grand) {
      // 나침반/꽃 문양 — 큰 광장만
      B.fillStyle = "rgba(154,148,134,.5)";
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * t;
        B.beginPath(), B.moveTo(x + Math.cos(a) * R * .2, y + Math.sin(a) * R * .2);
        B.lineTo(x + Math.cos(a + .12) * R * .44, y + Math.sin(a + .12) * R * .44);
        B.lineTo(x + Math.cos(a - .12) * R * .44, y + Math.sin(a - .12) * R * .44);
        B.closePath(), B.fill()
      }
    }
    // 테두리 포장 띠
    B.strokeStyle = "#c2bcae", B.lineWidth = R * .055, B.beginPath(), B.arc(x, y, R * .955, 0, t), B.stroke();
    // [v45] 가장자리 포장 링 — 큰 석재 블록을 방사형으로 깔아 테두리를 또렷하게.
    {
      const n = grand ? 56 : 40, r0 = R * .90, r1 = R * .975;
      for (let i = 0; i < n; i++) {
        const a0 = i / n * t, a1 = (i + 1) / n * t;
        B.fillStyle = i % 2 ? "#d0cabc" : "#c6c0b2";
        B.beginPath(), B.arc(x, y, r1, a0, a1);
        B.arc(x, y, r0, a1, a0, !0), B.closePath(), B.fill()
      }
      B.strokeStyle = "rgba(120,115,105,.45)", B.lineWidth = 1;
      B.beginPath(), B.arc(x, y, r0, 0, t), B.stroke();
      B.strokeStyle = "rgba(255,255,255,.22)", B.lineWidth = 1;
      B.beginPath(), B.arc(x, y, r0 + 1.4, 0, t), B.stroke();
    }
    B.restore();
  }

  // ---- 광장 장식(강변 전구/깃발, 분수 주변 꽃잎) ---------------------------
  function drawPlazaDecor46() {
    if (!EXP.plazas.length) return; // [v48] 새 북부 도시에는 광장이 없다
    const plazas = [PLAZA46.fp, PLAZA46.gp, PLAZA46.park].filter(Boolean),
      night = kn() > .15;
    // [v44] 강변 페스티벌(전구/깃발) 삭제 — 광장 연출은 광장 안에서만.
    for (const p of plazas) {
      // [v47] 확대된 분수 광장은 꽃잎/화단 수를 늘려 넓어진 면을 채운다.
      const bigF = p === PLAZA46.fp && p.r > 150;
      // 분수 주변 꽃잎
      const petals = bigF ? 72 : 30;
      for (let i = 0; i < petals; i++) {
        const a = i / petals * t + (p === PLAZA46.fp ? .4 : 1.1), rr = p.r * (.72 + .18 * ((i * 37) % 10) / 10);
        B.fillStyle = ["rgba(217,127,164,.5)", "rgba(232,194,74,.45)", "rgba(242,239,230,.6)"][i % 3];
        B.save(), B.translate(p.x + Math.cos(a) * rr, p.y + Math.sin(a) * rr), B.rotate(a + i);
        B.beginPath(), B.ellipse(0, 0, bigF ? 3.8 : 3.2, bigF ? 1.8 : 1.5, 0, 0, t), B.fill(), B.restore()
      }
      // 테두리 화단 — 광장 가장자리에 낮은 꽃밭을 흩뿌린다(가운데만 몰리지 않게)
      const beds = bigF ? 24 : ("grand" === p.type ? 16 : 12),
        cols = ["#d97fa4", "#e8c24a", "#f2efe6", "#c95a4a", "#8fb0e8"];
      for (let i = 0; i < beds; i++) {
        const a = i / beds * t + .2, rr = p.r * .89,
          bx = p.x + Math.cos(a) * rr, by = p.y + Math.sin(a) * rr;
        B.fillStyle = "rgba(164,156,142,.6)";
        B.beginPath(), B.ellipse(bx, by, 9.2, 5.8, a, 0, t), B.fill();
        B.fillStyle = "rgba(74,115,52,.55)";
        B.beginPath(), B.ellipse(bx, by, 7.5, 4.4, a, 0, t), B.fill();
        for (let k = 0; k < 4; k++) {
          const aa = a + (k - 1.5) * .16, dd = 2.2 + (k % 2) * 2.4;
          B.fillStyle = cols[(i + k) % cols.length];
          B.beginPath(), B.arc(bx + Math.cos(aa) * dd, by + Math.sin(aa) * dd, 1.5, 0, t), B.fill()
        }
        B.fillStyle = "rgba(90,140,66,.55)";
        B.fillRect(bx - 4, by + 2.5, 1.6, 2.4), B.fillRect(bx + 2.5, by + 3, 1.4, 2.1)
      }
      // 가로등 불빛 — 낮에는 기둥 그림자, 밤에는 따뜻한 후광
      for (const lp of PLAZA46.lamps) {
        if (Math.hypot(lp.x - p.x, lp.y - p.y) > p.r * 1.12) continue;
        if (night) {
          const lg = B.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, 26);
          lg.addColorStop(0, "rgba(255,226,150,.42)"), lg.addColorStop(.5, "rgba(255,214,120,.14)"), lg.addColorStop(1, "rgba(255,214,120,0)");
          B.fillStyle = lg, B.beginPath(), B.arc(lp.x, lp.y, 26, 0, t), B.fill();
          B.fillStyle = "rgba(255,238,190,.95)", B.beginPath(), B.arc(lp.x, lp.y, 2.1, 0, t), B.fill()
        } else {
          B.fillStyle = "rgba(0,0,0,.12)", B.beginPath(), B.ellipse(lp.x + 2, lp.y + 3, 4, 2.4, 0, 0, t), B.fill()
        }
      }
      // [v44] 평범한 도시 광장 — 페스티벌 전구줄 같은 연출은 두지 않는다.
    }
  }

  // ---- 광장 소품 -----------------------------------------------------------
  // [v48] 새 북부 도시는 광장을 두지 않는다 — 소품/배우 생성도 함께 쉰다.
  if (EXP.plazas.length) {
    const fp = PLAZA46.fp, gp = PLAZA46.gp, pk = PLAZA46.park;
    // [v47] 분수 광장이 r=80 → 360으로 커졌다. 예전 중앙 소품 배치(절대 px)를
    //   1.4배로 벌려 확대된 분수/광장 안에서 겹치지 않게 한다.
    const FK = 1.4;
    const lamp = (x, y) => {
      PLAZA46.lamps.push({ x: x, y: y });
      ct(x - 5, y - 5, 10, 10, "lamppost", { solid: !1 })
    };
    const plantAt = (x, y) => ct(x - 12, y - 12, 24, 24, "plant", { solid: !0, mat: "wood", hp: 40 });
    const benchAt = (x, y, face) => ct(x, y, 44, 16, "bench", { solid: !0, mat: "wood", hp: 70, sittable: !0, face: face });
    // [v45] 가장자리 링 — 파라솔/돗자리 대신 수풀·화단·볼라드등을 둘레에 배치한다.
    const hedgeRing = (p, n) => {
      for (let i = 0; i < n; i++) {
        const a = (i + .5) / n * t, r = p.r * .93;
        ct(p.x + Math.cos(a) * r - 9, p.y + Math.sin(a) * r - 7, 18, 14, "hedge46", { solid: !0, mat: "wood", hp: 40 })
      }
    };
    const planterRing = (p, n, off) => {
      for (let i = 0; i < n; i++) {
        const a = i / n * t + (off || 0), r = p.r * .88;
        ct(p.x + Math.cos(a) * r - 15, p.y + Math.sin(a) * r - 7, 30, 14, "planter46", { solid: !0, mat: "wood", hp: 50 })
      }
    };
    const bollardRing = (p, n) => {
      for (let i = 0; i < n; i++) {
        const a = (i + .5) / n * t, r = p.r * .985;
        ct(p.x + Math.cos(a) * r - 5, p.y + Math.sin(a) * r - 5, 10, 10, "bollard46", {})
      }
    };
    const benchV = (x, y) => ct(x, y, 16, 44, "benchV46", { solid: !0, mat: "wood", hp: 70, sittable: !0 });
    // 분수 광장 — 벤치/화단/이젤/버스커 케이스/노점 + 테두리 가로등·링 장식
    PLAZA46.benchF1 = benchAt(fp.x - 104 * FK, fp.y - 8 * FK, 0);
    PLAZA46.benchF2 = benchAt(fp.x + 60 * FK, fp.y - 8 * FK, Math.PI);
    PLAZA46.benchF3 = benchAt(fp.x - 10 * FK, fp.y - 76 * FK, Math.PI);
    benchAt(fp.x - 22 * FK, fp.y + 64 * FK, 0), benchV(fp.x - 72 * FK, fp.y - 22 * FK), benchV(fp.x + 56 * FK, fp.y - 22 * FK);
    plantAt(fp.x - 58 * FK, fp.y - 64 * FK);
    plantAt(fp.x + 34 * FK, fp.y - 64 * FK);
    plantAt(fp.x - 58 * FK, fp.y + 62 * FK);
    plantAt(fp.x + 34 * FK, fp.y + 62 * FK);
    const easelF = ct(fp.x - 124 * FK, fp.y + 58 * FK, 22, 28, "easel46", { solid: !0, mat: "wood", hp: 40 });
    const caseF = ct(fp.x - 172 * FK, fp.y - 58 * FK, 44, 22, "buskerCase46", { solid: !1 });
    ct(fp.x + 124 * FK, fp.y - 46 * FK, 60, 30, "stall", { solid: !0, mat: "wood", hp: 120 });
    for (const deg of [45, 135, 225, 315]) {
      const a = deg * Math.PI / 180;
      lamp(fp.x + Math.cos(a) * 72 * FK, fp.y + Math.sin(a) * 72 * FK)
    }
    // [v47] 둘레 링 소품도 확대된 원둘레에 맞춰 개수를 늘린다.
    hedgeRing(fp, 20);
    planterRing(fp, 10, Math.PI / 10);
    bollardRing(fp, 20);
    ct(fp.x - 66 * FK, fp.y + 34 * FK, 14, 14, "trash", { solid: !0, mat: "metal", hp: 60 });
    ct(fp.x + 62 * FK, fp.y - 30 * FK, 14, 14, "trash", { solid: !0, mat: "metal", hp: 60 });
    // 그랜드 광장 — 벤치/화단/사진 프레임/노점/케이스 + 8방향 가로등·링 장식
    PLAZA46.benchG1 = benchAt(gp.x - 100, gp.y - 8, 0);
    PLAZA46.benchG2 = benchAt(gp.x + 56, gp.y - 8, Math.PI);
    PLAZA46.benchG3 = benchAt(gp.x - 22, gp.y + 78, 0);
    PLAZA46.benchG4 = benchAt(gp.x - 22, gp.y - 78, Math.PI);
    plantAt(gp.x - 66, gp.y - 66);
    plantAt(gp.x + 42, gp.y - 66);
    plantAt(gp.x - 66, gp.y + 54);
    plantAt(gp.x + 42, gp.y + 54);
    ct(gp.x - 55, gp.y - 139, 110, 18, "photoFrame46", { solid: !1, text: "CITY PLAZA" });
    ct(gp.x + 108, gp.y + 50, 60, 30, "stall", { solid: !0, mat: "wood", hp: 120 });
    const caseG = ct(gp.x - 110, gp.y - 68, 44, 22, "buskerCase46", { solid: !1 });
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * t + Math.PI / 8;
      lamp(gp.x + Math.cos(a) * 116, gp.y + Math.sin(a) * 116)
    }
    hedgeRing(gp, 12);
    planterRing(gp, 4, Math.PI / 4);
    bollardRing(gp, 12);
    ct(gp.x + 0, gp.y + 118, 14, 14, "trash", { solid: !0, mat: "metal", hp: 60 });
    ct(gp.x - 118, gp.y + 0, 14, 14, "trash", { solid: !0, mat: "metal", hp: 60 });
    // 북동 공원 광장 — 작은 테두리 가로등/벤치/화단/수풀
    for (const deg of [45, 135, 225, 315]) {
      const a = deg * Math.PI / 180;
      lamp(pk.x + Math.cos(a) * 78, pk.y + Math.sin(a) * 78)
    }
    benchAt(pk.x - 96, pk.y - 8, 0);
    benchAt(pk.x + 52, pk.y - 8, Math.PI);
    benchAt(pk.x - 22, pk.y + 74, 0);
    hedgeRing(pk, 8);
    planterRing(pk, 4, Math.PI / 4);
    bollardRing(pk, 8);
    // 나중에 버스커 연결
    PLAZA46.caseF = caseF, PLAZA46.caseG = caseG;
    PLAZA46.easelF = easelF;
  }

  // ---- NPC 스폰 ------------------------------------------------------------
  function spawn46(x, y, behavior, role, nm, pal, opts) {
    const c = Gl(x, y, behavior);
    // 광장 연출 배우는 플레이어가 멀어져도 디스폰하지 않는다(90-update 원거리 정리 예외).
    c.persist46 = !0;
    c.role = role, c.nm = nm, c.homeSpot46 = { x: x, y: y };
    c.speed = c.speed || 60;
    if (pal) for (const k in pal) c.pal[k] = pal[k];
    if (opts) for (const k in opts) c[k] = opts[k];
    return c;
  }

  function spawnPigeon46(x, y) {
    const g9 = ye(x, y), c9 = de(g9[0], g9[1], 6);
    c9 && (x = c9[0] * Qt + 10, y = c9[1] * Qt + 10);
    AN.push({
      kind: "pigeon", x: x, y: y, vx: 0, vy: 0, ang: e(0, t),
      col: Math.random() < .24 ? "#8a94a2" : "#6e7888", phase: e(0, t),
      state: "ground", peckT: e(.5, 2), walkT: 0, flyT: 0, alt: 0, ftx: x, fty: y
    })
  }

  function seatOnBench46(c, bench, face) {
    if (!bench) return c;
    c.seat = bench, c.bench46 = bench, Xl(c, bench);
    c.sitT = 999, c.ang = c.tAng = c.fAng = face || Math.PI / 2;
    c.x = bench.x + bench.w / 2, c.y = bench.y + bench.h / 2, c.vx = c.vy = 0;
    return c
  }

  function spawnSitter46(bench, role, nm, pal, face) {
    const c = spawn46(bench ? bench.x + bench.w / 2 : 0, bench ? bench.y + bench.h / 2 : 0, "normal", role, nm, pal, { speed: 30 });
    seatOnBench46(c, bench, face);
    plaza46.sitters.push(c);
    return c
  }

  function initPlazaLife46() {
    if (init46Done || !EXP.plazas.length) return; // [v48] 광장 없는 맵
    init46Done = !0;
    const fp = PLAZA46.fp, gp = PLAZA46.gp, pk = PLAZA46.park;
    // [v47] 분수 광장 확대(r 80→360)에 맞춰 배우 스폰 좌표를 1.4배로 벌린다.
    const FK = 1.4;
    const touristPal = () => ({
      uni: ["#c94f4f", "#4f7ec9", "#e8c24a", "#4fae6d", "#d97fa4", "#e8e4da"][a(0, 5)],
      pant: ["#3a4252", "#5a4030", "#2f333b", "#6b6b73"][a(0, 3)],
      hat: Math.random() < .45 ? "brim" : null, hatCol: "#e8d8b0",
      gl: Math.random() < .35 ? "#1a1a22" : null,
      bag: !0, bagCol: "#8a5a4a", bagEdge: "#6a4636"
    });
    const makeTourist = (x, y, tx, ty, ax, ay) => {
      const c = spawn46(x, y, "normal", "tourist46", "관광객", touristPal(), { cs: e(.6, .68), speed: e(44, 60) });
      c.photoTarget46 = { x: tx, y: ty };
      c.photoAnchor46 = { x: ax, y: ay };
      c.photoCd46 = e(.5, 3);
      plaza46.tourists.push(c);
      return c;
    };
    const audience = (busker, ax, ay) => {
      const c = spawn46(ax, ay, "normal", "audience46", "구경꾼", { uni: ["#5a6b7a", "#8a7a6a", "#4f5a66", "#7a6a5a"][a(0, 3)], bag: !1, sbag: !1 }, { speed: 50 });
      c.spot46 = { x: ax, y: ay }, c.busker46 = busker;
      plaza46.audiences.push(c);
      return c;
    };
    // 분수 광장 — 관광객을 광장 둘레에 넓게 흩뿌린다(가운데만 몰리지 않게)
    for (const [ox, oy] of [[-8, -84], [28, -72], [-88, -20], [76, -20], [-40, 84], [50, 84]])
      makeTourist(fp.x + ox * FK, fp.y + oy * FK, fp.x, fp.y, fp.x + ox * FK, fp.y + oy * FK);
    const buskerF = spawn46(fp.x - 150 * FK, fp.y - 36 * FK, "musician", "busker46", "거리 공연가", { uni: "#3a6a8a", pant: "#2a2f38", hat: "beanie", hatCol: "#c9a24f", gl: null, bag: !1, sbag: !1 }, { speed: 38, noteT: 0, state: "wander" });
    PLAZA46.caseF.busker46 = buskerF;
    plaza46.buskers.push(buskerF);
    for (const [ax, ay] of [[fp.x - 128 * FK, fp.y - 58 * FK], [fp.x - 146 * FK, fp.y - 6 * FK], [fp.x - 118 * FK, fp.y + 46 * FK], [fp.x - 80 * FK, fp.y + 76 * FK], [fp.x - 162 * FK, fp.y - 24 * FK], [fp.x - 136 * FK, fp.y + 24 * FK], [fp.x - 100 * FK, fp.y - 80 * FK]])
      audience(buskerF, ax, ay);
    const pickF = spawn46(fp.x + 52 * FK, fp.y + 32 * FK, "thief", "pickpocket46", "소매치기", { uni: "#2a2a30", pant: "#1d1d22", hat: "beanie", hatCol: "#141418", gl: "#15151b", bag: !1, sbag: !0, sbagCol: "#3a3a42" }, { speed: 104 });
    pickF.pickCd46 = e(12, 22), pickF.playerCd46 = e(8, 18), pickF.homeSpot46 = { x: fp.x + 52 * FK, y: fp.y + 32 * FK };
    plaza46.pickpockets.push(pickF);
    const painter = spawn46(fp.x - 124 * FK, fp.y + 92 * FK, "normal", "painter46", "화가", { uni: "#8a6a4a", pant: "#4a3a2c", hat: "beret", hatCol: "#3a5a40", bag: !1, sbag: !1 }, { speed: 36 });
    painter.easel46 = PLAZA46.easelF, plaza46.painters.push(painter);
    for (const [kx, ky] of [[fp.x - 38 * FK, fp.y + 34 * FK], [fp.x + 18 * FK, fp.y + 66 * FK], [fp.x + 96 * FK, fp.y + 20 * FK]]) {
      const c = spawn46(kx, ky, "normal", "kid46", "어린이", { uni: ["#e8c24a", "#4fae6d", "#4f7ec9"][a(0, 2)], pant: "#5a6b7a", bag: !1, sbag: !1 }, { speed: 86, cs: .48 });
      c.homeSpot46 = { x: kx, y: ky }, plaza46.kids.push(c)
    }
    const vendF = spawn46(fp.x + 154 * FK, fp.y + 20 * FK, "vendor", "vendor46", "노점상", { uni: "#e8e4da", apron: !0, pant: "#4a3f35", bag: !1, sbag: !1 }, { speed: 42 });
    vendF.home = { x: fp.x + 154 * FK, y: fp.y + 20 * FK, face: Math.PI }, plaza46.vendors.push(vendF);

    // 그랜드 광장 — 관광객/구경꾼 추가
    for (const [ox, oy] of [[0, -126], [44, -108], [-54, -100], [96, -70], [-90, 20], [80, 30], [-40, 96], [30, 100]])
      makeTourist(gp.x + ox, gp.y + oy, gp.x, gp.y, gp.x + ox, gp.y + oy);
    const buskerG = spawn46(gp.x - 88, gp.y - 44, "musician", "busker46", "거리 공연가", { uni: "#c94f4f", pant: "#2a2f38", hat: "headband", hatCol: "#f2f2ee", gl: null, bag: !1, sbag: !1 }, { speed: 38, noteT: 0, state: "wander" });
    PLAZA46.caseG.busker46 = buskerG;
    plaza46.buskers.push(buskerG);
    for (const [ax, ay] of [[gp.x - 124, gp.y - 50], [gp.x - 148, gp.y + 2], [gp.x - 120, gp.y + 46], [gp.x - 166, gp.y - 24], [gp.x - 140, gp.y + 26], [gp.x - 104, gp.y - 78]])
      audience(buskerG, ax, ay);
    const pickG = spawn46(gp.x + 105, gp.y + 38, "thief", "pickpocket46", "소매치기", { uni: "#2a2a30", pant: "#1d1d22", hat: "beanie", hatCol: "#141418", gl: "#15151b", bag: !1, sbag: !0, sbagCol: "#3a3a42" }, { speed: 104 });
    pickG.pickCd46 = e(12, 22), pickG.playerCd46 = e(8, 18);
    plaza46.pickpockets.push(pickG);
    const vendG = spawn46(gp.x + 150, gp.y + 110, "vendor", "vendor46", "노점상", { uni: "#e8e4da", apron: !0, pant: "#4a3f35", bag: !1, sbag: !1 }, { speed: 42 });
    vendG.home = { x: gp.x + 150, y: gp.y + 110, face: Math.PI }, plaza46.vendors.push(vendG);
    const kidG = spawn46(gp.x - 42, gp.y + 62, "normal", "kid46", "어린이", { uni: "#4fae6d", pant: "#5a6b7a", bag: !1, sbag: !1 }, { speed: 86, cs: .48 });
    kidG.homeSpot46 = { x: gp.x - 42, y: gp.y + 62 }, plaza46.kids.push(kidG);

    // 북동 공원 광장 — 관광객 몇 명
    for (const [ox, oy] of [[-70, -60], [62, -48], [20, 74]])
      makeTourist(pk.x + ox, pk.y + oy, pk.x, pk.y, pk.x + ox, pk.y + oy);

    // 벤치에서 쉬는 사람들 — 스마트폰/책/커피 (추가 벤치에도)
    spawnSitter46(PLAZA46.benchF1, "phone46", "스마트폰 보는 사람", { uni: "#4f5a66", pant: "#2a2f38", hat: null, gl: null, bag: !1, sbag: !1, trim: "#8a9aa8" }, Math.PI / 2);
    spawnSitter46(PLAZA46.benchF2, "book46", "책 읽는 사람", { uni: "#7a6a5a", pant: "#4a3f35", hat: "beanie", hatCol: "#3a5a40", gl: "#2a2a30", bag: !1, sbag: !1 }, Math.PI / 2);
    spawnSitter46(PLAZA46.benchF3, "officeRest46", "쉬는 직장인", { uni: "#3a4252", pant: "#2a2f38", hat: null, gl: null, bag: !1, sbag: !0, sbagCol: "#3a2e24", trim: "#e8e4da" }, Math.PI / 2);
    spawnSitter46(PLAZA46.benchG1, "phone46", "스마트폰 보는 사람", { uni: "#c94f4f", pant: "#3a4252", hat: null, gl: "#2a2a30", bag: !1, sbag: !1 }, Math.PI / 2);
    spawnSitter46(PLAZA46.benchG2, "book46", "책 읽는 사람", { uni: "#4a7a9a", pant: "#2f333b", hat: "brim", hatCol: "#e8d8b0", gl: null, bag: !1, sbag: !1 }, Math.PI / 2);
    spawnSitter46(PLAZA46.benchG3, "officeRest46", "쉬는 직장인", { uni: "#4a4a52", pant: "#2a2f38", hat: null, gl: null, bag: !1, sbag: !1, trim: "#e8e4da" }, Math.PI / 2);
    spawnSitter46(PLAZA46.benchG4, "phone46", "스마트폰 보는 사람", { uni: "#4fae6d", pant: "#2a2f38", hat: null, gl: null, bag: !1, sbag: !1 }, Math.PI / 2);
    // 출근/퇴근/점심시간 직장인 — 광장 주변을 서성이거나 전화 통화
    for (const [ox, oy, beh, nm] of [
      [fp.x + 34 * FK, fp.y + 120 * FK, "normal", "점심시간 직장인"],
      [fp.x - 130 * FK, fp.y + 122 * FK, "phone", "통화 중인 직장인"],
      [gp.x + 74, gp.y + 94, "normal", "퇴근길 직장인"]
    ]) {
      const c = spawn46(ox, oy, beh, "office46", nm, { uni: ["#3a4252", "#2f333b", "#4a4a52"][a(0, 2)], pant: "#2a2f38", trim: "#e8e4da", bag: !1, sbag: !0, sbagCol: "#3a2e24", gl: null }, { speed: 54 });
      plaza46.offices.push(c)
    }
    // 비둘기에게 모이를 주는 노인 + 비둘기 떼 — 강변에서 분수 광장 옆으로 옮겼다.
    const feedSpot = { x: fp.x + 214 * FK, y: fp.y + 2 * FK };
    const feeder = spawn46(fp.x + 188 * FK, fp.y + 6 * FK, "normal", "feeder46", "비둘기에게 먹이 주는 노인", { hair: "#d8d8d0", uni: "#6a5a48", pant: "#4a4038", hat: null, gl: "#2a2a30", bag: !1, sbag: !0, sbagCol: "#8a6a3a" }, { speed: 24, cs: .66 });
    feeder.feedSpot46 = feedSpot, feeder.feedCd46 = e(1.5, 4), feeder.feedPulse46 = 0;
    plaza46.feeder = feeder;
    for (let i = 0; i < 10; i++) {
      spawnPigeon46(feedSpot.x + e(-58, 58), feedSpot.y + e(-38, 38));
      plaza46.pigeons.push(AN[AN.length - 1])
    }
    // 분수 광장 쪽에도 작은 비둘기 무리
    for (let i = 0; i < 5; i++) spawnPigeon46(fp.x + 132 * FK + e(-26, 26), fp.y + 44 * FK + e(-20, 20));
    for (let i = 0; i < 4; i++) spawnPigeon46(gp.x - 90 + e(-30, 30), gp.y + 86 + e(-18, 18));
    // 산책 조깅 — 기존 행동 재사용
    for (const [jx, jy] of [[fp.x - 220 * FK, fp.y - 80 * FK], [fp.x + 20 * FK, fp.y - 150 * FK], [gp.x + 160, gp.y - 10]]) {
      const c = Gl(jx, jy, "jogger");
      c.role = "jogger46", c.nm = "조깅하는 사람";
      plaza46.kids.push(c)
    }
  }

  // ---- 틱 ------------------------------------------------------------------
  function plazaTick46(dt) {
    if (!init46Done) return;
    // 관광객 — 목적지로 이동 후 카메라 포즈/플래시
    for (const c of plaza46.tourists) {
      if (c.dead) continue;
      // 건물 방문/좌석 상태로 새지 않게 — 관광객은 광장에 머문다.
      if ("visit" === c.state || "toSeat" === c.state || "sit" === c.state) c.state = "wander", c.path = null;
      c.photoFlashT46 = Math.max(0, (c.photoFlashT46 || 0) - dt);
      if (c.photoT46 > 0) {
        c.photoT46 -= dt;
        c.idleT = Math.max(c.idleT || 0, .4);
        c.idleBase = Math.atan2(c.photoTarget46.y - c.y, c.photoTarget46.x - c.x);
        if (c.photoT46 <= .55 && !c.flashDone46) c.flashDone46 = !0, c.photoFlashT46 = .32;
        if (c.photoT46 <= 0) c.photoCd46 = e(7, 13), c.flashDone46 = !1;
        continue;
      }
      c.photoCd46 = (c.photoCd46 || 0) - dt;
      const d = Math.hypot(c.x - c.photoAnchor46.x, c.y - c.photoAnchor46.y);
      if (d > 62) {
        // 사진 스팟 근처로 돌아온다 — 광장 밖으로 흘러가면 사진을 안 찍게 된다.
        c.tx = c.photoAnchor46.x + e(-7, 7), c.ty = c.photoAnchor46.y + e(-7, 7), c.path = null,
        "wander" !== c.state && "gawk" !== c.state && (c.state = "wander")
      } else if (d < 48 && c.photoCd46 <= 0 && ("wander" === c.state || "gawk" === c.state)) {
        c.photoT46 = 1.25, c.photoCd46 = 99, c.flashDone46 = !1,
        c.photoCount46 = (c.photoCount46 || 0) + 1,
        c.idleT = .4, c.idleBase = Math.atan2(c.photoTarget46.y - c.y, c.photoTarget46.x - c.x);
        Math.random() < .35 && Ea(c, ["여기 진짜 예쁘다!", "사진 찍어 줄래요?", "분수가 멋있네."][a(0, 2)], "#f2f2ee", 560)
      } else if (Math.random() < .012 * dt) {
        Ea(c, ["여행 왔어요?", "이 근처 맛집 있어요?", "경치 좋다~"][a(0, 2)], "#f2f2ee", 560)
      }
    }
    // 구경꾼 — 버스커 근처로 모여 시선 고정 + 박수
    for (const c of plaza46.audiences) {
      if (c.dead) continue;
      c.clapT46 = Math.max(0, (c.clapT46 || 0) - dt);
      const b = c.busker46;
      if (!b || b.dead) {
        if ("gawk" === c.state) c.state = "wander", Vl(c);
        continue;
      }
      const d = Math.hypot(c.x - b.x, c.y - b.y);
      if ("gawk" === c.state) {
        c.gawkP = { x: b.x, y: b.y }, c.gawkT = Math.max(c.gawkT || 0, 30);
        if (c.clapT46 <= 0) {
          c.clapT46 = e(1.1, 2.6);
          Math.random() < .4 && Ea(c, ["짝짝짝!", "노래 좋다!", "한 곡 더!"][a(0, 2)], "#f2f2ee", 520)
        }
        continue;
      }
      if (d > 300) {
        c.tx = c.spot46.x, c.ty = c.spot46.y, c.path = null, c.state = "wander"
      } else if (Math.hypot(c.x - c.spot46.x, c.y - c.spot46.y) < 30) {
        c.state = "gawk", c.gawkP = { x: b.x, y: b.y }, c.gawkT = 300, c.vx *= .8, c.vy *= .8
      }
    }
    // 버스커 — 자리 고정 + 가끔 멘트
    for (const c of plaza46.buskers) {
      if (c.dead) continue;
      if ("wander" === c.state) {
        if (Math.hypot(c.x - c.homeSpot46.x, c.y - c.homeSpot46.y) > 90) c.tx = c.homeSpot46.x, c.ty = c.homeSpot46.y;
        Math.random() < .006 * dt && Ea(c, ["다음 곡은…", "팁 감사합니다!", "오늘 광장 분위기 좋네요."][a(0, 2)], "#ffd76a", 620)
      }
    }
    // 화가 — 이젤 앞에 서서 그림
    for (const c of plaza46.painters) {
      if (c.dead || !c.easel46) continue;
      const e = c.easel46, d = Math.hypot(c.x - e.x, c.y - (e.y + 40));
      if (d > 52) c.tx = e.x, c.ty = e.y + 40, c.path = null, c.state = "wander";
      else c.idleT = Math.max(c.idleT || 0, .4), c.idleBase = Math.atan2(e.y - c.y, e.x - c.x), Math.random() < .005 * dt && Ea(c, ["빛이 좋네…", "구도가 마음에 들어.", "이 분수를 그려볼까."][a(0, 2)], "#f2f2ee", 460)
    }
    // 피크닉 — 담요 근처에서 서로 바라보기
    for (const c of plaza46.picnics) {
      if (c.dead) continue;
      const bl = c.blanket46;
      if (bl && Math.hypot(c.x - (bl.x + bl.w / 2), c.y - (bl.y + bl.h / 2)) > 180) c.tx = bl.x + e(10, 80), c.ty = bl.y + e(10, 46), c.path = null, c.state = "wander";
      else {
        const other = plaza46.picnics.find(o => o !== c && !o.dead && o.blanket46 === bl);
        const face = other ? Math.atan2(other.y - c.y, other.x - c.x) : .8;
        c.ang = c.tAng = c.fAng = face;
        if ("sit" !== c.state) c.idleT = Math.max(c.idleT || 0, .4), c.idleBase = face;
        Math.random() < .004 * dt && Ea(c, ["이 샌드위치 맛있다.", "구경 온 사람 많네.", "날씨가 딱이야."][a(0, 2)], "#f2f2ee", 480)
      }
    }
    // 아이 — 광장 근처에서 뛰어놀기
    for (const c of plaza46.kids) {
      if (c.dead || !c.homeSpot46) continue;
      if (Math.hypot(c.x - c.homeSpot46.x, c.y - c.homeSpot46.y) > 190) c.tx = c.homeSpot46.x + e(-40, 40), c.ty = c.homeSpot46.y + e(-40, 40), c.path = null;
      if (Math.random() < .01 * dt) Ea(c, ["와! 분수다!", "숨바꼭질하자!", "엄마~"][a(0, 2)], "#f2f2ee", 380)
    }
    // 벤치 사람들 — 앉은 자세 유지, 가끔 혼잣말/페이지 넘김
    for (const c of plaza46.sitters) {
      if (c.dead) continue;
      if (!c.seat || c.seat.broken) c.state = "wander", c.sitting = !1;
      // 위협/도주 등으로 상태가 바뀌면 벤치에서 일어난 것으로 처리(앉은 채 미끄러지는 것 방지)
      if ("sit" !== c.state) {
        c.sitting = !1, c.seat = null;
        continue
      }
      c.sitT = Math.max(c.sitT || 0, 120);
      c.bookPage46 = (c.bookPage46 || 0) + dt;
      Math.random() < .0035 * dt && Ea(c, "phone46" === c.role ? ["ㅋㅋㅋ", "답장 왔다.", "배터리 없네…"][a(0, 2)]
        : "book46" === c.role ? ["이 문장 좋네.", "책 읽기 딱 좋은 날씨야.", "한 장만 더."][a(0, 2)]
        : ["아… 피곤해.", "점심시간은 짧다.", "커피 한 잔 더."][a(0, 2)], "#f2f2ee", 430)
    }
    // 직장인 — 광장 근처 유지
    for (const c of plaza46.offices) {
      if (c.dead) continue;
      if (Math.hypot(c.x - c.homeSpot46.x, c.y - c.homeSpot46.y) > 300) c.tx = c.homeSpot46.x + e(-50, 50), c.ty = c.homeSpot46.y + e(-50, 50), c.path = null;
      Math.random() < .004 * dt && Ea(c, ["회의 늦겠다…", "점심 뭐 먹지?", "오늘은 일찍 퇴근하고 싶다."][a(0, 2)], "#f2f2ee", 470)
    }
    // 노인 — 비둘기에게 모이. 모이를 뿌리면 주변 비둘기가 모여든다.
    const feeder = plaza46.feeder;
    if (feeder && !feeder.dead) {
      if ("gawk" === feeder.state || "visit" === feeder.state || "sit" === feeder.state) feeder.state = "wander", feeder.path = null;
      const fs = feeder.feedSpot46, d = Math.hypot(feeder.x - feeder.homeSpot46.x, feeder.y - feeder.homeSpot46.y);
      if (d > 46) feeder.tx = feeder.homeSpot46.x, feeder.ty = feeder.homeSpot46.y, feeder.path = null;
      else {
        feeder.idleT = Math.max(feeder.idleT || 0, .4);
        feeder.idleBase = Math.atan2(fs.y - feeder.y, fs.x - feeder.x);
      }
      feeder.feedCd46 = (feeder.feedCd46 || 0) - dt;
      feeder.feedPulse46 = Math.max(0, (feeder.feedPulse46 || 0) - dt);
      if (feeder.feedCd46 <= 0) {
        feeder.feedCd46 = e(7, 13), feeder.feedPulse46 = 3;
        Ea(feeder, ["얘들아, 먹어라~", "부리부리, 와라.", "오늘은 빵이 많단다."][a(0, 2)], "#f2f2ee", 520);
        L.splash(.2, .18)
      }
      if (feeder.feedPulse46 > 0) {
        for (const an of AN) {
          if ("pigeon" !== an.kind || an.state === "fly") continue;
          const dd = Math.hypot(an.x - fs.x, an.y - fs.y);
          if (dd > 330) continue;
          if (dd > 22) {
            an.ang = Math.atan2(fs.y - an.y + e(-2, 2), fs.x - an.x + e(-2, 2));
            an.walkT = Math.max(an.walkT || 0, .25);
            an.state = "ground"
          } else {
            an.walkT = 0, an.peckT = Math.min(an.peckT || 0, .25), an.peck = !0;
            an.ang = Math.atan2(fs.y - an.y, fs.x - an.x)
          }
        }
      }
    }
    // 소매치기 — 관광객/구경꾼 지갑 노리기, 플레이어 근처면 기존 thief가 직접 노림
    for (const p of plaza46.pickpockets) {
      if (p.dead) continue;
      p.pickCd46 = Math.max(0, (p.pickCd46 || 0) - dt);
      p.playerCd46 = Math.max(0, (p.playerCd46 || 0) - dt);
      if ("stun" === p.state || "reporting" === p.state || "flee" === p.state || p.downT > 0) continue;
      if ("stalk" === p.state) continue;
      // 소매치기는 건물 방문/좌석 상태로 흘러가지 않게 광장에 머문다.
      if ("visit" === p.state || "toSeat" === p.state || "sit" === p.state) p.state = "wander", p.path = null;
      // 플레이어가 가까우면 기존 thief의 stalk를 적극적으로 유도
      if ("wander" === p.state && p.playerCd46 <= 0 && !Ua.dead && !Ua.veh && Ua.money >= 3e3 && Math.hypot(Ua.x - p.x, Ua.y - p.y) < 190) {
        p.state = "stalk", p.playerCd46 = 26, p.spotDone46 = !1;
        continue
      }
      if (p.victim46 && (p.victim46.dead || "flee" === p.victim46.state)) p.victim46 = null;
      if (!p.victim46 && p.pickCd46 <= 0) {
        let best = null, bd = 260 * 260;
        for (const v of R) {
          if (v === p || v.dead || !v.role || -1 === ["tourist46", "audience46", "picnic46", "kid46"].indexOf(v.role)) continue;
          const d = s(p.x, p.y, v.x, v.y);
          if (d < bd && ga(p.x, p.y, v.x, v.y, !0)) bd = d, best = v;
        }
        if (best) p.victim46 = best, p.pickCd46 = 99
      }
      const v = p.victim46;
      if (v && !v.dead) {
        const d = Math.hypot(v.x - p.x, v.y - p.y);
        if (d > 28) {
          p.tx = v.x + e(-2, 2), p.ty = v.y + e(-2, 2), p.path = null,
          "wander" !== p.state && (p.state = "wander");
        } else {
          p.victim46 = null, p.pickCd46 = e(22, 40), p.stealT46 = .6,
          v.photoT46 = 0, v.state = "flee", v.fleeT = e(2.5, 4), v.threat = { x: p.x, y: p.y },
          Ea(v, ["지갑이! 소매치기야!", "내 지갑!", "도둑이야!"][a(0, 2)], "#f2f2ee", 560),
          ma(v.x, v.y - 22, "소매치기!", "#ffd23c", 13),
          p.state = "flee", p.fleeT = 8, p.threat = { x: v.x, y: v.y };
          for (const n of plaza46.audiences) {
            if (n.dead || s(n.x, n.y, v.x, v.y) > 160 * 160) continue;
            if (Math.random() < .45) n.state = "notice", n.noteT = e(.8, 1.4), n.noteP = { x: p.x, y: p.y }, n.noteMode = "gawk"
          }
        }
      } else if ("wander" === p.state && p.pickCd46 <= 0 && Math.hypot(p.x - p.homeSpot46.x, p.y - p.homeSpot46.y) > 280) {
        p.tx = p.homeSpot46.x + e(-30, 30), p.ty = p.homeSpot46.y + e(-30, 30), p.path = null
      }
      p.stealT46 = Math.max(0, (p.stealT46 || 0) - dt)
    }
    // 생활용품 마트 안내 — 기존 마트(작은 마트)에 들어가면 한 번 알려준다.
    if (!Ua.martHint46) {
      const b = buildingAt(Ua.x, Ua.y);
      if (b && "mart" === b.type && b.x < 2000) Ua.martHint46 = !0, Ml("생활용품은 북서 하단의 종합마트(파워짐 옆) 계산대에서 판매한다")
    }
  }

  // ---- 렌더 보조(관광객 카메라/플래시, 구경꾼 박수) ------------------------
  function plazaDraw46(t2) {
    // 벤치 독서 — 무릎 위 펼친 책
    if ("book46" === t2.role && "sit" === t2.state) {
      const a2 = t2.ang;
      B.save(), B.translate(t2.x + Math.cos(a2) * 8, t2.y + Math.sin(a2) * 8 - 5), B.rotate(a2);
      B.fillStyle = "rgba(0,0,0,.16)"; B.fillRect(-7, -3, 14, 7);
      B.fillStyle = "#e8e2d2"; B.fillRect(-7, -4, 6.6, 8); B.fillRect(.4, -4, 6.6, 8);
      B.strokeStyle = "#8a6a4a"; B.lineWidth = 1.2; B.beginPath(); B.moveTo(0, -4); B.lineTo(0, 4); B.stroke();
      B.strokeStyle = "rgba(90,80,70,.5)"; B.lineWidth = .7;
      for (let i = 0; i < 4; i++) B.beginPath(), B.moveTo(-5.6, -2.6 + i * 1.6), B.lineTo(-1.2, -2.6 + i * 1.6), B.stroke();
      const flip = .5 + .5 * Math.sin((t2.bookPage46 || 0) * 1.7);
      B.fillStyle = "rgba(250,246,236,.9)"; B.beginPath(), B.moveTo(.4, -4), B.lineTo(7, -4 + flip * 1.6), B.lineTo(7, 4), B.lineTo(.4, 4), B.closePath(), B.fill();
      B.restore()
    }
    // 벤치 스마트폰 — 화면 빛
    if ("phone46" === t2.role && "sit" === t2.state) {
      const a2 = t2.ang, glow = .55 + .25 * Math.sin(tl * 3 + t2.phase);
      B.save(), B.translate(t2.x + Math.cos(a2) * 8, t2.y + Math.sin(a2) * 8 - 4), B.rotate(a2);
      B.fillStyle = "#1a1c20"; B.fillRect(-3.4, -5.2, 6.8, 10.4);
      B.fillStyle = "rgba(130,210,240," + glow.toFixed(3) + ")"; B.fillRect(-2.6, -4.2, 5.2, 8.4);
      B.fillStyle = "rgba(255,255,255,.5)"; B.fillRect(-2.6, -4.2, 5.2, 1.4);
      B.fillStyle = "rgba(120,200,240,.16)"; B.beginPath(), B.arc(0, 0, 14, 0, t), B.fill();
      B.restore()
    }
    // 벤치 커피 — 김이 나는 종이컵
    if ("officeRest46" === t2.role && "sit" === t2.state) {
      const a2 = t2.ang;
      B.save(), B.translate(t2.x + Math.cos(a2) * 9, t2.y + Math.sin(a2) * 9 - 4), B.rotate(a2);
      B.fillStyle = "#e8e4da"; B.fillRect(-2.4, -2.6, 4.8, 5.6);
      B.fillStyle = "#6a4a2c"; B.fillRect(-2.4, -2.6, 4.8, 1.6);
      B.strokeStyle = "rgba(230,240,245,.4)"; B.lineWidth = .8;
      const st = Math.sin(tl * 2 + t2.phase) * 1.4;
      B.beginPath(), B.moveTo(-1, -3.6), B.quadraticCurveTo(-3 + st, -6, -1, -8), B.stroke();
      B.beginPath(), B.moveTo(1.2, -3.6), B.quadraticCurveTo(3.2 + st, -6, 1.2, -8), B.stroke();
      B.restore()
    }
    // 노인 — 뿌린 모이(빵부스러기)
    if ("feeder46" === t2.role && t2.feedPulse46 > 0 && t2.feedSpot46) {
      const fs = t2.feedSpot46;
      for (let i = 0; i < 12; i++) {
        const ang = i / 12 * t + (i * 1.7) % 3, rr = 10 + (i * 13) % 26;
        B.fillStyle = i % 3 ? "rgba(216,184,120,.9)" : "rgba(238,222,180,.9)";
        B.beginPath(), B.arc(fs.x + Math.cos(ang) * rr, fs.y + Math.sin(ang) * rr * .6, 1.3, 0, t), B.fill()
      }
      B.strokeStyle = "rgba(240,230,200,.5)"; B.lineWidth = 1;
      B.beginPath(), B.moveTo(t2.x, t2.y - 10), B.lineTo(t2.x + 14, fs.y - 4), B.stroke()
    }
    if ("tourist46" === t2.role && t2.photoT46 > 0) {
      const a2 = t2.ang, cx = t2.x + Math.cos(a2) * 11, cy = t2.y + Math.sin(a2) * 11 - 7;
      B.save(), B.translate(cx, cy), B.rotate(a2);
      B.fillStyle = "#1a1c20", B.fillRect(-5, -4, 10, 8);
      B.fillStyle = "#3a3e46", B.fillRect(3, -3.4, 4.4, 6.8);
      B.fillStyle = "#8fd0e8", B.beginPath(), B.arc(4.6, 0, 2.2, 0, t), B.fill();
      B.fillStyle = "rgba(255,255,255,.65)", B.fillRect(-4, -3.4, 5, 1.2);
      B.fillStyle = "#e6b892", B.beginPath(), B.arc(-4.4, -3.2, 1.8, 0, t), B.arc(-4.4, 3.2, 1.8, 0, t), B.fill();
      B.restore();
      if (t2.photoFlashT46 > 0) {
        const k = Math.min(1, t2.photoFlashT46 / .3),
          fx = t2.x + Math.cos(a2) * 27, fy = t2.y + Math.sin(a2) * 27 - 7;
        B.globalAlpha = .9 * k, B.fillStyle = "#fffdf0";
        B.beginPath(), B.arc(fx, fy, 5 + 8 * (1 - k), 0, t), B.fill();
        B.strokeStyle = "rgba(255,248,200,.85)", B.lineWidth = 1.5;
        for (let i = 0; i < 6; i++) {
          const aa = i / 6 * t + .2, r1 = 6, r2 = 12 + 8 * (1 - k);
          B.beginPath(), B.moveTo(fx + Math.cos(aa) * r1, fy + Math.sin(aa) * r1), B.lineTo(fx + Math.cos(aa) * r2, fy + Math.sin(aa) * r2), B.stroke()
        }
        B.globalAlpha = 1
      }
    }
    if ("audience46" === t2.role && t2.clapT46 > 0 && "gawk" === t2.state) {
      const a2 = t2.ang, s2 = .5 + .5 * Math.sin(tl * 12 + t2.phase),
        cx = t2.x + Math.cos(a2 + Math.PI / 2) * 7, cy = t2.y + Math.sin(a2 + Math.PI / 2) * 7 - 5;
      B.globalAlpha = .35 + .35 * s2, B.strokeStyle = "rgba(255,245,210,.9)", B.lineWidth = 1.4;
      B.beginPath(), B.arc(cx, cy, 3.5 + 2 * s2, -.6, .6), B.stroke();
      B.beginPath(), B.arc(cx - Math.cos(a2 + Math.PI / 2) * 14, cy - Math.sin(a2 + Math.PI / 2) * 14, 3.5 + 2 * (1 - s2), -.6, .6), B.stroke();
      B.globalAlpha = 1
    }
    if ("pickpocket46" === t2.role && t2.stealT46 > 0) {
      B.globalAlpha = Math.min(1, t2.stealT46 * 2), B.fillStyle = "#ffd23c", B.font = "bold 12px ui-monospace,monospace", B.textAlign = "center";
      B.fillText("!", t2.x, t2.y - 26);
      B.textAlign = "left", B.globalAlpha = 1
    }
  }

  // ---- 팁 상호작용 ---------------------------------------------------------
  function plazaPrompts46(add) {
    for (const p of ft) if ("buskerCase46" === p.kind && !p.broken) add(p.x + p.w / 2, p.y + p.h / 2, 46, { type: "tip46", p: p, label: "팁 주기 (₩1,000)" });
  }
  function tipBusker46(p) {
    if (!p) return;
    if (Ua.money < 1e3) return Ml("돈이 부족하다"), void L.dry();
    Ua.money -= 1e3, kl(), p.tips46 = (p.tips46 || 0) + 1;
    L.cash();
    for (let i = 0; i < 8; i++) x.push({
      x: Ua.x, y: Ua.y - 6, vx: e(-50, 50), vy: e(-90, -24), life: e(.18, .34), max: .34,
      drag: 4, len: 1.2, w: 1.2, col: "#ffd23c"
    });
    if (p.busker46 && !p.busker46.dead) Ea(p.busker46, "팁 감사합니다! 다음 곡 갑니다!", "#ffd76a", 620), p.busker46.noteT = 0;
    Ml("공연가에게 ₩1,000 팁을 줬다")
  }
