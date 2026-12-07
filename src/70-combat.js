  // [v19] 수류탄 투척 + 폭발
  const Gr = [];

  function throwGrenade(chg) {
    // [v30] 충전 투척 — chg(0~1)에 따라 비거리가 달라진다. 핀을 뽑은 순간부터
    // 뇌관이 타오르기 시작(쿡 가능), 놓는 순간 던진다.
    const o = Hl(),
      wd = _a[El()] || _a.grenade,
      v = (140 + 360 * (void 0 === chg ? .7 : chg)) + Math.hypot(Ua.vx, Ua.vy) * .4;
    Gr.push({
      x: Ua.x + Math.cos(o) * 16,
      y: Ua.y + Math.sin(o) * 16,
      vx: Math.cos(o) * v + .5 * Ua.vx,
      vy: Math.sin(o) * v + .5 * Ua.vy,
      rot: e(0, t),
      fuse: wd.big ? 2.6 : 2.1,
      big: !!wd.big,
      roll: e(-1.4, 1.4)
    }), L.swing(), Ua.grThrowT = .22
  }

  function explodeGrenade(t2, e2, big) {
    // [v30] 폭발 정교화 — 백색 섬광 → 팽창하는 충격파 링 → 화구(플리커) →
    // 3D 파편·토사 → 그을음 데칼 → 오래 남는 연기 기둥. 다이너마이트는 대형.
    big = !!big;
    const BR = big ? 152 : 118,
      boomVol = l(1 - Math.hypot(t2 - Ua.x, e2 - Ua.y) / 1300, .15, 1);
    L.boom(boomVol), big && setTimeout(() => L.boom(.5 * boomVol), 90);
    // 백색 섬광 + 충격파 링(2겹)
    ba(t2, e2, "rgba(255,255,235,.95)", 3, BR * 1.45, .16),
    ba(t2, e2, "rgba(255,205,110,.8)", 8, BR * 1.18, .34),
    ba(t2, e2, "rgba(255,120,50,.5)", 16, BR * .95, .5),
    ba(t2, e2, "rgba(120,110,100,.35)", BR * .4, BR * 1.6, .8);
    // 그을음 데칼
    Zt.push({
      x: t2,
      y: e2,
      r: big ? 34 : 26
    });
    // 화구 파티클
    for (let fi = 0; fi < (big ? 36 : 26); fi++) {
      const fa2 = e(0, t),
        fv = e(90, big ? 560 : 460);
      g.push({
        x: t2, y: e2,
        vx: Math.cos(fa2) * fv, vy: Math.sin(fa2) * fv,
        r: e(3, big ? 9 : 7), gr: 20,
        life: e(.3, .75), max: .75, a: .6,
        spr: Math.random() < .62 ? (Math.random() < .4 ? "#ffd23a" : "#e8862a") : "#3a3a40",
        drag: 3, ph: e(0, t)
      })
    }
    // 토사·파편(3D)
    for (let di = 0; di < (big ? 16 : 11); di++) {
      const da2 = e(0, t), dv = e(120, 420);
      p.push({
        x: t2, y: e2, z: e(2, 8),
        vx: Math.cos(da2) * dv, vy: Math.sin(da2) * dv, vz: e(120, 330),
        rot: e(0, t), vr: e(-20, 20), w: e(2, 5), h: e(1.5, 3),
        col: Math.random() < .5 ? "#6a6154" : "#3a3a40",
        life: e(.5, 1), max: 1
      })
    }
    // 연기 기둥
    for (let si = 0; si < 10; si++) g.push({
      x: t2 + e(-10, 10), y: e2 + e(-10, 10),
      vx: e(-12, 12), vy: e(-58, -16),
      r: e(7, 15), gr: 14,
      life: e(1.2, 2.4), max: 2.4, a: .45,
      spr: "#26262a", drag: 1.2, ph: e(0, t)
    });
    Za.kx += e(-14, 14) * (big ? 1.6 : 1), Za.ky += e(-14, 14) * (big ? 1.6 : 1), xg(t2, e2, big ? 620 : 480);
    // [v38] 전면 백색 플래시 — 폭발이 월드 파티클로만 연출돼 '가까이 터졌다'는 체감이 약했다.
    // 거리에 비례해 강도를 주고, 화면이 꽉 차는 근접 폭발일수록 세게 번쩍인다.
    window.scrFlash38 = Math.max(window.scrFlash38 || 0, l(1 - Math.hypot(t2 - Ua.x, e2 - Ua.y) / 460, 0, 1) * (big ? .8 : .6));
    for (let i2 = 0; i2 < 26; i2++) {
      const a2 = e(0, t),
        n2 = e(120, 420);
      g.push({
        x: t2,
        y: e2,
        vx: Math.cos(a2) * n2,
        vy: Math.sin(a2) * n2,
        r: e(3, 7),
        gr: 18,
        life: e(.3, .7),
        max: .7,
        a: .55,
        spr: Math.random() < .6 ? "#e8862a" : "#3a3a40",
        drag: 3,
        ph: e(0, t)
      })
    }
    const R2 = big ? 155 : 118, RDMG = big ? 118 : 95;
    for (const c2 of C)
      if (!c2.dead && s(c2.x, c2.y, t2, e2) < R2 * R2) {
        const d2 = Math.sqrt(s(c2.x, c2.y, t2, e2)),
          a2 = Math.atan2(c2.y - e2, c2.x - t2);
        Na(c2, RDMG * (1 - d2 / R2) + 25, a2, "boom", 2)
      }
    for (const c2 of R)
      if (!c2.dead && s(c2.x, c2.y, t2, e2) < R2 * R2) {
        const d2 = Math.sqrt(s(c2.x, c2.y, t2, e2)),
          a2 = Math.atan2(c2.y - e2, c2.x - t2);
        Na(c2, RDMG * (1 - d2 / R2) + 25, a2, "boom", 2)
      }
    !Ua.dead && s(Ua.x, Ua.y, t2, e2) < R2 * R2 && Ol((big ? 108 : 85) * (1 - Math.sqrt(s(Ua.x, Ua.y, t2, e2)) / R2) + 20, Math.atan2(Ua.y - e2, Ua.x - t2), "boom");
    for (const c2 of A) !c2.wrecked && s(c2.x, c2.y, t2, e2) < (big ? 185 : 150) * (big ? 185 : 150) && (c2.hp -= big ? 130 : 90, c2.flashT = .2, c2.hp <= 0 && cn(c2));
    for (const c2 of ft) c2.hp && !c2.broken && s(c2.x + c2.w / 2, c2.y + c2.h / 2, t2, e2) < 135 * 135 && wa(c2, big ? 120 : 85);
    witnessAtrocity(t2, e2, big ? 2 : 1.6, !0), vo(big ? 2.8 : 2.2, t2, e2, !0)
  }

  function zl() {
    const t = El(),
      e = _a[t];
    if ("gun" !== e.kind || Ua.reload >= 0 || Ua.holT >= 0) return;
    const a = Ua.ammo[t];
    a.mag >= e.mag || a.res <= 0 || (Ua.reload = 0, Ua.reloadT = e.reload, Ua.magOut = Ua.magIn = Ua.slideRel = !1)
  }

  function Ol(t, a, l) {
    if (!(Ua.dead || t <= 0))
      if (Ua.veh) Ua.veh.hp -= .6 * t;
      else {
        if (Ua.sitting && (Ua.sitting = null), Ua.guard && "melee" === l && Ua.st > 2 && Number.isFinite(a)) {
          const t = a + Math.PI;
          if (Math.abs(r(Ua.ang, t)) < 1.35) {
            Ua.st = Math.max(0, Ua.st - 7), Ja = Math.min(1, Ja + .09);
            const t = Ua.x - 11 * Math.cos(a),
              l = Ua.y - 11 * Math.sin(a);
            ba(t, l, "rgba(255,235,180,.95)", 3, 16, .18);
            for (let o = 0; o < 4; o++) x.push({
              x: t,
              y: l,
              vx: Math.cos(a + e(-1.2, 1.2)) * e(90, 190),
              vy: Math.sin(a + e(-1.2, 1.2)) * e(90, 190),
              life: e(.06, .12),
              max: .12,
              drag: 6,
              len: 1,
              w: 1
            });
            return L.thud(0, .55), void(Ua.st <= 2 && (Ua.guard = !1, Ml("가드가 무너졌다!")))
          }
        }
        Ua.armor && "melee" !== l && (Ua.armor.hp -= t * .8, t *= "boom" === l ? .8 : .42, Ua.armor.hp <= 0 && (Ua.armor = null, Ml("방탄복이 파손됐다!"))), Ua.hp -= t, Ua.hurtT = .25,
        // [v38] 피격 방향 — 렌더링이 이 각도를 읽어 화면 가장자리에 지시 플래시를 그린다.
        // 기존엔 알 수 없는 방향의 공격을 '전체 화면 빨강 0.25초'로만 알아차렸다.
        // 인자 a는 '공격원 → 플레이어' 방향이라, 표시용인 '플레이어 → 공격원'으로 +π 돌려 저장.
        Number.isFinite(a) && (Ua.hurtDir = a + Math.PI),
        // [v38] 피격 히트스톱 — 적을 맞힐 때만 Qa(슬로우)가 걸려 내가 맞을 땐 무반응이었다.
        Qa = Math.max(Qa, Math.min(.06, .02 + .0016 * t)),
        Ja = Math.min(1, Ja + .3), v.push({
          x: Ua.x + e(-4, 4),
          y: Ua.y + e(-4, 4),
          r: e(2, 4),
          col: "#7a1e18",
          a: .4,
          age: 0,
          fade: 20
        }), L.hurt(0, 1), Ua.robT >= 0 && jl(), Ua.hp < 1 && (Ua.hp = 0, Ua.dead = !0, Ua.deadT = 0, Ua.guard = !1, Ua.aiming = !1,
        // [v38] 사망 오버레이를 즉시 팝하지 않는다 — 기존엔 죽은 순간 88% 불투명 검정으로
        // 튕겨 '무엇에 맞아 죽었는지'를 한 프레임도 못 봤다. 0.45초 뒤 페이드 인으로 바꿔
        // 죽음의 원인(위치·가해자)을 볼 시간을 준다. (부활 타이머 deadT 2.6초는 그대로 유지)
        function() {
          const g = ++window.deathGate38;
          setTimeout(() => { Ua.dead && window.deathGate38 === g && ul.classList.add("on") }, 450)
        }(),
        L.scream(0, 1))
      }
  }
  window.addEventListener("keydown", t => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(t.code) && t.preventDefault(), el) {
      L.init();
      // [v38] 인벤토리 우선 처리 — al(일시정지 게이트) 체크보다 먼저 잡아야 T/ESC가 먹는다.
      // 기존 순서에선 인벤토리가 열려 있어도 al이 먼저 잡혀 T/ESC가 무시됐고,
      // ESC는 dn()이 al만 끄고 패널을 남겨 '게임은 재개·UI는 그대로'가 됐다.
      if (invOn30) {
        if (("KeyT" === t.code || "Escape" === t.code) && !t.repeat) closeInv30();
        return
      }
      if (al) return xn ? void("Escape" === t.code || "KeyE" === t.code ? xn && (xn = !1, al = !1, pn.classList.remove("on")) : /^Digit[0-9]$/.test(t.code) ? mn(t.code.slice(5)) : /^Numpad[0-9]$/.test(t.code) ? mn(t.code.slice(6)) : "KeyC" === t.code || "Backspace" === t.code ? mn("C") : "Enter" !== t.code && "NumpadEnter" !== t.code && "Space" !== t.code || mn("OK")) : void("KeyE" !== t.code && "Escape" !== t.code || (trunkOn30 && "KeyE" === t.code ? (trunkOn30.trunkOpen = !1, trunkOn30 = null) : 0, dn()));
      // [v30] T — 전체 인벤토리, ESC로도 닫기
      if ("KeyT" === t.code && !t.repeat) return toggleInv30();
      if ("Escape" === t.code && invOn30) return closeInv30();
      if ("KeyH" === t.code && !t.repeat) {
        const t = document.getElementById("help"),
          e = document.getElementById("helpHint"),
          a = "block" !== t.style.display;
        return t.style.display = a ? "block" : "none", e.style.display = a ? "none" : "block", void(a && L.door())
      }
      if ("Equal" !== t.code && "NumpadAdd" !== t.code || Ll(1.12), "Minus" !== t.code && "NumpadSubtract" !== t.code || Ll(1 / 1.12), "Digit0" !== t.code && "Numpad0" !== t.code || (Il = 1), Ya[t.code] = !0, !t.repeat && ("KeyR" === t.code && zl(), "KeyM" === t.code && Ml(L.toggleMute() ? "소리 끔" : "소리 켬"), "KeyL" === t.code && useGear45("flashlight"), "KeyE" === t.code && (ll = !0), "KeyF" === t.code && (Ua.veh ? (L.horn(), xo(Ua.x, Ua.y, 160, !1)) : Ua.grab ? Ua.grab.p = Math.min(1, Ua.grab.p + .075) : tryGrab30()), "KeyQ" === t.code && Ua.inv.length > 1 && Bl((Ua.slot + 1) % Ua.inv.length), t.code.startsWith("Digit"))) {
        const e = parseInt(t.code.slice(5), 10) - 1;
        // [v30.1] 트렁크 HUD가 열려 있으면 숫자키는 무기 선택 대신 트렁크 물건 꺼내기
        if (trunkOn30 && e >= 0 && e < trunkOn30.trunk.length) {
          trunkAction30(trunkOn30, "out", e);
          return
        }
        // [v21] 가게 안에서 1번 — 가장 가까운 직원에게 돈을 내놓으라고 요구한다(강도)
        if (!(0 === e && shopRob())) {
          // [v30] 1~5 무기 · 6~9 음식 · Q로 전체 무기 순환(T에서도 클릭 장착)
          // [v30.2] 1~8 = 무기 슬롯 우선 — 총기 판매점으로 무기가 늘어 6번 이후 무기(수류탄 등)를
          // 숫자키로 못 고르던 문제 수정. 해당 번호의 무기 슬롯이 비어 있을 때만 6~9가 음식 선택.
          e >= 0 && e < 8 && e < Ua.inv.length ? Bl(e) : e >= 5 && e <= 8 && function(t) {
            Ua.fslot = Ua.fslot === t ? -1 : t, Rl()
          }(e - 5)
        }
      }
    }
  }), window.addEventListener("keyup", t => {
    Ya[t.code] = !1
  }), window.addEventListener("blur", () => {
    for (const t in Ya) Ya[t] = !1;
    Xa.down = !1, Xa.rdown = !1
  });
  const Dl = {
    guns: "무기상점",
    cars: "차량판매점",
    rest: "식당",
    cu: "편의점",
    mart: "마트",
    pc: "PC방",
    bank: "은행",
    police: "경찰서"
  };
  let ql = 0;
