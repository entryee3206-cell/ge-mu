  // ===== [v28] 패치 보조 함수 ==============================================

  // clearAhead: 직진 폴백 전 '앞이 뚫려 있는지'를 그리드로 확인(26px/52px 두 점).
  // 뚫려 있을 때만 직진 폴백을 허용해 '벽에 붙어 비비기'를 뿌리에서 막는다.
  function clearAhead(t, dx, dy) {
    const d = Math.hypot(dx, dy) || 1;
    for (const sp of [26, 52]) {
      const cc = ye(t.x + dx / d * sp, t.y + dy / d * sp);
      if (oe[cc[1] * te + cc[0]]) return !1
    }
    return !0
  }

  // v28Stand: 직진 폴백이 막혔을 때의 '서서 대기'를 한 곳에 모은 헬퍼.
  //  - 0.6초: 유예(pFailT) 해제 - 다음 프레임 재탐색 시도(예산 게이트는 그대로 유지)
  //  - 2.5초: 군중 밀침 등으로 가구·벽 틈에 박혔을 수 있으므로 escDir 방향 1칸짜리
  //    임시 경로를 만들어 기존 끼임 복구 장치(stuck/언스틱/구출)를 그대로 가동한다.
  //    서 있는 상태에선 명령 속도가 0이라 끼임 판정이 안 켜지는 구멍을 막는 패치.
  function v28Stand(t, n, e, a) {
    V28n.stand++, t.standT = (t.standT || 0) + n;
    t.standT > .6 && (t.pFailT = 0);
    if (t.standT > 2.5 && !t.rescue) {
      t.standT = 0, t.pathTx = void 0, t.pathTy = void 0;
      // [v36] 대기 탈출 실패 누적 → 구출 슬립 — 대기 중엔 eo가 속도 0으로 호출되어
      // 끼임 감지·언스틱·구출 사다리 전체가 발화하지 않는다(파편 포켓 위 무한 대기의
      // 사각지대). 60px 탈출 다리 2회 실패 시 반경을 3칸씩 늘려가며 가장 가까운
      // 자유 칸으로 몸을 밀어낸다. 정상 재탐색 성공 시 단계는 리셋된다.
      if ((t.standEsc || 0) >= 2) {
        t.standEsc = 0;
        t.rescueDeep = Math.min(9, 3 * ((t.standDeep || 0) + 1));
        const rc = rescueTarget36(t);
        rc ? (V28n.rescue++, t.rescue = {
          x: rc[0] * Qt + 10,
          y: rc[1] * Qt + 10,
          T: .4
        }, t.standDeep = Math.min(4, (t.standDeep || 0) + 1), t.lastRescueT = tl) : t.standDeep = 0
      } else {
        t.standEsc = (t.standEsc || 0) + 1;
        const ed = escDir(t);
        t.path = [[t.x + Math.cos(ed) * 60, t.y + Math.sin(ed) * 60]]
      }
    }
    return eo(t, e, a, 0, n, 0), !1
  }

  // dust: 구출 슬립(충돌 무시 이동) 양 끝에 먼지를 터뜨려 '벽 관통 순간이동'을
  // '황급히 몸을 부르떼어 빼냄'으로 위장한다.
  function dust(x, y) {
    for (let k = 0; k < 7; k++) {
      const an = e(0, t),
        sp = e(20, 70);
      g.push({
        x: x,
        y: y,
        vx: Math.cos(an) * sp,
        vy: Math.sin(an) * sp,
        r: e(2, 4),
        gr: 9,
        life: .45,
        max: .45,
        a: .4,
        spr: "#c9c4b8",
        drag: 5,
        ph: e(0, t)
      })
    }
  }

  // mergeGaps: 구조물(벽) 사이 18px 미만 틈 — 몸 지름(반경 9px x 2)이 못 들어가
  // 물리적으로만 비끼는 틈 — 를 빌드 시점에 미리 메운다. 가구(.prop)는 런타임에
  // 파괴·제거되므로 제외하고 구조 rect만 병합한다(차량은 애초에 Z에 없음).
  function mergeGaps() {
    const GAP = 18;
    let n = 0;
    for (let i2 = 0; i2 < Z.length; i2++)
      for (let j2 = i2 + 1; j2 < Z.length; j2++) {
        const A = Z[i2],
          B = Z[j2];
        if (A.prop || B.prop) continue;
        // [v29] 서로 다른 건물(건물↔외부 포함) rect 병합 금지 — 기존엔 은행 상단 벽(12px)과
        // 15px 떨어진 인접 상가가 병합돼 은행 내부 전체를 덮는 거대 충돌 rect가 생겼고
        // 은행·차량판매점·식당·PC방·편의점이 문이 열려도 통과 불가였다(계측: 5개 건물
        // 문 reach 전부 실패). 같은 건물 내부의 18px 미만 틈 메우기는 유지.
        if ((A.bld || B.bld) && A.bld !== B.bld) continue;
        const ovX = Math.max(0, Math.min(A.x + A.w, B.x + B.w) - Math.max(A.x, B.x)),
          ovY = Math.max(0, Math.min(A.y + A.h, B.y + B.h) - Math.max(A.y, B.y)),
          gx = Math.max(A.x - (B.x + B.w), B.x - (A.x + A.w)),
          gy = Math.max(A.y - (B.y + B.h), B.y - (A.y + A.h));
        if (ovX > 0 && gy > 0 && gy < GAP || ovY > 0 && gx > 0 && gx < GAP) {
          const x0 = Math.min(A.x, B.x),
            y0 = Math.min(A.y, B.y),
            x1 = Math.max(A.x + A.w, B.x + B.w),
            y1 = Math.max(A.y + A.h, B.y + B.h);
          // A의 부가 필드(mat, wall 등)는 유지하고 기하만 확장
          Z[i2] = Object.assign({}, A, {
            x: x0,
            y: y0,
            w: x1 - x0,
            h: y1 - y0
          }), Z.splice(j2, 1), n++, j2--
        }
      }
    V28n.merged += n
  }

  function Y(t, e) {
    const a = [0];
    for (const e of t) a.push(e - _ - U, e + _ + U);
    a.push(e);
    const l = [];
    for (let t = 0; t < a.length; t += 2) a[t + 1] - a[t] > 40 && l.push([a[t], a[t + 1]]);
    return l
  }
  X(-V, -V, j + 2 * V, V, "concrete", {
    wall: 1
  }), X(-V, G, j + 2 * V, V, "concrete", {
    wall: 1
  }), X(-V, 0, V, G, "concrete", {
    wall: 1
  }), X(j, 0, V, G, "concrete", {
    wall: 1
  });
  const J = Y(N, j),
    Q = Y($, G),
    tt = [],
    et = [],
    at = [],
    lt = [];
  for (const t of N) tt.push({
    x: t - _,
    y: 0,
    w: 130,
    h: G
  });
  for (const t of $) tt.push({
    x: 0,
    y: t - _,
    w: j,
    h: 130
  });
  for (const t of $)
    for (const [e, a] of Y(N, j)) et.push({
      x: e,
      y: t - _ - U,
      w: a - e,
      h: U,
      curb: "b"
    }), et.push({
      x: e,
      y: t + _,
      w: a - e,
      h: U,
      curb: "t"
    });
  for (const t of N)
    for (const [e, a] of Y($, G)) et.push({
      x: t - _ - U,
      y: e,
      w: U,
      h: a - e,
      curb: "r"
    }), et.push({
      x: t + _,
      y: e,
      w: U,
      h: a - e,
      curb: "l"
    });
  const ot = [];
  for (const t of N)
    for (const [e, a] of Y($, G)) ot.push({
      x1: t - _ + 7,
      y1: e,
      x2: t - _ + 7,
      y2: a
    }), ot.push({
      x1: t + _ - 7,
      y1: e,
      x2: t + _ - 7,
      y2: a
    });
  for (const t of $)
    for (const [e, a] of Y(N, j)) ot.push({
      x1: e,
      y1: t - _ + 7,
      x2: a,
      y2: t - _ + 7
    }), ot.push({
      x1: e,
      y1: t + _ - 7,
      x2: a,
      y2: t + _ - 7
    });
  const nt = [];
  for (const t of N)
    for (const e of $) nt.push({
      x: t + 8,
      y: e - _ - 32,
      w: 51,
      h: 4
    }), nt.push({
      x: t - _ + 6,
      y: e + _ + 28,
      w: 51,
      h: 4
    }), nt.push({
      x: t + _ + 28,
      y: e + 8,
      w: 4,
      h: 51
    }), nt.push({
      x: t - _ - 32,
      y: e - _ + 6,
      w: 4,
      h: 51
    });
  for (const t of N)
    for (const [e, a] of Y($, G))
      for (let l = e + 30; l < a - 56; l += 58) at.push({
        x: t - 1.5,
        y: l,
        w: 3,
        h: 26
      });
  for (const t of $)
    for (const [e, a] of Y(N, j))
      for (let l = e + 30; l < a - 56; l += 58) at.push({
        x: l,
        y: t - 1.5,
        w: 26,
        h: 3
      });
  for (const t of N)
    for (const e of $)
      for (const a of [-1, 1]) lt.push({
        x: t - _ + 5,
        y: e + 71 * a,
        w: 120,
        h: 21,
        vert: !1
      }), lt.push({
        x: t + 71 * a,
        y: e - _ + 5,
        w: 21,
        h: 120,
        vert: !0
      });
  const it = [],
    rt = [];

  function st(t) {
    const e = Object.assign({
      enter: !1,
      floor: "#e5e2da",
      wallCol: "#26262c",
      roofCol: "#8a8a90",
      sign: "",
      signCol: "#333",
      T: 12
    }, t);
    if (e.wallRects = [], e.winPts = [], e.enter) {
      const a = e.T,
        l = t.doorW || 50,
        o = t.doorSide || "b",
        n = t.doorPos,
        i = (t, a, l, o) => {
          l > 0 && o > 0 && (e.wallRects.push({
            x: t,
            y: a,
            w: l,
            h: o
          }), X(t, a, l, o, "concrete", {
            bld: e
          }))
        };
      "b" === o ? (i(e.x, e.y, e.w, a), i(e.x, e.y + a, a, e.h - 2 * a), i(e.x + e.w - a, e.y + a, a, e.h - 2 * a), i(e.x, e.y + e.h - a, n - l / 2 - e.x, a), i(n + l / 2, e.y + e.h - a, e.x + e.w - (n + l / 2), a), e.doorRect = {
        x: n - l / 2,
        y: e.y + e.h - a,
        w: l,
        h: a
      }) : "t" === o && (i(e.x, e.y + e.h - a, e.w, a), i(e.x, e.y + a, a, e.h - 2 * a), i(e.x + e.w - a, e.y + a, a, e.h - 2 * a), i(e.x, e.y, n - l / 2 - e.x, a), i(n + l / 2, e.y, e.x + e.w - (n + l / 2), a), e.doorRect = {
        x: n - l / 2,
        y: e.y,
        w: l,
        h: a
      });
      const r = e.y + 2,
        s = e.x + 2;
      for (let t = e.x + 40; t < e.x + e.w - 30; t += 64) e.winPts.push({
        x: t,
        y: r + 3,
        lit: Math.random() < .75,
        side: "t"
      });
      for (let t = e.x + 40; t < e.x + e.w - 30; t += 64) e.winPts.push({
        x: t,
        y: e.y + e.h - 7,
        lit: Math.random() < .75,
        side: "b"
      });
      for (let t = e.y + 40; t < e.y + e.h - 30; t += 64) e.winPts.push({
        x: s + 3,
        y: t,
        lit: Math.random() < .75,
        side: "l"
      });
      for (let t = e.y + 40; t < e.y + e.h - 30; t += 64) e.winPts.push({
        x: e.x + e.w - 7,
        y: t,
        lit: Math.random() < .75,
        side: "r"
      });
      if (e.doorRect) {
        const t = e.doorRect;
        e.doorObj = {
          b: e,
          x: t.x,
          y: t.y,
          w: t.w,
          h: t.h,
          side: o,
          open: 0,
          openT: 0,
          autoT: 0,
          hingeR: Math.random() < .5,
          creak: !1,
          slide: "bank" === e.type || "cars" === e.type
        }, rt.push(e.doorObj)
      }
    }
    return e.enter || X(e.x, e.y, e.w, e.h, "concrete", {
      bld: e
    }), it.push(e), e
  }
  const ft = [];

  function ct(t, e, a, l, o, n) {
    const i = Object.assign({
      x: t,
      y: e,
      w: a,
      h: l,
      kind: o,
      hp: 0,
      broken: !1,
      sittable: !1,
      solid: !1,
      face: 0
    }, n || {});
    return ft.push(i), i.solid && (i.ob = X(t, e, a, l, i.mat || "wood", {
      prop: i
    })), i
  }

  function ht(a) {
    if (a.broken || !a.hp) return;
    if (a.broken = !0, a.ob) {
      const t = Z.indexOf(a.ob);
      t >= 0 && Z.splice(t, 1), a.ob = null
    }
    const o = l((a.x - Ua.x) / 700, -1, 1),
      n = l(1 - Math.hypot(a.x - Ua.x, a.y - Ua.y) / 1200, .1, .9);
    for (let l = 0; l < 10; l++) {
      const l = e(0, t),
        o = e(60, 260);
      p.push({
        x: a.x + a.w / 2,
        y: a.y + a.h / 2,
        z: e(3, 9),
        vx: Math.cos(l) * o,
        vy: Math.sin(l) * o,
        vz: e(60, 190),
        rot: e(0, t),
        vr: e(-20, 20),
        w: e(2, 5),
        h: e(1.5, 3),
        col: "metal" === a.mat ? "#7d858f" : "glass" === a.mat ? "#bcd8e2" : "#a8875b",
        life: e(.5, .9),
        max: 1
      })
    }
    g.push({
      x: a.x + a.w / 2,
      y: a.y + a.h / 2,
      vx: 0,
      vy: 0,
      r: 3,
      gr: 14,
      life: .5,
      max: .5,
      a: .4,
      spr: K,
      drag: 3,
      ph: e(0, t)
    }), "hydrant" === a.kind ? (a.water = 7, L.splash(o, n)) : L.impact("metal" === a.mat ? "metal" : "glass" === a.mat ? "glass" : "wood", o, n), vo(.04, a.x, a.y, !0)
  }
  const yt = {},
    dt = {
      "1,1": "plaza",
      "2,1": "shops",
      "3,1": "food",
      "1,2": "market",
      "2,2": "school",
      "3,2": "park",
      // [v41e] 확장 지구 — 랜드마크 광장/공원의 지면 성격
      //   x=3800/y=3000 제거로 J/Q 인덱스가 하나씩 당겨졌다(스타디움 6→5, 공원 8→7).
      "5,2": "plaza", // 동부 스타디움
      "6,2": "plaza", // 시립도서관
      "7,1": "park"   // 동북 공원
    };
  for (let t = 0; t < J.length; t++)
    for (let e = 0; e < Q.length; e++) yt[t + "," + e] = dt[t + "," + e] || "strip";
  // [v42] 작은 공원 연못 → 북동 공원 연못으로 이전. 원위치에는 헬스장·마트·농구장을 지었다.
  // 낚시꾼 NPC도 이 좌표를 따라 북동 공원으로 옮겨간다(ue 배열이 pt/ut 기반).
  const xt = 6760,
    gt = 760,
    pt = 105,
    ut = 62,
    bt = {
      reeds: [],
      stones: [],
      pads: []
    };
  for (let a = 0; a < 26; a++) {
    const a = e(0, t),
      l = e(.9, 1.05),
      o = xt + Math.cos(a) * pt * l,
      n = gt + Math.sin(a) * ut * l;
    (Math.random() < .72 ? bt.reeds : bt.stones).push({
      x: o,
      y: n,
      ph: e(0, t),
      s: e(.7, 1.3)
    })
  }
  for (let a = 0; a < 7; a++) {
    const a = e(0, t),
      l = e(.15, .72);
    bt.pads.push({
      x: xt + Math.cos(a) * pt * l,
      y: gt + Math.sin(a) * ut * l,
      s: e(5, 9),
      ph: e(0, t)
    })
  }