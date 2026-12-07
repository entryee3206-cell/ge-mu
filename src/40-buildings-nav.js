  const It = ["#8a6a5a", "#7a8a6a", "#6a7a8a", "#9a8a5a", "#8a5a4a", "#7a6a7a", "#8a7a62"],
    Lt = ["#8d9096", "#a09a8c", "#7f8a92", "#9a8f84", "#8c94a0", "#96908a"];

  function Et(t, e, l, o) {
    return st({
      x: t,
      y: e,
      w: l,
      h: o,
      enter: !1,
      roofCol: It[a(0, It.length - 1)],
      type: "house"
    })
  }

  function Bt(t, e, l, o, n, i) {
    return st({
      x: t,
      y: e,
      w: l,
      h: o,
      enter: !1,
      style: "flat",
      roofCol: Lt[a(0, Lt.length - 1)],
      sign: n || "",
      signCol: i || "#4a4a5a",
      type: "flat",
      seed: Math.random()
    })
  }
  Bt(515, 515, 110, 400, "상가", "#5a5a6a"), Bt(1175, 515, 110, 400, "상가", "#5a5a6a"), // [v21] 병원(760,1078 ~ 1280,1400)과 겹치던 오피스 건물은 삭제, 아파트는 축소 — 병원 안에 건물이 들어앉은 문제 제거
  Bt(515, 1185, 240, 200, "아파트", "#4a5a6a"), Bt(1990, 1055, 295, 330, "아파트", "#4a5a6a"), Bt(2870, 515, 415, 270, "상가", "#5a5a6a"), Bt(2515, 1075, 415, 310, "학원", "#6a4a6a"), Bt(515, 2255, 250, 230, "아파트", "#4a5a6a"), Bt(780, 2255, 240, 230, "상가", "#5a5a6a"), Bt(1035, 2255, 250, 230, "아파트", "#4a5a6a"), Bt(2010, 1615, 275, 250, "체육관", "#3a6a4a");
  for (const t of [495, 1495, 2495])
    for (let e = 0; e < 3; e++) Et(t + 50 + 270 * e, 115, 230, 170), Et(t + 50 + 270 * e, 2715, 230, 170);
  Et(85, 115, 200, 170), Et(3515, 115, 200, 170), Et(85, 2715, 200, 170), Et(3515, 2715, 200, 170);
  for (const t of [495, 1595])
    for (let e = 0; e < 3; e++) Et(85, t + 70 + 270 * e, 200, 230), Et(3515, t + 70 + 270 * e, 200, 230);
  const Ht = [{
    x: 495,
    y: 915,
    w: 810,
    h: 270
  }, {
    x: 1495,
    y: 805,
    w: 810,
    h: 250
  }, {
    x: 2495,
    y: 785,
    w: 810,
    h: 290
  }, {
    x: 495,
    y: 1955,
    w: 810,
    h: 300
  }];

  function zt(t, e, a) {
    for (const l of it)
      if (t > l.x - a && t < l.x + l.w + a && e > l.y - a && e < l.y + l.h + a) return !0;
    return !1
  }
  const Ot = 1515,
    Dt = 1925;

  function qt(t, e, a, l) {
    ct(t, e, a, l, "fence", {
      solid: !0,
      mat: "metal",
      hp: 200
    })
  }
  qt(Ot, Dt, 730, 6), qt(Ot, Dt, 6, 510), qt(2239, Dt, 6, 510), qt(Ot, 2429, 320, 6), // [v29] 골대 정위치(#14) — 골라인(그림 1575/2185)에 맞춘다. 기존(1549/2191)은 필드
  // 라인보다 26px 바깥에 떠 있어 골대가 쓰러진 것처럼 보였다. 네트는 골라인 밖(필드 밖).
  qt(1915, 2429, 330, 6), ct(1555, 2146, 20, 68, "goal", {
    solid: !0,
    mat: "metal",
    hp: 240,
    mouth: 1
  }), ct(2185, 2146, 20, 68, "goal", {
    solid: !0,
    mat: "metal",
    hp: 240,
    mouth: -1
  });
  const Ft = {
    x: 1880,
    y: 2180,
    vx: 0,
    vy: 0,
    rot: 0
  };
  let Kt = 0;
  // [v29] 운동장 축구(#14) — 학생 6명(3 대 3)이 실제 공을 추적·키크한다.
  // 60~150초마다 경기가 시작되고 80~140초 뒤 흩어진다.
  const soccer = {
    on: !1,
    t: 0,
    nextT: e(35, 80),
    members: []
  };
  function soccerSpawn() {
    const teams = [
      [1615, 2050, 0],
      [1615, 2310, 0],
      [1720, 2180, 0],
      [2145, 2050, 1],
      [2145, 2310, 1],
      [2040, 2180, 1]
    ];
    soccer.members = [];
    for (const [sx, sy, tm] of teams) {
      const st2 = Gl(sx + e(-24, 24), sy + e(-24, 24), "soccer");
      st2.team = tm, st2.state = "soccer", st2.brave = Math.random() < .25, st2.speed = e(112, 128);
      st2.pal.uni = ["#2a5a8a", "#3a7a5a", "#c9a24f", "#8a3a5a", "#4a5a9a", "#5a8a3a"][a(0, 5)];
      soccer.members.push(st2)
    }
    Ft.x = 1880, Ft.y = 2180, Ft.vx = Ft.vy = 0, soccer.on = !0, soccer.t = e(80, 140)
  }
  function soccerTick(dt) {
    if (!soccer.on) {
      soccer.nextT -= dt;
      soccer.nextT <= 0 && (soccer.nextT = e(60, 150), soccerSpawn());
      return
    }
    soccer.t -= dt;
    const alive = soccer.members.filter(m2 => !m2.dead && "soccer" === m2.behavior);
    if (soccer.t <= 0 || alive.length < 3) {
      soccer.on = !1;
      for (const m2 of alive) "soccer" === m2.behavior && "soccer" === m2.state && (m2.behavior = "normal", m2.state = "wander", Vl(m2, !0));
      return
    }
    // 공이 필드 밖으로 튀면 센터 복귀(골 판정은 goal rect가 먼저 잡는다)
    (Ft.x < 1535 || Ft.x > 2225 || Ft.y < 1945 || Ft.y > 2415) && (Ft.x = 1880, Ft.y = 2180, Ft.vx = Ft.vy = 0)
  }

  function jt(t, e, a) {
    for (const l of it) {
      if (!l.enter || !l.doorRect) continue;
      const o = l.doorRect,
        n = "t" === l.doorSide,
        i = n ? o.y - a - 44 : o.y - a,
        r = n ? o.y + o.h + a : o.y + o.h + a + 44;
      if (t > o.x - a && t < o.x + o.w + a && e > i && e < r) return !0
    }
    return !1
  }
  const Gt = [];

  function Vt(t, e) {
    zt(t, e, 6) || (ct(t - 5, e - 5, 10, 10, "lamppost", {
      solid: !0,
      mat: "metal",
      hp: 90
    }), Gt.push({
      x: t,
      y: e
    }))
  }

  function Nt(t, e) {
    jt(t, e, 30) || zt(t, e, 12) || ct(t - 6, e - 6, 12, 12, "hydrant", {
      solid: !0,
      mat: "metal",
      hp: 50
    })
  }

  function $t(t, e) {
    jt(t, e, 30) || zt(t, e, 12) || ct(t - 7, e - 7, 14, 14, "trash", {
      solid: !0,
      mat: "metal",
      hp: 55
    })
  }

  function _t(t, e, a) {
    jt(t, e, 30) || zt(t, e, 14) || ft.some(a => "bench" === a.kind && Math.abs(a.x + a.w / 2 - t) < 48 && Math.abs(a.y + a.h / 2 - e) < 24) || ct(t - 19, e - 7, 38, 14, "bench", {
      solid: !0,
      mat: "wood",
      hp: 70,
      sittable: !0,
      face: a || 0
    })
  }

  function Ut(a, l) {
    jt(a, l, 30) || zt(a, l, 16) || (ct(a - 5, l - 5, 10, 10, "trunk", {
      solid: !0,
      mat: "wood",
      hp: 120
    }), Zt.push({
      x: a,
      y: l,
      r: e(21, 30),
      ph: e(0, t)
    }))
  }
  const Zt = [];
  for (const t of Ht) {
    for (let e = t.x + 90; e < t.x + t.w - 60; e += 150) Ut(e, t.y + 16), Ut(e + 75, t.y + t.h - 16);
    for (let e = t.x + 150; e < t.x + t.w - 120; e += 240) _t(e, t.y + 52, -Math.PI / 2), _t(e + 100, t.y + t.h - 52, Math.PI / 2);
    $t(t.x + 40, t.y + 30), $t(t.x + t.w - 40, t.y + t.h - 30)
  }
  for (const t of N)
    for (const e of $) Vt(t - _ - U - 12, e - _ - U - 12), Vt(t + _ + U + 12, e + _ + U + 12);
  for (const t of $)
    for (const [e, a] of Y(N, j))
      for (let l = e + 260; l < a - 100; l += 520) Vt(l, t - _ - U - 12);
  for (const [t, e] of [
      [520, 350],
      [1340, 1260],
      [1460, 1780],
      [2340, 1160],
      [2460, 1880],
      [3345, 430],
      [3345, 2290],
      [700, 1440],
      [2280, 2440],
      [3120, 1450]
    ]) Nt(t, e);
  for (const [t, e] of [
      [1030, 990],
      [1830, 910],
      [2e3, 1310],
      [2800, 900],
      [3200, 1270],
      [890, 1640],
      [1180, 1930],
      [2660, 1630],
      [1990, 2500]
    ]) $t(t, e);
  for (const [t, e, a] of [
      [820, 1120, 0],
      [960, 1120, 0],
      [1100, 1120, 0],
      [1240, 760, Math.PI / 2],
      [2660, 1790, 0],
      [3060, 2320, 0],
      [2900, 2320, 0],
      [2740, 2320, 0],
      [660, 1210, Math.PI / 2],
      [2260, 1160, Math.PI / 2]
    ]) _t(t, e, a);
  for (let t = 0; t < 13; t++) {
    const t = e(2540, 3260),
      a = e(1640, 2460);
    mt(t, a, 40) || Ut(t, a)
  }
  for (const [t, e] of [
      [120, 400],
      [120, 900],
      [120, 1500],
      [120, 2100],
      [120, 2700],
      [3700, 400],
      [3700, 1100],
      [3700, 2300],
      [3700, 2780],
      [500, 290],
      [980, 290],
      [1880, 290],
      [2760, 290],
      [3230, 290],
      [560, 2950],
      [1060, 2950],
      [1960, 2950],
      [3060, 2950],
      [900, 1640],
      [1290, 1700],
      [560, 2560],
      [2260, 640],
      [2260, 900]
    ]) Ut(t, e);
  const Xt = [];
  for (let t = 0; t < 12; t++) {
    const t = Math.random() < .5,
      l = N[a(0, N.length - 1)],
      o = $[a(0, $.length - 1)];
    Xt.push(t ? {
      x: l + e(-40, 40),
      y: e(120, 2880)
    } : {
      x: e(120, 3680),
      y: o + e(-40, 40)
    })
  }
  const Yt = {
    x: 4700,
    y: 260,
    w: 560,
    h: 760
  };
  X(Yt.x - 40, Yt.y - 40, Yt.w + 80, 40, "concrete", {
    wall: 1
  }), X(Yt.x - 40, Yt.y + Yt.h, Yt.w + 80, 40, "concrete", {
    wall: 1
  }), X(Yt.x - 40, Yt.y, 40, Yt.h, "concrete", {
    wall: 1
  }), X(Yt.x + Yt.w, Yt.y, 40, Yt.h, "concrete", {
    wall: 1
  });
  const Jt = [];
  for (let t = 0; t < 3 && t < Xt.length; t++) {
    const e = Xt[t];
    Jt.push({
      x: Yt.x + 36,
      y: Yt.y + 150 + 230 * t,
      mx: e.x,
      my: e.y
    })
  } {
    const t = ft.find(t => "hatch" === t.kind);
    t && Jt.push({
      x: Yt.x + 36,
      y: Yt.y + 42,
      mx: t.x + t.w / 2,
      my: t.y + t.h / 2
    })
  }
  ct(Yt.x + Yt.w - 84, Yt.y + 110, 46, 16, "shelf", {
    solid: !0,
    mat: "metal",
    hp: 70
  }), ct(Yt.x + 210, Yt.y + 700, 14, 14, "trash", {
    solid: !0,
    mat: "metal",
    hp: 55
  }), ct(Yt.x + 430, Yt.y + 660, 14, 14, "trash", {
    solid: !0,
    mat: "metal",
    hp: 55
  });
  const Qt = 20,
    // [v41] 맵 확장 — 네비 그리드를 지도 크기(j×G)에서 계산한다(기존 190×150 고정).
    te = Math.ceil(j / Qt),
    ee = Math.ceil(G / Qt),
    ae = [1, -1, 0, 0, 1, 1, -1, -1],
    le = [0, 0, 1, -1, 1, -1, 1, -1],
    oe = new Uint8Array(te * ee),
    ne = new Uint32Array(te * ee),
    ie = new Int32Array(te * ee),
    re = new Int32Array(te * ee),
    se = new Int32Array(te * ee);
  // [v23] A* 전용 버퍼 — g/f 점수·닫힘 스탬프·이진 힙
  const gcA = new Float32Array(te * ee),
    gfA = new Float32Array(te * ee),
    clA = new Uint32Array(te * ee),
    hA = new Int32Array(te * ee * 4);
  let fe = 0,
    ce = 0,
    he = 0,
    // [v28] 계측 — stand: 예산고갈 대기 횟수, rescue: 구출 슬립 횟수, merged: 틈 병합 수.
    // 10초마다 요약 콘솔 출력(개발자 도구를 열었을 때만 보임).
    V28n = {
      stand: 0,
      rescue: 0,
      merged: 0
    },
    V28t = 0;

  function ye(t, e) {
    return [l(Math.floor(t / Qt), 0, te - 1), l(Math.floor(e / Qt), 0, ee - 1)]
  }

  function de(t, e, a) {
    if (!oe[e * te + t]) return [t, e];
    for (let l = 1; l <= a; l++)
      for (let a = -l; a <= l; a++)
        for (let o = -l; o <= l; o++) {
          if (Math.max(Math.abs(o), Math.abs(a)) !== l) continue;
          const n = t + o,
            i = e + a;
          if (!(n < 0 || i < 0 || n >= te || i >= ee || oe[i * te + n])) return [n, i]
        }
    return null
  }
  // [v23] 지역(region) 조건 스냅 — rgn 지역에 속한 가장 가까운 자유 칸을 반환.
  // 목표 스냅이 벽 반대편 지역에 떨어져 탐색이 포기되는 것을 막는다
  function deR(t, e, a, rgn) {
    for (let l = 1; l <= a; l++)
      for (let a2 = -l; a2 <= l; a2++)
        for (let o = -l; o <= l; o++) {
          if (Math.max(Math.abs(o), Math.abs(a2)) !== l) continue;
          const n = t + o,
            i = e + a2;
          if (!(n < 0 || i < 0 || n >= te || i >= ee || oe[i * te + n]) && se[i * te + n] === rgn) return [n, i]
        }
    return null
  }
  // [v40] 실내 추정 위치 클램프 — 수배자의 위치 추정에 붙는 무작위 지터가 벽 밖으로
  // 튀면, 경찰이 '건물 안의 용의자'가 아니라 벽 바깥의 허구 좌표를 향해 건물을 한 바퀴
  // 돌았다(사용자 보고: 구석에 붙으면 밖에서 못 들어옴). 용의자가 실내로 확인된 동안은
  // 청각·무전 추정치도 그 건물 안으로 제한해 문으로 곧장 향하게 한다.
  function clampBld40(x, y, b) {
    if (!b) return [x, y];
    const m = Math.min(22, b.w / 4, b.h / 4);
    return [l(x, b.x + m, b.x + b.w - m), l(y, b.y + m, b.y + b.h - m)]
  }
  // [v40] 건물 내부 지역 스냅 — 목표 셀이 구석(벽·가구 클리어런스)에 눌려 막혔을 때,
  // 시작과 같은 네비 지역이면서 '목표 건물 내부'인 가장 가까운 자유 칸을 찾는다.
  // 기존 지역 불일치 폴백은 경찰이 실내에 있어도 문 바깥점으로 보내 문 앞에서 안/밖을
  // 오가게 만들었다(사용자 보고: 건물 구석에 붙으면 경찰이 못 들어옴). 실내 목표면
  // 같은 방 안의 도달 가능한 칸으로 스냅해 문 왕복 없이 접근하게 한다.
  function deIn(t, e, a, rgn, bld) {
    for (let l = 1; l <= a; l++)
      for (let dy = -l; dy <= l; dy++)
        for (let dx = -l; dx <= l; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== l) continue;
          const n = t + dx,
            i = e + dy;
          if (n < 0 || i < 0 || n >= te || i >= ee || oe[i * te + n] || se[i * te + n] !== rgn) continue;
          const px = n * Qt + 10,
            py = i * Qt + 10;
          if (px > bld.x + 2 && px < bld.x + bld.w - 2 && py > bld.y + 2 && py < bld.y + bld.h - 2) return [n, i]
        }
    return null
  }

  function xe(t, e) {
    // [v23] 경로 다듬기 3선 샘플링 — 중심선뿐 아니라 좌우 ±13px 평행선까지 검사한다.
    // 캐릭터 충돌 반경이 9px이므로 이전 값(±9px)은 모서리에 정확히 붙어 스치는
    // 동선을 통과시켰다 → "몸을 비비며 이동"의 직접 원인. 반경보다 넉넉한 13px로 상향.
    const a = e[0] - t[0],
      w = e[1] - t[1],
      f = Math.hypot(a, w);
    if (f < 2) return !0;
    const o = Math.max(1, Math.ceil(f / 5)),
      n = -w / f * 13,
      r = a / f * 13;
    for (let e = 1; e < o; e++) {
      const s = t[0] + a * e / o,
        c = t[1] + w * e / o;
      for (const a of [[0, 0], [n, r], [-n, -r]]) {
        const e = ye(s + a[0], c + a[1]);
        if (oe[e[1] * te + e[0]]) return !1
      }
    }
    return !0
  }

  function ge() {
    for (let t = 0; t < 300; t++) {
      let t, l, o;
      if (Math.random() < .5) {
        const n = N[a(0, N.length - 1)];
        o = !1, t = n + 81.5 * (Math.random() < .5 ? -1 : 1), l = e(170, 2830)
      } else {
        const n = $[a(0, $.length - 1)];
        o = !0, l = n + 81.5 * (Math.random() < .5 ? -1 : 1), t = e(170, 3630)
      }
      if (en(t, l).on) continue;
      if (mt(t, l, 60) || zt(t, l, 46)) continue;
      if (jt(t, l, 64)) continue;
      if (N.some(e => Math.abs(t - e) < 145) && $.some(t => Math.abs(l - t) < 145)) continue;
      const n = o ? 26 : 60,
        i = o ? 60 : 26;
      if (!ft.some(e => !e.broken && t - n / 2 - 46 < e.x + e.w && t + n / 2 + 46 > e.x && l - i / 2 - 46 < e.y + e.h && l + i / 2 + 46 > e.y) && !Me.some(e => Math.hypot(e.x - t, e.y - l) < 180)) return o ? {
        x: t,
        y: l,
        vert: o,
        px: t - 30,
        py: l,
        face: 0
      } : {
        x: t,
        y: l,
        vert: o,
        px: t,
        py: l - 30,
        face: Math.PI / 2
      }
    }
    return {
      x: 890,
      y: 1010,
      vert: !1,
      px: 890,
      py: 980,
      face: Math.PI / 2
    }
  }
  const pe = [],
    ue = [2.6, 4.2, 5.8].map(t => ({
      x: xt + (pt + 18) * Math.cos(t),
      y: gt + (ut + 18) * Math.sin(t),
      face: t + Math.PI,
      bx: xt + (pt - 24) * Math.cos(t),
      by: gt + (ut - 24) * Math.sin(t)
    })),
    be = [{
      x: 1310,
      y: 1425,
      f: -Math.PI / 2
    }, {
      x: 2960,
      y: 2550,
      f: Math.PI / 2
    }],
    me = [{
      a: {
        x: 560,
        y: 1010
      },
      b: {
        x: 1240,
        y: 1010
      }
    }, {
      a: {
        x: 2560,
        y: 1700
      },
      b: {
        x: 3260,
        y: 1700
      }
    }],
    ve = [{
      x: 2890,
      y: 1412
    }, {
      x: 1150,
      y: 2160
    }],
    Me = [{
      x: 1150,
      y: 479,
      f: -Math.PI / 2
    }, {
      x: 2350,
      y: 318,
      f: Math.PI / 2
    }, {
      x: 700,
      y: 1411,
      f: Math.PI / 2
    }, {
      x: 2450,
      y: 1589,
      f: -Math.PI / 2
    }, {
      x: 2950,
      y: 2689,
      f: -Math.PI / 2
    }].map(t => (t.wx = t.x + 16 * Math.cos(t.f), t.wy = t.y + 16 * Math.sin(t.f), t));
  {
    let t = 0;
    for (; pe.length < 3 && t++ < 80;) {
      const t = ge();
      pe.some(e => Math.hypot(e.x - t.x, e.y - t.y) < 680) || pe.push(t)
    }
  }
  for (const t of pe) {
    const e = t.vert ? 26 : 60,
      a = t.vert ? 60 : 26;
    ct(t.x - e / 2, t.y - a / 2, e, a, "stall", {
      solid: !0,
      mat: "wood",
      hp: 90
    })
  }
  for (const t of Me) ct(t.x - 6, t.y - 6, 12, 12, "busstop", {
    solid: !0,
    mat: "metal",
    hp: 80
  }), _t(t.x + 30, t.y, t.f);
  // [v36] 파편 판별 — idx 칸에서 BFS 40칸을 못 채우면 고립 파편 지역(네비 사각지대)
  function regionBig36(idx) {
    if (oe[idx]) return !1;
    const q = [idx], seen = new Set(q);
    for (let k = 0; k < q.length && k < 40; k++) {
      const cur = q[k], cx = cur % te, cy = (cur - cx) / te;
      for (let d = 0; d < 8; d++) {
        const nx = cx + ae[d], ny = cy + le[d];
        if (nx < 0 || ny < 0 || nx >= te || ny >= ee) continue;
        const ni = ny * te + nx;
        if (oe[ni] || seen.has(ni)) continue;
        if (ae[d] && le[d] && (oe[cy * te + nx] || oe[ny * te + cx])) continue;
        seen.add(ni), q.push(ni);
        if (q.length >= 40) return !0
      }
    }
    return q.length >= 40
  }
  // [v36] 구출 목표 탐색 — 가장 가까운 자유 칸이 파편이면 구출이 무의미하다(제자리 왕복).
  // 반경 6→9→12→15로 확대하며 '대형 지역(파편 아님)' 자유 칸을 우선 찾는다.
  function rescueTarget36(t) {
    const [cx, cy] = ye(t.x, t.y), deep = Math.min(3, t.rescueDeep || 0);
    let any = null, anyLos = null;
    for (const rad of [6 + 3 * deep, 9 + 3 * deep, 12 + 3 * deep, 16]) {
      for (let rr = 1; rr <= rad; rr++)
        for (let dy = -rr; dy <= rr; dy++)
          for (let dx = -rr; dx <= rr; dx++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue;
            const gx = cx + dx, gy = cy + dy;
            if (gx < 0 || gy < 0 || gx >= te || gy >= ee || oe[gy * te + gx]) continue;
            const idx = gy * te + gx;
            // [v40] 시야(몸 너비)가 뚫린 칸을 우선한다 — 구출 슬립이 벽을 관통해 경찰이
            // 벽을 뚫고 순간이동/점프하듯 보이던 인상을 제거(사용자 보고).
            const los = losCells37(t.x, t.y, gx * Qt + 10, gy * Qt + 10);
            if (regionBig36(idx)) {
              if (los) return [gx, gy];
              if (!any) any = [gx, gy]
            }
            if (los && !anyLos) anyLos = [gx, gy];
            if (!any) any = [gx, gy]
          }
      if (any && rad >= 16) break
    }
    return anyLos || any || de(cx, cy, 6)
  }
  // [v36] 문 통과 구출 — respond 경찰이 실내↔실외 경계에서 1.2초 창 기준 26px 미만으로
  // 밖에 나와있는 상태가 2번 반복되면(예산 소진·A* 간헐 실패·스냅 점프의 복합 결과)
  // 목표 건물의 문 접근점으로 몸을 밀어준다. 밖→안이면 문 안쪽 접근점(dp.i), 안→밖이면
  // 바깥 접근점(dp.o). rescue 슬립은 충돌을 무시하고 미끄러지므로 정상적으로 걸었을
  // 통과 가능한 문을 확실히 통과시킨다. 문에서 520px 내에서만 발동(원거리 오작동 방지).
  function exitHelp36(c, dt) {
    if (c.dead || c.rescue || c.veh || c.downT > 0) return;
    // [v36 v2] 파편·차단 셀 위 직접 구출 — 서 있는 칸 자체가 네비 사각지대(파편 지역 또는
    // 가구 클리어런스 차단 셀)면 그 자리에서는 무엇을 해도 해결되지 않는다. 대형 지역 자유
    // 칸으로 즉시 밀어낸다(3초 쿨, 반경 단계 확대).
    {
      const [ecx, ecy] = ye(c.x, c.y), eidx = ecy * te + ecx;
      if ((oe[eidx] || !regionBig36(eidx)) && (!c.fragCd36 || tl - c.fragCd36 > 3)) {
        const rc = rescueTarget36(c);
        if (rc && regionBig36(rc[1] * te + rc[0])) {
          c.fragCd36 = tl + 3, c.fragDeep36 = Math.min(4, (c.fragDeep36 || 0) + 1), c.rescueDeep = c.fragDeep36;
          V28n.rescue++, c.path = null, c.pathTx = void 0, c.pathTy = void 0;
          c.rescue = { x: rc[0] * Qt + 10, y: rc[1] * Qt + 10, T: .8 };
          return
        }
        c.fragCd36 = tl + 3, c.fragDeep36 = 0
      }
    }
    if (!c.exitW36 || c.exitW36 <= 0) { c.exitW36 = 1.2, c.exitWX36 = c.x, c.exitWY36 = c.y; return }
    c.exitW36 -= dt;
    if (c.exitW36 > 0) return;
    c.exitW36 = 1.2;
    const net = Math.hypot(c.x - c.exitWX36, c.y - c.exitWY36);
    const sb = buildingAt(c.x, c.y), tb = buildingAt(c.tx || 1e9, c.ty || 1e9);
    const inside36 = !!(sb && sb.enter), targetInside36 = !!(tb && tb.enter);
    const cross36 = inside36 !== targetInside36 || inside36 && targetInside36 && sb !== tb;
    if (!cross36) { c.exitT36 = 0, c.doorT36 = 0; return }
    // 끼임 창: 누적형(넓은 이동 창 1회가 누적을 완전히 지우지 않는다)
    c.exitT36 = Math.max(0, (c.exitT36 || 0) + (net < 26 ? 1.2 : -0.6));
    const dpB = inside36 ? sb : tb;
    const dp36 = dpB && dpB.doorObj ? doorPts(dpB) : null;
    // 보조 트리거: 목표 건물 문에서 120px 안을 6초 이상 배회하면 확정 실패로 간주
    const nearDoor36 = !!dp36 && Math.hypot(c.x - dp36.o.x, c.y - dp36.o.y) < 120;
    c.doorT36 = nearDoor36 ? (c.doorT36 || 0) + 1.2 : 0;
    if ((c.exitT36 > 2.2 || c.doorT36 > 6) && (!c.exitCd36 || tl - c.exitCd36 > 5)) {
      if (dp36 && Math.hypot(c.x - dp36.o.x, c.y - dp36.o.y) < 520 && !Ua.dead) {
        const tgt = inside36 ? dp36.o : dp36.i;
        // [v36b v2] 구출 목표를 문 접근점보다 50px 더 바깥/안쪽으로 — 접근점 자체는 문턱 위라
        // 직후 재탐색한 path[0]이 다시 경계 안쪽이 되어 인/아웃 바운스가 생겼다.
        const outv36 = { t: [0, -1], b: [0, 1], l: [-1, 0], r: [1, 0] }[dpB.doorObj.side];
        const push36 = inside36 ? 50 : -50;
        c.exitT36 = 0, c.doorT36 = 0, c.exitCd36 = tl, c.path = null, c.pathTx = void 0, c.pathTy = void 0;
        V28n.rescue++;
        c.rescue = { x: tgt.x + outv36[0] * push36, y: tgt.y + outv36[1] * push36, T: 1.4 }
      } else { c.exitT36 = 0, c.doorT36 = 0 }
    }
  }
  function buildNav() {
    oe.fill(0);
    for (const t of Z) {
      // [v23] 경로 클리어런스 12→13px — 충돌 반경 9px + 여유 4px. 모서리 비끼기 근원 차단
      // [v35] 실내(들어갈 수 있는 건물 안의 벽·가구)는 11px로 완화 — 진열대·카운터가
      // 실내를 13px 기준으로 쪼개 네비 지역이 파편화되고, 지역이 어긋난 목표는 벽 근처로
      // 재스냅돼 경찰이 벽을 뚫으려고 비끼는(떠돌이) 문제의 온상이었다. 실내 벽 두께 16px는
      // 11px 여유로도 통과 불가(관통 없음), 통로는 더 많이 열린다.
      // [v36] 실내 11→9px — 11px로는 문 주변 대기 가구(waitrow 등)와 카운터 사이 통로가
      // 여전히 닫혀 경찰서 이탈이 3명 중 1명 실패(실측). 9px(충돌 반경과 동일, 물리 통과
      // 가능 최소 폭)로 열면 3/3 이탈. 웨이포인트 전진 임계 완화(16/24px)와 스냅 신뢰성으로
      // '몸 비끼기' 부작용은 흡수된다. 실내에 한정 — 실외는 13px 유지.
      const c35 = buildingAt(t.x + t.w / 2, t.y + t.h / 2),
        inB35 = c35 && c35.enter,
        cl35 = inB35 ? 9 : 13,
        e = Math.max(0, Math.floor((t.x - cl35) / Qt)),
        a = Math.min(te - 1, Math.floor((t.x + t.w + cl35) / Qt)),
        o = Math.max(0, Math.floor((t.y - cl35) / Qt)),
        n = Math.min(ee - 1, Math.floor((t.y + t.h + cl35) / Qt));
      for (let i = o; i <= n; i++)
        for (let o = e; o <= a; o++) {
          const e = o * Qt + 10,
            a = i * Qt + 10,
            n = e - l(e, t.x, t.x + t.w),
            r = a - l(a, t.y, t.y + t.h);
          n * n + r * r < cl35 * cl35 && (oe[i * te + o] = 1)
        }
    }
    for (let t = 0; t < ee; t++)
      for (let e = 0; e < te; e++) {
        const a = e * Qt + 10,
          l = t * Qt + 10,
          o = t * te + e;
        if (mt(a, l, 11)) {
          oe[o] = 1;
          continue
        }
        // [v41d] 강 남쪽은 초지 — 도로 네비 차단을 하지 않아 한 덩어리로 연결된다.
        if (l > 4205) continue;
        const n = N.some(t => Math.abs(a - t) < _),
          i = $.some(t => Math.abs(l - t) < _);
        (n || i) && (lt.some(t => a > t.x - 9 && a < t.x + t.w + 9 && l > t.y - 9 && l < t.y + t.h + 9) || (oe[o] = 1))
      }
    // [v41] 확장 지구 골목은 보행 골목으로 둔다(차도 네비 차단 없음).
    //   차도까지 막으면 건물 충돌 여유와 맞물려 1칸 고립 포켓이 대량 생겼다.
    //   강물(Z)은 위 첫 루프에서 이미 막혔고, 다리 구간만 아래에서 다시 연다.
    for (const c of EXP.bridgeClear) {
      const x0 = Math.max(0, Math.floor(c.x / Qt)),
        x1 = Math.min(te - 1, Math.floor((c.x + c.w) / Qt)),
        y0 = Math.max(0, Math.floor(c.y / Qt)),
        y1 = Math.min(ee - 1, Math.floor((c.y + c.h) / Qt));
      for (let yy = y0; yy <= y1; yy++)
        for (let xx = x0; xx <= x1; xx++) {
          const px = xx * Qt + 10,
            py = yy * Qt + 10;
          px > c.x && px < c.x + c.w && py > c.y && py < c.y + c.h && (oe[yy * te + xx] = 0)
        }
    }
    for (const t of A) {
      // [v19] 주차 차량도 장애물로 반영 — 경찰이 가까운 경로를 찾지 못하고 멀리 돌아가는 문제 수정
      // [v26] AABB 전체 채우기(+10 여유) → 벽과 동일한 13px 거리 판정으로 교체.
      // 기존 채우기는 차량 AABB+10px 사각형 안의 칸을 전부 막아버려서, 도로변 주차 차가
      // 건물 블록 모서리 보도 통로를 통째로 봉쇄했다. 그 결과 블록 주변 도로망이 네비
      // 지역으로 파편화됐고 — 파편 지역 간엔 A*가 경로를 못 찾아(재스냅 실패→직진 폴백)
      // 경찰·시민이 벽에 비끼며 우왕좌왕하는 사슬의 뿌리였다(계측: 은행 북측 보도의
      // 경찰이 남문 경로 탐색에 영구 실패, 언스틱만 수십 회 반복).
      // 이제 실제 차체(회전 AABB)까지의 최단거리가 13px 미만인 칸만 막는다 — 벽과 같은 기준.
      if (t.wrecked) continue;
      const cca = Math.cos(t.ang || 0), ssa = Math.sin(t.ang || 0), cL = (t.L || 90) / 2, cW = (t.Wd || 44) / 2,
        ex = Math.abs(cca) * cL + Math.abs(ssa) * cW,
        ey = Math.abs(ssa) * cL + Math.abs(cca) * cW,
        cx0 = Math.max(0, Math.floor((t.x - ex - 13) / Qt)), cx1 = Math.min(te - 1, Math.floor((t.x + ex + 13) / Qt)),
        cy0 = Math.max(0, Math.floor((t.y - ey - 13) / Qt)), cy1 = Math.min(ee - 1, Math.floor((t.y + ey + 13) / Qt));
      for (let cyy = cy0; cyy <= cy1; cyy++) for (let cxx = cx0; cxx <= cx1; cxx++) {
        const px = cxx * Qt + 10, py = cyy * Qt + 10,
          qx = Math.max(0, Math.abs(px - t.x) - ex), qy = Math.max(0, Math.abs(py - t.y) - ey);
        qx * qx + qy * qy < 169 && (oe[cyy * te + cxx] = 1)
      }
    }
    // [v20] 문 통로 보장 — 주차 차량·가구가 문 앞 칸을 막아 실내가 네비 그래프에서
    // 고립되는 것을 방지한다(고립되면 경찰·시민 모두 건물 출입 경로를 잃는다)
    // [v32] 문 통로 확폭 — 기존엔 문 중심 ±12px 라인만 확보해 A* 경로가 20px 폭 미로가
    // 됐고, 경로 다듬기(xe ±13px)가 문턱에서 실패해 경찰·시민이 문설주에 몸을 비비며
    // 못 들어가는 문제의 직접 원인이었다. 문 전체 폭 + 여유 8px를 네비로 연다.
    for (const t of it) {
      if (!t.enter || !t.doorObj) continue;
      const dp = doorPts(t);
      if (!dp) continue;
      const dr32 = t.doorRect,
        hz32 = "t" === t.doorObj.side || "b" === t.doorObj.side,
        x1 = hz32 ? dr32.x - 8 : Math.min(dp.o.x, dp.i.x) - 12,
        x2 = hz32 ? dr32.x + dr32.w + 8 : Math.max(dp.o.x, dp.i.x) + 12,
        y1 = hz32 ? Math.min(dp.o.y, dp.i.y) - 12 : dr32.y - 8,
        y2 = hz32 ? Math.max(dp.o.y, dp.i.y) + 12 : dr32.y + dr32.h + 8,
        cx0 = Math.max(0, Math.floor(x1 / Qt)), cx1 = Math.min(te - 1, Math.floor(x2 / Qt)),
        cy0 = Math.max(0, Math.floor(y1 / Qt)), cy1 = Math.min(ee - 1, Math.floor(y2 / Qt));
      for (let yy = cy0; yy <= cy1; yy++)
        for (let xx = cx0; xx <= cx1; xx++) {
          const px = xx * Qt + 10, py = yy * Qt + 10;
          px > x1 && px < x2 && py > y1 && py < y2 && (oe[yy * te + xx] = 0)
        }
    }
  }
  function buildNavComp() {
    // [v45] 지역 라벨을 매번 새로 계산한다 — 기존엔 se를 비우지 않아 첫 호출 이후
    //  건물/차량 변화가 반영되지 않았고, 40 이후 파일이 추가한 건물의 실내가
    //  바깥 보도와 다른 지역으로 남아 A*가 문을 건너지 못했다.
    se.fill(0);
    let t = 0;
    for (let e = 0; e < te * ee; e++) {
      if (oe[e] || se[e]) continue;
      t++;
      let a = 0,
        l = 0;
      for (re[l++] = e, se[e] = t; a < l;) {
        const e = re[a++],
          o = e % te,
          n = (e - o) / te;
        for (let e = 0; e < 8; e++) {
          const a = o + ae[e],
            i = n + le[e];
          if (a < 0 || i < 0 || a >= te || i >= ee) continue;
          const r = i * te + a;
          oe[r] || se[r] || ae[e] && le[e] && (oe[n * te + a] || oe[i * te + o]) || (se[r] = t, re[l++] = r)
        }
      }
    }
  }
  let navT = .5;
  const Te = ft.filter(t => "chair" === t.kind && t.teller).map(t => ({
    shop: "bank",
    above: !0,
    x: t.x + t.w / 2,
    y: t.y + t.h / 2,
    face: t.face,
    chair: t
  }));

  function ke(t, e) {
    const a = ft.find(e => "counter" === e.kind && e.shop === t);
    return a ? {
      shop: t,
      above: e,
      x: a.x + a.w / 2,
      y: e ? a.y - 15 : a.y + a.h + 15,
      face: e ? Math.PI / 2 : -Math.PI / 2
    } : null
  }
  const we = [ke("guns", !0), ke("cars", !0), ke("rest", !0), ke("pc", !0), ke("cu", !1), ke("mart", !1)].filter(Boolean),
    Se = ft.filter(t => t.policeDesk),
    Pe = Se.slice(0, 3).map(t => ({
      shop: "police",
      cop: !0,
      x: t.x + t.w / 2,
      y: t.y + t.h / 2,
      face: t.face,
      chair: t
    })),
    Re = [{
      x: At.x + 84,
      y: At.y + 78,
      face: Math.PI / 2
    }, {
      x: Se[3].x + Se[3].w / 2,
      y: Se[3].y + Se[3].h / 2,
      face: -Math.PI / 2,
      chair: Se[3]
    }, {
      x: At.x + 180,
      y: At.y + At.h + 24,
      face: Math.PI
    }],
    Ce = [{
      shop: "hospital",
      nurse: !0,
      x: Ct.x + 165,
      y: Ct.y + 280,
      face: Math.PI / 2
    }, {
      shop: "hospital",
      nurse: !0,
      x: Ct.x + 140,
      y: Ct.y + 92,
      face: 0
    }, {
      shop: "hospital",
      nurse: !0,
      x: Ct.x + 370,
      y: Ct.y + 92,
      face: 0
    }, {
      shop: "hospital",
      doctor: !0,
      x: Ct.x + 338,
      // [v29] 남벽 기준 배치 — 축소 후에도 벽에 서지 않게
      y: Ct.y + Ct.h - 62,
      face: -Math.PI / 2
    }, {
      shop: "hospital",
      doctor: !0,
      x: Ct.x + 458,
      y: Ct.y + 106,
      face: Math.PI / 2
    }, {
      shop: "hospital",
      nurse: !0,
      x: Ct.x + 300,
      y: Ct.y + 190,
      face: 0
    }, {
      shop: "hospital",
      nurse: !0,
      x: Ct.x + 80,
      y: Ct.y + 204,
      face: 0
    }],
    Ae = [{
      guard: !0,
      x: vt.x + 430,
      y: vt.y + 88,
      face: -Math.PI / 2,
      a: {
        x: vt.x + 392,
        y: vt.y + 62
      },
      b: {
        x: vt.x + 470,
        y: vt.y + 118
      }
    }, {
      guard: !0,
      x: vt.x + 328,
      y: vt.y + 114,
      face: 0,
      a: {
        x: vt.x + 312,
        y: vt.y + 128
      },
      b: {
        x: vt.x + 344,
        y: vt.y + 92
      }
    }];

  function We() {
    const t = Math.random();
    if (t < .62) {
      if (Math.random() < .5) {
        const t = $[a(0, $.length - 1)];
        return {
          x: e(80, 3720),
          y: t + 80 * (Math.random() < .5 ? -1 : 1)
        }
      }
      return {
        x: N[a(0, N.length - 1)] + 80 * (Math.random() < .5 ? -1 : 1),
        y: e(80, 2920)
      }
    }
    if (t < .8) return {
      x: e(2540, 3300),
      y: e(1640, 2470)
    };
    if (t < .9) return {
      x: e(1555, 2205),
      y: e(1955, 2405)
    };
    {
      const t = Ht[a(0, Ht.length - 1)];
      return {
        x: e(t.x + 40, t.x + t.w - 40),
        y: e(t.y + 30, t.y + t.h - 30)
      }
    }
  }
  const Ie = {
      car: {
        L: 62,
        Wd: 30,
        max: 430,
        acc: 320,
        r: 17,
        hp: 130
      },
      taxi: {
        L: 62,
        Wd: 30,
        max: 430,
        acc: 320,
        r: 17,
        hp: 130
      },
      police: {
        L: 64,
        Wd: 30,
        max: 490,
        acc: 360,
        r: 17,
        hp: 150
      },
      bike: {
        L: 30,
        Wd: 11,
        max: 290,
        acc: 250,
        r: 9,
        hp: 40
      },
      // [v27] 구급차 — 환자 이송 임무 차량. 고속추격용이 아니라 안정 주행 위주 스펙
      ambulance: {
        L: 70,
        Wd: 31,
        max: 360,
        acc: 300,
        r: 17,
        hp: 160
      },
      // [v30] 시내버스 — 정류장 노선을 도는 대형 차량. 승객 태우고 내린다.
      bus: {
        L: 118,
        Wd: 38,
        max: 295,
        acc: 150,
        r: 26,
        hp: 230
      }
    },
    Le = ["#c94f4f", "#4f7ec9", "#e8e4da", "#3a3f4a", "#5a8a5a", "#c9a24f", "#8a5fc9", "#d97fa4", "#5a6b7a", "#e07a3a"];

  function Ee(t, e, l, o, n) {
    const i = Ie[t] || Ie.car,
      r = Object.assign({
        kind: t,
        x: e,
        y: l,
        ang: o,
        v: 0,
        steer: 0,
        hp: i.hp,
        maxHp: i.hp,
        // [v42] 연료 — 플레이어가 모는 차량만 소모. 종합마트 휘발유로 주유.
        fuel: 100,
        driver: null,
        parked: !0,
        ai: null,
        L: i.L,
        Wd: i.Wd,
        max: i.max,
        acc: i.acc,
        r: i.r,
        color: "taxi" === t ? "#e8c53a" : "police" === t ? "#f0f0f0" : "ambulance" === t ? "#f4f4f0" : Le[a(0, Le.length - 1)],
        disabled: !1,
        lightbar: 0,
        honkT: 0,
        smokeT: 0,
        flashT: 0,
        delT: 0,
        // [v30] 바퀴 개별 구현 — 바퀴마다 내구도가 있고 총에 맞으면 펑크.
        // 펑크 수에 따라 최고 속도·조향이 나빠지고, 앞바퀴가 펑크되면 그쪽으로 끌린다.
        wheels: i.L > 40 ? [
            { lx: .3 * i.L, ly: -(i.Wd / 2 + 2.6), hp: 34, flat: !1 },
            { lx: .3 * i.L, ly: i.Wd / 2 + 2.6, hp: 34, flat: !1 },
            { lx: -.3 * i.L, ly: -(i.Wd / 2 + 2.6), hp: 34, flat: !1 },
            { lx: -.3 * i.L, ly: i.Wd / 2 + 2.6, hp: 34, flat: !1 }
          ] : [
            { lx: i.L / 2 - 3, ly: 0, hp: 26, flat: !1 },
            { lx: -(i.L / 2 - 3), ly: 0, hp: 26, flat: !1 }
          ],
        flatN: 0,
        doorT: 0,
        jack: null,
        jackCd: 0,
        trunk: []
      }, n || {});
    return A.push(r), r
  }
  for (const t of N)
    for (let e = 0; e < 2; e++) {
      const a = [Q[1][0] + 140, Q[2][0] + 240][e];
      // [v26] 주차선을 도로 안쪽으로 — 기존(+9px)엔 차체 절반이 보도에 걸쳐 좁은 보도를
      // 봉쇄했고, 건물 모서리와 겹치면 블록 주변 도로망이 네비 지역으로 파편화됐다(근원 수정).
      Ee(Math.random() < .25 ? "taxi" : "car", t + _ - 20, a, Math.PI / 2 * (Math.random() < .5 ? 1 : -1), {})
    }
  for (const t of $) {
    // [v41d] 강 남쪽(초지)에는 주차 차량을 두지 않는다.
    if (t > 4205) continue;
    for (let e = 0; e < 2; e++) {
      const a = [J[1][0] + 180, J[2][0] + 300][e];
      Ee(Math.random() < .25 ? "taxi" : "car", a, t + _ - 20, Math.random() < .5 ? 0 : Math.PI, {})
    }
  }
  Ee("police", vt.x + vt.w / 2 + 110, vt.y + vt.h + 90, 0, {}), Ee("car", Tt.x + 315, Tt.y + 190, 0, {});
  mergeGaps(), buildNav(), buildNavComp();
  const Be = "#15171b",
    He = "#3b3f46",
    ze = ["#f2cba5", "#e6b892", "#d9a877", "#c68e5f", "#a9744a", "#8d5a3a", "#f5d7b8", "#b8825a"],
    Oe = ["#201a16", "#4a3428", "#6e4a2c", "#9c7442", "#b8b0a4", "#666666", "#111111", "#c9b48a", "#7a2e1c", "#8a5a2a", "#3a3a44", "#5a2a2a"],
    De = ["#2a2420", "#3b3b3f", "#5a4030", "#ecebe6", "#1e2a3a", "#8a2a24", "#e8d8b0", "#4a5a3a"],
    qe = ["#f2efe6", "#e0b84a", "#3f8fb0", "#b8362e", "#4a8a5a", "#8a5fc9"],
    Fe = ["#c94f4f", "#4f7ec9", "#4fae6d", "#c9a24f", "#8a5fc9", "#4fb8c9", "#d97fa4", "#5a6b7a", "#e8e4da", "#3a3f4a", "#7a8a5a", "#b8623a", "#a83a5c", "#3a6a8a", "#c96a3a", "#6a7ab8", "#8a8a76", "#2f3d2f"],
    // [v19] 무난한 일상 복장 색 — 대부분의 시민이 여기서 선택됨
    FeM = ["#5a6b7a", "#e8e4da", "#3a3f4a", "#7a8a5a", "#3a6a8a", "#8a8a76", "#2f3d2f", "#6b6b73", "#4a4a52", "#8a7a6a", "#3f4a5a", "#7a6a5a", "#2e3236", "#5a5248", "#4f5a66", "#6a6258"],
    Ke = ["#3a4252", "#5a4a3a", "#2f333b", "#6b6b73", "#4a3f55", "#7a6a4a", "#2a3a2a", "#5a3a3a", "#8a8478", "#33383f"],
    je = ["#3a4a5c", "#5a3a3a", "#3a5a40", "#4a3a5c", "#6a5a3a", "#2f333b", "#7a3a30", "#365a66"],
    Ge = ["#8a3a30", "#3a5a8a", "#4a6a4a", "#c9a24f", "#5a5a66", "#2a2a30", "#b8623a"],
    Ve = ["#8a5a4a", "#4a5a6a", "#6a5a7a", "#7a4a2a", "#3a3a40", "#a86a3a"],
    Ne = new Path2D,
    $e = new Path2D;
  Ne.moveTo(8.4, 0), Ne.bezierCurveTo(8.4, -4.4, 4.8, -7.2, -1.4, -7.2), Ne.bezierCurveTo(-6.6, -7.2, -9, -4.4, -9, 0), Ne.bezierCurveTo(-9, 4.4, -6.6, 7.2, -1.4, 7.2), Ne.bezierCurveTo(4.8, 7.2, 8.4, 4.4, 8.4, 0), Ne.closePath(), $e.moveTo(4, 6.9), $e.bezierCurveTo(1.4, 8.3, -6, 8.2, -9.2, 3.4), $e.bezierCurveTo(-10.3, 1.3, -10.3, -1.3, -9.2, -3.4), $e.bezierCurveTo(-6, -8.2, 1.4, -8.3, 4, -6.9), $e.bezierCurveTo(5.4, -6, 6.9, -3.6, 6.7, -1.6), $e.bezierCurveTo(6.4, .6, 5.1, 2.4, 5.4, 4.4), $e.quadraticCurveTo(5.5, 5.8, 4, 6.9), $e.closePath();
  const _e = new Path2D,
    Ue = new Path2D;

  function Ze(t, e, a) {
    const l = Math.cos(a),
      o = Math.sin(a);
    return [t * l - e * o, t * o + e * l]
  }

  function Xe(t, e, a) {
    return [o(t[0], e[0], a), o(t[1], e[1], a)]
  }
  _e.moveTo(-3.8, -2.3), _e.quadraticCurveTo(-.4, -3.9, 2.2, -3.5), _e.quadraticCurveTo(3.9, -3.1, 3.9, -.5), _e.quadraticCurveTo(3.9, 2.6, 2.1, 3.4), _e.quadraticCurveTo(-.4, 4, -3.8, 2.3), _e.closePath(), Ue.moveTo(1.1, -2.7), Ue.quadraticCurveTo(1.9, 0, 1.1, 2.7);
  const Ye = {
    argue: 1,
    brawl: 1,
    resist: 1,
    engage: 1
  };

  function Je(t, e) {
    if (!t || "#" !== t[0] || t.length < 7) return t;
    const a = parseInt(t.slice(1), 16);
    return "#" + (1 << 24 | Math.round((a >> 16 & 255) * e) << 16 | Math.round((a >> 8 & 255) * e) << 8 | Math.round((255 & a) * e)).toString(16).slice(1)
  }
  let Qe = !1,
    ta = 1 / 60,
    ea = -1;

  function aa(e, a, o, i, r, s, f, c, h, y) {
    h = h || 0;
    const d = void 0 !== y ? l(y, 0, 1) : n(l((f - .04) / .4, 0, 1)),
      x = 8.2 * (1 - .18 * l(i / 1.4, 0, 1)),
      g = Math.sin(o) * (3.2 + 2.4 * h) * f,
      p = e + 8.6 * Math.sin(o),
      u = a + r * (2.2 - .55 * g - .5 * h),
      b = p + Math.sin(o + i) * x,
      m = u + r * (1.8 - .7 * g - 1.1 * Math.sin(i) * f - 2 * h);
    if (d < .02) return [b, m];
    let v = b - p,
      M = m - u;
    const T = Math.hypot(v, M) || 1;
    v /= T, M /= T;
    const k = b - 2.4 * v,
      w = m - 2.4 * M,
      S = Je(s, .9),
      P = B._skin,
      R = (t, e, a, l, o, n, i) => {
        B.lineCap = i || "round", B.strokeStyle = n, B.lineWidth = o, B.beginPath(), B.moveTo(t, e), B.lineTo(a, l), B.stroke()
      },
      C = () => {
        B.save(), B.translate(k, w), B.rotate(Math.atan2(M, v)), B.fillStyle = P, B.beginPath(), B.ellipse((Qe ? 2.2 : 3) - .3 * h, 0, 3.2 - .6 * h, 2.4 - .1 * h, 0, 0, t), B.fill(), f > .4 && h < .5 && (B.strokeStyle = Je(P, .8), B.lineWidth = .6, B.globalAlpha = l((f - .4) / .4, 0, .6), B.beginPath(), B.moveTo(3.5, -1.2), B.lineTo(4.5, -1.2), B.moveTo(3.5, 1.2), B.lineTo(4.5, 1.2), B.stroke()), B.restore()
      };
    if (B.save(), d < .999 && (B.translate(e, a), B.scale(d, d), B.translate(-e, -a)), B.lineJoin = "round", Qe || C(), c) {
      const t = (p + k) / 2,
        l = (u + w) / 2;
      R(p, u, t, l, 3.9, P), R(t, l, k, w, 3.2, P), R(e, a, p + 1.6 * v, u + 1.6 * M, 4.9, S)
    } else R(e, a, p, u, 4.8, S), R(p, u, k, w, 4.3, S), B.strokeStyle = Je(s, .68), B.lineWidth = 4.3, B.lineCap = "butt", B.beginPath(), B.moveTo(k - 1.9 * v, w - 1.9 * M), B.lineTo(k, w), B.stroke();
    return B.fillStyle = S, B.beginPath(), B.arc(e, a, 3.5, 0, t), B.fill(), Qe && C(), B.restore(), [b, m]
  }

  function la(t, e, a, l, o) {
    let n = a - t,
      i = l - e,
      r = Math.hypot(n, i);
    const s = 33.8 - .6;
    r > s && (n = (a = t + n / r * s) - t, i = (l = e + i / r * s) - e, r = s), r < 8 && (r = 8);
    const f = (289 - 282.24 + r * r) / (2 * r),
      c = Math.sqrt(Math.max(0, 289 - f * f)),
      h = n / r,
      y = i / r,
      d = Math.min(.6 * c, 5.5),
      x = t + h * f - y * d * o,
      g = e + y * f + h * d * o,
      p = a - x,
      u = l - g,
      b = Math.hypot(p, u) || 1,
      m = a - p / b * 2.6,
      v = l - u / b * 2.6;
    return B.lineCap = "round", B.lineJoin = "round", B.strokeStyle = B.fillStyle, B.lineWidth = 6, B.beginPath(), B.moveTo(t, e), B.lineTo(x, g), B.stroke(), B.lineWidth = 5.3, B.beginPath(), B.moveTo(x, g), B.lineTo(m, v), B.stroke(), [a, l, Math.atan2(u, p)]
  }

  function oa(t, e, a) {
    B.save(), B.translate(t, e), B.rotate(a), B.fillStyle = B._skin, B.fill(_e), B.strokeStyle = "#c4976d", B.lineWidth = .7, B.lineCap = "round", B.stroke(Ue), B.restore()
  }

  function na(t, e) {
    if ("pistol" === t) {
      const t = -2.5 - 7.5 * e;
      B.fillStyle = Be, f(B, -4, -2.4, 13, 4.8, 1.6), B.fill(), B.fillRect(t + 20.5, -1, 3.2, 2), B.fillStyle = He, f(B, t - .6, -2.4, 22.6, 4.8, 1.6), B.fill()
    } else "smg" === t ? (B.fillStyle = Be, f(B, -6, -3, 26, 6, 2), B.fill(), B.fillStyle = He, f(B, -2, -3, 20, 3.2, 1.4), B.fill(), B.fillStyle = Be, B.fillRect(18, -1.3, 7, 2.6), f(B, 2, 2.6, 5, 10, 1.6), B.fill(), B.fillRect(-10, -1.6, 5, 3.2)) : "shotgun" === t ? (B.fillStyle = "#6a4a2c", f(B, -12, -2.6, 11, 5.2, 2), B.fill(), B.fillStyle = Be, f(B, -3, -2.8, 22, 5.6, 2), B.fill(), B.fillStyle = "#3b3f46", f(B, 17, -2, 14, 3, 1.4), B.fill(), B.fillStyle = "#6a4a2c", f(B, 8, 1.6, 10, 3.2, 1.5), B.fill()) : "bat" === t ? (B.fillStyle = "#3a2e24", f(B, -7, -1.4, 10, 2.8, 1.4), B.fill(), B.fillStyle = "#c9a071", f(B, 1, -2.5, 22, 5, 2.5), B.fill(), B.fillStyle = "#a87e4e", f(B, 17, -2.5, 6, 5, 2.8), B.fill()) : "baton" === t ? (B.fillStyle = "#1c1e22", f(B, -6, -1.5, 9, 3, 1.4), B.fill(), B.fillStyle = "#2e3138", f(B, 1, -2.2, 18, 4.4, 2.2), B.fill(), B.fillStyle = "#4a4e58", f(B, 14, -2.2, 5, 4.4, 2.2), B.fill()) : "knife" === t ? (B.fillStyle = "#2a2a2e", f(B, -8.5, -1.7, 8.5, 3.4, 1.6), B.fill(), B.fillStyle = "#3a3a40", f(B, -1.4, -2.1, 2.6, 4.2, 1.2), B.fill(), B.fillStyle = "#c8ccd2", B.beginPath(), B.moveTo(1.2, -1.6), B.lineTo(11, -.8), B.lineTo(13, 0), B.lineTo(11, .9), B.lineTo(1.2, 1.6), B.closePath(), B.fill()) : "taser" === t ? (B.fillStyle = "#23262c", f(B, -5, -3, 12, 6, 1.8), B.fill(), B.fillStyle = "#f2d23c", f(B, 3, -1.8, 6, 3.6, 1.2), B.fill(), B.strokeStyle = "#c8ccd2", B.lineWidth = 1, B.beginPath(), B.moveTo(8, -2.2), B.lineTo(11, -2.2), B.moveTo(8, 2.2), B.lineTo(11, 2.2), B.stroke()) : "dynamite" === t ? (B.fillStyle = "#b8362e", f(B, -3, -6, 6, 12, 2), B.fill(), B.fillStyle = "#e8d8b0", B.fillRect(-1, -8, 2, 3), B.strokeStyle = "#f2e6c8", B.lineWidth = .8, B.beginPath(), B.moveTo(0, -8), B.quadraticCurveTo(3, -10, 5, -8), B.stroke()) : "longsword" === t ? (B.fillStyle = "#3a2e24", f(B, -10, -1.8, 9, 3.6, 1.6), B.fill(), B.fillStyle = "#c8ccd2", B.beginPath(), B.moveTo(-1, -2), B.lineTo(22, -1), B.lineTo(26, 0), B.lineTo(22, 1), B.lineTo(-1, 2), B.closePath(), B.fill(), B.fillStyle = "#8a6a3a", B.fillRect(-2, -3.4, 2.4, 6.8)) : "karambit" === t ? (B.fillStyle = "#2a2a2e", f(B, -7, -1.5, 7, 3, 1.4), B.fill(), B.strokeStyle = "#c8ccd2", B.lineWidth = 2.2, B.beginPath(), B.arc(4, 0, 6, -.9, 1.5), B.stroke()) : "mg" === t || "hmg" === t ? (B.fillStyle = Be, f(B, -8, -3.4, 34, 6.8, 2), B.fill(), B.fillStyle = He, f(B, -1, -3, 24, 2.8, 1.3), B.fill(), B.fillStyle = Be, B.fillRect(26, -1.4, 8, 2.8), B.fillStyle = "#2e3138", f(B, 4, 2.6, 8, 11, 2), B.fill(), "hmg" === t && (B.fillStyle = "#3b3f46", f(B, -2, 2.8, 12, 7, 2), B.fill())) : "sniper" === t ? (B.fillStyle = "#4a3a2c", f(B, -10, -2, 14, 4, 1.6), B.fill(), B.fillStyle = Be, f(B, -1, -2.2, 30, 4.4, 1.8), B.fill(), B.fillStyle = "#15171b", f(B, 4, -6.4, 10, 4, 2), B.fill(), B.fillStyle = "#3b3f46", B.fillRect(29, -1.2, 7, 2.4)) : "bow" === t ? (B.strokeStyle = "#8a6a3a", B.lineWidth = 2.4, B.beginPath(), B.arc(-2, 0, 13, -1.25, 1.25), B.stroke(), B.strokeStyle = "rgba(230,230,230,.7)", B.lineWidth = .9, B.beginPath(), B.moveTo(-2 + 13 * Math.cos(-1.25), 13 * Math.sin(-1.25)), B.lineTo(-2 + 13 * Math.cos(1.25), 13 * Math.sin(1.25)), B.stroke(), B.strokeStyle = "#c9b48a", B.lineWidth = 1.4, B.beginPath(), B.moveTo(-8, 0), B.lineTo(9, 0), B.stroke()) : "grenade" === t && (B.fillStyle = "#3a4a34", f(B, -3.4, -4, 7, 8, 2.6), B.fill(), B.fillStyle = "#5a4632", B.fillRect(-1.8, -6.4, 3.6, 2.6), B.fillStyle = "#c23a30", B.fillRect(-1.2, -6, 2.4, 1.6))
  }

  function ia(t, e, a, o, i, r, s, f, c, h, y) {
    const d = void 0 !== t.holT && t.holT >= 0,
      x = !d && void 0 !== t.drawT && t.drawT < 1;
    if (!d && !x) return null;
    const g = Ze(6.8, 10.4, .45 * e),
      p = [g[0] + .3 * o[0], g[1] + .3 * o[1]],
      u = n(l(d ? t.holT / .2 : t.drawT, 0, 1)),
      b = Math.cos(e + Math.PI / 2),
      m = Math.sin(e + Math.PI / 2);
    if (d) {
      const t = Xe(i, p, u),
        e = a + (c - a) * u,
        l = Ze(h[0], h[1], e);
      return {
        w: t,
        a: e,
        r: [t[0] + l[0], t[1] + l[1]],
        l: Xe(f, [p[0] - 3.2, p[1] - 3.6], .85 * u),
        p: u
      }
    }
    const v = 3.2 * Math.sin(u * Math.PI),
      M = Xe([p[0] + b * v, p[1] + m * v], i, u),
      T = c + (a - c) * u,
      k = Ze(h[0], h[1], T),
      w = [M[0] + k[0], M[1] + k[1]],
      S = [p[0] - 3.4, p[1] - 3.8],
      P = "hip" === y ? [
        [0, s],
        [.16, s],
        [.52, S],
        [.78, Xe(S, f, .5)],
        [1, f]
      ] : [
        [0, s],
        [.32, Xe(s, f, .35)],
        [.66, Xe(s, f, .72)],
        [1, f]
      ];
    let R = f;
    for (let t = 0; t < P.length - 1; t++)
      if (u >= P[t][0] && u <= P[t + 1][0]) {
        R = Xe(P[t][1], P[t + 1][1], n((u - P[t][0]) / (P[t + 1][0] - P[t][0])));
        break
      } return {
      w: M,
      a: T,
      r: w,
      l: R,
      p: u
    }
  }

  function ra(e) {
    const asc = e.cs || .68;
    // [v45] 단일 타원 → 몸 실루엣을 닮은 다층 소프트 그림자(92-npc-shadow.js)
    npcShadow92(e, asc);
    const a = e.cs || .68,
      // [v27b] 부상 단계(il) — _im(이동 배율)에서 역산. 1=경상 2=중상: 절뚝거림·허리 굽힘·오혈·팔 감싸기에 쓰인다
      il = !e.dead && e._im < 1 ? (e._im <= .5 ? 2 : 1) : 0,
      // [v44] 제자리걸음 방지 — 애니메이션 속도는 '의도 속도(vx/vy)'가 아니라 실제 이동 속도(mvSpd)를
      // 쓴다. 벽·가구에 막혀 몸이 못 움직이는데 vx/vy만 남아 다리만 계속 젓던 문제(사용자 보고) 수정.
      iDir = Math.hypot(e.vx, e.vy),
      i = void 0 !== e.mvSpd ? e.mvSpd : iDir,
      s = Math.min(1, i / 70),
      c = e.phase,
      h = e.ext,
      y = l((i - 100) / 60, 0, 1),
      d = l((i - 220) / 110, 0, 1),
      x = e.pal,
      g = Math.cos(e.ang),
      p = Math.sin(e.ang),
      u = 3.4 * h,
      b = e.vx / 235 * 2.2,
      m = e.vy / 235 * 2.2,
      v = iDir > 8 ? (e.vx * g + e.vy * p) / iDir : 0,
      M = e.punchT >= 0 ? function(t) {
        if ((t = l(t, 0, 1)) < .2) return -5 * n(t / .2);
        if (t < .45) {
          const e = (t - .2) / .25;
          return o(-5, 24, 1 - (1 - e) * (1 - e) * (1 - e))
        }
        return t < .58 ? 24 : o(24, 0, n((t - .58) / .42))
      }(e.punchT) : 0,
      T = Math.max(0, M) / 24,
      k = -Math.cos(c) * (.07 + .12 * y + .04 * d) * s * v * (1 - .6 * h) + (e.punchAlt ? -1 : 1) * T * .3,
      w = 1 + (.03 + .025 * y) * Math.abs(Math.sin(c)) * s * (1 - .5 * h),
      S = e.reloadT || 1.55,
      P = e.reload,
      R = P < 0 || x.noReload ? 0 : l(P / .2, 0, 1) * l((S - P) / .25, 0, 1),
      C = 2 * e.rec,
      A = (2.2 * h - 2.2 * e.rec + 3.4 * T + 1.6 * y + .8 * d) * a,
      // [v27b] 절뚝거림 증폭 — 기존(±1.8/1.2px)은 눈에 띄지 않아 3.2/2.1px로. 중상은 비틀거림 위상 배속
      W = p * u * a + (il ? Math.sin((e.limpP || 0) * (2 === il ? 1.35 : 1)) * 3.2 : 0),
      I = -g * u * a + (il ? Math.abs(Math.sin((e.limpP || 0) * (2 === il ? 1.35 : 1))) * 2.1 : 0),
      L = e.sitting,
      E = "cyclist" === e.behavior && !L;
    if ("skater" === e.behavior && i > 30 && (B.save(), B.translate(e.x, e.y), B.rotate(e.fAng), B.fillStyle = "#2a2a30", f(B, -10, -4.5, 20, 9, 4), B.fill(), B.fillStyle = "#888a90", B.beginPath(), B.arc(-6, 4.6, 2, 0, t), B.arc(6, 4.6, 2, 0, t), B.fill(), B.restore()), L) {
      B.save(), B.translate(e.x, e.y), B.rotate(e.fAng), B.scale(a, a), B.fillStyle = x.pant || x.uni;
      for (const t of [-1, 1]) f(B, -1, 4.6 * t - 2.1, 11, 4.2, 2.1), B.fill();
      B.restore()
    }
    if (!L && E) {
      B.save(), B.translate(e.x + .6 * W, e.y + .6 * I), B.rotate(e.fAng), B.scale(a, a);
      const t = 3.4 * Math.sin(c);
      for (const e of [-1, 1]) {
        const a = 2.4 + (e > 0 ? t : -t),
          l = 4.1 * e;
        B.fillStyle = x.pant || x.uni, B.save(), B.translate(a, l), f(B, -3.6, -2.7, 7.6, 5.4, 2.5), B.fill(), x.shoe && (B.fillStyle = x.shoe, f(B, 1.1, -2.9, 3.4, 5.8, 1.7), B.fill()), B.restore()
      }
      B.restore()
    }
    if (!L && !E) {
      B.save(), B.translate(e.x + .6 * W, e.y + .6 * I), B.rotate(e.fAng), B.scale(a, a);
      let l = 1,
        h = 0;
      if (i > 8) {
        const t = Math.cos(-e.fAng),
          a = Math.sin(-e.fAng);
        l = (e.vx * t - e.vy * a) / i, h = (e.vx * a + e.vy * t) / i
      }
      const d = Math.atan2(h, l),
        g = Math.min(1, 1.3 * s);
      B.fillStyle = x.pant || x.uni;
      const p = 6.5 + 2.5 * y;
      // [v29] 절뚝임 고정측 부상 — 시드로 다친 다리를 정해 비대칭 걸음을 만든다(좌우 대칭 흔들림 대체)
      void 0 === e.wSeed && (e.wSeed = Math.random());
      const badL = e.wSeed < .5 ? -1 : 1;
      for (const e of [-1, 1]) {
        const a = e < 0,
          i = a ? 2.5 : -1.5,
          s = a ? -5.5 : 5.5,
          y = a ? -.1 : .35,
          u = ((c / t + (a ? 0 : .5)) % 1 + 1) % 1;
        let b, m = 0;
        if (u < .5) b = o(p, -p, u / .5);
        else {
          const t = (u - .5) / .5;
          b = o(-p, p, .5 * t + .5 * n(t)), m = Math.sin(Math.PI * t)
        }
        // [v29] 부상측 다리는 보폭 42%·리프트 35% 위축 — 다리를 끄는 걸음
        if (il && e === badL) b *= .42, m *= .35;
        const v = o(i, -h * e * 5, g),
          M = o(s, l * e * 5, g),
          T = y + r(y, d) * g,
          k = v + l * b * g,
          w = M + h * b * g;
        B.save(), B.translate(k, w), B.rotate(T);
        const S = 1 + .2 * m * g;
        B.scale(S, S), f(B, -4.8, -3, 9.6, 6, 3), B.fill(), x.shoe && (B.fillStyle = x.shoe, f(B, 1.2, -3.2, 3.9, 6.4, 1.8), B.fill(), B.fillStyle = x.pant || x.uni), B.restore()
      }
      B.restore()
    }
    // [v27b] 상체 자세 — 부상자는 절뚝거림 위상으로 몸이 크게 기울고, 중상은 허리가 굽은 채 전방으로 무게가 쏠린다
    // [v29] 상체 — 부상 다리가 딛는 위상에서 크게 기울고 아래로 가라앉는다(비대칭 절뚝임)
    // [v39] 부상 신규 모션 ①피격 흠칫 ②경련·주저앉음 — 상체를 움찔하거나 쿵 내려앉힌다
    const fx39 = injPose39(e),
      // [v39] 사람/시체를 끌 때는 상체가 앞으로 기울어 '당기는' 실루엣을 만든다
      lean39 = (e.drag ? 3.2 : 0) + (e.grab ? 2.2 : 0);
    const limpPh = (e.limpP || 0) * (2 === il ? 1.35 : 1);
    B.save(), B.translate(e.x + W + b * a + g * A, e.y + I + m * a + p * A + (il ? Math.abs(Math.sin(limpPh)) * (2 === il ? 1.5 : .8) + (2 === il ? Math.sin(tl * 5.2) * .7 : 0) : 0) + fx39.dy), B.rotate(e.tAng + k + fx39.rot + (il ? Math.sin(limpPh - .6) * (2 === il ? .3 : .2) + .06 * il : 0)), lean39 && B.translate(lean39, 0), B.scale(a * w * (il ? 1 - .04 * il : 1), a * w), il && B.translate(1.6 * il, 0);
    const H = 1 - .04 * h;
    B.save(), B.scale(H, H * (1 + .008 * Math.sin(2.1 * tl) * (1 - .6 * h))), x.bag && (B.fillStyle = x.bagCol || "#58684c", f(B, -11.4 - C, -7.4, 6.8, 14.8, 2.4), B.fill(), B.fillStyle = x.bagEdge || "#434f38", f(B, -11.4 - C, -7.4, 1.8, 14.8, .9), B.fill()), B.fillStyle = x.uni, f(B, -5.1 - C, -10.3, 10.2, 20.6, 5.1), B.fill(), B.save(), f(B, -5.1 - C, -10.3, 10.2, 20.6, 5.1), B.clip(), B.fillStyle = "rgba(0,0,0,0.16)", B.fillRect(-8, -11, 3, 22), x.trim && (B.fillStyle = x.trim, B.fillRect(-6, -10.3, 13, 2), B.fillRect(-6, 8.3, 13, 2)), B.restore(), x.jk && (B.fillStyle = x.jk, f(B, -6.1 - C, -11.3, 12.2, 22.6, 5.8), B.fill(), B.save(), f(B, -6.1 - C, -11.3, 12.2, 22.6, 5.8), B.clip(), B.fillStyle = "rgba(0,0,0,0.2)", B.fillRect(-9, -12, 3.2, 24), B.restore(), B.fillStyle = x.uni, f(B, .7, -5.2, 4.6, 10.4, 2), B.fill(), B.fillStyle = Je(x.jk, .75), B.fillRect(-.4, -5.2, 1.3, 10.4), B.fillRect(5.1, -5.2, 1.3, 10.4)), x.apron && (B.fillStyle = "#cdb894", f(B, .9, -7.4, 4, 14.8, 1.8), B.fill(), B.fillStyle = "rgba(0,0,0,0.12)", B.fillRect(.9, -7.4, 4, 1.6)), x.sbag && (B.strokeStyle = Je(x.sbagCol, .8), B.lineWidth = 1.6, B.beginPath(), B.moveTo(-4.4, -8.6), B.lineTo(2.6, 7.4), B.stroke(), B.fillStyle = x.sbagCol, f(B, 1.6, 6.4, 7.2, 9.8, 2.2), B.fill(), B.fillStyle = "rgba(0,0,0,0.18)", f(B, 1.6, 6.4, 7.2, 2.4, 1.4), B.fill()), il && (() => {
        // [v27b] 오혈 — 옷에 묻은 피 자국. 경상 1개, 중상은 큰 자국+흘러내림 줄무늬. NPC별 고정 시드로 위치 유지
        void 0 === e.wSeed && (e.wSeed = Math.random());
        const ws = e.wSeed, wx = 1 + 1.8 * Math.sin(ws * 9.7), wy = -6.5 + 12 * (ws % 1);
        B.fillStyle = "rgba(96,18,14,.62)", B.beginPath(), B.ellipse(wx, wy, 1 === il ? 2.1 : 3, 1 === il ? 2.8 : 4, ws * 3, 0, t), B.fill();
        2 === il && (B.fillStyle = "rgba(70,10,8,.66)", B.beginPath(), B.ellipse(wx - 1.6, wy + 3.2, 1.5, 2.9, .45, 0, t), B.fill(), B.fillRect(wx - .7, wy + 4.2, 1.3, 4.6));
      })(), B.restore();
    const z = 1 - .6 * h,
      O = r(e.tAng + k, e.ang),
      D = [-Math.sin(O), Math.cos(O)],
      q = [D[0] * u, D[1] * u],
      F = e.weap && "fists" !== e.weap && _a[e.weap] ? _a[e.weap].kind : "none",
      K = !!e.guard || (e.guardT || 0) > 0,
      j = o(17, 30, h) - 5.5 * e.rec - 8 * R + .5 * Math.sin(2 * c) * s * z,
      G = .7 * Math.sin(c) * s * z,
      V = (.004 * Math.sin(1.6 * tl) + .008 * Math.sin(2 * c) * s) * z,
      N = O + e.kick - .38 * R + V;
    let $, _, U = 0,
      Z = null;
    // [v39] 붙잡기(제압)·실기·이송 중 — 자연 팔 스윙(aa) 대신 IK 팔(la)을 쓰도록 강제한다.
    // 기존엔 이 게이트가 없어 손이 비어 있는 플레이어가 사람/시체를 끌어도 팔이
    // 평소처럼 흔들려 '당기는 팔'이 화면에 나타나지 않았다.
    const hd39 = !L && holdArms39(e);
    if ("gun" === F) {
      $ = Ze(j + .6, 1.2, N), $[0] += q[0], $[1] += q[1] + G, _ = Ze(j + 2.4, -2.2, N), _[0] += q[0], _[1] += q[1] + G;
      {
        const t = [.5 * q[0] + Ze(2.4, -5.8, .35 * O)[0], .5 * q[1] + Ze(2.4, -5.8, .35 * O)[1]];
        Z = ia(e, O, N, q, [q[0] + Math.cos(N) * j, q[1] + Math.sin(N) * j + G], 0, t, _, .45 * O - 1.85, [.6, 1.2], "hip"), Z && ($ = Z.r, _ = Z.l)
      }
      if (P >= 0 && !x.noReload) {
        const t = [_[0], _[1]],
          e = [3.5, -12.5],
          a = Ze(j - 2.5, 0, N),
          l = [q[0] + a[0], q[1] + a[1] + G],
          o = [
            [0, t],
            [.12, t],
            [.36, e],
            [.55, e],
            [.92, l],
            [1.02, [l[0] + 1.6, l[1]]],
            [1.1, l],
            [1.4, t]
          ];
        _ = t;
        for (let t = 0; t < o.length - 1; t++)
          if (P >= o[t][0] && P < o[t + 1][0]) {
            _ = Xe(o[t][1], o[t + 1][1], n((P - o[t][0]) / (o[t + 1][0] - o[t][0])));
            break
          }
      }
    } else if ("melee" === F) {
      const t = function(t, e) {
        const a = t.swingDir || 1,
          i = .3 * e - .55,
          r = [
            [0, 0, 1],
            [.22, -.85, .85],
            [.42, 1.25, 1],
            [.62, 1.5, .7],
            [.95, .35, .35],
            [1.5, 0, 0]
          ];
        let s = 0,
          f = 0;
        if (t.swingT >= 0) {
          const e = l(t.swingT, 0, 1.5);
          for (let t = 0; t < r.length - 1; t++)
            if (e >= r[t][0] && e < r[t + 1][0]) {
              const a = n(l((e - r[t][0]) / (r[t + 1][0] - r[t][0]), 0, 1));
              s = o(r[t][1], r[t + 1][1], a), f = o(r[t][2], r[t + 1][2], a);
              break
            }
        }
        return {
          dir: a,
          rest: i,
          wa: i + a * s,
          sw: f
        }
      }(e, h);
      U = O + t.wa;
      const a = .72 * j;
      if ($ = [q[0] + Math.cos(U) * a + 1.4 * D[0], q[1] + Math.sin(U) * a + 1.4 * D[1] + G], "bat" === e.weap) _ = [$[0] - 6 * Math.cos(U), $[1] - 6 * Math.sin(U)];
      else {
        const e = Ze(9.6 - 2.4 * t.sw, 3.2 * t.sw - 9.2, .5 * O - .15 - t.dir * t.sw * .45);
        _ = [e[0] + .5 * q[0], e[1] + .5 * q[1]]
      }
      Z = ia(e, O, U, q, $, 0, [.5 * q[0] + Ze(8.6, -6.2, .35 * O)[0], .5 * q[1] + Ze(8.6, -6.2, .35 * O)[1]], _, .45 * O - 1.6, [0, 0], "bat" === e.weap ? "hip" : "soft"), Z && ($ = Z.r, _ = Z.l, U = Z.a)
    } else {
      const t = .5 * j + 3;
      if (E ? ($ = [16.2, 5.4], _ = [16.2, -5.4]) : ($ = Ze(t, 4.6, .75 * O), $[0] += .6 * q[0], $[1] += .6 * q[1] + G, _ = Ze(t, -4.6, .75 * O), _[0] += .6 * q[0], _[1] += .6 * q[1] + G), e.punchT >= 0) {
        const a = M,
          l = q[0] + Math.cos(O) * (t + 4 + a) - 1.5 * D[0],
          o = q[1] + Math.sin(O) * (t + 4 + a) - 1.5 * D[1] + G;
        e.punchAlt ? $ = [l, o] : _ = [l, o]
      }
      if (K && e.punchT < 0) {
        const t = .85 * O;
        $ = [.55 * q[0] + Ze(12.5, 4.6, t)[0], .55 * q[1] + Ze(12.5, 4.6, t)[1]], _ = [.55 * q[0] + Ze(12.5, -4.6, t)[0], .55 * q[1] + Ze(12.5, -4.6, t)[1]]
      }
      // [v27b] 부상 팔 — 맨손이고 서 있으면 한 손을 배(상처)에 대고 다른 팔은 힘 빠지게 늘어뜨린다
      // [v30.2] 중상(il=2)은 한쪽 팔이 몸 앞 반대편 허리를 누르는 '상처 부여잡기' 자세,
      // 경상(il=1)은 기존의 무릎 쪽 팔 흔들림 유지
      il && !L && !E && e.punchT < 0 && (2 === il ? (_ = [4.2 + Math.sin((e.limpP || 0) * .7) * .5, 3.1], $ = [$[0] * .72, $[1] * .72 + 2.6]) : (_ = [2.1 + Math.sin((e.limpP || 0) * .7) * .7, -2 + Math.cos((e.limpP || 0) * .5) * .5], $ = [$[0] * .78, $[1] * .78 + 2.2]));
      // [v33] 붙잡힌 자 전용 포즈 —
      //  grabbed(버티는 중): 양팔을 위로 뻗어 붙잡은 손을 뿌리치듯 휘젓는다
      //  held30(굴복·인질): 팔이 힘 빠진 채 늘어지고 미세한 떨림만 남는다
      if (e.grabbed && e.punchT < 0) {
        const fl32 = tl * 13 + (e.phase || 0) * 7;
        _ = [3.4 + Math.sin(fl32) * 3.6, -8.6 + Math.cos(fl32 * 1.3) * 2.4], $ = [-2.4 + Math.cos(fl32 * .9) * 3.4, -8.2 + Math.sin(fl32 * 1.1) * 2.6]
      } else if (e.held30 && e.punchT < 0 && e.swingT < 0 && !L) {
        const tr32 = Math.sin(tl * 21 + (e.phase || 0)) * .45;
        _ = [1.6 + tr32, 5.4], $ = [-2 + tr32, 5.8]
      }
      // [v30.3] 누군가를 붙잡거나 업었을 때 — 기본 팔 스윙을 대체해 양팔이 대상을 향해
      // 뻗어 잡은 모양이 된다(별도의 팔을 추가로 그리지 않아 팔 4개처럼 보이지 않는다).
      // 대상의 월드 좌표를 이 몸의 로컬 좌표로 변환해 팔 끝점으로 쓴다.
      // [v33] 붙잡은 대상 전용 공격 모션 — 타격 동작(주먹·칼) 중엔 팔이 대상 몸통 깊이
      // 찌르듯 들어갔다 나오고(sin 관통 깊이), 총을 들면 팔 끝이 대상 머리 옆으로 올라가
      // 인질 처형 자세가 된다. 시체를 끌 때는 뒤쪽 소매를 움켜쥔 팔이 그대로 유지된다.
      if (e === Ua && !L) {
        const h30 = (Ua.grab && Ua.grab.tgt && !Ua.grab.tgt.dead ? Ua.grab.tgt : null) || (Ua.drag && (Ua.drag.p && !Ua.drag.p.dead ? Ua.drag.p : null) || (Ua.drag && Ua.drag.c || null));
        if (h30) {
          const ph32 = e.punchT >= 0 ? l(e.punchT, 0, 1) : e.swingT >= 0 ? l(e.swingT, 0, 1) : -1,
            dep32 = ph32 >= 0 ? .62 + .6 * Math.sin(Math.min(1, ph32 / .42) * Math.PI) : .62,
            gun32 = "gun" === F && e.punchT < 0 && e.swingT < 0,
            px32 = gun32 ? h30.x + Math.cos(h30.ang + 1.5) * 6 : h30.x,
            py32 = gun32 ? h30.y - 12 + Math.sin(h30.ang + 1.5) * 4 : h30.y,
            th30 = e.tAng + k,
            hx30 = px32 - e.x - (W + b * a + g * A),
            hy30 = py32 - e.y - (I + m * a + p * A),
            lx30 = (hx30 * Math.cos(th30) + hy30 * Math.sin(th30)) / a,
            ly30 = (-hx30 * Math.sin(th30) + hy30 * Math.cos(th30)) / a;
          // [v39] 제압·실기·시체 끌기의 '당기는 팔' — 양팔이 교대로 뒤로 끌어당긴다
          const pull39 = armPull39(e, lx30, ly30, dep32);
          _ = pull39[0], $ = pull39[1]
        }
      }
      // [v39] 환자 이송 대원 — 들것 손잡이를 잡고 있는 팔(#6)
      if (hd39 && e !== Ua) {
        const hld39 = stretcherHold39(e);
        if (hld39) {
          const lft39 = reachLocal39(e, k, W + b * a + g * A, I + m * a + p * A, a, hld39.l[0], hld39.l[1]),
            rgt39 = reachLocal39(e, k, W + b * a + g * A, I + m * a + p * A, a, hld39.r[0], hld39.r[1]);
          // [v40] 팔 길이 상한 — 손잡이/환자가 멀어 팔이 최대로 뻗어 '괴상하게 늘어나' 보이던
          // 문제 방지: 어깨에서 15px를 넘으면 그 방향으로 당겨 팔을 접는다(사용자 보고).
          // [v44] 24→15 — 보조 대원이 들것 반대편을 잡을 때 팔이 길게 뻗던 것 완화.
          const shX40 = -.5 - .6 * C,
            cl40 = (px, py, sy) => {
              const dx = px - shX40, dy = py - sy, rr = Math.hypot(dx, dy) || 1, mx = 15;
              return rr > mx ? [shX40 + dx / rr * mx, sy + dy / rr * mx] : [px, py]
            };
          _ = cl40(lft39[0], lft39[1], -7.8), $ = cl40(rgt39[0], rgt39[1], 7.8)
        }
      }
    }
    // [v39] 피격 흠칫·경련 — 팔을 움찔 움켜쥐고, 경련 시 바깥으로 흐트린다
    if (fx39.fl > 0 || fx39.sp > 0) {
      const g39 = 1 - .3 * fx39.fl;
      _ = [_[0] * g39 - 1.6 * fx39.sp, _[1] * g39 + 3.6 * fx39.sp], $ = [$[0] * g39 - 1.6 * fx39.sp, $[1] * g39 - 3.6 * fx39.sp]
    }
    const X = -.5 - .6 * C;
    // [v44] 민소매(탱크톱) — 팔을 셔츠 밖으로 빼고 피부색으로 그린다.
    // 팔 색을 옷 색으로 쓰면 소매 없는 옷이어도 팔이 옷에 묻힌 것처럼 보였음(사용자 요청).
    const armCol = x.sleeveless ? (x.skin || "#e6b892") : x.uni,
      armOff = x.sleeveless ? 11 : 7.8;
    B._skin = x.skin, B.fillStyle = armCol;
    // [v27b] 부상자는 팔 자연 스윙(Y) 대신 IK 팔을 쓴다 — 감싸는 손이 보이도록
    // [v39] hd39(붙잡기·실기·이송)도 같은 이유로 IK 팔을 쓴다
    const Y = "none" === F && e.punchT < 0 && !K && !Ye[e.state] && !E && !(il && !L) && !hd39,
      J = Y ? l((s - .04) / .4, 0, 1) : 1;
    let Q, tt;
    if (void 0 === e.relaxVis && (e.relaxVis = J), e.relaxVis += (J - e.relaxVis) * Math.min(1, ta * (J > e.relaxVis ? 8 : 2.6)), Y) {
      const t = y,
        a = l(i / 140, 0, 1),
        n = (.3 + .2 * a + .05 * t + .08 * d) * s,
        r = Math.cos(c),
        f = e => {
          const l = .5 + .5 * e * Math.cos(c - .7);
          return s * o(.2 + .1 * a + (.2 + .15 * a) * l, 1.25 + .3 * l + .1 * d, t)
        };
      tt = aa(X, armOff, n * r, f(1), 1, armCol, s, x.ss, t, e.relaxVis), Q = aa(X, -armOff, -n * r, f(-1), -1, armCol, s, x.ss, t, e.relaxVis)
    } else B.fillStyle = armCol, Q = la(X, -armOff, _[0], _[1], -1), tt = la(X, armOff, $[0], $[1], 1);
    if ("gun" === F && P > .4 && P < 1 && !x.noReload && (B.save(), B.translate(Q[0], Q[1]), B.rotate(o(-.2, N, n((P - .55) / .35))), B.fillStyle = Be, f(B, -1, -1.6, 8, 3.2, 1), B.fill(), B.restore()), ("melee" === F || "throw" === F) && (B.save(), B.translate(Z ? Z.w[0] : tt[0], Z ? Z.w[1] : tt[1]), B.rotate(U), na(e.weap, 0), B.restore()), "gun" === F) oa(tt[0], tt[1], Z ? Z.a : N), oa(Q[0], Q[1], Z ? o(.5 * O + .1, N - .12, n(Z.p)) : P >= 0 && !x.noReload ? N - .4 : N - .12);
    else if ("melee" === F || "throw" === F) oa(tt[0], tt[1], U), oa(Q[0], Q[1], "bat" === e.weap ? U + .05 : Q[2]);
    else if (!Y) {
      const t = O;
      oa(tt[0], tt[1], e.punchT >= 0 && e.punchAlt ? t : .75 * O + .3), oa(Q[0], Q[1], e.punchT >= 0 && !e.punchAlt ? t : .75 * O - .3)
    }
    if ("gun" === F && (B.save(), Z ? (B.translate(Z.w[0], Z.w[1]), B.rotate(Z.a)) : (B.translate(q[0], q[1] + G), B.rotate(N), B.translate(j, 0)), B.scale(.9, .9), na(e.weap, void 0 !== e.slide ? e.slide : 0), B.restore(), Z || P >= 0 && !x.noReload || (B.fillStyle = x.skin, B.save(), B.translate(q[0], q[1] + G), B.rotate(N), B.translate(j, 0), B.scale(.9, .9), f(B, .5, -4.1, 6, 1.8, .9), B.fill(), B.restore())), "cop" === e.kind && e.sidearm && e.weap !== e.sidearm) {
      const t = .45 * O,
        a = Ze(6.6, 10.2, t);
      B.save(), B.translate(a[0], a[1]), B.rotate(t + .5), "baton" === e.sidearm ? (B.fillStyle = "#1c1e22", f(B, -4.5, -1.2, 5.5, 2.4, 1.2), B.fill(), B.fillStyle = "#2e3138", f(B, .5, -1.6, 8.5, 3.2, 1.6), B.fill()) : (B.fillStyle = "#1c1e22", f(B, -4.5, -1.4, 10.5, 2.8, 1.3), B.fill()), B.restore()
    }
    if ("cop" === e.kind && e.hasTaser && "taser" !== e.weap) {
      const t = .45 * O,
        e = Ze(-6, 10.4, t);
      B.save(), B.translate(e[0], e[1]), B.rotate(t + .5), B.fillStyle = "#23262c", f(B, -3.6, -2.8, 8.4, 5.6, 1.8), B.fill(), B.fillStyle = "#f2d23c", f(B, -2.2, -1.8, 5.8, 3.6, 1.4), B.fill(), B.restore()
    }
    "musician" === e.behavior && (B.save(), B.translate(.5 * q[0] + 1, .5 * q[1]), B.rotate(O + .7), B.fillStyle = "#8a5a2a", B.beginPath(), B.ellipse(6, 0, 9, 6.5, 0, 0, t), B.fill(), B.fillStyle = "#5a3a18", B.beginPath(), B.ellipse(6, 0, 3.6, 3, 0, 0, t), B.fill(), B.strokeStyle = "#3a2a14", B.lineWidth = 1.6, B.beginPath(), B.moveTo(1, -5), B.lineTo(14, 4.5), B.stroke(), B.restore()), // [r9] 목격 즉시 전원이 폰을 꺼내던 부자연스러움 — 신고를 하기로 한 사람만, 그도 신고 임박(reportT<1.1)때부터 폰을 꺼낸다
              ("reporting" === e.state || e.medCallT > 0 || e.threatByP && !e.reported && !e.dead && (void 0 === e.reportT || e.reportT < 1.1)) && (B.save(), B.translate(7.4, -7.2), B.rotate(-.55), B.fillStyle = "#15171b", f(B, -2.6, -4.6, 5.2, 9.2, 1.4), B.fill(), B.fillStyle = "rgba(130,175,225,.85)", B.fillRect(-1.8, -3.6, 3.6, 7.2), B.restore());
    const et = 1.2 + 3.4 * h - 1.6 * e.rec,
      at = O,
      lt = u - 2.4,
      ot = D[0] * lt + Math.cos(at) * et,
      nt = D[1] * lt + Math.sin(at) * et + .6 * Math.sin(c) * s * z;
    if (B.save(), B.translate(ot, nt), B.rotate(.95 * O), B.scale(.7, .7), "civ" === e.kind && 1 === x.hs && (B.fillStyle = x.hair, B.beginPath(), B.ellipse(-4.4, 0, 6.4, 8.6, 0, 0, t), B.fill()), "civ" === e.kind && 2 === x.hs && (B.fillStyle = x.hair, B.beginPath(), B.arc(-9.4, 0, 3.8, 0, t), B.fill()), "civ" === e.kind && 3 === x.hs) {
      B.fillStyle = x.hair, B.beginPath(), B.ellipse(-4.8, 0, 7.6, 9.4, 0, 0, t), B.fill();
      for (const e of [-6.4, 0, 6.4]) B.beginPath(), B.arc(-8.2, e, 3.6, 0, t), B.fill();
      B.beginPath(), B.arc(-4.6, -8.4, 3.2, 0, t), B.arc(-4.6, 8.4, 3.2, 0, t), B.fill()
    }
    B.fillStyle = x.skin;
    for (const e of [-1, 1]) B.beginPath(), B.ellipse(1.4, 7.5 * e, 1.5, 2, 0, 0, t), B.fill();
    if (B.fill(Ne), 4 !== x.hs ? (B.fillStyle = x.hair, B.fill($e)) : (B.fillStyle = "rgba(255,255,255,0.14)", B.beginPath(), B.ellipse(-2.4, -2.4, 5.4, 3, -.5, 0, t), B.fill()), B.fillStyle = "rgba(255,255,255,0.09)", B.beginPath(), B.ellipse(-3.2, -2.6, 4.4, 2.2, -.5, 0, t), B.fill(), x.gl && ("civ" === e.kind || "gunsmith" === e.role)) {
      B.strokeStyle = x.gl, B.fillStyle = "rgba(190,215,235,0.32)", B.lineWidth = 1.1;
      for (const e of [-3.1, 3.1]) B.beginPath(), B.arc(4.6, e, 2.5, 0, t), B.fill(), B.stroke();
      B.beginPath(), B.moveTo(4.6, -.7), B.lineTo(4.6, .7), B.stroke(), B.beginPath(), B.moveTo(2.2, -3.1), B.lineTo(-2.4, -4.6), B.moveTo(2.2, 3.1), B.lineTo(-2.4, 4.6), B.stroke()
    }
    if ("cap" === x.hat) B.fillStyle = x.hatCol || "#2a3d66", B.beginPath(), B.moveTo(0, 0), B.arc(0, 0, 11.4, .58 * Math.PI, 1.42 * Math.PI), B.closePath(), B.fill(), B.fillRect(-13.5, -3.2, 5, 6.4);
    else if ("helmet" === x.hat) B.fillStyle = "#191c22", B.beginPath(), B.arc(-.6, 0, 10.6, 0, t), B.fill(), B.fillStyle = "#2e333c", B.beginPath(), B.arc(-.6, 0, 10.6, .6 * Math.PI, 1.4 * Math.PI), B.fill(), B.fillStyle = "#11141a", B.fillRect(2.2, -8.4, 4.4, 16.8);
    else if ("beanie" === x.hat) B.fillStyle = x.hatCol || "#8a3a30", B.beginPath(), B.arc(-.8, 0, 11.2, 0, t), B.fill(), B.fillStyle = Je(x.hatCol || "#8a3a30", .72), f(B, -13.6, -6.2, 5.6, 12.4, 2.4), B.fill(), B.strokeStyle = "rgba(0,0,0,0.16)", B.lineWidth = 1, B.beginPath(), B.moveTo(-9.4, -7.4), B.lineTo(5.4, -5.8), B.moveTo(-9.6, 0), B.lineTo(6, 0), B.moveTo(-9.4, 7.4), B.lineTo(5.4, 5.8), B.stroke();
    else if ("brim" === x.hat) B.fillStyle = Je(x.hatCol || "#5a5a66", .85), B.beginPath(), B.ellipse(-1.2, 0, 14.6, 12.8, 0, 0, t), B.fill(), B.fillStyle = x.hatCol || "#5a5a66", B.beginPath(), B.ellipse(-1.2, 0, 8.8, 7.6, 0, 0, t), B.fill(), B.strokeStyle = "rgba(0,0,0,0.28)", B.lineWidth = 1.4, B.beginPath(), B.ellipse(-1.2, 0, 10.6, 9.4, 0, 0, t), B.stroke();
    else if ("bandana" === x.hat) {
      B.fillStyle = x.hatCol || "#8a3a30", B.beginPath(), B.moveTo(-1, 0), B.arc(-1, 0, 10.6, .62 * Math.PI, 1.38 * Math.PI), B.closePath(), B.fill(), B.beginPath(), B.arc(-11.8, -3.6, 2.6, 0, t), B.arc(-12.6, 1.6, 2.6, 0, t), B.fill(), B.fillStyle = "rgba(255,255,255,0.5)";
      for (const e of [-5, 0, 5])
        for (const a of [-4.5, -8.5]) B.beginPath(), B.arc(a, e, 1, 0, t), B.fill()
    } else "headband" === x.hat && (B.fillStyle = x.hatCol || "#c23a30", B.save(), B.rotate(-.08), f(B, -8.2, -10.4, 4.6, 20.8, 2.2), B.fill(), B.restore(), B.fillStyle = "rgba(255,255,255,0.28)", B.fillRect(-7.6, -10, 1.6, 20));
    B.restore(), B.restore()
  }

  function sa(e, a, l, o, n, i, r, s, c, fl) {
    const h = void 0 === i ? .5 : i,
      y = void 0 === c ? h < .5 ? 0 : 1 : c,
      d = 1 !== y && 5 !== y;
    let x = .5 + 7.3 * h % 1 * .9,
      g = .5 + 13.7 * h % 1 * .9,
      p = .08 + 5.1 * h % 1 * .22,
      u = .35 * (3.3 * h % 1 - .5),
      b = !1;
    2 === y && (p *= 2.1, u += .5, x *= .4, g *= .35), 3 === y && (b = !0, g = .12, p *= .7, u += .12),
    // [v39] 시체 포즈 2종 추가(#3) — 4: 옆으로 뒤튼 자세(다리 옆으로 몰고 한 팔은 가슴 위로)
    //                              5: 뻗쳐 쓰러진 자세(사지가 벌어진 얼굴 보기 자세)
    4 === y && (u += 1.15, p *= .35, x = 1.05, g = .45, b = !0),
    5 === y && (p *= 1.5, u -= .35, x = 1.22, g = 1.2),
    B.save(), B.globalAlpha = r, B.translate(e, a), B.rotate(l), B.scale(.64 * n, .64 * n), B.fillStyle = "rgba(0,0,0,0.16)", B.beginPath(), B.ellipse(-1, .5, 24, 13.5, 0, 0, t), B.fill();
    const m = o.pant || o.uni;
    for (const t of [-1, 1]) {
      // [v30.1] 다리 기저각 클램프 — 포즈2(큰 다리 벌림)에서 각도가 2π 쪽으로 넘가며
      // 다리가 몸 앞쪽(머리 방향)으로 젖혀져 '다리가 머리 위로 올라간' 것처럼 보이던 것 수정
      let e = Math.PI + t * p + u * (t > 0 ? 1 : -.5);
      e = Math.PI + Math.max(-1.25, Math.min(1.25, e - Math.PI));
      const a = -8,
        l = 4.2 * t,
        n = a + 8 * Math.cos(e),
        i = l + 8 * Math.sin(e) + 3 * u,
        r = n + 7 * Math.cos(e + .6 * u),
        s = i + 7 * Math.sin(e + .6 * u);
      B.strokeStyle = m, B.lineCap = "round", B.lineJoin = "round", B.lineWidth = 6.2, B.beginPath(), B.moveTo(a, l), B.lineTo(n, i), B.stroke(), B.lineWidth = 5.6, B.beginPath(), B.moveTo(n, i), B.lineTo(r, s), B.stroke(), B.fillStyle = o.shoe || "#2a2420", B.save(), B.translate(r, s), B.rotate(e), f(B, -1.5, -3, 7, 6, 2.6), B.fill(), B.restore()
    }
    o.bag && (B.fillStyle = o.bagCol || "#58684c", B.save(), B.translate(1, 0), B.rotate(.12), f(B, -5, -9, 10, 18, 3), B.fill(), B.restore());
    for (const e of [-1, 1]) {
      const a = e > 0 ? x : g,
        l = [7, 10.5 * e];
      let n, i;
      if (b && e > 0) {
        n = [2.5, 5.2], i = [-2.5, -.5];
        var v = Math.atan2(i[1] - n[1], i[0] - n[0])
      } else if (fl && fl.drag && e < 0) {
        // [v39] 끌리는 팔(#8) — 플레이어가 있는 쪽(-y)으로 팔이 쭉 뻗어 소매를 잡힌다
        n = [5.5, 10.5 * e - 4.5], i = [3.2, 10.5 * e - 11.5];
        v = Math.atan2(i[1] - n[1], i[0] - n[0])
      } else {
        const t = e * (Math.PI / 2 - .15 + .55 * (a - .9)) + 0 * (e > 0 ? .3 : -.3);
        n = [l[0] + 9.5 * Math.cos(t) + 1.5 * (a - .9), l[1] + 9.5 * Math.sin(t)], v = t + e * (.35 + (11.1 * h + (e > 0 ? 0 : .5)) % 1 * .5), i = [n[0] + 8.5 * Math.cos(v), n[1] + 8.5 * Math.sin(v)]
      }
      B.strokeStyle = o.uni, B.lineCap = "round", B.lineWidth = 5.4, B.beginPath(), B.moveTo(l[0], l[1]), B.lineTo(n[0], n[1]), B.stroke(), B.lineWidth = 4.8, B.beginPath(), B.moveTo(n[0], n[1]), B.lineTo(i[0], i[1]), B.stroke(), B.fillStyle = o.skin, B.beginPath(), B.arc(i[0] + 1.2 * Math.cos(v), i[1] + 1.2 * Math.sin(v), 2.6, 0, t), B.fill()
    }
    B.fillStyle = o.uni, B.beginPath(), B.moveTo(10, -11.5), B.quadraticCurveTo(12, 0, 10, 11.5), B.lineTo(-6, 8.6), B.quadraticCurveTo(-9, 0, -6, -8.6), B.closePath(), B.fill(), B.fillStyle = "rgba(0,0,0,0.12)", B.fillRect(-8, -9, 4, 18), o.trim && (B.fillStyle = o.trim, B.fillRect(7.6, -11, 2.2, 22)), B.save(), B.translate(16.5, 0), B.scale(.72, .72), B.fillStyle = o.skin;
    for (const e of [-1, 1]) B.beginPath(), B.ellipse(-1, 7.8 * e, 1.6, 2.2, 0, 0, t), B.fill();
    B.beginPath(), B.ellipse(0, 0, 9, 8.2, 0, 0, t), B.fill(), B.fillStyle = o.hair, d ? (B.beginPath(), B.ellipse(-1.6, 0, 8, 8.4, 0, .62 * Math.PI, 1.38 * Math.PI, !0), B.closePath(), B.fill(), B.beginPath(), B.ellipse(-1.2, 0, 8.4, 8.6, 0, .5 * Math.PI, 1.5 * Math.PI), B.fill()) : (B.beginPath(), B.ellipse(0, 0, 9.2, 8.4, 0, 0, t), B.fill()), "cap" !== o.hat && "helmet" !== o.hat || (B.fillStyle = "helmet" === o.hat ? "#191c22" : o.hatCol || "#2a3d66", B.beginPath(), B.ellipse(-.6, 0, 8.8, 8.4, 0, .55 * Math.PI, 1.45 * Math.PI, !0), B.closePath(), B.fill(), B.beginPath(), B.ellipse(-.6, 0, 9.4, 8.8, 0, 0, t), B.fill()), B.restore(),
    // [v39] 시체 정교화(#3) — 옷에 묻은 피·상처 자국. fa()가 건넨 blood 플래그가 있을 때만 그린다
    fl && fl.blood > 0 ? (B.fillStyle = "rgba(96,18,14," + (.6 * fl.blood).toFixed(3) + ")", B.beginPath(), B.ellipse(1.4 + (h - .5) * 7, -2.6 + (h - .5) * 7, 3.4 * fl.blood, 2.3 * fl.blood, h * 3, 0, t), B.fill(), B.beginPath(), B.ellipse(6.6, 5.4, 2.1 * fl.blood, 1.5 * fl.blood, .6, 0, t), B.fill(), B.beginPath(), B.ellipse(13.4, -3.6, 2.5 * fl.blood, 1.7 * fl.blood, -.4, 0, t), B.fill(), B.fillStyle = "rgba(24,18,18,.55)", B.fillRect(-2.4, -.8, 5.6, 1.3)) : 0,
    B.restore(), B.globalAlpha = 1
  }

  // [v39] 인자명을 c39로 바꿨다 — 기존엔 인자 t가 상수 t(2π)를 가려
  // B.ellipse(..., 0, 0, t)의 endAngle에 시체 객체가 들어가 NaN이 되어
  // 핏 웅덩이가 전혀 그려지지 않았다(시체 퀄리티 개선의 핵심 결함 #3).
  function fa(c39) {
    const e = c39.t > 17 ? Math.max(0, 1 - (c39.t - 17) / 3) : 1;
    if (e <= 0) return;
    // [v29] 시체 정교화(#11) — 자국 혈흔 웅덩이(2.6초 성장)·위성 혈점·시체마다 다른 방향
    const gp = Math.min(1, c39.t / 2.6);
    if (gp > .05) {
      const wob = 8.5 + 9.5 * gp, sk = c39.seed;
      B.save(), B.translate(c39.x, c39.y), B.rotate(c39.ang + (sk - .5) * .5);
      // [v39] 웅덩이 가장자리를 겹친 타원으로 — 둥글기만 하던 형태를 거칠게 만든다
      B.fillStyle = "rgba(110,20,14," + (.42 * gp * e).toFixed(3) + ")", B.beginPath(), B.ellipse(1.5 + (sk - .5) * 5, (sk - .5) * 6, wob, wob * .62, 0, 0, t), B.fill();
      B.fillStyle = "rgba(104,18,13," + (.3 * gp * e).toFixed(3) + ")", B.beginPath(), B.ellipse(-wob * .5 + (sk - .5) * 7, wob * .3 + (sk - .5) * 4, wob * .74, wob * .5, .7, 0, t), B.fill();
      // [v39] 쓰러진 방향으로 번진 자국 — 시체가 쓰러지며 흘린 자국의 방향감
      B.fillStyle = "rgba(88,14,10," + (.3 * gp * e).toFixed(3) + ")", B.beginPath(), B.ellipse(-wob * 1.2, (sk - .5) * 9, wob * .95, wob * .34, .3 + (sk - .5) * .5, 0, t), B.fill();
      B.fillStyle = "rgba(88,14,10," + (.34 * gp * e).toFixed(3) + ")", B.beginPath(), B.ellipse(-wob * .45, (sk - .5) * 9, wob * .5, wob * .3, .5, 0, t), B.fill();
      for (let bi = 0; bi < 3; bi++) {
        const ba = sk * 9.7 + bi * 2.1, br = 1.3 + (bi * sk % 1) * 1.8;
        B.fillStyle = "rgba(96,16,12," + (.3 * gp * e).toFixed(3) + ")", B.beginPath(), B.ellipse(Math.cos(ba) * (wob + 5), Math.sin(ba) * (wob * .6 + 4), br * 1.5, br, ba, 0, t), B.fill()
      }
      // [v39] 갓 흘린 신선한 방울 — 직후 몇 초 동안만 반짝 빛나는 듯하게
      if (c39.t < 7) {
        const fr = Math.max(0, 1 - c39.t / 7);
        B.fillStyle = "rgba(150,34,26," + (.5 * fr * e).toFixed(3) + ")";
        for (let bi = 0; bi < 2; bi++) B.beginPath(), B.ellipse(4 + bi * 6 - sk * 5, -4 + bi * 7, 1.6 + bi * .7, 1.1 + bi * .4, .4, 0, t), B.fill()
      }
      B.restore()
    }
    sa(c39.x, c39.y, c39.ang, c39.pal, c39.cs || .68, c39.seed, e, c39.cop, c39.pose, corpseFlags39(c39))
  }

  // [v29] 쓰러짐 전용 모션(#12) — 죽음 즉시 시체가 아니라 서 있는 몸이 무너지는
  // 0.55초 연출 후 시체로 전환된다. 다운(downT) 진입/기상에도 같은 모션을 쓴다.
  const fallers = [];
  function spawnFaller(t) {
    // [v30.2] 쓰러짐 연출 제거(사용자 요청) — 함수를 '즉시 시체 생성'으로 대체한다.
    // 기존엔 0.55초 붕괴 연출 뒤 faller 틱이 시체를 만들었는데, 연출을 빼면서
    // 시체 생성 경로도 같이 사라지는 문제를 여기서 원복 해결한다.
    void 0 === t.seed && (t.seed = Math.random());
    w.push({
      x: t.x,
      y: t.y,
      ang: t.ang + (t.seed - .5) * .5,
      pal: t.pal,
      cs: t.cs || .68,
      t: 0,
      seed: t.seed,
      cop: "cop" === t.kind,
      // [v39] 시체 외형 다양화(#3) — 포즈 6종(0~5)
      pose: a(0, 5)
    })
  }
  function drawFall(e2) {
    const p2 = n(l(e2.k / .55, 0, 1)),
      P2 = e2.pal;
    B.save(), B.translate(e2.x, e2.y), B.rotate(e2.ang + (1 - p2) * .5 * (e2.seed < .5 ? -1 : 1));
    // [v30.1] 쓰러짐 모션 리뉴얼 — 기존은 몸이 4px→17px로 뻐그듯 늘어나는 막대 그래프처럼
    // 보였다. 3단으로 연출한다: ①무릎 꺾이며 앞/뒤 기울기(0~30%) ②몸통이 길이 방향으로
    // 눕고 다리가 무릎부터 접힘(30~75%, 시드로 좌우 비대칭) ③착지 후 미세 진정(75~100%).
    const sway = e2.seed < .5 ? -1 : 1,
      fold = n(l((e2.k - .16) / .3, 0, 1)),      // 다리 접힘 진행
      settle = n(l((e2.k - .42) / .13, 0, 1));   // 착지 이후 흔들림 잡기
    const bl = 4 + 13 * p2,
      ash = (1 - settle) * 2.2 * Math.sin(38 * tl),
      sink = 1.6 * p2;
    B.translate(-sway * 2.4 * p2, sink);
    B.lineCap = "round";
    // 다리 — 무릎 관절이 있는 2분절로 접힌다(시드에 따라 한쪽이 더 일찍 접힘)
    B.strokeStyle = P2.pant || P2.uni, B.lineWidth = 5.2;
    for (const s2 of [-1, 1]) {
      const dk2 = e2.seed * 7.3 % 1,
        fk = l(fold * (1.25 - .5 * dk2 * s2), 0, 1),
        hip = -3 + 1.6 * p2,
        kneeA = Math.PI - s2 * (.28 + .5 * dk2) * (1 - fk) - fk * .5,
        kx = hip + 6.5 * Math.cos(kneeA) * (1 - .35 * fk),
        ky = s2 * (3.4 - 1.1 * fk) + 6.5 * Math.sin(kneeA) * .55,
        fx = kx + 5.5 * Math.cos(kneeA + s2 * 1.9 * (1 - fk) + fk * s2 * .7),
        fy = ky + 5.5 * Math.sin(kneeA + s2 * 1.9 * (1 - fk) + fk * s2 * .7);
      B.beginPath(), B.moveTo(hip, s2 * 3.4), B.lineTo(kx, ky), B.stroke();
      B.beginPath(), B.moveTo(kx, ky), B.lineTo(fx, fy), B.stroke();
      B.fillStyle = P2.shoe || "#2a2420", B.save(), B.translate(fx, fy), B.rotate(kneeA), f(B, -1.5, -2.6, 6, 5.2, 2.2), B.fill(), B.restore()
    }
    // 몸통 — 기울어지며 길어진다(꺾이는 허리 곡선)
    B.strokeStyle = P2.uni, B.lineWidth = 8.4;
    B.beginPath(), B.moveTo(-2, sway * 1.2 * (1 - p2)), B.quadraticCurveTo(bl * .25, sway * 2.2 * (1 - p2) + ash * .4, bl * .55, 0), B.stroke();
    // 팔 — 앞으로 흩어짐(떨림은 착지 전까지)
    const aw = 5 + 7 * p2;
    B.lineWidth = 4.4;
    B.beginPath(), B.moveTo(bl * .3, -3), B.lineTo(bl * .3 + aw * .8, -aw - ash), B.stroke();
    B.beginPath(), B.moveTo(bl * .3, 3), B.lineTo(bl * .3 + aw * .5, aw + ash), B.stroke();
    // 머리 — 착지 시 살짝 끌려 내려온다
    B.fillStyle = P2.skin, B.beginPath(), B.arc(bl - 1.5 * settle, ash * .3, 4.4, 0, t), B.fill(), B.fillStyle = P2.hair, B.beginPath(), B.arc(bl - 1.2 - 1.5 * settle, 0, 3.6, 0, t), B.fill();
    B.restore()
  }

  function ca(t) {
    if (!t.bubble || t.bubbleT <= 0) return;
    const e = Math.min(1, t.bubbleT / .3);
    B.save(), B.globalAlpha = e, B.font = 'bold 10px "Noto Sans KR","Malgun Gothic","Apple SD Gothic Neo",sans-serif';
    const a = B.measureText(t.bubble).width + 10,
      l = t.x,
      o = t.y - 26;
    B.fillStyle = "rgba(255,255,255,.94)", B.strokeStyle = t.bubbleCol || "#141414", B.lineWidth = 1.4, f(B, l - a / 2, o - 9, a, 17, 8), B.fill(), B.stroke(), B.beginPath(), B.moveTo(l - 3, o + 8), B.lineTo(l + 4, o + 8), B.lineTo(l + 1, o + 13), B.closePath(), B.fillStyle = "rgba(255,255,255,.94)", B.fill(), B.fillStyle = "#141414", B.textAlign = "center", B.textBaseline = "middle", B.fillText(t.bubble, l, o), B.restore(), B.textAlign = "left", B.textBaseline = "alphabetic"
  }

  function ha(t, e, a) {
    const o = o => {
      if (t === Ua && Ua.sitting && o.prop && o.prop === Ua.sitting) return;
      const n = l(t.x, o.x, o.x + o.w),
        i = l(t.y, o.y, o.y + o.h),
        r = t.x - n,
        s = t.y - i,
        f = r * r + s * s;
      if (!(f >= e * e))
        if (f > 1e-6) {
          const l = Math.sqrt(f),
            o = r / l,
            c = s / l;
          t.x = n + o * e, t.y = i + c * e;
          const h = t.vx * o + t.vy * c;
          h < 0 && (t.vx -= (1 + a) * h * o, t.vy -= (1 + a) * h * c)
        } else {
          const l = t.x - o.x,
            n = o.x + o.w - t.x,
            i = t.y - o.y,
            r = o.y + o.h - t.y,
            s = Math.min(l, n, i, r);
          s === l ? (t.x = o.x - e, t.vx = -Math.abs(t.vx) * a) : s === n ? (t.x = o.x + o.w + e, t.vx = Math.abs(t.vx) * a) : s === i ? (t.y = o.y - e, t.vy = -Math.abs(t.vy) * a) : (t.y = o.y + o.h + e, t.vy = Math.abs(t.vy) * a)
        }
    };
    for (let t = 0; t < 2; t++) {
      for (const t of Z) o(t);
      for (const t of rt) t.open < .62 && o(t)
    }
  }

  function ya(t, e, a, l, o) {
    let n = 0,
      i = 1,
      r = 0,
      s = 0;
    if (0 === a) {
      if (t < o.x || t > o.x + o.w) return null
    } else {
      let e = (o.x - t) / a,
        l = (o.x + o.w - t) / a,
        f = -1;
      if (e > l) {
        const t = e;
        e = l, l = t, f = 1
      }
      if (e > n && (n = e, r = f, s = 0), l < i && (i = l), n > i) return null
    }
    if (0 === l) {
      if (e < o.y || e > o.y + o.h) return null
    } else {
      let t = (o.y - e) / l,
        a = (o.y + o.h - e) / l,
        f = -1;
      if (t > a) {
        const e = t;
        t = a, a = e, f = 1
      }
      if (t > n && (n = t, s = f, r = 0), a < i && (i = a), n > i) return null
    }
    return 0 === r && 0 === s ? null : {
      t: n,
      nx: r,
      ny: s
    }
  }
  let da = null;

  // [r9] 높이 체계 — 낮은 장애물(책상·의자·진열 유리 등)은 시선과 총알이 통과하고,
  // 벽·선반·자판기·기둥 같은 높은 장애물만 시선을 막는다. 이동 충돌은 기존대로 전부 막음.
  // [v32] shelf(매장 진열대) 추가 — 진열대는 허리 높이 가구다. 기존엔 고장애물로
  // 분류돼 시야·총알까지 완전 차단 → '진열대 뒤에 있는데 경찰이 못 보고 못 쏘고'
  // 우왕좌왕하던 문제의 직접 원인이었다(displaycase·rack은 원래 통과 대상).
  const LOWOB = new Set(["counter", "table", "desk", "waitrow", "chair", "stool", "sofa", "bench", "divider", "stanchion", "coffee", "bed", "displaycase", "produce", "trash", "pcdesk", "kitchen", "medeq", "belt", "carts", "gunwall", "rack", "target", "platform", "iv", "cooler", "curtain", "hatch", "trunk", "plant", "lamppost", "hydrant", "busstop", "bike", "numsign", "reg", "rug", "crate", "gurney", "wheelchair", "o2tank", "medbin", "xray", "shelf", "officeDesk47", "officeChair47", "meetingTable47", "hedge46", "planter46", "benchV46"]);

  function xa(t, e, a, l, v) {
    let o = null,
      n = 2;
    for (const i of Z) {
      // [v41] 강물은 이동만 막고 시선/총알은 통과시킨다(강 건너를 볼 수 있어야 함).
      if (i.water) continue;
      if (v && i.prop && LOWOB.has(i.prop.kind)) continue;
      const r = ya(t, e, a, l, i);
      r && r.t < n && (n = r.t, o = r, o.o = i)
    }
    for (const i of rt)
      if (i.open < .62) {
        const r = ya(t, e, a, l, i);
        r && r.t < n && (n = r.t, o = r, o.o = i)
      } for (const i of function() {
        let t = 0;
        for (const e of it) e.enter || t++;
        if (!da || da.length !== t) {
          da = [];
          for (const t of it) t.enter || da.push({
            x: t.x,
            y: t.y,
            w: t.w,
            h: t.h,
            mat: "concrete",
            wall: 1
          })
        }
        return da
      }()) {
      const r = ya(t, e, a, l, i);
      r && r.t < n && (n = r.t, o = r, o.o = i)
    }
    return o
  }

  function ga(t, e, a, l, s) {
    const o = a - t,
      n = l - e,
      i = Math.hypot(o, n);
    if (i < 1) return !0;
    // [v16] 근본 수정: ya()의 t는 세그먼트 상대 좌표(t∈[0,1])다.
    // 정규화된 방향을 넘기면 t 단위가 픽셀이 되어 슬랩 출구(i=1 클램프)와 어긋나
    // 1px 이내 벽만 감지 → 모든 벽 관통(v14~v15의 근본 버그).
    // 전체 delta를 그대로 넘겨야 세그먼트 구간의 벽을 정확히 잡는다.
    const r = xa(t, e, o, n, s);
    return !(r && r.t < 1)
  }
  // [v23] 너비 인지 직선 판정 — 중심선에 더해 좌우 ±10px 평행선 3줄을 검사한다.
  // 기존 ga()는 선 하나만 보기 때문에 '시야는 통과하지만 몸(반경 9px)이 모서리에
  // 걸리는' 직진을 골라 벽에 비끼다 끼임. 직선 이동 여부 판정에만 사용한다.
  function gaW(t, e, a, l) {
    const o = a - t,
      n = l - e,
      i = Math.hypot(o, n);
    if (i < 16) return ga(t, e, a, l);
    const px = -n / i * 10,
      py = o / i * 10;
    return ga(t + px, e + py, a + px, l + py) && ga(t - px, e - py, a - px, l - py) && ga(t, e, a, l)
  }
  // [v23] 이동 선택기 — 직선이 '몸 너비까지' 뚫려 있으면 직진(ao), 아니면 경로 탐색(loTo).
  // 조준선·추적 접근 등 직진 후보 판정에 쓴다. gaW가 막혀 있으면 loTo가 문 통과
  // 2단 동선과 A* 우회를 알아서 처리한다.
  function mvA(t, e, a, l, o, n) {
    return gaW(t.x, t.y, e, a) ? ao(t, e, a, l, o, n) : loTo(t, e, a, l, o)
  }