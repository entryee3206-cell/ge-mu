  // ===== [v30] 무기상점 오픈 ==================================================
  const GUNSHOP_STOCK = [{
    id: "pistol",
    t: "wep",
    ds: "권총 · 15발 · 반신뢰 사이드암"
  }, {
    id: "smg",
    t: "wep",
    ds: "기관단총 · 30탄창 · 연사"
  }, {
    id: "shotgun",
    t: "wep",
    ds: "산탄총 · 7펠릿 · 근거리 학살"
  }, {
    id: "mg",
    t: "wep",
    ds: "기관총 · 60발 벨트 · 제압 사격"
  }, {
    id: "sniper",
    t: "wep",
    ds: "저격총 · 5발 · 한 방이 답이다"
  }, {
    id: "hmg",
    t: "wep",
    ds: "헤비 머신건 · 110발 · 들고 다니기 힘들다"
  }, {
    id: "bow",
    t: "wep",
    ds: "활 · 소음 없는 사격 · 화살은 회수 가능"
  }, {
    id: "baton",
    t: "wep",
    ds: "진압봉 · 제압용 충격"
  }, {
    id: "longsword",
    t: "wep",
    ds: "장검 · 넓은 범위 베기"
  }, {
    id: "karambit",
    t: "wep",
    ds: "카람빗 · 빠른 연격"
  }, {
    id: "grenade",
    t: "ammo3",
    ds: "수류탄 ×2 · 핀 뽑고 강도 조절"
  }, {
    id: "dynamite",
    t: "ammo3",
    ds: "다이너마이트 ×3 · 수류탄 상위호환"
  }, {
    id: "vest",
    t: "vest",
    ds: "방탄복 · 총탄 피해 대폭 감소(내구도 있음)"
  }];

  function gsStock30() {
    return GUNSHOP_STOCK
  }

  function renderGunShop() {
    const w = document.getElementById("shopTitle"),
      m = document.getElementById("shopMoney"),
      list = document.getElementById("shopItems");
    w.textContent = "무기상점 — 아저씨는 조금 무뚝뚝하다", m.textContent = "소지금 ₩" + c(Ua.money) + (Ua.armor ? " · 방탄복 착용 중(" + Math.round(Ua.armor.hp) + "%)" : "");
    let html = "";
    for (const it of gsStock30()) {
      const wd = _a[it.id];
      let owned = !1, label = "", price = 0, sub = it.ds;
      if ("wep" === it.t) {
        owned = Ua.inv.includes(it.id);
        price = wd.price;
        if (owned) {
          const ap = wd.ammoPack ? wd.ammoPrice + "원/" + wd.ammoPack + "발" : null;
          label = wd.name + " 보유중" + (ap ? " — 탄약 구매" : "");
          sub = ap ? "탄약 " + wd.ammoPack + "발 — ₩" + c(wd.ammoPrice) : "보유 중"
        } else label = wd.name + (wd.ammoName ? " (화살 " + wd.ammoPack + "발 포함)" : wd.mag ? " (탄창 포함)" : "")
      } else if ("ammo3" === it.t) {
        price = wd.price, label = wd.name + " ×2", sub = it.ds
      } else if ("vest" === it.t) {
        owned = !!Ua.armor, price = 22e4, label = "방탄복", sub = it.ds
      }
      html += '<div class="sitem' + (owned && "wep" !== it.t ? " owned" : "") + '" data-id="' + it.id + '" data-t="' + it.t + '"><div><div class="nm">' + label + '</div><div class="ds">' + sub + '</div></div><div class="pr">₩' + c(price) + "</div></div>"
    }
    list.innerHTML = html;
    for (const el of list.querySelectorAll(".sitem")) el.addEventListener("click", () => buyGunShop(el.dataset.id, el.dataset.t))
  }

  function buyGunShop(id, typ) {
    const it = GUNSHOP_STOCK.find(t => t.id === id),
      wd = _a[id];
    if (!it) return;
    let price = 0;
    if ("wep" === typ && Ua.inv.includes(id)) {
      if (!wd.ammoPack) return Ml("이미 보유 중이다");
      price = wd.ammoPrice
    } else if ("wep" === typ) price = wd.price;
    else if ("ammo3" === typ) price = wd.price;
    else price = 22e4;
    if (Ua.money < price) return Ml("돈이 부족하다 — ₩" + c(price)), void L.dry();
    Ua.money -= price, kl(), L.cash(), L.register();
    if ("wep" === typ) {
      if (!Ua.inv.includes(id)) {
        Ua.inv.push(id), Ua.ammo[id] = {
          mag: wd.mag || 0,
          res: (wd.ammoPack || 0) * (wd.ammoName ? 2 : 1) || 0
        }, "bow" === id && (Ua.ammo[id].res = wd.ammoPack * 2), Bl(Ua.inv.length - 1), Ml(wd.name + " 구매 — 전설의 시작이다"), Rl()
      } else {
        const a = Ua.ammo[id];
        a.res += wd.ammoPack || 0, Ml(wd.name + " 탄약 " + (wd.ammoPack || 0) + "발 구매"), Rl()
      }
    } else if ("ammo3" === typ) {
      Ua.ammo[id] ? Ua.ammo[id].res += 2 : Ua.ammo[id] = {
        mag: 0,
        res: 2
      }, Ua.inv.includes(id) || (Ua.inv.push(id), Bl(Ua.inv.length - 1)), Ml(wd.name + " 2개 구매"), Rl()
    } else {
      Ua.armor = {
        hp: 100
      }, Ml("방탄복 착용 — 이제 총알이 좀 덜 아프다"), Rl()
    }
    renderGunShop()
  }

  function openGunShop() {
    al = !0, renderGunShop(), pl.classList.add("on"), L.door()
  }

  // [v21] 가게 강도 — 1번: 직원에게 돈 내놓으라 요구. 무기가 무엇이냐에 따라 직원 반응이 달라진다.
  let shopRobPend = null,
    shopRobCd = 0;

  function shopRob() {
    if (Ua.dead || Ua.veh || Ua.sitting || Ua.robT >= 0 || Ua.bookT > 0) return !1;
    const bl = buildingAt(Ua.x, Ua.y);
    if (!bl || !bl.enter || "police" === bl.type || "hospital" === bl.type) return !1;
    let st = null,
      d0 = 16900;
    for (const n of R) {
      if (n.dead || n.downT > 0) continue;
      if ("staff" !== n.behavior && "guard" !== n.behavior && "clerk" !== n.role && "teller" !== n.role) continue;
      if (!sameSpace(n.x, n.y, Ua.x, Ua.y)) continue;
      const d = s(n.x, n.y, Ua.x, Ua.y);
      d < d0 && (d0 = d, st = n)
    }
    if (!st) return !1;
    if (shopRobCd > 0) return Ml("직원들이 이미 경계 중이다 — 잠시 기다려라"), !0;
    const w = El(),
      wd = _a[w],
      kind = wd && "gun" === wd.kind ? ("pistol" === w ? "pistol" : "smg" === w ? "smg" : "shotgun") : wd && "melee" === wd.kind && "fists" !== w ? "melee" : "fists";
    shopRobCd = 8;
    const px = Ua.x,
      py = Ua.y;
    if ("fists" === kind) {
      Ia(Ua, "돈 좀 내놓으시죠. 사정이 그렇습니다."), Ea(st, ["이런 건 장난이 아니에요!", "경찰을 부르겠습니다!", "나가주세요!"][a(0, 2)], "#f2f2ee"),
      vo(.25, px, py), st.threatByP = !0, st.reportT = Math.min(void 0 === st.reportT ? 99 : st.reportT, e(4, 7)), st.reported = !1,
      Ml("직원이 요구를 거절했다 — 경계가 시작됐다");
      for (const n of R)
        if (!n.dead && "guard" === n.behavior && sameSpace(n.x, n.y, Ua.x, Ua.y)) {
          n.threatByP = !0, n.reportT = Math.min(void 0 === n.reportT ? 99 : n.reportT, e(3, 5.5)), n.reported = !1;
          break
        }
    } else if ("melee" === kind) {
      Ia(Ua, "가만히 있어. 서랍에 있는 돈 다 꺼내."), Ea(st, ["으, 으으… 알았어요!", "진정하세요, 다 줄게요…"][a(0, 1)], "#f2f2ee"),
      vo(.5, px, py),
      st.payAnim = {
        t: 0,
        dur: 2.1
      },
      shopRobPend = {
        t: e(1.6, 2.4),
        amount: Math.round(e(15, 45)) * 1e3,
        src: "melee",
        staff: st
      },
      st.threatByP = !0, st.reportT = Math.min(void 0 === st.reportT ? 99 : st.reportT, e(2.5, 4.5)), st.reported = !1,
      Ml("직원이 떨면서 돈을 꺼낸다…");
    } else if ("pistol" === kind) {
      Ia(Ua, "비명 지르면 쏜다. 계산대 돈 전부 내놔."), Ea(st, ["샤, 사죄요!!", "잘못했어요! 다 가져가세요!!"][a(0, 1)], "#f2f2ee"),
      vo(.9, px, py), xg(px, py, 320),
      st.payAnim = {
        t: 0,
        dur: 1.8
      },
      shopRobPend = {
        t: e(1.2, 2),
        amount: Math.round(e(80, 140)) * 1e3,
        src: "pistol",
        staff: st
      },
      st.threatByP = !0, st.reportT = Math.min(void 0 === st.reportT ? 99 : st.reportT, e(2, 3.5)), st.reported = !1,
      Ql(st, px, py, "flee", e(2.2, 3), !0),
      Ml("직원이 계산대를 열었다 — 도망갈 준비를 해라");
    } else {
      Ia(Ua, "전부 열어. 하나라도 숨기면 여기 쏜다."), Ea(st, ["으아아아! 살려줘요!!", "도둑이야아아!!"][a(0, 1)], "#f2f2ee"),
      vo(1.3, px, py), xg(px, py, 460),
      st.payAnim = {
        t: 0,
        dur: 1.5
      },
      shopRobPend = {
        t: e(1, 1.6),
        amount: Math.round(e(150, 260)) * 1e3,
        src: "heavy",
        staff: st
      },
      st.threatByP = !0, st.reportT = Math.min(void 0 === st.reportT ? 99 : st.reportT, e(1.6, 2.8)), st.reported = !1,
      Ql(st, px, py, "flee", e(1.4, 2.2), !0),
      Ml("직원이 기절할 정도로 겁먹었다 — 큰돈이 나온다");
    }
    return !0
  }

  function Fl(t) {
    return {
      car: "승용차",
      taxi: "택시",
      police: "경찰차",
      bike: "자전거",
      bus: "버스",
      ambulance: "구급차"
    } [t] || "차량"
  }

  function Kl() {
    if (Ua.dead || al) return null;
    let bl30 = null;
    if (Ua.veh) return {
      type: "exit",
      label: "하차" + ("bike" === Ua.veh.kind ? "" : " · 연료 " + Math.round(Ua.veh.fuel ?? 100) + "%")
    };
    if (Ua.sitting) return {
      type: "stand",
      label: "일어나기"
    };
    let t = null,
      e = 1e9;
    const a = (a, l, o, n) => {
      const i = s(Ua.x, Ua.y, a, l);
      i < o * o && i < e && (e = i, t = n)
    };
    // [v30] 차량 상호작용 — 운전석(왼쪽) 문: 빈 차면 운전 탑승, 주인 있는 차면 끌어내기(힘겨루기).
    // 동승석(오른쪽) 문: 동승. 주행 중인 AI 차도 속도가 낮으면 시도 가능.
    for (const t of A) {
      if (t.wrecked) continue;
      const lc = carLocal(Ua.x, Ua.y, t);
      if (Math.abs(lc.x) > t.L / 2 + 26 || Math.abs(lc.y) > t.Wd / 2 + 30) continue;
      const distC = s(Ua.x, Ua.y, t.x, t.y);
      if (distC > 96 * 96) continue;
      if (t.jack) {
        a(Ua.x, Ua.y, 60, { type: "jackPush", v: t, label: "E 연타 — 운전자를 밀어내라!" });
        continue
      }
      if (t.jackCd > 0) continue;
      // [v30] 시내버스 — 정차 중이면 운전석 탑승(운행 인수), 주행 중이면 동승
      if (void 0 !== t.busLeg) {
        const rideB = Math.abs(t.v) > 14;
        a(t.x, t.y, 96, {
          type: "veh", v: t, seat: rideB ? "P" : "D",
          label: rideB ? "동승: 시내버스 (정류장에서 승하차)" : "탑승(운전): 시내버스"
        });
        continue
      }
      const sideL = lc.y < 0;
      // [v30] AI 주행 차량도 운전자가 있는 것으로 본다 — 운전석 문 = 끌어내기, 동승석 = 동승
      const busy = (t.driver && "player" !== t.driver) || !!t.ai;
      const empty = !busy;
      if (empty) a(t.x, t.y, 96, {
        type: "veh", v: t, seat: "D",
        label: "탑승(운전): " + Fl(t.kind)
      });
      else if (busy && sideL && !t.mission) a(t.x, t.y, 96, {
        type: "jack", v: t,
        label: "문을 열고 운전자 끌어내기" + ("police" === t.kind ? " (경고: 경찰차다!)" : "")
      });
      else if (t.ai && Math.abs(t.v) <= 120 || !sideL && (t.ai || t.driver) || busy && !sideL) a(t.x, t.y, 96, {
        type: "veh", v: t, seat: "P",
        label: "동승: " + Fl(t.kind) + (t.driver && "player" !== t.driver ? " (운전자와 함께)" : "")
      });
    }
    // [v15] 진열된 음식 집기
    for (const t of foodItems)
      if (!t.taken) {
        const e = FOODS[t.id];
        a(t.x, t.y, 38, {
          type: "food",
          f: t,
          label: "집기 — " + e.name + " (₩" + c(e.price) + ")"
        })
      } // [v15] 계산대 결제
    for (const t of ft)
      if ("counter" === t.kind && ("cu" === t.shop || "mart" === t.shop)) {
        const e = unpaidTotal();
        e > 0 && a(t.x + t.w / 2, t.y + t.h / 2, 56, {
          type: "pay",
          label: "계산하기 (₩" + c(e) + ")"
        })
      }
    // [v30] 무기상점 — 계산대에서 E: 장비 구매 UI
    for (const t of ft)
      if ("counter" === t.kind && "guns" === t.shop && !t.broken) a(t.x + t.w / 2, t.y + t.h / 2, 110, {
        type: "shopGuns",
        label: "총 구경하기 · 장비 구매"
      });
    // [v30] 트렁크 — 차량 후면에서 E. 열면 수납 UI.
    for (const t of A) {
      if (t.wrecked || Math.abs(t.v) > 20) continue; // [v30] 달리는 차 트렁크는 안 열린다
      const lc = carLocal(Ua.x, Ua.y, t);
      if (lc.x < -t.L / 2 - 4 && Math.abs(lc.x) < t.L / 2 + 40 && Math.abs(lc.y) < t.Wd / 2 + 16) a(t.x + Math.cos(t.ang) * -(t.L / 2), t.y + Math.sin(t.ang) * -(t.L / 2), 56, {
        type: "trunk",
        v: t,
        label: t.trunkOpen ? "트렁크 정리 · 닫기 (E)" : "트렁크 열기"
      })
    }
    // [v30] 제압한 사람/시체 끌고 가기
    if (Ua.drag) a(Ua.x, Ua.y, 90, {
      type: "dropDrag",
      v: Ua.drag.p || Ua.drag.c,
      label: Ua.drag.c ? "시체 내려놓기" : "놓아주기"
    });
    else {
      for (const t of R)
        if (!t.dead && t.downT > 0 && t.subdued && s(Ua.x, Ua.y, t.x, t.y) < 44 * 44) {
          a(t.x, t.y, 46, {
            type: "dragP",
            p: t,
            label: "끌고 가기 (이동은 느려진다)"
          });
          break
        }
      for (const t of w)
        if (s(Ua.x, Ua.y, t.x, t.y) < 38 * 38) {
          a(t.x, t.y, 40, {
            type: "dragC",
            c: t,
            label: "시체 옮기기 (발견되면 큰일 난다)"
          });
          break
        }
    }
    // [v34] 길고양이 쓰다듬기 — 가까이서 E. 도망가는 중엔 불가.
    for (const t2 of AN)
      if ("cat" === t2.kind && t2.fleeT <= 0 && t2.petT <= 0 && s(Ua.x, Ua.y, t2.x, t2.y) < 42 * 42) {
        a(t2.x, t2.y, 48, {
          type: "pet",
          v: t2,
          label: "길고양이 쓰다듬기"
        });
        break
      } // [v15] 음식을 들고 있을 때: 먹기 (다른 상호작용이 없을 때만 표시)
    if (!t && Ua.fslot >= 0 && Ua.foods[Ua.fslot]) {
      const e = FOODS[Ua.foods[Ua.fslot].id];
      return {
        type: "eatFood",
        label: "먹기 — " + e.name + " (체력+" + e.heal + ", 스태미너+" + e.st + ") · 좌클릭 던지기"
      }
    }
    for (const t of ft) {
      if (t.broken) continue;
      const e = t.x + t.w / 2,
        l = t.y + t.h / 2;
      t.sittable && a(e, l, 44, {
        type: "sit",
        p: t,
        label: t.bed ? "침대에 눕기" : "앉기"
      }), "stall" === t.kind && a(e, l, 60, {
        type: "stall",
        label: "떡볶이 사먹기 (₩4,000) — 체력 +20"
      }), "vaultdoor" === t.kind && a(e, l, 52, {
        type: "vault",
        label: "금고 문 — 비밀번호 입력"
      }), "hatch" === t.kind && a(e, l, 46, {
        type: "sewerIn",
        m: {
          x: e,
          y: l
        },
        label: "하수구 통로 — 지하로 내려가기"
      })
    }
    Ua.x > Ct.x && Ua.x < Ct.x + Ct.w && Ua.y > Ct.y && Ua.y < Ct.y + Ct.h && a(Ct.x + Ct.w / 2, Ct.y + 70, 320, {
      type: "heal",
      label: Ua.hp < Ua.maxHp ? "치료받기 (₩3,000) — 완전 회복" : "이용해주셔서 감사합니다"
    });
    for (const t of Xt) a(t.x, t.y, 46, {
      type: "sewerIn",
      m: t,
      label: "맨홀 — 하수도로 내려가기"
    });
    // [v15] 직원과 상호작용: 미결제 음식이 있으면 결제가 우선한다
    for (const t of R) {
      if (t.dead || t.downT > 0 || (t.talkT || 0) > 0 || !(an.has(t.state) || "sit" === t.state)) continue;
      const homeShop = t.homeShop || (t.home && t.home.shop);
      const staffPay = homeShop && ("cu" === homeShop || "mart" === homeShop) && unpaidTotal() > 0;
      // [v21] 대화(말 걸기) 기능 임시 비활성화 — 직원 결제만 남긴다
      if (staffPay) a(t.x, t.y, 58, {
        type: "pay",
        label: "직원에게 계산하기 (₩" + c(unpaidTotal()) + ")"
      });
      // [v43] 종합마트 점원 — 계산대까지 가지 않아도 E로 생활용품 상점을 연다.
      else if ("clerk45" === t.role) a(t.x, t.y, 70, {
        type: "shopMart45",
        label: "점원에게 생활용품 보기"
      });
      // [v30] 직원에게 E — 협박(강도). 플레이어가 상점·은행 안에 있을 때만(경찰서·병원 제외).
      else if (t.home && !t.home.cop && !t.home.doctor && !t.home.nurse && "trainer45" !== t.role && "clerk45" !== t.role && shopRobCd <= 0 && (bl30 = buildingAt(Ua.x, Ua.y)) && bl30.enter && "police" !== bl30.type && "hospital" !== bl30.type) a(t.x, t.y, 66, {
        type: "rob",
        label: "협박 — 돈을 내놓으라고 요구"
      })
    }
    for (const t of Jt) a(t.x, t.y, 46, {
      type: "sewerExit",
      e: t,
      label: "사다리 — 지상으로 올라가기"
    });
    // [v30] 문 상호작용 — 사거리 48→74px, 슬라이드 자동문도 E로 강제 개폐(열림 고정) 가능
    for (const t of rt) a(t.x + t.w / 2, t.y + t.h / 2, 74, {
      type: "door",
      d: t,
      label: (t.openT > 0 || t.open > .5) ? "문 닫기" : "문 열기"
    });
    // [v42] 헬스 기구·마트 계산대·낚시·주유/방화·농구공 프롬프트
    try { gymMartPrompts45(a) } catch (e45) {}
    // [v43] 광장 버스커 팁 케이스
    try { plazaPrompts46(a) } catch (e46) {}
    return t
  }

  function jl() {
    Ua.robT = -1, Ua.robP = null, xl.classList.remove("on"), L.alarmStop()
  }

  function Gl(l, o, n) {
    const i = {
      uni: Math.random() < .62 ? FeM[a(0, FeM.length - 1)] : Fe[a(0, Fe.length - 1)],
      pant: Ke[a(0, Ke.length - 1)],
      skin: ze[a(0, ze.length - 1)],
      hair: Oe[a(0, Oe.length - 1)]
    };
    Math.random() < .3 ? (i.bag = !0, i.bagCol = Ve[a(0, Ve.length - 1)], i.bagEdge = Je(i.bagCol, .7)) : Math.random() < .34 && (i.sbag = !0, i.sbagCol = Ve[a(0, Ve.length - 1)]);
    const r = Math.random();
    // [v19] 특이한 패션(모자·장식) 확률 대폭 하향 — 대부분 모자 없는 평범한 차림
    r < .022 ? (i.hat = "cap", i.hatCol = Ge[a(0, Ge.length - 1)]) : r < .04 ? (i.hat = "beanie", i.hatCol = Ge[a(0, Ge.length - 1)]) : r < .055 ? (i.hat = "brim", i.hatCol = Ge[a(0, Ge.length - 1)]) : r < .07 ? (i.hat = "bandana", i.hatCol = Ge[a(0, Ge.length - 1)]) : r < .085 && (i.hat = "headband", i.hatCol = Ge[a(0, Ge.length - 1)]), Math.random() < .06 && (i.gl = Math.random() < .75 ? "#2a2a30" : "#8a5a2a"), Math.random() < .08 && (i.jk = je[a(0, je.length - 1)]), i.shoe = De[a(0, De.length - 1)], i.ss = Math.random() < .42;
    const s = Math.random();
    i.hs = s < .32 ? 0 : s < .54 ? 1 : s < .76 ? 2 : s < .9 ? 3 : 4, i.hat && 1 === i.hs && (i.hs = 2), Math.random() < .16 && (i.trim = qe[a(0, qe.length - 1)]);
    const f = {
      kind: "civ",
      x: l,
      y: o,
      vx: 0,
      vy: 0,
      ang: e(0, t),
      tAng: 0,
      fAng: 0,
      phase: e(0, t),
      cs: e(.58, .7),
      pal: i,
      weap: null,
      hp: 90,
      maxHp: 90,
      behavior: n || "normal",
      state: "wander",
      stT: 0,
      tx: l,
      ty: o,
      speed: e(54, 74),
      brave: Math.random() < .18,
      fleeT: 0,
      threat: null,
      gawkT: 0,
      gawkP: null,
      punchT: -1,
      punchHit: !1,
      cool: 0,
      swingT: -1,
      swingHit: !1,
      downT: 0,
      bubble: null,
      bubbleT: 0,
      bubbleCol: "#141414",
      ext: .4,
      rec: 0,
      kick: 0,
      reload: -1,
      slide: 0,
      guardT: 0,
      stepT: 0,
      punchAlt: !1,
      money: 1e3 * a(2, 9),
      drunkT: e(5, 14),
      stuckT: 0,
      lx: l,
      ly: o,
      partner: null,
      stoleVal: 0,
      dead: !1,
      group: null,
      grpOff: null,
      noteT: 0,
      sitting: !1,
      resT: 0,
      idleT: 0,
      idleTot: 1,
      idleBase: 0
    };
    return f.tAng = f.ang, f.fAng = f.ang, f.tx = f.x, f.ty = f.y, f.nm = function(t) {
      const e = Ba[a(0, Ba.length - 1)];
      return {
        staff: "직원",
        guard: "경비원",
        vendor: "노점상",
        fisher: "낚시꾼",
        beggar: "구걸자",
        cleaner: "환경미화원",
        thug: "불량배",
        musician: "음악가",
        thief: "수상한 사람",
        drunk: "취객",
        diner: "식객",
        patient: "환자",
        cyclist: "자전거 시민",
        jogger: "조깅 시민",
        skater: "스케이트보더",
        commuter: "통근 시민",
        soccer: "학생"
      } [t] || e + " 시민"
    }(f.behavior), R.push(f), f
  }

  function Vl(t, l) {
    // [v27] 임무 중인 구급대원은 배회 목표를 고르지 않는다 — medTick이 목표를 관리한다
    // [v29] 임무 종료 대원은 일반 시민처럼 배회(제자리 냉동 제거)
    if ("medic" === t.behavior && t.medWork) return void(t.stuckT = 0);
    if ("soccer" === t.behavior) return void(t.stuckT = 0);
    // [v29] 위독자는 제자리에 머문다 — 쓰러질 수준의 부상자가 도시를 횡단하면
    // 구급차가 쫓아다니고 출혈 위치도 계속 바뀐다. 도주(flee) 중일 때는 그대로 둔다.
    if ("civ" === t.kind && !t.stabilized && !t.carriedBy && 2 === injLv(t) && "flee" !== t.state && "stun" !== t.state) {
      t.tx = t.x, t.ty = t.y;
      return void(t.stuckT = 0)
    }
    if (t.idleT = 0, ("staff" === t.behavior || "vendor" === t.behavior || "fisher" === t.behavior || "beggar" === t.behavior || "cleaner" === t.behavior) && t.home) return t.tx = t.home.x, t.ty = t.home.y, void(t.stuckT = 0);
    // [v24] 환자 거동 — 병원 밖으로 배회하지 않는다. 좌석은 병원 침대만, 배회 목표는 병원 내부.
    // 기존엔 Ul()로 카페·은행 의자까지 골라 앉았고 침대 입원 환자는 리스폰이 없어
    // 시간이 지나면 병원에 환자가 거의 남지 않는 현상의 원인이었다.
    if ("patient" === t.behavior) {
      const b = ft.find(bc => "bed" === bc.kind && bc.bed && !bc.broken && (!bc.occ || bc.occ === t) && bc.x > Ct.x && bc.x < Ct.x + Ct.w && bc.y > Ct.y && bc.y < Ct.y + Ct.h);
      if (b && Math.random() < .55) return b.occ = t, t.seat = b, t.state = "toSeat", t.path = null, t.tx = b.x + b.w / 2, t.ty = b.y + b.h / 2, void(t.stuckT = 0);
      const p = Nl(Ct);
      return t.tx = p.x, t.ty = p.y, void(t.stuckT = 0)
    }
    if ("diner" === t.behavior && Ul(t)) return;
    if (!l && ("normal" === t.behavior || "phone" === t.behavior) && Math.random() < .2 && Ul(t)) return;
    if (!l && "group" !== t.behavior && "hangout" !== t.behavior && Math.random() < .38 && function(t) {
        const l = it.filter(t => t.enter && t.doorRect);
        if (!l.length) return !1;
        const o = {
            bank: 2.4,
            cu: 2.2,
            mart: 2.2,
            rest: 1.9,
            pc: 1.3,
            cars: .6,
            guns: .5,
            hospital: 1
          },
          n = [];
        for (const t of l) {
          const e = Math.max(.3, o[t.type] || 1);
          for (let a = 0; a < Math.round(2 * e); a++) n.push(t)
        }
        const i = n[a(0, n.length - 1)],
          r = ft.find(t => t.shop && !t.broken && t.x > i.x && t.x < i.x + i.w && t.y > i.y && t.y < i.y + i.h);
        if (r && Math.random() < .72) {
          const a = we.concat(Te).find(t => t.shop === r.shop);
          return t.visitB = i, t.visitT = e(10, 18), t.svcGo = !0, t.svcCtr = r, t.svcShop = r.shop, t.tx = r.x + r.w / 2, t.ty = a && a.above ? r.y + r.h + 22 : r.y - 22, t.state = "visit", !0
        }
        const s = Nl(i);
        return t.visitB = i, t.visitT = e(8, 16), t.svcGo = !1, t.tx = s.x, t.ty = s.y, t.state = "visit", !0
      }(t)) return;
    const o = We();
    t.tx = o.x, t.ty = o.y, t.stuckT = 0
  }

  function Nl(t) {
    const a = t.T || 12;
    // [v25] 은행 — [v25] 인테리어 개편으로 카운터 띠가 횡단 가능해졌으므로 내부 랜덤 지점도
    // 전체 폭을 사용한다(단, y 하한으로 금고 구역을 제외).
    return "bank" === t.type ? {
      x: e(t.x + a + 12, t.x + t.w - a - 12),
      y: e(t.y + 170, t.y + t.h - a - 12)
    } : {
      x: e(t.x + a + 12, t.x + t.w - a - 12),
      y: e(t.y + a + 12, t.y + t.h - a - 12)
    }
  }
  // [v16] 건물 문의 외부/내부 접근점
  function doorPts(t) {
    const a = t.doorRect;
    if (!a || !t.doorObj) return null;
    const l = a.x + a.w / 2;
    return "t" === t.doorObj.side ? {
      i: {
        x: l,
        y: a.y + a.h + 26
      },
      o: {
        x: l,
        y: a.y - 26
      }
    } : {
      i: {
        x: l,
        y: a.y - 26
      },
      o: {
        x: l,
        y: a.y + a.h + 26
      }
    }
  }
  // [v16] 문 통과 2단 동선 — 건물 밖에서 내부 목표로 갈 때
  // "문 앞(외부 접근점) → 문 통과(내부 진입점)" 순서로 우회시켜
  // 벽을 따라 장애물을 비비며 오는 동선을 제거한다
  function loTo(t, a, l, o, n) {
    const i = buildingAt(a, l);
    if (i && i !== buildingAt(t.x, t.y) && i.doorObj) {
      const r = doorPts(i);
      // [v19] 안쪽 접근점이 보이면 곧바로 진입, 아니면 바깥 접근점으로 — 문 앞에서 빙빙 도는 현상 제거
      // [v23] gaW로 몸 너비까지 뚫리는 경우에만 안쪽 접근점 직진 — 접근점까지 모서리를 비끼는 동선 제거
      // [v27b] 문 바로 앞(64px 내)에선 무조건 안쪽 접근점 — 문이 이미 열려 있는 상태인데 바깥점↔안쪽점을
      // 오가며 경로를 갈아엎고 문 앞에서 진동하던 현상 제거(상점 진입 실패의 주요 경로)
      if (r) return gaW(t.x, t.y, r.i.x, r.i.y) || Math.hypot(t.x - r.o.x, t.y - r.o.y) < 64 ? lo(t, r.i.x, r.i.y, o, n) : lo(t, r.o.x, r.o.y, o, n)
    }
    // [v23] 40px 라운딩 제거 — 목표를 40px 격자로 반올림하면 벽 코너 건너편 칸으로 스냅되어
    // 경로가 반대편으로 나오는 오판이 생겼다. ye()가 어차피 20px 칸으로 정확히 매핑한다
    return lo(t, a, l, o, n)
  }
  Ua.holT = -1, Ua.nextSlot = -1, Ua.drawT = 1, Ua.nm = "나", Ua.talkWith = null;
  const $l = {
    guns: ["권총", "탄약"],
    cars: ["승용차"],
    rest: ["된장찌개", "공깃밥"],
    cu: ["삼각김밥", "커피", "컵라면"],
    mart: ["도시락", "생수", "과자", "라면"],
    pc: ["라면", "감자튀김"],
    hospital: ["진통제"],
    bank: ["통장 발급", "환전", "대출 상담", "예·적금"]
  };

  function _l(t) {
    t.state = "service", t.svcT = e(2.6, 4.4), t.svcGo = !1, t.path = null;
    const l = t.svcCtr;
    t.svcStaff = we.concat(Te).map(t => t.c).find(e => e && !e.dead && e.home && e.home.shop === t.svcShop);
    const o = t.svcStaff ? t.svcStaff.x : l.x + l.w / 2,
      n = t.svcStaff ? t.svcStaff.y : l.y - 20;
    if (t.svcA = {
        x: o,
        y: n
      }, "bank" === t.svcShop) {
      const e = ft.find(t => t.sittable && !t.broken && !t.occ && "chair" === t.kind && Math.abs(t.x - l.x) < 40 && Math.abs(t.y - (l.y + l.h + 34)) < 30);
      e && (e.occ = t, t.seat = e, t.sitting = !0, t.x = e.x + e.w / 2, t.y = e.y + e.h / 2, t.vx = t.vy = 0, t.path = null, t.ang = t.tAng = t.fAng = e.face)
    }
    const i = $l[t.svcShop] || ["물건"];
    ma(l.x + l.w / 2, l.y - 10, i[a(0, i.length - 1)], "#2a5a8a", 10), t.pal.bag || (t.pal.bag = !0, t.pal.bagCol = "#a86a3a", t.pal.bagEdge = "#7a4a28")
  }

  function Ul(t) {
    const e = ft.filter(e => e.sittable && !e.broken && !e.occ && s(t.x, t.y, e.x + e.w / 2, e.y + e.h / 2) < 270400);
    if (!e.length) return !1;
    const l = e[a(0, e.length - 1)];
    return l.occ = t, t.seat = l, t.state = "toSeat", t.path = null, t.tx = l.x + l.w / 2, t.ty = l.y + l.h / 2, !0
  }

  function Zl(t) {
    t.seat && t.seat.occ === t && (t.seat.occ = null), t.seat = null, t.sitting = !1
  }

  function Xl(t, a) {
    t.state = "sit", t.sitT = "patient" === t.behavior ? e(40, 90) : e(10, 22), t.sitting = !0, t.x = a.x + a.w / 2, t.y = a.y + a.h / 2, t.vx = t.vy = 0, t.path = null
  }

  function Yl(t, e, a, o, n) {
    t.talkT = 0, Ua.talkWith === t && (Ua.talkWith = null), Zl(t), "cyclist" === t.behavior && (t.behavior = "normal"), t.threat = {
      x: e,
      y: a
    }, t.fleeT = o, t.fleeSpd = n, t.state = "flee";
    const i = Math.atan2(t.y - a, t.x - e);
    let r = null,
      rF = null; // [v23] 직선이 막혀도 도달 가능한 폴백 후보
    // [v20] 건물 안에서 도주할 때는 문 밖으로 나가는 동선을 우선 선택 —
    // 실내 벽을 따라 우왕좌왕하다 결국 나가지 못하는 현상(병원 의사 등) 제거
    const bl = buildingAt(t.x, t.y);
    if (bl && bl.doorObj) {
      const dp = doorPts(bl);
      if (dp) {
        const out = dp.o;
        // [r9] 문 밖 90px 지점 하나만 시도하던 것을 90/150/230px × 5방위로 확대 —
        // 주차차량·가구에 가려 전부 실패해 문 앞(사실상 구석)에 서 있던 직원 문제 제거
        for (const dist of [90, 150, 230]) {
          for (const d of [0, .55, -.55, 1.1, -1.1]) {
            const fx = l(out.x + dist * Math.cos(i + d), 40, 3760),
              fy = l(out.y + dist * Math.sin(i + d), 40, 2960);
            // [v29] 탈출 지점도 플레이어 180px 이내 기피 — 문 밖이 곧 위협 앞이면 다른 후보
            if (!oe[ye(fx, fy)[1] * te + ye(fx, fy)[0]] && !buildingAt(fx, fy) && (Ua.dead || Math.hypot(Ua.x - fx, Ua.y - fy) > 180)) {
              // [v23] 몸 너비로 직선이 뚫리는 후보를 우선 선택 — 가구·카운터 사이
              // 좁은 틈으로 들어가 모서리에 걸리는 도주점 배제. 전부 막히면 기존 방식 후보로 폴백
              const cand = {
                x: fx,
                y: fy
              };
              if (xe([t.x, t.y], [fx, fy])) {
                r = cand;
                break
              }
              rF || (rF = cand)
            }
          }
          if (r) break
        }
        r || (r = rF || {
          x: out.x,
          y: out.y
        })
      }
    }
    if (!r) {
      for (const e of [0, .7, -.7, 1.4, -1.4, Math.PI]) {
        const a = l(t.x + 260 * Math.cos(i + e), 40, 3760),
          o = l(t.y + 260 * Math.sin(i + e), 40, 2960),
          n = ye(a, o);
        if (!oe[n[1] * te + n[0]] && !buildingAt(a, o)) {
          // [v23] 직선 동선이 뚫리는 후보 우선 — 벽 반대편 후보로 직진해 비끼는 것 방지
          if (xe([t.x, t.y], [a, o])) {
            r = {
              x: a,
              y: o
            };
            break
          }
          rF || (rF = {
            x: a,
            y: o
          })
        }
      }
      r || (r = rF)
    }
    if (!r) for (const e of [0, .7, -.7, 1.4, -1.4, Math.PI]) {
      const a = l(t.x + 260 * Math.cos(i + e), 40, 3760),
        o = l(t.y + 260 * Math.sin(i + e), 40, 2960),
        n = ye(a, o);
      if (!oe[n[1] * te + n[0]]) {
        r = {
          x: a,
          y: o
        };
        break
      }
    }
    if (!r) {
      // [r9] 모든 도주 후보가 막혀도 제자리에 서 있지 않게 — 위협 반대편에서 가장 가까운 자유 칸으로
      const gv = ye(t.x + 120 * Math.cos(i), t.y + 120 * Math.sin(i)),
        fc = de(gv[0], gv[1], 6);
      r = fc ? {
        x: fc[0] * Qt + 10,
        y: fc[1] * Qt + 10
      } : {
        x: t.x,
        y: t.y
      }
    }
    // [v25] 환자 도주 — 병원 밖(시내)으로 도망가 병원이 텅 비는 현상 차단.
    // 환자는 병원 안에서 안전한 내부 지점으로만 대피한다.
    if ("patient" === t.behavior) {
      const hb = buildingAt(t.x, t.y);
      if (hb && "hospital" === hb.type) {
        const hp = Nl(hb);
        t.tx = hp.x, t.ty = hp.y, t.path = null;
        return
      }
    }
    t.tx = r.x, t.ty = r.y, t.path = null
  }

  function Jl(t, l, o, n, i) {
    t.talkT = 0, Ua.talkWith === t && (Ua.talkWith = null), Zl(t), "cyclist" === t.behavior && (t.behavior = "normal", t.downT = Math.max(t.downT, 1.3));
    const r = tl - (void 0 === t.lastHitT ? -99 : t.lastHitT) < 12;
    t.hits = r ? (t.hits || 0) + 1 : 1, t.lastHitT = tl, t.hitKind = n || "punch", t.state = "stun", t.stunT = "punch" === t.hitKind ? .45 : .7, t.threat = {
      x: l,
      y: o
    }, t.path = null, t.threatByP = !!i, t.reportT = e(5, 9), t.reported = !1, Math.random() < .5 && Ea(t, ["악!", "아야!", "으윽!"][a(0, 2)], "#f2f2ee")
  }

  function Ql(t, l, o, n, i, r) {
    t.dead || ("notice" !== t.state ? (r || "flee" !== t.state && "stun" !== t.state && "argue" !== t.state && "brawl" !== t.state && "resist" !== t.state && "reporting" !== t.state) && (t.talkT = 0, Ua.talkWith === t && (Ua.talkWith = null), Zl(t), t.state = "notice", t.noteT = i, t.noteP = {
      x: l,
      y: o
    }, t.noteMode = n, t.path = null, Math.random() < .55 && Ea(t, ["어?", "뭐야?", "...?", "응?", "방금 뭐였지"][a(0, 4)], "#f2f2ee")) : "flee" === n && "flee" !== t.noteMode && (t.noteMode = "flee", t.noteT = Math.min(t.noteT, e(.2, .5))))
  }

  function to(t) {
    const {
      x: l,
      y: o
    } = t.noteP;
    switch (t.noteMode) {
      case "flee":
        // [r9] 직원은 도주 대신 위협에서 240px 이상 떨어져 있다면 35% 확률로 제자리 신고(숨어서 112)를 택한다.
        // 근접 시 reporting 상태에서 자동으로 재도주하므로 안전하다.
        // [v25] 이미 신고를 마친 직원(reported)은 같은 사건을 다시 신고하지 않는다.
        if (("staff" === t.behavior || "guard" === t.behavior) && !t.reported && (t.calmT || 0) <= 0 && Math.hypot(l - t.x, o - t.y) > 240 && Math.random() < .35) {
          t.state = "reporting", t.repT = e(2.4, 4), t.path = null, t.partner = null;
          break
        }
        Yl(t, l, o, e(3.5, 5.5), e(135, 160)), Math.random() < .45 && Ea(t, ["살려줘!", "도망쳐!", "경찰 불러!"][a(0, 2)], "#f2f2ee", 700);
        // [v29] 도주 중 지나치는 사람에게 외쳐 알린다 — 같은 위협 좌표로 함께 반응
        if (Math.random() < .2) {
          const w9 = R.find(w8 => w8 !== t && !w8.dead && ("wander" === w8.state || "gawk" === w8.state || "sit" === w8.state) && s(w8.x, w8.y, t.x, t.y) < 32400);
          w9 && (Ea(t, ["여기 와! 같이 도망!", "저기 총 있어!"][a(0, 1)], "#f2f2ee", 620), Ql(w9, l, o, Math.random() < .7 ? "flee" : "walkaway", e(.3, .8), !0))
        }
        break;
      case "walkaway":
        Yl(t, l, o, e(3, 4.5), e(88, 104)), Math.random() < .3 && Ea(t, ["저 사람 뭐야...", "피하자", "어휴..."][a(0, 2)], "#f2f2ee");
        break;
      case "gawk":
        if (Math.hypot(l - t.x, o - t.y) < 170) {
          Yl(t, l, o, e(3, 5), e(120, 150));
          break
        }
        t.state = "gawk", t.gawkT = e(3, 6), t.gawkP = {
          x: l,
          y: o
        };
        break;
      case "freeze":
        // [v29] 손 들고 얼어붙는 반응
        t.state = "freeze", t.freezeT = e(1.4, 2.8), t.path = null, Math.random() < .6 && Ea(t, ["손 들었어요! 놀라지 마세요!", "히익…", "괜찮다고, 괜찮다고…"][a(0, 2)], "#f2f2ee");
        break;
      case "resist":
        Va(t);
        break;
      case "join":
        // [v39] 같이 싸우기 — 근처 혼전에 합류하거나 용감하게 달려든다
        joinFight39(t, l, o);
        break;
      default:
        t.state = "wander", Vl(t, !0)
    }
  }

  // [v23] 물리 탈출 방향 탐색 — 16방향으로 짧은 돌진을 가정하고, 그 경로에서
  // 장애물(몸 반경 9px 기준)과의 최소 여유가 가장 큰 방향을 고른다.
  // 그리드에는 없지만 몸은 실제로 통과되는 좁은 틈(24px 통로 등)도 물리 기준으로 찾는다.
  // 벽-책상 코너 사이에 물리적으로 박힌 직원·경찰(그리드 재탐색으로는 절대 해결 안 됨)의 유일한 해결책
  function escDir(t) {
    const RAD = 9,
      N = 16,
      STEP = 7,
      NS = 4;
    let best = 0,
      bestScore = -1e9;
    const off = (t.unstickN = (t.unstickN || 0) + 1) % 2 * (Math.PI / N);
    for (let k = 0; k < N; k++) {
      const a = off + k * (Math.PI * 2 / N);
      let minD = 1e9;
      for (let s2 = 1; s2 <= NS; s2++) {
        const sx = t.x + Math.cos(a) * STEP * s2,
          sy = t.y + Math.sin(a) * STEP * s2;
        let dmin = 1e9;
        for (const rr of Z) {
          if (rr.x > sx + 70 || rr.x + rr.w < sx - 70 || rr.y > sy + 70 || rr.y + rr.h < sy - 70) continue;
          const cx2 = l(sx, rr.x, rr.x + rr.w),
            cy2 = l(sy, rr.y, rr.y + rr.h);
          dmin = Math.min(dmin, Math.hypot(sx - cx2, sy - cy2) - RAD)
        }
        for (const rr of rt) {
          if (rr.open >= .62 || rr.x > sx + 70 || rr.x + rr.w < sx - 70 || rr.y > sy + 70 || rr.y + rr.h < sy - 70) continue;
          const cx2 = l(sx, rr.x, rr.x + rr.w),
            cy2 = l(sy, rr.y, rr.y + rr.h);
          dmin = Math.min(dmin, Math.hypot(sx - cx2, sy - cy2) - RAD)
        }
        minD = Math.min(minD, dmin)
      }
      minD > bestScore && (bestScore = minD, best = a)
    }
    return best
  }

  // [v24] 창형(윈도우) 끼임 감지 — 책상·의자·칸막이 사이에 끼인 NPC는 벽 반사 진동으로
  // 매 프레임 조금씩 움직여 기존 프레임 단위 끼임 판정(g < o*n*.25)을 통과하지 못하고
  // 영원히 몸을 비끼는 문제가 있었다. 1.2초 창 동안 '명령 이동량 대비 순수 이동량'을
  // 누적 판정해 진동·미끄럼 끼임도 언스틱/구출 기동을 바로 트리거한다.
  function rubCheck(t, oCmd, n) {
    if (t.rescue || t.unstick || t.grabbing) return;
    // 교전(engage) 경찰은 strafe 전환으로 순수 이동이 작아질 수 있어 자체 복구 로직(stuckT)을 쓴다
    if ("cop" === t.kind && "engage" === t.state) return;
    if (oCmd < 30) { t.rubT = 0, t.rubCmd = 0; return }
    if (!t.rubT || t.rubT <= 0) {
      t.rubT = 1.2, t.rubX = t.x, t.rubY = t.y, t.rubCmd = 0;
      // [v39] 창 시작 시점의 목표·목표까지 거리 — '목표 접근 진행량' 판정용
      t.rubTX = t.tx, t.rubTY = t.ty;
      t.rubD = isFinite(t.tx) && isFinite(t.ty) ? Math.hypot(t.tx - t.x, t.ty - t.y) : -1;
      return
    }
    t.rubT -= n, t.rubCmd += oCmd * n;
    if (t.rubT > 0) return;
    const net = Math.hypot(t.x - t.rubX, t.y - t.rubY),
      cmd = t.rubCmd;
    // [v39] 목표 접근 진행량 — 몸은 움직이는데 목표까지의 거리가 줄지 않으면 벽을 타고
    // 미끄러지고 있는 것이다. 기존 판정은 '순수 이동량'만 봐서 미끄럼을 정상 이동으로
    // 오판했고(계측: 벽 미끄럼 21초간 stuckT=0.00) stuckT가 매 프레임 0으로 리셋되어
    // 언스틱·구출 사다리가 전부 무용했다. 목표가 창 중간에 크게 바뀌면 판정을 건너뛴다.
    const moved = t.rubD < 0 || !isFinite(t.tx) || !isFinite(t.ty) || Math.hypot(t.tx - t.rubTX, t.ty - t.rubTY) > 80,
      pg = moved ? 1e9 : t.rubD - Math.hypot(t.tx - t.x, t.ty - t.y);
    t.rubT = 1.2, t.rubX = t.x, t.rubY = t.y, t.rubCmd = 0;
    // 1.2초 동안 명령 이동량이 충분했는데(60px+) 순수 이동이 26px 미만이면 뭔가에 막혀 있는 것
    // [v39] 또는 경찰이 명령량의 25% 이상을 실제로 움직였는데 목표 접근이 거의 없으면(벽 타기 미끄럼)
    if ((cmd > 60 && net < 26) || ("cop" === t.kind && cmd > 90 && net > 30 && pg < cmd * .25)) {
      t.stuckT = Math.max(t.stuckT || 0, .8);
      if (t.stuckT > .7 && !t.unstick && !t.rescue) {
        // [v26] 언스틱 4회 반복 실패면 연속 끼임 시간과 무관하게 구출 슬립 —
        // 언스틱 ↔ 잠깐 이동 ↔ 재끼임 반복에선 stuckT가 매번 0으로 리셋돼
        // 'stuckT>2.2' 조건이 영원히 충족되지 않았다(계측: 붙벽 경찰 U 반복 30초+).
        if ((t.unstickN || 0) >= 4 || (t.unstickN || 0) >= 2 && t.stuckT > 2.2) {
          // [v36] 구출 슬립 심화 — 직전 구출이 6초 안에 있었다면 같은 자리에서 다시 막힌
          // 것(방금 구출이 무의미했다는 뜻). 탐색 반경을 3칸씩 키워 진짜 빠져나갈 칸까지
          // 밀어낸다. 기존엔 항상 반경 6칸으로 리셋돼 근방 자유 칸 무한 왕복이 가능했다.
          t.rescueDeep = t.lastRescueT && tl - t.lastRescueT < 6 ? Math.min(12, (t.rescueDeep || 0) + 3) : 0;
          const rc = rescueTarget36(t);
          rc ? (dust(t.x, t.y), V28n.rescue++, t.rescue = {
            x: rc[0] * Qt + 10,
            y: rc[1] * Qt + 10,
            T: .4
          }) : t.unstickN = 0
        } else t.unstick = {
          a: escDir(t),
          T: .45
        }
      }
    }
  }

  function eo(t, e, a, o, n, s) {
    // [v27] 부상 절뚝거림 — 체력이 낮은 NPC는 이동 속도가 떨어진다(_im은 woundTick에서 매 프레임 갱신)
    o *= t._im || 1;
    let f = Math.atan2(a - t.y, e - t.x);
    s && (f += Math.sin(1.7 * tl + t.phase) * s);
    // [r9] 벽 끼임 스티어링 — 진행 방향 바로 앞 칸이 막혀 있으면(벽에 비비며 미끄러지는 상태)
    // 좌우 60° 방향 중 뚫린 쪽으로 진행각을 틀어 자연스럽게 모서리를 돌게 한다.
    if (t.stuckT > .18 && o > 20) {
      const pb = ye(t.x + 34 * Math.cos(f), t.y + 34 * Math.sin(f));
      if (oe[pb[1] * te + pb[0]])
        for (const sg of [1, -1]) {
          const a2 = f + sg * 1.05,
            qb = ye(t.x + 36 * Math.cos(a2), t.y + 36 * Math.sin(a2));
          if (!oe[qb[1] * te + qb[0]]) {
            f = a2;
            break
          }
        }
    }
    // [v23] 언스틱 기동 — 0.7초 이상 끼임 상태면 물리 여유가 가장 큰 방향(escDir)으로
    // 몸을 먼저 빼내고, 기동이 끝나면 경로를 전부 폐기해 새로 탐색하게 만든다.
    // 카운터 코너·좁은 틈에 물리적으로 박힌 직원·경찰이 같은 방향을 향해 계속 밀다가
    // 영원히 못 빠져나가는 상황의 근본 해결책
    if (t.unstick && ((t.unstick.T -= n) <= 0 ? (t.unstick = null, t.path = null, t.pathTx = void 0, t.pathTy = void 0) : 1)) f = t.unstick.a;
    // [v23] 구출 슬립 — 언스틱으로도 2번 이상 못 빠졌고(맵 지오메트리상 물리적으로
    // 빠져나갈 수 없는 5px 틈 등) 계속 끼임 상태면, 가장 가까운 자유 칸으로 짧게
    // 몸을 밀어 넣어준다(이 프레임들만 충돌 해석 생략). 만성 벽 비끼기 NPC의 최후 안전망
    if (t.rescue) {
      const rd = Math.hypot(t.rescue.x - t.x, t.rescue.y - t.y);
      if ((t.rescue.T -= n) <= 0 || rd < 6) {
        dust(t.x, t.y), t.rescue = null, t.path = null, t.pathTx = void 0, t.pathTy = void 0, t.stuckT = 0, t.lastRescueT = tl, t.unstickN = 0, t.vx = t.vy = 0
      } else {
        const rs = Math.min(340 * n, rd),
          ra = Math.atan2(t.rescue.y - t.y, t.rescue.x - t.x);
        t.x += Math.cos(ra) * rs, t.y += Math.sin(ra) * rs, t.ang += r(t.ang, ra) * i(10, n);
        return !1
      }
    }
    // [v24] 창형 끼임 감지 — o는 여기서 아직 회전 감속 스케일링 전의 '순수 명령 속도'다
    rubCheck(t, o, n);
    const c = r(t.ang, f);
    if ("civ" === t.kind) {
      const e = "flee" === t.state ? 6 : "skater" === t.behavior || "jogger" === t.behavior || "cyclist" === t.behavior ? 4.6 : 3.6;
      // [v44] 시민 반응(조향) 속도 소폭 하향 — 4/7 → 3.6/6.2 rad/s
      t.ang += l(c * i(s ? 3.6 : 6.2, n), -e * n, e * n), o *= l(1 - (Math.abs(c) - .3) / .9, .05, 1)
    } else {
      // [v36b] 교전·체포 경찰은 시선을 명시적으로 재조준(플레이어 방향 i(10~12))하므로,
      // eo의 이동 방향 조향(6rad/s)과 프레임마다 팽팽겨쳐 시선이 떨리는 것을 완화:
      // 이동 방향 조향 권한을 2rad/s로 낮춘다. 이동 자체는 vx/vy 관성으로 유지된다.
      const mxT36 = "cop" === t.kind && ("engage" === t.state || "arrest" === t.state) ? 2 : 6;
      t.ang += l(c * i(s ? 4 : 7, n), -mxT36 * n, mxT36 * n)
    }
    const h = Math.cos(t.ang) * o,
      y = Math.sin(t.ang) * o;
    t.vx += (h - t.vx) * i(8, n), t.vy += (y - t.vy) * i(8, n);
    const d = t.x,
      x = t.y;
    if (t.x += t.vx * n, t.y += t.vy * n, ha(t, 9, 0), mt(t.x, t.y, 6)) {
      const e = Math.atan2(t.y - gt, t.x - xt),
        a = xt + (pt + 6) * Math.cos(e),
        l = gt + (ut + 6) * Math.sin(e),
        o = Math.min(1, 7 * n);
      t.x += (a - t.x) * o, t.y += (l - t.y) * o
    }
    const g = Math.hypot(t.x - d, t.y - x);
    // [v23] 끼임 감지 문턱 30→16 — 경로 종점 접근 시 속도가 30%로 줄어드는 시민·직원은
    // 이전 문턱(30) 미달로 끼임 감지 자체가 작동하지 않았다 → 카운터/의자에 영원히 비끼던 근본 원인
    if (o > 16 && g < o * n * .25) {
      t.stuckT += n;
      // [v23] 끼임 판정 순간 물리 탈출 방향을 잡는다(escDir). 2회 실패 후에도 계속 끼임이면 구출 슬립
      // [v26] 언스틱 4회 반복 실패 시 구출 슬립(rubCheck와 동일 사유)
      if (t.stuckT > .7 && !t.unstick && !t.rescue) {
        if ((t.unstickN || 0) >= 4 || (t.unstickN || 0) >= 2 && t.stuckT > 2.2) {
          // [v36] 구출 슬립 심화 — 직전 구출이 6초 안에 있었다면 같은 자리에서 다시 막힌
          // 것(방금 구출이 무의미했다는 뜻). 탐색 반경을 3칸씩 키워 진짜 빠져나갈 칸까지
          // 밀어낸다. 기존엔 항상 반경 6칸으로 리셋돼 근방 자유 칸 무한 왕복이 가능했다.
          t.rescueDeep = t.lastRescueT && tl - t.lastRescueT < 6 ? Math.min(12, (t.rescueDeep || 0) + 3) : 0;
          const rc = rescueTarget36(t);
          rc ? (dust(t.x, t.y), V28n.rescue++, t.rescue = {
            x: rc[0] * Qt + 10,
            y: rc[1] * Qt + 10,
            T: .4
          }) : t.unstickN = 0
        } else t.unstick = {
          a: escDir(t),
          T: .45
        }
      }
      return t.stuckT > .7
    }
    return t.stuckT = 0, !1
  }

  function ao(t, e, a, l, o, n) {
    const i = Math.hypot(e - t.x, a - t.y),
      r = eo(t, e, a, l, o, n);
    // [v30.4] 끼임을 '도착'으로 반환하던 잔여 버그 — v26이 lo()에는 적용했지만 ao()에는
    // 그대로 남아 respond 경찰이 접근로 어딘가에서 막히기만 해도 hunt로 넘어가
    // 가짜 진행(현장 미도착 수색)을 했다. 끼임은 목표 근접(60px 내)일 때만 도착으로 인정.
    return i < 16 || r && i < 60
  }

  function lo(t, e, a, o, n, i) {
    // [v27b] 탐색 실패 유예 — 직전 A*가 실패한 NPC는 0.45초간 재탐색하지 않고 직진+언스틱(ao)으로만
    // 움직인다. 매 프레임 실패 탐색을 반복하던 기존엔 예산(he/ce)을 남 검해 다른 NPC의 경로까지
    // 직진 폴백으로 떨어뜨려 벽 비끼기가 도무식으로 퍼졌다.
    // [v28] 유예 중 직진 폴백도 '앞이 뚫렸을 때만' — 막혀 있으면 목표 방향을 보며 대기.
    // 0.6초 대기하면 유예을 끊고 다음 프레임 즉시 재탐색(긴급).
    if (!t.path && tl < (t.pFailT || 0)) return clearAhead(t, e - t.x, a - t.y) ? ao(t, e, a, o, n, i) : v28Stand(t, n, e, a);
    // [v20] 목표가 마지막 경로 목표에서 34px 이내면 기존 경로 재사용 —
    // 교전 접근점이 매 프레임 흔들려 재탐색 예산이 고갈되고 NPC가 멈추던 현상 제거
    // [v39] 재사용 전 '경로가 몸과 맞는지' 검사 — 목표 좌표가 그대로여도 몸이 경로에서
    // 이미 어긋났으면(벽을 타고 미끄러져 시작 웨이포인트가 140px+ 떨어지고 가려질 때)
    // 그 경로는 쓸모가 없다. 기존엔 목표만 비교해 그런 경로를 영원히 재사용했고,
    // 순수 추적 조향이 이미 지나온 시작점을 향해 거꾸로 밀어 벽을 계속 비볐다.
    // [v40] 공간 변경 시 경로 폐기 — 실외에서 잡은 경로(문 접근점에서 끝남)를 들고 건물에
    // 들어오면, 목표 좌표는 그대로라 위 재사용 조건을 통과해 문 안쪽에서 멈춘다(사용자
    // 보고: 건물 구석의 플레이어를 향해 들어오다 문 앞에서 버벅). 경로를 계획한 공간과
    // 현재 공간이 달라졌으면 새로 탐색한다.
    const pb40 = buildingAt(t.x, t.y);
    if (t.path && pb40 !== t.pathBld) t.path = null, t.pathTx = void 0, t.pathTy = void 0;
    if (t.path && t.path.length && void 0 !== t.pathTx && Math.abs(t.pathTx - e) <= 34 && Math.abs(t.pathTy - a) <= 34 && (void 0 === t.pathBad36 || tl - t.pathBad36 > .6)) {
      const w39 = t.path[Math.min(t.pi || 0, t.path.length - 1)];
      // 0.6초 쿨 — 매 프레임 재탐색 예산을 태우지 않도록(경로가 계속 어긋나는 경우만 재계획)
      w39 && Math.hypot(w39[0] - t.x, w39[1] - t.y) > 140 && !gaW(t.x, t.y, w39[0], w39[1]) && (t.pathBad36 = tl, t.path = null, t.pathTx = void 0, t.pathTy = void 0)
    }
    if (!t.path || void 0 === t.pathTx || Math.abs(t.pathTx - e) > 34 || Math.abs(t.pathTy - a) > 34) {
      const ic = "cop" === t.kind;
      // [v28] 예산 고갈 폴백 교체 — '무조건 직진' 금지. (1) 앞이 뚫렸을 때만 직진,
      // (2) 막혀 있으면 목표를 바라보며 대기(멈춤이 벽비끼기보다 자연스럽다).
      // 0.6초 이상 서 있으면 else로 통과시켜 예산을 무시한 긴급 재탐색 1회
      // (NPC당 0.6초에 1회 꼴로 제한되어 예산 폭주는 없음). 경로가 있으면 그대로 따른다.
      if ((ic ? he <= 0 : ce <= 0) && !(t.standT > .6 && !t.path)) {
        if (!t.path) return clearAhead(t, e - t.x, a - t.y) ? ao(t, e, a, o, n, i) : v28Stand(t, n, e, a)
      } else {
        ic && he--, t.standT = 0;
        const l = function(t, e, a, l, o) {
          const [n, i] = ye(t, e), [r, s] = ye(a, l);
          // [v36] 스냅 신뢰성 — 가장 가까운 자유 칸이 가구·벽 건너편이면 경로의 첫/마지막
          // 웨이포인트가 물리적으로 도달 불가능한 지점이 된다 → '경로는 매번 생기는데 못
          // 따라감' 오실레이션(경찰서 냉동 경찰의 직접 원인). 링 순서로 자유 칸을 찾되,
          // ① 몸 위치에서 너비 직선(gaW)으로 실제로 닿는 칸이고 ② 고립 파편 지역(≤40칸
          // BFS 한계)이 아닌 칸을 우선한다. 둘 다 없으면 기존 de 동작으로 폴백.
          // regionBig36은 모듈 레벨(40-buildings-nav)의 것을 사용한다.
          const snap36 = (cx, cy, rad, px, py) => {
            if (!oe[cy * te + cx]) return [cx, cy];
            let fb = null;
            for (let rr = 1; rr <= rad; rr++) {
              let bigHit = null;
              for (let dy = -rr; dy <= rr; dy++)
                for (let dx = -rr; dx <= rr; dx++) {
                  if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue;
                  const gx = cx + dx, gy = cy + dy;
                  if (gx < 0 || gy < 0 || gx >= te || gy >= ee || oe[gy * te + gx]) continue;
                  const gi = gy * te + gx;
                  if (!gaW(px, py, gx * Qt + 10, gy * Qt + 10)) continue;
                  if (!fb) fb = [gx, gy];
                  if (regionBig36(gi)) { bigHit = [gx, gy]; break }
                }
              if (bigHit) return bigHit
            }
            return fb || de(cx, cy, rad);
          };
          // [v40] 주의: 이 IIFE 안에서 t/e는 '시작 좌표 숫자'다(NPC 객체가 아님).
          // 기존 t.x/t.y는 undefined가 되어 ① 시작 스냅의 몸 너비 가시 검사가 무력화되고
          // ② 아래 buildingAt(t.x,t.y)가 항상 null이 되어 '실내→실외 문점' 폴백이 상시
          // 발동했다(건물 구석에 붙은 대상을 경찰이 못 들어오고 문 앞에서 왕복하던 원인).
          const f = snap36(n, i, 6, t, e);
          let c = snap36(r, s, 4, a, l);
          if (!f || !c) return null;
          const h = f[1] * te + f[0];
          let y = c[1] * te + c[0];
          if (se[h] !== se[y]) {
            // [v23] 목표 스냅이 벽 반대편 지역에 떨어졌다면 시작과 같은 지역의 자유 칸으로 재스냅 —
            // '사실상 갈 수 있는데 지역 불일치로 탐색 포기 → 직진 폴백(벽 비끼기)' 제거
            // [v26] 시작점이 건물 내부(고립된 실내 지역)에 있으면 먼저 그 건물의 바깥 문점으로
            // 나가게 한다 — 기존 재스냅은 '벽 반대편 가장 가까운 점'을 줘서 NPC가 실내에서
            // 벽 포인트만 오가며 영구 우왕좌왕했다(계측: 경찰이 남쪽 건물 내 파묘린 지역에서
            // hunt/respond 진동 30초+). 문 통과 보장 칸 덕에 바깥 문점은 시작과 같은 지역이므로
            // 경로가 반드시 나오고, 밖에 나선 뒤 정상 문 2단 동선으로 목표를 다시 잡는다.
            // [v40] 위 폴백은 '시작이 실외'일 때만 바깥 문점으로 보낸다. 실내에서 목표가
            // 같은 건물의 구석 파편 지역에 걸린 경우까지 바깥 문점으로 보내면, 들어온 경찰을
            // 다시 밖으로 내보내 문 앞에서 안/밖을 오가게 된다(사용자 보고). 목표가 건물
            // 내부면 먼저 '시작 지역이면서 그 건물 안'인 가장 가까운 칸으로 스냅한다.
            const sb = buildingAt(t, e),
              gb35 = buildingAt(a, l),
              inCell = gb35 ? deIn(r, s, 9, se[h], gb35) : null;
            if (inCell) {
              c = inCell, y = inCell[1] * te + inCell[0]
            } else {
              const sdp = sb && sb.doorObj && doorPts(sb),
                dp40 = sdp ? sb === gb35 ? sdp.i : sdp.o : null,
                dcell = dp40 ? ye(dp40.x, dp40.y) : null;
              if (dcell && !oe[dcell[1] * te + dcell[0]] && se[dcell[1] * te + dcell[0]] === se[h]) {
                c = dcell, y = dcell[1] * te + dcell[0]
              } else {
                // [v35] 진입 버전 — 시작이 실외이고 목표가 '들어갈 수 있는 건물' 안(다른 지역)이면
                // 목표를 그 건물 문 안쪽 접근점으로 바꿔 먼저 들어간 뒤 원 목표를 다시 잡는다.
                // 기존 deR 재스냅은 목표를 시작 쪽 지역(벽 근처 칸)으로 옮겨 경찰이 벽을
                // 뚫으려고 비끼는(사용자 보고) 동선을 만들었다.
                const gdp35 = gb35 && gb35.doorObj && doorPts(gb35),
                  icell = gdp35 ? ye(gdp35.i.x, gdp35.i.y) : null;
                if (!sb && icell && !oe[icell[1] * te + icell[0]] && se[icell[1] * te + icell[0]] === se[h]) {
                  c = icell, y = icell[1] * te + icell[0]
                } else {
                  const alt = deR(r, s, 9, se[h]);
                  if (!alt) return null;
                  c = alt, y = alt[1] * te + alt[0]
                }
              }
            }
          }
          o || ce--;
          // [v23] A* 가중 탐색 — 직진 10·대각 14, 옥타일 휴리스틱, 이진 힙.
          // 기존 BFS는 대각·직진 비용이 같아 칸 수만 최소화 → 가장 빠른 길을 찾지 못했다
          const d = ++fe;
          let hn = 0;
          const hpush = s => {
              let i2 = hn++;
              hA[i2] = s;
              while (i2 > 0) {
                const p2 = i2 - 1 >> 1;
                if (gfA[hA[p2]] <= gfA[s]) break;
                hA[i2] = hA[p2], i2 = p2
              }
              hA[i2] = s
            },
            hpop = () => {
              const top = hA[0],
                last = hA[--hn];
              hn > 0 && (hA[0] = last);
              let i2 = 0;
              for (;;) {
                let s2 = 2 * i2 + 1;
                if (s2 >= hn) break;
                s2 + 1 < hn && gfA[hA[s2 + 1]] < gfA[hA[s2]] && s2++;
                if (gfA[hA[i2]] <= gfA[hA[s2]]) break;
                const tmp = hA[i2];
                hA[i2] = hA[s2], hA[s2] = tmp, i2 = s2
              }
              return top
            };
          ne[h] = d, gcA[h] = 0;
          const adx = Math.abs(c[0] - f[0]),
            ady = Math.abs(c[1] - f[1]);
          gfA[h] = 10 * (adx + ady) - 6 * Math.min(adx, ady);
          hA[hn++] = h;
          let found = h === y;
          while (hn > 0 && !found) {
            const cur = hpop();
            if (clA[cur] === d) continue;
            if (clA[cur] = d, cur === y) {
              found = !0;
              break
            }
            const cx = cur % te,
              cy = (cur - cx) / te;
            for (let k = 0; k < 8; k++) {
              const dx = ae[k],
                dy = le[k],
                nx = cx + dx,
                ny = cy + dy;
              if (nx < 0 || ny < 0 || nx >= te || ny >= ee) continue;
              const s3 = ny * te + nx;
              if (oe[s3] || clA[s3] === d) continue;
              // 대각 코너 컷 방지 — 인접 직교 칸이 막혀 있으면 대각 이동 금지
              if (dx && dy && (oe[cy * te + nx] || oe[ny * te + cx])) continue;
              const ng = gcA[cur] + (dx && dy ? 14 : 10);
              if (ne[s3] !== d || ng < gcA[s3]) {
                if (ne[s3] = d, ie[s3] = cur, gcA[s3] = ng, hn < hA.length) {
                  const ax = Math.abs(nx - c[0]),
                    ay = Math.abs(ny - c[1]);
                  gfA[s3] = ng + 10 * (ax + ay) - 6 * Math.min(ax, ay), hpush(s3)
                }
              }
            }
          }
          if (!found) return null;
          const u = [];
          for (let t = y; t !== h; t = ie[t]) u.push(t);
          u.push(h), u.reverse();
          const b = u.map(t => {
              const e = t % te;
              return [e * Qt + 10, (t - e) / te * Qt + 10]
            }),
            // [v37] 다듬기 교체(86-nav-smooth.js) — 끝점 직탐은 기존과 동일 결과, 실패 시
            // 배수 확장 + 이분 탐색. 기존 O(n²) 되돌아오기 루프는 긴 경로에서 30ms+/탐색.
            m = smoothPath37(b);
          return m
        }(t.x, t.y, e, a, ic);
        // [v36] 경로 확보 성공 시 대기 탈출 실패 카운터 리셋
        l && (t.standEsc = 0, t.standDeep = 0);
        if (t.pathTx = e, t.pathTy = a, t.pi = 0, t.path = l, t.pathBld = buildingAt(t.x, t.y), !l) {
          // [v27b] 실패 시 유예 시간 기록 — 유예 동안은 ao(직진+언스틱)로 몸을 빼낸 뒤 재탐색
          t.pFailT = tl + .45;
          // [v20] 경로 실패 시에도 제자리에 멈추지 않고 직선 이동으로 폴백 —
          // 도주 중 벽에 부딪혀 우왕좌왕하다 멈추는 현상(병원 의사 등) 제거
          // [v23] 끼이면 eo()의 언스틱 기동이 몸을 빼낸 뒤 경로를 재탐색한다
          // [v28] 탐색 실패 직후 폴백도 '앞이 뚫렸을 때만' — 막혀 있으면 대기(재탐색은 다음 프레임)
          const l2 = clearAhead(t, e - t.x, a - t.y) ? ao(t, e, a, o, n, i) : v28Stand(t, n, e, a);
          return l2 && (t.pathTx = void 0, t.pathTy = void 0), l2
        }
      }
    }
    const r = t.path;
    // [v36] 웨이포인트 전진 임계 완화 — 벽·가구 미끄럼 이동은 웨이포인트에 정확히 도달하지
    // 못하고 11~13px에서 진동하며 안정화된다. 경찰 임계 10px로는 pi가 영원히 못 넘어가
    // 같은 웨이포인트를 두고 무한 진동(경찰서 냉동의 직접 원인 중 하나). 기본 16px,
    // 끼임 중엔 24px까지 넓혀 진행을 보장한다(셀 20px보다 작아 코너 월통과는 없음).
    for (; t.pi < r.length - 1 && Math.hypot(r[t.pi][0] - t.x, r[t.pi][1] - t.y) < ("civ" === t.kind ? 17 : t.stuckT > .3 ? 24 : 16);) t.pi++;
    const s = r[t.pi],
      f = t.pi === r.length - 1,
      c = Math.hypot(s[0] - t.x, s[1] - t.y),
      h = f && "civ" === t.kind ? o * l(c / 70, .3, 1) : o;
    // [v37] 순수 추적 조향점 — 현재 위치를 경로에 투영한 뒤 그보다 L만큼 앞선 지점을 겨냥한다.
    // 웨이포인트를 직접 겨냥하면 경로에서 옆으로 벗어났을 때(벽에 눌려 미끄러질 때) 겨냥각이
    // 경로와 거의 수직이 되어 벽을 따라 세로로만 진동하고 못 빠져나온다(입구 접근 시 벽 비빔의
    // 직접 원인). 앞선 지점을 겨냥하면 조향각이 경로 방향으로 기울어 자연히 복귀한다.
    // 도착 판정(c)은 기존처럼 웨이포인트 기준을 유지한다.
    let sx = s[0],
      sy = s[1];
    {
      const L = 16 + .12 * Math.hypot(t.vx, t.vy);
      let si = Math.max(0, t.pi - 1),
        bt = 0,
        bd = 1e18;
      for (let i = Math.max(0, t.pi - 1); i < r.length - 1; i++) {
        const ax = r[i][0],
          ay = r[i][1],
          dx = r[i + 1][0] - ax,
          dy = r[i + 1][1] - ay,
          l2 = dx * dx + dy * dy || 1;
        let u = ((t.x - ax) * dx + (t.y - ay) * dy) / l2;
        u = u < 0 ? 0 : u > 1 ? 1 : u;
        const px = ax + dx * u,
          py = ay + dy * u,
          d = (t.x - px) * (t.x - px) + (t.y - py) * (t.y - py);
        if (d < bd) bd = d, si = i, bt = u
      }
      let rem = L,
        ci = si,
        ct = bt;
      for (; ci < r.length - 1;) {
        const ax = r[ci][0],
          ay = r[ci][1],
          bx = r[ci + 1][0],
          by = r[ci + 1][1],
          sl = Math.hypot(bx - ax, by - ay) || 1,
          sr = sl * (1 - ct);
        if (sr >= rem) {
          const u = ct + rem / sl;
          sx = ax + (bx - ax) * u, sy = ay + (by - ay) * u;
          break
        }
        rem -= sr, ci++, ct = 0, sx = bx, sy = by
      }
    }
    const y = eo(t, sx, sy, h, n, i);
    // [v26] 끼임(stuck)을 '도착'으로 오판하는 버그 수정 — 기존엔 경로 어느 지점이든
    // 0.7초 이상 막히면 lo()/loTo()가 true를 반환해 호출부가 "도착했다"고 판단했다.
    // 경찰 respond는 멀리서 막히기만 해도 hunt로 넘어가고(가짜 진행), hunt는 수색 지점을
    // 계속 넘어가 건물 주위를 우왕좌왕했다. 이제 끼임은 목표에 '가까울 때만'(60px 내)
    // 도착으로 인정하고, 멀리서 막히면 경로만 폐기해 재탐색하게 한다(언스틱 기동은 eo가 유지).
    return f ? c < 16 || (y && c < 60) : (y && (t.path = null), !1)
  }

  function oo(t) {
    const e = Gl(t.x, t.y, t.guard ? "guard" : "staff");
    // [v15] 소속 매장 기억 — ro()가 home을 이동 좌표로 교체해도 결제 대상 판별이 유지된다
    return e.homeShop = t.shop, e.home = t, e.ang = e.tAng = e.fAng = t.face || Math.PI / 2, e.speed = t.guard ? 74 : 90, t.guard ? (e.pal.uni = "#1c1e24", e.pal.pant = "#15161b", e.pal.hair = "#191410", e.pal.gl = "#101216") : t.doctor ? (e.pal.uni = "#e4e9ee", e.pal.pant = "#3a4250", e.pal.hair = "#2b2320", e.pal.jk = "#dde3e9") : t.cop ? (e.pal.uni = "#2a3d66", e.pal.pant = "#1f2f52", e.pal.hair = "#2b2320", e.pal.hat = "cap", e.pal.hatCol = "#1f2f52") : (e.pal.uni = t.nurse ? "#e8ebee" : "#2f4f6f", e.pal.pant = t.nurse ? "#c8ccd2" : "#2a2f38", e.pal.hair = "#2b2320"), e.role = t.guard ? "guard" : t.doctor ? "doctor" : t.nurse ? "nurse" : t.cop ? "copstaff" : "bank" === t.shop ? "teller" : "clerk", e.nm = t.guard ? "경비원" : t.doctor ? "의사" : t.nurse ? "간호사" : t.cop ? "경찰 서기" : (Dl[t.shop] || "매장") + " 직원", t.chair && !t.chair.broken && (e.seat = t.chair, t.chair.occ = e, e.sitting = !0, e.x = t.chair.x + t.chair.w / 2, e.y = t.chair.y + t.chair.h / 2), e
  }

  function no(t, e) {
    const l = t.home;
    void 0 === t.patA && (t.patA = l.a || {
      x: l.x - 30,
      y: l.y
    }, t.patB = l.b || {
      x: l.x + 30,
      y: l.y
    }, t.patI = 0);
    const o = s(t.x, t.y, Ua.x, Ua.y);
    if (Lo() && !Ua.dead && !Ua.veh && o < 78400 && ga(t.x, t.y, Ua.x, Ua.y, !0)) {
      const l = Math.atan2(Ua.y - t.y, Ua.x - t.x),
        n = Math.sqrt(o);
      return t.ang += r(t.ang, l) * i(9, e), n < 115 ? mvA(t, t.x - 70 * Math.cos(l), t.y - 70 * Math.sin(l), 92, e, 0) : n > 195 ? mvA(t, Ua.x - 150 * Math.cos(l), Ua.y - 150 * Math.sin(l), 96, e, 0) : (t.vx *= Math.exp(-6 * e), t.vy *= Math.exp(-6 * e)), t.warnT = (t.warnT || 0) + e, tl - (t.warnSayT || -9) > 4 && (t.warnSayT = tl, t.chatT = 1.5, Ia(t, ["경비원: 잠깐만요. 그 총 좀 넣어 주시겠어요?", "경비원: 무장한 손님은 안내할 수 없어요.", "경비원: 서서히 뒤로 나가 주세요."][a(0, 2)], "#f2f2ee", 560)), void(t.warnT > 2.4 && tl - (t.alarmT || -9) > 9 && (t.alarmT = tl, Do(Ua.x, Ua.y)))
    }
    if (t.warnT = 0, !Ua.dead && !Ua.veh && o < 22500) {
      const a = Math.atan2(Ua.y - t.y, Ua.x - t.x);
      return t.ang += r(t.ang, a) * i(6, e), o < 5184 ? (t.vx *= Math.exp(-8 * e), void(t.vy *= Math.exp(-8 * e))) : void ao(t, Ua.x - 60 * Math.cos(a), Ua.y - 60 * Math.sin(a), 62, e, 0)
    }
    const n = t.patI ? t.patA : t.patB;
    ao(t, n.x, n.y, 56, e, .05) && (t.patI = 1 - t.patI)
  }
  const io = {
    teller: ["번호표 뽑으셨어요?", "이쪽으로 오세요, 고객님.", "창구 이용하시겠어요?"],
    clerk: ["어서 오세요!", "뭐 찾으시러 왔어요?", "오늘 필요한 거 있으세요?"],
    nurse: ["접수 도와드릴까요?", "어디가 불편하세요?"],
    doctor: ["어디가 아파서 왔나?"],
    copstaff: ["민원 업무이신가요?", "무엇을 도와드릴까요?"],
    guard: ["...볼일 있으신가요?", "관계자 외 출입은 제한됩니다."]
  };

  function ro(t, l) {
    const o = t.home,
      n = Math.hypot(o.x - t.x, o.y - t.y);
    // [v15] 범죄 목격 후 직원은 제자리에 서 있지 않는다: 바로 신고 자세로 전환
    // [v25] reportCool·calmT 동안은 신고 자세로 들지 않는다 — 신고↔도주↔복귀 오갔다
    // 왔다가 반복되며 '건물 안에 있으려는 욕구 충돌'처럼 보였던 우왕좌왕 제거
    if (t.threatByP && !t.reported && (t.reportCool || 0) <= 0 && (t.calmT || 0) <= 0 && !(t.repCd > 0) && "reporting" !== t.state && "flee" !== t.state) {
      // [v20] 위협(가해자)이 근접해 있으면 신고하지 않고 먼저 도주한다 —
      // 신고 자세와 도주가 매 프레임 오가며 우왕좌왕하는 현상 제거
      if (!Ua.dead && s(t.x, t.y, Ua.x, Ua.y) < 52900 && sameSpace(t.x, t.y, Ua.x, Ua.y))
        return Ql(t, Ua.x, Ua.y, "flee", e(.4, .8), !0);
      return t.threat = t.threatByP ? {
        x: Ua.x,
        y: Ua.y
      } : t.threat || {
        x: Ua.x,
        y: Ua.y
      }, Zl(t), t.state = "reporting", t.repT = e(2.4, 4.2), t.path = null, void(t.partner = null)
    }
    // [v26] 직원은 무장한 손님을 즉시 알아본다 — 기존엔 총구 겨눔·발포(범죄 이벤트)가
    // 먼저 일어나야만 threatByP가 생겨, 총을 든 손님이 창구 바로 앞에 서 있어도 직원은
    // 9초 이상 무반응으로 접객을 계속했다. 총을 뽑고 200px 내 직원이 보이면 즉시
    // '목격'으로 기록하고 도주 자세로 전환한다(신고는 기존 경로 repT/reportCool 그대로 사용).
    if (!t.threatByP && (t.calmT || 0) <= 0 && Lo() && !Ua.dead && !Ua.veh && s(t.x, t.y, Ua.x, Ua.y) < 4e4 && ga(t.x, t.y, Ua.x, Ua.y, !0)) { // [v28] sameSpace 제거 — 열린 문 너머도 인지(ga가 벽·닫힌 문은 차단)
      t.threatByP = !0, t.reported = !1, t.reportT = e(4, 7);
      return Ql(t, Ua.x, Ua.y, "flee", e(.4, .8), !0)
    }
    if (o.guard) no(t, l);
    else {
      if (("nurse" === t.role || "doctor" === t.role) && !t.aid && (t.aidCd = Math.max(0, (t.aidCd || 0) - l), t.aidCd <= 0)) {
        let e = null,
          a = 102400;
        for (const l of R) {
          if (l === t || l.dead || "staff" === l.behavior || "guard" === l.behavior) continue;
          if (l.downT <= 0 && "stun" !== l.state) continue;
          const o = s(t.x, t.y, l.x, l.y);
          o < a && (a = o, e = l)
        }
        e ? (t.aid = e, t.aidT = 0) : t.aidCd = 2
      }
      if (t.aid) {
        const o = t.aid;
        if (!(o.dead || o.downT <= 0 && "stun" !== o.state || Math.hypot(o.x - t.x, o.y - t.y) > 440)) return void(Math.hypot(o.x - t.x, o.y - t.y) > 34 ? lo(t, 40 * Math.round(o.x / 40), 40 * Math.round(o.y / 40), 118, l) : (t.vx *= Math.exp(-8 * l), t.vy *= Math.exp(-8 * l), t.ang += r(t.ang, Math.atan2(o.y - t.y, o.x - t.x)) * i(8, l), t.aidT += l, t.chatT = 1.2, t.aidT > 2.6 && (t.aid = null, t.aidCd = e(4, 8), o.downT > 0 && (o.downT = Math.min(o.downT, .4)), Ea(t, ["응급 처치! 움직이지 마세요.", "괜찮아요, 제가 볼게요.", "어디 다쳤어요?"][a(0, 2)], "#f2f2ee"))));
        t.aid = null, t.aidCd = 3
      }
      if ("clerk" !== t.role || t.restock) {
        if (t.restock) {
          const e = t.restock;
          return void(Math.hypot(e.x - t.x, e.y - t.y) > 20 ? lo(t, e.x, e.y, 82, l) && Math.hypot(e.x - t.x, e.y - t.y) > 20 && (t.restock = null) : (t.vx *= Math.exp(-8 * l), t.vy *= Math.exp(-8 * l), t.ang += r(t.ang, Math.atan2(e.y - 20 - t.y, e.x - t.x)) * i(6, l), t.chatT = Math.max(t.chatT, .6), e.t += l, e.t > 2.4 && (t.restock = null)))
        }
      } else if (t.stockCd = Math.max(0, (void 0 === t.stockCd ? e(8, 20) : t.stockCd) - l), t.stockCd <= 0) {
        let a = null,
          l = 115600;
        for (const t of ft) {
          if (t.broken || "shelf" !== t.kind) continue;
          const e = s(t.x + t.w / 2, t.y + t.h / 2, o.x, o.y);
          e < l && (l = e, a = t)
        }
        a ? (t.restock = {
          x: a.x + a.w / 2,
          y: a.y + a.h + 16,
          t: 0
        }, t.stockCd = e(16, 34)) : t.stockCd = e(6, 12)
      }
      // [v26] 수배 상황이 살아 있는 동안 직원은 범죄 현장 건물(자기 직장) 바깥에서 대기한다 —
      // 기존엔 도주가 끝나면 상황과 무관하게 자기 자리로 복귀해, 살아 있는 수배 상황에서
      // '도주→직장 복귀→재도주' 욕구 충돌이 남아 있었다(계측: 5성 추격 30초 동안 직원 5/6이
      // 은행 안으로 되돌아 감). 현장 건물 밖에 있는 직원은 제자리에서 상황을 주시한다.
      const hsB2 = buildingAt(o.x, o.y),
        scB2 = buildingAt(go.ax, go.ay);
      if ((go.level > 0 || go.tipT > 0) && hsB2 && scB2 === hsB2 && buildingAt(t.x, t.y) !== hsB2) {
        t.vx *= Math.exp(-6 * l), t.vy *= Math.exp(-6 * l), t.ang += r(t.ang, Math.atan2(go.ay - t.y, go.ax - t.x)) * i(2, l)
      } else if (n > 5 ? (
        // [v23] 자리 복귀 개선 — 텔러의 home이 단단한 의자 중심이라 충돌로 5px 안에
        // 들어올 수 없어 의자 앞에서 영원히 비끼던 버그. 가까우면(24px) 바로 착석 처리
        o.chair && !o.chair.broken && !t.sitting && "wander" === t.state && n < 24 && !o.chair.occ ? (o.chair.occ = t, t.seat = o.chair, t.sitting = !0, t.x = o.chair.x + o.chair.w / 2, t.y = o.chair.y + o.chair.h / 2, t.vx = t.vy = 0) : lo(t, o.x, o.y, 95, l, 0) && (t.home = {
          x: t.x,
          y: t.y,
          face: o.face
        })
      ) : (t.vx *= Math.exp(-8 * l), t.vy *= Math.exp(-8 * l), t.ang += r(t.ang, o.face || Math.PI / 2) * i(5, l), o.chair && !o.chair.broken && !t.sitting && "wander" === t.state && n < 26 && (o.chair.occ || (o.chair.occ = t, t.seat = o.chair, t.sitting = !0, t.x = o.chair.x + o.chair.w / 2, t.y = o.chair.y + o.chair.h / 2, t.vx = t.vy = 0))), Math.random() < .05 * l && (t.chatT = 1.4), t.greetCd = Math.max(0, (t.greetCd || 0) - l), t.greetCd <= 0 && !Ua.dead && !Ua.veh && s(t.x, t.y, Ua.x, Ua.y) < 32400 && ga(t.x, t.y, Ua.x, Ua.y, !0)) {
        t.greetCd = e(12, 20), t.chatT = 1.5;
        const o = "guard" === t.role ? "guard" : t.role || "clerk",
          n = io[o] || io.clerk;
        Ia(t, n[a(0, n.length - 1)], "#f2f2ee"), t.ang += r(t.ang, Math.atan2(Ua.y - t.y, Ua.x - t.x)) * i(9, l)
      }
    }
  }

  function so(t, e) {
    // [v27] 부상 틱 — 출혈·절뚝거림·위중자 119 신고를 여기서 일괄 처리(모든 시민 매 프레임 통과)
    woundTick(t, e);
    // [v29] 쓰러짐·기상 모션 타이머 — downT 진입 시 fallK(무너짐), 기상 시 riseK(일어남)
    t.downT > 0 ? (void 0 === t.fallK && (t.fallK = 0), t.fallK < .42 && (t.fallK += e)) : (void 0 !== t.fallK && (t.riseK = .38, t.fallK = void 0), t.riseK > 0 && (t.riseK -= e));
    // [v25] 진정 유예 타이머 — 상황 종료 후 calmT 동안 기상·재무장 로직이 재도주를 만들지 않는다
    t.calmT = Math.max(0, (t.calmT || 0) - e), t.reportCool = Math.max(0, (t.reportCool || 0) - e),
      t.flashT = Math.max(0, (t.flashT || 0) - e),
      function(t, e) {
        if ("wander" !== t.state && "flee" !== t.state && "visit" !== t.state) return void(t.orbT = 0);
        if (void 0 === t.orbT || 0 === t.orbT) return t.orbT = 1e-4, t.orbS = 0, t.orbX = t.x, t.orbY = t.y, void(t.orbA = t.ang);
        if (t.orbT += e, t.orbS += Math.abs(r(t.orbA, t.ang)), t.orbA = t.ang, t.orbT < 2.5) return;
        const a = Math.hypot(t.x - t.orbX, t.y - t.orbY);
        t.orbS > 4.5 && a < 70 && t.idleT <= 0 && (t.path = null, t.vx *= .3, t.vy *= .3, t.state = "wander", Vl(t, !0)), t.orbT = 0
      }(t, e), t.tAng += r(t.tAng, t.ang) * i(10, e), t.fAng += r(t.fAng, t.ang) * i(6, e);
    {
      // [v44] 실제 이동 속도 — 의도 속도(vx/vy)와 분리해 추적한다. 벽에 막혀 제자리인데
      // 다리만 젓는 '제자리걸음'을 애니메이션 단계(phase)와 ra() 양쪽에서 막는다.
      const mv = Math.min(420, Math.hypot(t.x - (void 0 !== t.px ? t.px : t.x), t.y - (void 0 !== t.py ? t.py : t.y)) / (e > 1e-4 ? e : 1e-4));
      t.mvSpd = void 0 === t.mvSpd ? mv : t.mvSpd + (mv - t.mvSpd) * Math.min(1, 14 * e);
      const a = void 0 !== t.mvSpd ? t.mvSpd : Math.hypot(t.vx, t.vy);
      t.phase += (a <= 100 ? .07 * a : 7 + .045 * (a - 100)) * e * (t._im && t._im < 1 ? .74 : 1)
    }
    if (t.ext += (("flee" === t.state || "gangup" === t.state ? .55 : .4) - t.ext) * i(6, e), t.guardT = Math.max(0, (t.guardT || 0) - e), t.stepT = Math.max(0, (t.stepT || 0) - e), t.chatT = Math.max(0, (t.chatT || 0) - e), t.punchT >= 0) {
      if (t.punchT += e / .3, !t.punchHit && t.punchT > .42) {
        t.punchHit = !0;
        const e = t.partner || Ua,
          a = Math.atan2(e.y - t.y, e.x - t.x);
        Pa(t, _a.fists, a)
      }
      t.punchT >= 1 && (t.punchT = -1)
    }
  }

  function fo(t) {
    const a = t.partner && !t.partner.dead ? t.partner : Ua,
      l = Math.random();
    if (l < .18) {
      const l = Math.atan2(t.y - a.y, t.x - a.x) + e(-.35, .35);
      t.vx = 235 * Math.cos(l), t.vy = 235 * Math.sin(l), t.stepT = .3, t.guardT = .55, t.cool = .5
    } else l < .38 ? (t.guardT = e(.4, .8), t.cool = .45) : (t.punchT = 0, t.punchHit = !1, t.punchAlt = !t.punchAlt, t.cool = e(.5, .8))
  }
  let co = 2,
    ho = .5;
  const yo = {
    normal: !0,
    fighter: !0,
    phone: !0,
    thief: !0
  };

  // [v20] 총성 패닉 — 총격전을 구경하지 않는다. 반경 내 시민·직원·경비 전원이
  // 같은 공간에서(멀리 있거나 건물 안쪽이면 무시) 즉시 도주하며, 직원은 도주 후 신고한다.
  function xg(t, a, l) {
    if (Ua.dead || Ua.bookT > 0) return;
    for (const n of R) {
      if (n.dead || "flee" === n.state || "argue" === n.state || "brawl" === n.state || "stun" === n.state || "resist" === n.state || "gangup" === n.state || "freeze" === n.state || "help" === n.state || "carryHelp" === n.state) continue;
      const i = Math.hypot(n.x - t, n.y - a);
      if (i > l) continue;
      const heard = ("staff" === n.behavior || "vendor" === n.behavior || "guard" === n.behavior) && i < 300;
      if (!sameSpace(n.x, n.y, t, a)) continue;
      if (!ga(n.x, n.y, t, a, !0) && !heard) continue;
      if ("staff" === n.behavior || "vendor" === n.behavior || "guard" === n.behavior) {
        n.threatByP = !0, n.reportT = Math.min(void 0 === n.reportT ? 99 : n.reportT, e(2.2, 3.8)), n.reported = !1;
        Ql(n, t, a, "flee", e(.8, 1.6), !0);
        continue
      }
      // [v39] 총성 목격 반응 다양화 — 도주/물러서기 외에 손 들고 얼어붙기(freeze)와
      // 용감한 시민의 '같이 싸우기(join)'도 나온다. 지연은 인물별 성향으로 랜덤.
      const r = Math.random(),
        r39 = reactDelay39(n, e(.8, 1.8));
      if (r < .07 && n.brave) Ql(n, t, a, "join", r39);
      else Ql(n, t, a, r < .74 ? "flee" : r < .9 ? "walkaway" : "freeze", r39)
    }
  }
  function xo(t, a, l, o) {
    if (Ua.dead || Ua.bookT > 0) return;
    for (const n of R) {
      // [v29] gangup/freeze/help는 이미 반응 중인 자 — 재처리로 상태를 덮어쓰지 않는다
      if (n.dead || "flee" === n.state || "argue" === n.state || "brawl" === n.state || "stun" === n.state || "resist" === n.state || "gangup" === n.state || "freeze" === n.state || "help" === n.state || "carryHelp" === n.state) continue;
      const i = Math.hypot(n.x - t, n.y - a);
      if (i > l) continue;
      // [v19] 직원·경비는 근거리(260px) 소리를 듣는다 — 카운터에 가려도 큰 범죄는 인지
      const heard = ("staff" === n.behavior || "vendor" === n.behavior || "guard" === n.behavior) && i < 260;
      if (!ga(n.x, n.y, t, a, !0) && !heard || !sameSpace(n.x, n.y, t, a)) continue;
      if ("staff" === n.behavior || "vendor" === n.behavior) {
        // [v15] 직원은 난동을 가만히 지켜보지 않는다: 즉시 대응(도주 후 신고)
        // [v25] 신고 반복 방지 — 이미 신고를 마친 직원(reported)은 사소한 사건(o=!중대)으로
        // 다시 신고 상태에 들지 않는다. 기존엔 모든 vo 이벤트(총성·파손 등)가 reported를
        // 강제 리셋해 같은 신고를 반복하고 신고자세↔도주를 오가며 우왕좌왕했다.
        (!n.reported || o) && (n.reportCool || 0) <= 0 && (n.threatByP = !0, n.reportT = e(1.1, 2.2), n.reported = !1);
        o || i < 160 ? Ql(n, t, a, i < 200 ? "flee" : "walkaway", e(.4, .9), !0) : n.brave ? Ql(n, t, a, "walkaway", e(.6, 1.2), !0) : Ql(n, t, a, "flee", e(.5, 1));
        continue
      }
      if ("guard" === n.behavior && !o) continue;
      // [v21] 상황 판단 딜레이 — 범죄를 인지하고 반응하기까지 한 박자 늦게
      // [v39] 지연에 인물별 성향(reactDelay39)을 곱해 사람마다 반응 속도가 다르게
      const r = reactDelay39(n, (o ? e(.7, 1.5) : e(1.2, 2.4)) + i / 700),
        s = Math.random();
      // [v29] 공포 반응 다양화 — 즉시 도주 외에 (1)손 들고 얼어붙기(freeze) (2)곁의 용감한
      // 시민을 불러 같이 제압 시도(gangup) (3)기존 맞저항·지켜보기·무시 유지
      // (freeze/gangup은 독립 난수로 뽑는다 — 같은 난수 재사용 시 freeze가 도달 불가능해졌었다)
      o && (n.threatByP = !0);
      const s9 = Math.random();
      if (o && n.brave && !To() && s < .35) Ql(n, t, a, "resist", r);
      else if (o && n.brave && !To() && s9 < .3) {
        const buddy = R.find(b9 => b9 !== n && !b9.dead && b9.brave && !b9.partner && !b9.gUpAlly && ("wander" === b9.state || "gawk" === b9.state || "hangout" === b9.state) && (b9.x - n.x) * (b9.x - n.x) + (b9.y - n.y) * (b9.y - n.y) < 78400);
        buddy ? (n.state = "gangup", n.gUpT = e(6, 9), n.gUpAlly = buddy, n.threat = { x: t, y: a }, n.path = null, buddy.state = "gangup", buddy.gUpT = e(6, 9), buddy.gUpAlly = n, buddy.threat = { x: t, y: a }, buddy.path = null, Ea(n, ["야, 같이 잡자!", "너 혼자야? 같이 하자!", "잡아만 세자!"][Math.min(2, 3 * Math.random() | 0)], "#f2f2ee")) : Ql(n, t, a, "resist", r)
      } else if (o && (n.brave || Math.random() < .1) && Math.random() < .34) {
        // [v39] 같이 싸우기 — 목격 지연을 채운 뒤 현장으로 달려가 합류한다(joinFight39)
        Ql(n, t, a, "join", r)
      } else {
        const s10 = Math.random();
        Ql(n, t, a, o ? (i > 430 && s < .18 ? "gawk" : s10 < .18 ? "freeze" : s10 < .85 ? "flee" : "walkaway") : s10 < .4 ? "gawk" : s10 < .6 ? "walkaway" : "ignore", r)
      }
      // [v22] 총기 사건 목격 시민 일부는 도주 뒤 전화 신고까지 한다(직원만 신고하던 비자연스러움 제거)
      // [v24] 고수위에선 신고까지의 망설임이 짧아진다 — 출동 지연 단축
      o && s < .45 && "staff" !== n.behavior && "vendor" !== n.behavior && "guard" !== n.behavior && (n.reportT = go.level >= 3 ? e(1.6, 2.8) : e(2.6, 4.4), n.reported = !1)
    }
  }
  const go = {
    level: 0,
    sinceCrime: 99,
    sinceSeen: 99,
    ax: 0,
    ay: 0,
    spawnT: 0,
    carT: 0,
    tipT: 0,
    pend: null
  };
  let po = 0,
    uo = -9,
    bo = -9,
    mo = -9;

  function vo(t, a, l, o) {
    if (Ua.dead || Ua.bookT > 0) return;
    // [v20] 미세 사건(총성만, 쓰레기통 파손 등)은 신고·수배 누적에서 제외 —
    // 아무 죄 없이 별이 오르고 사람들이 놀라는 버그 제거
    if (t < .1) return;
    camScan30(a, l, t); // [v30] CCTV 자동 신고 판정
    go.sinceCrime = 0;
    let n = 0,
      i = !1;
    for (const q of R) {
      if (q.dead) continue;
      const e = Math.hypot(q.x - a, q.y - l);
      // [v21] 루프 변수 그림자 버그 수정 — 직원 목격 판정이 항상 실패하고 있었다
      // [v28] 직원·경비 목격도 열린 문 너머 인정(ga 통과 = 벽·닫힌 문 없는 시야)
      ("staff" === q.behavior || "guard" === q.behavior) && e <= 300 && t >= .22 && ga(q.x, q.y, a, l, !0) && (i = !0),
      // [v22] 지각 모델 — 총성은 소리로(반경 300, 시야 무관), 소규모 사건은 시야각(±123°) 안에서만 목격
      // [v28] sameSpace 절 제거 — 이 시점까지 왔다는 건 ga(시야선)가 이미 통과했다는 뜻
      e > (t >= .5 ? 300 : 240) || t < .15 || !ga(q.x, q.y, a, l, !0) || (t < .5 && Math.abs(Math.atan2(Math.sin(q.ang - Math.atan2(l - q.y, a - q.x)), Math.cos(q.ang - Math.atan2(l - q.y, a - q.x)))) > 2.15) || n++
    }
    let r = !1;
    for (const t of C)
      if (!t.dead && s(t.x, t.y, a, l) < 144400 && ga(t.x, t.y, a, l, !0)) { // [v28] 열린 문 너머 목격 인정
        r = !0;
        break
      } if (t >= .3) {
      // [v21] 즉시 출동도 수위 비례 — 가까운 경찰부터 제한된 인원만 응답한다
      const q = C.filter(t => !t.dead && "engage" !== t.state && "arrest" !== t.state && s(t.x, t.y, a, l) < 462400).sort((t2, e2) => s(t2.x, t2.y, a, l) - s(e2.x, e2.y, a, l)).slice(0, 2 + Math.round(Math.min(6, go.level + 2 * t)));
      for (const t of q) t.state = "respond", t.tx = a + e(-40, 40), t.ty = l + e(-40, 40), t.path = null
    }
    if (r || i || n > 0 && Math.random() < Math.min(.9, .4 + .18 * n)) {
      // [v21] 신고 반영 딜레이 상향 — 목격 즉시 수배가 오르지 않는다
      // [v24] 고수위(3성+)에선 목격자 신고가 빨리 접수된다 — 출동 체감 지연 단축
      const o = r ? e(2.6, 3.6) : i ? e(2.8, 4.2) : go.level >= 3 ? e(3.2, 5) : e(7, 11);
      if (go.pend) {
        const e = Math.max(go.pend.sev, t),
          n = e >= .8 ? 3.2 : e >= .3 ? 1.6 : .8;
        go.pend.amount = Math.min(go.pend.amount + t, n), go.pend.sev = e, go.pend.x = a, go.pend.y = l, go.pend.t = Math.min(go.pend.t, o)
      } else go.pend = {
        amount: t,
        sev: t,
        x: a,
        y: l,
        t: o
      };
      // [v29] 목격/신고 중계 토스트 제거(사용자 요청) — 갱신 타이머만 유지
      tl - Oo > 6 && (Oo = tl)
    }
    (!o || tl - uo > 1.6) && tl - uo > .8 && (xo(a, l, Math.min(430, o ? 170 + 260 * t : 400), t >= .2), uo = tl), wl()
  }

  function Mo(t, l) {
    // [v25] 후보 탐색 시도 10→24회 — 실패로 스폰이 한 사이클 통째로 건너뛰어
    // 5성인데도 경찰이 늦게 도착하는 현상을 줄인다
    for (let o = 0; o < 24; o++) {
      let o, n;
      if (Math.random() < .5) {
        const t = $[a(0, $.length - 1)];
        o = e(100, 3700), n = t + (Math.random() < .5 ? -1 : 1) * (_ + e(4, 26))
      } else {
        const t = N[a(0, N.length - 1)];
        n = e(100, 2900), o = t + (Math.random() < .5 ? -1 : 1) * (_ + e(4, 26))
      }
      const i = Math.hypot(o - Ua.x, n - Ua.y);
      if (i > t && i < l) return {
        x: o,
        y: n
      }
    }
    return null
  }

  function To() {
    return "gun" === _a[El()].kind && Ua.ext > .7 && !Ua.dead
  }
  let ko = 0,
    wo = 0,
    So = 0,
    Po = -9,
    Ro = -9,
    Co = 0,
    Ao = 0,
    Wo = 0,
    Io = 0,
    // [v32] 무장 확인 기억 — 경찰이 총을 든 용의자를 목격한 마지막 시각.
    // 별(수배 등급)이 시간이 지나며 줄어들어도, '이 놈이 무장자'라는 사실은 잊지 않는다.
    Ku = -9;

  function Lo() {
    return !Ua.dead && "gun" === _a[El()].kind && Ua.drawT > .5 && (void 0 === Ua.holT || Ua.holT < 0)
  }

  function Eo() {
    if (Ua.dead) return 0;
    if (ko > 0) return 3;
    const t = _a[El()],
      e = Ua.drawT > .5 && (void 0 === Ua.holT || Ua.holT < 0);
    // [v20] 독트린 개편: 경찰이 플레이어 무기를 그대로 따라 드는(미러링) 규칙 폐기.
    // '실제 위협 행동' 기준 판정 — 총 소지는 1단계(제압 장비), 최근 6초 내 발사나
    // 조준 위협 기록은 2단계(총기 대응). 쏘고 있으면 경찰도 즉시 사격 대응한다.
    // [v31] 무장 용의자 상향 — 총을 든 채 수배 1.5성↑이면 '총기 대응(2단계)'.
    // 기존엔 발포 전엔 1단계(제압 장비)라 2~3성 무장 플레이어에게 곤봉 들고 달려들다
    // 순살당하는(=사격 대응이 구조적으로 늦는) 독트린이었다.
    // [v32] 무장 기억 예외 — 목격 후 120초간은 별이 줄어도 무장자로 판정한다
    // (실제 경찰은 수배 등급이 낮아져도 '총 든 놈'임을 알면 총을 다시 집어넣지 않는다).
    return "gun" === t.kind && e ? Ua.sinceShot < 6 || Ao > 0 || Wo > 0 || go.level >= 1.5 || tl - Ku < 120 ? 2 : 1 : "melee" === t.kind && "fists" !== t.id && e ? 1 : 0
  }

  function Bo() {
    return go.level >= 2.5 || ko > 0 || wo > 0
  }

  function Ho() {
    const t = Eo();
    // [v32] 무장자 진입 명령 중에도 총 유지 — 진입 명령(Io)이 켜졌다고 무장 용의자 앞에서
    // 곤봉으로 바꾸지 않는다(플레이어가 아직 총을 들고 있으면 총기 대응 유지).
    return Bo() || t >= 2 && (Io <= 0 || To()) ? 2 : t >= 1 || Io > 0 || po > 0 ? 1 : 0
  }

  // [v30.1] 차량에 가로막힌 사선 판정 — 경찰이 차량 뒤에 숨은 대상을 향해 총알을
  // 차체에 낭비하지 않게 한다. ga(벽 LOS)는 차량을 보지 않으므로 별도 검사가 필요.
  function carBlocksShot30(x0, y0, x1, y1) {
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1;
    for (const c of A) {
      if (c.wrecked) continue;
      const t = rayCar(x0, y0, dx, dy, c, d - 10);
      if (t >= 0 && t * d > 14 && t * d < d - 14) return c
    }
    return null
  }
  // [v30.2] 프레임당 '겨눗당하는 경찰 수' 집계 — 다수가 동시에 겨눗당하면 반응이 즉각화된다
  let aimCnt30 = {
    t: -1,
    n: 0
  };
  function zo(t, e, a, l) {
    const o = Math.cos(a),
      n = Math.sin(a);
    for (const a of R) {
      if (a.dead) continue;
      const i = a.x - t,
        r = a.y - e,
        s = i * o + r * n;
      if (!(s < 20 || s > l - 12) && Math.abs(-i * n + r * o) < 15) {
        // [v31] 금지선 판정에 시야·공간 추가 — 벽 뒤·다른 공간(실내)의 시민까지 금지선으로
        // 쳐서 번잡한 거리에서 사격이 사실상 봉쇄됐다(지연 사격의 숨은 주원인).
        // '같은 공간에서 실제로 시야에 걸리는 시민'만 금지선으로 본다.
        if (!sameSpace(t, e, a.x, a.y) || !ga(t, e, a.x, a.y, !0)) continue;
        return !0
      }
    }
    return !1
  }
  let Oo = -9;
