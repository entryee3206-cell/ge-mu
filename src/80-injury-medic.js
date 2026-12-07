  // ===== [v27] 부상·구급 시스템 ==============================================
  // 1) 부상: hp/maxHp 비율로 부상(1)·위독(2) 단계 판정 → 출혈 데칼+물방울, 절뚝거림(속도·애니),
  //    머리 위 체력바. 위독자는 방치하면 서서히 출혈로 쓰러진다.
  // 2) 119 신고: 위독자 본인 또는 목격자(시민 300px/경찰 460px 시야)가 신고.
  // 3) 구급차: 병원에서 출동 → 총격·교전 반경 밖 대기장 정차 → 환자 구역 위험도가
  //    6초 연속 임계값 이하면 진입(경찰 시스템이 아는 '활동 중 적대자' 기준) →
  //    현장 응급처치 → 들것 부축 → 차량 탑승 → 병원 이송 → 병원 입소.
  //    치료 중 위험 재발 시 대원은 시민과 같은 도주 경로로 후퇴한다.
  let shotT = -99,
    shotX = 0,
    shotY = 0,
    medReq = null,
    amb = null,
    ambSt = null,
    ambScanT = 0;
  // [v35] 구급차 편제 — 3대 독립 운용. amb·ambSt·medReq는 '현재 갱신 중인 유닛'을 가리키는
  // 별칭(alias)으로, updateAmbulance가 유닛별 갱신 직전에 세우고 끝나면 유닛에 동기화한다.
  // medTick 등 기존 하위 로직은 별칭을 그대로 읽으므로 수정이 최소화된다.
  const AMBF = [{
    car: null,
    st: null,
    req: null
  }, {
    car: null,
    st: null,
    req: null
  }, {
    car: null,
    st: null,
    req: null
  }];
  let MEDQ = [];   // 119 배차 대기열 — { x, y, pat, claimed }
  let MEDW = [];   // 도보 출동 임무 — 병원 인근 환자(차량 투입 거리 미만)
  // [v40] 앰비언트 응급 — 플레이어 근처에서 가끔 시민이 쓰러져 구급 출동 장면이
  // 도시에 더 자주 보이게 한다(사용자 요청: 구급 치료 장면을 더 많이).
  let ambEventT = e(35, 70);

  function injLv(t) {
    if (!t || t.dead) return 0;
    const mx = t.maxHp || t.hp || 1;
    return t.hp / mx <= .3 ? 2 : t.hp / mx < .55 ? 1 : 0
  }

  // [v34] 핏자국 궤적 — 부상 플레이어가 흘린 피의 좌표 기록. 경찰 수색이 이를 따라간다.
  let blTrail30 = [];

  function woundTick(t, dt) {
    // [v39] 부상 신규 모션 2종 상태 갱신 — ①피격 흠칫 ②주기적 경련·주저앉음
    injFx39(t, dt, injLv(t));
    if (t === Ua) {
      if (Ua.dead) return void(Ua._im = 1);
      const lv = injLv(Ua);
      Ua._im = 2 === lv ? .5 : 1 === lv ? .72 : 1;
      if (lv > 0) {
        Ua.limpP = Ua._im < 1 ? (Ua.limpP || 0) + (Math.hypot(Ua.vx, Ua.vy) > 24 ? 7.5 : 2) * dt : 0;
        Ua.bleedT = (void 0 === Ua.bleedT ? e(.4, .8) : Ua.bleedT) - dt;
        if (Ua.bleedT <= 0) {
          Ua.bleedT = 2 === lv ? e(.4, .7) : e(1.2, 2.4);
          v.push({
            x: Ua.x + e(-4, 4),
            y: Ua.y + e(2, 6),
            r: 2 === lv ? e(2.2, 4) : e(1.3, 2.4),
            col: "#7a1e18",
            a: .5,
            age: 0,
            fade: 26
          }), v.length > 220 && v.splice(0, v.length - 220),
          // [v34] 궤적 기록 — 이동 중 흘린 피는 경찰 역추적 단서가 된다(30초 유지)
          Math.hypot(Ua.vx, Ua.vy) > 26 && blTrail30.push({ x: Ua.x, y: Ua.y, t: tl }),
          blTrail30.length > 36 && blTrail30.splice(0, blTrail30.length - 36)
        }
      }
      return
    }
    if (t.dead) return;
    const lv = injLv(t);
    t._im = 2 === lv ? .42 : 1 === lv ? .62 : 1;
    if (lv > 0) {
      t.limpP = t._im < 1 ? (t.limpP || 0) + (Math.hypot(t.vx, t.vy) > 24 ? 8 : 2) * dt : 0;
      // [v30.2] 부상 비틀거림 — 이동 중인 중상자는 주기적으로 옆으로 휘청인다
      t.stumbleT = void 0 === t.stumbleT ? e(2, 5) : t.stumbleT - dt;
      if (t.stumbleT <= 0 && Math.hypot(t.vx, t.vy) > 40) {
        t.stumbleT = e(2.4, 6), t.limpP += 2.4;
        const sd30 = Math.random() < .5 ? 1 : -1;
        t.vx += Math.cos(t.ang + Math.PI / 2) * 46 * sd30, t.vy += Math.sin(t.ang + Math.PI / 2) * 46 * sd30
      }
      t.bleedT = (void 0 === t.bleedT ? e(.4, .9) : t.bleedT) - dt;
      if (t.bleedT <= 0) {
        t.bleedT = 2 === lv ? e(.35, .6) : e(1.2, 2.2);
        v.push({
          x: t.x + e(-4, 4),
          y: t.y + e(2, 6),
          r: 2 === lv ? e(2.2, 4.2) : e(1.4, 2.6),
          col: "#7a1e18",
          a: .5,
          age: 0,
          fade: 26
        }), v.length > 220 && v.splice(0, v.length - 220);
        // 위독자 방치 출혈 — 구급 불러오지 않으면 결국 쓰러진다
        // [v29] 틱당 고정 피해(.5*dt는 프레임당 0.008hp라 사실상 무해했음)
        2 === lv && !t.stabilized && (t.hp = Math.max(1, t.hp - .45))
      }
      // [v29] 부상자가 주기적으로 주변에 도움을 청한다(#13)
      "civ" === t.kind && (t.askT = void 0 === t.askT ? e(4, 9) : t.askT - dt, t.askT <= 0 && (t.askT = e(9, 16), Ea(t, ["아이고, 다리가…", "누구 좀 도와줘요…", "병원에 좀 데려가 줘…"][a(0, 2)], "#f2f2ee")))
      // [v27b] 중상 쓰러짐 — 위독 단계 시민은 걷다가 주기적으로 무릎부터 무너진다(downT).
      // (1)"다친 사람치고 멀쩡히 성큼성클 걸어가는" 위화감 제거 (2)환자가 도시 반대편까지
      // 도보로 이동해 구급차가 쫓아가는 상황 방지. 쓰러진 동안 출혈은 계속된다.
      // 경찰(전투 중 스턴락 방지)과 구급대원(임무 중단 방지)은 제외.
      "civ" === t.kind && "medic" !== t.behavior && !t.medWork && 2 === lv && !t.stabilized && !t.carriedBy && !(t.downT > 0) && Math.random() < .3 * dt && (t.downT = e(2.6, 4.6), Ea(t, ["갈비뼈가…", "일어날 수가 없어…", "구급차… 빨리…"][a(0, 2)], "#f2f2ee"))
      // 위독자 본인 119 신고(경찰은 무전)
      // [v29] 중상(2) 또는 쓰러진 중등증(1+downT), 복귀 중(return) 구급차도 즉시 재출동
      // [v40] 동시 요청 상한(MEDQ 6)으로 완화 — 기존엔 전역 단일 요청(medReq)만 허용해
      // 한 현장이 처리 중이면 다른 위독자가 신고를 못 해 구급 출동이 드물었다(사용자 보고).
      if ((2 === lv || 1 === lv && t.downT > 0) && !t.medReqDone && !(t.medCd > 0) && MEDQ.length < 6) {
        void 0 === t.medRepT && (t.medRepT = e(1.4, 3));
        t.medRepT -= dt;
        if (t.medRepT <= 0) {
          t.medReqDone = !0, t.medCd = 25;
          requestMed(t.x, t.y, t);
          Ea(t, "cop" === t.kind ? "무전: 중상자 발생 — 구급차 요청!" : "여기 다친 사람 있어요! 구급차 불렀어요!", "#f2f2ee")
        }
      }
    } else t.bleedT = void 0, t.medRepT = void 0;
    if (t.medCd > 0) t.medCd -= dt;
    if (t.despawnT > 0) {
      t.despawnT -= dt;
      // [v29] 부축자가 멀리 소멸하면 안고 있던 환자를 내려놓는다(환자 영구 동결 방지)
      t.despawnT <= 0 && (t.dead = !0, t.carriedBy && (t.carriedBy = null));
      for (const q5 of R) q5.carriedBy === t && (q5.carriedBy = null, q5.downT = Math.max(q5.downT, 1.5))
    }
    // [v27] 병원 침대 입원 환자 서서히 회복 — 이송된 환자가 완치된다
    t.sitting && t.seat && t.seat.bed && t.hp < t.maxHp && (t.hp = Math.min(t.maxHp, t.hp + 2.4 * dt))
  }

  // [v27b] woundBar(머리 위 체력바) 삭제 — 사용자 요청. 부상 표현은 ra()의 오혈·절뚝거림으로 대체

  // [v39] 들것 모델링 개선(#6) — 프레임·바퀴·매트리스·담요·환자(팔 포함)를 각각 그린다.
  // 기존엔 판+도형 머리뿐이어서 '인원이 실려 있다'는 느낌이 없었다.
  // 로컬축: +x = 진행 방향(머리), -x = 대원 쪽(손잡이), y = 좌우.
  function drawStretcher(p) {
    const m = p.carriedBy;
    if (!m || m.dead) return;
    const a2 = m.fAng,
      x = m.x + Math.cos(a2) * 18,
      y = m.y + Math.sin(a2) * 18,
      un = p.pal.uni || "#dfe7ec",
      sk = p.pal.skin || "#e6b892",
      hr = p.pal.hair || "#2b2b30",
      // [v40] 들것 스케일 — 몸통과 같은 배율(cs)로 줄인다. 기존엔 1.0배로 그려
      // 환자가 실물보다 1.4배 크게 보였다(사용자 보고: 들것 환자 모델이 너무 큼).
      sc40 = (m.cs || .68) * .92;
    B.save(), B.translate(x, y), B.rotate(a2), B.scale(sc40, sc40);
    // 지면 그림자
    B.fillStyle = "rgba(0,0,0,.18)", B.beginPath(), B.ellipse(0, 4.5, 19, 9.5, 0, 0, t), B.fill();
    // 바퀴 4개 + 다리
    for (const wx of [-11.5, 11.5])
      for (const wy of [-5.6, 5.6]) B.fillStyle = "#2a2d33", B.beginPath(), B.arc(wx, wy + 3.4, 2.6, 0, t), B.fill(), B.fillStyle = "#6a707a", B.beginPath(), B.arc(wx, wy + 3.4, 1.1, 0, t), B.fill();
    // 프레임 — 좌우 사이드바와 양끝 손잡이 막대
    B.strokeStyle = "#8a929c", B.lineWidth = 2.4, B.lineCap = "round";
    B.beginPath(), B.moveTo(-14.5, -6.5), B.lineTo(14.5, -6.5), B.moveTo(-14.5, 6.5), B.lineTo(14.5, 6.5);
    B.moveTo(-14.5, -6.5), B.lineTo(-14.5, 6.5), B.moveTo(14.5, -6.5), B.lineTo(14.5, 6.5), B.stroke();
    // 손잡이 그립(대원이 잡는 부분)
    B.strokeStyle = "#3a3f45", B.lineWidth = 3.4;
    B.beginPath(), B.moveTo(-14.5, -5.4), B.lineTo(-14.5, 5.4), B.stroke();
    B.strokeStyle = "#8a929c", B.lineWidth = 2;
    B.beginPath(), B.moveTo(14.5, -4.6), B.lineTo(14.5, 4.6), B.stroke();
    // 매트리스
    B.fillStyle = "#f4f6f2", f(B, -13.6, -5.8, 27.2, 11.6, 4), B.fill();
    B.strokeStyle = "rgba(0,0,0,.26)", B.lineWidth = 1, f(B, -13.6, -5.8, 27.2, 11.6, 4), B.stroke();
    // 머리 베개
    B.fillStyle = "#fbfcfd", f(B, 6.4, -5, 7.4, 10, 3.4), B.fill();
    // 환자 — 발(담요 밖) → 담요 덮인 하반신 → 상체 → 팔 → 머리 순서
    // 발
    B.fillStyle = p.pal.pant || "#c9d2da", f(B, -13.4, -3.6, 3.2, 2.8, 1.2), B.fill(), f(B, -13.4, .8, 3.2, 2.8, 1.2), B.fill();
    // 담요
    B.fillStyle = "#cbd8e2", f(B, -10.8, -5.2, 13.6, 10.4, 3.6), B.fill();
    B.fillStyle = "rgba(255,255,255,.45)", f(B, -10, -4.6, 5.6, 9.2, 3), B.fill();
    B.fillStyle = "rgba(0,0,0,.07)", B.beginPath(), B.ellipse(-3.6, -2.2, 3.6, 2.2, .2, 0, t), B.fill(), B.beginPath(), B.ellipse(-4.6, 2.2, 3.4, 2, -.2, 0, t), B.fill();
    B.fillStyle = "rgba(0,0,0,.06)", B.fillRect(1.4, -5.2, 1.6, 10.4);
    // 담요 끝의 의료 표식
    B.fillStyle = "#d8362a", B.fillRect(-9.4, -.7, 3.6, 1.4), B.fillRect(-8.7, -1.4, 1.4, 2.8);
    // 상체(병원복)
    B.fillStyle = un, f(B, -.6, -4.8, 9.4, 9.6, 3.6), B.fill();
    B.fillStyle = "rgba(0,0,0,.08)", B.fillRect(.4, -4.8, 1.6, 9.6);
    // 팔 — 담요 위에 포개진 두 팔
    B.strokeStyle = un, B.lineWidth = 3.6, B.lineCap = "round";
    B.beginPath(), B.moveTo(6.4, -3.4), B.lineTo(2.6, -4.4), B.lineTo(-2.4, -3.2), B.stroke();
    B.beginPath(), B.moveTo(6.4, 3.4), B.lineTo(2.6, 4.4), B.lineTo(-2.4, 3.2), B.stroke();
    B.fillStyle = sk, B.beginPath(), B.arc(-3.4, -3, 1.9, 0, t), B.fill(), B.beginPath(), B.arc(-3.4, 3, 1.9, 0, t), B.fill();
    // 머리 — 베개 위, 눈 묘사 없이(그림체 단순화, 사용자 요청)
    B.save(), B.translate(10.6, 0), B.fillStyle = sk, B.beginPath(), B.ellipse(0, 0, 4.6, 4.2, 0, 0, t), B.fill();
    B.fillStyle = hr, B.beginPath(), B.ellipse(-2.4, 0, 3.6, 4.4, 0, .55 * Math.PI, 1.45 * Math.PI, !0), B.closePath(), B.fill(), B.beginPath(), B.ellipse(-1.6, 0, 4.2, 4.6, 0, .5 * Math.PI, 1.5 * Math.PI), B.fill();
    B.restore();
    B.restore()
  }

  function fleeFrom(t, x, y) {
    if (t.dead) return;
    Zl(t), t.talkT = 0, Ua.talkWith === t && (Ua.talkWith = null);
    t.state = "flee", t.fleeT = e(3, 5), t.fleeSpd = Math.max(t.speed || 150, 168), t.threat = {
      x: x,
      y: y
    }, t.path = null, t.pathTx = void 0, t.pathTy = void 0
  }

  function polSirenOn() {
    return A.some(t => "police" === t.kind && t.mission && t.sirenOn)
  }

  // 환자 구역 위험도 — "경찰 시스템이 이미 아는 적대 정보"를 그대로 사용한다:
  // 최근 총성(ua 기록)·교전 중 경찰(engage/hunt)·플레이어 적대 도ctrine(Eo/ko)·난동
  // [v39] 구급 로직에서는 쓰지 않는다 — 출동·진입·처치를 위험도로 억제하던 장치를
  // 전부 삭제하고 대원 스스로 판단하게 했다. 지금은 디버그 API
  // __sandbox.med().danger 로 상황을 확인하는 용도로만 남겨 뒀다.
  function zoneDanger(x, y) {
    // [v35] 위험 판정 반경 축소 — 기존보다 관대해져 상황 초반에도 출동 가능
    if (tl - shotT < 3.5 && Math.hypot(x - shotX, y - shotY) < 260) return 1;
    for (const c of C)
      // [v30.1] 교전·수색 경찰도 '환자 근처에 플레이어가 있을 때'만 위험으로 본다 —
      // 기존엔 멀리 수색 중인 경찰만으로도 위험 판정이 유지돼 구급차가 영구 대기했다
      if (!c.dead && ("engage" === c.state || "hunt" === c.state) && Math.hypot(c.x - x, c.y - y) < 280 && Math.hypot(Ua.x - x, Ua.y - y) < 380) return 1;
    if (!Ua.dead && (Eo() >= 2 || ko > 0) && Math.hypot(Ua.x - x, Ua.y - y) < 240) return 1;
    for (const q of R)
      if (!q.dead && ("brawl" === q.state || "resist" === q.state) && Math.hypot(q.x - x, q.y - y) < 170) return .6;
    return 0
  }

  function ambHome() {
    const dp = doorPts(Ct);
    return dp ? {
      x: dp.o.x,
      y: dp.o.y + 54
    } : {
      x: Ct.x + Ct.w / 2,
      y: Ct.y + Ct.h + 80
    }
  }

  // [v35] ensureAmb는 ensureFleet30로 대체됨 (플릿 3대 상시 보충)

  // [v35] 병원 빈 침대 — 이송 완료 환자가 눕게 된다
  function freeBed30() {
    return ft.filter(b9 => "bed" === b9.kind && !b9.broken && !b9.occ && b9.x > Ct.x && b9.x < Ct.x + Ct.w && b9.y > Ct.y && b9.y < Ct.y + Ct.h)[0]
  }

  // [v35] 구급차 편제 보충 — 파손·소실된 차량을 병원에 재생한다
  function ensureFleet30() {
    for (let i = 0; i < AMBF.length; i++) {
      const u = AMBF[i];
      if (u.car && u.car.wrecked) {
        // 파손 — 임무 중이면 대원만 정리
        if (u.st && u.st.meds) u.st.meds.forEach(m => {
          m.dead || m.inAmb || (m.medWork = null, m.despawnT = e(20, 30))
        });
        u.car = null, u.st = null, u.req = null
      }
      if (!u.car) {
        const h = ambHome(),
          off = [-118, 0, 118][i % 3];
        u.car = Ee("ambulance", h.x + off, h.y + (i % 2 ? 24 : 0), Math.PI / 2, {}), u.car.parked = !0, u.car.mission = !1
      }
    }
  }

  function requestMed(x, y, pat) {
    // [v35] 요청은 배차 대기열로 — medScan이 가용 구급차(또는 도보 팀)에 배차한다
    MEDQ.push({
      x: x,
      y: y,
      pat: pat,
      claimed: null
    }), Ml("119 신고 접수 — 구급차 출동!")
  }

  // [v30.2] 도로 중심선과의 거리 — 구급차 대기·접근 지점이 도로 위에 잡히게 한다
  function roadPull30(x, y) {
    let r = 1e9;
    for (const nx of N) r = Math.min(r, Math.abs(x - nx));
    for (const ny of $) r = Math.min(r, Math.abs(y - ny));
    return r
  }

  function stagePoint(px, py) {
    const hx = Ct.x + Ct.w / 2,
      hy = Ct.y + Ct.h / 2,
      d = Math.hypot(hx - px, hy - py) || 1;
    // [v30.2] 후보지 전부 평가해 가장 도로에 가까운 곳을 고른다 — 기존엔 첫 후보 즉시
    // 반환이라 보도·건물 모서리에 대기 지점이 잡혀 벽을 비끼며 접근했다
    let best = null;
    for (const dist of [560, 700, 430, 860]) {
      const cx = px + (hx - px) / d * dist,
        cy = py + (hy - py) / d * dist;
      if (buildingAt(cx, cy)) continue;
      const g = ye(cx, cy),
        c = de(g[0], g[1], 6);
      if (!c) continue;
      const wx = c[0] * Qt + 10,
        wy = c[1] * Qt + 10,
        rp = roadPull30(wx, wy);
      (!best || rp < best.rp) && (best = {
        x: wx,
        y: wy,
        rp: rp
      })
    }
    return best || {
      x: px + 560,
      y: py + 560
    }
  }

  function dropPoint(px, py) {
    const b = buildingAt(px, py);
    if (b && b.doorObj) {
      const d = doorPts(b);
      if (d) return d.o
    }
    const g = ye(px, py),
      c = de(g[0], g[1], 4);
    return c ? {
      x: c[0] * Qt + 10,
      y: c[1] * Qt + 10
    } : {
      x: px + 70,
      y: py + 70
    }
  }

  function ambDrive(vv, tx, ty, dt, stopD) {
    const dx = tx - vv.x,
      dy = ty - vv.y,
      d = Math.hypot(dx, dy);
    // [v32] 건물 범위 정지는 '목표 근접 시'만 — 기존엔 건물 범위(±16px)에 꼬리만 닿아도
    // 거리와 무관하게 주행 로직을 스킵해 제자리에서 26~30초 타임아웃까지 경직 정지했다
    // (경로가 건물 모서리를 스치는 것만으로 멈추는 부작용). 근접(정지거리+150px) 시에만
    // 건물 내 정지 구역으로 취급하고, 멀면 프로브·후진 탈출을 쓰며 계속 목표로 주행한다.
    const inB = d < (stopD || 90) + 150 && it.some(e => e.enter && vv.x > e.x + 16 && vv.x < e.x + e.w - 16 && vv.y > e.y + 16 && vv.y < e.y + e.h - 16);
    if (d > (stopD || 90) && !inB) {
      // [v27b] 진행 감시 + 후진 탈출 — 1.3초 동안 진행이 26px 미만이면 1.1초 후진한 뒤 재시도한다.
      // 기존 전방 레이 1개 + 사이드 2개 회피만으로는 주차 차열 사이나 골목 모서리에 앞바가 껴
      // 좌우로 몸을 비비다 영구 정지했다(사용자 보고: 구급차가 도로 장애물에 껴서 못 움직인다).
      // 후진 방향은 양쪽 대각 중 여유가 긴 쪽으로 정하고, 후진 중(부속 기구상 조향 반전) 그쪽으로 노즈를 튼다.
      if (void 0 === vv._px || (vv._ckT = (vv._ckT || 0) + dt) > 1.3) {
        if (void 0 !== vv._px && Math.hypot(vv.x - vv._px, vv.y - vv._py) < 26) {
          const fl = xa(vv.x, vv.y, 240 * Math.cos(vv.ang - .9), 240 * Math.sin(vv.ang - .9)),
            fr = xa(vv.x, vv.y, 240 * Math.cos(vv.ang + .9), 240 * Math.sin(vv.ang + .9));
          vv._revT = 1.1, vv._revDir = (fl ? fl.t : 240) > (fr ? fr.t : 240) ? -1 : 1
        }
        vv._ckT = 0, vv._px = vv.x, vv._py = vv.y
      }
      // [v27b] 순 변위 감시 — 왕복 셔틀(건물 모서리 안쪽에서 앞뒤로 날림)은 위 1.3초 정체 감시에
      // 걸리지 않는다(왕복 자체가 '진행'으로 잡힘). 4초 창의 순 변위가 70px 미만이고 목표가
      // 200px 밖이면 후진 탈출: 후방 좌우(±137°) 프로브로 여유 큰 쪽을 골라 1.2초 후진하며 노즈를 그쪽으로 튼다.
      if (void 0 === vv._nx || (vv._netT = (vv._netT || 0) + dt) > 4) {
        if (void 0 !== vv._nx && Math.hypot(vv.x - vv._nx, vv.y - vv._ny) < 70 && d > 200 && !(vv._revT > 0)) {
          const bl = xa(vv.x, vv.y, 220 * Math.cos(vv.ang + 2.4), 220 * Math.sin(vv.ang + 2.4)),
            br = xa(vv.x, vv.y, 220 * Math.cos(vv.ang - 2.4), 220 * Math.sin(vv.ang - 2.4));
          vv._revT = 1.2, vv._revDir = (bl ? bl.t : 220) > (br ? br.t : 220) ? -1 : 1;
          // [v29] 같은 자리에서의 반복 끼임 — 3초간 접근 각도를 크게 편향해 다른 호로 접근한다
          vv._biasT = 3, vv._biasDir = Math.random() < .5 ? 1 : -1;
          vv._ckT = 0, vv._px = vv.x, vv._py = vv.y
        }
        vv._netT = 0, vv._nx = vv.x, vv._ny = vv.y
      }
      if ((vv._revT || 0) > 0) {
        vv._revT -= dt, vv.ang += (vv._revDir || 1) * 1.6 * dt * (vv.v < 0 ? -1 : 1);
        return vv.v += l(-150 - vv.v, -300 * dt, vv.acc * dt), vv._arrT = 0, !1
      }
      const ta = Math.atan2(dy, dx);
      let da = r(vv.ang, ta);
      // [v27b] 측면 프로브 — 차폭 절반+20px보다 가까운 장애물이 옆에 붙어 있으면 반대쪽으로
      // 편향시킨다. 기존엔 측면 판정이 없어 주차 차열을 따라 몸을 비끼며 달렸다.
      const sl = vv.Wd / 2 + 20,
        sR = xa(vv.x, vv.y, sl * Math.sin(vv.ang), -sl * Math.cos(vv.ang)),
        sL = xa(vv.x, vv.y, -sl * Math.sin(vv.ang), sl * Math.cos(vv.ang));
      // [v30.2] 측면 프로브 히스테리시스 — 원거리 접촉은 무시, 근접할수록 강하게 밀어낸다.
      // 기존엔 접촉 여부만 보고 항상 ±0.35를 교대로 더해 벽에 몸을 비끼며 좌우로 떨었다.
      da += (sR ? .4 * l(1 - sR.t / .6, 0, 1) : 0) - (sL ? .4 * l(1 - sL.t / .6, 0, 1) : 0);
      // [v29] 반복 끼임 편향 — 같은 골에서 계속 막혔으면 일부러 큰 각도로 우회 접근
      if ((vv._biasT || 0) > 0) {
        vv._biasT -= dt;
        da += vv._biasDir * .9;
      }
      vv.ang += da * i(2.6, dt);
      // [v27b] 전방 레이 — 속도 비례 전방(150+0.45v)으로 늘리고, 근접 장애물(60px 내)은 강회전으로 코너를 판다
      const la = 150 + .45 * Math.abs(vv.v),
        fh = xa(vv.x, vv.y, la * Math.cos(vv.ang), la * Math.sin(vv.ang));
      if (fh) {
        const a2 = xa(vv.x, vv.y, 190 * Math.cos(vv.ang - .85), 190 * Math.sin(vv.ang - .85)),
          b2 = xa(vv.x, vv.y, 190 * Math.cos(vv.ang + .85), 190 * Math.sin(vv.ang + .85));
        vv.ang += ((a2 ? 190 * a2.t : 190) > (b2 ? 190 * b2.t : 190) ? -1 : 1) * (fh.t * la < 60 ? 4 : 2.4) * dt
      }
      // [v30.2] 전방 여유에 비례한 스로틀 — 가까이 있을 때 미리 감속해 벽 스치는 진동 감소
      const th30 = fh ? l(fh.t, .3, 1) : 1;
      vv.v += l(300 * th30 - vv.v, -320 * dt, vv.acc * dt);
      return vv._arrT = 0, !1
    }
    // 도착 완화 — 반경 안에 들어오면 감속 후 정지 판정(1.6초 유예). 미만 속도로
    // 떨어지지 않으면(장애물 비끼기 등) 유예 타임아웃으로 도착 처리해 단계 교착을 막는다
    vv.v *= Math.exp(-4 * dt);
    vv._arrT = (vv._arrT || 0) + dt;
    return d <= (stopD || 90) + 80 && (Math.abs(vv.v) < 46 || vv._arrT > 1.6)
  }

  function spawnMedic(x, y, role) {
    // [v29] 소환 지점이 건물·차량에 파묻힌 곳이면 가장 가까운 자유 칸으로 보정
    {
      const g9 = ye(x, y), c9 = de(g9[0], g9[1], 6);
      c9 && (x = c9[0] * Qt + 10, y = c9[1] * Qt + 10);
    }
    const m = Gl(x, y, "medic");
    m.behavior = "medic";
    m.pal = {
      uni: "#e8801e",
      pant: "#cf6f14",
      skin: ze[a(0, ze.length - 1)],
      hair: "#2b2b30",
      hat: "cap",
      hatCol: "#e8801e",
      shoe: "#e8e8ee"
    }, m.nm = "응급대원", m.maxHp = 100, m.hp = 100, m.speed = e(112, 126);
    return m.medWork = {
      role: role,
      phase: "go",
      treatT: 0,
      bubT: 0,
      stop: !1
    }, m
  }

  function medTick(m, dt) {
    const W = m.medWork;
    if (!W) return;
    // [v35] 유닛 인식 — 대원은 자기 임무(플릿 유닛 또는 도보 팀)의 상태를 본다
    const U = W.unit;
    if (!U) return void(m.medWork = null);
    const S = U.st,
      amb = U.car,
      medReq = U.req;
    if (!S || !S.meds || !S.meds.includes(m) || !medReq) return void(m.medWork = null);
    if ("treat" !== S.stage && "toBed" !== S.stage) return void(m.medWork = null);
    const lead = S.meds[0],
      pat = medReq.pat;
    if (pat.dead || "wander" !== m.state) return void(W.stop = !0);
    if ("assist" === W.role) {
      // 보조 대원 — 리드 곁에 따라붙는다(들것 운반 시 병행)
      if (pat.carriedBy === lead) {
        W.phase = "carry2";
        const bx = lead.x + Math.sin(lead.fAng) * 17,
          by = lead.y - Math.cos(lead.fAng) * 17;
        Math.hypot(m.x - bx, m.y - by) > 20 ? loTo(m, bx, by, m.speed, dt) : (m.vx *= Math.exp(-8 * dt), m.vy *= Math.exp(-8 * dt), m.ang += r(m.ang, lead.fAng) * i(6, dt))
      } else {
        W.phase = "go";
        if (lead.medWork && ("treat" === lead.medWork.phase || "tobed" === lead.medWork.phase)) {
          const bx = lead.x + 24,
            by = lead.y + 12;
          Math.hypot(m.x - bx, m.y - by) > 26 ? loTo(m, bx, by, m.speed, dt) : (m.vx *= Math.exp(-8 * dt), m.vy *= Math.exp(-8 * dt), m.ang += r(m.ang, Math.atan2(pat.y - m.y, pat.x - m.x)) * i(6, dt))
        } else loTo(m, lead.x - Math.cos(lead.fAng) * 22, lead.y - Math.sin(lead.fAng) * 22, m.speed, dt)
      }
      return
    }
    switch (W.phase) {
      case "go":
        Math.hypot(m.x - pat.x, m.y - pat.y) < 30 ? (W.phase = "treat", W.treatT = 4.6, W.bubT = 0) : loTo(m, pat.x, pat.y, m.speed, dt);
        break;
      case "treat":
        m.vx *= Math.exp(-8 * dt), m.vy *= Math.exp(-8 * dt), m.ang += r(m.ang, Math.atan2(pat.y - m.y, pat.x - m.x)) * i(8, dt);
        W.treatT -= dt, W.bubT -= dt;
        W.bubT <= 0 && (W.bubT = 1.6, Ea(m, ["응급 처치! 움직이지 마세요.", "괜찮아요, 제가 볼게요.", "어디 다쳤어요?", "출혈 멈췄습니다!"][a(0, 3)], "#f2f2ee"));
        if (W.treatT <= 0) {
          pat.stabilized = !0, pat.hp = Math.max(pat.hp, pat.maxHp * .38), pat.bleedT = void 0;
          pat.carriedBy = m, W.phase = "carry";
          Ea(m, U.car ? "들것에 옮깁니다 — 구급차로!" : "들것에 옮깁니다 — 병원으로!", "#f2f2ee")
        }
        break;
      case "carry": {
        if (pat.carriedBy !== m) return void(W.stop = !0);
        pat.x = m.x + Math.cos(m.fAng) * 18, pat.y = m.y + Math.sin(m.fAng) * 18;
        // [v35] 도보 출동 — 구급차 없이 침대(없으면 병원 문 앞)까지 직접 호송해 눕힌다
        if (!U.car) {
          const bed = freeBed30(),
            bx = bed ? bed.x + bed.w / 2 : doorPts(Ct) ? doorPts(Ct).i.x : Ct.x + Ct.w / 2,
            by = bed ? bed.y + bed.h / 2 : doorPts(Ct) ? doorPts(Ct).i.y : Ct.y + Ct.h / 2;
          const d = Math.hypot(m.x - bx, m.y - by);
          W.carryT = (W.carryT || 0) + dt;
          void 0 !== W.lastD && d > W.lastD - 4 ? W.stuckT = (W.stuckT || 0) + dt : W.stuckT = 0;
          W.lastD = d;
          if (d < 24 || W.carryT > 20) {
            layInBed30(pat, bed), U.st.meds.forEach(mm => {
              mm.dead || (mm.medWork = null, mm.despawnT = e(14, 20))
            }), MEDW.splice(MEDW.indexOf(U), 1)
          } else loTo(m, bx, by, 58, dt);
          break
        }
        const d = Math.hypot(m.x - amb.x, m.y - amb.y);
        W.carryT = (W.carryT || 0) + dt;
        // 끼임 감지 — 거리가 줄지 않으면 폴백
        void 0 !== W.lastD && d > W.lastD - 4 ? W.stuckT = (W.stuckT || 0) + dt : W.stuckT = 0;
        W.lastD = d;
        const board = () => {
          pat.carriedBy = null, pat.inAmb = !0, pat.inAmbCar = amb, m.inAmb = !0, m.inAmbCar = amb, m.medWork = null, S.patient = pat, S.patLoaded = !0;
          const a3 = S.meds[1];
          a3 && !a3.dead && (a3.inAmb = !0, a3.inAmbCar = amb, a3.medWork = null)
        };
        d < 58 ? board() : W.stuckT > 6 || W.carryT > 16 ? board() : loTo(m, amb.x, amb.y, 58, dt);
        break
      }
      // [v35] 침대 호손 — 대원이 들것으로 병동 침대까지 걸어가 눕힌다
      case "tobed": {
        if (pat.carriedBy !== m) return void(W.stop = !0);
        pat.x = m.x + Math.cos(m.fAng) * 18, pat.y = m.y + Math.sin(m.fAng) * 18;
        const bed = S.bed;
        const d = Math.hypot(m.x - (bed.x + bed.w / 2), m.y - (bed.y + bed.h / 2));
        if (d < 30) {
          pat.carriedBy = null, bed.occ = pat, pat.seat = bed, pat.sitting = !0;
          pat.x = bed.x + bed.w / 2, pat.y = bed.y + bed.h / 2 + 2;
          pat.vx = pat.vy = 0, pat.ang = pat.tAng = pat.fAng = bed.face || Math.PI / 2;
          pat.hp = Math.max(pat.hp, pat.maxHp * .62), pat.stabilized = !1, pat.bleedT = void 0, pat._im = 1, pat.limpP = 0, pat.sitT = e(60, 140);
          Ml("환자 입원 — 병동 침대 이송 완료"), Ea(m, "편히 누우세요 — 수고하셨습니다", "#f2f2ee");
          W.phase = "back"
        } else loTo(m, bed.x + bed.w / 2, bed.y + bed.h / 2, 58, dt);
        break
      }
      // [v35] 구급차 복귀 — 눕힌 뒤 대원이 차량으로 돌아와 탑승한다
      case "back": {
        if (!U.car || U.car.wrecked) return void(m.medWork = null);
        const d = Math.hypot(m.x - U.car.x, m.y - U.car.y);
        d < 46 ? (m.inAmb = !0, m.inAmbCar = U.car, m.medWork = null) : loTo(m, U.car.x, U.car.y, 58, dt);
        break
      }
    }
  }

  // [v35] 유닛 단위 임무 중단 — 기존 abortMed가 전역 단일 임무를 가정했던 것을 유닛으로 분리
  function abortUnit(u, msg) {
    if (u.req && u.req.pat) u.req.pat.carriedBy = null;
    if (u.st && u.st.meds) {
      const rx = u.req ? u.req.x : u.car ? u.car.x : 0,
        ry = u.req ? u.req.y : u.car ? u.car.y : 0;
      u.st.meds.forEach(m => {
        m.dead || m.inAmb || (m.medWork = null, fleeFrom(m, rx, ry), m.despawnT = e(30, 45))
      })
    }
    if (u.car && !u.car.wrecked && "player" !== u.car.driver) {
      u.car.sirenOn = !1, polSirenOn() || L.alarmStop();
      u.st = {
        stage: "return",
        padTgt: null
      }
    } else u.st = null;
    u.req = null;
    msg && Ml("구급 임무 중단 — 현장 이탈")
  }

  function layInBed30(pat, bed) {
    pat.carriedBy = null, pat.vx = pat.vy = 0;
    const dp = doorPts(Ct);
    if (bed) {
      bed.occ = pat, pat.seat = bed, pat.sitting = !0;
      pat.x = bed.x + bed.w / 2, pat.y = bed.y + bed.h / 2 + 2;
      pat.ang = pat.tAng = pat.fAng = bed.face || Math.PI / 2;
      pat.sitT = e(60, 140);
      Ml("환자 입원 — 침대 이송 완료")
    } else {
      pat.x = dp ? dp.i.x : Ct.x + Ct.w / 2, pat.y = dp ? dp.i.y : Ct.y + Ct.h / 2;
      pat.state = "wander", Vl(pat)
    }
    pat.hp = Math.max(pat.hp, pat.maxHp * .62), pat.stabilized = !1, pat._im = 1, pat.bleedT = void 0, pat.limpP = 0, pat.medReqDone = !1;
    pat.behavior = "patient", pat.path = null, pat.threat = null, pat.fleeT = 0, pat.reportT = void 0, pat.threatByP = !1;
    Ea(pat, "드디어 침대다…", "#f2f2ee")
  }

  // [v35] 도보 출동 — 병원 인근(640px) 환자는 구급차 대신 응급대원 2인이 걸어간다
  function spawnWalkMed30(r) {
    const dp = doorPts(Ct),
      bx = dp ? dp.i.x : Ct.x + Ct.w / 2,
      by = dp ? dp.i.y : Ct.y + Ct.h / 2;
    const m1 = spawnMedic(bx + e(-14, 14), by + e(-6, 6), "treat"),
      m2 = spawnMedic(bx + e(-22, 22), by + e(4, 14), "assist");
    const u = {
      car: null,
      // [v35] st.meds 필수 — medTick 게이트(S.meds.includes)가 이 배열을 본다
      st: {
        stage: "treat",
        meds: [m1, m2]
      },
      req: r,
      walk: !0
    };
    m1.medWork.unit = u, m2.medWork.unit = u;
    r.claimed = u;
    MEDW.push(u);
    Ea(m1, "가까워서 걸어갑니다 — 응급대원 출동!", "#f2f2ee"), Ml("병원 인근 — 응급대원 도보 출동")
  }

  // [v29] 이웃 부축 스캔(#13) — 중등증(lv1) 부상자를 260px 안의 건강한 이웃이 발견해
  // 걸어가서 부축, 병원까지 호송한다. 119가 불리지 않는 경상·중등증은 구급차가 안 오므로
  // 사람이 직접 데려가는 유일한 구제 경로.
  let helpBusy = 0,
    helpDbg = {
      calls: 0,
      cands: 0,
      picked: 0
    };
  function helpScan() {
    helpDbg.calls++;
    // [v44] 부축 후보 확대 — 기존엔 경상(lv1)·서 있는 사람만 도왔다. '크게 다친'(lv2) 사람과
    // 쓰러진(downT) 사람도 주변 시민이 어깨를 빌려 병원으로 호송한다(사용자 보고).
    helpBusy = R.filter(q2 => "help" === q2.state || "carryHelp" === q2.state).length;
    if (helpBusy < 2)
      for (const q of R) {
        if (q.dead || q.carriedBy || q.inAmb || q.helpCd > 0 || "medic" === q.behavior) continue;
        const qlv2 = injLv(q);
        if (qlv2 < 1) continue;
        helpDbg.cands++;
        const hb9 = buildingAt(q.x, q.y);
        if (hb9 && "hospital" === hb9.type) continue;
        const helper = R.find(w3 => w3 !== q && !w3.dead && !w3.carriedBy && !w3.inAmb && "help" !== w3.state && "carryHelp" !== w3.state && "flee" !== w3.state && "stun" !== w3.state && ("wander" === w3.state || "gawk" === w3.state || "visit" === w3.state || "hangout" === w3.state) && "staff" !== w3.behavior && "guard" !== w3.behavior && "medic" !== w3.behavior && "patient" !== w3.behavior && s(w3.x, w3.y, q.x, q.y) < 67600 && ga(w3.x, w3.y, q.x, q.y, !0) && sameSpace(w3.x, w3.y, q.x, q.y) && (w3.helpCd || 0) <= 0 && (w3.medCallT || 0) <= 0 && Math.random() < .5);
        if (!helper) continue;
        helpDbg.picked++;
        helper.helpP = q, helper.helpT = e(14, 22), helper.state = "help", helper.path = null, helper.pathTx = void 0, helper.pathTy = void 0, Zl(helper);
        Ea(helper, ["어휴, 다쳤네! 병원까지 데려다 줄게요.", "괜찮으세요? 어깨 빌려드릴게요.", "조금만 기세요, 병원이 가까워요."][a(0, 2)], "#f2f2ee");
        break
      }
    // [v44] 119 신고 연출 — 중상자(lv2) 주변의 건강한 시민이 휴대폰을 꺼내 신고한다.
    // (구급차는 부상자 본인 신고로도 출동하지만, 주변 사람이 반응하지 않는 것처럼 보이던 문제)
    for (const q of R) {
      if (q.dead || q.carriedBy || q.inAmb || injLv(q) < 2) continue;
      if (q.medCallAround46 && tl - q.medCallAround46 < 10) continue;
      const caller = R.find(w => w !== q && !w.dead && !w.carriedBy && !w.inAmb && injLv(w) === 0 && "medic" !== w.behavior && "patient" !== w.behavior && "help" !== w.state && "carryHelp" !== w.state && "flee" !== w.state && "stun" !== w.state && "reporting" !== w.state && ("wander" === w.state || "gawk" === w.state || "visit" === w.state || "hangout" === w.state) && s(w.x, w.y, q.x, q.y) < 360 * 360 && ga(w.x, w.y, q.x, q.y, !0) && sameSpace(w.x, w.y, q.x, q.y) && (w.medCallCd || 0) <= 0 && !(w.medCallT > 0));
      if (!caller) continue;
      q.medCallAround46 = tl;
      caller.medCallT = e(2.6, 4.2), caller.medCallCd = e(16, 26);
      caller.state = "gawk", caller.gawkP = { x: q.x, y: q.y }, caller.gawkT = caller.medCallT + .2, caller.path = null, caller.vx = caller.vy = 0;
      Ea(caller, ["119에 신고할게요! 구급차 불러요!", "다친 사람이 있어요! 빨리 와주세요!", "여보세요? 응급 상황이에요!"][a(0, 2)], "#f2f2ee");
    }
  }
  function medScan() {
    // [v29] 부축 스캔은 구급차 상태와 무관하게 항상 돌린다
    helpScan();
    // [v35] 환자 스캔 — 발견되면 배차 대기열에 접수한다(가용 유닛이 배차받는다)
    const hC40 = { x: Ct.x + Ct.w / 2, y: Ct.y + Ct.h / 2 };
    for (const q of R) {
      const qlv = injLv(q);
      // [v40] 병원 인근 환자는 경증이라도 능동 접수한다 — 사용자 요청: "구급대원은 병원
      // 주변에 환자 발견 시 치료하러 가게 하라 적극적으로". 그 외 지역은 기존대로 중상(2)
      // 또는 쓰러진 중등증(1+downT)만 119 대상.
      const nearHosp40 = s(hC40.x, hC40.y, q.x, q.y) < 640 * 640;
      if (q.dead || q.inAmb || q.medReqDone || q.medCd > 0 || (2 !== qlv && !(1 === qlv && (q.downT > 0 || nearHosp40)))) continue;
      if (MEDQ.length >= 6) break;
      let rep = null,
        copSeen = !1;
      for (const c of C)
        if (!c.dead && Math.hypot(c.x - q.x, c.y - q.y) < 460 && ga(c.x, c.y, q.x, q.y, !0) && sameSpace(c.x, c.y, q.x, q.y)) {
          copSeen = !0;
          break
        }
      if (!copSeen)
        for (const w2 of R) {
          if (w2 === q || w2.dead || "medic" === w2.behavior || w2.inAmb) continue;
          if (Math.hypot(w2.x - q.x, w2.y - q.y) < 300 && ga(w2.x, w2.y, q.x, q.y, !0) && sameSpace(w2.x, w2.y, q.x, q.y)) {
            rep = w2;
            break
          }
        }
      // [v40] 병원 인근은 목격자 없이도 접수(병원 스태프가 상시 관찰) — 도보 대원이 바로 뜬다
      if (!copSeen && !rep && !nearHosp40) {
        q.medSeen = 0;
        continue
      }
      q.medSeen = (q.medSeen || 0) + .5;
      if (q.medSeen >= (nearHosp40 ? .5 : 1.2)) {
        q.medReqDone = !0, q.medCd = 25;
        rep && Ea(rep, "많이 다쳤어요! 제가 구급차 불렀어요!", "#f2f2ee");
        requestMed(q.x, q.y, q);
        copSeen && Ml("경찰 무전 — 중상자 발생, 구급차 요청")
      }
    }
    // [v35] 배차 — ①병원 인근은 도보 응급대원 ②그 외 최근접 가용 구급차
    const h30 = ambHome();
    if (MEDW.length < 3)
      for (const r of MEDQ) {
        if (r.claimed) continue;
        if (s(h30.x, h30.y, r.x, r.y) < 640 * 640) {
          spawnWalkMed30(r);
          break
        }
      }
    for (const u of AMBF) {
      if (u.req || u.st && "return" !== u.st.stage) continue;
      if (!u.car || u.car.wrecked || "player" === u.car.driver) continue;
      let best = null, bd = 1e18;
      for (const r of MEDQ) if (!r.claimed) {
        const dd = s(u.car.x, u.car.y, r.x, r.y);
        dd < bd && (bd = dd, best = r)
      }
      if (best) {
        best.claimed = u, u.req = best;
        u.car.mission = !1, u.car.sirenOn = !0, u.car.parked = !1;
        if (!u.st || "return" === u.st.stage) {
          // [v39] safeT·waitT·forcedGo 삭제 — 위험도로 출동/진입을 억제하던 장치였다.
          // 이제 구급대원이 현장에 도착하면 짧게 상황을 살핀 뒤 스스로 진입한다.
          u.st = {
            stage: "toStage",
            sp: null,
            dropTgt: null,
            meds: null,
            patient: null,
            patLoaded: !1,
            rt: 0,
            badT: 0,
            assessT: 0
          }, ambSt = u.st, polSirenOn() || L.alarmStart("siren")
        } else u.st.stage = "toStage", u.st.sp = null, u.st.assessT = 0, u.st.patLoaded = !1, ambSt = u.st;
        Ml("구급차 출동!")
      }
    }
    // [v35] 만료·무효 요청 정리
    MEDQ = MEDQ.filter(r => !r.claimed && r.pat && !r.pat.dead && injLv(r.pat) > 0)
  }

  function updateAmbulance(dt) {
    ambScanT -= dt;
    if (ambScanT <= 0) {
      ambScanT = .5;
      medScan()
    }
    // [v40] 앰비언트 응급 — 플레이어 시야 근처의 건강한 시민이 드물게 쓰러진다.
    // 구급대원이 달려와 처치하는 장면을 도시에서 더 자주 볼 수 있게 한다(사용자 요청).
    ambEventT -= dt;
    if (ambEventT <= 0) {
      ambEventT = e(45, 95);
      if (MEDQ.length < 3 && !Ua.dead && !Ua.veh && !Ua.sitting) {
        const cands = R.filter(q => !q.dead && !q.inAmb && !q.carriedBy && !q.sitting && q.downT <= 0 && "medic" !== q.behavior && "patient" !== q.behavior && injLv(q) === 0 && !buildingAt(q.x, q.y));
        const near = cands.filter(q => {
          const d = Math.hypot(q.x - Ua.x, q.y - Ua.y);
          return d > 130 && d < 760
        });
        if (near.length) {
          const q = near[a(0, near.length - 1)];
          q.hp = Math.min(q.hp, q.maxHp * .24), q.downT = e(3, 5), q.medReqDone = !1, q.medCd = 0, q.medSeen = 0;
          Ea(q, ["으윽…!", "가슴이…!", "도와주세요…"][a(0, 2)], "#f2f2ee")
        }
      }
    }
    ensureFleet30();
    // [v35] 플릿 순회 — 유닛별 갱신 직전에 별칭(amb·ambSt·medReq)을 세우고, 갱신 뒤
    // 재할당된 값을 유닛에 동기화한다(abortMed 등 내부 재할당이 유닛에 반영되게).
    for (const u of AMBF) {
      if (!u.car || u.car.wrecked) continue;
      if ("player" === u.car.driver) continue;
      amb = u.car, ambSt = u.st, medReq = u.req;
      updateAmbUnit(dt, u);
      u.car = amb, u.st = ambSt, u.req = medReq
    }
    // [v35] 도보 출동 팀 정리 — 환자 사망 시 대원 복귀 처리
    for (let i = MEDW.length - 1; i >= 0; i--) {
      const u = MEDW[i], p = u.req && u.req.pat;
      const allGone = u.st && u.st.meds && u.st.meds.every(m => m.dead);
      if (!p || p.dead || allGone) {
        u.st && u.st.meds && u.st.meds.forEach(m => {
          m.dead || (m.medWork = null, m.despawnT = e(12, 18))
        });
        MEDW.splice(i, 1)
      }
    }
  }

  function updateAmbUnit(dt, u) {
    if (!medReq) return;
    const p = medReq.pat;
    // [v30.2] 방어 — 디버그 API 등 외부 경로에서 환자 없이 신고가 들어와도 루프가 깨지지 않게
    if (!p) return void abortUnit(u, !0);
    if (p.dead) return void abortUnit(u, !0);
    if (!amb) return;
    if (amb.wrecked || "player" === amb.driver) return void(ambSt && abortUnit(u, !0));
    if (!ambSt) {
      medReq = null;
      return
    }
    // 차량 탑승자(환자·대원) 위치 동기화 — [v35] 자기 차량 탑승자만(플릿 3대 분리)
    for (const q of R) q.inAmb && q.inAmbCar === amb && (q.x = amb.x, q.y = amb.y);
    // 신고 좌표를 환자 실시간 위치로 유지 — 환자가 도주해 옮기면 위험 판정·투입점도 따라간다
    if (!p.inAmb && !p.carriedBy) medReq.x = p.x, medReq.y = p.y;
    const S = ambSt;
    // [v29] 환자가 회복(중상 해제·기상)했으면 조용히 임무 취소 — 쓸데없는 대기·진입 제거
    if (!p.inAmb && !p.carriedBy && injLv(p) === 0 && !(p.downT > 0) && ("toStage" === S.stage || "wait" === S.stage)) {
      medReq = null, amb.sirenOn = !1, polSirenOn() || L.alarmStop(), S.meds = null, S.stage = "return", S.padTgt = null;
      return
    }
    switch (S.stage) {
      case "toStage":
        S.sp || (S.sp = stagePoint(medReq.x, medReq.y));
        S.driveT = (S.driveT || 0) + dt;
        if (ambDrive(amb, S.sp.x, S.sp.y, dt, 85) || S.driveT > 26) {
          // [v39] 위험 반경 밖 대기 삭제 — 현장에 도착하면 잠깐 상황을 살핀다
          amb.sirenOn = !1, polSirenOn() || L.alarmStop(), S.stage = "wait", S.assessT = e(.7, 1.8), S.sp = null, S.driveT = 0;
          Ml("현장 도착 — 구급대원 상황 판단 중")
        }
        break;
      case "wait":
        // [v39] 구급대원의 상황 판단 — 고정된 잠깐의 관찰 후 스스로 진입한다.
        // 위험도(zoneDanger)가 카운터를 리셋해 대기 상태에 가두던 로직은 전부 삭제했다.
        S.assessT = (S.assessT || 0) - dt;
        if (S.assessT <= 0) {
          S.stage = "go", S.dropTgt = null;
          Ml("구급대원 진입 — 처치 시작")
        }
        break;
      case "go":
        // [v39] 위험 재발 시 스테이징으로 되돌아가던 재후퇴 로직 삭제 —
        // 이제 대원 본인이 위협을 받으면 자기 판단으로 후퇴한다(아래 treat의 bad 조건).
        // [v27b] 환자 이동 추적 — 도보 중상자가 부축점에서 260px 이상 멌면 부축점을 다시 잡는다.
        // 기존엔 캐시된 부축점에 도착해 대원을 내리므로, 환자가 흘러가면 멀린 곳에 정차했다.
        S.dropTgt && Math.hypot(medReq.x - S.dropTgt.x, medReq.y - S.dropTgt.y) > 260 && (S.dropTgt = null);
        S.dropTgt || (S.dropTgt = dropPoint(medReq.x, medReq.y));
        S.driveT = (S.driveT || 0) + dt;
        if (ambDrive(amb, S.dropTgt.x, S.dropTgt.y, dt, 110) || S.driveT > 30) {
          amb.v = 0, amb.sirenOn = !1, polSirenOn() || L.alarmStop();
          const m1 = spawnMedic(amb.x + 30, amb.y + 18, "treat"),
            m2 = spawnMedic(amb.x - 30, amb.y + 6, "assist");
          // [v35] 소속 유닛 태그 — medTick이 자기 임무(플릿 유닛)를 알 수 있게
          m1.medWork.unit = u, m2.medWork.unit = u;
          S.meds = [m1, m2], S.stage = "treat", S.badT = 0, S.driveT = 0;
          Ea(m1, "구급대원 나왔습니다 — 처치 시작!", "#f2f2ee")
        }
        break;
      case "treat": {
        if (S.patLoaded) {
          S.patLoaded = !1, S.stage = "toHosp", amb.sirenOn = !0, polSirenOn() || L.alarmStart("siren"), Ml("환자 이송 시작 — 병원으로 출발");
          break
        }
        const lead = S.meds && S.meds[0];
        // [v39] 응급처치 억제 삭제 — 환자 구역의 위험도(zoneDanger)로 처치를 중단하지 않는다.
        // 이제 대원이 직접 위협을 받거나(도주·기절·저항·신고) 이미 이탈/사망한 경우에만
        // 대원 자신의 판단으로 후퇴한다.
        const bad = !lead || lead.dead || lead.inAmb || !lead.medWork || lead.medWork.stop || "flee" === lead.state || "stun" === lead.state || "reporting" === lead.state || "resist" === lead.state;
        S.badT = bad ? (S.badT || 0) + dt : 0;
        if (S.badT > 1.2) {
          // 대원 이탈·피격 → 처치 중단, 시민 대피 행동에 따라 후퇴
          if (p.carriedBy) {
            const mm = p.carriedBy;
            p.carriedBy = null, p.x = mm.x, p.y = mm.y, p.downT = 2.2
          }
          S.meds && S.meds.forEach(m => {
            m.dead || m.inAmb || fleeFrom(m, medReq.x, medReq.y)
          });
          S.stage = "retreat", S.rt = 0, S.badT = 0;
          Ml("구급대원이 위협을 느꼈습니다 — 잠시 후퇴합니다")
        }
        break
      }
      case "retreat": {
        S.rt += dt;
        const alive = S.meds ? S.meds.filter(m => !m.dead && !m.inAmb) : [];
        const near = alive.length > 0 && alive.every(m => Math.hypot(m.x - amb.x, m.y - amb.y) < 80 && "flee" !== m.state && "stun" !== m.state);
        if (near || S.rt > 10) {
          alive.forEach(m => {
            m.inAmb = !0, m.inAmbCar = amb, m.medWork = null
          }), S.meds = null;
          if (p.dead) return void abortUnit(u, !1);
          S.stage = "toStage", S.sp = null;
          medReq.x = p.x, medReq.y = p.y
        }
        break
      }
      case "toHosp": {
        const h = ambHome();
        S.driveT = (S.driveT || 0) + dt;
        if (ambDrive(amb, h.x, h.y, dt, 56) || S.driveT > 30) {
          amb.v = 0, amb.sirenOn = !1;
          const dp = doorPts(Ct),
            bed = freeBed30();
          // [v35] 빈 침대가 있으면 대원이 들것으로 병동까지 호송(toBed) 후 눕힌다.
          // 없으면 기존대로 문 앞 하차.
          if (bed && S.meds && S.meds.some(m => !m.dead)) {
            p.inAmb = !1, p.inAmbCar = null;
            p.x = dp ? dp.i.x : Ct.x + Ct.w / 2, p.y = dp ? dp.i.y : Ct.y + Ct.h / 2;
            p.hp = Math.max(p.hp, p.maxHp * .62), p.stabilized = !1, p._im = 1, p.bleedT = void 0, p.limpP = 0;
            p.behavior = "patient", p.path = null, p.threat = null, p.fleeT = 0, p.reportT = void 0, p.threatByP = !1;
            S.meds.forEach((m, i) => {
              if (!m.dead) {
                m.inAmb = !1, m.inAmbCar = null, m.x = p.x + e(-16, 16), m.y = p.y + e(-8, 12), m.state = "wander", m.path = null, m.tx = m.x, m.ty = m.y;
                m.medWork = {
                  role: i ? "assist" : "lead",
                  phase: i ? "carry2" : "tobed",
                  treatT: 0,
                  bubT: 0,
                  stop: !1,
                  unit: u
                }
              }
            });
            p.carriedBy = S.meds[0], S.bed = bed, S.stage = "toBed", S.medsWait = 0;
            Ea(S.meds[0], "침대로 모십니다 — 땡긴다!", "#f2f2ee"), Ml("환자 병동 이송 중");
            break
          }
          polSirenOn() || L.alarmStop();
          p.inAmb = !1, p.carriedBy = null, p.inAmbCar = null;
          p.x = dp ? dp.i.x : Ct.x + Ct.w / 2, p.y = dp ? dp.i.y : Ct.y + Ct.h / 2;
          p.hp = Math.max(p.hp, p.maxHp * .62), p.stabilized = !1, p._im = 1, p.bleedT = void 0, p.limpP = 0;
          p.behavior = "patient", p.state = "wander", p.seat = null, p.path = null, p.threat = null, p.fleeT = 0, p.medReqDone = !1, p.inAmb = !1, p.inAmbCar = null;
          Vl(p);
          Ea(p, "구급대원분들 감사합니다…", "#f2f2ee");
          S.meds && S.meds.forEach(m => {
            if (!m.dead) {
              m.inAmb = !1, m.x = amb.x + e(-14, 14), m.y = amb.y + e(-6, 14), m.medWork = null, m.state = "wander", m.path = null;
              m.tx = dp ? dp.i.x : Ct.x + Ct.w / 2, m.ty = (dp ? dp.i.y : Ct.y + Ct.h / 2) + e(30, 80), m.despawnT = e(12, 18)
            }
          });
          S.meds = null, S.patient = null, medReq = null, S.stage = "return", S.padTgt = null;
          Ml("환자 병원 도착 — 응급 처치 완료")
        }
        break
      }
      // [v35] 대원이 들것으로 병동 침대까지 호송 — 전원 복귀하면 출발
      case "toBed": {
        const laid = p.sitting && p.seat && p.seat.bed,
          allin = S.meds && S.meds.every(m => m.dead || m.inAmb || m.inAmbCar === amb);
        if (laid && allin) {
          S.meds = null, medReq = null, S.stage = "return", S.padTgt = null;
          Ml("환자 입원 완료 — 병동 침대 이송")
        }
        break
      }
      case "return":
        S.padTgt || (S.padTgt = ambHome());
        if (ambDrive(amb, S.padTgt.x, S.padTgt.y, dt, 42)) amb.parked = !0, ambSt = null;
        break
    }
  }

  function Do(rptX, rptY, src) {
    // [v27b] 신고 앵커 신선도 게이트 — 상황이 살아 있는 동안( tipT>0 ) 새 신고 좌표가 기존 현장에서
    // 560px 이상 떨어져 있고, 신고자가 지금 플레이어를 보고 있지 않다면(src가 보지 못함) 앵커를
    // 옮기지 않는다. 낡은 threat 좌표(신고 지연 최대 ~30초)가 go.ax를 엉뚱한 건물로 옆겨 출동
    // 경찰 전체가 잘못된 현장에서 원을 그리던 것이 5성 상점 미진입의 뿌리였다(계측: 편의점
    // 시나리오에서 앵커가 병원 내부 (921,1327)로 하이재킹돼 21명 중 1명만 진입).
    const fresh = !src && s(rptX, rptY, Ua.x, Ua.y) < 1600 || src && !Ua.dead && ga(src.x, src.y, Ua.x, Ua.y, !0) && sameSpace(src.x, src.y, Ua.x, Ua.y);
    go.tipT > 0 && !fresh && s(rptX, rptY, go.ax, go.ay) > 3136e2 && (rptX = go.ax, rptY = go.ay);
    const tb = buildingAt(go.ax, go.ay);
    go.tipT = 14, go.ax = rptX, go.ay = rptY;
    let a = !1;
    // [v26] 이미 범죄 현장(마지막 신고 좌표) 300px 안에 있는 경찰은 신고자 위치로 끌어당기지
    // 않고 현장 좌표를 유지한다 — 기존엔 도주 중 시민의 낡은 위협 좌표(threat는 피격 당시
    // 좌표라 최대 수백px 어긋난다)로 출동 중 경찰 전원이 매번 왕복하며 블록을 도는
    // '우왕좌왕 출동'의 직접 원인이었다(계측: 응답 경찰 tx가 (832,726)↔(1067,1241) 오감).
    // 멀리 있는 경찰만 신고 좌표로 향하게 한다.
    // [v27b] 범죄 건물 안에서 수색 중(hunt)인 경찰은 같은 건물 재신고로 리셋하지 않는다 —
    // 실내 수색이 매번 respond로 되돌아가 밖으로 끌려 나오는 진동을 끊는다.
    // [v40] 출동 인원 상한 — 전역 상한(수위 비례)을 넘지 않게 현장 근접 순으로 파견한다.
    const cap40 = Math.max(0, policeCap40() - responderCount40());
    let sent40 = 0;
    for (const l of C) {
      if (l.dead || "engage" === l.state || "arrest" === l.state) continue;
      if ("gunsmith" === l.role) continue; // [v30] 주인장은 매장을 지킨다 — 출동에 끌려 나가지 않음
      if (tb && "hunt" === l.state && buildingAt(l.x, l.y) === tb) continue;
      if (s(l.x, l.y, go.ax, go.ay) > 169e4) continue;
      const already40 = "respond" === l.state || "hunt" === l.state;
      if (!already40 && sent40 >= cap40) continue;
      sent40++;
      l.state = "respond";
      s(l.x, l.y, go.ax, go.ay) < 9e4 ? (l.tx = go.ax + e(-30, 30), l.ty = go.ay + e(-30, 30)) : (l.tx = rptX, l.ty = rptY), l.path = null, a = !0
    }
    a && tl - Oo > 6 && (Oo = tl)
  }

  // [v24] 상황 종료(체포 연행·사망 후송치) — 시민·직원의 패닉을 즉시 해제한다.
  // threatByP 시민/직원은 flee 상태에서 threat 좌표를 플레이어 위치로 계속 갱신하기 때문에
  // 체포·부상으로 상황이 끝난 뒤에도 (경찰서·병원 앞에서) 재도주와 "살려줘!" 패닉 대사가
  // 반복 출력되는 현상의 직접 원인이었다. 여기서 위협 기억을 지워 자연스럽게 진정시킨다.
  function calmCivilians() {
    for (const t of R) {
      if (t.dead) continue;
      t.threatByP = !1;
      // [v26] reportT 전역 해제 — 기존엔 flee/reporting/notice만 정리했는데, stun·resist 등
      // 다른 상태의 목격자는 reportT가 살아 있어 기상 직후 reporting으로 들어가고,
      // 그 보고 완료가 Do()(tipT=14)를 다시 켜 종료된 상황이 스스로 재점화됐다.
      // 모든 상태의 예약 신고를 지워 재점화 경로를 차단한다.
      t.reportT = void 0;
      // [v25] stun/resist/brawl/argue도 위협 기억을 지운다 — 기존엔 좌표를 남겨두어
      // 기상 직후 옛 위협 좌표 기준으로 다시 도주했고, 그 도주자가 주변을 다시
      // 패닉시키는 2차 전염이 상황 종료 후에도 반복됐다. calmT 유예 동안 재도주 금지.
      if ("stun" === t.state || "resist" === t.state || "brawl" === t.state || "argue" === t.state) {
        t.threat = null, t.refleeT = 0, t.calmT = 22;
        continue
      }
      if ("flee" === t.state || "reporting" === t.state || "notice" === t.state && "flee" === t.noteMode) {
        t.threat = null, t.reportT = void 0, t.reported = !0, t.refleeT = 0, t.calmT = 22;
        if ("notice" === t.state) t.noteMode = "none", t.noteT = Math.min(t.noteT, .3);
        else t.state = "wander", Vl(t, !0)
      }
    }
  }

  function qo() {
    const t = Math.min(Ua.money, Math.max(1e4, Math.round(.3 * Ua.money)));
    Ua.money -= t, kl(), go.level = 0, go.sinceCrime = 99, go.sinceSeen = 99, go.tipT = 0, go.pend = null, po = 0, ko = 0, wo = 0, Ua.taserT = 0, Ao = 0, Wo = 0, Io = 0, Ku = -9;
    calmCivilians();
    for (const t of C)
      if (!t.dead) {
        t.state = "patrol";
        const e = We();
        t.tx = e.x, t.ty = e.y, t.cuffT = 0, t.grabbing = !1, t.grabWind = 0, t.standoffT = 0, t.atrocity = 0, t.gunViol = 0
      } for (const t of A) "police" === t.kind && t.mission && (t.mission = null, t.sirenOn = !1);
    Ua.robT >= 0 && jl(), shopRobPend = null, shopRobCd = 0, Ua.prevStore = null, FD.length = 0, Ja = Math.min(1, Ja + .4), Ua.bookT = 2.6, Ua.aiming = !1, Ua.guard = !1, Ua.dead = !1,
    // [v15] 석방 직후 무장 상태로 경찰에게 발견되어 재체포되는 버그 방지: 주먹으로 전환 + 유예 시간
    Ua.slot = 0, Ua.nextSlot = -1, Ua.holT = -1, Ua.drawT = 1, Ua.fslot = -1, Ua.graceT = 6, Rl(), ml.classList.add("on"),
    // [v38] 체포 박스에 실제 벌금 노출 — 기존 문구("벌금을 물고 곧 석방됩니다")에 비해
    // 실제 부과액은 '최소 ₩10,000 또는 소지금 30%'의 max라 최대 30%까지 차이가 났다.
    (function() {
      const p = ml.querySelector("p");
      p && (p.textContent = "경찰서 연행 중... — 벌금 ₩" + c(t) + " 차감 · 곧 석방됩니다")
    }()),
    Ml("체포됐다! 벌금 ₩" + c(t)), L.alarmStop()
  }

  // [v15] 경찰서 근무 경찰 재배치 — 부활/석방 뒤에도 경찰서가 빈집이 되지 않게 한다
  function spawnStationCops() {
    for (const t of Re) {
      const e = Fo(t.x, t.y, 1);
      e.role = "station", e.post = t, e.state = "direct", e.tx = e.x, e.ty = e.y
    }
  }

  function Fo(l, o, n) {
    // [v36] 스폰 착지 스냅 — 경찰서 포스트(책상 위) 등 차단 셀 위에 스폰되면 첫 A* 시작
    // 스냅이 몸과 단절되어 출동 불능 냉동이 생긴다. 스폰 즉시 가장 가까운 자유 칸으로
    // 내려놓는다(이미 자유 칸이면 변화 없음).
    {
      const s36 = de(ye(l, o)[0], ye(l, o)[1], 3);
      s36 && (l = s36[0] * Qt + 10, o = s36[1] * Qt + 10);
    }
    const i = "baton",
      r = 2 === n ? {
        uni: "#23262d",
        pant: "#1a1d24",
        skin: ze[a(0, ze.length - 1)],
        hair: "#111111",
        hat: "helmet",
        noReload: !0
      } : {
        uni: "#2a3d66",
        pant: "#1f2f52",
        skin: ze[a(0, ze.length - 1)],
        hair: "#2b2320",
        hat: "cap",
        hatCol: "#1f2f52",
        noReload: !0
      },
      s = !C.some(t => !t.dead && t.hasTaser) && Math.random() < (go.level > 0 || go.tipT > 0 ? .85 : .55),
      f = go.level > 0 || go.tipT > 0 ? {
        x: go.ax,
        y: go.ay
      } : {
        x: l,
        y: o
      },
      c = Ho(),
      h = 2 === n ? "smg" : "pistol";
    C.push({
      kind: "cop",
      tier: n,
      x: l,
      y: o,
      vx: 0,
      vy: 0,
      ang: e(0, t),
      tAng: 0,
      fAng: 0,
      phase: e(0, t),
      cs: .7,
      hp: 2 === n ? 110 : 60,
      maxHp: 2 === n ? 110 : 60,
      gun: h,
      pal: r,
      state: "respond",
      tx: f.x,
      ty: f.y,
      burst: 0,
      burstCool: e(.05, .35),
      // [v22] 경찰 개별 속도(자연화) — 걷는 시민보다 약간 빠르고, 전력질주(212)보단 느리다.
      // 장거리 추전은 체력(스태미너) 감소로 더 느려져 결국 벗어날 수 있다.
      speed: 2 === n ? e(172, 190) : e(148, 166),
      dead: !1,
      sidearm: i,
      swingDir: 1,
      weap: 2 === c ? h : 1 === c ? i : "fists",
      weapTo: null,
      holT: -1,
      drawT: 1,
      lastForce: c,
      ext: .6,
      rec: 0,
      kick: 0,
      reload: -1,
      slide: 0,
      punchT: -1,
      meleeCool: 0,
      stuckT: 0,
      cool: 0,
      lx: f.x,
      ly: f.y,
      lostT: 0,
      bubble: null,
      bubbleT: 0,
      bubbleCol: "#141414",
      sitting: !1,
      swingT: -1,
      preferD: e(150, 250),
      strafeT: 0,
      strafeDir: 1,
      radioT: 0,
      cuffT: 0,
      flashT: 0,
      hasTaser: s,
      taserCd: 0,
      taserT: -1,
      taserAim: -1,
      taserFired: !1,
      holdFire: !1,
      lastHold: !1,
      atrocity: 0,
      gunViol: 0,
      shoveCool: 0,
      reactT: 0,
      lastAimAt: !1,
      staggerT: 0
    });
    const y = C[C.length - 1];
    return y.tAng = y.ang, y.fAng = y.ang, y.nm = "경찰", y
  }
