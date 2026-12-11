  // ===== [v45] 북서 사무실 · 옥상 장식 · 광장 가장자리 · NPC 그림자 =================
  //  1) 사무실: NW(북쪽 도시 서쪽) 블록의 배경 건물 3채(아파트·상가·아파트)를 한 동으로
  //     통합해 입장 가능한 사무동(한빛 오피스)을 만든다. 오픈오피스 큐비클·회의실·
  //     탕비실·접수 카운터와 직원 NPC를 배치한다.
  //  2) 옥상: 91-roof-decor.js가 모든 건물 지붕에 HVAC·환풍구·천창·급수탑·안테나·
  //     태양광·옥상 출입문·배관을 결정적으로 배치한다.
  //  3) 광장: 46-plaza-life.js에서 파라솔 테이블/돗자리를 제거하고, 가장자리 링에
  //     벤치·수풀·화단·볼라드등을 배치한다.
  //  4) 그림자: 92-npc-shadow.js가 NPC 발밑에 다층 소프트 그림자를 그린다.
  //
  //  좌표: 원도심 NW 블록(x400..1400, y1500..2600). 기존 배경 건물 3채가 있던 자리.
  const OFFICE47 = (() => {
    // ---- 옛 배경 건물 3채 제거 (아파트/상가/아파트) ------------------------
    const KILL = [
      { x: 515, y: 2255, w: 250, h: 230 },
      { x: 780, y: 2255, w: 240, h: 230 },
      { x: 1035, y: 2255, w: 250, h: 230 }
    ];
    const gone = [];
    const same = (a, b) => Math.abs(a - b) < 2;
    for (let i = it.length - 1; i >= 0; i--) {
      const b = it[i];
      if (b.enter) continue;
      for (const k of KILL)
        if (same(b.x, k.x) && same(b.y, k.y) && same(b.w, k.w) && same(b.h, k.h)) {
          gone.push(b), it.splice(i, 1);
          break
        }
    }
    // 건물 충돌벽(Z)과 그 안에 남은 소품·나무를 정리한다.
    for (let i = Z.length - 1; i >= 0; i--) if (gone.indexOf(Z[i].bld) >= 0) Z.splice(i, 1);
    // [v48] 3단계 — 동부 서비스 도로(x=6000) 서쪽 필지에 재배치.
    const b = {
      x: 5156, y: 1960, w: 790, h: 262
    };
    const inside = (x, y) => x > b.x - 4 && x < b.x + b.w + 4 && y > b.y - 4 && y < b.y + b.h + 4;
    for (let i = ft.length - 1; i >= 0; i--) {
      const p = ft[i];
      if (!inside(p.x + p.w / 2, p.y + p.h / 2)) continue;
      if (p.ob) {
        const zi = Z.indexOf(p.ob);
        zi >= 0 && Z.splice(zi, 1)
      }
      ft.splice(i, 1)
    }
    for (let i = Zt.length - 1; i >= 0; i--) if (inside(Zt[i].x, Zt[i].y)) Zt.splice(i, 1);

    // ---- 새 사무동 ---------------------------------------------------------
    const bld = st({
      x: b.x, y: b.y, w: b.w, h: b.h,
      name: "한빛 오피스",
      enter: !0,
      doorSide: "b",
      doorPos: 5551,
      doorW: 96,
      floor: "#e4e1d8",
      sign: "한빛 오피스",
      signCol: "#3a4a5a",
      roofCol: "#8f939a",
      type: "office"
    });

    // ---- 내부 --------------------------------------------------------------
    // 상대 좌표(x,y)는 건물 좌상단 기준. door는 하단 중앙(x=395, 폭 96).
    const put = (x, y, w, h, kind, opt) => ct(bld.x + x, bld.y + y, w, h, kind, opt);
    const deskOpt = { solid: !0, mat: "wood", hp: 120 };
    const chairOpt = f => ({ solid: !0, mat: "wood", hp: 24, sittable: !0, face: f });

    // 입구 러그
    put(350, 198, 90, 40, "rug", { mat: "wood" });

    // 오픈오피스 — 3열 × 2행(둘째 행은 2석, 마지막 열은 접수 카운터)
    const topDesks = [24, 132, 240], bottomDesks = [24, 132];
    for (const x of topDesks) {
      put(x, 40, 80, 46, "officeDesk47", deskOpt);
      put(x + 31, 20, 18, 18, "officeChair47", chairOpt(Math.PI / 2));
    }
    for (const x of bottomDesks) {
      put(x, 124, 80, 46, "officeDesk47", deskOpt);
      put(x + 31, 174, 18, 18, "officeChair47", chairOpt(-Math.PI / 2));
    }

    // 접수 카운터 + 의자 (하단 좌측, 문 바로 옆)
    put(240, 200, 96, 28, "counter", { solid: !0, mat: "wood", hp: 160 });
    put(279, 172, 18, 18, "officeChair47", chairOpt(Math.PI / 2));

    // 회의실 — 긴 테이블 + 6의자 + 화이트보드 + 프레젠테이션 화면
    put(460, 16, 300, 96, "rug", { mat: "wood" });
    put(500, 42, 180, 42, "meetingTable47", { solid: !0, mat: "wood", hp: 160 });
    for (const x of [520, 580, 640]) {
      put(x, 24, 16, 16, "chair", chairOpt(Math.PI / 2));
      put(x, 86, 16, 16, "chair", chairOpt(-Math.PI / 2));
    }
    put(500, 13, 120, 9, "whiteboard47", {});
    put(700, 30, 52, 34, "screen47", {});

    // 탕비실 — 상단 카운터 + 커피/프린터, 테이블, 정수기, 냉장고
    put(460, 124, 300, 112, "rug", { mat: "wood" });
    put(540, 124, 200, 20, "counter", { solid: !0, mat: "wood", hp: 160 });
    put(556, 126, 18, 16, "coffee", { solid: !0, mat: "metal", hp: 40 });
    put(690, 126, 40, 16, "printer47", { solid: !0, mat: "metal", hp: 60 });
    put(570, 170, 60, 38, "table", { solid: !0, mat: "wood", hp: 40 });
    put(580, 156, 16, 16, "chair", chairOpt(Math.PI / 2));
    put(700, 168, 22, 22, "cooler", { solid: !0, mat: "metal", hp: 40 });
    put(710, 206, 36, 30, "fridge", { solid: !0, mat: "metal", hp: 80 });
    put(470, 218, 14, 14, "trash", { solid: !0, mat: "metal", hp: 60 });

    // 벽면 장식/화분 — 가운데 동선(문 x=395)을 비운다.
    put(14, 14, 24, 24, "plant", { solid: !0, mat: "wood", hp: 40 });
    put(318, 226, 22, 22, "plant", { solid: !0, mat: "wood", hp: 40 });
    put(462, 226, 22, 22, "plant", { solid: !0, mat: "wood", hp: 40 });
    put(64, 13, 56, 10, "poster", { col: "#2a5a8a" });
    put(150, 13, 56, 10, "poster", { col: "#3a7a4a" });
    put(560, 240, 70, 9, "poster", { col: "#8a3a2a" });
    put(740, 120, 26, 26, "plant", { solid: !0, mat: "wood", hp: 40 });

    // ---- 직원 NPC ----------------------------------------------------------
    let init47Done = !1;
    function initOffice47() {
      if (init47Done) return;
      init47Done = !0;
      const staff = [];
      const uni = ["#dfe4ea", "#3a4a5a", "#5a6470", "#8a6a4a", "#4a5a6a"];
      const seat = (x, y, face, nm, ui) => {
        const c = Gl(x, y, "normal");
        c.persist46 = !0, c.role = "officeWorker47", c.nm = nm, c.speed = 34;
        c.pal.uni = uni[ui % uni.length], c.pal.pant = ui % 3 ? "#2a2f38" : "#3a4252";
        c.pal.trim = "#e8e4da", c.pal.bag = !1, c.pal.sbag = !1, c.pal.gl = null;
        c.state = "sit", c.sitting = !0, c.sitT = 999;
        c.x = x, c.y = y, c.vx = c.vy = 0, c.ang = c.tAng = c.fAng = face;
        staff.push(c);
        return c
      };
      // 책상 앞 6석 (row1 3 + row2 2 + 접수 1)
      let ui = 0;
      for (const x of topDesks) seat(bld.x + x + 40, bld.y + 29, Math.PI / 2, "사무직원", ui++);
      for (const x of bottomDesks) seat(bld.x + x + 40, bld.y + 183, -Math.PI / 2, "사무직원", ui++);
      seat(bld.x + 288, bld.y + 181, Math.PI / 2, "접수 직원", ui++);
      // 회의 중 2명 + 탕비실 1명
      seat(bld.x + 528, bld.y + 32, Math.PI / 2, "팀장", ui++);
      seat(bld.x + 648, bld.y + 32, Math.PI / 2, "기획팀", ui++);
      seat(bld.x + 588, bld.y + 164, Math.PI / 2, "인사팀", ui++);
      OFFICE47_STAFF = staff;
      // 의자 점유 표시 — 다른 시민이 앉지 않게.
      for (const c of staff)
        for (const p of ft)
          if ((("officeChair47" === p.kind) || "chair" === p.kind) && Math.abs(p.x + p.w / 2 - c.x) < 2 && Math.abs(p.y + p.h / 2 - c.y) < 2) {
            p.occ = c, c.seat = p;
            break
          }
    }
    return { bld: bld, staff: () => OFFICE47_STAFF, init: initOffice47 };
  })();
  let OFFICE47_STAFF = [];

  // ---- 새 소품 렌더 (Ln에서 호출) ------------------------------------------
  // officeDesk47: 모니터·키보드·서류·머그가 있는 사무 책상. 상단에 낮은 파티션.
  // officeChair47: 등받이·팔걸이·바퀴가 있는 사무 의자(face 방향으로 회전).
  // meetingTable47: 회의용 긴 테이블(서류·컵·스피커폰).
  // whiteboard47 / screen47 / printer47: 회의실·탕비실 소품.
  // hedge46 / benchV46 / planter46 / bollard46: 광장 가장자리 링 소품.
  const OFFICE_PROP47 = {
    officeDesk47: 1, officeChair47: 1, meetingTable47: 1, whiteboard47: 1, screen47: 1, printer47: 1,
    hedge46: 1, benchV46: 1, planter46: 1, bollard46: 1
  };
  function officeProp47(a) {
    const l = a.x, o = a.y, n = a.w, i = a.h, k = a.kind;
    if (!OFFICE_PROP47[k]) return !1;
    if ("officeDesk47" === k) {
      const cx = l + n / 2, cy = o + i / 2, scr = Math.floor(tl * 2 + l * .13 + o * .07) % 3;
      B.fillStyle = "rgba(0,0,0,.14)", B.beginPath(), B.ellipse(cx + 2, cy + 3, n * .52, i * .5, 0, 0, t), B.fill();
      // 파티션(뒤쪽)
      B.fillStyle = "#7c8894", f(B, l + 2, o - 5, n - 4, 10, 3), B.fill();
      B.fillStyle = "rgba(255,255,255,.16)", B.fillRect(l + 4, o - 4, n - 8, 2);
      // 상판
      B.fillStyle = "#a8875b", f(B, l, o, n, i, 4), B.fill();
      B.fillStyle = "#bd9a6a", f(B, l + 1.5, o + 1.5, n - 3, i - 3, 3), B.fill();
      B.strokeStyle = "rgba(60,44,28,.5)", B.lineWidth = 1, f(B, l + .5, o + .5, n - 1, i - 1, 4), B.stroke();
      // 모니터(상판 뒤쪽) — 화면이 주기적으로 바뀐다
      B.fillStyle = "#20242a", f(B, cx - 13, o + 5, 26, 13, 2), B.fill();
      B.fillStyle = scr ? (scr === 1 ? "#3a6ea8" : "#4a8a6a") : "#2f4a66", B.fillRect(cx - 11, o + 6.5, 22, 9);
      B.fillStyle = "rgba(255,255,255,.5)";
      B.fillRect(cx - 10, o + 8, 8 + scr * 4, 1.2);
      B.fillRect(cx - 10, o + 10.5, 13 - scr * 2, 1.2);
      B.fillRect(cx - 2, o + 13, 6, 1);
      B.fillStyle = "#555b64", B.fillRect(cx - 1.5, o + 18, 3, 3);
      // 키보드/마우스
      B.fillStyle = "#2a2e34", f(B, cx - 12, o + i - 16, 24, 7, 2), B.fill();
      B.fillStyle = "rgba(255,255,255,.18)";
      for (let r = 0; r < 2; r++) for (let c = 0; c < 8; c++) B.fillRect(cx - 10.5 + c * 2.6, o + i - 15 + r * 2.6, 1.7, 1);
      B.fillStyle = "#2a2e34", B.beginPath(), B.ellipse(cx + 16, o + i - 12, 2.6, 3.6, 0, 0, t), B.fill();
      // 서류·머그·필통
      B.fillStyle = "#f0ece2", f(B, l + 6, o + 20, 18, 12, 1), B.fill();
      B.strokeStyle = "rgba(90,80,70,.55)", B.lineWidth = .8;
      for (let r = 0; r < 3; r++) B.beginPath(), B.moveTo(l + 8, o + 23 + r * 3), B.lineTo(l + 22, o + 23 + r * 3), B.stroke();
      B.fillStyle = "#c95a4a", B.beginPath(), B.arc(l + n - 12, o + 22, 3.4, 0, t), B.fill();
      B.fillStyle = "#e8e4da", B.beginPath(), B.arc(l + n - 12, o + 22, 2.4, 0, t), B.fill();
      B.fillStyle = "#3a4a5a", B.fillRect(l + 4, o + i - 10, 6, 6);
      B.fillStyle = "#e8c24a", B.fillRect(l + 5.2, o + i - 12, 1.4, 3);
      // 밤 화면 발광
      if (kn() > .18) {
        B.fillStyle = "rgba(110,180,240,.08)", B.beginPath(), B.arc(cx, cy, 22, 0, t), B.fill()
      }
      return !0
    }
    if ("officeChair47" === k) {
      const cx = l + n / 2, cy = o + i / 2, face = a.face || 0;
      B.save(), B.translate(cx, cy), B.rotate(face);
      B.fillStyle = "rgba(0,0,0,.15)", B.beginPath(), B.ellipse(1, 2.4, 9.5, 7, 0, 0, t), B.fill();
      // 바퀴 다리
      B.strokeStyle = "#2a2e34", B.lineWidth = 1.6;
      for (const [dx, dy] of [[-6, -5], [6, -5], [-6, 5], [6, 5]]) {
        B.beginPath(), B.moveTo(0, 0), B.lineTo(dx, dy), B.stroke();
        B.fillStyle = "#1c1e22", B.beginPath(), B.arc(dx, dy, 1.6, 0, t), B.fill();
      }
      // 좌판
      B.fillStyle = "#343a44", f(B, -7, -6.4, 14, 12.8, 4), B.fill();
      B.fillStyle = "#4a5260", f(B, -6, -5.4, 11, 10.8, 3.4), B.fill();
      // 등받이(뒤쪽 = -x)
      B.fillStyle = "#2a2e36", f(B, -10, -7, 4.6, 14, 2.2), B.fill();
      B.fillStyle = "#3d4450", f(B, -9.4, -6, 3, 12, 1.6), B.fill();
      // 팔걸이
      B.fillStyle = "#20242a", B.fillRect(-1, -8.6, 7, 2.2), B.fillRect(-1, 6.4, 7, 2.2);
      B.restore();
      return !0
    }
    if ("meetingTable47" === k) {
      const cx = l + n / 2, cy = o + i / 2;
      B.fillStyle = "rgba(0,0,0,.14)", B.beginPath(), B.ellipse(cx + 3, cy + 4, n * .5, i * .48, 0, 0, t), B.fill();
      B.fillStyle = "#8a6a46", f(B, l, o, n, i, 6), B.fill();
      B.fillStyle = "#b18a5c", f(B, l + 3, o + 3, n - 6, i - 6, 5), B.fill();
      B.strokeStyle = "rgba(255,255,255,.18)", B.lineWidth = 1.2, f(B, l + 5, o + 5, n - 10, i - 10, 4), B.stroke();
      // 중앙 케이블 홀 + 스피커폰
      B.fillStyle = "#5a4632", B.beginPath(), B.arc(cx, cy, 4, 0, t), B.fill();
      B.fillStyle = "#2a2e34", f(B, cx - 9, cy - 5, 18, 10, 2), B.fill();
      B.fillStyle = "#6a7480", B.beginPath(), B.arc(cx, cy - .5, 3.2, 0, t), B.fill();
      B.fillStyle = "#c23a30", B.beginPath(), B.arc(cx + 7, cy - 3, 1.2, 0, t), B.fill();
      // 서류/컵
      for (const [dx, dy, col] of [[-58, -8, "#f0ece2"], [-30, 9, "#f0ece2"], [40, -9, "#e8e4da"], [66, 8, "#c95a4a"]]) {
        B.fillStyle = col, f(B, cx + dx, cy + dy, 14, 9, 1), B.fill();
        col === "#c95a4a" && (B.fillStyle = "#e8e4da", B.beginPath(), B.arc(cx + dx + 7, cy + dy + 4.5, 2.8, 0, t), B.fill())
      }
      return !0
    }
    if ("whiteboard47" === k) {
      B.fillStyle = "rgba(0,0,0,.14)", B.fillRect(l + 1, o + 1.5, n, i);
      B.fillStyle = "#eef0f2", B.fillRect(l, o, n, i);
      B.strokeStyle = "#9aa0a8", B.lineWidth = 1.2, B.strokeRect(l + .5, o + .5, n - 1, i - 1);
      // 필기 — 회의 메모/차트
      B.strokeStyle = "#3a6ea8", B.lineWidth = 1;
      for (let x = l + 8; x < l + n - 12; x += 15) {
        B.beginPath(), B.moveTo(x, o + 3), B.lineTo(x + 5, o + 6), B.lineTo(x + 2, o + i - 3), B.stroke()
      }
      B.strokeStyle = "#c95a4a";
      B.beginPath(), B.moveTo(l + 12, o + i - 5), B.lineTo(l + 26, o + 3), B.lineTo(l + 40, o + i - 4), B.lineTo(l + 54, o + 4), B.stroke();
      B.fillStyle = "#3a3e46", B.fillRect(l + 2, o + i + 1, n - 4, 1.6);
      return !0
    }
    if ("screen47" === k) {
      B.fillStyle = "rgba(0,0,0,.14)", B.fillRect(l + 2, o + 3, n, i);
      B.fillStyle = "#1c2026", f(B, l, o, n, i, 2), B.fill();
      B.fillStyle = "#2f4a66", B.fillRect(l + 3, o + 3, n - 6, i - 6);
      B.fillStyle = "rgba(120,190,240,.65)";
      B.fillRect(l + 7, o + 7, n - 14, 3);
      B.fillStyle = "rgba(255,255,255,.3)";
      for (let r = 0; r < 4; r++) B.fillRect(l + 7, o + 12 + r * 4, (n - 14) * (.4 + .1 * (r % 3)), 1.4);
      return !0
    }
    if ("printer47" === k) {
      B.fillStyle = "rgba(0,0,0,.14)", f(B, l + 2, o + 3, n, i, 2), B.fill();
      B.fillStyle = "#b8bec6", f(B, l, o, n, i, 2), B.fill();
      B.fillStyle = "#e8eaee", f(B, l + 2, o + 2, n - 4, 7, 1), B.fill();
      B.fillStyle = "#2a2e34", B.fillRect(l + 4, o + 3, 12, 4);
      B.fillStyle = "#4a8a5a", B.fillRect(l + n - 9, o + 3, 3, 2);
      B.fillStyle = "#555b64", B.fillRect(l + 3, o + i - 5, n - 6, 3);
      B.fillStyle = "#f4f2ec", B.fillRect(l + 6, o + i - 9, 12, 3);
      return !0
    }
    if ("hedge46" === k) {
      const cx = l + n / 2, cy = o + i / 2, seed = (l * 13 + o * 7) % 9;
      B.fillStyle = "rgba(30,50,20,.18)", B.beginPath(), B.ellipse(cx + 2, cy + 3, n * .52, i * .55, 0, 0, t), B.fill();
      B.fillStyle = "#3f6a34", f(B, l, o, n, i, Math.min(n, i) * .45), B.fill();
      B.fillStyle = "#4f7d3e", f(B, l + 1.5, o + 1.5, n - 3, i - 3, Math.min(n, i) * .4), B.fill();
      for (let i2 = 0; i2 < 6; i2++) {
        const a = i2 / 6 * t + seed, rr = Math.min(n, i) * .34;
        B.fillStyle = i2 % 2 ? "#5e8f48" : "#6ea253";
        B.beginPath(), B.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * .8, Math.min(n, i) * .27, 0, t), B.fill()
      }
      if (seed % 3 === 0) {
        B.fillStyle = seed % 2 ? "#e8c24a" : "#d97fa4";
        for (let i2 = 0; i2 < 3; i2++) B.beginPath(), B.arc(cx - 5 + i2 * 5, cy - 2 + (i2 % 2) * 4, 1.4, 0, t), B.fill()
      }
      return !0
    }
    if ("benchV46" === k) {
      B.fillStyle = "rgba(0,0,0,.15)", f(B, l + 2, o + 3, n, i, 2), B.fill();
      B.fillStyle = "#6a4a2c", f(B, l, o, n, i, 2), B.fill();
      B.fillStyle = "#a8875b", B.fillRect(l + 1, o + 1, 4, i - 2), B.fillRect(l + 10, o + 1, 4, i - 2);
      B.fillStyle = "#3a3a40", B.fillRect(l - 3, o + 2, 3, 3), B.fillRect(l - 3, o + i - 5, 3, 3);
      return !0
    }
    if ("planter46" === k) {
      B.fillStyle = "rgba(0,0,0,.14)", B.beginPath(), B.ellipse(l + n / 2 + 2, o + i / 2 + 3, n * .5, i * .55, 0, 0, t), B.fill();
      B.fillStyle = "#a8a294", f(B, l, o, n, i, 3), B.fill();
      B.fillStyle = "#8a8478", f(B, l + 2, o + 2, n - 4, i - 4, 2), B.fill();
      B.fillStyle = "#5a4a34", f(B, l + 4, o + 4, n - 8, i - 8, 2), B.fill();
      for (let i2 = 0; i2 < 5; i2++) {
        const x = l + 6 + (i2 * 7) % Math.max(8, n - 12), y = o + 5 + (i2 * 5) % Math.max(6, i - 10);
        B.fillStyle = i2 % 2 ? "#5e8f48" : "#4f7d3e";
        B.beginPath(), B.arc(x, y, 3.4, 0, t), B.fill();
        if (i2 % 2 === 0) B.fillStyle = "#e8c24a", B.beginPath(), B.arc(x + 2, y - 2, 1.2, 0, t), B.fill()
      }
      return !0
    }
    if ("bollard46" === k) {
      const cx = l + n / 2, cy = o + i / 2, night = kn() > .16;
      B.fillStyle = "rgba(0,0,0,.15)", B.beginPath(), B.ellipse(cx + 1.5, cy + 2.5, 4, 2.6, 0, 0, t), B.fill();
      B.fillStyle = "#3a3e46", B.beginPath(), B.arc(cx, cy, 3.6, 0, t), B.fill();
      B.fillStyle = "#555b64", B.beginPath(), B.arc(cx, cy, 2.4, 0, t), B.fill();
      if (night) {
        B.fillStyle = "rgba(255,226,150,.22)", B.beginPath(), B.arc(cx, cy, 9, 0, t), B.fill();
        B.fillStyle = "rgba(255,238,190,.9)", B.beginPath(), B.arc(cx, cy, 1.4, 0, t), B.fill()
      }
      return !0
    }
    return !1
  }
