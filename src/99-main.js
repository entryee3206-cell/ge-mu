  // [v30] shop은 이제 무기상점·트렁크 UI로 사용 — 인라인 display 지정 제거(class로 제어)
  for (const t of ["death", "jail", "robWrap"]) {
    const e = document.getElementById(t);
    e && (e.style.display = "none")
  }
  Wl(),
  // [v15] 디버그/검증용 API (콘솔에서 상태 확인 및 테스트에 사용)
  window.__sandbox = {
    player: Ua,
    // [v27] 부상·구급 검증용 — med(): 신고/임무 상태, injLv(): 부상 단계, hurt(): Na 경유 피해
    med: () => ({
      req: medReq,
      st: ambSt,
      amb: amb,
      stage: ambSt ? ambSt.stage : null,
      danger: (x, y) => zoneDanger(x, y),
      requestMed: requestMed,
      // [v44] 배차 진단 — 대기열 길이와 플릿 3대의 상태(차량/임무/드라이버)
      qLen: MEDQ.length,
      fleet: AMBF.map(u => ({
        car: !!u.car, wrecked: !!(u.car && u.car.wrecked),
        driver: u.car ? u.car.driver : null,
        st: u.st ? u.st.stage : null, req: !!u.req
      }))
    }),
    injLv: injLv,
    // [v29] 검증/디버그 노출 — 축구 경기·쓰러짐 모션·시체 목록
    soccer: () => soccer,
    fallers: () => fallers,
    helpInfo: () => helpDbg,
    ball: () => Ft,
    corpses: () => w,
    cars: () => A,
    aimAt: (x, y) => { Xa.wx = x, Xa.wy = y },
    // [v30] 테스트/디버그 보조 — 장비 지급·선택, 수배 해제
    equip: id => { const i = Ua.inv.indexOf(id); i >= 0 && Bl(i) },
    spawnRiot: (x, y) => Fo(x || Ua.x + 120, y || Ua.y, 2),
    wanted: () => go.level,
    heat: () => { go.level = 3.4, go.tipT = 16, go.sinceCrime = 0, go.sinceSeen = 0, go.ax = Ua.x, go.ay = Ua.y, Do(Ua.x, Ua.y), Qo(), Ml("디버그: 경찰 출동!") },
    give: id => {
      if (!_a[id]) return "no such weapon";
      Ua.inv.includes(id) || (Ua.inv.push(id), Ua.ammo[id] = { mag: _a[id].mag || 0, res: "bow" === id ? (_a[id].ammoPack || 0) * 2 : (_a[id].ammoPack || 0) * 2 || 0 });
      const gi = Ua.inv.indexOf(id);
      Bl(gi >= 0 ? gi : Ua.inv.length - 1), Rl()
    },
    calm: () => { go.level = 0, go.tipT = 0, go.sinceCrime = 99, go.sinceSeen = 99, go.pend = null, calmCivilians(); for (const c of C) c.dead || (c.state = "patrol", c.tx = c.x + e(-100, 100), c.ty = c.y + e(-100, 100), c.atrocity = 0, c.gunViol = 0); for (const c of A) "police" === c.kind && c.mission && (c.mission = null, c.sirenOn = !1); L.alarmStop(), Ml("디버그: 상황 초기화") },
    v30: () => ({ cams: cams30.length, busPax: (A.find(c => "bus" === c.kind) || {}).pax ? (A.find(c => "bus" === c.kind).pax || []).length : -1 }),
    // [v36] 네비/스틱 계측 노출 — stand: 탐색 실패 대기, rescue: 구출 슬립, merged: 틈 병합
    v28: () => V28n,
    foodItems: foodItems,
    foods: () => Ua.foods,
    cops: () => C,
    citizens: () => R,
    // [v32] 무장 확인 기억 검증용 — 마지막 '총 든 용의자 목격' 이후 경과 초
    armedMem: () => tl - Ku,
    // [v34] 동물 검증용
    animals: () => AN,
    petCat: petCat30,
    // [v37] 냄새 궤적 검증용
    trail: () => pT30,
    trailAim: trailAim30,
    buildingAt: buildingAt,
    canSee: canSee,
    sameSpace: sameSpace,
    ga: ga,
    xa: xa,
    walls: () => Z,
    unpaidTotal: unpaidTotal,
    unpaidFoods: unpaidFoods,
    foodCat: FOODS,
    furniture: () => ft,
    witnessAtrocity: witnessAtrocity,
    Eo: Eo,
    Bo: Bo,
    Ho: Ho,
    To: To,
    Hl: Hl,
    Wo: () => Wo,
    Io: () => Io,
    // [v48] 북부 재설계 검수 — 단계/블록 수/도로 배열
    stage48: () => CITY48_STAGE,
    setStage48: n => { CITY48_STAGE = n },
    blocks48: () => CITY48.blocks.map(b => ({ x: b.x, y: b.y, w: b.w, h: b.h, use: b.use, r: b.r, c: b.c, i: b.i })),
    // [v48] 3단계 배치 검증 — 건물↔건물/도로/보도/주차장/나무 겹침
    overlap48: () => {
      const out = [], ov = (a, b, p) => a.x < b.x + b.w - (p || .5) && a.x + a.w > b.x + (p || .5) && a.y < b.y + b.h - (p || .5) && a.y + a.h > b.y + (p || .5);
      for (let i = 0; i < it.length; i++) for (let j = i + 1; j < it.length; j++)
        if (ov(it[i], it[j])) out.push({ t: "bld", a: it[i].type || "?", b: it[j].type || "?" });
      for (const b of it) {
        for (const r of tt) if (ov(b, r, 1)) out.push({ t: "road", b: b.type || "?" });
        for (const r of et) if (ov(b, r, 1)) out.push({ t: "sidewalk", b: b.type || "?" });
        for (const p of CITY48.parkingLots) if (ov(b, p, 1)) out.push({ t: "parking", b: b.type || "?" });
        for (const s of CITY48.squares) if (ov(b, s, 1)) out.push({ t: "square", b: b.type || "?" });
        for (const tr of EXP.trees) if (tr.x > b.x - 2 && tr.x < b.x + b.w + 2 && tr.y > b.y - 2 && tr.y < b.y + b.h + 2) out.push({ t: "tree", b: b.type || "?" });
      }
      return { n: out.length, sample: out.slice(0, 12) };
    },
    city48: () => ({
      stage: CITY48_STAGE, blocks: CITY48.blocks.length,
      uses: CITY48.blocks.reduce((m, b) => (m[b.use] = (m[b.use] || 0) + 1, m), {}),
      roads: tt.length, sides: et.length, alleys: CITY48.alleys.length,
      N: N.slice(), $: $.slice(), J: J.slice(), Q: Q.slice()
    }),
    // [v41] 확장 맵 구조 검증용 — 크기·대로·블록·수계·교량·교차로·랜드마크·골목
    // [v42] 헬스장·마트·농구장 검증용
    gymMart: () => ({
      gym: GYM45, mart: MART45, court: COURT45, rims: RIMS45,
      score: score45, trainer: gymTrainer45, clerk: gymClerk45,
      gear: Ua.gear, str: Ua.str, strDmg: Ua.strDmg, staEff: Ua.staEff,
      balls: balls45, puddles: puddles45, fishT: Ua.fishT45,
      starsShown: document.getElementById("stars").style.display !== "none"
    }),
    prompt: () => Kl(),
    // [v43] 광장 관광객/버스커/소매치기/비둘기 검증용
    plaza: () => ({
      fountain: PLAZA46.fp, river: PLAZA46.river, grand: PLAZA46.gp, park: PLAZA46.park,
      tourists: plaza46.tourists, buskers: plaza46.buskers, audiences: plaza46.audiences,
      pickpockets: plaza46.pickpockets, sitters: plaza46.sitters, offices: plaza46.offices,
      picnics: plaza46.picnics, kids: plaza46.kids, pigeons: plaza46.pigeons, feeder: plaza46.feeder,
      painters: plaza46.painters, vendors: plaza46.vendors
    }),
    // [v45] 북서 사무동·직원·내부 소품 검증용
    office: () => ({
      bld: OFFICE47.bld, staff: OFFICE47.staff(),
      desks: ft.filter(p => "officeDesk47" === p.kind).length,
      chairs: ft.filter(p => "officeChair47" === p.kind).length,
      meeting: ft.filter(p => "meetingTable47" === p.kind).length,
      whiteboard: ft.filter(p => "whiteboard47" === p.kind).length,
      printer: ft.filter(p => "printer47" === p.kind).length
    }),
    // [v45] 옥상 장식 배치 조회(헤드리스 검증용)
    roofPlan: b => b ? roofPlan91(b) : null,
    tipBusker: tipBusker46,
    train: train45,
    openMart: openMart45,
    buyMart: buyMart45,
    buildGear: buildGear45,
    useGear: useGear45,
    startFishing: startFishing45,
    throwBall: throwBall45,
    pourGas: pourGas45,
    igniteGas: igniteGas45,
    map: () => ({
      w: j, h: G, roadsX: N, roadsY: $, blocksX: J, blocksY: Q,
      river: EXP.river, riverDecor: EXP.riverDecor, overlooks: EXP.overlooks,
      nePark: EXP.nePark, bridges: EXP.bridges, roundabouts: EXP.roundabouts,
      plazas: EXP.plazas,
      landmarks: EXP.landmarks, minor: EXP.minorRoads
    }),
    // [v26] 네비 그리드 검증용 노출(읽기 전용) — 헤드리스 회귀 테스트가
    // 실제 buildNav 결과(주차 차량·가구 반영)로 연결성을 검사할 수 있게 한다
    nav: () => ({
      oe, se, te, ee, Qt, ye,
      reach(t, e, a, l) {
        const [c0, r0] = ye(t, e), [c1, r1] = ye(a, l);
        if (oe[r0 * te + c0] || oe[r1 * te + c1]) return !1;
        if (se[r0 * te + c0] !== se[r1 * te + c1]) return !1;
        const q = [r0 * te + c0], seen = new Set(q);
        for (let h = 0; h < q.length; h++) {
          const cur = q[h], cc = cur % te, rr = (cur - cc) / te;
          if (cur === r1 * te + c1) return !0;
          for (let k = 0; k < 8; k++) {
            const nc = cc + ae[k], nr = rr + le[k];
            if (nc < 0 || nr < 0 || nc >= te || nr >= ee) continue;
            const nk = nr * te + nc;
            if (oe[nk] || seen.has(nk)) continue;
            if (ae[k] && le[k] && (oe[rr * te + nc] || oe[nr * te + cc])) continue;
            seen.add(nk), q.push(nk)
          }
        }
        return !1
      }
    }),
    tp(t, e) {
      Ua.x = t, Ua.y = e, Ua.vx = Ua.vy = 0, Za.x = t, Za.y = e
    }
  },
  // [v34] 프레임 오류 가드 — 한 프레임의 예외가 게임 전체를 죽이거나 크래시로 이어지는
  // 것을 막고, 콘솔+토스트로 원인을 노출한다(브라우저 환경별 문제 진단용).
  window.frameErr34 = function (er) {
    console.error("[프레임 오류]", er && (er.stack || er.message) || er);
    tl - (window._feT || -9) > 2 && (window._feT = tl, Ml("오류 발생 — F12 콘솔 확인: " + (er && er.message || er)))
  };
  // [v38] 카메라 흔드림 노이즈 상태 — 매 프레임 독립 랜덤(백색소음)을 지수 스무딩해
  // '쿵'하는 임펄스로 보이게 한다. 렌더 루프보다 먼저 선언해야 TDZ에 걸리지 않는다.
  let shkA = 0,
    shkB = 0;
  // [v38] 폭발 전면 플래시 강도(0~1) — 가까운 폭발이 화면을 백색으로 번쩍이게 한다.
  // 감쇠는 게임 타임스케일을 따르므로 일시정지·슬로우에도 일관된다. 플레이어는 explodeGrenade()에서 부여.
  window.scrFlash38 = 0;
  // [v38] 사망 오버레이 지연 표시의 취소 토큰 — 부활·체포가 0.45초 안에 끝나면
  // 예약된 콜백이 화면을 다시 띄우지 않도록 막는다(무한 표시 방지).
  window.deathGate38 = 0;
  requestAnimationFrame(function e(a) {
    requestAnimationFrame(e);
    try {
    let i = Math.min((a - Zn) / 1e3, 1 / 30);
    if (Zn = a, i *= window.__ts || 1, window.scrFlash38 > 0 && (window.scrFlash38 = Math.max(0, window.scrFlash38 - (el && !al ? i * 4.6 : i * 1.2))), el && !al) {
      let t = i;
      Qa > 0 && (Qa -= i, t = .12 * i), tl += t, Mn += t, Un(t)
    }! function() {
      {
        const t = tl;
        ta = ea < 0 ? 1 / 60 : l(t - ea, .001, .05), ea = t
      }
      const e = Ja * Ja;
      // [v38] 흔들림 스무딩 — 기존엔 매 프레임 (2*random-1)로 완전 독립이라 60Hz 백색소음이라
      // '쿵'하는 임펄스가 아니라 '떨림/삐그덕'으로 보였다. 지수 이동평균으로 프레임 간 상관을
      // 줘서 한 번 흔들리면 이어지는 임팩트가 되게 한다. 진폭은 분산 손실을 보정해 14→24.
      shkA += ((2 * Math.random() - 1) - shkA) * .32;
      shkB += ((2 * Math.random() - 1) - shkB) * .32;
      const a = shkA * e * 24 / _n,
        i = shkB * e * 24 / _n,
        r = Za.x + Za.kx + a,
        s = Za.y + Za.ky + i,
        f = H / (2 * _n) + 110,
        c = z / (2 * _n) + 110,
        W = r - f,
        I = s - c,
        L = r + f,
        D = s + c;
      B.setTransform(1, 0, 0, 1, 0, 0), B.fillStyle = "#a8a494", B.fillRect(0, 0, E.width, E.height);
      const q = _n * O,
        F = (H / 2 - r * _n) * O,
        K = (z / 2 - s * _n) * O;
      B.setTransform(q, 0, 0, q, F, K),
        function(e, a, l, o) {
          const n = (t, n, i, r) => !(t > l || n > o || t + i < e || n + r < a);
          // [v48] 북부 재설계 — 슈퍼블록마다 다른 블록 목록(CITY48.blocks)을 그대로 쓴다.
          for (const blk48 of CITY48.blocks) {
            const a = blk48.x, o = blk48.y, l = a + blk48.w, i = o + blk48.h;
            if (!n(a, o, l - a, i - o)) continue;
              // [v48] 새 블록 용도 색 — 1단계는 중립 지면, 2단계부터 용도별 색.
              B.fillStyle = CITY48.groundCol(blk48.use), B.fillRect(a, o, l - a, i - o);
              // [v27b] 블록 질감 — 시드 생성된 데코를 그린다(얼룩·균열·포장 줄눈·잔디)
              const gd = CITY48_STAGE < 3 ? null : gDeco.blk[blk48.i];
              if (gd) for (const dd of gd) {
                if ("b" === dd.k) B.globalAlpha = dd.a, B.fillStyle = dd.c, B.beginPath(), B.ellipse(dd.x, dd.y, dd.rx, dd.ry, dd.rot, 0, 6.2832), B.fill();
                else if ("t" === dd.k) {
                  B.strokeStyle = "#5e7a3a", B.lineWidth = 1.4, B.globalAlpha = .5, B.beginPath();
                  for (const [fx, fy] of [[-2.6, 0], [0, -1], [2.6, 0]]) B.moveTo(dd.x + fx * dd.s, dd.y + 2), B.lineTo(dd.x + fx * 1.8 * dd.s + 1.2 * Math.sin(dd.ph + fx), dd.y - 6.5 * dd.s + fy);
                  B.stroke()
                } else if ("g" === dd.k) B.globalAlpha = 1, B.strokeStyle = "rgba(60,56,48,.10)", B.lineWidth = 1, B.beginPath(), B.moveTo(dd.x, dd.y), B.lineTo(dd.x2, dd.y2), B.stroke();
                else if ("p" === dd.k) B.globalAlpha = .55, B.fillStyle = "#cfcabc", B.fillRect(dd.x, dd.y, dd.w, dd.h);
                else if ("c" === dd.k) B.globalAlpha = 1, B.strokeStyle = "rgba(40,38,34,.26)", B.lineWidth = 1, B.beginPath(), B.moveTo(dd.x, dd.y), B.lineTo(dd.x + dd.l * dd.a * .4, dd.y + dd.l * .6), B.lineTo(dd.x + dd.l * dd.a * .9, dd.y + dd.l * 1.1), B.stroke()
              }
              B.globalAlpha = 1
            }
          if (CITY48_STAGE >= 2) for (const t of Ht) if (n(t.x, t.y, t.w, t.h)) drawParkingLot48(t);
          // [v48] 2단계부터 앵커(산책로·광장·운동장·마켓) 표시
          drawCityAnchors48(e, a, l, o), B.fillStyle = "#6e6e72";
          for (let t = 0; t < tt.length; t++) {
            const pk = tt[t];
            if (!n(pk.x, pk.y, pk.w, pk.h)) continue;
            B.fillRect(pk.x, pk.y, pk.w, pk.h);
            // [v48] 도로 위 기름 얼룩 제거 — 끊긴 회색 조각처럼 보이던 잔여물.
          }
          B.strokeStyle = "rgba(242,242,236,.55)", B.lineWidth = 2.4, B.beginPath();
          for (const t of ot) n(Math.min(t.x1, t.x2) - 8, Math.min(t.y1, t.y2) - 8, Math.abs(t.x2 - t.x1) + 16, Math.abs(t.y2 - t.y1) + 16) && (B.moveTo(t.x1, t.y1), B.lineTo(t.x2, t.y2));
          B.stroke(), B.fillStyle = "rgba(242,242,236,.6)";
          for (const t of nt) n(t.x, t.y, t.w, t.h) && B.fillRect(t.x, t.y, t.w, t.h);
          B.fillStyle = "#c8c4ba";
          for (let t = 0; t < et.length; t++) {
            const sw = et[t];
            if (!n(sw.x, sw.y, sw.w, sw.h)) continue;
            B.fillRect(sw.x, sw.y, sw.w, sw.h);
            // [v27b] 보도 질감 — 연석 안쪽 마모 밴드 + 톤 패치 + 균열. 도심 보도의 실제 마모 패턴
            const gs = gDeco.sw[t];
            // [v48] 보도 질감은 보도 사각형 안으로 클립 — 큰 얼룩이 블록 잔디로 번지던 것 방지.
            if (gs) {
              B.save(), B.beginPath(), B.rect(sw.x, sw.y, sw.w, sw.h), B.clip();
              for (const dd of gs) {
                if ("w" === dd.k) B.fillStyle = "rgba(0,0,0,.08)", "b" === dd.c ? B.fillRect(sw.x, sw.y + sw.h - 5, sw.w, 5) : "t" === dd.c ? B.fillRect(sw.x, sw.y, sw.w, 5) : "r" === dd.c ? B.fillRect(sw.x + sw.w - 5, sw.y, 5, sw.h) : B.fillRect(sw.x, sw.y, 5, sw.h);
                else if ("b" === dd.k) B.globalAlpha = dd.a, B.fillStyle = dd.c, B.beginPath(), B.ellipse(dd.x, dd.y, dd.rx, dd.ry, dd.rot, 0, 6.2832), B.fill(), B.globalAlpha = 1;
                else if ("c" === dd.k) B.strokeStyle = "rgba(40,38,34,.2)", B.lineWidth = 1, B.beginPath(), B.moveTo(dd.x, dd.y), B.lineTo(dd.x + dd.l * dd.a * .4, dd.y + dd.l * .6), B.lineTo(dd.x + dd.l * dd.a * .9, dd.y + dd.l * 1.1), B.stroke()
              }
              B.restore();
            }
          }
          B.strokeStyle = "rgba(0,0,0,.05)", B.lineWidth = 1, B.beginPath();
          for (const t of et)
            if (n(t.x, t.y, t.w, t.h))
              if (t.w >= t.h)
                for (let e = 26 * Math.ceil(t.x / 26); e < t.x + t.w; e += 26) B.moveTo(e, t.y), B.lineTo(e, t.y + t.h);
              else
                for (let e = 26 * Math.ceil(t.y / 26); e < t.y + t.h; e += 26) B.moveTo(t.x, e), B.lineTo(t.x + t.w, e);
          B.stroke(), B.strokeStyle = "#9a978c", B.lineWidth = 2, B.beginPath();
          for (const t of et) n(t.x, t.y, t.w, t.h) && ("b" === t.curb ? (B.moveTo(t.x, t.y + t.h), B.lineTo(t.x + t.w, t.y + t.h)) : "t" === t.curb ? (B.moveTo(t.x, t.y), B.lineTo(t.x + t.w, t.y)) : "r" === t.curb ? (B.moveTo(t.x + t.w, t.y), B.lineTo(t.x + t.w, t.y + t.h)) : (B.moveTo(t.x, t.y), B.lineTo(t.x, t.y + t.h)));
          B.stroke(), drawStreetDetail96(W, I, L, D), drawCityDetails48(W, I, L, D), B.fillStyle = "#c8a83a";
          for (const t of at) n(t.x, t.y, t.w, t.h) && B.fillRect(t.x, t.y, t.w, t.h);
          B.fillStyle = "rgba(240,240,235,.85)";
          for (const t of lt)
            if (n(t.x, t.y, t.w, t.h))
              if (t.vert)
                for (let e = t.y + 3; e < t.y + t.h - 4; e += 13) B.fillRect(t.x, e, t.w, 7);
              else
                for (let e = t.x + 3; e < t.x + t.w - 4; e += 13) B.fillRect(e, t.y, 7, t.h);
          // [v41d] 강 남쪽 초지 + 북동 공원 + 굴곡 강 수변 + 다리
          {
            const fillPoly = (pts, col) => {
              B.fillStyle = col, B.beginPath(), B.moveTo(pts[0][0], pts[0][1]);
              for (let i = 1; i < pts.length; i++) B.lineTo(pts[i][0], pts[i][1]);
              B.closePath(), B.fill();
            };
            // [v41d] 강 남쪽은 비운다 — 이미 깔린 도로/보도/차선 위에 초지를 덮는다.
            if (n(0, 4205, j, G - 4205)) {
              B.fillStyle = "#b3c095", B.fillRect(0, 4205, j, G - 4205);
              B.fillStyle = "rgba(150,170,120,.28)";
              for (let i = 0; i < 16; i++) {
                const x = (i * 977 + 340) % j, y = 4380 + ((i * 613) % 1480);
                B.beginPath(), B.ellipse(x, y, 90 + (i * 37) % 90, 46 + (i * 23) % 42, i * .6, 0, 6.2832), B.fill();
              }
              B.fillStyle = "rgba(90,110,70,.16)", B.fillRect(0, 4201, j, 5);
            }
            drawSouthRoads48(); // [v48] 남안 순환도로 — 교량 끝 연결
            // [v41d] 북동 공원 — 십자 산책로 + 연못
            if (n(EXP.nePark.x, EXP.nePark.y, EXP.nePark.w, EXP.nePark.h)) {
              const P = EXP.nePark, pd = P.pond;
              B.fillStyle = "#86a05e", B.beginPath(), B.ellipse(pd.x, pd.y, pd.rx + 8, pd.ry + 8, 0, 0, 6.2832), B.fill();
              B.fillStyle = "#5a86a8", B.beginPath(), B.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, 6.2832), B.fill();
              B.strokeStyle = "rgba(255,255,255,.28)", B.lineWidth = 1.4, B.beginPath(), B.ellipse(pd.x, pd.y, pd.rx * .55, pd.ry * .55, 0, 0, 6.2832), B.stroke();
              for (const p of P.paths) {
                B.fillStyle = "#d6d2c6", B.fillRect(p.x, p.y, p.w, p.h);
                B.strokeStyle = "rgba(120,115,105,.3)", B.lineWidth = 1, B.strokeRect(p.x, p.y, p.w, p.h);
              }
            }
            // 강 수변(산책로 → 잔디 → 모래 → 물)
            if (n(0, 3780, j, 440)) {
              fillPoly(EXP.river.promenade, "#b7b1a1");
              fillPoly(EXP.river.grass, "#7fa45e");
              B.strokeStyle = "rgba(66,102,52,.55)", B.lineWidth = 1.1, B.beginPath();
              for (const g of EXP.riverDecor.grassTufts) {
                if (!n(g.x - 3, g.y - 4, 6, 8)) continue;
                const sway = Math.sin(tl * .8 + g.ph) * 1.2;
                B.moveTo(g.x, g.y + 2 * g.s), B.lineTo(g.x - 2 * g.s + sway, g.y - 2.2 * g.s);
                B.moveTo(g.x, g.y + 2 * g.s), B.lineTo(g.x + sway, g.y - 3 * g.s);
                B.moveTo(g.x, g.y + 2 * g.s), B.lineTo(g.x + 2 * g.s + sway, g.y - 2.2 * g.s);
              }
              B.stroke();
              fillPoly(EXP.river.sand, "#cdbb8a");
              for (const p of EXP.riverDecor.sandPebbles) {
                if (!n(p.x - p.r, p.y - p.r, p.r * 2, p.r * 2)) continue;
                B.fillStyle = p.c, B.beginPath(), B.arc(p.x, p.y, p.r, 0, 6.2832), B.fill();
              }
              fillPoly(EXP.river.wet, "#b9a473");
              fillPoly(EXP.river.water, "#6fa2bf");
              fillPoly(EXP.river.waterMid, "#4f86a8");
              fillPoly(EXP.river.waterDeep, "#33688c");
              // 물가 거품 + 흐르는 잔물결
              B.strokeStyle = "rgba(225,240,245,.32)", B.lineWidth = 1.3, B.beginPath();
              for (let i = 0; i < EXP.river.center.length; i += 3) {
                const s = EXP.river.center[i];
                B.moveTo(s.x - 10, s.y - s.w), B.lineTo(s.x + 10, s.y - s.w);
                B.moveTo(s.x - 8, s.y + s.w), B.lineTo(s.x + 8, s.y + s.w);
              }
              B.stroke();
              B.strokeStyle = "rgba(255,255,255,.2)", B.lineWidth = 1.2, B.beginPath();
              for (let i = 0; i < EXP.river.center.length; i += 5) {
                const s = EXP.river.center[i], ph = tl * .9 + i * .5, off = Math.sin(ph) * 6;
                B.moveTo(s.x - 18, s.y - 26 + off), B.quadraticCurveTo(s.x, s.y - 31 + off, s.x + 18, s.y - 26 + off);
                B.moveTo(s.x - 14, s.y + 23 - off), B.quadraticCurveTo(s.x, s.y + 19 - off, s.x + 14, s.y + 23 - off);
              }
              B.stroke();
              for (const is of EXP.river.islands) {
                B.fillStyle = "#cdbb8a", B.beginPath(), B.ellipse(is.x, is.y, is.rx, is.ry, 0, 0, 6.2832), B.fill();
                B.fillStyle = "#8f7d5e", B.beginPath(), B.ellipse(is.x, is.y, is.rx * .9, is.ry * .82, 0, 0, 6.2832), B.fill();
                B.fillStyle = "#7d9a58", B.beginPath(), B.ellipse(is.x, is.y, is.rx * .6, is.ry * .52, 0, 0, 6.2832), B.fill();
              }
              B.strokeStyle = "rgba(80,120,60,.75)", B.lineWidth = 1.1, B.beginPath();
              for (const r of EXP.riverDecor.reeds) {
                if (!n(r.x - 4, r.y - 12, 8, 14)) continue;
                const sway = Math.sin(tl * 1.1 + r.ph) * 1.5;
                B.moveTo(r.x, r.y), B.lineTo(r.x + sway, r.y - r.h);
              }
              B.stroke();
              // 도로 끝 → 강변 광장(오버룩)
              for (const o of EXP.overlooks) {
                const main45 = Math.abs(o.x - 2400) < 2 && o.dir < 0;
                if (!n(o.x - 70, o.y - 70, 140, 140)) continue;
                const cy = o.dir < 0 ? o.y - 28 : o.y + 28, pr45 = main45 ? 58 : 44;
                B.fillStyle = "#6e6e72", B.fillRect(o.x - 50, Math.min(o.y, cy), 100, Math.abs(cy - o.y) + 26);
                B.fillStyle = "#b7b1a1", B.beginPath(), B.arc(o.x, o.y, pr45, 0, 6.2832), B.fill();
                B.strokeStyle = "#8f8a7e", B.lineWidth = 2, B.beginPath(), B.arc(o.x, o.y, pr45 - 2, 0, 6.2832), B.stroke();
                B.strokeStyle = "rgba(120,115,105,.38)", B.lineWidth = 1.2, B.beginPath(), B.arc(o.x, o.y, pr45 - 13, 0, 6.2832), B.stroke();
                // [v44] 강변 오버룩 분수는 삭제 — 광장(분수 광장/그랜드/공원)에만 분수를 둔다.
              }
              // 산책로 난간 + 기둥
              B.strokeStyle = "rgba(58,68,58,.55)", B.lineWidth = 1.6, B.beginPath();
              for (let i = 0; i < EXP.river.center.length; i++) {
                const s = EXP.river.center[i];
                if (i === 0) B.moveTo(s.x, s.y - s.w - 66);
                else B.lineTo(s.x, s.y - s.w - 66);
              }
              B.stroke(), B.beginPath();
              for (let i = 0; i < EXP.river.center.length; i++) {
                const s = EXP.river.center[i];
                if (i === 0) B.moveTo(s.x, s.y + s.w + 66);
                else B.lineTo(s.x, s.y + s.w + 66);
              }
              B.stroke();
              B.fillStyle = "rgba(66,76,66,.62)";
              for (let i = 0; i < EXP.river.center.length; i += 2) {
                const s = EXP.river.center[i];
                if (!n(s.x - 2, s.y - s.w - 70, 4, 10)) continue;
                B.fillRect(s.x - 1.5, s.y - s.w - 70, 3, 8), B.fillRect(s.x - 1.5, s.y + s.w + 62, 3, 8);
              }
              for (const lp of EXP.riverDecor.lamps) {
                if (!n(lp.x - 4, lp.y - 4, 8, 8)) continue;
                B.fillStyle = "rgba(255,214,120,.9)", B.beginPath(), B.arc(lp.x, lp.y, 2.2, 0, 6.2832), B.fill();
              }
            }
            // 가로수/강변 나무/마당 나무/대로 중앙 녹지 나무 — 2단계부터
            if (CITY48_STAGE >= 2) for (const tr of EXP.trees) {
              const rr = tr.r;
              if (!n(tr.x - rr - 2, tr.y - rr - 2, rr * 2 + 4, rr * 2 + 4)) continue;
              const _so96 = shadowVec96(.55);
              B.fillStyle = "rgba(0,0,0,.16)", B.beginPath(), B.ellipse(tr.x + _so96.x, tr.y + _so96.y, rr * .8, rr * .5, 0, 0, 6.2832), B.fill();
              B.fillStyle = "#4a7334", B.beginPath(), B.arc(tr.x, tr.y, rr, 0, 6.2832), B.fill();
              B.fillStyle = "#6f9e4e", B.beginPath(), B.arc(tr.x - rr * .25, tr.y - rr * .25, rr * .55, 0, 6.2832), B.fill();
            }
            // 다리 — 교대/교면/보도/난간/차선/등
            for (const br of EXP.bridges) {
              const bx = br.x - br.w / 2, y0 = br.y, bh = br.h, bw = br.w;
              if (!n(bx - 30, y0 - 50, bw + 60, bh + 100)) continue;
              B.fillStyle = "rgba(8,26,40,.24)", B.fillRect(bx - 10, y0 - 18, bw + 20, bh + 36);
              B.fillStyle = "#b9b3a6", B.fillRect(bx - 14, y0 - 42, bw + 28, 34), B.fillRect(bx - 14, y0 + bh + 8, bw + 28, 34);
              B.strokeStyle = "#8f8a7e", B.lineWidth = 2;
              B.strokeRect(bx - 14, y0 - 42, bw + 28, 34), B.strokeRect(bx - 14, y0 + bh + 8, bw + 28, 34);
              B.fillStyle = "#6e6e72", B.fillRect(bx, y0 - 20, bw, bh + 40);
              B.fillStyle = "#c8c4ba", B.fillRect(bx, y0 - 20, 16, bh + 40), B.fillRect(bx + bw - 16, y0 - 20, 16, bh + 40);
              B.fillStyle = "#9a978c", B.fillRect(bx + 15, y0 - 20, 2, bh + 40), B.fillRect(bx + bw - 17, y0 - 20, 2, bh + 40);
              B.fillStyle = "#7c7a72", B.fillRect(bx - 2, y0 - 20, 4, bh + 40), B.fillRect(bx + bw - 2, y0 - 20, 4, bh + 40);
              B.fillStyle = "#d8d4c8";
              for (let yy = y0 - 14; yy < y0 + bh + 14; yy += 26) {
                B.fillRect(bx - 1, yy, 3, 8), B.fillRect(bx + bw - 2, yy, 3, 8);
              }
              B.fillStyle = "rgba(242,242,236,.78)";
              for (let yy = y0 - 6; yy < y0 + bh + 6; yy += 28) B.fillRect(br.x - 2, yy, 4, 15);
              B.fillStyle = "rgba(255,255,255,.32)";
              B.fillRect(bx + 34, y0 - 20, 2, bh + 40), B.fillRect(bx + bw - 36, y0 - 20, 2, bh + 40);
              for (const yy of [y0 + 18, y0 + bh * .5, y0 + bh - 18]) {
                B.fillStyle = "rgba(255,214,120,.9)", B.beginPath(), B.arc(bx + 8, yy, 2.4, 0, 6.2832), B.fill();
                B.beginPath(), B.arc(bx + bw - 8, yy, 2.4, 0, 6.2832), B.fill();
              }
            }
          }
          for (let t = 0; t < N.length; t++)
            for (let n = 0; n < $.length; n++) {
              const i = N[t],
                r = $[n];
              if (i < e - 140 || i > l + 140 || r < a - 140 || r > o + 140) continue;
              // [v41d] 강 남쪽(초지)에는 신호등을 두지 않는다.
              if (r > 4205) continue;
              // [v41] 원형/타원 교차로가 있는 지점은 신호등을 그리지 않는다(교통지점 다양화).
              if (EXP.noSignals[i + "," + r]) continue;
              const s = tn(t, n, !1),
                f = tn(t, n, !0);
              // [v48] 2D 탑다운 신호등 — 코너에 붙은 소형 3구 헤드(긴 마스트 암 제거).
              //   횡단보도를 100px 밖으로 물려 교차로 박스를 넓혔다.
              const sc = _ + U - 8;
              trafficHead96(i - sc, r + sc, i, r, s), trafficHead96(i + sc, r - sc, i, r, s),
              trafficHead96(i + sc, r + sc, i, r, f), trafficHead96(i - sc, r - sc, i, r, f);
              const cc = "green" === f,
                hh = "green" === s;
              walkSignal96(i + sc, r + 101, cc), walkSignal96(i - sc, r - 101, cc),
              walkSignal96(i + 101, r + sc, hh), walkSignal96(i - 101, r - sc, hh);
            }
          // [v41] 새 교통지점 — 원형/타원 교차로(분수·기념비·정원) + 광장.
          {
            const ring = (x, y, rx, ry, dash) => {
              B.strokeStyle = dash ? "rgba(242,242,236,.75)" : "#9a978c",
                B.lineWidth = dash ? 3 : 5;
              if (dash) B.setLineDash([16, 14]);
              B.beginPath(), B.ellipse(x, y, Math.max(4, rx), Math.max(4, ry), 0, 0, 6.2832), B.stroke();
              if (dash) B.setLineDash([]);
            };
            const green = (x, y, rx, ry) => {
              B.fillStyle = "#6f8f52", B.beginPath(), B.ellipse(x, y, rx, ry, 0, 0, 6.2832), B.fill();
              B.strokeStyle = "#9a978c", B.lineWidth = 3, B.beginPath(), B.ellipse(x, y, rx, ry, 0, 0, 6.2832), B.stroke();
            };
            for (const rc of EXP.roundabouts) {
              const rx = rc.rx || rc.r, ry = rc.ry || rc.r;
              if (!n(rc.x - rx - 4, rc.y - ry - 4, rx * 2 + 8, ry * 2 + 8)) continue;
              B.fillStyle = "#6e6e72", B.beginPath(), B.ellipse(rc.x, rc.y, rx, ry, 0, 0, 6.2832), B.fill();
              ring(rc.x, rc.y, rx - 2, ry - 2, false);
              ring(rc.x, rc.y, rx - 40, ry - 40, true);
              const irx = rx * .44, iry = ry * .44;
              green(rc.x, rc.y, irx, iry);
              if ("monument" === rc.type) {
                B.fillStyle = "#8d8d84", B.fillRect(rc.x - 9, rc.y - 26, 18, 40);
                B.fillStyle = "#b8b8ae", B.fillRect(rc.x - 13, rc.y + 12, 26, 6)
              } else if ("garden" === rc.type) {
                B.fillStyle = "#4a7334", B.beginPath(), B.arc(rc.x, rc.y, irx * .5, 0, 6.2832), B.fill();
                B.fillStyle = "#6f9e4e", B.beginPath(), B.arc(rc.x - 4, rc.y - 4, irx * .3, 0, 6.2832), B.fill()
              } else {
                B.fillStyle = "#5a86a8", B.beginPath(), B.ellipse(rc.x, rc.y, irx * .45, iry * .45, 0, 0, 6.2832), B.fill();
                B.fillStyle = "rgba(255,255,255,.35)", B.beginPath(), B.arc(rc.x - irx * .15, rc.y - iry * .15, irx * .12, 0, 6.2832), B.fill()
              }
            }
            for (const p of EXP.plazas) {
              if (!n(p.x - p.r - 4, p.y - p.r - 4, p.r * 2 + 8, p.r * 2 + 8)) continue;
              B.fillStyle = "#d8d4c8", B.beginPath(), B.arc(p.x, p.y, p.r, 0, 6.2832), B.fill();
              B.strokeStyle = "#b4afa2", B.lineWidth = 3, B.beginPath(), B.arc(p.x, p.y, p.r - 4, 0, 6.2832), B.stroke();
              // [v44] 광장 전체 석재 타일 포장 — 분수/장식보다 먼저 깔린다.
              if ("grand" === p.type) drawPlazaGround46(p);
              if ("grand" === p.type) {
                // 큰 광장 — 동심원 포장 + 방사선 + 대형 분수 + 가로수 링
                B.strokeStyle = "#b4afa2", B.lineWidth = 2;
                for (const fr of [0.8, 0.56]) {
                  B.beginPath(), B.arc(p.x, p.y, p.r * fr, 0, 6.2832), B.stroke();
                }
                B.strokeStyle = "rgba(120,115,105,.32)", B.lineWidth = 1.2, B.beginPath();
                for (let i = 0; i < 12; i++) {
                  const a = i / 12 * 6.2832;
                  B.moveTo(p.x + Math.cos(a) * p.r * .3, p.y + Math.sin(a) * p.r * .3);
                  B.lineTo(p.x + Math.cos(a) * p.r * .78, p.y + Math.sin(a) * p.r * .78);
                }
                B.stroke();
                // [v44] 대형 계단식 분수 — 광장 대비 더 크게(사용자 요청)
                drawFountain45(p.x, p.y, p.r * .36, 1);
                for (let i = 0; i < 10; i++) {
                  const a = i / 10 * 6.2832 + .3,
                    tx = p.x + Math.cos(a) * p.r * .68, ty = p.y + Math.sin(a) * p.r * .68;
                  B.fillStyle = "rgba(0,0,0,.14)", B.beginPath(), B.ellipse(tx + 2, ty + 3, 8, 5, 0, 0, 6.2832), B.fill();
                  B.fillStyle = "#4a7334", B.beginPath(), B.arc(tx, ty, 8, 0, 6.2832), B.fill();
                  B.fillStyle = "#6f9e4e", B.beginPath(), B.arc(tx - 2, ty - 2, 4.5, 0, 6.2832), B.fill()
                }
              } else if ("fountain" === p.type && p.r > 200) {
                // [v46/v47] 북서쪽 분수 광장 전체 — 사진처럼 실제 도시 광장 (확대된 대형 광장만)
                drawNWFountainPlaza44(p);
              } else if ("garden" === p.type) {
                green(p.x, p.y, p.r * .6, p.r * .6);
                B.fillStyle = "#4a7334", B.beginPath(), B.arc(p.x - 8, p.y - 4, 12, 0, 6.2832), B.fill();
                B.fillStyle = "#6f9e4e", B.beginPath(), B.arc(p.x + 10, p.y + 6, 9, 0, 6.2832), B.fill()
              } else {
                // [v44] 분수 광장 — 한층 커진 계단식 분수
                drawFountain45(p.x, p.y, p.r * .4, 0);
              }
            }
            // [v43] 강변 페스티벌 전구/깃발 + 분수 주변 꽃잎
            drawPlazaDecor46();
          }
          // [v30] 실내 페이드 인 — 문에 가까워지거나 들어설 때 서서히 드러난다
          for (const t of it) t.enter && n(t.x, t.y, t.w, t.h) && (t.fadeK || 0) > .02 && (B.globalAlpha = t.fadeK, B.fillStyle = t.floor, B.fillRect(t.x + 2, t.y + 2, t.w - 4, t.h - 4), In(t), t.doorRect && (B.fillStyle = "#b7bcc2", B.fillRect(t.doorRect.x + 2, t.doorRect.y - 2, t.doorRect.w - 4, 14), B.fillStyle = "rgba(0,0,0,.08)", B.fillRect(t.doorRect.x + 2, t.doorRect.y + 4, t.doorRect.w - 4, 1.5)), B.globalAlpha = 1);
          // [v42] 옛 공원 연못은 북동 공원으로 이전했다(mt 좌표 변경). 이 자리에는
          // 파워짐·종합마트·농구장이 들어서므로 연못 렌더 블록을 제거한다.
          {
            const t = Yt;
            if (n(t.x - 40, t.y - 40, t.w + 80, t.h + 80)) {
              // [v48] 하수도는 검은 구덩이가 아니라 콘크리트 관리 야드 + 담장으로.
              B.fillStyle = "#6f6f66";
              B.fillRect(t.x - 40, t.y - 40, t.w + 80, 40), B.fillRect(t.x - 40, t.y + t.h, t.w + 80, 40);
              B.fillRect(t.x - 40, t.y, 40, t.h), B.fillRect(t.x + t.w, t.y, 40, t.h);
              B.strokeStyle = "rgba(255,255,255,.12)", B.lineWidth = 1;
              B.strokeRect(t.x - 38.5, t.y - 38.5, t.w + 77, t.h + 77);
              B.fillStyle = "#8d8d82", B.fillRect(t.x, t.y, t.w, t.h), B.strokeStyle = "rgba(0,0,0,.18)", B.lineWidth = 1;
              for (let e = t.y + 24; e < t.y + t.h; e += 24) B.beginPath(), B.moveTo(t.x + 4, e), B.lineTo(t.x + t.w - 4, e), B.stroke();
              B.fillStyle = "#4a6a74", B.fillRect(t.x + 130, t.y + 60, t.w - 250, t.h - 120), B.fillStyle = "rgba(150,200,220,.18)";
              for (let e = 0; e < 4; e++) {
                const a = t.y + 100 + 90 * e + 4 * Math.sin(1.4 * tl + 1.8 * e);
                B.fillRect(t.x + 140, a, t.w - 270, 3)
              }
              B.fillStyle = "#6a6e68", B.fillRect(t.x + t.w - 36, t.y + 70, 16, 150), B.fillRect(t.x + t.w - 36, t.y + t.h - 190, 16, 130), B.fillStyle = "#7a7e76", B.fillRect(t.x + 4, t.y + 40, 12, 90);
              for (const t of Jt) {
                B.fillStyle = "rgba(140,200,230,.13)", B.fillRect(t.x - 24, t.y - 30, 56, 60), B.fillStyle = "#4a3a28", B.fillRect(t.x - 9, t.y - 22, 18, 44), B.strokeStyle = "#7a6644", B.lineWidth = 2;
                for (let e = -16; e <= 16; e += 8) B.beginPath(), B.moveTo(t.x - 8, t.y + e), B.lineTo(t.x + 8, t.y + e), B.stroke()
              }
            }
          }
          // [v48] 옛 운동장 라인은 3단계에서 공원/놀이터에 맞춰 다시 그린다.
        }(W, I, L, D),
        function(e, a, l, o) {
          for (const n of v) {
            if (n.x < e || n.x > l || n.y < a || n.y > o) continue;
            const i = n.a * (n.age > n.fade - 3 ? Math.max(0, (n.fade - n.age) / 3) : 1);
            i <= .01 || (B.globalAlpha = i, B.fillStyle = n.col, B.beginPath(), B.ellipse(n.x, n.y, 1.4 * n.r, n.r, n.x % 3, 0, t), B.fill())
          }
          B.globalAlpha = 1;
          for (const n of Xt) n.x < e || n.x > l || n.y < a || n.y > o || (B.fillStyle = "rgba(0,0,0,.22)", B.beginPath(), B.ellipse(n.x + 4, n.y + 5, 9, 5, 0, 0, t), B.fill(), B.fillStyle = "#55555c", B.beginPath(), B.arc(n.x, n.y, 11, 0, t), B.fill(), B.strokeStyle = "#3a3a40", B.lineWidth = 1.6, B.beginPath(), B.arc(n.x, n.y, 11, 0, t), B.stroke(), B.beginPath(), B.arc(n.x, n.y, 6.5, 0, t), B.stroke());
          // [v38] 탄흔 블렌드 수정 — 기존엔 difference + 흰색이라 밝은 콘크리트에선 검게,
          // 어두운 아스팔트/주차장에선 되려 밝아지는 '이물질 점'으로 보였다(재질에 따라 뒤집힘).
          // 이제 항상 어두운 구멍처럼 보이는 source-over로 통일한다.
          B.globalCompositeOperation = "source-over";
          for (const n of b) {
            if (n.x < e || n.x > l || n.y < a || n.y > o) continue;
            const i = n.age > 14 ? Math.max(0, 1 - (n.age - 14) / 4) : 1;
            if (i <= 0) continue;
            B.globalAlpha = .9 * i, B.fillStyle = "rgba(16,14,12,.72)", B.beginPath(), B.arc(n.x, n.y, 1.9 * n.s, 0, t), B.fill(),
            B.globalAlpha = .5 * i, B.fillStyle = "rgba(0,0,0,.55)", B.beginPath(), B.arc(n.x, n.y, 1.1 * n.s, 0, t), B.fill()
          }
          B.globalAlpha = 1;
          for (const t of u) {
            if (t.x < e || t.x > l || t.y < a || t.y > o) continue;
            const n = "mag" === t.kind,
              i = n ? 4.2 : 3.6,
              r = n ? 1.7 : 1.4;
            B.globalAlpha = void 0 === t.fade ? 1 : t.fade, B.save(), B.translate(t.x, t.y), B.rotate(t.rot), n ? (B.fillStyle = "#3c4658", B.fillRect(-i, -r, 2 * i, 2 * r), B.fillStyle = "#5d6b85", B.fillRect(i - 1.6, -r, 1.6, 2 * r)) : (B.fillStyle = "#d9a441", B.fillRect(-i, -r, 2 * i, 2 * r), B.fillStyle = "#a97a1f", B.fillRect(i - 1.4, -r, 1.4, 2 * r)), B.restore()
          }
          B.globalAlpha = 1;
          for (const gr2 of Gr) {
            if (gr2.x < e || gr2.x > l || gr2.y < a || gr2.y > o) continue;
            B.save(), B.translate(gr2.x, gr2.y), B.rotate(gr2.rot), B.fillStyle = "rgba(0,0,0,.16)", B.beginPath(), B.ellipse(2, 3, 5, 3, 0, 0, 6.2832), B.fill(), B.fillStyle = "#3a4a34", B.beginPath(), B.ellipse(0, 0, 4.4, 5.2, 0, 0, 6.2832), B.fill(), B.fillStyle = "#5a4632", B.fillRect(-1.6, -6.6, 3.2, 2.4), B.fillStyle = Math.floor(tl * (gr2.fuse < .8 ? 14 : 6)) % 2 ? "#e03a2a" : "#7a4a3a", B.fillRect(-1.2, -6.2, 2.4, 1.6), B.restore()
          }
          for (const n of Zt) n.x < e || n.x > l || n.y < a || n.y > o || (B.fillStyle = "rgba(30,50,20,.15)", B.beginPath(), B.ellipse(n.x + 7, n.y + 9, 1.02 * n.r, .8 * n.r, 0, 0, t), B.fill())
        }(W, I, L, D),
        function(t, e, a, l) {
          const fk = { rug: 1, poster: 1, platform: 1, curtain: 1, hatch: 1, iwall: 1, numsign: 1, iv: 1, medbin: 1, xray: 1, court45: 1, puddle45: 1, ball45: 1, bobber45: 1, benchpress45: 1, treadmill45: 1, bag45: 1, dumbbell45: 1, pullup45: 1, hoop45: 1, scoreboard45: 1, gymmat45: 1, shopSign45: 1, photoFrame46: 1, picnic46: 1, easel46: 1, buskerCase46: 1, plazaTable46: 1 };
          for (const o of ft) {
            if (o.x > a || o.y > l || o.x + o.w < t || o.y + o.h < e) continue;
            // [v30] 실내 소품 페이드 — 건물 fadeK를 따른다
            const pbk = o._bld;
            if (pbk) {
              const fkp = pbk.fadeK || 0;
              if (fkp < .04) continue;
              B.globalAlpha = fkp
            }
            fk[o.kind] || (B.fillStyle = "rgba(0,0,0,.13)", rrect(B, o.x + 3, o.y + 5, o.w, o.h, Math.min(7, o.w / 2, o.h / 2)), B.fill()), Ln(o), B.globalAlpha = 1
          }
          // [v17] 진열된 음식 렌더링 (실물형 스프라이트)
          for (const o of foodItems) {
            if (o.taken || o.x > a || o.y > l || o.x < t || o.y < e) continue;
            const n = FOODS[o.id];
            B.fillStyle = "rgba(0,0,0,.12)", B.beginPath(), B.ellipse(o.x + 1, o.y + 3, n.w, n.h * .6, 0, 0, 6.2832), B.fill(), drawFoodSprite(o.id, o.x, o.y)
          }
          for (const o of rt) !o.interior || o.x > a || o.y > l || o.x + o.w < t || o.y + o.h < e || zn(o, o.open, !0, o.axis, o.inward)
        }(W, I, L, D),
        function(t, e, a, l) {
          for (const o of A) o.x < t - 50 || o.x > a + 50 || o.y < e - 50 || o.y > l + 50 || qn(o)
        }(W, I, L, D),
        function(e, a, o, n) {
          const i = t => t.x > e - 40 && t.x < o + 40 && t.y > a - 40 && t.y < n + 40;
          ! function() {
            B.fillStyle = "rgba(0,0,0,.18)", B.beginPath(), B.ellipse(Ft.x + 2, Ft.y + 3, 6.3, 4.2, 0, 0, t), B.fill(), B.fillStyle = "#f2f2ee", B.beginPath(), B.arc(Ft.x, Ft.y, 7, 0, t), B.fill(), B.strokeStyle = "#3a3a3a", B.lineWidth = 1, B.beginPath(), B.arc(Ft.x, Ft.y, 7, 0, t), B.stroke(), B.save(), B.translate(Ft.x, Ft.y), B.rotate(Ft.rot), B.fillStyle = "#26262a";
            for (let e = 0; e < 5; e++) {
              const a = e / 5 * t;
              B.beginPath(), B.arc(3.6 * Math.cos(a), 3.6 * Math.sin(a), 1.7, 0, t), B.fill()
            }
            B.beginPath(), B.arc(0, 0, 1.9, 0, t), B.fill(), B.restore()
          }();
          // [v29] 쓰러지는 몸(시체 전환 전 연출)
          for (const t of fallers) i(t) && drawFall(t);
          for (const t of w) i(t) && fa(t);
          for (const t of k) {
            if (!i(t)) continue;
            const e = 1.5 * Math.sin(4 * tl + t.x);
            B.save(), B.translate(t.x, t.y + e), B.rotate(.3), B.fillStyle = "#4a8a5a", B.fillRect(-7, -4, 14, 8), B.fillStyle = "#5aa86a", B.fillRect(-7, -4, 14, 4), B.fillStyle = "#2a5a38", B.fillRect(-1.5, -4, 3, 8), B.restore()
          }
          // [v34] 동물 — 개(목줄)·고양이·비둘기. 사람 아래, 지면 소품 위 레이어.
          for (const t of AN) i(t) && drawAnimal30(t);
          for (const t of AN)
            if ("dog" === t.kind && t.owner && !t.owner.dead && !t.owner.inAmb && i(t)) {
              const dl = Math.hypot(t.owner.x - t.x, t.owner.y - t.y);
              dl < 130 && (B.strokeStyle = "rgba(44,40,36,.6)", B.lineWidth = 1, B.beginPath(), B.moveTo(t.owner.x, t.owner.y - 8), B.quadraticCurveTo((t.owner.x + t.x) / 2, (t.owner.y + t.y) / 2 + 8 + (130 - dl) * .03, t.x + Math.cos(t.ang) * 7, t.y + Math.sin(t.ang) * 7 - 2), B.stroke())
            }
          // [v27b] 머리 위 체력바 제거 — 부상은 몸(출혈·절뚝거림·오혈)으로만 표현한다
          for (const t of R) !t.dead && !t.carriedBy && !t.inAmb && i(t) && ("cyclist" === t.behavior && t.downT <= 0 && Kn(t), t.downT > 0 ? Fn(t) : t.seat && t.seat.bed && t.sitting ? bedLie39(t) : ra(t), jn(t), t.flashT > 0 && va(t));
          for (const t of C) !t.dead && i(t) && ((t.downT > 0 || t.stunT > .2 ? Fn(t) : ra(t)), drawCopExtras30(t), t.downT <= 0 && "traffic" === t.role && "direct" === t.state && Vn(t), t.downT <= 0 && t.grabbing && Gn(t), t.flashT > 0 && va(t));
          // [v43] 광장 연출 — 카메라/플래시, 벤치 독서·스마트폰, 구경꾼 박수, 모이
          for (const t of R) !t.dead && !t.carriedBy && !t.inAmb && i(t) && plazaDraw46(t);
          // [v27] 들것에 실린 환자 렌더 — 구급대원이 운반할 때만 스트레처를 그린다.
          // [v40] 시민 부축(carryHelp)은 들것 대신 옆에서 어깨를 빌려주며 걷는다 —
          // 스트레처를 그리지 않고 환자를 부축자 옆에 세워 그린다(아래 두 번째 루프).
          for (const t of R) !t.dead && t.carriedBy && !t.inAmb && i(t) && "medic" === t.carriedBy.behavior && drawStretcher(t);
          // [v40] 시민 부축 환자 — 부축자 옆에서 기대어 걷는 모습으로 직접 그린다
          for (const t of R) !t.dead && t.carriedBy && !t.inAmb && i(t) && "medic" !== t.carriedBy.behavior && ra(t);
          // [v32] 부축 대원 가시화 — 스트레처+환자가 대원 위에 덮여 '대원이 안 보이는'
          // 문제 수정: 스트레처를 그린 뒤 대원을 다시 그려 위에 세운다
          for (const t of R) !t.dead && t.carriedBy && !t.inAmb && i(t.carriedBy) && !t.carriedBy.dead && (t.carriedBy.downT > 0 || t.carriedBy.stunT > .2 ? Fn(t.carriedBy) : ra(t.carriedBy));
          for (const t of C) !t.dead && i(t) && t.taserAim >= 0 && $n(t);
          if (!Ua.dead && !Ua.veh && i(Ua))
            if (Ua.sitting && Ua.sitting.bed) {
              // [v39] 병원 침대 전용 모션(#4) — 호흡·이불·머리 돌림이 있는 렌더로 교체
              bedLie39(Ua)
            } else ra(Ua);
          // [v17] 들고 있는 음식 (실물형 스프라이트)
          if (!Ua.dead && !Ua.veh && Ua.fslot >= 0 && Ua.foods[Ua.fslot]) {
            const hAng = Ua.tAng,
              hx = Ua.x + Math.cos(hAng) * 14,
              hy = Ua.y + Math.sin(hAng) * 14 + 2;
            B.save(), B.translate(hx, hy), B.rotate(hAng + Math.sin(6 * tl + Ua.phase) * .08), drawFoodSprite(Ua.foods[Ua.fslot].id, 0, 0), B.restore()
          }
          {
            let e = 0,
              a = !1;
            for (const t of C) t.grabbing && !t.dead && (a = !0, e = Math.max(e, t.cuffT));
            if (a && !Ua.dead) {
              const a = l(e / 1.5, 0, 1);
              B.strokeStyle = a > .62 ? "rgba(220,70,60,.95)" : a > .3 ? "rgba(240,200,80,.95)" : "rgba(120,200,120,.95)", B.lineWidth = 3, B.beginPath(), B.arc(Ua.x, Ua.y, 20, -Math.PI / 2, -Math.PI / 2 + t * Math.max(.02, a)), B.stroke()
            }
          }
          for (const t of R) !t.dead && i(t) && ca(t);
          for (const t of C) !t.dead && i(t) && ca(t);
          !Ua.dead && i(Ua) && ca(Ua);
          for (const t of R) !t.dead && i(t) && (t.chatT || 0) > 0 && Nn(t);
          for (const t of C) !t.dead && i(t) && (t.chatT || 0) > 0 && Nn(t);
          // [v38] v30Render()를 경찰 for-of 본문에서 분리 — 콤마 연산자로 인해 경찰 N마리만큼
          // 중복 드로우되던 것(CCTV 기둥·버스 문 N겹). 게다가 C가 비면 아예 호출되지 않아
          // 버스 문·CCTV가 사라지던 잘못된 결합을 제거한다.
          v30Render()
        }(W, I, L, D),
        function(e, a, l, o) {
          const n = kn() > .15;
          for (const i of it)
            if (!(i.x > l || i.y > o || i.x + i.w < e || i.y + i.h < a))
              if (i.enter) {
                // [v30] 실내/지붕 크로스페이드 — fadeK로 벽·창문과 지붕이 자연스럽게 교차
                const fk30 = i.fadeK || 0;
                if (fk30 > .02) {
                  B.globalAlpha = fk30, B.fillStyle = i.wallCol;
                  for (const t of i.wallRects) B.fillRect(t.x, t.y, t.w, t.h);
                  if (n)
                    for (const t of i.winPts) t.lit && (B.fillStyle = "rgba(255,214,130,.85)", B.fillRect(t.x - 5, t.y - 3, 10, 6));
                  B.globalAlpha = 1
                }
                if (fk30 < .98) {
                  B.globalAlpha = 1 - fk30;
                  if (En(i, n), "hospital" === i.type) {
                    const t = i.x + i.w / 2,
                      e = i.y + i.h / 2;
                    B.fillStyle = "rgba(194,58,48,.85)", B.fillRect(t - 14, e - 4.5, 28, 9), B.fillRect(t - 4.5, e - 14, 9, 28), B.strokeStyle = "rgba(255,255,255,.7)", B.lineWidth = 1.4, B.strokeRect(t - 14, e - 4.5, 28, 9), B.strokeRect(t - 4.5, e - 14, 9, 28)
                  }
                  if ("police" === i.type) {
                    const e = i.x + i.w / 2,
                      a = i.y + i.h / 2;
                    B.fillStyle = "#1f3a66", B.beginPath(), B.moveTo(e - 11, a - 7), B.lineTo(e + 11, a - 7), B.lineTo(e + 11, a + 2), B.quadraticCurveTo(e + 11, a + 9, e, a + 12), B.quadraticCurveTo(e - 11, a + 9, e - 11, a + 2), B.closePath(), B.fill(), B.strokeStyle = "rgba(240,244,250,.8)", B.lineWidth = 1.4, B.stroke(), B.fillStyle = "#f0d23c", B.beginPath();
                    for (let l = 0; l < 5; l++) {
                      const o = -Math.PI / 2 + l * t / 5,
                        n = o + t / 10;
                      B.lineTo(e + 5.2 * Math.cos(o), a - 1 + 5.2 * Math.sin(o)), B.lineTo(e + 2.2 * Math.cos(n), a - 1 + 2.2 * Math.sin(n))
                    }
                    B.closePath(), B.fill()
                  };
                  B.globalAlpha = 1
                }
                i.doorRect && (Bn(i), On(i)), Dn()
              } else if ("flat" === i.style) En(i, n), Dn();
          else {
            shadeRect96(i.x, i.y, i.w, i.h, .2, 1);
            const t = i.w >= i.h;
            if (B.fillStyle = i.roofCol || "#8a8a90", B.fillRect(i.x, i.y, i.w, i.h), roofPattern96() && (B.fillStyle = roofPattern96(), B.fillRect(i.x, i.y, i.w, i.h)), B.fillStyle = "rgba(0,0,0,.13)", t ? B.fillRect(i.x, i.y, i.w, i.h / 2) : B.fillRect(i.x, i.y, i.w / 2, i.h), B.fillStyle = "rgba(255,255,255,.07)", t ? B.fillRect(i.x, i.y + i.h / 2, i.w, i.h / 2) : B.fillRect(i.x + i.w / 2, i.y, i.w / 2, i.h), B.strokeStyle = "rgba(0,0,0,.16)", B.lineWidth = 1, B.beginPath(), t)
              for (let t = i.x + 12; t < i.x + i.w - 4; t += 13) B.moveTo(t, i.y + 3), B.lineTo(t, i.y + i.h / 2 - 3), B.moveTo(t, i.y + i.h / 2 + 3), B.lineTo(t, i.y + i.h - 3);
            else
              for (let t = i.y + 12; t < i.y + i.h - 4; t += 13) B.moveTo(i.x + 3, t), B.lineTo(i.x + i.w / 2 - 3, t), B.moveTo(i.x + i.w / 2 + 3, t), B.lineTo(i.x + i.w - 3, t);
            B.stroke(), B.fillStyle = "rgba(30,26,24,.38)", t ? B.fillRect(i.x, i.y + i.h / 2 - 2, i.w, 4) : B.fillRect(i.x + i.w / 2 - 2, i.y, 4, i.h), B.strokeStyle = "rgba(0,0,0,.35)", B.lineWidth = 2, B.strokeRect(i.x + 1, i.y + 1, i.w - 2, i.h - 2);
            const e = [];
            if (t)
              for (let t = i.x + 28; t < i.x + i.w - 30; t += 52) e.push([t, i.y + i.h / 2 - 4, 14, 8]);
            else
              for (let t = i.y + 28; t < i.y + i.h - 30; t += 52) e.push([i.x + i.w / 2 - 4, t, 8, 14]);
            e.forEach((t, e) => {
              B.fillStyle = n && e % 2 == 0 ? "#f0d28a" : "#4a4f5a", B.fillRect(t[0], t[1], t[2], t[3])
            });
            // [v45] 배경 건물 옥상 설비 — 외형 디테일(91-roof-decor.js)
            roofDecor91(i, n), Dn()
          }
        }(W, I, L, D),
        function(e, a, l, o) {
          const n = (e, a, l, o) => {
            B.fillStyle = o, B.beginPath(), B.arc(e, a, l, 0, t), B.fill()
          };
          for (const i of Zt) {
            if (i.x < e - 60 || i.x > l + 60 || i.y < a - 60 || i.y > o + 60) continue;
            const r = 2.2 * Math.sin(.8 * tl + i.ph),
              s = i.r;
            B.globalAlpha = .95, n(i.x + r - .3 * s, i.y - .08 * s, .6 * s, "#4a7334"), n(i.x + r + .32 * s, i.y - .02 * s, .56 * s, "#4a7334"), n(i.x + r, i.y - .4 * s, .55 * s, "#527c3a"), n(i.x + r - .05 * s, i.y - .16 * s, .7 * s, "#5e8a40"), n(i.x + r - .24 * s, i.y - .32 * s, .44 * s, "#6f9e4e"), n(i.x + r - .32 * s, i.y - .42 * s, .26 * s, "#84b25e"), B.fillStyle = "rgba(132,178,94,.5)";
            for (let e = 0; e < 3; e++) {
              const a = i.ph + 2.1 * e,
                l = s * (.75 + .18 * Math.sin(1.7 * tl + e));
              B.beginPath(), B.arc(i.x + r + Math.cos(a) * l, i.y - .2 * s + Math.sin(a) * l * .8, 2.6, 0, t), B.fill()
            }
            B.globalAlpha = 1
          }
        }(W, I, L, D),
        function(e, a, i, r, s, f) {
          for (const t of p) {
            if (t.x < e || t.x > i || t.y < a || t.y > r) continue;
            const l = Math.min(1, t.life / .35);
            B.globalAlpha = l, B.fillStyle = t.col, B.save(), B.translate(t.x, t.y), B.rotate(t.rot);
            const o = 1 + t.z / 160;
            B.scale(o, o), B.fillRect(-t.w / 2, -t.h / 2, t.w, t.h), B.restore()
          }
          B.globalAlpha = 1;
          for (const o of T) o.x < e || o.x > i || o.y < a || o.y > r || (B.globalAlpha = .8 * l(o.life / o.max, 0, 1), B.fillStyle = "#7ab0d4", B.beginPath(), B.arc(o.x, o.y, 1.8, 0, t), B.fill());
          B.globalAlpha = 1, B.fillStyle = "rgba(20,20,20,.75)";
          for (const o of M) o.x < e || o.x > i || o.y < a || o.y > r || (B.globalAlpha = l(o.life, 0, 1), B.save(), B.translate(o.x, o.y), B.rotate(.3 * Math.sin(3 * tl + o.ph)), B.beginPath(), B.ellipse(0, 0, 3, 2.2, -.4, 0, t), B.fill(), B.fillRect(2.2, -9, 1.4, 9), B.fillRect(2.2, -9, 4.5, 1.6), B.restore());
          B.globalAlpha = 1;
          for (const l of g) {
            if (l.x < e - 60 || l.x > i + 60 || l.y < a - 60 || l.y > r + 60) continue;
            const o = 1 - l.life / l.max,
              s = l.a * Math.min(1, o / .12) * (1 - n((o - .3) / .7));
            if (s <= .01) continue;
            const f = l.r + l.gr * Math.sqrt(o);
            B.globalAlpha = s, B.fillStyle = l.spr;
            for (let e = 0; e < 3; e++) {
              const a = l.ph + 2.1 * e + (e ? 1.4 * o : 0),
                n = e ? .5 * f : 0;
              B.beginPath(), B.arc(l.x + Math.cos(a) * n, l.y + Math.sin(a) * n, f * (e ? .7 - .1 * e : 1), 0, t), B.fill()
            }
          }
          B.globalAlpha = 1, B.setTransform(1, 0, 0, 1, 0, 0), B.globalCompositeOperation = "lighter";
          const c = _n * O,
            u = (H / 2 - s * _n) * O,
            b = (z / 2 - f * _n) * O;
          B.setTransform(c, 0, 0, c, u, b), B.lineCap = "round", B.strokeStyle = "#ff9a2e", B.lineWidth = 1.3;
          for (const t of y) B.globalAlpha = t.life / t.max * .9, B.beginPath(), B.moveTo(t.x1, t.y1), B.lineTo(t.x2, t.y2), B.stroke();
          B.globalAlpha = 1, B.fillStyle = "#ff7a1a";
          for (const e of h) B.beginPath(), B.arc(e.x, e.y, 1.7, 0, t), B.fill();
          for (const e of m) {
            if (e.pts.length) {
              B.globalAlpha = .5, B.strokeStyle = "#ffe97a", B.lineWidth = .9, B.beginPath(), B.moveTo(e.pts[0].x, e.pts[0].y);
              for (let t = 1; t < e.pts.length; t++) B.lineTo(e.pts[t].x, e.pts[t].y);
              B.lineTo(e.x, e.y), B.stroke()
            }
            B.globalAlpha = 1, B.fillStyle = "#ffe97a";
            const a = Math.atan2(e.dy, e.dx),
              l = Math.cos(a + Math.PI / 2),
              o = Math.sin(a + Math.PI / 2);
            B.beginPath(), B.arc(e.x + 2.4 * l, e.y + 2.4 * o, 1.5, 0, t), B.fill(), B.beginPath(), B.arc(e.x - 2.4 * l, e.y - 2.4 * o, 1.5, 0, t), B.fill()
          }
          for (const t of x) {
            const e = t.life / t.max,
              a = Math.hypot(t.vx, t.vy) || 1,
              l = Math.min(t.len * a * .02, 26) + 1,
              o = t.vx / a,
              n = t.vy / a;
            B.globalAlpha = Math.min(1, 1.6 * e), B.strokeStyle = t.col || "#ff9a2e", B.lineWidth = t.w, B.beginPath(), B.moveTo(t.x, t.y), B.lineTo(t.x - o * l, t.y - n * l), B.stroke()
          }
          for (const t of d) {
            const e = t.life / t.max,
              a = t.len * (.7 + .3 * e),
              l = 4.5 * (.6 + .4 * e);
            B.save(), B.translate(t.x, t.y), B.rotate(t.ang), B.fillStyle = "#ffb13b", B.beginPath(), B.moveTo(-2, 0), B.lineTo(.4 * a, -l), B.lineTo(a, 0), B.lineTo(.4 * a, l), B.closePath(), B.fill(), B.fillStyle = "#fff2c2", B.beginPath(), B.moveTo(-2, 0), B.lineTo(.3 * a, .45 * -l), B.lineTo(.6 * a, 0), B.lineTo(.3 * a, .45 * l), B.closePath(), B.fill(), B.restore()
          }
          for (const e of S) {
            const a = e.life / e.max,
              l = o(e.r0, e.r1, 1 - a * a);
            B.globalAlpha = .9 * a, B.strokeStyle = "rgba(" + e.col + ",1)", B.lineWidth = 2.4 * a + .6, B.beginPath(), B.arc(e.x, e.y, l, 0, t), B.stroke()
          }
          B.save(), B.textAlign = "center";
          for (const t of P) {
            const e = t.life / t.max;
            B.globalAlpha = Math.min(1, 1.5 * e), B.fillStyle = t.col, B.font = "700 " + t.size + "px ui-monospace, Menlo, Consolas, monospace", B.fillText(t.txt, t.x, t.y)
          }
          B.restore(), B.globalAlpha = 1, B.setTransform(1, 0, 0, 1, 0, 0), B.globalCompositeOperation = "source-over";
          // [v17] 던진 음식 렌더링 (실물형 스프라이트, 일반 블렌딩)
          B.setTransform(c, 0, 0, c, u, b);
          for (const e of FD) {
            B.globalAlpha = 1, B.save(), B.translate(e.x, e.y), B.rotate(Math.atan2(e.dy, e.dx) + e.dist * .05), drawFoodSprite(e.id, 0, 0), B.restore()
          }
        }(W, I, L, D, r, s),
        function(t, e) {
          const a = Ua.x > Yt.x - 60;
          let l = a ? Math.max(kn(), .82) : kn();
          if (!(l <= .02)) {
            if (wn.width === E.width && wn.height === E.height || (wn.width = E.width, wn.height = E.height), Sn.setTransform(1, 0, 0, 1, 0, 0), Sn.globalCompositeOperation = "source-over", Sn.clearRect(0, 0, wn.width, wn.height), Sn.fillStyle = nightTint96(l), Sn.fillRect(0, 0, wn.width, wn.height), Sn.globalCompositeOperation = "destination-out", Ua.dead || Ua.veh ? Ua.veh && Pn(t, e, Ua.veh.x, Ua.veh.y, 115, .5) : (Pn(t, e, Ua.x, Ua.y, Ua.flash45 ? 255 : 135, Ua.flash45 ? .92 : .62), Ua.flash45 && Pn(t, e, Ua.x + Math.cos(Ua.ang) * 130, Ua.y + Math.sin(Ua.ang) * 130, 165, .8)), a)
              for (const a of Jt) Pn(t, e, a.x + 90, a.y, 170, .7);
            for (const a of Gt) Pn(t, e, a.x, a.y, 165, .9);
            for (const a of it) {
              a.enter && Pn(t, e, a.x + a.w / 2, a.y + a.h / 2, .75 * Math.max(a.w, a.h), .55);
              for (const l of a.winPts) l.lit && Pn(t, e, l.x, l.y, 55, .65)
            }
            for (const a of A)
              if (Math.abs(a.v) > 30 && !a.disabled && (Pn(t, e, a.x + Math.cos(a.ang) * a.L * 1.1, a.y + Math.sin(a.ang) * a.L * 1.1, 130, .85), Pn(t, e, a.x + Math.cos(a.ang) * a.L * 2.4, a.y + Math.sin(a.ang) * a.L * 2.4, 170, .5)), "police" === a.kind && (a.sirenOn || go.level > 0)) {
                const l = Math.floor(6 * tl) % 2;
                Pn(t, e, a.x + (l ? 14 : -14), a.y, 120, .75)
              } for (const a of d) Pn(t, e, a.x, a.y, 130, .95);
            B.setTransform(1, 0, 0, 1, 0, 0), B.drawImage(wn, 0, 0)
          }
        }(r, s),
        atmosphere96(),
        function() {
          if (B.setTransform(O, 0, 0, O, 0, 0), Ua.hurtT > 0 && (B.fillStyle = "rgba(180,40,30," + 1.4 * Ua.hurtT + ")", B.fillRect(0, 0, H, z)),
          // [v38] 피격 방향 지시 플래시 — 공격원 쪽 화면 가장자리로 붉게 번진다.
          // (기존: 전체 화면 빨강만으로 '어디서 맞았는지' 알 수 없었다.)
          // 좌표 주의: 이 블록은 setTransform(O,0,0,O,0,0) 화면 좌표계이므로 월드 좌표를
          // 직접 쓰면 위치가 어긋난다 — 월드→화면 변환을 조준선(아래 e/a 계산)과 동일 방식으로.
          Ua.hurtT > 0 && function() {
            const sx = (Ua.x - (Za.x + Za.kx)) * _n + H / 2,
              sy = (Ua.y - (Za.y + Za.ky)) * _n + z / 2,
              dx = Math.cos(Ua.hurtDir), dy = Math.sin(Ua.hurtDir),
              rad = Math.max(H, z),
              a2 = l(Ua.hurtT / .25, 0, 1);
            const g2 = B.createLinearGradient(sx, sy, sx + dx * rad, sy + dy * rad);
            g2.addColorStop(0, "rgba(255,60,44,0)"), g2.addColorStop(1, "rgba(255,70,50," + (.62 * a2).toFixed(3) + ")"),
            B.fillStyle = g2, B.fillRect(0, 0, H, z)
          }(),
          Ua.taserT > 0) {
            const t = l(Ua.taserT / 2.8, 0, 1);
            B.fillStyle = "rgba(255,225,60," + (.14 * t).toFixed(3) + ")", B.fillRect(0, 0, H, z), B.strokeStyle = "rgba(255,235,110," + (t * (.4 + .3 * Math.sin(40 * tl))).toFixed(3) + ")", B.lineWidth = 6, B.strokeRect(3, 3, H - 6, z - 6)
          }
          // [v38] 폭발 전면 플래시 — 근접 폭발의 충격을 화면 자체로 준다(위에서부터 덮어야 가장 크게 보임).
          if (window.scrFlash38 > 0) B.fillStyle = "rgba(255,252,240," + Math.min(1, window.scrFlash38).toFixed(3) + ")", B.fillRect(0, 0, H, z);
          if (al) return;
          // [v38] 저체력 비네트 — 기존엔 체력바 애니메이션만 있어 '위험'을 화면 자체로 못 느꼈다.
          // 체력 30% 미만에서 가장자리가 붉게 맥박치고, 15% 미만이면 강도를 올린다.
          // (al 일시정지 중에는 그리지 않는다 — 다른 화면 오버레이와 동일 정책)
          if (!Ua.dead) {
            const hpR = Ua.hp / Ua.maxHp;
            if (hpR < .3) {
              const sev = l((.3 - hpR) / .3, 0, 1),
                pw = .5 + .5 * Math.sin(tl * 5.2),
                a3 = (.16 + .3 * sev) * (.55 + .45 * pw);
              const g3 = B.createRadialGradient(H / 2, z / 2, Math.min(H, z) * (.3 - .16 * sev), H / 2, z / 2, Math.max(H, z) * .74);
              g3.addColorStop(0, "rgba(150,20,14,0)"), g3.addColorStop(1, "rgba(150,20,14," + a3.toFixed(3) + ")"),
              B.fillStyle = g3, B.fillRect(0, 0, H, z)
            }
          }
          // [v21] 조준선(레이저) UI 제거 — 조준은 바라보는 방향으로 판정된다
          const e = (Ua.x - (Za.x + Za.kx)) * _n + H / 2,
            a = (Ua.y - (Za.y + Za.ky)) * _n + z / 2,
            o = Math.hypot(Xa.x - e, Xa.y - a),
            n = (_a[El()], l(o * function() {
              const t = _a[El()],
                e = t && "gun" === t.kind ? t.spread : 0,
                a = .035 * Math.min(1, Math.hypot(Ua.vx, Ua.vy) / 235) * (Ua.aiming ? .5 : 1);
              return (e + Ua.bloom + a) * (Ua.aiming ? .38 : 1)
            }(), 7, 80) + 4 * Ua.rec);
          B.lineCap = "round";
          for (const [t, e] of [
              ["rgba(255,255,255,0.8)", 4.4],
              ["rgba(0,0,0,0.92)", 2]
            ]) B.strokeStyle = t, B.lineWidth = e, B.beginPath(), B.moveTo(Xa.x - n - 9, Xa.y), B.lineTo(Xa.x - n, Xa.y), B.moveTo(Xa.x + n, Xa.y), B.lineTo(Xa.x + n + 9, Xa.y), B.moveTo(Xa.x, Xa.y - n - 9), B.lineTo(Xa.x, Xa.y - n), B.moveTo(Xa.x, Xa.y + n), B.lineTo(Xa.x, Xa.y + n + 9), B.stroke();
          if (B.fillStyle = "rgba(255,255,255,0.8)", B.beginPath(), B.arc(Xa.x, Xa.y, 2.8, 0, t), B.fill(), B.fillStyle = "#000", B.beginPath(), B.arc(Xa.x, Xa.y, 1.6, 0, t), B.fill(), Ua.reload >= 0) {
            const e = Ua.reload / Ua.reloadT;
            B.lineWidth = 3, B.strokeStyle = "rgba(0,0,0,0.12)", B.beginPath(), B.arc(Xa.x, Xa.y, n + 9 + 10, 0, t), B.stroke(), B.strokeStyle = "rgba(0,0,0,0.85)", B.beginPath(), B.arc(Xa.x, Xa.y, n + 9 + 10, -Math.PI / 2, -Math.PI / 2 + t * e), B.stroke()
          }
        }(),
        function() {
          const e = 200 / j,
            a = 158 / G;
          Rn.setTransform(1, 0, 0, 1, 0, 0), Rn.drawImage(Cn, 0, 0);
          // [v38] 미니맵 정보량 보강 — 기존엔 차량·CCTV·경찰·플레이어만 그려
          // '살아있는 도시'인데 위치 파악이 불가능했다. 시민(회색)·동물(황록)을 추가하고,
          // 신고 접수 중 좌표(go.ax/ay)·은신처 주변을 알리는 링을 띄운다.
          Rn.fillStyle = "#9a978c";
          for (const t of R) t.dead || Rn.fillRect(t.x * e - .9, t.y * a - .9, 1.8, 1.8);
          Rn.fillStyle = "#7d8f4a";
          for (const t of AN) Rn.fillRect(t.x * e - .8, t.y * a - .8, 1.6, 1.6);
          Rn.fillStyle = "#7a7a82";
          for (const t of A) Rn.fillRect(t.x * e - 1, t.y * a - 1, 2.4, 2.4);
          Rn.fillStyle = "#3a8ac2";
          for (const cm30 of cams30) Rn.fillRect(cm30.x * e - 1.5, cm30.y * a - 1.5, 3, 3);
          Rn.fillStyle = "#c23a30";
          for (const t of C) t.dead || Rn.fillRect(t.x * e - 1.5, t.y * a - 1.5, 3, 3);
          // [v43] 파워짐/종합마트 미니맵 마커 — 생활용품 상점을 찾기 쉽게
          Rn.fillStyle = "#b8362e", Rn.fillRect((GYM45.x + GYM45.w / 2) * e - 2.5, (GYM45.y + GYM45.h / 2) * a - 2.5, 5, 5);
          Rn.fillStyle = "#2a6a4a", Rn.fillRect((MART45.x + MART45.w / 2) * e - 2.5, (MART45.y + MART45.h / 2) * a - 2.5, 5, 5);
          const l = H / _n * e,
            o = z / _n * a;
          Rn.strokeStyle = "rgba(20,20,20,.4)", Rn.lineWidth = 1, Rn.strokeRect(Za.x * e - l / 2, Za.y * a - o / 2, l, o), Rn.fillStyle = "#141414", Rn.beginPath(), Rn.arc(Ua.x * e, Ua.y * a, 3, 0, t), Rn.fill(), Rn.strokeStyle = "#141414", Rn.lineWidth = 1.6, Rn.beginPath(), Rn.moveTo(Ua.x * e, Ua.y * a), Rn.lineTo(Ua.x * e + 6 * Math.cos(Ua.ang), Ua.y * a + 6 * Math.sin(Ua.ang)), Rn.stroke(), go.pend && Number.isFinite(go.pend.x) && (Rn.strokeStyle = "rgba(210,150,40," + (.45 + .4 * Math.sin(7 * tl)) + ")", Rn.lineWidth = 1.4, Rn.beginPath(), Rn.arc(go.pend.x * e, go.pend.y * a, 4.5, 0, t), Rn.stroke()), go.level > 0 && (Rn.strokeStyle = "rgba(194,58,48," + (.5 + .5 * Math.sin(6 * tl)) + ")", Rn.lineWidth = 2, Rn.strokeRect(1, 1, 198, 156))
        }(), La()
    }()
    } catch (ef34) { globalThis.frameErr34 && globalThis.frameErr34(ef34) }
  }), window.__game = {
    get P() {
      return Ua
    },
    get civs() {
      return R
    },
    get cops() {
      return C
    },
    get vehicles() {
      return A
    },
    get WANTED() {
      return go
    },
    keys: Ya,
    M: Xa,
    props: ft,
    BLD: it,
    bullets: h,
    manholes: Xt,
    SEWER: Yt,
    get scan() {
      return Kl()
    },
    startTalk: ja,
    chatSay: Ia,
    get sewerExits() {
      return Jt
    },
    get cam() {
      return Za
    },
    damageEntity: Na,
    damagePropHit: wa,
    breakProp: ht,
    addCrime: vo,
    spawnCop: Fo,
    spawnPoliceCar: Qo,
    spawnCiv: Gl,
    shoot: ua,
    startGame: Wl,
    SFX: L,
    toast: Ml,
    setTime: t => {
      Mn = vn * t / 24
    },
    teleport: (t, e) => {
      Ua.x = t, Ua.y = e, Za.x = t, Za.y = e
    },
    give: t => {
      Ua.inv.includes(t) || (Ua.inv.push(t), "gun" === _a[t].kind && (Ua.ammo[t] = {
        mag: _a[t].mag,
        res: _a[t].mag
      }), Bl(Ua.inv.length - 1))
    },
    money: t => {
      Ua.money = t, kl()
    },
    get darkness() {
      return kn()
    },
    get hour() {
      return Tn()
    },
    get zoom() {
      return _n
    },
    setZoom: t => {
      _n = t
    },
    setHandOver: t => {
      Qe = t
    }
  }
})();</script>
</body>
</html>