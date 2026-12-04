  // ===== [v15] 공간 인지 시스템 ==============================================
  // 실내/실외 판정 + 벽·문을 통과하지 않는 "진짜 시야" 판정.
  // 모든 NPC·경찰의 인지, 위협 반응, 사격 판단이 이 모듈을 거친다.
  function buildingAt(t, e) {
    for (const l of it)
      if (t > l.x + 2 && t < l.x + l.w - 2 && e > l.y + 2 && e < l.y + l.h - 2) return l;
    return null
  }
  // 두 지점이 같은 '공간'(같은 건물 내부 또는 둘 다 실외)에 있는지
  function sameSpace(t, e, a, l) {
    const o = buildingAt(t, e),
      n = buildingAt(a, l);
    return o && o === n || !o && !n
  }
  // 관찰자 obs가 (px,py) 지점을 인지할 수 있는지
  // opt: dist(최대거리), fov(시야 반각), close(시야각 무시 근거리), thruDoor(문 앞 근거리 예외 허용)
  function canSee(t, e, a, o) {
    const n = o || {},
      s = e - t.x,
      f = a - t.y,
      c = Math.hypot(s, f);
    if (c > (n.dist || 540)) return !1;
    // [v28] 시야선 우선 검사 — ga()는 이미 '열린 문(open≥.62)'을 통과시키고 벽·닫힌 문만
    // 막는다. 시야선이 통과하면 공간이 달라도(열린 문 너머) 본다. 기존 sameSpace 선검사가
    // 열린 문 너머를 원천 차단해 '문 너머 150px 실명'이 생겼다.
    if (!ga(t.x, t.y, e, a, !0)) return !1;
    // [v30.4] sameSpace 잔여 게이트 제거(버그 수정) — 건물은 벽으로 완전히 둘러싸여 있고
    // 유일한 통로는 문이므로, 서로 다른 공간에서 시야선이 통과한다는 것은 곧
    // '열린 문 너머'라는 뜻이다. v28 주석은 이 게이트를 철회했다고 쓰여 있었지만
    // 실제 코드엔 남아 150px 초과분을 계속 차단했다 —
    // (증상) 문이 활짝 열린 가게 안의 플레이어를 경찰이 150px 밖에서 못 봄 →
    //  교전 전환·사격 대응·건물 진입이 모두 벽에 가로막히듯 꼬였다.
    if (n.fov && c > (n.close || 70) && Math.abs(r(t.ang, Math.atan2(f, s))) > n.fov) return !1;
    return !0
  }

  function pa(t, e, a, l, o, n, i) {
    const r = t - o,
      s = e - n,
      f = a * a + l * l;
    if (f < 1e-9) return -1;
    const c = 2 * (r * a + s * l),
      h = c * c - 4 * f * (r * r + s * s - i * i);
    if (h < 0) return -1;
    const y = (-c - Math.sqrt(h)) / (2 * f);
    return y >= 0 && y <= 1 ? y : -1
  }

  function ua(a, l, n, i, r, s, f) {
    // [v27] 총격 좌표 기록 — 구급차 위험도 판정(zoneDanger)이 최근 총성 위치를 본다
    shotT = tl, shotX = n, shotY = i;
    const c = _a[l],
      y = s || 1,
      p = f || 1,
      b = n + Math.cos(r) * (a === Ua ? (o(17, 30, Ua.ext) + 22) * $a : 20),
      m = i + Math.sin(r) * (a === Ua ? (o(17, 30, Ua.ext) + 22) * $a : 20),
      v = c.pellets || 1;
    for (let t = 0; t < v; t++) {
      const t = r + (Math.random() + Math.random() - 1) * c.spread * y,
        e = xa(n, i, b - n, m - i);
      e ? Sa(n + (b - n) * e.t, i + (m - i) * e.t, e.nx, e.ny, Math.cos(t), Math.sin(t), e.o.mat, !1) : (window.__b30 = (window.__b30 || 0) + 1, h.push({
        x: b,
        y: m,
        dx: Math.cos(t),
        dy: Math.sin(t),
        v: c.speed || 3e3,
        dist: 0,
        max: c.rng || 2400,
        bounces: 0,
        ric: !1,
        dead: !1,
        dmg: c.dmg * p,
        src: a
      }))
    }! function(a, l, o) {
      const n = Math.cos(o),
        i = Math.sin(o);
      d.push({
        x: a,
        y: l,
        ang: o,
        life: .085,
        max: .085,
        len: e(46, 58)
      });
      for (let t = 0; t < 5; t++) {
        const t = o + e(-.3, .3),
          n = e(500, 880);
        x.push({
          x: a,
          y: l,
          vx: Math.cos(t) * n,
          vy: Math.sin(t) * n,
          life: e(.07, .12),
          max: .12,
          drag: 6,
          len: 1.2,
          w: 1.3,
          col: "#ffc35a"
        })
      }
      g.push({
        x: a + 4 * n,
        y: l + 4 * i,
        vx: 60 * n,
        vy: 60 * i,
        r: 4,
        gr: 12,
        life: .6,
        max: .6,
        a: .36,
        spr: F,
        drag: 4,
        ph: e(0, t)
      }), g.push({
        x: a + 8 * n,
        y: l + 8 * i,
        vx: 24 * n,
        vy: 24 * i,
        r: 5,
        gr: 16,
        life: .95,
        max: .95,
        a: .26,
        spr: F,
        drag: 2.5,
        ph: e(0, t)
      })
    }(b, m, r),
    function(t, a, l, n) {
      const i = Math.cos(n),
        r = Math.sin(n),
        s = t === Ua ? (o(17, 30, Ua.ext) + 8) * $a : 12,
        f = 2.6 * $a,
        c = a + i * s - r * f,
        h = l + r * s + i * f,
        y = e(170, 260),
        d = e(-45, 75);
      u.push({
        kind: "case",
        x: c,
        y: h,
        z: 9,
        vx: -r * y + i * d,
        vy: i * y + r * d,
        vz: e(150, 235),
        rot: n + Math.PI / 2 + e(-.4, .4),
        vr: e(-55, 55),
        b: 0,
        rest: !1
      }), u.length > 150 && u.splice(0, u.length - 150)
    }(a, n, i, r), "bow" === l ? L.swing() : "shotgun" === l ? L.shotgunSfx() : "smg" === l ? L.shotLite() : L.shot()
  }

  function ba(t, e, a, l, o, n) {
    S.push({
      x: t,
      y: e,
      r0: l,
      r1: o,
      life: n,
      max: n,
      col: a
    }), S.length > 40 && S.shift()
  }

  function ma(t, a, l, o, n) {
    P.push({
      x: t + e(-5, 5),
      y: a,
      vy: -44,
      txt: l,
      col: o,
      size: n || 11,
      life: .8,
      max: .8
    }), P.length > 30 && P.shift()
  }

  function va(e) {
    B.save(), B.globalCompositeOperation = "lighter";
    const a = l(e.flashT / .12, 0, 1),
      o = 15 * (e.cs || $a) + 5,
      n = B.createRadialGradient(e.x, e.y, 1, e.x, e.y, o);
    n.addColorStop(0, "rgba(255,235,210," + (.6 * a).toFixed(3) + ")"), n.addColorStop(1, "rgba(255,120,60,0)"), B.fillStyle = n, B.beginPath(), B.arc(e.x, e.y, o, 0, t), B.fill(), B.restore()
  }

  function Ma(t, e, a, l, o) {
    y.push({
      x1: t,
      y1: e,
      x2: a,
      y2: l,
      life: .1,
      max: .1,
      ric: o
    })
  }

  // [v30] 레이-차량(OBB) 교차 — 차 전체를 히트박스로 쓰기 위한 검사. 진행 경로상
  // 차체 직사각형(회전 포함)에 처음 닿는 거리를 px로 반환, 빗나가면 -1.
  function rayCar(bx, by, dx, dy, car, maxT) {
    const ca = Math.cos(car.ang), sa = Math.sin(car.ang),
      ox = bx - car.x, oy = by - car.y,
      lox = ox * ca + oy * sa, loy = -ox * sa + oy * ca,
      ldx = dx * ca + dy * sa, ldy = -dx * sa + dy * ca,
      // [v30] 바퀴(차체 밖 2.6px)까지 히트박스에 포함 — 측면에서 타이어 사격 가능
      hl = car.L / 2 + 2, hw = car.Wd / 2 + 3.2;
    let tmin = 0, tmax = maxT;
    if (Math.abs(ldx) < 1e-6) { if (Math.abs(lox) > hl) return -1 }
    else {
      let t1 = (-hl - lox) / ldx, t2 = (hl - lox) / ldx;
      t1 > t2 && (t1 = [t2, t2 = t1][0]);
      tmin = Math.max(tmin, t1), tmax = Math.min(tmax, t2);
      if (tmin > tmax) return -1
    }
    if (Math.abs(ldy) < 1e-6) { if (Math.abs(loy) > hw) return -1 }
    else {
      let t1 = (-hw - loy) / ldy, t2 = (hw - loy) / ldy;
      t1 > t2 && (t1 = [t2, t2 = t1][0]);
      tmin = Math.max(tmin, t1), tmax = Math.min(tmax, t2);
      if (tmin > tmax) return -1
    }
    return tmin
  }
  // [v30] 월드→차량 로컬 좌표
  function carLocal(px, py, car) {
    const ca = Math.cos(car.ang), sa = Math.sin(car.ang),
      ox = px - car.x, oy = py - car.y;
    return { x: ox * ca + oy * sa, y: -ox * sa + oy * ca }
  }
  function Ta(t, e, a, l) {
    let o = null,
      n = l;
    const i = (l, i, r, s) => {
      const f = pa(t.x, t.y, e, a, l, i, r);
      f >= 0 && f < n && (n = f, o = s)
    };
    "player" === t.src || Ua.dead || Ua.veh || i(Ua.x, Ua.y, 9.5, Ua);
    for (const t of R) t.dead || i(t.x, t.y, 9.5, t);
    if ("cop" !== t.src)
      for (const t of C) t.dead || i(t.x, t.y, 9.5, t);
    // [v30] 차량은 원형이 아니라 차체 전체 OBB로 판정
    // [v30.1 치명수정] 기존엔 for-of의 t(차량)가 함수 매개변수 t(탄)를 가려 rayCar의
    // 원점 인자로 탄 좌표 대신 '차량 자신의 좌표'가 넘어갔다. 차량 중심은 항상 자기 OBB
    // 안에 있으므로 모든 차가 t=0 즉시 명중을 반환했고, 모든 총알(플레이어·경찰·AI)이
    // 배열 첫 차량에서 그 자리로 소멸했다 — 총격이 사실상 전멸한 원인.
    const bx30 = t.x, by30 = t.y;
    for (const t of A) {
      if (t.wrecked) continue;
      const f2 = rayCar(bx30, by30, e, a, t, n);
      f2 >= 0 && f2 < n && (window.__c30 = (window.__c30 || 0) + 1, n = f2, o = t)
    }
    return o ? {
      e: o,
      t: n
    } : null
  }

  function ka(t, a, l, o) {
    const n = o.o,
      i = o.nx,
      r = o.ny,
      s = Math.abs(t.dx * i + t.dy * r);
    let f = !1;
    if (t.bounces < 2 && ("metal" === n.mat && s < .42 && Math.random() < .85 || "concrete" === n.mat && s < .2 && Math.random() < .5) && (f = !0), Sa(a, l, i, r, t.dx, t.dy, n.mat, f), n.prop && n.prop.hp && wa(n.prop, t.dmg), f) {
      const o = t.dx * i + t.dy * r;
      let n = t.dx - 2 * o * i,
        s = t.dy - 2 * o * r;
      const f = e(-.09, .09),
        c = Math.cos(f),
        h = Math.sin(f),
        y = n * c - s * h,
        d = n * h + s * c,
        x = Math.hypot(y, d);
      t.dx = y / x, t.dy = d / x, t.x = a + .8 * i, t.y = l + .8 * r, t.v *= .72, t.bounces++, t.ric = !0
    } else t.dead = !0
  }

  function wa(t, e) {
    t.hp && !t.broken && (t.hp -= e, t.hp <= 0 && ht(t))
  }

  function Sa(o, n, i, r, s, f, c, h) {
    const y = Math.hypot(o - Ua.x, n - Ua.y),
      d = l(1 - y / 1800, .15, 1),
      u = (o - Ua.x) / 700,
      m = s * i + f * r,
      v = s - 2 * m * i,
      M = f - 2 * m * r,
      T = Math.atan2(r, i),
      k = Math.atan2(M, v),
      w = "metal" === c ? 6 : 3;
    for (let t = 0; t < w; t++) {
      const t = Math.random() < .6 ? k + e(-.35, .35) : T + e(-.8, .8),
        a = "metal" === c ? e(260, 760) : e(140, 380);
      x.push({
        x: o,
        y: n,
        vx: Math.cos(t) * a,
        vy: Math.sin(t) * a,
        life: e(.1, .18),
        max: .18,
        drag: 4.5,
        len: 1.2,
        w: 1.2
      })
    }
    const S = "metal" === c ? 1 : 2;
    for (let l = 0; l < S; l++) {
      const l = T + e(-1.1, 1.1),
        i = e(90, 300);
      let r, s, f;
      "wood" === c ? (r = Math.random() < .5 ? "#c9a77a" : "#a8875b", s = e(4, 7), f = e(1.2, 2)) : "concrete" === c ? (r = ["#6e6e6e", "#8c8c8c", "#555555"][a(0, 2)], s = e(2, 3.5), f = e(1.6, 2.8)) : (r = Math.random() < .5 ? "#555555" : "#888888", s = e(1.5, 2.5), f = e(1, 1.6)), p.push({
        x: o,
        y: n,
        z: e(2, 6),
        vx: Math.cos(l) * i,
        vy: Math.sin(l) * i,
        vz: e(40, 150),
        rot: e(0, t),
        vr: e(-20, 20),
        w: s,
        h: f,
        col: r,
        life: e(.5, 1),
        max: 1
      })
    }
    const P = "wood" === c ? "#c4b8a0" : "concrete" === c ? K : "#77757a";
    g.push({
      x: o + 2 * i,
      y: n + 2 * r,
      vx: Math.cos(T) * e(20, 60),
      vy: Math.sin(T) * e(20, 60),
      r: 2,
      gr: e(6, 10),
      life: .5,
      max: .5,
      a: "metal" === c ? .3 : .45,
      spr: P,
      drag: 3,
      ph: e(0, t)
    }), b.push({
      x: o,
      y: n,
      nx: i,
      ny: r,
      mat: c,
      s: e(.85, 1.2),
      age: 0
    }), b.length > 220 && b.splice(0, b.length - 220), L.impact(c, u, d), h && L.zing(u, .9 * d)
  }

  function Pa(t, a, o) {
    const n = a.range + 12,
      i = a.arc,
      f = t === Ua,
      c = f ? "fists" === a.id ? "punch" : "player" : t.kind;
    let h = !1;
    const y = (e, l) => {
      if (e.dead || e === t) return;
      if (f && e === Ua) return;
      if (!f && e === Ua && (Ua.dead || Ua.veh)) return;
      if (s(t.x, t.y, e.x, e.y) > (n + l) * (n + l)) return;
      const y = Math.atan2(e.y - t.y, e.x - t.x);
      if (!(Math.abs(r(o, y)) > .7 * i) && ga(t.x, t.y, e.x, e.y, !0) && (e === Ua || sameSpace(t.x, t.y, e.x, e.y))) {
        if (e === Ua) return Ol(a.dmg, y, "melee"), void(h = !0);
        Na(e, a.dmg, y, c, f ? "fists" === a.id ? 1 : a.dmg >= 20 ? 2 : 1 : 0), e.vx += Math.cos(y) * (a.kb || 60), e.vy += Math.sin(y) * (a.kb || 60), h = !0
      }
    };
    for (const t of R) y(t, 9);
    for (const t of C) y(t, 9);
    f || y(Ua, 9);
    for (const c of A)
      if (s(t.x, t.y, c.x, c.y) < (n + Math.max(c.L, c.Wd) * .62) * (n + Math.max(c.L, c.Wd) * .62)) {
        const lc30 = carLocal(t.x, t.y, c);
        if (Math.abs(lc30.x) > c.L / 2 + 9 || Math.abs(lc30.y) > c.Wd / 2 + 9) continue;
        const n = Math.atan2(c.y - t.y, c.x - t.x);
        if (Math.abs(r(o, n)) < .7 * i) {
          c.hp -= .5 * a.dmg, c.flashT = .1, h = !0, L.impact("metal", l((c.x - Ua.x) / 700, -1, 1), .5);
          for (let t = 0; t < 4; t++) x.push({
            x: c.x,
            y: c.y,
            vx: e(-220, 220),
            vy: e(-220, 220),
            life: e(.08, .14),
            max: .15,
            drag: 5,
            len: 1.1,
            w: 1.1
          });
          f && vo("police" === c.kind ? .12 : .04, c.x, c.y, !0)
        }
      } for (const e of ft) {
      if (!e.hp || e.broken) continue;
      const l = e.x + e.w / 2,
        f = e.y + e.h / 2;
      if (s(t.x, t.y, l, f) < (n + Math.max(e.w, e.h)) * (n + Math.max(e.w, e.h))) {
        const n = Math.atan2(f - t.y, l - t.x);
        Math.abs(r(o, n)) < .8 * i && (wa(e, 1.4 * a.dmg), h = !0)
      }
    }
    if (s(t.x, t.y, Ft.x, Ft.y) < (n + 20) * (n + 20)) {
      const e = Math.atan2(Ft.y - t.y, Ft.x - t.x);
      if (Math.abs(r(o, e)) < .9 * i) {
        const t = f ? 620 : 320;
        Ft.vx += Math.cos(e) * t, Ft.vy += Math.sin(e) * t, h = !0, L.thud(0, .8)
      }
    }
    h && (L.punch(0, .8), f && (Ja = Math.min(1, Ja + .05)))
  }

  function Ra(t, o, n) {
    if (t.talkT = 0, Ua.talkWith === t && (Ua.talkWith = null), t.dead) return;
    Zl(t), Yl(t, void 0 !== o ? o : Ua.x, void 0 !== n ? n : Ua.y, e(5, 9), 168), t.threatByP = !0, t.reportT = "staff" === t.behavior || "guard" === t.behavior ? e(1.2, 2.4) : e(3.5, 6.5), t.reported = !1, Math.random() < .5 && Ea(t, ["살려줘!", "도망!", "경찰 불러!", "꺼져!"][a(0, 3)], "#f2f2ee", 760);
    for (const a of C) a.dead || "engage" === a.state || "arrest" === a.state || "respond" === a.state || s(a.x, a.y, t.x, t.y) < 144400 && (a.state = "respond", a.tx = t.x + e(-30, 30), a.ty = t.y + e(-30, 30), a.path = null);
    const i = l((t.x - Ua.x) / 700, -1, 1),
      r = l(1 - Math.hypot(t.x - Ua.x, t.y - Ua.y) / 1200, .1, .9);
    // [v19] 멀리 있는 비명은 들리지 않게 거리 제한
    Math.hypot(t.x - Ua.x, t.y - Ua.y) < 900 && L.scream(i, r)
  }