  // ===== [v39] 부상·이송·제압 신규 모션 모음 ==================================
  // 규칙(AGENTS.md 4항): 기존 파일에 섹션을 붙이지 않는다. 새 시스템은 여기에 두고
  // 기존 조각은 호출 지점만 최소한 건드린다. 함수 선언은 번들 IIFE에 호이스팅되므로
  // 40(렌더)·60·80·99 어디에서 불러도 초기화 순서와 무관하다.
  //
  // [v39-1] 부상 시 신규 모션 2종 (사용자 요청 #1)
  //   ① 피격 흠칫(flinch) — hp가 깎이는 순간 몸이 움찔 얼얼해진다
  //   ② 경련·주저앉음(spasm) — 부상자가 주기적으로 무릎이 꺾이며 상체가 쿵 내려앉는다
  //   기존 절뚝거림(limpP)·측방 비틀거림(stumbleT)과는 별개의 모션.
  //   타임스탬프(tl) 기준이라 woundTick을 타지 않는 엔티티(이송 중·기절)에서도
  //   자동으로 만료되어 자세가 영구 고정되지 않는다.

  // 황금비 위상(0~1) — 전역 난수 없이 '무작위처럼' 흩어진 값 (계측 재현성 유지용)
  function jit39(k) {
    return (k * .6180339887) % 1
  }

  function injFx39(t39, dt, lv) {
    if (!t39 || t39.dead) return;
    // ① 피격 감지 — 직전 프레임 hp와 비교한다 (Na가 깎은 hp를 그대로 감지)
    if (void 0 === t39._hp39) t39._hp39 = t39.hp;
    if (t39.hp < t39._hp39 - .01) {
      t39.flinchAt = tl;
      // 고통 가사 — 배열 대신 문자열을 넘겨 Ea 내부의 난수 소비(a(0,n))도 막는다
      t39.gruntN = (t39.gruntN || 0) + 1;
      "civ" === t39.kind && t39.gruntN % 4 === 1 && Ea(t39, ["윽!", "아아!", "헉!"][t39.gruntN % 3], "#f2f2ee")
    }
    t39._hp39 = t39.hp;
    // ② 경련 스케줄 — 부상자만 주기적으로(중상일수록 잦다)
    if (lv > 0 && !(t39.downT > 0) && !t39.carriedBy && !t39.sitting && !t39.inAmb) {
      if (void 0 === t39.spasmN) t39.spasmN = 2.4 + jit39((t39.spasmC = (t39.spasmC || 0) + 1)) * 2.2;
      t39.spasmN -= dt;
      if (t39.spasmN <= 0) {
        const j39 = jit39((t39.spasmC = (t39.spasmC || 0) + 1) + .5);
        t39.spasmN = (2 === lv ? 3.2 : 5.5) + j39 * (2 === lv ? 2.4 : 3.5);
        t39.spasmD = 2 === lv ? .7 + j39 * .35 : .48 + j39 * .22;
        t39.spasmAt = tl;
        "civ" === t39.kind && t39.spasmC % 3 === 0 && Ea(t39, ["으윽…", "아파…", "헉, 숨…"][t39.spasmC % 3], "#f2f2ee")
      }
    }
  }

  // 렌더용 자세 보정 — 매 프레임 호출되므로 값 복사만 한다.
  // dy: 상체가 아래로 가라앉는 양(주저앉음), rot: 상체 기울기, fl/sp: 팔 보정 진폭
  function injPose39(e) {
    const fk = (tl - (void 0 === e.flinchAt ? -99 : e.flinchAt)) / .34,
      sk = (tl - (void 0 === e.spasmAt ? -99 : e.spasmAt)) / (e.spasmD || 1),
      fl = fk >= 0 && fk <= 1 ? Math.sin(Math.PI * fk) : 0,
      sp = sk >= 0 && sk <= 1 ? Math.sin(Math.PI * sk) : 0;
    return {
      fl: fl,
      sp: sp,
      dy: 1.1 * fl + 3.6 * sp,
      rot: .13 * fl * Math.sin((void 0 === e.flinchAt ? 0 : e.flinchAt) * 47) + .24 * sp
    }
  }

  // [v39-2] 당기는 팔 — 제압(붙잡기)·사람 끌기·시체 끌기 공용 (사용자 요청 #7·#8)
  // 양팔이 교대로 뒤로 끌어당겼다가 다시 뻗는다. 링 게이지와는 무관한 순수 표정 모션.
  // 반환 순서는 기존 대입과 동일: [왼팔 끝, 오른팔 끝]
  function armPull39(e, lx, ly, dep) {
    const grab = !!(e.grab && e.grab.tgt && !e.grab.tgt.dead),
      dragP = !!(e.drag && e.drag.p && !e.drag.p.dead),
      dragC = !!(e.drag && e.drag.c),
      base = [lx * dep + 2.4, ly * dep + 1.5, lx * dep - 2.4, ly * dep - 1.5];
    if (!grab && !dragP && !dragC) return [[base[0], base[1]], [base[2], base[3]]];
    // 시체는 무거워 더 천천히·더 크게 끌린다
    const w = dragC ? 4.4 : grab ? 7.4 : 5.6,
      amp = dragC ? .3 : grab ? .2 : .24,
      heave = Math.sin(tl * w),
      lean = Math.cos(tl * w) * (dragC ? 1.7 : 1),
      pl = 1 - amp * Math.max(0, heave),   // 왼팔 뒤로
      pr = 1 - amp * Math.max(0, -heave);  // 오른팔 뒤로
    return [
      [lx * dep * pl + 2.4 + lean, ly * dep * pl + 1.5],
      [lx * dep * pr - 2.4 + lean, ly * dep * pr - 1.5]
    ]
  }

  // [v39] 붙잡기·실기·이송 중인지 — 자연 팔 스윙(aa) 대신 IK 팔(la)을 강제하는 게이트.
  // (기존엔 이 플래그가 없어 플레이어가 무장해 붙잡아도 팔이 자연 스윙해
  //  '대상을 향해 뻗은 팔'이 사실상 그려지지 않았다)
  function holdArms39(e) {
    if (!e) return !1;
    if (e === Ua) return !!(e.grab || e.drag);
    if (e.medWork) return "carry" === e.medWork.phase || "tobed" === e.medWork.phase || "carry2" === e.medWork.phase;
    return "carryHelp" === e.state
  }

  // 월드 좌표 → 몸 로컬 좌표(ra()의 기존 변환식과 동일)
  function reachLocal39(e, k, ox, oy, sc, px, py) {
    const th = e.tAng + k,
      hx = px - e.x - ox,
      hy = py - e.y - oy;
    return [(hx * Math.cos(th) + hy * Math.sin(th)) / sc, (-hx * Math.sin(th) + hy * Math.cos(th)) / sc]
  }

  // [v39-6] 이송 대원의 손목 목표점 — 들것 손잡이(사용자 요청 #6)
  // 리드는 가까운 쪽 손잡이 양쪽 끝을, 보조대원은 가까운 쪽 사이드바를 잡는다.
  function stretcherHold39(e) {
    let pat = null,
      near = !1,
      citizen = !1;
    if (e.medWork && e.medWork.unit) {
      const rq = e.medWork.unit.req;
      pat = rq && rq.pat;
      if (!pat) return null;
      if (pat.carriedBy !== e) {
        if ("assist" !== e.medWork.role) return null;
        near = !0
      }
    } else {
      for (const q of R)
        if (q.carriedBy === e) {
          pat = q;
          break
        }
      if (!pat) return null;
      citizen = !0
    }
    const m = pat.carriedBy || e,
      an = m.fAng,
      ca = Math.cos(an),
      sa2 = Math.sin(an),
      pt = (lx, ly) => [pat.x + ca * lx - sa2 * ly, pat.y + sa2 * lx + ca * ly];
    // [v40] 시민 부축 — 들것이 아니라 옆에서 어깨를 빌려준다: 환자 몸 쪽으로 두 손을 뻗는다
    if (citizen) return {
      l: pt(1, 5),
      r: pt(1, -5)
    };
    // 들것 중심 = 환자 위치(= 대원 앞 18px), 손잡이 막대는 뒤끝 x=-14
    return near ? {
      l: pt(-4, -6.4),
      r: pt(-10, -6.4)
    } : {
      l: pt(-14, 5.4),
      r: pt(-14, -5.4)
    }
  }

  // [v39-4] 병원 침대 전용 렌더 — 누워 있는 환자의 호흡·이불·머리 돌림 (사용자 요청 #4)
  // sa()의 범용 누운 몸 대신 쓴다. 로컬축: +x = 머리 방향, +y = 왼쪽.
  function bedLie39(p) {
    const ph = p.phase || 0,
      sd = void 0 === p.seed ? (p.seed = Math.random()) : p.seed,
      br = Math.sin(tl * 1.75 + ph),                  // 호흡
      br2 = Math.sin(tl * 1.75 + ph + .6),
      turn = Math.sin(tl * .21 + sd * 6.3) * .2,      // 머리 미세 회전
      // 팔 자세 — 5~11초마다 담요 위/몸 옆을 번갈아 놓는다
      at = (tl * .13 + sd * 7) % 2,
      armUp = at < 1;
    B.save(), B.translate(p.x, p.y), B.rotate(p.seat && p.seat.h >= p.seat.w ? Math.PI / 2 : 0), B.scale(p.cs || .68, p.cs || .68), B.globalAlpha = 1;
    // 그림자
    B.fillStyle = "rgba(0,0,0,.14)", B.beginPath(), B.ellipse(0, 1.5, 20, 10.5, 0, 0, t), B.fill();
    // 베개(머리 쪽)
    B.fillStyle = "#f4f6f8", f(B, 7, -9.4, 15, 18.8, 6), B.fill();
    B.fillStyle = "rgba(0,0,0,.07)", f(B, 7.8, -8.6, 13.4, 4, 2), B.fill();
    // 다리(담요 밑) — 무릎 두 자락
    B.fillStyle = p.pal.pant || "#c9d2da", f(B, -19, -6.4, 13, 5.6, 2.6), B.fill(), f(B, -19, .8, 13, 5.6, 2.6), B.fill();
    // 상체(병원복) — 호흡으로 살짝 오르내린다
    B.save(), B.translate(br * .35, br2 * .3), B.fillStyle = p.pal.uni || "#dfe7ec", f(B, -3, -7.6, 15, 15.2, 5), B.fill();
    B.fillStyle = "rgba(0,0,0,.08)", B.fillRect(-1.5, -7.6, 2.4, 15.2);
    B.fillStyle = "rgba(0,0,0,.06)", B.fillRect(4, -7.6, 1.4, 15.2);
    // 담요(가슴 아래부터 발끝까지) — 가장자리가 호흡에 맞춰 미세하게 움직인다
    B.fillStyle = "#cbd8e2", f(B, -21, -9.6 + br2 * .35, 22, 19.2, 5.5), B.fill();
    B.fillStyle = "rgba(255,255,255,.4)", f(B, -20, -8.6, 8.4, 17.2, 4), B.fill();
    B.fillStyle = "rgba(0,0,0,.07)", f(B, 1.6, -9.6, 3.2, 19.2, 1.6), B.fill();
    // 담요 위 무릎 자락(다리가 보이는 느낌)
    B.fillStyle = "rgba(0,0,0,.06)", B.beginPath(), B.ellipse(-9 + sd * 4, -3.4, 5.4, 3, .2, 0, t), B.fill();
    B.beginPath(), B.ellipse(-11 - sd * 3, 3.2, 5, 2.8, -.2, 0, t), B.fill();
    B.restore();
    // 팔 — 담요 위에 올렸다 구부렸다 한다
    B.strokeStyle = p.pal.uni || "#dfe7ec", B.lineCap = "round", B.lineWidth = 5.2;
    const ax0 = 6.5,
      ay0 = -6.6;
    if (armUp) B.beginPath(), B.moveTo(ax0, ay0), B.lineTo(ax0 - 4.5, ay0 - 3.4), B.lineTo(-1.5, ay0 - 4.6 + br * .4), B.stroke();
    else B.beginPath(), B.moveTo(ax0, ay0), B.lineTo(ax0 - 7.5, ay0 - 1.4), B.lineTo(-4.5, ay0 + 1.2), B.stroke();
    B.fillStyle = p.pal.skin || "#e6b892", B.beginPath(), B.arc(-2.6, ay0 - (armUp ? 4.6 : -1.2), 2.5, 0, t), B.fill();
    // 반대편 팔은 몸 옆에 자연스럽게
    B.strokeStyle = p.pal.uni || "#dfe7ec", B.lineWidth = 5, B.beginPath(), B.moveTo(ax0, 6.6), B.lineTo(-1.5, 7.6), B.stroke();
    B.fillStyle = p.pal.skin || "#e6b892", B.beginPath(), B.arc(-3, 7.8, 2.4, 0, t), B.fill();
    // 머리 — 베개 위에서 천천히 돌아다닌다(눈 묘사 없이 단순하게, 사용자 요청)
    B.save(), B.translate(14.6, 0), B.rotate(turn);
    B.fillStyle = p.pal.skin || "#e6b892", B.beginPath(), B.ellipse(0, 0, 6.4, 5.8, 0, 0, t), B.fill();
    B.fillStyle = p.pal.hair || "#2b2b30", B.beginPath(), B.ellipse(-3.4, 0, 4.4, 5.6, 0, .55 * Math.PI, 1.45 * Math.PI, !0), B.closePath(), B.fill(), B.beginPath(), B.ellipse(-2.6, 0, 5.4, 6, 0, .5 * Math.PI, 1.5 * Math.PI), B.fill();
    B.restore(), B.restore()
  }

  // [v39-3] 시체 정교화 — fa()가 sa()를 부를 때 같이 넘긴다.
  // blood: 몸에 묻은 핏자국 진하기, drag: 플레이어가 끌고 있을 때의 팔/기울기
  function corpseFlags39(c39) {
    const d39 = Ua.drag && Ua.drag.c === c39;
    return {
      blood: .45 + (c39.seed % 1) * .55,
      drag: d39 ? 1 : 0
    }
  }
