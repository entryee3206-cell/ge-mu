  // ===== [v30] 신규 시스템 코어 — 링 게이지·카재킹·F 제압·트렁크·버스·CCTV·페이드 ====
  function ringGauge30(x, y, p, col, rad, label) {
    // [v30] 공용 링 게이지 — 테두리 링이 게이지(17번 요구). 모든 진행 게이지에 사용.
    p = l(p, 0, 1);
    B.save(), B.lineWidth = 4.6, B.strokeStyle = "rgba(18,18,22,.6)", B.beginPath(), B.arc(x, y, rad, 0, t), B.stroke();
    B.strokeStyle = col, B.lineCap = "round", B.beginPath(), B.arc(x, y, rad, -Math.PI / 2, -Math.PI / 2 + t * Math.max(p, .015)), B.stroke();
    B.lineWidth = 1.4, B.strokeStyle = "rgba(255,255,255,.75)", B.beginPath(), B.arc(x, y, rad + 3, 0, t), B.stroke();
    label && (B.fillStyle = "rgba(255,255,255,.95)", B.font = "bold 9px 'Noto Sans KR',sans-serif", B.textAlign = "center", B.fillText(label, x, y + 3), B.textAlign = "left");
    B.restore()
  }
  function drawVest30(x, y, ang, sc, heavy) {
    // [v40] 방탄복 오버레이 — 몸통 스케일(cs)에 맞춰 축소한다. 기존엔 축소 없이(1.0배)
    // 그려 경찰 몸(0.7배)보다 1.43배 크게 덮여 갑옷이 몸과 어긋났다(사용자 보고: 갑옷이
    // 너무 어색하게 생겨 몸과 안 맞음). 어깨~허리를 감싸는 조끼 형태로 다시 맞췄다.
    sc = sc || .7;
    B.save(), B.translate(x, y), B.rotate(ang), B.scale(sc, sc);
    // 조끼 몸판 (몸통 f(-5.1,-10.3,10.2,20.6)에 맞춤)
    B.fillStyle = heavy ? "#1e232b" : "#262d38", f(B, -6.1, -9.6, 11.4, 18, 3.2), B.fill();
    // 옆구리 스트랩
    B.fillStyle = heavy ? "#161a20" : "#1d2430", f(B, 3.2, -8.4, 3.4, 15.4, 1.6), B.fill();
    // 앞판 몰리 패널(가슴·배)
    B.fillStyle = heavy ? "#2a3140" : "#333c4a";
    B.fillRect(2.6, -6.6, 3.6, 5), B.fillRect(2.6, .8, 3.6, 5);
    if (heavy) {
      // 어깨 패드 + 넥가드
      B.fillStyle = "#313948", f(B, -5.4, -11.2, 10.4, 3.4, 1.6), B.fill(), f(B, -5.4, 7.8, 10.4, 3.4, 1.6), B.fill();
      B.strokeStyle = "rgba(70,82,100,.5)", B.lineWidth = .9, f(B, -6.1, -9.6, 11.4, 18, 3.2), B.stroke();
    }
    B.restore()
  }
  function drawCopExtras30(c) {
    // [v30] 경찰 부가 렌더 — 티어2 방탄복, 주인장 방탄복, 차량 끌어내기 팔
    // [v40] 몸통과 같은 스케일(cs)·바라보는 각(tAng)으로 그려 갑옷이 몸에 딱 맞게 한다
    if (2 === c.tier || "gunsmith" === c.role) drawVest30(c.x, c.y, isFinite(c.tAng) ? c.tAng : c.ang, c.cs || .7, 2 === c.tier);
    if (c.extractCar && !c.extractCar.wrecked) {
      const car = c.extractCar,
        dx2 = car.x - c.x, dy2 = car.y - c.y, dl = Math.hypot(dx2, dy2) || 1,
        ux = dx2 / dl, uy = dy2 / dl,
        wob = Math.sin(14 * tl) * 3;
      B.save(), B.strokeStyle = c.pal.uni, B.lineWidth = 4, B.lineCap = "round";
      B.beginPath(), B.moveTo(c.x + 2 * -uy, c.y + 2 * ux), B.lineTo(c.x + ux * 15 - uy * (6 + wob), c.y + uy * 15 + ux * (6 + wob)), B.stroke();
      B.beginPath(), B.moveTo(c.x - 2 * -uy, c.y - 2 * ux), B.lineTo(c.x + ux * 15 + uy * (6 - wob), c.y + uy * 15 - ux * (6 - wob)), B.stroke();
      B.restore()
    }
  }
  function drawPayAnim30(st) {
    // [v30] 돈 내놓는 모션 — 움츠러들며 계산대를 열고 현금 번들을 두 손으로 내민다
    if (!st.payAnim || st.dead) return;
    const ph = st.payAnim,
      k = l(ph.t / Math.max(.4, ph.dur), 0, 1),
      ext = n(l((ph.t - .3) / (ph.dur * .5), 0, 1)),
      tr = ph.t < .4 ? Math.sin(26 * tl) * 1.5 : 0,
      ang = Math.atan2(Ua.y - st.y, Ua.x - st.x);
    B.save(), B.translate(st.x, st.y), B.rotate(ang);
    B.strokeStyle = st.pal.uni, B.lineWidth = 4.4, B.lineCap = "round";
    // [v30.2] 팔이 과도하게 길게 뻗던 모션 수정 — 어깨→팔꿈치→손 2분절, 해부학적 길이로
    const reach = 6 + 7 * ext, elb = 5 + 3 * ext;
    B.beginPath(), B.moveTo(3, -7), B.lineTo(elb, -9 + tr), B.lineTo(reach, -5 + tr), B.stroke();
    B.beginPath(), B.moveTo(3, 7), B.lineTo(elb, 9 - tr), B.lineTo(reach, 5 - tr), B.stroke();
    B.fillStyle = st.pal.skin, B.beginPath(), B.arc(reach + 1, -5 + tr, 2.4, 0, t), B.fill(), B.beginPath(), B.arc(reach + 1, 5 - tr, 2.4, 0, t), B.fill();
    if (ext > .4) {
      const bnc = Math.sin(9 * tl) * .8;
      B.fillStyle = "#3f7a44", f(B, reach - 1, -8.6 + bnc, 7.5, 5, 1), B.fill(), B.fillStyle = "#c9c2a8", B.fillRect(reach, -7.4 + bnc, 5.4, 2.6);
      B.fillStyle = "#3f7a44", f(B, reach - 1, 3.6 - bnc, 7.5, 5, 1), B.fill(), B.fillStyle = "#c9c2a8", B.fillRect(reach, 4.8 - bnc, 5.4, 2.6)
    }
    B.restore(), B.globalAlpha = 1
  }
  // ----- CCTV -----
  var cams30 = [];
  function camScan30(ax, ay, sev) {
    // [v30] CCTV 자동 신고 — 범죄 좌표가 카메라 시야(스윙 포함)에 들어오면
    // 목격자 없이도 짧은 지연으로 경찰 신고가 접수된다(16번).
    if (!el) return;
    for (const cm of cams30) {
      const d = Math.hypot(ax - cm.x, ay - cm.y);
      if (d > cm.range) continue;
      const an = cm.base + Math.sin(tl * .45 + cm.ph) * .75;
      if (Math.abs(r(an, Math.atan2(ay - cm.y, ax - cm.x))) > cm.fov / 2) continue;
      if (!ga(cm.x, cm.y, ax, ay, !0)) continue;
      cm.alarm = 2.6;
      if (!go.pend) go.pend = { amount: sev, sev: sev, x: ax, y: ay, t: e(1.2, 2) };
      else go.pend.amount = Math.min(go.pend.amount + sev * .6, 3.4), go.pend.sev = Math.max(go.pend.sev, sev), go.pend.t = Math.min(go.pend.t, e(1.2, 2));
      tl - (cm.lastToast || -9) > 9 && (cm.lastToast = tl, Ml("CCTV에 포착됐다 — 경찰에 자동 신고되는 중"));
      return
    }
  }
  function camTick30(dt) {
    // 추격 보조 — 수배 중 카메라에 잡히면 현장 좌표가 실시간 갱신돼 은닉이 어려워진다
    for (const cm of cams30) cm.alarm = Math.max(0, cm.alarm - dt);
    if (Ua.dead || Ua.bookT > 0 || go.level <= 0 && go.tipT <= 0) return;
    for (const cm of cams30) {
      const d = Math.hypot(Ua.x - cm.x, Ua.y - cm.y);
      if (d > cm.range) continue;
      const an = cm.base + Math.sin(tl * .45 + cm.ph) * .75;
      if (Math.abs(r(an, Math.atan2(Ua.y - cm.y, Ua.x - cm.x))) > cm.fov / 2) continue;
      if (!ga(cm.x, cm.y, Ua.x, Ua.y, !0)) continue;
      cm.alarm = 2.6, cm.seesP = 1.5;
      go.tipT > 0 && (go.ax = Ua.x, go.ay = Ua.y)
    }
  }
  // ----- 버스 -----
  // [v48] 중앙 대로·가로 대로 + 좌우 2차로(2500/5100)를 도는 사각 노선.
  //   대로 차로 오프셋 ±32, 2차로 오프셋 ±19.
  var BUS_LEGS30 = [
    { ax: 2519, ay: 1282, bx: 5081, by: 1282 },
    { ax: 5081, ay: 1282, bx: 5081, by: 2518 },
    { ax: 5081, ay: 2518, bx: 2519, by: 2518 },
    { ax: 2519, ay: 2518, bx: 2519, by: 1282 }
  ];
  var BUS_STOPS30 = [
    { leg: 0, at: 3000, stop: 0 },
    { leg: 0, at: 4500, stop: 1 },
    { leg: 1, at: 1900, stop: 2 },
    { leg: 2, at: 4000, stop: 3 },
    { leg: 3, at: 1900, stop: 4 }
  ];
  var busSpT30 = 6;
  function busDoorWorld30(o) {
    return { x: o.x + Math.cos(o.ang + Math.PI / 2) * (o.Wd / 2 + 10), y: o.y + Math.sin(o.ang + Math.PI / 2) * (o.Wd / 2 + 10) }
  }
  function busBoard30(o, dt) {
    const st = Me[o.stopRef];
    if (!st) return;
    const door = busDoorWorld30(o);
    o.boardCd = (o.boardCd || 0) - dt;
    // [v30] 대기 전원이 문 쪽으로 걸어간다(한 번에 한 명만 탑승)
    for (const f of R) {
      if (f.busStop !== st || f.dead || f.inAmb) continue;
      const dx2 = door.x - f.x, dy2 = door.y - f.y, dl2 = Math.hypot(dx2, dy2) || 1;
      if (dl2 > 30) {
        const spd = 92;
        f.x += dx2 / dl2 * spd * dt, f.y += dy2 / dl2 * spd * dt, f.vx = dx2 / dl2 * spd, f.vy = dy2 / dl2 * spd, f.ang = f.tAng = f.fAng = Math.atan2(dy2, dx2), f.phase += spd * dt * .05;
      }
    }
    if (o.boardCd > 0) return;
    // 하차 먼저
    if (o.pax && o.pax.length) {
      const p = o.pax.shift();
      p.inAmb = null, p.x = door.x, p.y = door.y, p.vx = p.vy = 0, p.state = "wander", p.busStop = null, Vl(p), o.boardCd = .55, L.door();
      return
    }
    // 승차 — 문 가까이에 도달한 사람부터
    for (const f of R) {
      if (f.busStop !== st || f.dead || f.inAmb) continue;
      if (Math.hypot(f.x - door.x, f.y - door.y) < 34) {
        f.inAmb = o, f.x = o.x, f.y = o.y, (o.pax = o.pax || []).push(f), o.boardCd = .45, L.door();
        break
      }
    }
  }
  function busDrive30(o, dt) {
    if ("player" === o.driver) return;
    if (o.stopT > 0) {
      // 정차 — 승하차
      o.v *= Math.exp(-10 * dt), o.steer = 0;
      o.doorT = Math.min(1, o.doorT + 4 * dt);
      busBoard30(o, dt);
      o.stopT -= dt;
      o.stopT <= 0 && (o.doorT = 0, o.boardCd = 0);
      return
    }
    o.doorT = Math.max(0, (o.doorT || 0) - 4 * dt);
    const leg = BUS_LEGS30[o.busLeg],
      horiz = leg.ay === leg.by,
      along = horiz ? o.x : o.y,
      dirP = horiz ? (leg.bx > leg.ax ? 1 : -1) : (leg.by > leg.ay ? 1 : -1);
    // 정류장 트리거
    for (const st of BUS_STOPS30)
      if (st.leg === o.busLeg && !st.done30 && Math.abs(along - st.at) < 24) {
        st.done30 = !0, o.stopT = 6.5, o.stopRef = st.stop;
        const near = Me[st.stop];
        near && Math.random() < .5 && xo(near.x, near.y, 60, !1);
        return
      }
    // 차로 복귀 + 방향 정렬
    const lane = horiz ? leg.ay : leg.ax;
    horiz ? (o.y += (lane - o.y) * i(2.6, dt), o.ang += r(o.ang, leg.bx > leg.ax ? 0 : Math.PI) * i(4, dt)) : (o.x += (lane - o.x) * i(2.6, dt), o.ang += r(o.ang, leg.by > leg.ay ? Math.PI / 2 : -Math.PI / 2) * i(4, dt));
    // 앞 차 회피
    const fx = o.x + Math.cos(o.ang) * (o.L / 2 + 38), fy = o.y + Math.sin(o.ang) * (o.L / 2 + 38);
    for (const c of A)
      if (c !== o && !c.wrecked && s(c.x, c.y, fx, fy) < 1250) { window.__busWhy = 'car:' + c.kind + ':' + Math.round(Math.sqrt(s(c.x, c.y, fx, fy))); o.v *= Math.exp(-4 * dt); break }
    // [v30] 보행자 회피 — 차머리 앞에 사람이 서 있으면 몸으로 밀지 않고 정차한다
    {
      const px30 = o.x + Math.cos(o.ang) * (o.L / 2 + 26), py30 = o.y + Math.sin(o.ang) * (o.L / 2 + 26);
      const hitP30 = (px3, py3, rad) => (px3 - px30) * (px3 - px30) + (py3 - py30) * (py3 - py30) < rad;
      let ped30 = !1;
      for (const p30 of R) if (!p30.dead && !p30.inAmb && hitP30(p30.x, p30.y, 1400)) { ped30 = !0; break }
      if (!ped30 && !Ua.dead && !Ua.veh && hitP30(Ua.x, Ua.y, 1800)) ped30 = !0;
      if (!ped30) for (const c30 of C) if (!c30.dead && hitP30(c30.x, c30.y, 1400)) { ped30 = !0; break }
      if (ped30) window.__busWhy = 'ped'; ped30 && (o.v *= Math.exp(-6 * dt));
    }
    o.v += l(172 - o.v, -420 * dt, o.acc * dt);
    // 레그 종단 → 다음 레그(진입한 레그의 정류장 done 플래그 리셋 — 노선 순환 서비스)
    const endA = horiz ? leg.bx : leg.by;
    (dirP > 0 ? along > endA - 40 : along < endA + 40) && (o.busLeg = (o.busLeg + 1) % BUS_LEGS30.length, BUS_STOPS30.forEach(bs30 => {
      bs30.leg === o.busLeg && (bs30.done30 = !1)
    }));
    // 승객이 문으로 걸어오는 중이면 잠시 더 기다린다(최대 10초)
    if (o.stopT < 10 && o.stopRef !== undefined) {
      const dw30 = busDoorWorld30(o);
      for (const f of R)
        if (f.busStop === Me[o.stopRef] && !f.dead && !f.inAmb && Math.hypot(f.x - dw30.x, f.y - dw30.y) < 150) {
          o.stopT = Math.max(o.stopT, 1.4);
          break
        }
    }
    // 화면 밖 랩 안전 — 새 북부 도시 경계
    o.x = l(o.x, 40, 7560), o.y = l(o.y, 40, 3740)
  }
  function busWaiterTick30(dt) {
    // [v30] 기다리는 사람들은 정류장 대기 지점으로 서서히 모여 든다.
    // 버스가 그 정류장에 서서 문을 연 경우엔 busBoard30(문으로 보행)이 담당 — 동시에
    // 두 로직이 반대 방향으로 끌면 승객이 제자리에서 멈춘다.
    const actBus = A.find(c => "bus" === c.kind && c.stopT > 0 && !c.wrecked);
    for (const f of R) {
      if (!f.busStop || f.dead || f.inAmb || "waitbus" !== f.state) continue;
      if (actBus && Me[actBus.stopRef] === f.busStop) continue;
      const wx30 = f.busStop.wx, wy30 = f.busStop.wy,
        dx30 = wx30 - f.x, dy30 = wy30 - f.y, dl30 = Math.hypot(dx30, dy30);
      if (dl30 > 26) {
        const spd = Math.min(70, dl30 * 2);
        f.x += dx30 / dl30 * spd * dt, f.y += dy30 / dl30 * spd * dt;
        f.vx = dx30 / dl30 * spd, f.vy = dy30 / dl30 * spd;
        f.busFace = Math.atan2(dy30, dx30);
      }
    }
    busSpT30 -= dt;
    if (busSpT30 > 0) return;
    busSpT30 = e(4, 9);
    if (!A.some(c => "bus" === c.kind && !c.wrecked)) return;
    for (const st of Me) {
      let waiters = 0;
      for (const f of R) f.busStop === st && !f.dead && !f.inAmb && waiters++;
      if (waiters >= 5 || Math.random() > .6) continue;
      // 화면 밖에서 등장해 정류장으로 향한다
      let sx = 0, sy = 0, ok = !1;
      for (let tr = 0; tr < 8 && !ok; tr++) {
        sx = l(st.x + e(-210, 210), 60, 7540), sy = l(st.y + e(-210, 210), 60, 3740), ok = !buildingAt(sx, sy) && s(sx, sy, Ua.x, Ua.y) > 560 * 560
      }
      if (!ok) break;
      const f = Gl(sx, sy, "normal");
      f.busStop = st, f.busFace = st.f, f.state = "waitbus", f.waitT = e(55, 120);
      break
    }
  }
  // ----- 카재킹 -----
  function carDoorWorld30(car, side) {
    // side -1 = 운전석(왼쪽), 1 = 동승석(오른쪽)
    const lx = car.L * .1, ly = side * (car.Wd / 2 + 6),
      ca = Math.cos(car.ang), sa = Math.sin(car.ang);
    return { x: car.x + lx * ca - ly * sa, y: car.y + lx * sa + ly * ca }
  }
  function endJack30(car, ok) {
    const j = car.jack;
    car.jack = null, car.jackHold = !1, Ua.jack = null;
    const dw = carDoorWorld30(car, -1);
    if (ok) {
      // 운전자 끌어내기 성공 — 차주가 밖으로 나온 뒤 도주
      car.ai = null, car.parked = !0, car.doorT = 1;
      const dr = Gl(dw.x + e(-8, 8), dw.y + e(-8, 8), "normal");
      dr.downT = 1.2, dr.threatByP = !0, dr.reportT = e(2.5, 5), dr.reported = !1,
      Ea(dr, ["윽, 차를 뺏기다니!", "사람 살려—!"][a(0, 1)], "#f2f2ee");
      car.driver = "player", Ua.veh = car, Ua.vehSeat = "D", Ua.sitting = null,
      car.riderCol = Ua.pal.uni, car.riderSkin = Ua.pal.skin, car.riderHair = Ua.pal.hair,
      L.door(), L.engineStart(),
      "police" === car.kind && !car.stolen && (car.stolen = !0, vo(.9, car.x, car.y), Ml("경찰차 탈취!")),
      Ml("운전자를 끌어내고 차를 뺏었다! (절도)"), vo(.55, car.x, car.y);
      for (const w2 of R) !w2.dead && s(w2.x, w2.y, car.x, car.y) < 300 * 300 && ga(w2.x, w2.y, car.x, car.y) && Math.random() < .5 && (w2.threatByP = !0, w2.reportT = Math.min(void 0 === w2.reportT ? 99 : w2.reportT, e(2.5, 5)), w2.reported = !1)
    } else if (!arguments[2]) {
      // 실패 — 밀려남. 이 차는 잠시 다시 뺏을 수 없다.
      car.jackCd = 11 + e(0, 4), car.doorT = 0;
      const an2 = Math.atan2(Ua.y - car.y, Ua.x - car.x);
      // [v30.1] 밀려남 완화 — 320 임펄스+0.8초 스턴은 화면 밖으로 날아갈 수준이라 240/0.55로
      Ua.vx += Math.cos(an2) * 240, Ua.vy += Math.sin(an2) * 240, Ua.stunT = .55, Ol(4, an2, "melee"),
      L.thud(0, .9), Ml("운전자에게 밀려났다 — 잠시 이 차는 건드릴 수 없다")
    }
  }
  function jackTick30(dt) {
    const j = Ua.jack;
    if (!j) return;
    const car = j.car;
    if (!car.jack || Ua.dead) { car.jack = null, car.jackHold = !1, Ua.jack = null; return }
    car.jack.t += dt;
    if ("open" === car.jack.ph) {
      car.doorT = Math.min(1, car.doorT + 3.2 * dt);
      car.jack.t > .34 && (car.jack.ph = "tug", car.jack.t = 0);
      return
    }
    car.doorT = 1;
    // 힘겨루기 — E 연타로 게이지를 채우고, 자동으로 줄어든다
    // [v30 버그수정] 성공 판정을 감쇠보다 먼저 — 감쇠가 먼저면 p=1에 도달해도 무조건 밀려났다
    if (j.p >= 1) { endJack30(car, !0); return }
    j.p -= dt * ("police" === car.kind ? .17 : .13);
    // [v30.1] 프레임마다 ±1.6px 랜덤으로 흔들던 코드 제거 — 지글거리는 진동이 아니라
    // 게이지 기복(감쇠)과 운전자 모션(렌더의 sin 흔들림)으로 저항을 표현한다
    if (j.p <= 0) { endJack30(car, !1); return }
    j.p = l(j.p, 0, 1)
  }
  // ----- F 제압 -----
  function tryGrab30() {
    if (Ua.dead || Ua.veh || Ua.sitting || Ua.robT >= 0 || Ua.jack || Ua.drag || Ua.grab || Ua.stunT > 0) return;
    // [v33] 붙잡기는 완전 밀착에서만 — 사거리 54→34px
    let best = null, bd = 34 * 34, isCop = !1;
    const test = (o, cop) => {
      if (o.dead || o.downT > 0 || o.grabbed || o.inAmb || o.carriedBy) return;
      if (cop && o.grabbing) return;
      const d = s(Ua.x, Ua.y, o.x, o.y);
      if (d < bd && Math.abs(r(Ua.ang, Math.atan2(o.y - Ua.y, o.x - Ua.x))) < .62 && ga(Ua.x, Ua.y, o.x, o.y, !0) && (o === Ua || sameSpace(Ua.x, Ua.y, o.x, o.y))) { bd = d, best = o, isCop = cop }
    };
    for (const t2 of R) test(t2, !1);
    for (const t2 of C) test(t2, !0);
    if (!best) return;
    Ua.grab = { tgt: best, p: .35, cop: isCop, shoutT: .4 };
    best.grabbed = Ua, best.reportT = void 0, Zl(best);
    Ea(best, ["!?", "놔라!!", "으아아!"][a(0, 2)], "#f2f2ee"), L.thud(0, .5), vo(.15, Ua.x, Ua.y, !0)
  }
  function breakGrab30(g, escaped) {
    const o = g.tgt;
    Ua.grab = null, o && (o.grabbed = null);
    if (!o || !escaped) return;
    Ua.stunT = .7;
    const an2 = Math.atan2(Ua.y - o.y, Ua.x - o.x);
    Ua.vx += Math.cos(an2) * 250, Ua.vy += Math.sin(an2) * 250, L.thud(0, .8);
    Ea(o, ["손 떼!!", "미친 놈아!!", "히익—!"][a(0, 2)], "#f2f2ee");
    if (g.cop) {
      o.state = "engage", o.atrocity = Math.max(o.atrocity, 1.2), o.gunViol = Math.max(o.gunViol, .7), o.reactT = Math.max(o.reactT || 0, .1)
    } else o.brave && Math.random() < .65 ? Va(o) : (Yl(o, Ua.x, Ua.y, e(1.6, 2.6), 190), o.threatByP = !0, o.reportT = e(2, 4), o.reported = !1);
    vo(.45, Ua.x, Ua.y, !0), Ml("상대가 빠져나왔다!")
  }
  function grabTick30(dt) {
    const g = Ua.grab;
    if (!g) return;
    const o = g.tgt;
    if (!o || o.dead || Ua.dead || s(Ua.x, Ua.y, o.x, o.y) > 95 * 95) { breakGrab30(g, !1); return }
    // 붙잡은 자세 — 플레이어 앞에 고정, 잡힌 자는 플레이어를 마주본다
    // [v33] 몸싸움 — 잡힌 자가 좌우로 힘주어 비틀거린다(게이지가 낮을수록 크게)
    const wg33 = Math.sin(tl * 11) * (1 + (1 - g.p) * 1.6),
      gx = Ua.x + Math.cos(Ua.ang) * 17 + Math.cos(Ua.ang + Math.PI / 2) * wg33,
      gy = Ua.y + Math.sin(Ua.ang) * 17 + Math.sin(Ua.ang + Math.PI / 2) * wg33;
    o.x += (gx - o.x) * i(16, dt), o.y += (gy - o.y) * i(16, dt), o.vx = o.vy = 0, o.ang = o.tAng = o.fAng = Math.atan2(Ua.y - o.y, Ua.x - o.x);
    // 저항 — 게이지가 자동으로 줄어든다(경찰은 훨씬 강하다)
    // [v30 버그수정] 성공 판정 먼저 — 감쇠가 먼저라면 연타로도 제압이 못 됐다
    if (g.p >= 1) {
      // [v30.3] 제압의 의미 변경 — 쓰러뜨려 눕히는 게 아니라 '붙잡고 함께 이동'한다.
      // 대상은 선 채로 잡혀 걷고, Ua.drag에 들어가 붙잡기/놓아주기/트렁크 수납이 가능하다.
      // [v33] 영구 포박 폐지 — 잡힌 자는 계속 버틴다(holdT 탈출 시한). 총을 겨누고 잡으면
      // 겁먹어 훨씬 오래 버틴다 = 인질 운용 가능 시간.
      o.held30 = !0, o.subdued = tl, o.threatByP = !1, o.reportT = void 0, o.grabbed = null, o.state = "stun",
      o.heldT = 0, o.holdT = To() ? e(11, 15) : e(6.5, 9.5),
      Ea(o, ["윽…", "그만…", "포기…"][a(0, 2)], "#f2f2ee");
      g.cop && (po = 4, wo = 8, vo(.7, Ua.x, Ua.y));
      vo(.4, Ua.x, Ua.y),
      To() ? Ml("인질로 잡았다 — 총을 든 경찰은 발포를 보류한다. 주먹·칼·총으로 취급 가능") : Ml("붙잡았다 — 걸으며 끌고 간다. E로 놓아주거나 트렁크에 넣는다");
      Ua.grab = null, Ua.drag = { p: o };
      return
    }
    // [v33] 저항 강화 — 기본 감쇠 .11→.15, 용감한 대상 +.06, 경찰 .22→.26.
    // [v33] 무기 위압 — 플레이어가 총을 든 채 붙잡으면 대상이 겁먹어 저항이 절반으로 줄어든다.
    g.p -= dt * (g.cop ? .26 : (.15 + (o.brave ? .06 : 0)) * (To() ? .5 : 1));
    g.cop && Math.random() < 1.5 * dt && Ol(3.2, Math.atan2(Ua.y - o.y, Ua.x - o.x), "melee");
    // 도움 요청 외침 — 제압 중엔 신고는 못 하지만 소리는 지른다
    g.shoutT -= dt;
    if (g.shoutT <= 0) {
      g.shoutT = e(1.3, 2.3);
      Ea(o, ["살려줘!! 여기야!!", "사람 살려!!", "경찰 불러!!"][a(0, 2)], "#f2f2ee");
      L.scream(l((o.x - Ua.x) / 700, -1, 1), .45);
      for (const w2 of R)
        if (w2 !== o && !w2.dead && s(w2.x, w2.y, Ua.x, Ua.y) < 220 * 220 && ga(w2.x, w2.y, Ua.x, Ua.y, !0) && Math.random() < .3) {
          w2.threatByP = !0, w2.reportT = Math.min(void 0 === w2.reportT ? 99 : w2.reportT, e(3, 6)), w2.reported = !1
        }
    }
    g.p <= 0 && breakGrab30(g, !0)
  }
  // ----- 드래그(사람·시체) -----
  function dragTick30(dt) {
    const dg = Ua.drag;
    if (!dg) return;
    if (Ua.dead || Ua.veh) { Ua.drag && Ua.drag.p && (Ua.drag.p.held30 = !1); Ua.drag = null; return }
    if (dg.p) {
      // [v30.3] 붙잡은 사람과 함께 걷기 — 어깨에 걸친 반입이 아니라 플레이어 전방 17px
      // 지점에서 유지되며, 플레이어가 방향을 돌면 따라 온다. 선 채로 잡혀 있다(downT 없음).
      const p = dg.p;
      if (p.dead) { Ua.drag = null, p.held30 = !1; return }
      p.held30 = !0, p.downT = 0;
      // [v33] 인질이 계속 버틴다 — 몸을 좌우로 비틀고(holdT) 시간이 다 되면 빠져나온다.
      // 플레이어가 총을 겨누고 있으면 겁먹어 비틀거림이 줄고 탈출이 늦어진다.
      const arm32 = To(),
        wig32 = Math.sin(tl * (arm32 ? 5 : 9)) * (arm32 ? 1.2 : 2.6),
        bx = Ua.x + Math.cos(Ua.ang) * 17 + Math.cos(Ua.ang + Math.PI / 2) * wig32,
        by = Ua.y + Math.sin(Ua.ang) * 17 + Math.sin(Ua.ang + Math.PI / 2) * wig32;
      p.x += (bx - p.x) * i(14, dt), p.y += (by - p.y) * i(14, dt), p.vx = p.vy = 0;
      p.ang = p.tAng = p.fAng = Math.atan2(Ua.y - p.y, Ua.x - p.x);
      p.heldT = (p.heldT || 0) + dt, p.holdT || (p.holdT = e(6.5, 9.5));
      p.shoutT = (p.shoutT || 0) - dt;
      if (p.shoutT <= 0) {
        p.shoutT = e(2.6, 4.2);
        arm32 ? Ea(p, ["총 놓아… 제발…", "죽이지만 마…", "히익…"][a(0, 2)], "#f2f2ee") : Ea(p, ["살려줘!! 여기야!!", "사람 살려!!", "경찰 불러!!"][a(0, 2)], "#f2f2ee");
        L.scream(l((p.x - Ua.x) / 700, -1, 1), .4)
      }
      if (p.heldT > p.holdT) {
        // [v33] 탈출 — 붙잡던 손을 뿌리치고 도주·신고한다
        Ua.drag = null, p.held30 = !1, p.heldT = 0, p.holdT = 0;
        const an32 = Math.atan2(p.y - Ua.y, p.x - Ua.x);
        Ua.vx -= Math.cos(an32) * 220, Ua.vy -= Math.sin(an32) * 220, Ua.stunT = .5;
        Yl(p, Ua.x, Ua.y, e(2, 3.2), 200), p.threatByP = !0, p.reportT = Math.min(void 0 === p.reportT ? 99 : e(1.5, 3)), p.reported = !1;
        Ea(p, ["놓쳤다! 도망가!!", "손 봤어!!"][a(0, 1)], "#f2f2ee"), Ml("잡았던 사람이 힘을 합쳐 빠져나왔다!")
      }
    } else if (dg.c) {
      // [v33] 시체 끌기 전용 모션 — 어깨 업기 대신 소매를 잡아 땅에 끌고 간다.
      // 시체는 플레이어 뒤쪽 바닥에 반쯤 눕고, 걸음에 맞춰 펄럭이며, 빠르게 끌면
      // 바닥에 먼지와 핏자국이 일어난다. 플레이어는 양팔을 뒤로 뻗어 소매를 움켜쥔다.
      const c = dg.c;
      if (!w.includes(c)) { Ua.drag = null; return }
      const bx = Ua.x - Math.cos(Ua.ang) * 21 + Math.cos(Ua.ang + Math.PI / 2) * Math.sin(tl * 7) * 1.4,
        by = Ua.y - Math.sin(Ua.ang) * 21 + Math.sin(Ua.ang + Math.PI / 2) * Math.sin(tl * 7) * 1.4;
      c.x += (bx - c.x) * i(9, dt), c.y += (by - c.y) * i(9, dt), c.t = Math.min(c.t, 2);
      c.ang += r(c.ang, Ua.ang + Math.PI / 2 + Math.sin(tl * 4.5) * .18) * i(6, dt);
      const sp32 = Math.hypot(Ua.vx, Ua.vy);
      sp32 > 70 && Math.random() < 14 * dt && g.push({
        x: c.x + e(-9, 9),
        y: c.y + e(-9, 9),
        vx: e(-18, 18),
        vy: e(-18, 18),
        r: e(2, 4.6),
        gr: 7,
        life: .5,
        max: .5,
        a: .34,
        spr: "#c9c4b8",
        drag: 4,
        ph: e(0, t)
      }), sp32 > 70 && Math.random() < 5 * dt && v.push({
        x: c.x + e(-10, 10),
        y: c.y + e(-10, 10),
        r: e(1.4, 2.6),
        col: "#6e1a14",
        a: .28,
        age: 0,
        fade: 18
      })
    }
  }
  function bodyWitness30(dt) {
    // 시체 발견 — 끌고 가는 시체나 열린 트렁크의 시체를 시민이 보면 경악한다
    bodyScanT30 -= dt;
    if (bodyScanT30 > 0) return;
    bodyScanT30 = .45;
    const spots = [];
    Ua.drag && Ua.drag.c && spots.push({ x: Ua.drag.c.x, y: Ua.drag.c.y });
    for (const c of A) c.trunkOpen && c.trunk.some(it2 => "body" === it2.type) && spots.push({ x: c.x + Math.cos(c.ang) * -(c.L / 2 + 6), y: c.y + Math.sin(c.ang) * -(c.L / 2 + 6) });
    if (!spots.length) return;
    for (const sp of spots)
      for (const f of R) {
        if (f.dead || f.downT > 0 || (f.scaredBodyCd || 0) > tl) continue;
        if (s(f.x, f.y, sp.x, sp.y) > 210 * 210) continue;
        if (!ga(f.x, f.y, sp.x, sp.y, !0)) continue;
        f.scaredBodyCd = tl + e(9, 18);
        Ql(f, sp.x, sp.y, "flee", e(1.2, 2.2), !0);
        Ea(f, ["시, 시체다!!", "꺄아악! 살인범이다!!", "경찰에 바로 신고할 거야!!"][a(0, 2)], "#f2f2ee");
        vo(.8, f.x, f.y), witnessAtrocity(f.x, f.y, 1.2, !1)
      }
  }
  var bodyScanT30 = 0;
  // ----- 경찰 끌어내기(11) -----
  function extractTick30(dt) {
    if (!Ua.veh || Ua.dead) { Ua.extractP = 0; return }
    const car = Ua.veh;
    if (Math.abs(car.v) > 70) { Ua.extractP = Math.max(0, (Ua.extractP || 0) - dt); return }
    const dw = carDoorWorld30(car, -1);
    let best = null, bd = 1e9;
    for (const c of C) {
      if (c.dead || "engage" !== c.state && "arrest" !== c.state && "respond" !== c.state && "hunt" !== c.state) continue;
      const dd = s(c.x, c.y, dw.x, dw.y);
      dd < bd && (bd = dd, best = c);
      dd < 170 * 170 && (c.tx = dw.x, c.ty = dw.y, c.path = null, c.extractCar = car);
    }
    for (const c of C) c.extractCar && s(c.x, c.y, dw.x, dw.y) > 220 * 220 && (c.extractCar = null);
    if (best && bd < 42 * 42) {
      best.extractCar = car;
      Ua.extractP = (Ua.extractP || 0) + dt / 1.6;
      if (Ua.extractP >= 1) {
        Ua.extractP = 0;
        const wasPolice = "police" === car.kind;
        hn(), Ua.stunT = 1.4, L.door();
        Ea(best, ["에서 나와! 손 들어!", "문 열었다 — 끌어낸다!", "이리 나와!!"][a(0, 2)], "#f2f2ee");
        Ml("경찰이 문을 열어 차에서 끌어냈다!"), vo(.3, Ua.x, Ua.y);
        wasPolice || vo(.2, Ua.x, Ua.y)
      }
    } else Ua.extractP = Math.max(0, (Ua.extractP || 0) - 1.6 * dt)
  }
  // ----- 무기상점 주인장(10) -----
  function ownerTick30(dt) {
    const ow = C.find(c2 => "gunsmith" === c2.role);
    if (!ow || ow.dead) return;
    ow.hostileT = Math.max(0, (ow.hostileT || 0) - dt);
    if (Ua.aiming && !Ua.dead && s(Ua.x, Ua.y, ow.x, ow.y) < 460 * 460) {
      const an2 = Math.atan2(ow.y - Ua.y, ow.x - Ua.x);
      Math.abs(r(Ua.ang, an2)) < .3 && ga(Ua.x, Ua.y, ow.x, ow.y, !0) && sameSpace(Ua.x, Ua.y, ow.x, ow.y) && (
        ow.hostileT <= 0 && Ea(ow, ["…그 총, 나를 겨누는 거냐.", "장난이면 바로 내려놔라."][a(0, 1)], "#f2f2ee"),
        ow.hostileT = 4.5
      )
    }
    if (ow.hostileT > 0) {
      "engage" !== ow.state && (ow.state = "engage", ow.gunViol = 2, ow.atrocity = 2, ow.holdFire = !1, Ea(ow, "겨누면 죽는다!", "#f2f2ee"), vo(.5, ow.x, ow.y));
      ow.tx = l(Ua.x, Mt.x + 20, Mt.x + Mt.w - 20), ow.ty = l(Ua.y, Mt.y + 20, Mt.y + Mt.h - 20), ow.path = null
    } else if ("engage" === ow.state || "respond" === ow.state || "hunt" === ow.state) {
      ow.state = "direct", ow.atrocity = 0, ow.gunViol = 0, ow.tx = ow.post.x, ow.ty = ow.post.y, ow.path = null
    }
  }
  // ----- 수류탄 충전(7) -----
  function grenadeTick30(dt) {
    const g = Ua.gCharge;
    if (!g) return;
    if (Ua.dead || Ua.veh || Ua.sitting || Ua.robT >= 0) { Ua.gCharge = null; return }
    g.t += dt;
    if ("pin" === g.ph) { g.t > .26 && (g.ph = "charge", g.t = 0); return }
    g.p = Math.min(1, g.t / 1.15);
    g.fuse = (g.fuse || (_a[g.id].big ? 3.1 : 2.7)) - dt;
    if (g.fuse <= 0) {
      Ua.gCharge = null, Ua.ammo[g.id].res--;
      explodeGrenade(Ua.x + Math.cos(Ua.ang) * 14, Ua.y + Math.sin(Ua.ang) * 14, _a[g.id].big);
      Ol(34, Ua.ang, "boom"), Ml("손에서 터졌다! — 핀을 뽑으면 시간이 간다");
      return
    }
    if (!(Xa.down || Ya.Space)) {
      Ua.gCharge = null;
      Ua.ammo[g.id].res > 0 && (Ua.ammo[g.id].res--, Ua.cool = _a[g.id].rate, throwGrenade(Math.max(.22, g.p)), Rl())
    }
  }
  function drawGrenPose30() {
    const g = Ua.gCharge;
    if (!g) return;
    const wd = _a[g.id];
    let pwr30 = 0, fuseK30 = 1;
    B.save(), B.translate(Ua.x, Ua.y), B.rotate(Ua.ang);
    if ("pin" === g.ph) {
      // 핀 뽑기 — 왼손이 수류탄 레버를 잡아 당긴다
      B.strokeStyle = Ua.pal.uni, B.lineWidth = 4, B.lineCap = "round";
      const kk = l(g.t / .26, 0, 1);
      B.beginPath(), B.moveTo(6, 5), B.lineTo(12 + 4 * kk, 9 + 3 * kk), B.stroke();
      B.fillStyle = "#3a4a34", f(B, 11 + 4 * kk, 6 + 3 * kk, 7, 8, 2.6), B.fill();
      B.fillStyle = "#c23a30", B.fillRect(13 + 4 * kk, 4 + 3 * kk, 2.4, 1.6);
      kk > .7 && (B.fillStyle = "#d8d8d8", B.beginPath(), B.arc(18 + 30 * kk, 14 + 10 * kk, 1.6, 0, t), B.fill())
    } else {
      // 투척 준비 — 어깨 너머로 젖힌 자세, 게이지가 차오른다
      const kk = g.p;
      B.strokeStyle = Ua.pal.uni, B.lineWidth = 4, B.lineCap = "round";
      B.beginPath(), B.moveTo(2, -6), B.lineTo(-4 - 3 * kk, -12 - 2 * kk), B.stroke();
      B.save(), B.translate(-6 - 4 * kk, -13 - 2 * kk), B.rotate(-.5 - kk);
      wd.big ? (B.fillStyle = "#b8362e", f(B, -3, -6, 6, 12, 2), B.fill(), B.fillStyle = "#e8d8b0", B.fillRect(-1, -8, 2, 3)) : (B.fillStyle = "#3a4a34", f(B, -3.4, -4, 7, 8, 2.6), B.fill(), B.fillStyle = "#c23a30", B.fillRect(-1.2, -6, 2.4, 1.6));
      B.restore();
      pwr30 = kk, fuseK30 = l((g.fuse || 2) / 1.4, 0, 1)
    }
    Ua.grThrowT > 0 && (B.strokeStyle = Ua.pal.uni, B.lineWidth = 4, B.lineCap = "round", B.beginPath(), B.moveTo(0, -6), B.lineTo(15, -8), B.stroke());
    B.restore();
    "charge" === g.ph && ringGauge30(Ua.x, Ua.y - 32, pwr30, fuseK30 < .35 ? "#e04a3a" : "#e8a13a", 13, Math.round(100 * pwr30) + "%")
  }
  // ----- 실내 페이드(14) -----
  function fadeTick30(dt) {
    for (const bld of it) {
      if (!bld.enter) continue;
      const inside = Ua.x > bld.x + 4 && Ua.x < bld.x + bld.w - 4 && Ua.y > bld.y + 4 && Ua.y < bld.y + bld.h - 4;
      // [v42] 밖에서는 건물을 완전 불투명하게 — 예전엔 문 95px 이내에서 fadeK=.45로
      // 지붕이 반쯤 비쳐 실내가 보였다. 이제 실제로 들어갔을 때만 드러낸다.
      const tg = inside ? 1 : 0;
      bld.fadeK = (bld.fadeK || 0) + (tg - (bld.fadeK || 0)) * i(5.5, dt)
    }
  }
  // ----- 트렁크(13) -----
  var trunkOn30 = null;
  function openTrunk30(car) {
    // [v30.1] 끌고 온 시체·제압자는 팝업 없이 즉시 수납 — 사용자 요청
    if (Ua.drag && !car.trunkOpen) {
      trunkAction30(car, "inbody", -1);
      return
    }
    car.trunkOpen = !car.trunkOpen, car.trunkT = car.trunkT || 0, L.door();
    if (!car.trunkOpen) { trunkOn30 = null; return }
    // [v30.1] 기존 모달(#shop 패널) 대신 화면 속 트렁크 옆에 소형 HUD를 그린다.
    // al(UI 점유 플래그)을 건드리지 않으므로 트렁크를 보면서도 이동·사격이 가능하다.
    trunkOn30 = car, Ml("트렁크 — 숫자키(1~9)로 꺼내기 · E로 닫기 · 멀어지면 저절로 닫힌다")
  }
  function renderTrunk30() {
    const car = trunkOn30;
    if (!car) return;
    document.getElementById("shopTitle").textContent = "트렁크 — " + Fl(car.kind);
    document.getElementById("shopMoney").textContent = "무기·음식·시체를 넣고 뺄 수 있다. 시민이 보면 큰일난다.";
    let html = '<div style="font-size:11px;letter-spacing:2px;opacity:.6;margin:2px 0 6px">— 트렁크 안 —</div>';
    if (!car.trunk.length) html += '<div style="font-size:11px;opacity:.5;padding:6px">비어 있다</div>';
    car.trunk.forEach((it2, i2) => {
      const nm = "body" === it2.type ? "시체" + (it2.pal ? "" : "") : "wep" === it2.type ? _a[it2.id].name : FOODS[it2.item.id].name;
      html += '<div class="sitem" data-a="out" data-i="' + i2 + '"><div><div class="nm">' + nm + '</div><div class="ds">' + ("body" === it2.type ? "시민이 발견하면 도망가며 신고한다" : "꺼내서 소지") + '</div></div><div class="pr">꺼내기</div></div>'
    });
    html += '<div style="font-size:11px;letter-spacing:2px;opacity:.6;margin:10px 0 6px">— 소지품 —</div>';
    Ua.inv.forEach((id, i2) => {
      if ("fists" === id) return;
      html += '<div class="sitem" data-a="inw" data-i="' + i2 + '"><div><div class="nm">' + _a[id].name + '</div><div class="ds">넣기</div></div><div class="pr">→</div></div>'
    });
    (Ua.foods || []).forEach((f, i2) => {
      html += '<div class="sitem" data-a="inf" data-i="' + i2 + '"><div><div class="nm">' + FOODS[f.id].name + '</div><div class="ds">넣기' + (f.paid ? "" : " (미결제)") + '</div></div><div class="pr">→</div></div>'
    });
    if (Ua.drag) html += '<div class="sitem" data-a="inbody"><div><div class="nm">' + (Ua.drag.c ? "지금 끌고 있는 시체" : "제압한 사람") + '</div><div class="ds">트렁크에 넣기</div></div><div class="pr">→</div></div>';
    const list = document.getElementById("shopItems");
    list.innerHTML = html;
    for (const el2 of list.querySelectorAll(".sitem")) el2.addEventListener("click", () => trunkAction30(car, el2.dataset.a, +el2.dataset.i))
  }
  function trunkAction30(car, act, i2) {
    if ("out" === act) {
      const it2 = car.trunk.splice(i2, 1)[0];
      if (!it2) return;
      if ("body" === it2.type) {
        w.push({ x: car.x + Math.cos(car.ang) * -(car.L / 2 + 18), y: car.y + Math.sin(car.ang) * -(car.L / 2 + 18), ang: e(0, t), pal: it2.pal, cs: it2.cs, t: 1, seed: it2.seed, cop: it2.cop, pose: it2.pose });
        Ml("시체를 트렁크에서 꺼냈다… 누군가 보면 끝장이다")
      } else if ("wep" === it2.type) {
        Ua.inv.push(it2.id), Ml(_a[it2.id].name + "을 꺼냈다"), Rl()
      } else {
        Ua.foods.push(it2.item), Rl()
      }
      L.door()
    } else if ("inw" === act) {
      const id = Ua.inv[i2];
      if (!id || "fists" === id) return;
      Ua.inv.splice(i2, 1), car.trunk.push({ type: "wep", id: id });
      Ua.slot >= Ua.inv.length && (Ua.slot = 0), Rl(), Ml(_a[id].name + "을 트렁크에 넣었다")
    } else if ("inf" === act) {
      const f = Ua.foods[i2];
      if (!f) return;
      Ua.foods.splice(i2, 1), car.trunk.push({ type: "food", item: f }), Ua.fslot = -1, Rl(), Ml(FOODS[f.id].name + "을 넣었다")
    } else if ("inbody" === act && Ua.drag) {
      if (Ua.drag.c) {
        const ci = w.indexOf(Ua.drag.c);
        ci >= 0 && w.splice(ci, 1);
        const c = Ua.drag.c;
        car.trunk.push({ type: "body", pal: c.pal, cs: c.cs, seed: c.seed, cop: c.cop, pose: c.pose })
      } else Ua.drag.p && (Ua.drag.p.dead = !0, Ua.drag.p.held30 = !1, car.trunk.push({ type: "body", pal: Ua.drag.p.pal, cs: Ua.drag.p.cs, seed: Ua.drag.p.seed || Math.random(), cop: "cop" === Ua.drag.p.kind, pose: a(0, 5) }));
      Ua.drag = null, Ml("트렁크에 넣었다 — 문 단단히 닫자")
    }
    renderTrunk30()
  }
  function trunkTick30(dt) {
    for (const c of A) c.trunkT !== undefined && (c.trunkT += ((c.trunkOpen ? 1 : 0) - c.trunkT) * i(8, dt));
    // [v30.1] 트렁크 HUD 자동 닫기 — 멀어지거나 차가 파손되면 닫는다
    if (trunkOn30 && (trunkOn30.wrecked || Math.hypot(Ua.x - trunkOn30.x, Ua.y - trunkOn30.y) > 150)) {
      trunkOn30.trunkOpen = !1, trunkOn30 = null
    }
  }
  // ----- 월드 초기화(첫 틱에 1회) -----
  var v30Init = !1;
  function initWorld30() {
    // [v42] 헬스장·마트·농구장 초기화(트레이너/점원 스폰) — 소품-건물 매핑보다 먼저.
    try { initGymMart45() } catch (e45) { console.error(e45) }
    // [v43] 광장 관광객·버스커·소매치기·비둘기 스폰
    try { initPlazaLife46() } catch (e46) { console.error(e46) }
    // [v45] 한빛 오피스 직원 스폰(착석)
    try { OFFICE47.init() } catch (e47) { console.error(e47) }
    // 실내 소품-건물 매핑(페이드용)
    for (const bld of it) bld.enter && (bld.fadeK = 0, bld.props = []);
    for (const pp of ft)
      for (const bld of it)
        if (bld.enter && pp.x > bld.x && pp.x < bld.x + bld.w && pp.y > bld.y && pp.y < bld.y + bld.h) { pp._bld = bld, bld.props.push(pp); break }
    // CCTV — 건물 벽시 카메라 등록 + 교차로 기둥 카메라 신설
    cams30.length = 0;
    for (const pp of ft)
      if ("cctv" === pp.kind) {
        const bld = pp._bld;
        cams30.push({
          x: pp.x + pp.w / 2, y: pp.y + pp.h / 2,
          base: bld && bld.doorRect ? Math.atan2(bld.doorRect.y + bld.doorRect.h / 2 - pp.y, bld.doorRect.x + bld.doorRect.w / 2 - pp.x) : e(0, t),
          ph: e(0, t), range: 330, fov: 1.3, alarm: 0, pole: !1
        })
      }
    for (let i2 = 0; i2 < N.length; i2++)
      for (let j2 = 0; j2 < $.length; j2++) {
        if ((i2 + j2) % 2) continue;
        const cx = N[i2] + _ + 18, cy = $[j2] + _ + 18;
        ct(cx - 5, cy - 5, 10, 10, "campole", {});
        cams30.push({ x: cx, y: cy, base: Math.atan2($[j2] - cy, N[i2] - cx), ph: e(0, t), range: 360, fov: 1.35, alarm: 0, pole: !0 })
      }
    // 버스 정류장 쉼터(벤치+지붕) 설치
    for (const st of Me) ct(st.x - 24, st.y - 9, 48, 18, "busshelter", { solid: !0, mat: "metal", hp: 130, face: st.f });
    // 시내버스 운행 시작 — 새 노선 0레그(동쪽) 위
    const bus = Ee("bus", 2600, 1282, 0, {});

    bus.busLeg = 0, bus.parked = !1, bus.v = 130, bus.stopT = 0, bus.doorT = 0, bus.pax = [];
    // 무기상점 주인장 — 갈색머리 + 선글라스 + 방탄복, 계산대 뒤에서 하루 종일.
    // 총 구경은 괜찮지만 겨누는 순간 가차없이 난사한다(ownerTick30에서 겨눔 감시).
    const ow = Fo(Mt.x + 280, Mt.y + 125, 1);
    ow.role = "gunsmith", ow.nm = "무기상점 주인", ow.state = "direct",
    ow.post = { x: Mt.x + 280, y: Mt.y + 125, face: Math.PI / 2 },
    ow.tx = ow.x, ow.ty = ow.y,
    ow.pal.uni = "#3d332a", ow.pal.pant = "#332a22", ow.pal.hair = "#6e4a2c",
    ow.pal.gl = "#141418", ow.pal.hat = null, ow.pal.trim = "#8a2f2a",
    ow.weap = "pistol", ow.gun = "pistol", ow.speed = 120, ow.hostileT = 0;
    // [v45] 초기 1회는 oe뿐 아니라 지역(se)도 다시 계산한다 — 40 이후 파일(45·46·47)이
    //  추가한 건물의 실내가 첫 2.5초 동안 고립 지역으로 남던 문제 수정.
    buildNav(), buildNavComp();
    Ml("v30 — 버스 노선·무기상점·CCTV·카재킹·제압이 추가됐다. H로 도움말!")
  }
  // ----- 메인 틱 -----
  function v30Tick(dt) {
    if (!v30Init) { v30Init = !0; try { initWorld30() } catch (err30) { console.error(err30) } }
    Ua.stunT = Math.max(0, (Ua.stunT || 0) - dt);
    jackTick30(dt), grabTick30(dt), dragTick30(dt), grenadeTick30(dt);
    extractTick30(dt), ownerTick30(dt), fadeTick30(dt), gymMartTick45(dt), plazaTick46(dt);
    camTick30(dt), busWaiterTick30(dt), trunkTick30(dt), bodyWitness30(dt);
    animalTick30(dt), payAnimTick30(dt);
    // 잭/제압 중 E 키는 게이지에 쓰인다
    Rl()
  }
  function payAnimTick30(dt) {
    // [v30.2] 직원이 도망가거나 멀어지면 돈 내놓는 모션을 즉시 끊는다 — 도주 중에도
    // 팔을 플레이어 쪽으로 뻗은 채 뛰어가던 어색함 제거
    for (const st of R) st.payAnim && (st.payAnim.t += dt, (st.payAnim.t > st.payAnim.dur + .6 || st.dead || "flee" === st.state || s(st.x, st.y, Ua.x, Ua.y) > 8100) && (st.payAnim = null));
    if (shopRobPend && shopRobPend.staff && shopRobPend.staff.dead) shopRobPend = null
  }
  function clearPayAnims30() {
    for (const st of R) st.payAnim && (st.payAnim = null)
  }