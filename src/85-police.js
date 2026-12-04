  // ===== [v16] 비례 대응(Proportionality) 모듈 ================================
  // 행동 원리: 경찰은 '수배 등급(별)'이 아니라 '내가 목격한 폭력의 크기'에 비례해 무력을 쓴다.
  //  - gunViol >= .8 : 총기 폭력을 목격(또는 무전으로 전달받음) → 경고 생략, 즉시 무력화 사격
  //  - 그 미만       : 조준·경고·체포 시도 (돌발 사격 없음)
  //  - 기억은 시야 밖에서 서서히 희석된다(잊음). 체포/부활 시 초기화.
  function witnessAtrocity(t, a, l, o) {
    let n = !1;
    for (const i of C) {
      if (i.dead) continue;
      if (canSee(i, t, a, {
        dist: 520,
        thruDoor: !0
      })) {
        i.atrocity = Math.min(1.6, (i.atrocity || 0) + l), o && (i.gunViol = Math.min(1.6, (i.gunViol || 0) + l)), n = !0, ("patrol" === i.state || "direct" === i.state) && (go.level > 0 || go.tipT > 0) && (i.state = "respond", i.tx = t, i.ty = a, i.path = null)
      } else if (o && s(i.x, i.y, t, a) < 270400) {
        // [v30.4] 총성 '청취' — 벽·닫힌 문에 시야가 막혀도 근거리(520px) 총성은 듣는다.
        // 기존엔 시야가 막힌 경찰은 총기 폭력 기억(gunViol)이 아예 안 쌓여, 가게 안쪽
        // 총격범에게 문 밖 경찰이 '경고→체포' 독트린으로 응대하는 부자연스러움이 생겼다.
        i.gunViol = Math.min(1.6, (i.gunViol || 0) + .8 * l), i.atrocity = Math.min(1.6, (i.atrocity || 0) + .5 * l), ("patrol" === i.state || "direct" === i.state) && (go.level > 0 || go.tipT > 0) && (i.state = "respond", i.tx = t, i.ty = a, i.path = null)
      }
    }
    if (n)
      for (const i of C)
        if (!i.dead && (i.atrocity || 0) < 1 && s(i.x, i.y, t, a) < 15e5) {
          i.atrocity = Math.min(1.6, (i.atrocity || 0) + .8 * l), o && (i.gunViol = Math.min(1.6, (i.gunViol || 0) + .8 * l))
        }
  }

  function Ko(t) {
    if (Ua.dead || Ua.veh) return;
    const a = Math.hypot(Ua.x - t.x, Ua.y - t.y),
      l = Math.min(.4, a / 560),
      o = Ua.x + Ua.vx * l,
      n = Ua.y + Ua.vy * l,
      i = Math.atan2(n - t.y, o - t.x) + e(-.03, .03);
    t.ang = i, t.tAng = i, m.push({
      x: t.x + 14 * Math.cos(i),
      y: t.y + 14 * Math.sin(i),
      dx: Math.cos(i),
      dy: Math.sin(i),
      v: 560,
      dist: 0,
      max: 230,
      pts: [],
      dead: !1
    }), L.taserFire()
  }

  function jo() {
    if (!(Ua.dead || Ua.veh || Ua.taserT > 1.6)) {
      Ua.taserT = 2.8, Ua.guard = !1, Ua.robT >= 0 && jl(), Ja = Math.min(1, Ja + .3), Ml("테이저에 맞았다! 몸이 경직된다"), ba(Ua.x, Ua.y, "255,235,120", 4, 22, .25);
      for (let t = 0; t < 14; t++) x.push({
        x: Ua.x + e(-6, 6),
        y: Ua.y + e(-6, 6),
        vx: e(-260, 260),
        vy: e(-260, 260),
        life: e(.08, .2),
        max: .2,
        drag: 5,
        len: 1.2,
        w: 1.4,
        col: "#ffe97a"
      });
      L.taserHit()
    }
  }
  let Go = 0,
    Vo = 0,
    No = 3;
  const $o = new Set(["staff", "vendor", "fisher", "beggar", "cleaner", "guard"]);

  function _o(t, a, l) {
    for (const o of t) o.c && !o.c.dead || (void 0 === o.rt && (o.rt = e(6, 16)), o.rt -= a, o.rt <= 0 && (o.c = l(o), o.rt = void 0))
  }

  function Uo(t) {
    _o(pe, t, t => {
      const e = Gl(t.px, t.py, "vendor");
      return e.home = {
        x: t.px,
        y: t.py,
        face: t.face
      }, e.speed = 55, e.pal.uni = "#e8e4da", e.pal.apron = !0, e.pal.pant = "#4a3f35", e
    }), _o(ue, t, t => {
      const e = Gl(t.x, t.y, "fisher");
      return e.home = {
        x: t.x,
        y: t.y,
        face: t.face,
        bx: t.bx,
        by: t.by
      }, e.state = "fish", e.ang = e.tAng = e.fAng = t.face, e.speed = 50, e
    }), _o(be, t, t => {
      const e = Gl(t.x, t.y, "beggar");
      return e.home = {
        x: t.x,
        y: t.y,
        face: t.f
      }, e.state = "beg", e.ang = e.tAng = e.fAng = t.f, e
    }), _o(me, t, t => {
      const e = (t.a.x + t.b.x) / 2,
        a = t.a.y,
        l = Gl(e, a, "cleaner");
      return l.home = {
        x: e,
        y: a,
        a: t.a,
        b: t.b,
        i: 0,
        face: 0
      }, l.state = "sweep", l.speed = 52, l.pal.uni = "#e08a2e", l.pal.pant = "#3a4252", l
    });
    for (const l of ve)
      if ((!l.c || !l.c.some(t => !t.dead)) && (void 0 === l.rt && (l.rt = e(10, 24)), l.rt -= t, l.rt <= 0)) {
        l.c = [];
        for (let t = 0; t < a(2, 3); t++) {
          const t = Gl(l.x + e(-46, 46), l.y + e(-36, 36), "thug");
          t.home = {
            x: l.x,
            y: l.y
          }, t.brave = !0, t.hp = 115, t.speed = 62, t.pal.uni = ["#2a2a30", "#3a2a3a", "#22262e"][a(0, 2)], l.c.push(t)
        }
        l.rt = void 0
      } if (R.filter(t => "diner" === t.behavior && !t.dead).length < 2 && Math.random() < .25 * t && (Gl(kt.x + kt.w / 2 + e(-20, 20), kt.y + kt.h + 26, "diner").speed = 66), R.filter(t => "commuter" === t.behavior && !t.dead).length < 3 && Math.random() < .2 * t) {
      const t = Me[a(0, Me.length - 1)],
        l = Gl(t.x + e(-140, 140), t.y + (Math.random() < .5 ? -70 : 70), "commuter");
      l.busStop = t, l.speed = 58
    } {
      const e = C.filter(t => "station" === t.role && !t.dead);
      if (e.length < Re.length && Math.random() < 1.4 * t) {
        const t = Re.find(t => !e.some(e => s(e.x, e.y, t.x, t.y) < 4900));
        if (t) {
          // [v36] 포스트 착지 보정 — 포스트가 가구(solid) 사각형 안에 있으면 경찰이 그 자리에
          // 영구 접착된다(경찰서 포스트 0이 커피머신 안에 있었음). 의자 포스트는 착석 위치라
          // 그대로 두고, 나머지는 가장 가까운 자유 칸으로 옮겨 저장한다(Re 항목 자체 수정).
          if (!t.chair) {
            const s36 = de(ye(t.x, t.y)[0], ye(t.x, t.y)[1], 3);
            s36 && (t.x = s36[0] * Qt + 10, t.y = s36[1] * Qt + 10);
          }
          const e = Fo(t.x, t.y, 1);
          e.role = "station", e.post = t, e.state = "direct", e.tx = e.x, e.ty = e.y
        }
      }
    }
  }

  function Zo(t, e) {
    for (let a = 0; a < 12; a++) {
      const a = We(),
        l = Math.hypot(a.x - Ua.x, a.y - Ua.y);
      if (l > t && l < e) return a
    }
    return null
  }

  function Xo(t, e) {
    if (en(t, e).on) return !1;
    if (mt(t, e, 46)) return !1;
    if (zt(t, e, 26)) return !1;
    const a = ye(t, e);
    if (oe[a[1] * te + a[0]]) return !1;
    for (const a of ft)
      if (!a.broken && (a.solid || "trunk" === a.kind || "lamppost" === a.kind || "stall" === a.kind || "busstop" === a.kind) && t > a.x - 36 && t < a.x + a.w + 36 && e > a.y - 36 && e < a.y + a.h + 36) return !1;
    return !0
  }

  function Yo(l, o) {
    const n = Math.random();
    if ((void 0 === o || o >= 3) && n < .22) {
      const o = {
          leader: null
        },
        n = a(2, 3),
        i = Gl(l.x, l.y, "normal");
      o.leader = i, i.group = o;
      for (let a = 0; a < n; a++) {
        const a = Gl(l.x + e(-40, 40), l.y + e(-40, 40), "group");
        a.group = o, a.grpOff = e(0, t)
      }
      W.push(o)
    } else if ((void 0 === o || o >= 3) && n < .24) {
      let o = l.x,
        n = l.y,
        i = 0,
        r = null;
      do {
        const t = Math.random();
        if (t < .42) {
          const t = Ht[a(0, Ht.length - 1)];
          o = e(t.x + 60, t.x + t.w - 60), n = e(t.y + 50, t.y + t.h - 50)
        } else if (t < .78) o = e(2540, 3300), n = e(1700, 2460);
        else {
          const t = a(0, 3);
          0 === t ? (o = e(1575, 2185), n = Dt + e(30, 62)) : 1 === t ? (o = e(1575, 2185), n = 2435 - e(30, 62)) : 2 === t ? (o = Ot + e(30, 62), n = e(2005, 2355)) : (o = 2245 - e(30, 62), n = e(2005, 2355))
        }
        if (i++, Xo(o, n) && (r = {
            x: o,
            y: n
          }, Math.hypot(o - l.x, n - l.y) <= 900)) break
      } while (i < 24);
      if (r) o = r.x, n = r.y;
      else {
        const t = We();
        o = t.x, n = t.y
      }
      const s = {
          x: o,
          y: n,
          r: e(24, 40),
          t: e(26, 55),
          members: []
        },
        f = a(3, 5);
      for (let a = 0; a < f; a++) {
        const a = e(0, t),
          l = Gl(o + Math.cos(a) * s.r, n + Math.sin(a) * s.r, "hangout");
        l.hg = s, l.slotAng = a, l.state = "hangout", s.members.push(l)
      }
      I.push(s)
    } else Gl(l.x, l.y, n < .5 ? "cyclist" : function() {
      // [v17] 배회/이동형 시민 비중 확대 — 조거·자전거·통근자·일반 배회자 비율 상향
      const t = Math.random();
      return t < .3 ? "normal" : t < .38 ? "fighter" : t < .52 ? "jogger" : t < .62 ? "phone" : t < .69 ? "drunk" : t < .7 ? "musician" : t < .76 ? "thief" : t < .83 ? "skater" : t < .92 ? "cyclist" : "commuter"
    }())
  }

  function Jo(t) {
    const a = N.reduce((e, a) => Math.abs(t.x - e) < Math.abs(t.x - a) ? e : a),
      l = $.reduce((e, a) => Math.abs(t.y - e) < Math.abs(t.y - a) ? e : a);
    let o, n = 0,
      i = 0;
    Math.abs(t.y - l) < Math.abs(t.x - a) ? (o = "h", n = l) : (o = "v", i = a);
    const r = Math.random() < .5 ? 1 : -1,
      s = Ee(Math.random() < .22 ? "taxi" : "car", t.x, t.y, "h" === o ? r > 0 ? 0 : Math.PI : r > 0 ? Math.PI / 2 : -Math.PI / 2, {});
    return s.ai = {
      axis: o,
      dir: r,
      ry: n,
      rx: i,
      cruise: e(165, 215),
      turnCool: tl + e(1, 4)
    }, s.parked = !1, s
  }

  function Qo() {
    const t = Mo(650, 1400);
    if (!t) return;
    const e = Ee("police", t.x, t.y, Math.atan2(Ua.y - t.y, Ua.x - t.x), {});
    e.mission = !0, e.sirenOn = !0, e.parked = !1, L.alarmStart("siren")
  }

  function tn(t, e, a) {
    const l = (tl + 6 * t + 9 * e) % 18;
    return a ? l >= 9.5 && l < 16.5 ? "green" : l >= 16.5 ? "yellow" : "red" : l < 7 ? "green" : l < 8.5 ? "yellow" : "red"
  }

  function en(t, e) {
    for (const e of N)
      if (Math.abs(t - e) < _) return {
        on: !0,
        vert: !0
      };
    for (const t of $)
      if (Math.abs(e - t) < _) return {
        on: !0,
        vert: !1
      };
    return {
      on: !1
    }
  }
  const an = new Set(["wander", "notice", "gawk", "visit", "toSeat", "service", "hangout", "waitbus", "fish", "beg", "sweep"]);

  function ln(t) {
    if (!en(t.x, t.y).on || en(t.px, t.py).on) return;
    const e = function(t, e) {
      for (let a = 0; a < N.length; a++)
        for (let l = 0; l < $.length; l++) {
          const o = N[a],
            n = $[l];
          for (const i of [-1, 1]) {
            if (Math.abs(t - o) < 71 && Math.abs(e - (n + 81 * i)) < 26) return {
              walk: "green" === tn(a, l, !0)
            };
            if (Math.abs(e - n) < 71 && Math.abs(t - (o + 81 * i)) < 26) return {
              walk: "green" === tn(a, l, !1)
            }
          }
        }
      return null
    }(t.x, t.y);
    if (e) e.walk || (t.x = t.px, t.y = t.py, t.vx *= .15, t.vy *= .15);
    else if ("wander" === t.state || "gawk" === t.state || "notice" === t.state) {
      const e = function(t, e) {
        let a = null,
          l = 1e12;
        for (let o = 0; o < N.length; o++)
          for (let n = 0; n < $.length; n++) {
            const i = N[o],
              r = $[n],
              f = 80;
            for (const o of [-1, 1])
              for (const n of [-1, 1]) {
                const c = s(i + o * f, r + n * f, t, e);
                c < l && (l = c, a = {
                  x: i + o * f,
                  y: r + n * f
                })
              }
          }
        return a
      }(t.x, t.y);
      e && s(e.x, e.y, t.x, t.y) < 49e4 && (t.x = t.px, t.y = t.py, t.tx = e.x, t.ty = e.y, t.path = null)
    }
  }

  function on(t, e) {
    if (t.dead || t.sitting || t.downT > 0) return;
    let a = 0,
      l = 0,
      o = 0;
    for (const e of A) {
      if (e.wrecked || Math.abs(e.v) < 60) continue;
      const n = t.x - e.x,
        i = t.y - e.y,
        r = Math.hypot(n, i);
      if (r > 150 || r < 1) continue;
      const s = Math.cos(e.ang),
        f = Math.sin(e.ang),
        c = n * s + i * f,
        h = -n * f + i * s;
      if (c < -14 || c > 60 + .4 * Math.abs(e.v) || Math.abs(h) > 42) continue;
      const y = h > 0 ? 1 : -1;
      a += -f * y * 1.7 + n / r * .8, l += s * y * 1.7 + i / r * .8, o++
    }
    if (!o) return;
    const n = Math.hypot(a, l);
    t.vx += a / n * 320 * e, t.vy += l / n * 320 * e, t.x += a / n * 52 * e, t.y += l / n * 52 * e
  }

  function nn(t, e) {
    const a = t.ai;
    if ("h" === a.axis) {
      const l = a.ry + (a.dir > 0 ? 32 : -32);
      t.y += (l - t.y) * i(3.5, e), t.ang += r(t.ang, a.dir > 0 ? 0 : Math.PI) * i(6, e)
    } else {
      const l = a.rx + (a.dir > 0 ? -32 : 32);
      t.x += (l - t.x) * i(3.5, e), t.ang += r(t.ang, a.dir > 0 ? Math.PI / 2 : -Math.PI / 2) * i(6, e)
    }
    const o = 80 + .55 * Math.abs(t.v),
      n = Math.cos(t.ang),
      s = Math.sin(t.ang);
    let f = null,
      c = null;
    for (const e of A) {
      if (e === t || e.wrecked) continue;
      // [v32] 사이렌 차량은 '앞 차'로 세지 않는다 — 구급차·경찰차 뒤에서 함께 멈춰
      // 서로 막는 교착의 원인. 사이렌 차는 알아서 비켜주는 쪽(아래 양보 가속)으로 처리.
      if (e.sirenOn) continue;
      const a = e.x - t.x,
        l = e.y - t.y,
        o = a * n + l * s;
      if (o < 10 || o > 320) continue;
      const i = Math.abs(-a * s + l * n);
      Math.cos(r(t.ang, e.ang)) < .3 ? o < 90 && i < 62 && (!c || o < c.fwd) && (c = {
        fwd: o
      }) : i > 36 || (!f || o < f.fwd) && (f = {
        o: e,
        fwd: o,
        sp: Math.max(0, e.v)
      })
    }
    // [v32] 사이렌 양보 — 사이렌 차가 뒤 260px 안에서 접근하면 신호 정지를 풀고
    // 가속해 길을 비켜준다(구급차가 차량 행렬에 막혀 멈추는 상황 해소).
    let sirenY30 = !1;
    for (const e of A) {
      if (e === t || e.wrecked || !e.sirenOn) continue;
      const a = e.x - t.x,
        l = e.y - t.y,
        o = -(a * n + l * s);
      o > 0 && o < 260 && Math.abs(-a * s + l * n) < 90 && (sirenY30 = !0)
    }
    let h = !1;
    const y = (e, a, l) => {
      if (!en(e, a).on) return;
      const i = e - t.x,
        r = a - t.y,
        f = i * n + r * s;
      f < -6 || f > o + l || Math.abs(-i * s + r * n) > 30 + l || (h = !0)
    };
    if (Ua.dead || Ua.veh || y(Ua.x, Ua.y, 6), !h)
      for (const t of R)
        if (!t.dead && !t.sitting && t.downT <= 0 && (y(t.x, t.y, 2), h)) break;
    if (!h)
      for (const t of C)
        if (!t.dead && (y(t.x, t.y, 4), h)) break;
    const d = function(t) {
        const e = t.ai,
          a = e.dir;
        let l = null;
        if ("h" === e.axis) {
          const o = $.indexOf(e.ry);
          N.forEach((e, n) => {
            const i = (e - t.x) * a;
            i > 20 && i < 210 && (!l || i < l.ahead) && (l = {
              ahead: i,
              sig: tn(n, o, !0)
            })
          })
        } else {
          const o = N.indexOf(e.rx);
          $.forEach((e, n) => {
            const i = (e - t.y) * a;
            i > 20 && i < 210 && (!l || i < l.ahead) && (l = {
              ahead: i,
              sig: tn(o, n, !1)
            })
          })
        }
        return l
      }(t);
    // [v30] x를 let으로 — 교착 탈출 로직에서 신호 정지를 해제한다
    let x = d && d.ahead > 30 && "green" !== d.sig && ("red" === d.sig || d.ahead > 80);
    // [v32] 사이렌 양보 시 신호 정지 해제
    sirenY30 && (x = !1);
    // [v30] 펑크 바퀴 — AI 차량도 최고 속도 감소
    let g = a.cruise * (1 - Math.min(.5, .18 * (t.flatN || 0))),
      p = 1e9;
    if ((h || x) && (g = 0), d && d.ahead < 140 && (g = Math.min(g, 150)), c && (g = Math.min(g, 95)), f) {
      p = f.fwd - .5 * (t.L + f.o.L);
      const e = 46 + .5 * t.v;
      p < e && (g = Math.min(g, Math.max(0, f.sp * (p / e)))), p < 30 && (g = 0)
    }
    // [v32] 사이렌 양보 가속 — 보행자(h)가 없으면 최소 130으로 가속해 길을 비킨다
    sirenY30 && !h && (g = Math.max(g, 130));
    // [v30] 교통 체증 해소 — (1)교차로 안에서는 신호로 새로 멈추지 않는다(박스 안 정지가
    // 사방 교착의 씨앗). (2)빨간불 앞 7초 대기 후 박스가 비었으면 서행 통과.
    // (3)9초 이상 완전 정지(보행자 포함)하고 바로 앞이 비면 서행 크리프로 교착을 푼다.
    if (x) {
      let inB30 = !1;
      for (const nx30 of N) { if (Math.abs(t.x - nx30) < _) { for (const ny30 of $) if (Math.abs(t.y - ny30) < _) { inB30 = !0; break } if (inB30) break } }
      // [v30.2] 신호 무시(7초 대기 후 서행)는 교차로 가까이에서만 허용 — 멀리서부터
      // 신호를 무시하고 달려와 교차로에서 건너방 차량과 충돌하던 것을 막는다
      (inB30 || ((t.jamT || 0) > 7 && d && d.ahead < 130)) && (x = !1);
      // [v30.2] 박스 안에서는 건너방/맞은편 차량에 양보 — 신호 무지크 출입 충돌 방지
      inB30 && c && (g = Math.min(g, 24))
    }
    const u = h || x || p < 34;
    if ((u || Math.abs(t.v) < 12) && (t.jamT = (t.jamT || 0) + e, t.jamT > 9 && g <= 0)) {
      const fx30 = t.x + Math.cos(t.ang) * 30, fy30 = t.y + Math.sin(t.ang) * 30;
      // nn 스코프에선 s가 sin으로 쓰이므로 거리 제곱을 인라인 계산한다
      const d30 = (px, py, rr) => { const qx = px - fx30, qy = py - fy30; return qx * qx + qy * qy < rr };
      let blk30 = !1;
      for (const o30 of A) if (o30 !== t && !o30.wrecked && d30(o30.x, o30.y, 1050)) { blk30 = !0; break }
      if (!blk30) {
        for (const o30 of R) if (!o30.dead && d30(o30.x, o30.y, 640)) { blk30 = !0; break }
        if (!blk30) for (const o30 of C) if (!o30.dead && d30(o30.x, o30.y, 640)) { blk30 = !0; break }
        if (!blk30 && !Ua.dead && !Ua.veh && d30(Ua.x, Ua.y, 780)) blk30 = !0
      }
      blk30 || (g = 44)
    } else !u && Math.abs(t.v) > 40 && (t.jamT = 0);
    t.v += l(g - t.v, -520 * e, .6 * t.acc * e);
    const b = "h" === a.axis ? N : $,
      m = "h" === a.axis ? t.x : t.y;
    if (a.turnCool <= tl)
      for (const e of b)
        if (Math.abs(m - e) < 36) {
          if (a.turnCool = tl + 3, Math.random() < .42) {
            const l = Math.random() < .5 ? 1 : -1;
            "h" === a.axis ? t.ai = {
              axis: "v",
              dir: l,
              rx: e,
              ry: 0,
              cruise: a.cruise,
              turnCool: tl + 3
            } : t.ai = {
              axis: "h",
              dir: l,
              ry: e,
              rx: 0,
              cruise: a.cruise,
              turnCool: tl + 3
            }
          }
          break
        }
    "h" === a.axis ? a.dir > 0 && t.x > 3730 ? t.x = 70 : a.dir < 0 && t.x < 70 && (t.x = 3730) : a.dir > 0 && t.y > 2930 ? t.y = 70 : a.dir < 0 && t.y < 70 && (t.y = 2930), u && Math.abs(t.v) < 5 && t.honkT <= 0 && Math.random() < .2 * e && (L.horn(), t.honkT = 3)
  }

  function rn(t, a) {
    const o = Ua.x - t.x,
      n = Ua.y - t.y,
      s = Math.hypot(o, n);
    t.sirenOn && Math.abs(t.v) > 60 && Math.random() < .8 * a && xo(t.x, t.y, 190, !1);
    const f = !Ua.dead && ga(t.x, t.y, Ua.x, Ua.y, !0),
      c = it.some(e => e.enter && t.x > e.x + 16 && t.x < e.x + e.w - 16 && t.y > e.y + 16 && t.y < e.y + e.h - 16);
    if (s > (f ? 240 : 330) && !Ua.dead && !c) {
      const e = Math.atan2(n, o);
      if (t.ang += r(t.ang, e) * i(2.6, a), xa(t.x, t.y, 150 * Math.cos(t.ang), 150 * Math.sin(t.ang))) {
        const e = xa(t.x, t.y, 170 * Math.cos(t.ang - .85), 170 * Math.sin(t.ang - .85)),
          l = xa(t.x, t.y, 170 * Math.cos(t.ang + .85), 170 * Math.sin(t.ang + .85)),
          o = e ? 170 * e.t : 170,
          n = l ? 170 * l.t : 170;
        t.ang += 2.6 * (o > n ? -1 : 1) * a
      }
      t.v += l(300 - t.v, -320 * a, t.acc * a)
    } else if (t.v *= Math.exp(-3 * a), Math.abs(t.v) < 40 && !t.unloaded) {
      t.unloaded = !0, t.mission = null, t.sirenOn = !1, L.alarmStop();
      const a = go.level >= 5 ? 3 : 2;
      for (let l = 0; l < a; l++) {
        const a = t.ang + Math.PI / 2 * (l % 2 ? 1 : -1) + e(-.4, .4);
        Fo(t.x + 34 * Math.cos(a), t.y + 34 * Math.sin(a), go.level >= 4 ? 2 : 1)
      }
    }
  }

  function sn(t) {
    const a = Math.cos(t.ang),
      o = Math.sin(t.ang),
      n = t.L / 2 - 5;
    for (const i of [1, -1]) {
      const r = {
          x: t.x + a * n * i,
          y: t.y + o * n * i,
          vx: 0,
          vy: 0
        },
        s = r.x,
        f = r.y;
      ha(r, t.Wd / 2, 0);
      const c = r.x - s,
        h = r.y - f;
      if (c || h) {
        t.x += c, t.y += h;
        const a = Math.abs(t.v);
        if (a > 120) {
          L.crash(l(a / 500, .3, 1)), t.hp -= .055 * a, t.flashT = .15;
          for (let t = 0; t < 6; t++) x.push({
            x: r.x,
            y: r.y,
            vx: e(-260, 260),
            vy: e(-260, 260),
            life: e(.1, .18),
            max: .18,
            drag: 5,
            len: 1.2,
            w: 1.2
          });
          "player" === t.driver && (Ja = Math.min(1, Ja + .35)), t.v *= .35
        } else t.v *= .9
      }
    }
  }

  function fn(t) {
    const e = Math.abs(t.v),
      a = e => {
        if (e.dead) return;
        const a = t.r + 9,
          l = s(e.x, e.y, t.x, t.y);
        if (l < a * a && l > .01) {
          e === Ua && Ua.sitting && (Ua.sitting = null);
          const o = Math.sqrt(l);
          e.x += (e.x - t.x) / o * (a - o), e.y += (e.y - t.y) / o * (a - o)
        }
      };
    for (const t of R) a(t);
    for (const t of C) a(t);
    if (Ua.dead || Ua.veh || a(Ua), e < 90) return;
    const l = t.x + Math.cos(t.ang) * t.L / 2,
      o = t.y + Math.sin(t.ang) * t.L / 2,
      n = (a, n) => {
        if (!(a.dead || (a.carHitT || 0) > tl) && (s(a.x, a.y, l, o) < 676 || s(a.x, a.y, t.x, t.y) < (t.r + 8) * (t.r + 8))) {
          a.carHitT = tl + .9;
          const l = t.ang;
          n ? Ol(.14 * e, l) : Na(a, .18 * e, l, "player" === t.driver ? "player" : "car"), a.vx += Math.cos(l) * e * .9, a.vy += Math.sin(l) * e * .9, "player" === t.driver && vo(.3, a.x, a.y), L.thud(0, 1), t.v *= .78
        }
      };
    for (const t of R) n(t, !1);
    for (const t of C) n(t, !1);
    Ua.veh || n(Ua, !0)
  }

  function cn(a) {
    a.wrecked = !0, a.disabled = !0, a.burnT = e(5, 7), a.ai && (a.ai = null), a.mission && (a.mission = null, a.sirenOn = !1, L.alarmStop()), L.boom(l(1 - Math.hypot(a.x - Ua.x, a.y - Ua.y) / 1200, .15, 1)), ba(a.x, a.y, "rgba(255,190,90,.8)", 10, 135, .4), ba(a.x, a.y, "rgba(255,255,230,.9)", 4, 67.5, .25);
    for (let l = 0; l < 26; l++) {
      const l = e(0, t),
        o = e(120, 480);
      x.push({
        x: a.x,
        y: a.y,
        vx: Math.cos(l) * o,
        vy: Math.sin(l) * o,
        life: e(.15, .45),
        max: .45,
        drag: 2.6,
        len: 2,
        w: 1.8
      })
    }
    for (let l = 0; l < 14; l++) g.push({
      x: a.x + e(-14, 14),
      y: a.y + e(-14, 14),
      vx: e(-30, 30),
      vy: e(-60, -10),
      r: e(6, 12),
      gr: 26,
      life: e(.8, 1.6),
      max: 1.6,
      a: .5,
      spr: "#26262a",
      drag: 1.6,
      ph: e(0, t)
    });
    Ja = Math.min(1, Ja + l(1 - Math.hypot(a.x - Ua.x, a.y - Ua.y) / 900, 0, .8));
    const o = t => {
      if (t.dead) return;
      const e = Math.hypot(t.x - a.x, t.y - a.y);
      if (e > 135) return;
      const l = 90 * (1 - e / 135) + 20,
        o = Math.atan2(t.y - a.y, t.x - a.x);
      t !== Ua || Ua.veh ? t !== Ua && Na(t, l, o, "car") : Ol(l, o)
    };
    for (const t of R) o(t);
    for (const t of C) o(t);
    Ua.dead || Ua.veh || o(Ua);
    for (const t of A) {
      if (t === a || t.wrecked) continue;
      const e = Math.hypot(t.x - a.x, t.y - a.y);
      e < 175 && (t.hp -= 70 * (1 - e / 175))
    }
    Ua.veh === a && (hn(), Ol(55, 0), Ml("차가 폭발했다!")), vo(.1, a.x, a.y, !0)
  }

  function hn() {
    const t = Ua.veh;
    if (!t) return;
    // [v30] 동승석(P)이면 오른쪽 문으로 내리고, 운전자(AI)는 그대로 주행을 계속한다
    const wasP = "P" === Ua.vehSeat;
    Ua.vehSeat = null;
    const sd30 = wasP ? 1 : -1,
      e = t.ang + sd30 * Math.PI / 2;
    Ua.x = t.x + Math.cos(e) * (t.Wd / 2 + 15), Ua.y = t.y + Math.sin(e) * (t.Wd / 2 + 15), ha(Ua, 9, 0), Ua.vx = Ua.vy = 0, Ua.veh = null, wasP || (t.driver = null), L.door(), wasP || L.engineStop()
  }
  function dn() {
    al && (al = !1, pl.classList.remove("on"))
  }
  let xn = !1,
    gn = "";
  const pn = document.getElementById("keypad"),
    un = document.getElementById("kpDisp"),
    bn = document.getElementById("kpGrid");
  for (const t of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"]) {
    const e = document.createElement("button");
    e.textContent = "C" === t ? "C" : "OK" === t ? "입력" : t, e.addEventListener("click", e => {
      e.stopPropagation(), mn(t)
    }), bn.appendChild(e)
  }

  function mn(t) {
    return "C" === t ? (gn = "", un.classList.remove("err"), un.textContent = " ", void L.dry()) : "OK" === t ? (un.classList.add("err"), un.textContent = "INVALID", L.dry(), Ml("비밀번호가 올바르지 않다 — 금고는 잠겨 있다"), void setTimeout(() => {
      gn = "", un.classList.remove("err"), un.textContent = " "
    }, 750)) : void(gn.length < 6 && (gn += t, un.textContent = "•".repeat(gn.length), L.dry()))
  }
  pl.addEventListener("pointerdown", t => {
    t.target === pl && dn()
  }), document.getElementById("shopClose").addEventListener("click", dn);
  const vn = 260;
  let Mn = 8 * vn / 24;

  function Tn() {
    return Mn / vn * 24 % 24
  }

  function kn() {
    const t = Tn();
    return t >= 7 && t < 17.5 ? 0 : t >= 17.5 && t < 20 ? (t - 17.5) / 2.5 * .82 : t >= 20 || t < 4.5 ? .82 : (7 - t) / 2.5 * .82
  }
  const wn = document.createElement("canvas"),
    Sn = wn.getContext("2d");

  function Pn(e, a, l, o, n, i) {
    const r = (l - e) * _n * O + E.width / 2,
      s = (o - a) * _n * O + E.height / 2,
      f = n * _n * O;
    if (r < -f || s < -f || r > E.width + f || s > E.height + f) return;
    const c = Sn.createRadialGradient(r, s, 0, r, s, f);
    c.addColorStop(0, "rgba(0,0,0," + i + ")"), c.addColorStop(1, "rgba(0,0,0,0)"), Sn.fillStyle = c, Sn.beginPath(), Sn.arc(r, s, f, 0, t), Sn.fill()
  }
  const Rn = document.getElementById("minimap").getContext("2d"),
    Cn = document.createElement("canvas");

  function An(e, a, cx, cy, l, o) {
    // [v30] 실제 신호등 — 코너 기둥 + 교차로 중심 방향 마스트 암 + 암 끝 헤드(접근로 정면)
    const dx = cx - e, dy = cy - a, dl = Math.hypot(dx, dy) || 1,
      ux = dx / dl, uy = dy / dl,
      hx = e + ux * 47, hy = a + uy * 47;
    B.fillStyle = "#3a3e46", B.beginPath(), B.ellipse(e, a, 6.5, 5, 0, 0, t), B.fill(), B.fillStyle = "#555a62", B.beginPath(), B.ellipse(e, a, 3, 2.4, 0, 0, t), B.fill();
    B.strokeStyle = "#3a3e46", B.lineWidth = 3.6, B.beginPath(), B.moveTo(e, a), B.lineTo(hx, hy), B.stroke(), B.strokeStyle = "#4a4f58", B.lineWidth = 1.4, B.beginPath(), B.moveTo(e, a), B.lineTo(hx, hy), B.stroke();
    const r = {
        red: "#e04a3a",
        yellow: "#e8b23a",
        green: "#3aa85a"
      },
      s = [
        ["red", -10],
        ["yellow", 0],
        ["green", 10]
      ];
    if ("v" === l) {
      B.fillStyle = "#181a1e", f(B, hx - 6.5, hy - 18, 13, 36, 4), B.fill(), B.strokeStyle = "#3a3f46", B.lineWidth = 1.2, f(B, hx - 6.5, hy - 18, 13, 36, 4), B.stroke();
      for (const [e, a] of s) {
        const l = e === o;
        B.fillStyle = l ? r[e] : "#2e3238", B.beginPath(), B.arc(hx, hy + a, 3.8, 0, t), B.fill(), l && (B.globalAlpha = .28, B.beginPath(), B.arc(hx, hy + a, 9, 0, t), B.fill(), B.globalAlpha = 1)
      }
    } else {
      B.fillStyle = "#181a1e", f(B, hx - 18, hy - 6.5, 36, 13, 4), B.fill(), B.strokeStyle = "#3a3f46", B.lineWidth = 1.2, f(B, hx - 18, hy - 6.5, 36, 13, 4), B.stroke();
      for (const [e, a] of s) {
        const l = e === o;
        B.fillStyle = l ? r[e] : "#2e3238", B.beginPath(), B.arc(hx + a, hy, 3.8, 0, t), B.fill(), l && (B.globalAlpha = .28, B.beginPath(), B.arc(hx + a, hy, 9, 0, t), B.fill(), B.globalAlpha = 1)
      }
    }
  }

  function Wn(e, a, l) {
    B.fillStyle = "#3a3e46", B.beginPath(), B.ellipse(e, a + 5, 4.5, 3.4, 0, 0, t), B.fill(), B.strokeStyle = "#3a3e46", B.lineWidth = 2.4, B.beginPath(), B.moveTo(e, a + 4), B.lineTo(e, a - 4), B.stroke(), B.fillStyle = "#15171b", f(B, e - 5.5, a - 12, 11, 13, 2.5), B.fill(), B.strokeStyle = "#3a3f46", B.lineWidth = 1, f(B, e - 5.5, a - 12, 11, 13, 2.5), B.stroke(), l ? (B.fillStyle = "#3ac06a", B.fillRect(e - 2.4, a - 9.6, 4.8, 7.8), B.fillRect(e - 3.6, a - 6.6, 7.2, 2.2), B.globalAlpha = .25, B.beginPath(), B.arc(e, a - 5.5, 6.5, 0, t), B.fill(), B.globalAlpha = 1) : (B.fillStyle = "#e06a3a", B.beginPath(), B.arc(e, a - 5.6, 2.9, 0, t), B.fill(), B.fillRect(e - 3, a - 3.6, 6, 1.8))
  }

  function In(t) {
    const e = t.x + 2,
      a = t.y + 2,
      l = t.w - 4,
      o = t.h - 4;
    switch (t.type) {
      case "bank": {
        const t = 36;
        for (let n = a, i = 0; n < a + o; n += t, i++)
          for (let r = e, s = 0; r < e + l; r += t, s++) B.fillStyle = (i + s) % 2 ? "rgba(0,0,0,.045)" : "rgba(255,255,255,.4)", B.fillRect(r, n, Math.min(t, e + l - r), Math.min(t, a + o - n));
        {
          let t = 1234;
          const n = () => (t = 1103515245 * t + 12345 & 2147483647) / 2147483647;
          for (let t = 0; t < 240; t++) B.fillStyle = n() < .5 ? "rgba(90,100,90,.1)" : "rgba(190,170,120,.12)", B.fillRect(e + n() * l, a + n() * o, 1.6, 1.6)
        }
        B.strokeStyle = "rgba(110,90,38,.5)", B.lineWidth = 2, B.strokeRect(e + 6, a + 6, l - 12, o - 12), B.fillStyle = "rgba(80,110,150,.08)", B.fillRect(e + 56, a + 178, 404, 86), B.fillStyle = "rgba(80,110,150,.07)", B.fillRect(e + 410, a + 150, 104, 146), B.fillStyle = "rgba(58,62,70,.1)", B.fillRect(e + l - 180, a + 10, 170, 120);
        break
      }
      case "hospital": {
        const n = 32;
        B.strokeStyle = "rgba(120,160,150,.25)", B.lineWidth = 1;
        for (let t = e + n; t < e + l; t += n) B.beginPath(), B.moveTo(t, a), B.lineTo(t, a + o), B.stroke();
        for (let t = a + n; t < a + o; t += n) B.beginPath(), B.moveTo(e, t), B.lineTo(e + l, t), B.stroke();
        B.fillStyle = "rgba(140,190,175,.13)", B.fillRect(e + 6, a + 6, l - 60, 50);
        const i = t.doorRect;
        i && (B.fillStyle = "rgba(180,60,50,.14)", B.fillRect(i.x - 18, a + o - 26, i.w + 36, 18));
        break
      }
      case "police": {
        const t = 34;
        B.strokeStyle = "rgba(70,90,120,.18)", B.lineWidth = 1;
        for (let n = e + t; n < e + l; n += t) B.beginPath(), B.moveTo(n, a), B.lineTo(n, a + o), B.stroke();
        for (let n = a + t; n < a + o; n += t) B.beginPath(), B.moveTo(e, n), B.lineTo(e + l, n), B.stroke();
        B.fillStyle = "rgba(60,90,140,.1)", B.fillRect(e + 20, a + 88, 130, 62), B.fillStyle = "rgba(20,26,34,.14)", B.fillRect(e + l - 116, a + 8, 108, 128);
        break
      }
      case "guns":
        B.fillStyle = "rgba(30,32,38,.3)", B.fillRect(e, a, l, o), B.strokeStyle = "rgba(230,180,60,.45)", B.lineWidth = 2, B.setLineDash([14, 10]), B.beginPath(), B.moveTo(e + 22, a + o - 42), B.lineTo(e + l - 22, a + o - 42), B.stroke(), B.setLineDash([]);
        break;
      case "cars":
        B.fillStyle = "rgba(255,255,255,.18)", B.fillRect(e, a, l, o), B.strokeStyle = "rgba(230,180,60,.55)", B.lineWidth = 2, B.strokeRect(e + 50, a + 110, 190, 140), B.setLineDash([10, 8]), B.strokeStyle = "rgba(0,0,0,.28)", B.lineWidth = 2, B.beginPath(), B.moveTo(e + 285, a + o - 30), B.lineTo(e + 285, a + 40), B.stroke(), B.setLineDash([]);
        break;
      case "rest":
        B.strokeStyle = "rgba(90,60,35,.3)", B.lineWidth = 1;
        for (let t = a + 7, n = 0; t < a + o; t += 13, n++) {
          B.beginPath(), B.moveTo(e, t), B.lineTo(e + l, t), B.stroke();
          for (let a = e + 26 + n % 2 * 24; a < e + l; a += 48) B.beginPath(), B.moveTo(a, t - 6), B.lineTo(a, t + 6), B.stroke()
        }
        B.fillStyle = "rgba(190,196,204,.55)", B.fillRect(e + l - 170, a + 8, 160, 110), B.strokeStyle = "rgba(255,255,255,.6)", B.lineWidth = 1;
        for (let t = e + l - 170; t < e + l - 10; t += 20) B.beginPath(), B.moveTo(t, a + 8), B.lineTo(t, a + 118), B.stroke();
        break;
      case "pc":
        B.strokeStyle = "rgba(80,110,220,.4)", B.lineWidth = 3, B.strokeRect(e + 5, a + 5, l - 10, o - 10), B.strokeStyle = "rgba(220,60,160,.3)", B.lineWidth = 1.6, B.strokeRect(e + 10, a + 10, l - 20, o - 20);
        break;
      case "cu": {
        const n = 28;
        for (let t = a, i = 0; t < a + o; t += n, i++)
          for (let r = e, s = 0; r < e + l; r += n, s++) B.fillStyle = (i + s) % 2 ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.5)", B.fillRect(r, t, Math.min(n, e + l - r), Math.min(n, a + o - t));
        const i = t.doorRect;
        i && (B.fillStyle = "rgba(60,90,60,.22)", B.fillRect(i.x + 2, "t" === t.doorSide ? a + 2 : a + o - 16, i.w - 4, 14));
        break
      }
      case "mart": {
        const t = 40;
        B.strokeStyle = "rgba(0,0,0,.08)", B.lineWidth = 1;
        for (let n = e + t; n < e + l; n += t) B.beginPath(), B.moveTo(n, a), B.lineTo(n, a + o), B.stroke();
        for (let n = a + t; n < a + o; n += t) B.beginPath(), B.moveTo(e, n), B.lineTo(e + l, n), B.stroke();
        B.fillStyle = "rgba(180,110,60,.14)", B.fillRect(e + l - 110, a + 20, 100, 90);
        break
      }
      default:
        B.strokeStyle = "rgba(0,0,0,.12)", B.lineWidth = 1;
        for (let e = t.x + 30; e < t.x + t.w - 20; e += 34) B.beginPath(), B.moveTo(e, t.y + 4), B.lineTo(e, t.y + t.h - 4), B.stroke()
    }
  }

  function Ln(a) {
    const {
      x: l,
      y: o,
      w: n,
      h: i,
      kind: r
    } = a, s = a.broken;
    switch (r) {
      case "pillar":
        B.fillStyle = "rgba(0,0,0,.14)", B.beginPath(), B.ellipse(l + n / 2 + 2, o + i / 2 + 3, n / 2 + 2, i / 2 + 1, 0, 0, t), B.fill(), B.fillStyle = "#d6d2c6", f(B, l, o, n, i, 6), B.fill(), B.fillStyle = "#c2bcae", f(B, l + 2, o + 2, n - 4, i - 4, 5), B.fill(), B.fillStyle = "rgba(0,0,0,.12)", B.fillRect(l + n - 6, o + 3, 4, i - 6), B.strokeStyle = "#a89f8c", B.lineWidth = 1.6, f(B, l + 1, o + 1, n - 2, i - 2, 5), B.stroke();
        break;
      case "poster":
        B.fillStyle = "#f4f1ea", B.fillRect(l, o, n, i), B.strokeStyle = "#8a9098", B.lineWidth = 1.2, B.strokeRect(l + 1, o + 1, n - 2, i - 2), B.fillStyle = a.col || "#3f8fb0", B.fillRect(l + 3, o + 3, n - 6, 4), B.fillStyle = "rgba(0,0,0,.4)";
        for (let t = o + 10; t < o + i - 3; t += 3.4) B.fillRect(l + 3, t, Math.max(3, n - 6 - 7 * t % 9), 1.6);
        break;
      case "stanchion":
        B.fillStyle = "rgba(0,0,0,.16)", B.beginPath(), B.ellipse(l + n / 2 + 1, o + i / 2 + 1.5, n / 2 + 1, i / 2 - 1, 0, 0, t), B.fill(), B.strokeStyle = "#b03a34", B.lineWidth = 2.2, B.beginPath(), B.moveTo(l + n / 2, o + i / 2), B.lineTo(l + n / 2, o + i / 2 + 36), B.stroke(), B.fillStyle = "#5a616b", f(B, l + 2, o + 2, n - 4, i - 4, 3), B.fill(), B.fillStyle = "#8a929e", B.beginPath(), B.arc(l + n / 2, o + i / 2 - 1, 2.2, 0, t), B.fill();
        break;
      case "numsign":
        B.fillStyle = "#22262c", f(B, l, o, n, i, 2), B.fill(), B.strokeStyle = "rgba(255,255,255,.25)", B.lineWidth = 1, f(B, l + 1, o + 1, n - 2, i - 2, 2), B.stroke(), B.fillStyle = "#e8e4da", B.font = `bold ${Math.max(6,i-5)}px sans-serif`, B.textAlign = "center", B.textBaseline = "middle", B.fillText(a.num || "0", l + n / 2, o + i / 2 + .5), B.textAlign = "left", B.textBaseline = "alphabetic";
        break;
      case "vault":
        B.fillStyle = "#3a3e46", f(B, l, o, n, i, 4), B.fill(), B.strokeStyle = "#22252b", B.lineWidth = 3, f(B, l + 3, o + 3, n - 6, i - 6, 3), B.stroke(), B.fillStyle = s ? "#1a1d22" : "#888e98", B.beginPath(), B.arc(l + n / 2, o + i / 2, 16, 0, t), B.fill(), B.strokeStyle = "#22252b", B.beginPath(), B.moveTo(l + n / 2, o + i / 2 - 10), B.lineTo(l + n / 2, o + i / 2 + 10), B.stroke();
        break;
      case "iwall":
        if (B.fillStyle = "#c2bbaa", B.fillRect(l, o, n, i), B.fillStyle = "#6e6658", B.fillRect(l, o, n, 2), B.fillStyle = "#8f8676", B.fillRect(l, o + i - 2.4, n, 2.4), n > i) {
          B.fillStyle = "rgba(0,0,0,.08)";
          for (let t = l; t < l + n; t += 14) B.fillRect(t, o, 1.4, i)
        } else {
          B.fillStyle = "rgba(0,0,0,.08)";
          for (let t = o; t < o + i; t += 14) B.fillRect(l, t, n, 1.4)
        }
        break;
      case "vaultdoor": {
        B.fillStyle = "#2a2e36", f(B, l - 6, o - 4, n + 12, i + 8, 4), B.fill(), B.fillStyle = "#3a3f48", f(B, l - 3, o - 1, n + 6, i + 5, 3), B.fill();
        const e = l + n / 2,
          a = o + i / 2 + 6,
          r = 17;
        B.fillStyle = "#565e6c", B.beginPath(), B.arc(e, a, r + 6, 0, t), B.fill(), B.fillStyle = "#788290", B.beginPath(), B.arc(e, a, r, 0, t), B.fill(), B.strokeStyle = "#31363f", B.lineWidth = 2.4, B.beginPath(), B.arc(e, a, r - 4, 0, t), B.stroke(), B.strokeStyle = "#20242b", B.lineWidth = 2.6;
        for (let t = 0; t < 3; t++) {
          const l = .4 * tl + t * Math.PI / 3;
          B.beginPath(), B.moveTo(e - Math.cos(l) * (r - 6), a - Math.sin(l) * (r - 6)), B.lineTo(e + Math.cos(l) * (r - 6), a + Math.sin(l) * (r - 6)), B.stroke()
        }
        B.fillStyle = "#20242b", B.beginPath(), B.arc(e, a, 3.4, 0, t), B.fill();
        for (let l = 0; l < 8; l++) {
          const o = l / 8 * t;
          B.fillStyle = "#20242b", B.beginPath(), B.arc(e + Math.cos(o) * (r + 3), a + Math.sin(o) * (r + 3), 1.3, 0, t), B.fill()
        }
        B.fillStyle = "#b8973a";
        for (let t = l - 4; t < l + n; t += 9) B.fillRect(t, o + i + 3, 5, 3);
        B.fillStyle = "#1a1d22", f(B, l + n - 22, o + 2, 16, 10, 2), B.fill(), B.fillStyle = Math.floor(2 * tl) % 2 ? "#e0503c" : "#7a2a20", B.fillRect(l + n - 16, o + 5, 4, 4);
        break
      }
      case "hatch":
        B.fillStyle = "#3a3f47", B.fillRect(l - 3, o - 3, n + 6, i + 6), B.fillStyle = "#1d2127", B.fillRect(l, o, n, i), B.strokeStyle = "#565e6a", B.lineWidth = 1.6;
        for (let t = l + 4; t < l + n - 2; t += 6) B.beginPath(), B.moveTo(t, o + 2), B.lineTo(t, o + i - 2), B.stroke();
        B.fillStyle = "#8a929e", B.fillRect(l + n / 2 - 5, o - 5, 10, 3);
        break;
      case "iv":
        B.fillStyle = "#9aa2ac", B.fillRect(l + n / 2 - 1, o + 2, 2, i - 4), B.fillStyle = "#6a727c", B.fillRect(l + 1, o + i - 2, n - 2, 2), B.fillStyle = "#d8dfe6", f(B, l + n / 2 - 3, o, 6, 8, 1.5), B.fill(), B.fillStyle = "#c2d6e2", B.fillRect(l + n / 2 - 2, o + 1, 4, 5), B.strokeStyle = "#c8ccd2", B.lineWidth = .8, B.beginPath(), B.moveTo(l + n / 2, o + 8), B.lineTo(l + n / 2 - 4, o + i - 2), B.stroke();
        break;
      case "medeq":
        B.fillStyle = "#8a929c", B.fillRect(l + n / 2 - 2, o + 4, 4, i - 8), B.fillStyle = "#5a626c", B.fillRect(l + 2, o + i - 5, n - 4, 4), B.fillStyle = "#2a2e34", f(B, l + n / 2 - 9, o, 18, 10, 2), B.fill(), B.fillStyle = "#9fd8b8", B.fillRect(l + n / 2 - 7, o + 2, 8, 6), B.fillStyle = "#d8b84a", B.fillRect(l + n / 2 + 2, o + 2, 4, 3), B.strokeStyle = "#c8ccd2", B.lineWidth = .8, B.beginPath(), B.moveTo(l + n / 2, o + 10), B.lineTo(l + n / 2 - 6, o + i - 5), B.stroke();
        break;
      case "curtain":
        B.fillStyle = "#b8c8d8", B.fillRect(l - 1, o - 1, n + 2, 2), B.fillStyle = "rgba(190,210,228,.82)";
        for (let t = o + 1; t < o + i - 2; t += 3) B.fillRect(l + (0 | t) % 2, t, n - 1, 2.4);
        B.fillStyle = "rgba(255,255,255,.25)", B.fillRect(l, o + 1, 1.4, i - 2);
        break;
      case "counter":
        B.fillStyle = s ? "#5a4632" : "#6a4a2c", B.fillRect(l, o, n, i), B.fillStyle = s ? "#4a3a28" : "#c9a878", B.fillRect(l, o - 2, n, 6);
        break;
      case "rack":
        B.fillStyle = "#2a2a30";
        for (let t = 0; t < 3; t++) B.fillRect(l + 8 + 42 * t, o + 3, 26, 4), B.fillRect(l + 14 + 42 * t, o + 8, 14, 3);
        break;
      case "platform":
        B.fillStyle = "#c9ccd2", B.fillRect(l, o, n, i), B.strokeStyle = "#9aa0a8", B.lineWidth = 2, B.strokeRect(l, o, n, i);
        break;
      case "kitchen":
        B.fillStyle = "#8a9098", B.fillRect(l, o, n, i), B.fillStyle = "#b8bec6", B.fillRect(l + 4, o + 4, n - 8, i - 8), B.fillStyle = "#6a7078", B.beginPath(), B.arc(l + .3 * n, o + i / 2, 9, 0, t), B.arc(l + .6 * n, o + i / 2, 7, 0, t), B.fill();
        break;
      case "table":
        s ? (B.fillStyle = "#8a6a4a", B.fillRect(l + 4, o + i / 2 - 4, n - 8, 8), B.fillStyle = "#a8875b", B.fillRect(l + n / 2, o + 2, 8, i - 4)) : (B.fillStyle = "#8a6a4a", f(B, l, o, n, i, 3), B.fill(), B.fillStyle = "#a8875b", f(B, l + 3, o + 3, n - 6, i - 6, 2), B.fill());
        break;
      case "chair":
        s ? (B.save(), B.translate(l + n / 2, o + i / 2), B.rotate(1.2), B.fillStyle = "#6a4a2c", B.fillRect(-9, -4, 18, 8), B.restore()) : (B.fillStyle = "#6a4a2c", f(B, l, o, n, i, 3), B.fill(), B.fillStyle = a.pc ? "#3a5a8a" : "#8a5a3a", f(B, l + 2, o + 2, n - 4, i - 4, 2), B.fill(), B.fillStyle = "#4a3a28", B.fillRect(l - 2, o + i - 4, n + 4, 3));
        break;
      case "pcdesk":
        B.fillStyle = "#3a3e46", B.fillRect(l, o, n, i), B.fillStyle = "#15171b", B.fillRect(l + n / 2 - 9, o - 2, 18, 12), s ? (B.fillStyle = "#22252b", B.fillRect(l + n / 2 - 7, o, 14, 8)) : (B.fillStyle = Math.floor(.5 * tl + .13 * l + .07 * o) % 2 ? "#3a6ea8" : "#4a8a5a", B.fillRect(l + n / 2 - 7, o, 14, 8)), s && (B.fillStyle = "#555a62", B.fillRect(l + 2, o + i - 6, 10, 4));
        break;
      case "fridge":
        if (B.fillStyle = s ? "#8a8e96" : "#eceef2", B.fillRect(l, o, n, i), B.strokeStyle = "#9aa0a8", B.lineWidth = 1.6, B.strokeRect(l, o, n, i), B.beginPath(), B.moveTo(l, o + .45 * i), B.lineTo(l + n, o + .45 * i), B.stroke(), !s) {
          let t = 17 * l + 29 * o | 0;
          const e = () => (t = 1103515245 * t + 12345 & 2147483647) / 2147483647,
            a = ["#c94f4f", "#4fae6d", "#c9a24f", "#4f7ec9", "#e07a3a", "#e8e4da", "#8a5fc9", "#4fb8c9"],
            r = i > 34 ? 3 : 2,
            s = (.42 * i - 6) / r;
          for (let t = 0; t < r; t++) {
            const i = o + 4 + t * s;
            for (let t = l + 5; t < l + n - 7; t += 5.6) B.fillStyle = a[Math.floor(e() * a.length)], B.fillRect(t, i + 2, 3.4, s - 3), B.fillStyle = "rgba(255,255,255,.3)", B.fillRect(t, i + 2, 3.4, 1.4);
            B.strokeStyle = "rgba(255,255,255,.5)", B.lineWidth = 1, B.beginPath(), B.moveTo(l + 2, i), B.lineTo(l + n - 2, i), B.stroke()
          }
          B.fillStyle = "rgba(160,190,210,.22)", B.fillRect(l + 2, o + 2, n - 4, .42 * i)
        }
        B.strokeStyle = "#7a8088", B.lineWidth = 2.4, B.beginPath(), B.moveTo(l + n - 4, o + 6), B.lineTo(l + n - 4, o + .42 * i - 2), B.stroke(), s ? (B.fillStyle = "#4a9a5a", B.fillRect(l + 6, o + 6, n - 12, .3 * i)) : (B.fillStyle = "#4a9a5a", B.fillRect(l + 4, o + .5 * i, n - 8, .34 * i));
        break;
      case "shelf":
        if (s) B.fillStyle = "#5a5e66", B.fillRect(l, o + i / 2 - 3, n, 6), B.fillStyle = "#8a8e96", B.fillRect(l + 4, o + i / 2 + 3, .4 * n, 3);
        else {
          B.fillStyle = "#4e525a", B.fillRect(l, o, n, i), B.fillStyle = "#6a6f78", B.fillRect(l, o, n, 3);
          let t = 13 * l + 7 * o | 0;
          const e = () => (t = 1103515245 * t + 12345 & 2147483647) / 2147483647,
            a = ["#c94f4f", "#4f7ec9", "#4fae6d", "#c9a24f", "#e8e4da", "#8a5fc9", "#d97fa4", "#e07a3a", "#4fb8c9", "#5a8a5a"];
          for (let t = l + 3; t < l + n - 7;) {
            const l = 5 + Math.floor(5 * e()),
              n = i * (.34 + .16 * e()),
              r = o + i - 4 - n;
            B.fillStyle = a[Math.floor(e() * a.length)], B.fillRect(t, r, l, n), B.fillStyle = "rgba(255,255,255,.35)", B.fillRect(t, r, l, 1.6), B.fillStyle = "rgba(0,0,0,.22)", B.fillRect(t - .5, r + n, l + 1, 1.4), t += l + 2
          }
          B.fillStyle = "rgba(245,245,240,.85)", B.fillRect(l + 1, o + i - 3, n - 2, 2.2), B.fillStyle = "rgba(0,0,0,.32)";
          for (let t = l + 5; t < l + n - 4; t += 9) B.fillRect(t, o + i - 2.8, 4.5, 1.4)
        }
        break;
      case "rug":
        B.fillStyle = "rgba(96,58,52,.5)", f(B, l, o, n, i, 5), B.fill(), B.strokeStyle = "rgba(222,196,150,.45)", B.lineWidth = 2, f(B, l + 5, o + 5, n - 10, i - 10, 3), B.stroke();
        break;
      case "divider":
        s ? (B.fillStyle = "#4a3a2c", B.fillRect(l + 2, o + i / 2 - 3, Math.max(2, n - 4), 6)) : (B.fillStyle = "#6a5a48", B.fillRect(l, o, n, i), B.fillStyle = "#8a7a62", B.fillRect(l, o, n, Math.min(6, i / 3)), B.fillStyle = "rgba(0,0,0,.22)", B.fillRect(l + n - 2, o + 6, 2, i - 10));
        break;
      case "sofa":
        s ? (B.fillStyle = "#7a5a48", B.fillRect(l, o + 4, n, i - 6)) : (B.fillStyle = "#6a4e40", f(B, l, o, n, i, 4), B.fill(), B.fillStyle = "#94705c", f(B, l + 4, o + 4, n - 8, i - 10, 3), B.fill(), B.fillStyle = "rgba(0,0,0,.18)", B.fillRect(l + 3, o + i - 6, n - 6, 3));
        break;
      case "stool":
        B.fillStyle = s ? "#5a4632" : "#6a4a2c", B.beginPath(), B.arc(l + n / 2, o + i / 2, n / 2, 0, t), B.fill(), B.fillStyle = "#a8875b", B.beginPath(), B.arc(l + n / 2, o + i / 2, n / 2 - 3, 0, t), B.fill();
        break;
      case "gunwall":
        B.fillStyle = "#2c2f36", B.fillRect(l, o, n, i);
        for (let t = 0; t < 3 && t < Math.floor(n / 44); t++) {
          const e = l + 10 + 44 * t;
          B.strokeStyle = "rgba(255,255,255,.14)", B.lineWidth = 1, B.strokeRect(e - 5, o + 2, 38, i - 4), B.fillStyle = "#4a4f58", B.fillRect(e, o + 5, 30, 3.4), B.fillStyle = "#3a3e46", B.fillRect(e + 12, o + 8, 5, 4.5)
        }
        break;
      case "menuboard":
        B.fillStyle = "#3a2e22", B.fillRect(l, o, n, i), B.strokeStyle = "#8a6a3a", B.lineWidth = 2, B.strokeRect(l + 2, o + 2, n - 4, i - 4), B.fillStyle = "#d8c9a0";
        for (let t = 0; t < 3; t++) B.fillRect(l + 10, o + 6 + 7 * t, n * (.5 - .12 * t), 3);
        break;
      case "carmodel":
        B.fillStyle = "rgba(0,0,0,.2)", f(B, l + 3, o + 4, n, i, 8), B.fill(), B.fillStyle = "#a33a2e", f(B, l, o, n, i, 9), B.fill(), B.fillStyle = "#b84a3c", f(B, l + 6, o + 5, n - 12, i - 10, 6), B.fill(), B.fillStyle = "#1d2a38", f(B, l + .24 * n, o + 7, .42 * n, i - 14, 5), B.fill(), B.fillStyle = "#15171b", B.beginPath(), B.arc(l + 14, o + 4, 5, 0, t), B.arc(l + n - 14, o + 4, 5, 0, t), B.arc(l + 14, o + i - 4, 5, 0, t), B.arc(l + n - 14, o + i - 4, 5, 0, t), B.fill();
        break;
      case "coffee":
        B.fillStyle = "#2e3138", B.fillRect(l, o, n, i), B.fillStyle = s ? "#555a62" : "#c9a86a", B.fillRect(l + 3, o + 4, n - 6, 5), B.fillStyle = "#e8e4da", B.fillRect(l + n / 2 - 3, o + i - 8, 6, 5);
        break;
      case "carts":
        B.fillStyle = "#9aa0a8", B.fillRect(l, o, n, i), B.strokeStyle = "#6e737b", B.lineWidth = 1.6;
        for (let t = 0; t < 3; t++) B.strokeRect(l + 4 + t * (n - 8) / 3, o + 4, (n - 8) / 3 - 5, i - 8);
        break;
      case "cooler":
        B.fillStyle = "#e8eaee", f(B, l, o + 6, n, i - 6, 2), B.fill(), B.fillStyle = s ? "#9aa0a8" : "#7ab0d4", f(B, l + 3, o, n - 6, 9, 3), B.fill(), B.fillStyle = "#5a5e66", B.fillRect(l + n / 2 - 2, o + i - 5, 4, 4);
        break;
      case "desk":
        B.fillStyle = "#5a4632", B.fillRect(l, o, n, i), B.fillStyle = "#e8e4da", B.fillRect(l + 6, o + 5, 16, 11), B.fillStyle = "#15171b", B.fillRect(l + n - 24, o + 4, 14, 10), B.fillStyle = s ? "#22252b" : "#3a6ea8", B.fillRect(l + n - 22, o + 6, 10, 6);
        break;
      case "plant":
        s ? (B.fillStyle = "#8a5a3a", B.beginPath(), B.arc(l + n / 2, o + i / 2 + 2, 6, 0, t), B.fill()) : (B.fillStyle = "#8a5a3a", f(B, l + 2, o + i - 10, n - 4, 10, 2), B.fill(), B.fillStyle = "#4a7a3a", B.beginPath(), B.arc(l + n / 2, o + i / 2 - 2, 7, 0, t), B.arc(l + n / 2 - 5, o + i / 2 + 2, 5, 0, t), B.arc(l + n / 2 + 5, o + i / 2 + 2, 5, 0, t), B.fill());
        break;
      case "reg":
        B.fillStyle = "#2a2d33", B.fillRect(l, o, n, i), B.fillStyle = s ? "#555a62" : "#4a8a5a", B.fillRect(l + 2, o + 2, n - 8, 4), B.fillStyle = "#888e98", B.fillRect(l + 2, o + 7, n - 4, 3);
        break;
      case "atm":
        B.fillStyle = "#2e3a44", f(B, l, o, n, i, 3), B.fill(), B.fillStyle = s ? "#22252b" : "#9fd8e8", B.fillRect(l + 4, o + 5, n - 8, 10), B.fillStyle = "#555a62", B.fillRect(l + 5, o + 19, n - 10, 4), B.fillStyle = "#1a1d22", B.fillRect(l + n / 2 - 5, o + i - 9, 10, 6);
        break;
      case "waitrow":
        B.strokeStyle = "#3a3e46", B.lineWidth = 2, B.beginPath(), B.moveTo(l, o + i / 2), B.lineTo(l + n, o + i / 2), B.stroke();
        for (let t = 0; t < Math.floor(n / 20); t++) B.fillStyle = "#3e6a9a", f(B, l + 3 + 20 * t, o, 14, i, 2), B.fill(), B.fillStyle = "rgba(255,255,255,.18)", f(B, l + 5 + 20 * t, o + 2, 10, 4, 2), B.fill();
        break;
      case "cctv":
        B.strokeStyle = "#22252b", B.lineWidth = 2, B.beginPath(), B.moveTo(l + n / 2, o + i), B.lineTo(l + n / 2, o + i / 2 + 2), B.stroke(), B.fillStyle = "#2e3138", f(B, l, o, n, .72 * i, 2), B.fill(), B.fillStyle = "#e8e4da", B.fillRect(l + 2, o + 2, 3, .72 * i - 4), Math.floor(2 * tl) % 2 && (B.fillStyle = "#e04a3a", B.fillRect(l + n - 4, o + 2, 2, 2));
        break;
      case "ammowall":
        // [v30] 탄약 진열장 — 탄약 상자들이 꽂힌 선반
        B.fillStyle = "#33363c", B.fillRect(l, o, n, i), B.fillStyle = "#454a52", B.fillRect(l, o, n, 3);
        for (let aw = 0; aw < 5; aw++) {
          const ax = l + 7 + aw * (n - 14) / 5;
          B.fillStyle = aw % 2 ? "#6a5a2e" : "#4a5a3a", f(B, ax, o + 4, (n - 14) / 5 - 4, i - 8, 1.5), B.fill(), B.fillStyle = "rgba(240,220,140,.8)", B.fillRect(ax + 2, o + 5, (n - 14) / 5 - 8, 2), B.fillStyle = "rgba(0,0,0,.3)", B.fillRect(ax + 2, o + (i - 6), (n - 14) / 5 - 8, 2)
        }
        break;
      case "vestrack":
        // [v30] 방탄복 거치대 — 조끼 2벌이 걸려 있다
        B.fillStyle = "#2c2f36", B.fillRect(l, o, n, i);
        for (let vw = 0; vw < 2; vw++) {
          const vx = l + 12 + vw * (n / 2);
          B.fillStyle = vw ? "#31363e" : "#262b33", f(B, vx, o + 2, n / 2 - 20, i - 4, 4), B.fill(), B.fillStyle = "rgba(255,255,255,.1)", B.fillRect(vx + 2, o + 4, n / 2 - 24, 3), B.fillStyle = "#1a1e24", B.fillRect(vx + 4, o + i / 2 - 2, n / 2 - 28, 4), B.fillStyle = "#c9a24f", B.fillRect(vx + n / 2 - 22, o + i / 2 - 1, 4, 2)
        }
        break;
      case "bowrack":
        // [v30] 활 거치대
        B.fillStyle = "#3a2e22", B.fillRect(l, o, n, i);
        for (let bw = 0; bw < 2; bw++) {
          const bx = l + 16 + bw * (n - 30);
          B.strokeStyle = "#c9a86a", B.lineWidth = 2, B.beginPath(), B.arc(bx, o + i / 2, 8, Math.PI * .75, Math.PI * 1.25 + bw * .1), B.stroke(), B.strokeStyle = "rgba(230,230,230,.6)", B.lineWidth = .8, B.beginPath(), B.moveTo(bx + Math.cos(Math.PI * .75) * 8, o + i / 2 + Math.sin(Math.PI * .75) * 8), B.lineTo(bx + Math.cos(Math.PI * 1.25 + bw * .1) * 8, o + i / 2 + Math.sin(Math.PI * 1.25 + bw * .1) * 8), B.stroke()
        }
        break;
      case "dynocrates":
        // [v30] 다이너마이트 상자 — 빨간 봉지가 보이는 목재 상자
        B.fillStyle = "#7a5a34", f(B, l, o, n, i, 2), B.fill(), B.strokeStyle = "#5a4024", B.lineWidth = 1.2, B.strokeRect(l + 1, o + 1, n - 2, i - 2);
        for (let dw = 0; dw < 3; dw++) B.fillStyle = "#b8362e", B.fillRect(l + 5 + dw * 10, o + 4, 6, i - 8), B.fillStyle = "#e8d8b0", B.fillRect(l + 7 + dw * 10, o + 2, 2, 3);
        break;
      case "meleecase":
        // [v30] 근접무기 케이스 — 장검·카람빗 진열
        B.fillStyle = "#2c2f36", B.fillRect(l, o, n, i), B.fillStyle = "rgba(158,196,212,.3)", B.fillRect(l + 2, o + 2, n - 4, i - 4), B.strokeStyle = "#c8ccd2", B.lineWidth = 1.6, B.beginPath(), B.moveTo(l + 8, o + i / 2), B.lineTo(l + n - 12, o + i / 2), B.stroke(), B.fillStyle = "#6a4a2c", B.fillRect(l + 4, o + i / 2 - 1.6, 6, 3.2), B.strokeStyle = "#8a8f96", B.lineWidth = 1, B.beginPath(), B.arc(l + n / 2 - 8, o + i / 2, 4, -.6, 2.2), B.stroke();
        break;
      case "campole":
        // [v30] CCTV 기둥
        B.fillStyle = "rgba(0,0,0,.16)", B.beginPath(), B.ellipse(l + n / 2 + 2, o + i / 2 + 3, 6, 4, 0, 0, t), B.fill(), B.fillStyle = "#3a3e46", B.beginPath(), B.arc(l + n / 2, o + i / 2, 4.6, 0, t), B.fill(), B.fillStyle = "#555a62", B.beginPath(), B.arc(l + n / 2, o + i / 2, 2.2, 0, t), B.fill();
        break;
      case "busshelter":
        // [v30] 버스 정류장 쉼터 — 벤치 + 지붕 + 후면 유리
        {
          const vert = Math.abs(a.face || 0) < 1;
          if (vert) {
            B.fillStyle = "rgba(0,0,0,.15)", f(B, l + 3, o + 4, n, i, 3), B.fill();
            B.fillStyle = "rgba(170,190,205,.5)", B.fillRect(l + 2, o + 2, 4, i - 4), B.fillRect(l + n - 6, o + 2, 4, i - 4);
            B.fillStyle = "#5a626c", B.fillRect(l, o, n, 5), B.fillRect(l, o + i - 5, n, 5);
            B.fillStyle = "#8a929e", B.fillRect(l + 4, o + 6, 5, i - 12), B.fillRect(l + n - 9, o + 6, 5, i - 12);
            B.fillStyle = "#3a6a9a", B.fillRect(l + 11, o + 6, n - 22, 3.4), B.fillRect(l + 11, o + i / 2 - 1.7, n - 22, 3.4), B.fillRect(l + 11, o + i - 9.4, n - 22, 3.4)
          } else {
            B.fillStyle = "rgba(0,0,0,.15)", f(B, l + 3, o + 4, n, i, 3), B.fill();
            B.fillStyle = "rgba(170,190,205,.5)", B.fillRect(l + 2, o + 2, n - 4, 4), B.fillRect(l + 2, o + i - 6, n - 4, 4);
            B.fillStyle = "#5a626c", B.fillRect(l, o, 5, i), B.fillRect(l + n - 5, o, 5, i);
            B.fillStyle = "#8a929e", B.fillRect(l + 6, o + 4, n - 12, 5), B.fillRect(l + 6, o + i - 9, n - 12, 5);
            B.fillStyle = "#3a6a9a", B.fillRect(l + 6, o + 11, 3.4, i - 22), B.fillRect(l + n / 2 - 1.7, o + 11, 3.4, i - 22), B.fillRect(l + n - 9.4, o + 11, 3.4, i - 22)
          }
        }
        break;
      case "belt":
        B.fillStyle = "#22252b", B.fillRect(l, o, n, i), B.fillStyle = "#3a3e46";
        for (let t = l + 2; t < l + n - 6; t += 8) B.fillRect(t, o + 2, 4, i - 4);
        s || (B.fillStyle = "#c9a24f", B.fillRect(l + .55 * n, o - 3, 14, 5));
        break;
      case "produce":
        B.fillStyle = "#7a5a3a", B.fillRect(l, o, n, i), B.fillStyle = "#8a6a48", B.fillRect(l + 2, o + 2, n - 4, i - 6);
        {
          const e = s ? ["#555a62"] : ["#c94f4f", "#e0a83a", "#4fae6d"];
          for (let a = 0; a < 6; a++) B.fillStyle = e[a % e.length], B.beginPath(), B.arc(l + 10 + a % 3 * ((n - 14) / 3), o + 9 + 13 * Math.floor(a / 3), 4.6, 0, t), B.fill()
        }
        break;
      case "target":
        B.fillStyle = "#f2efe6", B.fillRect(l, o, n, i), B.strokeStyle = "#b8362e", B.lineWidth = 1.6;
        {
          const e = Math.min(n, i) / 2 - 1;
          B.beginPath(), B.arc(l + n / 2, o + i / 2, e, 0, t), B.stroke(), B.beginPath(), B.arc(l + n / 2, o + i / 2, e / 2, 0, t), B.stroke(), B.fillStyle = "#b8362e", B.beginPath(), B.arc(l + n / 2, o + i / 2, 2, 0, t), B.fill()
        }
        break;
      case "displaycase":
        B.fillStyle = "#2c2f36", B.fillRect(l, o, n, i), B.fillStyle = "rgba(158,196,212,.35)", B.fillRect(l + 2, o + 2, n - 4, i - 4), B.strokeStyle = "rgba(255,255,255,.3)", B.lineWidth = 1;
        for (let t = 0; t < 2; t++) B.fillStyle = "#4a4f58", B.fillRect(l + 4, o + 8 + t * (i - 16) / 2, n - 8, 2.6);
        break;
      case "vending":
        if (B.fillStyle = "#a8332e", f(B, l, o, n, i, 2), B.fill(), B.fillStyle = "#1a1d22", B.fillRect(l + 3, o + 4, n - 6, .55 * i), !s)
          for (let t = 0; t < 4; t++) B.fillStyle = ["#e8e4da", "#e0a83a", "#7ab0d4", "#4fae6d"][t], B.fillRect(l + 5 + t * ((n - 10) / 4), o + 7, 4, 7);
        B.fillStyle = "#2e3138", B.fillRect(l + 4, o + .68 * i, n - 8, 6);
        break;
      case "dishes":
        B.fillStyle = "#e8e4da", B.beginPath(), B.arc(l + .28 * n, o + .5 * i, 5, 0, t), B.arc(l + .72 * n, o + .5 * i, 5, 0, t), B.fill(), B.fillStyle = "#b8362e", B.beginPath(), B.arc(l + .28 * n, o + .5 * i, 2.6, 0, t), B.arc(l + .72 * n, o + .5 * i, 2.6, 0, t), B.fill();
        break;
      case "fence":
        if (B.strokeStyle = "#7a8088", B.lineWidth = 2.4, n > i) {
          B.beginPath(), B.moveTo(l, o + i / 2), B.lineTo(l + n, o + i / 2), B.stroke();
          for (let t = l; t <= l + n; t += 22) B.beginPath(), B.moveTo(t, o - 3), B.lineTo(t, o + i + 3), B.stroke()
        } else {
          B.beginPath(), B.moveTo(l + n / 2, o), B.lineTo(l + n / 2, o + i), B.stroke();
          for (let t = o; t <= o + i; t += 22) B.beginPath(), B.moveTo(l - 3, t), B.lineTo(l + n + 3, t), B.stroke()
        }
        break;
      case "goal": {
        const t = a.mouth || 1,
          e = t > 0 ? l : l + n,
          r = t > 0 ? l + n : l;
        B.strokeStyle = "#fafafa", B.lineWidth = 3, B.beginPath(), B.moveTo(e, o), B.lineTo(e, o + i), B.stroke(), B.lineWidth = 2.6, B.beginPath(), B.moveTo(e, o), B.lineTo(r, o + 3), B.stroke(), B.beginPath(), B.moveTo(e, o + i), B.lineTo(r, o + i - 3), B.stroke(), B.beginPath(), B.moveTo(r, o + 3), B.lineTo(r, o + i - 3), B.stroke(), B.fillStyle = "#fafafa", B.beginPath(), B.arc(e, o, 2.8, 0, t), B.arc(e, o + i, 2.8, 0, t), B.fill(), B.lineWidth = .8, B.strokeStyle = "rgba(245,245,245,.5)";
        for (let t = o + 5; t < o + i - 1; t += 6) B.beginPath(), B.moveTo(e, t), B.lineTo(r, t), B.stroke();
        for (let t = Math.min(e, r) + 3; t < Math.max(e, r); t += 5) B.beginPath(), B.moveTo(t, o + 3), B.lineTo(t, o + i - 3), B.stroke();
        break
      }
      case "busstop":
        B.fillStyle = "rgba(0,0,0,.14)", B.beginPath(), B.ellipse(l + n / 2 + 2, o + i / 2 + 2, 8, 6, 0, 0, t), B.fill(), B.fillStyle = "#3a3e46", B.beginPath(), B.arc(l + n / 2, o + i / 2, 4.4, 0, t), B.fill(), B.fillStyle = "#2a5a8a", B.save(), B.translate(l + n / 2, o - 7), B.rotate(-.08), f(B, -10, -11, 20, 22, 3), B.fill(), B.fillStyle = "#eef2f6", B.font = "bold 8px sans-serif", B.textAlign = "center", B.fillText("BUS", 0, 3), B.restore();
        break;
      case "stall":
        B.fillStyle = "rgba(0,0,0,.16)", f(B, l + 3, o + 4, n, i, 3), B.fill(), B.fillStyle = "#8a6a46", f(B, l, o, n, i, 3), B.fill(), B.fillStyle = "#a8875b", f(B, l + 2, o + 2, n - 4, i - 8, 2), B.fill();
        for (let t = 0; t < 7; t++) B.fillStyle = t % 2 ? "#e8e4da" : "#c23a30", B.fillRect(l + t * (n / 7), o - 14, n / 7, 10);
        B.strokeStyle = "#7a5a3a", B.lineWidth = 1.4, B.beginPath(), B.moveTo(l + 4, o - 14), B.lineTo(l + 4, o + 2), B.moveTo(l + n - 4, o - 14), B.lineTo(l + n - 4, o + 2), B.stroke(), B.fillStyle = "#3a3e46", B.beginPath(), B.arc(l + .28 * n, o + .5 * i, 7.5, 0, t), B.fill(), B.fillStyle = "#5a5f66", B.beginPath(), B.arc(l + .28 * n, o + .5 * i, 5.6, 0, t), B.fill(), B.fillStyle = "#c23a30", B.beginPath(), B.arc(l + .28 * n, o + .5 * i, 3.4, 0, t), B.fill(), B.fillStyle = "#d8b23a", B.beginPath(), B.arc(l + .72 * n, o + .45 * i, 5, 0, t), B.fill();
        break;
      case "bed":
        B.fillStyle = "rgba(0,0,0,.12)", f(B, l + 3, o + 4, n, i, 4), B.fill(), B.fillStyle = "#8a9098", f(B, l, o, n, i, 4), B.fill(), B.fillStyle = "#eef0f2", f(B, l + 2, o + 2, n - 4, i - 4, 3), B.fill(), B.fillStyle = "#d8dde2", f(B, l + 3, o + 3, n - 6, 6, 2.5), B.fill(), B.fillStyle = "#b8c0c8", B.fillRect(l + .42 * n, o + 2, 3, i - 4);
        break;
      case "medcounter":
        B.fillStyle = "#3a5a6a", B.fillRect(l, o, n, i), B.fillStyle = "#e4e8ea", B.fillRect(l + 1, o + 1, n - 2, i - 8), B.fillStyle = "rgba(255,255,255,.9)", B.beginPath(), B.arc(l + 8, o + i / 2, 4.6, 0, t), B.fill(), B.fillStyle = "#c23a30", B.fillRect(l + 5.8, o + i / 2 - 3, 4.4, 6), B.fillRect(l + 5, o + i / 2 - 2.2, 6, 4.4);
        break;
      case "cellbars":
        if (B.fillStyle = "#23262c", B.fillRect(l - 1, o - 1, n + 2, i + 2), B.strokeStyle = "#6a707a", B.lineWidth = 2.4, n >= i)
          for (let t = l + 2; t < l + n - 1; t += 6.5) B.beginPath(), B.moveTo(t, o), B.lineTo(t, o + i), B.stroke();
        else
          for (let t = o + 2; t < o + i - 1; t += 6.5) B.beginPath(), B.moveTo(l, t), B.lineTo(l + n, t), B.stroke();
        B.strokeStyle = "#8a919c", B.lineWidth = 1, n >= i ? (B.beginPath(), B.moveTo(l, o + i / 2), B.lineTo(l + n, o + i / 2), B.stroke()) : (B.beginPath(), B.moveTo(l + n / 2, o), B.lineTo(l + n / 2, o + i), B.stroke());
        break;
      case "lamppost":
        B.fillStyle = "#3a3e46", B.beginPath(), B.arc(l + n / 2, o + i / 2, 5, 0, t), B.fill(), B.fillStyle = "#555a62", B.beginPath(), B.arc(l + n / 2, o + i / 2, 2.4, 0, t), B.fill();
        break;
      case "hydrant":
        s ? (B.fillStyle = "#8a3a30", B.fillRect(l + 2, o + i / 2 - 3, n - 4, 6), B.fillStyle = "#b84a3a", B.beginPath(), B.arc(l + 3, o + i / 2, 5, 0, t), B.fill()) : (B.fillStyle = "#c23a30", f(B, l + 1, o - 1, n - 2, i + 2, 4), B.fill(), B.fillStyle = "#e8e8e8", B.beginPath(), B.arc(l + n / 2, o + i / 2, 2.6, 0, t), B.fill());
        break;
      case "trash":
        if (s) {
          B.fillStyle = "#4a5a4a", B.save(), B.translate(l + n / 2, o + i / 2), B.rotate(1.35), f(B, -9, -6, 18, 12, 3), B.fill(), B.restore(), B.fillStyle = "#6a7a5a";
          for (let a = 0; a < 4; a++) B.beginPath(), B.arc(l + e(-14, 14), o + e(6, 18), 2.4, 0, t), B.fill()
        } else B.fillStyle = "#4a5a4a", f(B, l, o, n, i, 3), B.fill(), B.fillStyle = "#5a6e5a", B.beginPath(), B.ellipse(l + n / 2, o + i / 2, n / 2 - 1, i / 2 - 1, 0, 0, t), B.fill();
        break;
      case "bench":
        s ? (B.fillStyle = "#8a6a4a", B.fillRect(l, o + 2, .6 * n, 5), B.fillRect(l + .5 * n, o + 6, .4 * n, 5)) : (B.fillStyle = "#6a4a2c", B.fillRect(l, o, n, i), B.fillStyle = "#a8875b", B.fillRect(l + 1, o + 1, n - 2, 4), B.fillRect(l + 1, o + 7, n - 2, 4), B.fillStyle = "#3a3a40", B.fillRect(l + 2, o - 3, 3, i + 6), B.fillRect(l + n - 5, o - 3, 3, i + 6));
        break;
      case "trunk": {
        const e = l + n / 2,
          a = o + i / 2;
        B.fillStyle = "rgba(0,0,0,.15)", B.beginPath(), B.ellipse(e + 3, a + 3, 7.4, 5.8, 0, 0, t), B.fill(), B.fillStyle = "#5d4326", B.beginPath(), B.ellipse(e, a, 6.6, 5.6, 0, 0, t), B.fill(), B.fillStyle = "#74552f", B.beginPath(), B.ellipse(e - 1.2, a - 1.6, 4.8, 3.9, 0, 0, t), B.fill(), B.strokeStyle = "rgba(50,34,18,.65)", B.lineWidth = 1, B.beginPath(), B.moveTo(e - 2.6, a - 3.2), B.lineTo(e - 1.6, a + 3.6), B.moveTo(e + 2.4, a - 3.6), B.lineTo(e + 1.5, a + 3.2), B.moveTo(e - .4, a - 4.2), B.lineTo(e - .1, a + 4), B.stroke();
        break
      }
    }
  }

  function En(e, a) {
    B.fillStyle = "rgba(0,0,0,.2)", B.fillRect(e.x + 7, e.y + 9, e.w, e.h), B.fillStyle = e.roofCol, B.fillRect(e.x, e.y, e.w, e.h), B.fillStyle = "rgba(255,255,255,.1)", B.fillRect(e.x + 7, e.y + 7, e.w - 14, e.h - 14), B.strokeStyle = "rgba(30,28,30,.55)", B.lineWidth = 6, B.strokeRect(e.x + 3, e.y + 3, e.w - 6, e.h - 6), B.strokeStyle = "rgba(255,255,255,.22)", B.lineWidth = 1.4, B.strokeRect(e.x + 6.5, e.y + 6.5, e.w - 13, e.h - 13);
    let l = Math.floor(1e5 * (e.seed || .5)) + 1;
    const o = () => (l = 16807 * l % 2147483647, l / 2147483647),
      n = Math.min(46, .22 * e.w),
      i = Math.min(38, .2 * e.h),
      r = e.x + 16 + o() * (e.w - n - 32),
      s = e.y + 16 + o() * (e.h - i - 32);
    B.fillStyle = "#6e6a66", B.fillRect(r, s, n, i), B.fillStyle = "rgba(0,0,0,.28)", B.fillRect(r, s, n, 4), B.fillStyle = "#4a4440", B.fillRect(r + n / 2 - 5, s + i - 7, 10, 7);
    const f = Math.max(2, Math.floor(e.w * e.h / 14e3));
    for (let a = 0; a < f; a++) {
      const a = e.x + 14 + o() * (e.w - 40),
        l = e.y + 14 + o() * (e.h - 36);
      a > r - 22 && a < r + n + 4 && l > s - 18 && l < s + i + 4 || (B.fillStyle = "#b9bbbf", B.fillRect(a, l, 20, 14), B.fillStyle = "#7d8086", B.beginPath(), B.arc(a + 6, l + 7, 4.4, 0, t), B.arc(a + 15, l + 7, 4.4, 0, t), B.fill())
    }
    if (e.w * e.h > 6e4) {
      const a = e.x + e.w - 40,
        l = e.y + e.h - 40;
      B.fillStyle = "#8a8e96", B.beginPath(), B.arc(a, l, 16, 0, t), B.fill(), B.fillStyle = "#a4a8b0", B.beginPath(), B.arc(a - 3, l - 3, 10, 0, t), B.fill()
    }
    a && (B.fillStyle = "#f0d28a", B.fillRect(r + n / 2 - 3, s + i - 5, 6, 4))
  }

  const DP = {
      def: { fr: "#20242a", fr2: "#454c56", fr3: "#8f959e", body: "#c3c8cf", bodyHi: "#d4d8de", win: "#9fb6c8", winHi: "rgba(225,240,252,.5)", hd: "#565e68", hdHi: "#8b939e" },
      bank: { fr: "#241c12", fr2: "#3d3020", fr3: "#8a744f", body: "#4a3524", bodyHi: "#5f4630", win: "#a8c4d4", winHi: "rgba(225,240,252,.4)", hd: "#c9a24f", hdHi: "#ecd28a", trim: "#c9a24f" },
      cars: { fr: "#1e2a34", fr2: "#33465a", fr3: "#8a9aa8", body: "#a9bccb", bodyHi: "#cfdde8", win: "#7fa8c4", winHi: "rgba(240,248,255,.55)", hd: "#2a5a8a", hdHi: "#5a8ab8" },
      guns: { fr: "#14161a", fr2: "#2c3138", fr3: "#5a626c", body: "#4a5058", bodyHi: "#5c646e", win: "#3a4a58", winHi: "rgba(160,200,230,.3)", hd: "#22262c", hdHi: "#4a525c" },
      rest: { fr: "#241812", fr2: "#3f2c1c", fr3: "#8a6a44", body: "#6e4e30", bodyHi: "#8a6440", win: "#a8c4d4", winHi: "rgba(225,240,252,.4)", hd: "#3a2a18", hdHi: "#6a5238" },
      pc: { fr: "#101318", fr2: "#232830", fr3: "#4a5560", body: "#2c313c", bodyHi: "#3c434f", win: "#4a7ea8", winHi: "rgba(140,200,255,.45)", hd: "#1a1e26", hdHi: "#3a4450" },
      cu: { fr: "#1a2420", fr2: "#2e4038", fr3: "#8aa89a", body: "#cfd8de", bodyHi: "#e8eef2", win: "#9ec8b8", winHi: "rgba(240,255,248,.5)", hd: "#2a7a3a", hdHi: "#5aa86a" },
      mart: { fr: "#241616", fr2: "#3c2828", fr3: "#a88a8a", body: "#b8c8d2", bodyHi: "#d8e4ea", win: "#8fb8d8", winHi: "rgba(235,245,255,.5)", hd: "#8a3a2a", hdHi: "#b85a44" },
      hospital: { fr: "#1c2226", fr2: "#3a444c", fr3: "#aeb6bc", body: "#e4e8ec", bodyHi: "#f4f8fa", win: "#a8c8d8", winHi: "rgba(230,244,252,.5)", hd: "#6a727c", hdHi: "#9aa4ae" },
      police: { fr: "#101820", fr2: "#243444", fr3: "#6a7e94", body: "#3a4a5e", bodyHi: "#4c5f76", win: "#8fb0cc", winHi: "rgba(210,232,250,.4)", hd: "#1f3a66", hdHi: "#4a6a9a" }
    };
