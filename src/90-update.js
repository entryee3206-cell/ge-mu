  // [v18] 문짝 1개 렌더: s=짝 길이, P=건물 유형 팔레트 (양문: 바깥쪽 힌지, 안쪽으로 개폐)
  function dleaf(s, P) {
    B.fillStyle = "rgba(0,0,0,.18)", f(B, 2, 2.6, s - 2, 6.4, 2.4), B.fill(), B.fillStyle = P.body, f(B, 0, -3.4, s, 6.8, 2.6), B.fill(), B.fillStyle = P.bodyHi, f(B, 1.4, -2.2, s - 2.8, 4.4, 1.8), B.fill(), B.fillStyle = "rgba(255,255,255,.45)", f(B, 1.4, -2.2, s - 2.8, 1.4, 1), B.fill(), P.trim && (B.strokeStyle = P.trim, B.lineWidth = .8, f(B, 3, -2.6, s - 6, 5.2, 1.6), B.stroke()), B.fillStyle = P.win, f(B, .58 * s, -2.4, .3 * s, 2.2, 1), B.fill(), B.fillStyle = P.winHi, f(B, .6 * s, -2.1, .11 * s, 1.6, .8), B.fill(), B.strokeStyle = "rgba(35,40,46,.55)", B.lineWidth = 1, f(B, .5, -2.9, s - 1, 5.8, 2.2), B.stroke(), B.fillStyle = "#3a4048", B.beginPath(), B.arc(2.2, 0, 1.7, 0, t), B.fill(), B.fillStyle = P.hd, f(B, s - 7.5, -2.6, 3.2, 5.2, 1.4), B.fill(), B.fillStyle = P.hdHi, f(B, s - 6.9, -2.2, 1.6, 4.4, .9), B.fill()
  }

  // [v18] 건물 출입문: 양문(좌우 2짝, 서로 겹치지 않음) + 은행/차량판매점은 좌우 슬라이드 자동문
  function Bn(e) {
    const a = e.doorRect,
      l = "t" === e.doorSide,
      o = e.doorObj,
      n = o ? o.open : 0,
      P = DP[e.type] || DP.def,
      d = l ? 1 : -1,
      r = a.y + a.h / 2;
    B.fillStyle = P.fr, B.fillRect(a.x - 5, a.y - 3, a.w + 10, a.h + 6), B.fillStyle = P.fr2, B.fillRect(a.x - 3, a.y - 2, a.w + 6, a.h + 4), B.fillStyle = P.fr3, B.fillRect(a.x + 1, a.y - 1, a.w - 2, a.h + 2), B.fillStyle = "rgba(60,40,22,.45)", l ? B.fillRect(a.x + 3, a.y - 6, a.w - 6, 5) : B.fillRect(a.x + 3, a.y + a.h + 1, a.w - 6, 5);
    if (o && o.slide) {
      const w2 = a.w / 2,
        sh = n * (w2 - 3),
        q = [-sh, sh];
      for (let c = 0; c < 2; c++) {
        const px = 0 === c ? a.x : a.x + w2;
        B.save(), B.translate(q[c], 0), B.fillStyle = "rgba(170,205,225,.38)", B.fillRect(px + 2, a.y + 1, w2 - 4, a.h - 2), B.fillStyle = "rgba(255,255,255,.28)", B.fillRect(px + 3, a.y + 2, w2 - 6, 3), B.strokeStyle = P.fr2, B.lineWidth = 2, B.strokeRect(px + 2, a.y + 1, w2 - 4, a.h - 2), B.fillStyle = P.fr3, B.fillRect(px + (0 === c ? w2 - 6 : 3), a.y + 2, 3, a.h - 4), B.fillStyle = P.hd, 0 === c ? B.fillRect(px + w2 - 11, r - 7, 3, 14) : B.fillRect(px + 8, r - 7, 3, 14), B.restore()
      }
      B.fillStyle = "#2a2e34", B.fillRect(a.x + a.w / 2 - 5, l ? a.y - 2 : a.y + a.h - 3, 10, 5), B.fillStyle = n > .05 ? "#4ae07a" : "#e0b23a", B.beginPath(), B.arc(a.x + a.w / 2, l ? a.y : a.y + a.h, 1.4, 0, t), B.fill()
    } else {
      const s2 = (a.w - 4) / 2 - 1;
      B.save(), B.translate(a.x + 2, r), B.rotate(-d * n * Math.PI / 2), dleaf(s2, P), B.restore(), B.save(), B.translate(a.x + a.w - 2, r), B.rotate(Math.PI + d * n * Math.PI / 2), dleaf(s2, P), B.restore(), B.fillStyle = P.fr, B.fillRect(a.x + a.w / 2 - 1, a.y - 2, 2, a.h + 4)
    }
  }

  function Hn(e, a, l, o, n) {
    if (B.save(), B.translate(e, a), B.rotate(o), n) {
      B.fillStyle = "#5a6270", f(B, 0, -3.6, l, 7.2, 2), B.fill(), B.fillStyle = "#6d7686", f(B, .14 * l, -2.4, .3 * l, 4.8, 1.6), B.fill(), B.fillStyle = "#6d7686", f(B, .54 * l, -2.4, .28 * l, 4.8, 1.6), B.fill(), B.strokeStyle = "#2c313a", B.lineWidth = 1, f(B, .5, -3, l - 1, 6, 2), B.stroke(), B.fillStyle = "#2c313a";
      for (const e of [2.6, l - 2.6]) B.beginPath(), B.arc(e, -2.2, .9, 0, t), B.arc(e, 2.2, .9, 0, t), B.fill();
      B.fillStyle = "#c8ccd2", B.fillRect(l - 4.2, -.7, 3, 1.6)
    } else B.fillStyle = "#5a3f26", f(B, 0, -3.4, l, 6.8, 2.8), B.fill(), B.fillStyle = "#6e4e30", f(B, .1 * l, -2.3, .3 * l, 4.6, 1.8), B.fill(), B.fillStyle = "#8fa3bd", f(B, .48 * l, -2.3, .36 * l, 4.6, 1.8), B.fill(), B.fillStyle = "rgba(220,235,250,.4)", f(B, .52 * l, -1.9, .12 * l, 3.8, 1.2), B.fill(), B.strokeStyle = "rgba(30,20,12,.5)", B.lineWidth = 1, f(B, .5, -2.9, l - 1, 5.8, 2.4), B.stroke(), B.fillStyle = "#d7dade", B.beginPath(), B.arc(l - 3.6, 1.8, 1.7, 0, t), B.fill();
    B.restore()
  }

  function zn(t, e, a, l, o) {
    const n = 1.72 * e;
    if ("h" === l) {
      const e = t.y + t.h / 2,
        l = t.w - 4;
      Hn(t.x + 2, e, l, o * n, a), Hn(t.x + t.w - 2, e, l, Math.PI - o * n, a)
    } else {
      const e = t.x + t.w / 2,
        l = t.h - 4;
      Hn(e, t.y + 2, l, Math.PI / 2 - o * n, a), Hn(e, t.y + t.h - 2, l, -Math.PI / 2 + o * n, a)
    }
  }

  function On(t) {
    const e = t.doorRect,
      a = "t" === t.doorSide,
      l = e.x - 8,
      o = e.w + 16,
      n = a ? t.y - 8 - 1 : t.y + t.h + 1,
      i = [t.signCol || "#7a2a2a", "#f2eee4"],
      r = o / 6;
    for (let t = 0; t < 6; t++) B.fillStyle = i[t % 2], B.fillRect(l + t * r, n, r, 8);
    B.fillStyle = "rgba(0,0,0,.28)", B.fillRect(l, a ? n - 2 : n + 8, o, 2)
  }

  function Dn() {}

  function qn(e) {
    // [v48] 자전거가 아닌 모든 차량은 새 탑다운 차량 렌더로 통일한다(아래 기존 코드는 미도달).
    if ("bike" !== e.kind) {
      B.save(), B.translate(e.x, e.y), B.rotate(e.ang), carGfx96(e), B.restore();
      return
    }
    if (B.save(), B.translate(e.x, e.y), B.rotate(e.ang), "bike" === e.kind) return B.strokeStyle = "#2a2e36", B.lineWidth = 3, B.beginPath(), B.moveTo(-e.L / 2, 0), B.lineTo(e.L / 2, 0), B.stroke(), B.fillStyle = "#1a1d22", f(B, -e.L / 2 - 1.5, -1.6, 9, 3.2, 1.6), B.fill(), f(B, e.L / 2 - 7.5, -1.6, 9, 3.2, 1.6), B.fill(), e.flashT > 0 && (B.fillStyle = "rgba(255,120,60,.4)", f(B, -e.L / 2 - 2, -e.Wd / 2 - 2, e.L + 4, e.Wd + 4, 5), B.fill()), B.restore(), void("player" === e.driver && function(e) {
      const a = "bike" === e.kind;
      B.save(), B.translate(e.x, e.y), B.rotate(e.ang);
      const l = tl * (a ? 9 : 13);
      B.strokeStyle = "#2a2e36", B.lineWidth = 4.4, B.lineCap = "round", a && (B.beginPath(), B.moveTo(-2, -4), B.lineTo(4 + 3 * Math.sin(l), -5.5), B.stroke(), B.beginPath(), B.moveTo(-2, 4), B.lineTo(4 + 3 * Math.sin(l + Math.PI), 5.5), B.stroke()), B.fillStyle = e.riderCol || "#2a2e36", B.save(), B.translate(-1, 0), f(B, -7, -7.5, 14, 15, 5), B.fill(), B.restore(), B.strokeStyle = e.riderCol || "#2a2e36", B.lineWidth = 4.6, B.beginPath(), B.moveTo(0, -6), B.lineTo(10, -4.6), B.stroke(), B.beginPath(), B.moveTo(0, 6), B.lineTo(10, 4.6), B.stroke(), B.fillStyle = e.riderSkin || "#e6b892", B.beginPath(), B.arc(11, -4.6, 2.4, 0, t), B.fill(), B.beginPath(), B.arc(11, 4.6, 2.4, 0, t), B.fill(), B.fillStyle = e.riderSkin || "#e6b892", B.beginPath(), B.arc(6.5, 0, 6, 0, t), B.fill(), B.fillStyle = e.riderHair || "#3a2a1a", B.beginPath(), B.arc(4.5, 0, 6, .55 * Math.PI, 1.45 * Math.PI), B.fill(), a || (B.fillStyle = "#191c22", B.beginPath(), B.arc(7, 0, 6.8, 0, t), B.fill(), B.fillStyle = "#10131a", B.fillRect(8.6, -6, 3, 12)), B.restore()
    }(e));
    const a = e.L,
      l = e.Wd;
    B.fillStyle = "#15161a";
    for (const [t, e] of [
        [.3 * a, -l / 2 - 1.4],
        [.3 * a, l / 2 + 1.4],
        [.3 * -a, -l / 2 - 1.4],
        [.3 * -a, l / 2 + 1.4]
      ]) f(B, t - 5.5, e - 2.6, 11, 5.2, 2.4), B.fill();
    B.fillStyle = "rgba(0,0,0,.2)", f(B, -a / 2 + 3, -l / 2 + 4, a, l, 7), B.fill();
    const o = e.flashT > 0 ? "#ff8a5a" : e.color;
    if (B.fillStyle = o, f(B, -a / 2, -l / 2, a, l, 7), B.fill(), B.save(), f(B, -a / 2, -l / 2, a, l, 7), B.clip(), B.fillStyle = "rgba(255,255,255,.13)", B.fillRect(-a / 2, -l / 2, a, .34 * l), B.fillStyle = "rgba(0,0,0,.17)", B.fillRect(-a / 2, l / 2 - .3 * l, a, .3 * l), B.fillStyle = "rgba(0,0,0,.10)", B.fillRect(.5 * -a, -l / 2, .14 * a, l), B.fillStyle = "rgba(255,255,255,.05)", B.fillRect(.34 * a, -l / 2, .16 * a, l), B.strokeStyle = "rgba(0,0,0,.22)", B.lineWidth = 1, B.beginPath(), B.moveTo(.05 * -a, -l / 2 + 2), B.lineTo(.05 * -a, l / 2 - 2), B.stroke(), B.fillStyle = "rgba(0,0,0,.3)", B.fillRect(.04 * a, -3.8, 3.4, 1.4), B.fillRect(.04 * a, 2.4, 3.4, 1.4), B.restore(), B.strokeStyle = "rgba(0,0,0,.4)", B.lineWidth = 1.2, f(B, -a / 2, -l / 2, a, l, 7), B.stroke(), B.fillStyle = "#a8c4d4", f(B, .14 * a, -l / 2 + 3.4, .15 * a, l - 6.8, 3), B.fill(), B.fillStyle = "rgba(255,255,255,.3)", B.fillRect(.155 * a, -l / 2 + 4.6, .12 * a, 3), B.fillStyle = "#8aa8bc", f(B, .34 * -a, -l / 2 + 4.4, .1 * a, l - 8.8, 3), B.fill(), B.fillStyle = "rgba(30,40,55,.35)", B.fillRect(.05 * a, -l / 2 + 3.6, .07 * a, 2.4), B.fillRect(.05 * a, l / 2 - 6, .07 * a, 2.4), B.fillStyle = "rgba(0,0,0,.28)", B.fillRect(a / 2 - 2, -l / 2 + 2, 2.4, l - 4), B.fillRect(-a / 2, -l / 2 + 2, 2.4, l - 4), B.fillStyle = "#ffe9a8", B.fillRect(a / 2 - 3.4, -l / 2 + 3, 3, 5), B.fillRect(a / 2 - 3.4, l / 2 - 8, 3, 5), B.fillStyle = "#d84a3a", B.fillRect(-a / 2 + .4, -l / 2 + 3, 2.5, 5), B.fillRect(-a / 2 + .4, l / 2 - 8, 2.5, 5), "taxi" === e.kind && (B.fillStyle = "#141414", f(B, -8, -5.5, 16, 11, 3), B.fill(), B.fillStyle = "#ffe9a8", f(B, -6, -3.5, 12, 7, 2), B.fill(), B.fillStyle = "#141414", B.font = "bold 5px sans-serif", B.textAlign = "center", B.fillText("TAXI", 0, 1.5)), "police" === e.kind) {
      B.fillStyle = "#1a3a6a", B.fillRect(-a / 2, -l / 2, .28 * a, l), B.fillStyle = "#1a3a6a", B.fillRect(.02 * -a, -l / 2, 3, l);
      const o = Math.floor(6 * tl) % 2;
      B.fillStyle = "#22252b", f(B, -9, -l / 2 + 4, 18, l - 8, 2.5), B.fill(), B.fillStyle = o ? "#ff3a3a" : "#3a6aff", B.fillRect(-6, -l / 2 + 5, 6, (l - 10) / 2), B.fillStyle = o ? "#3a6aff" : "#ff3a3a", B.fillRect(-6, 0, 6, (l - 10) / 2), e.sirenOn && (B.globalAlpha = .22 + .14 * Math.sin(12 * tl), B.fillStyle = o ? "#ff5040" : "#5078ff", B.beginPath(), B.arc(0, 0, 26, 0, t), B.fill(), B.globalAlpha = 1)
    }
    // [v27] 구급차 렌더 — 백색 차체 + 적색 띠 + 뒷문 적십자 + 지붕 비컨(사이렌 시 점멸)
    if ("ambulance" === e.kind) {
      B.fillStyle = "#d8362a", B.fillRect(-a / 2 + 2, l / 2 - 7.4, a - 4, 4.8);
      B.save(), B.translate(-a * .3, -2), B.fillStyle = "#d8362a", B.fillRect(-2.7, -7.5, 5.4, 15), B.fillRect(-7.5, -2.7, 15, 5.4), B.restore();
      const ao2 = Math.floor(6 * tl) % 2;
      B.fillStyle = "#22252b", f(B, -11, -l / 2 + 4, 22, l - 8, 2.5), B.fill();
      B.fillStyle = ao2 ? "#ff5a3a" : "#3a6aff", B.fillRect(-8, -l / 2 + 5, 7, (l - 10) / 2);
      B.fillStyle = ao2 ? "#3a6aff" : "#ff5a3a", B.fillRect(-8, 0, 7, (l - 10) / 2);
      e.sirenOn && (B.globalAlpha = .2 + .13 * Math.sin(12 * tl), B.fillStyle = ao2 ? "#ff6a4a" : "#6a8aff", B.beginPath(), B.arc(0, 0, 30, 0, t), B.fill(), B.globalAlpha = 1)
    }
    // [v30] 시내버스 렌더 — 긴 차체·창문 열·앞문·노선 번호
    if ("bus" === e.kind) {
      B.fillStyle = "#2a6a4a", B.fillRect(-a / 2 + 6, -l / 2 + 5.5, a - 12, 4.4);
      B.fillStyle = "#a8c4d4";
      for (let bi = 0; bi < 7; bi++) f(B, -a / 2 + 14 + bi * (a - 30) / 7, -l / 2 + 11, (a - 30) / 7 - 4, l - 22, 2), B.fill();
      B.fillStyle = "rgba(255,255,255,.3)";
      for (let bi = 0; bi < 7; bi++) B.fillRect(-a / 2 + 15 + bi * (a - 30) / 7, -l / 2 + 12, (a - 30) / 7 - 6, 3);
      B.fillStyle = "#f0d23c", f(B, a / 2 - 16, -l / 2 + 4, 10, 5, 1.5), B.fill(), B.fillStyle = "#1a1d22", B.font = "bold 4px sans-serif", B.textAlign = "center", B.fillText("102", a / 2 - 11, -l / 2 + 7.6);
      B.fillStyle = "#1a1d22", B.font = "bold 6px sans-serif", B.fillText("BUS", 0, 2.5);
      Math.abs(e.v) > 30 && Math.random() < .3 && (B.fillStyle = "rgba(90,90,90,.25)", B.beginPath(), B.arc(-a / 2 - 4, 0, 3, 0, t), B.fill())
    }
    e.wrecked ? (B.fillStyle = "#2a272b", f(B, -a / 2, -l / 2, a, l, 7), B.fill(), B.fillStyle = "rgba(0,0,0,.5)", f(B, .16 * a, -l / 2 + 4, .14 * a, l - 8, 3), B.fill(), B.fillStyle = "#18161a", f(B, .32 * -a, -l / 2 + 5, .1 * a, l - 10, 3), B.fill(), e.burnT > 0 && (B.globalAlpha = .55 + .35 * Math.random(), B.fillStyle = "#ff8a1e", f(B, .3 * -a, -l / 2 + 3, .58 * a, l - 6, 6), B.fill(), B.fillStyle = "#ffd23a", f(B, .1 * -a, -l / 4, .28 * a, l / 2, 5), B.fill(), B.globalAlpha = 1)) : e.disabled && (B.fillStyle = "rgba(40,40,44,.45)", f(B, -a / 2, -l / 2, a, l, 7), B.fill()), B.restore()
  }

  function Fn(t) {
    void 0 === t.seed && (t.seed = Math.random()), sa(t.x, t.y, t.fAng + .04 * Math.sin(2 * tl + t.phase), t.pal, t.cs || .68, t.seed, 1)
  }

  function Kn(e) {
    // [v21] 자전거 리모델링 — 전체 크기 확대 + 실제 바퀴(타이어/휠)와 핸들바가 또렷하게 보인다
    const a = (e.cs || .68) * 1.32;
    B.save(), B.translate(e.x, e.y), B.rotate(e.fAng), B.scale(a, a),
      B.strokeStyle = "rgba(0,0,18,.16)", B.lineWidth = 4, B.lineCap = "round",
      B.beginPath(), B.moveTo(-17, 5.5), B.lineTo(17, 5.5), B.stroke(),
      // 뒷바퀴 + 앞바퀴 (타이어 = 진한 테두리, 휠 = 은색 링)
      // [v30] 위에서 본 바퀴 — 원(측면 실루엣)이 아니라 타이어 단면=가는 캡슐. 실제 자전거를
      // 위에서 내려다보면 바퀴는 일직선으로 보인다.
      B.fillStyle = "#1d2026",
      f(B, -15 - 7.5, -1.6, 15, 3.2, 1.6), B.fill(),
      f(B, 15 - 7.5, -1.6, 15, 3.2, 1.6), B.fill(),
      B.fillStyle = "#4c545f",
      f(B, -15 - 6.3, -.7, 12.6, 1.4, .7), B.fill(),
      f(B, 15 - 6.3, -.7, 12.6, 1.4, .7), B.fill(),
      // 뒷바퀴 상부: 코어(변속기) + 안장
      B.fillStyle = "#22252b", f(B, -8.5, -2.4, 8.5, 4.8, 2.3), B.fill(),
      B.fillStyle = "#454b54", B.fillRect(-7, -1.5, 4.4, 3),
      B.strokeStyle = "#3f5a7a", B.lineWidth = 2.7, B.lineCap = "round",
      B.beginPath(), B.moveTo(-15, 0), B.lineTo(-7, 0), B.lineTo(-1, 2), B.lineTo(8, .4), B.stroke(),
      B.beginPath(), B.moveTo(-7, 0), B.lineTo(-7, -3.2), B.stroke(),
      B.fillStyle = "#2a2e36", f(B, -11, -4.8, 6.6, 3.2, 1.5), B.fill(),
      // 앞 포크 + 핸들바(T자형, 그립 포함)
      B.strokeStyle = "#454b54", B.lineWidth = 2,
      B.beginPath(), B.moveTo(15, -6.5), B.lineTo(15, 0), B.stroke(),
      B.strokeStyle = "#555a62", B.lineWidth = 2.5,
      B.beginPath(), B.moveTo(15, -6.5), B.lineTo(15, 6.5), B.stroke(),
      B.beginPath(), B.moveTo(12, -6.5), B.lineTo(18, -6.5), B.stroke(),
      B.beginPath(), B.moveTo(12, 6.5), B.lineTo(18, 6.5), B.stroke(),
      B.fillStyle = "#1c1e24", B.fillRect(16.6, -8.6, 2.8, 3.8), B.fillRect(16.6, 4.8, 2.8, 3.8),
      // 프레임-핸들 연결
      B.strokeStyle = "#3f5a7a", B.lineWidth = 2,
      B.beginPath(), B.moveTo(8, .4), B.lineTo(15, -6.5), B.stroke(),
      B.restore()
  }

  function jn(e) {
    if (!(e.downT > 0 || e.dead)) {
      if (B.save(), "cleaner" === e.behavior) {
        B.translate(e.x, e.y), B.rotate(e.fAng);
        const t = .5 * Math.sin(2.1 * e.phase);
        B.save(), B.rotate(.5 + .4 * t), B.strokeStyle = "#8a6a3a", B.lineWidth = 2.2, B.lineCap = "round", B.beginPath(), B.moveTo(2, 5), B.lineTo(20, 7), B.stroke(), B.fillStyle = "#c8a050", B.save(), B.translate(21, 7), B.rotate(1.2), f(B, -2, -5, 5, 10, 2), B.fill(), B.restore(), B.restore()
      } else if ("fisher" === e.behavior && e.home) {
        B.translate(e.x, e.y), B.rotate(e.fAng), B.strokeStyle = "#4a3a2a", B.lineWidth = 1.8, B.lineCap = "round", B.beginPath(), B.moveTo(3, 4), B.lineTo(27, -2), B.stroke();
        const a = e.x + 27 * Math.cos(e.fAng) - -2 * Math.sin(e.fAng),
          l = e.y + 27 * Math.sin(e.fAng) + -2 * Math.cos(e.fAng);
        B.strokeStyle = "rgba(220,230,240,.55)", B.lineWidth = 1, B.beginPath(), B.moveTo(a, l), B.quadraticCurveTo((a + e.home.bx) / 2 + 4, (l + e.home.by) / 2, e.home.bx, e.home.by), B.stroke(), B.fillStyle = "#d84a3a", B.beginPath(), B.arc(e.home.bx, e.home.by, 2, 0, t), B.fill()
      } else "beggar" === e.behavior ? (B.translate(e.x, e.y), B.rotate(e.fAng), B.fillStyle = "#8a8a90", B.beginPath(), B.arc(12, 2, 3, 0, t), B.fill(), B.fillStyle = "#c9a24f", B.beginPath(), B.arc(12, 2, 1.6, 0, t), B.fill()) : e.behavior;
      B.restore()
    }
  }

  function Gn(e) {
    const a = Math.atan2(Ua.y - e.y, Ua.x - e.x);
    B.save(), B.translate(e.x, e.y), B.rotate(a), B.strokeStyle = e.pal.uni, B.lineWidth = 3.6, B.lineCap = "round";
    const l = 1.2 * Math.sin(14 * tl);
    B.beginPath(), B.moveTo(2, -6), B.lineTo(13, -5 + l), B.stroke(), B.beginPath(), B.moveTo(2, 6), B.lineTo(13, 5 - l), B.stroke(), B.fillStyle = e.pal.skin, B.beginPath(), B.arc(13.5, -5 + l, 2.4, 0, t), B.fill(), B.beginPath(), B.arc(13.5, 5 - l, 2.4, 0, t), B.fill(), B.restore()
  }

  function Vn(e) {
    B.save(), B.translate(e.x, e.y), B.rotate(e.ang), B.rotate(.42 * Math.sin(3.2 * tl)), B.strokeStyle = e.pal.uni, B.lineWidth = 3.6, B.lineCap = "round", B.beginPath(), B.moveTo(1, -5), B.lineTo(10, -11), B.stroke(), B.fillStyle = "#f2efe6", B.beginPath(), B.arc(11, -12, 2.4, 0, t), B.fill(), B.restore()
  }

  function Nn(e) {
    const a = Math.min(1, e.chatT || 0);
    B.save(), B.translate(e.x, e.y - 24 - 1.2 * Math.sin(5 * tl)), B.globalAlpha = .9 * a, B.fillStyle = "rgba(255,255,255,.92)", f(B, -9, -6, 18, 12, 5), B.fill(), B.strokeStyle = "rgba(0,0,0,.35)", B.lineWidth = 1, f(B, -9, -6, 18, 12, 5), B.stroke();
    const l = Math.floor(3 * tl) % 3;
    B.fillStyle = "#2a2a30";
    for (let e = 0; e < 3; e++) B.globalAlpha = a * (e === l ? .95 : .4), B.beginPath(), B.arc(4.5 * e - 4.5, 0, 1.6, 0, t), B.fill();
    B.restore(), B.globalAlpha = 1
  }

  function $n(e) {
    if (Ua.dead) return;
    if (!ga(e.x, e.y, Ua.x, Ua.y, !0) || !sameSpace(e.x, e.y, Ua.x, Ua.y)) return;
    const a = l(e.taserAim / 1, 0, 1),
      o = e.x + 16 * Math.cos(e.ang),
      n = e.y + 16 * Math.sin(e.ang);
    B.save(), B.globalAlpha = .22 + .55 * a, B.strokeStyle = "#ffd23c", B.lineWidth = 1.3, B.setLineDash([5, 4]), B.beginPath(), B.moveTo(o, n), B.lineTo(Ua.x, Ua.y), B.stroke(), B.setLineDash([]), B.globalAlpha = .55 + .4 * a, B.strokeStyle = a > .8 ? "#ff5a3c" : "#ffd23c", B.lineWidth = 1.5;
    const i = 11 - 4 * a;
    B.beginPath(), B.arc(Ua.x, Ua.y, i, 0, t), B.stroke(), B.beginPath(), B.moveTo(Ua.x - i - 5, Ua.y), B.lineTo(Ua.x - i + 1, Ua.y), B.moveTo(Ua.x + i - 1, Ua.y), B.lineTo(Ua.x + i + 5, Ua.y), B.moveTo(Ua.x, Ua.y - i - 5), B.lineTo(Ua.x, Ua.y - i + 1), B.moveTo(Ua.x, Ua.y + i - 1), B.lineTo(Ua.x, Ua.y + i + 5), B.stroke(), B.restore()
  }
  Cn.width = 200, Cn.height = 158,
    function() {
      const e = Cn.getContext("2d"),
        a = 200 / j,
        l = 158 / G;
      e.fillStyle = "#cfcdbf", e.fillRect(0, 0, 200, 158);
      // [v48] 미니맵 바닥도 새 블록 목록을 그대로 쓴다.
      for (const blk48 of CITY48.blocks) {
        e.fillStyle = CITY48.groundCol(blk48.use);
        e.fillRect(blk48.x * a, blk48.y * l, Math.max(.7, blk48.w * a), Math.max(.7, blk48.h * l));
      }
      e.fillStyle = "#8f8d86";
      for (const t of tt) e.fillRect(t.x * a, t.y * l, Math.max(1, t.w * a), Math.max(1, t.h * l));
      // [v48] 미니맵에도 주차장·공원 산책로·광장을 표시
      e.fillStyle = "#b8b4a8";
      for (const p of CITY48.parkingLots) e.fillRect(p.x * a, p.y * l, Math.max(1, p.w * a), Math.max(1, p.h * l));
      e.fillStyle = "#e2ddcf";
      for (const p of CITY48.parkPaths) e.fillRect(p.x * a, p.y * l, Math.max(1, p.w * a), Math.max(1, p.h * l));
      for (const c of CITY48.plazaCircles) {
        e.beginPath(), e.arc(c.x * a, c.y * l, Math.max(.8, c.r * a), 0, 6.2832), e.fill();
      }
      // [v41d] 강 남쪽은 초지 — 미니맵에서도 도로/건물을 덮는다.
      e.fillStyle = "#b3c095", e.fillRect(0, 4205 * l, 200, Math.max(1, 158 - 4205 * l));
      // [v48] 남안 순환도로
      e.fillStyle = "#8f8d86";
      for (const r of CITY48.southRoads) e.fillRect(r.x * a, r.y * l, Math.max(1, r.w * a), Math.max(1, r.h * l));
      // [v41] 미니맵 — 굴곡 강·수변·다리·새 교통지점
      {
        const poly = (pts, col) => {
          e.fillStyle = col, e.beginPath(), e.moveTo(pts[0][0] * a, pts[0][1] * l);
          for (let i = 1; i < pts.length; i++) e.lineTo(pts[i][0] * a, pts[i][1] * l);
          e.closePath(), e.fill();
        };
        poly(EXP.river.grass, "#7fa45a");
        poly(EXP.river.sand, "#cbb98a");
        poly(EXP.river.water, "#4a7a9a");
        e.fillStyle = "#8f8d86";
        for (const br of EXP.bridges) e.fillRect((br.x - br.w / 2) * a, br.y * l, br.w * a, Math.max(1, br.h * l));
        for (const rc of EXP.roundabouts) {
          const rx = rc.rx || rc.r, ry = rc.ry || rc.r;
          e.fillStyle = "#6e6e72", e.beginPath(), e.ellipse(rc.x * a, rc.y * l, Math.max(1.2, rx * a), Math.max(1.2, ry * l), 0, 0, 6.2832), e.fill();
          e.fillStyle = "#6f8f52", e.beginPath(), e.ellipse(rc.x * a, rc.y * l, Math.max(.8, rx * .44 * a), Math.max(.8, ry * .44 * l), 0, 0, 6.2832), e.fill()
        }
        for (const p of EXP.plazas) {
          e.fillStyle = "#d8d4c8", e.beginPath(), e.arc(p.x * a, p.y * l, Math.max(.8, p.r * a), 0, 6.2832), e.fill();
        }
      }
      e.fillStyle = "#5a86a8", e.beginPath(), e.ellipse(xt * a, gt * l, pt * a, ut * l, 0, 0, t), e.fill();
      for (const t of it) e.fillStyle = "police" === t.type ? "#3a5a9a" : "hospital" === t.type ? "#e4e8ea" : "bank" === t.type ? "#b09a4a" : t.enter ? "#6f6d78" : "#aca69a", e.fillRect(t.x * a, t.y * l, Math.max(1.4, t.w * a), Math.max(1.4, t.h * l)), t.enter && (e.strokeStyle = "rgba(0,0,0,.55)", e.lineWidth = .6, e.strokeRect(t.x * a, t.y * l, Math.max(1.4, t.w * a), Math.max(1.4, t.h * l)))
    }();
  let _n = 1;

  function Un(f) {
    isFinite(Ua.x) && isFinite(Ua.y) || (Ua.x = 2700, Ua.y = 1854, Ua.vx = Ua.vy = 0, Za.x = Ua.x, Za.y = Ua.y), // [v21] 경로 탐색 예산 상향 — 도주 중인 직원·환자가 예산 고갈로 직진 폴백(벽에 막힘)에 빠지는 것을 줄인다
          // [v27b] 예산 상향 72/48→110/84 — 다수 경찰 출동 시 예산 고갈로 직진 폴백(벽 비끼기)이
          // 발생하지 않도록. 1프레임당 A* 비용은 이진 힙으로 낮아 실패 유예와 병행해도 안전
          ce = 110, he = 84, V28t += f, V28t > 10 && (V28t = 0, (V28n.stand || V28n.rescue) && window.__sandboxDebug && console.log("[v28] 대기=" + V28n.stand + " 구출=" + V28n.rescue + " 병합=" + V28n.merged)), navT -= f, navT <= 0 && (navT = 2.5, buildNav(), buildNavComp()),
      function(t) {
        if (function(t) {
            void 0 !== Ua.holT && Ua.holT >= 0 && (Ua.holT += t, Ua.holT >= .2 && (Ua.slot = Ua.nextSlot, Ua.nextSlot = -1, Ua.holT = -1, Ua.drawT = 0, Ua.drawSfx = !1, L.door(), Rl())), Ua.drawT < 1 && (void 0 === Ua.holT || Ua.holT < 0) && (Ua.drawT = Math.min(1, Ua.drawT + t / .34), !Ua.drawSfx && Ua.drawT > .45 && (Ua.drawSfx = !0, L.tink(0, .28)))
          }(t), Ua.sinceShot += t, Ua.hurtT = Math.max(0, Ua.hurtT - t), Ua.graceT = Math.max(0, (Ua.graceT || 0) - t), Ua.bubbleT > 0 && (Ua.bubbleT -= t), Ua.taserT = Math.max(0, (Ua.taserT || 0) - t), Ua.dead) return Ua.deadT += t, Al(null), void(Ua.deadT > 2.6 && function() {
          // [v38] 사망 치료비를 체포 벌금과 동일 규칙으로 통일 — 기존엔 고정 ₩1만이라
          // 소지금 3.3만 이상이면 '체포(30%)보다 죽는 게 이득'인 역전이 생겼다.
          // 이제 양쪽 모두 max(₩10,000, 소지금 30%)라 사망이 체포보다 절대 싸지 않다.
          const fee38 = Math.min(Ua.money, Math.max(1e4, Math.round(.3 * Ua.money)));
          Ua.dead = !1, Ua.hp = Ua.maxHp, Ua.st = 100, Ua.exhaust = !1, Ua.money = Math.max(0, Ua.money - fee38), go.level = 0, go.sinceCrime = 99, go.sinceSeen = 99, go.pend = null, go.tipT = 0;
          calmCivilians();
          for (let t = C.length - 1; t >= 0; t--) C.splice(t, 1);
          spawnStationCops(),
          // [v15] 부활 직후 재체포 방지: 주먹 전환 + 유예 시간
          Ua.slot = 0, Ua.nextSlot = -1, Ua.holT = -1, Ua.drawT = 1, Ua.fslot = -1, Ua.graceT = 6;
          shopRobPend = null, shopRobCd = 0, Ua.prevStore = null, FD.length = 0;
          for (const t of A) "police" === t.kind && t.mission && (t.mission = null, t.sirenOn = !1);
          Ua.veh && (Ua.veh.driver = null, Ua.veh = null, L.engineStop()), Ua.sitting = null, Ua.robT = -1, xl.classList.remove("on"), L.alarmStop(), Ua.x = Ct.x + Ct.w / 2 + e(-16, 16), Ua.y = Ct.y + Ct.h + 36, Ua.vx = Ua.vy = 0, Ua.reload = -1, Ua.punchT = Ua.swingT = -1, Ua.drawT = 1, Ua.holT = -1, Ua.guard = !1, Ua.taserT = 0, Ua.aiming = !1, ko = 0, wo = 0, po = 0, Io = 0, Ku = -9, ul.classList.remove("on"), window.deathGate38 = 0, Za.x = Ua.x, Za.y = Ua.y, kl(), Rl()
        }());
        if (Ua.bookT > 0) return Ua.bookT -= t, Al(null), void(Ua.bookT <= 0 && function() {
          Ua.bookT = 0, ml.classList.remove("on");
          const t = At.doorRect;
          Ua.x = t.x + t.w / 2 + e(-6, 6), Ua.y = At.y + At.h - At.T - 26, Ua.vx = Ua.vy = 0, Ua.hp = Math.max(Ua.hp, .5 * Ua.maxHp), Ua.st = 100, Ua.exhaust = !1, Ua.taserT = 0, Ua.aiming = !1, Ua.guard = !1, ko = 0, wo = 0, po = 0, Ao = 0, Wo = 0, Io = 0, Ku = -9, Ua.graceT = 6, Ua.slot = 0, Ua.nextSlot = -1, Ua.holT = -1, Ua.drawT = 1, Ua.fslot = -1, shopRobPend = null, shopRobCd = 0, Ua.prevStore = null, FD.length = 0, Rl(), Ua.veh && (Ua.veh.driver = null, Ua.veh = null, L.engineStop()), Ua.sitting = null, Za.x = Ua.x, Za.y = Ua.y, Ml("석방됐다 — 경찰서 문을 열고 나가자"), L.door()
        }());
        if (Xa.wx = Za.x + Za.kx + (Xa.x - H / 2) / _n, Xa.wy = Za.y + Za.ky + (Xa.y - z / 2) / _n, Ua.veh) {
          const e = Ua.veh;
          return Ua.x = e.x, Ua.y = e.y, Ua.ang = e.ang, Ua.weap = El(), L.engineUpdate(e.v), ll && (ll = !1, hn()), Al(Ua.dead ? null : "하차"), Ua.st = Math.min(100, Ua.st + 10 * t), void Tl()
        }
        // [v18] 조이스틱 이동 중에는 별도 조준(우클릭/Z/화면 홀드)이 없을 때 진행 방향을 바라본다
        if (MB.id >= 0 && !Xa.rdown && !Ua.kbAim) {
          const jm = Math.hypot(MB.mx, MB.my);
          jm > .18 && (Xa.wx = Ua.x + 160 * Math.cos(Math.atan2(MB.my, MB.mx)), Xa.wy = Ua.y + 160 * Math.sin(Math.atan2(MB.my, MB.mx)))
        }
        let s = Math.atan2(Xa.wy - Ua.y, Xa.wx - Ua.x);
        // [v21] 조준 기능(우클릭/Z) 폐지 — 화면은 항상 마우스를 따라 바라본다
        if (Ua.kbAim = !1, Ua.kbPrev = !1, Ua.ang += r(Ua.ang, s) * i(34, t), Ua.sinceShot += 0, Ua.guard = !!((Xa.rdown || Ya.KeyZ) && "fists" === El() && !Ua.dead && !Ua.sitting && Ua.robT < 0 && Ua.punchT < 0 && Ua.taserT <= 0 && Ua.drawT >= 1 && (void 0 === Ua.holT || Ua.holT < 0) && Ua.reload < 0 && Ua.st > 4), Ua.guard && (Ua.st = Math.max(0, Ua.st - 5 / (Ua.staEff || 1) * t)), // [v21] 총을 들고(뽑아 놓고) 있으면 그것이 곧 조준 자세 — 총구 방향이 조준선
            Ua.aiming = "gun" === (_a[El()] || {}).kind && !Ua.dead && !Ua.sitting && Ua.robT < 0 && Ua.drawT >= 1 && (void 0 === Ua.holT || Ua.holT < 0) && Ua.reload < 0 && Ua.punchT < 0 && Ua.swingT < 0 && Ua.taserT <= 0, Ua.aiming && function() {
            if (!Ua.aiming || Ua.dead) return !1;
            const t = Hl();
            for (const e of C) {
              if (e.dead) continue;
              const a = e.x - Ua.x,
                l = e.y - Ua.y,
                f = Math.hypot(a, l);
              // [v15] 경찰이 등 뒤를 돌려본 상태면 겨눠도 반응하지 않는다
              if (f > 70 && Math.abs(r(e.ang, Math.atan2(l, a))) > 2) continue;
              // [v29] 겨눔 인정 ±9°→±26°·640→720px — ±9°는 실제 조준에서 즉시 깨져
              // '총 겨눈 경찰이 곤봉 들고 옆으로 접근'하는 부자연스러움의 직접 원인이었다
              // [v30.4] sameSpace 제거 — ga()가 벽·닫힌 문을 정확히 막으므로 열린 문 너머
              // 겨눔도 인정한다. 기존엔 가게 안쪽에서 경찰을 겨눠도 ko가 안 켜져
              // 경찰 전체가 '무장 위협 3단계' 판정을 받지 못했다.
              // [v36] 겨눔 인정 콘 ±26°→±35° — strafe 흔들림에 콘이 자주 깨져 ko가 끊기면
              // 독트린이 '비위협 무장'으로 후퇴한다. 지속도 1.4→2초.
              if (!(f > 720) && !(Math.abs(r(t, Math.atan2(l, a))) > .6) && ga(Ua.x, Ua.y, e.x, e.y, !0)) return !0
            }
            return !1
          // [v29] ko 지속 1→1.4초 — 마우스 흔들림으로 독트린이 뒤집히지 않게. 중계 토스트는 제거
}()) ko = 2, So <= 0 && (So = 7);
        else if (Ua.aiming) {
          const t = function() {
            if (!Ua.aiming || Ua.dead) return null;
            const t = Hl();
            let e = null,
              a = 640;
            for (const l of R) {
              if (l.dead) continue;
              const o = l.x - Ua.x,
                n = l.y - Ua.y,
                i = Math.hypot(o, n);
              // [v15] 상대의 등 뒤에서 겨누면 알아차리지 못한다 (근접 제외)
              if (i > 70 && Math.abs(r(l.ang, Math.atan2(Ua.y - l.y, Ua.x - l.x))) > 2) continue;
              // [v30.4] sameSpace 제거 — 열린 문 너머 시민 겨눔도 위협(Ao)으로 인정
              i > a || Math.abs(r(t, Math.atan2(n, o))) > .18 || ga(Ua.x, Ua.y, l.x, l.y, !0) && (a = i, e = l)
            }
            return e
          }();
          t && (Ao = 2.2, So <= 0 && (So = 6, vo(.12, Ua.x, Ua.y)), (!t.threatenedAt || tl - t.threatenedAt > 4) && (t.threatenedAt = tl, Math.random() < .4 ? (t.state = "freeze", t.freezeT = e(1.2, 2.6), t.path = null, Ea(t, ["손 들었어요! 손!", "죽이진 마세요!", "히익—"][a(0, 2)], "#f2f2ee")) : (Ql(t, Ua.x, Ua.y, "flee", .15, !0), Ea(t, ["총?! 살려줘!", "광판인데?! 도망쳐!"][a(0, 1)], "#f2f2ee"))))
        }
        const f = Xa.down || Ua.sinceShot < .9 || Ua.aiming,
          c = void 0 !== Ua.holT && Ua.holT >= 0 ? .3 : Ua.reload >= 0 ? .55 : Ua.drawT < 1 ? o(.4, f ? 1 : .52, n(Ua.drawT)) : f ? 1 : .45;
        Ua.ext += (c - Ua.ext) * i(f ? 22 : 5, t), Ua.tKick *= Math.exp(-12 * t), Ua.tAng += r(Ua.tAng, Ua.ang + o(.2, .34, Ua.ext) + Ua.tKick) * i(13, t);
        const h = r(Ua.fAng, Ua.ang + .18);
        Ua.fAng += h * i(7 + 20 * n((Math.abs(h) - .45) / .5), t);
        let y = (Ya.KeyD ? 1 : 0) - (Ya.KeyA ? 1 : 0) + MB.mx,
          d = (Ya.KeyS ? 1 : 0) - (Ya.KeyW ? 1 : 0) + MB.my;
        Ua.kbAim || (y += (Ya.ArrowRight ? 1 : 0) - (Ya.ArrowLeft ? 1 : 0), d += (Ya.ArrowDown ? 1 : 0) - (Ya.ArrowUp ? 1 : 0));
        const g = 0 !== y || 0 !== d,
          p = g && !Ua.sitting && Ua.robT < 0;
        // [v18] 아날로그 조이스틱 입력 — 벡터 크기를 1로 제한 (키보드 대각선 보정 포함)
        {
          const mg = Math.hypot(y, d);
          mg > 1 && (y /= mg, d /= mg)
        }
        const b = ((Ya.ShiftLeft || Ya.ShiftRight) || MB.id >= 0 && Math.hypot(MB.mx, MB.my) > .96) && p && !mt(Ua.x, Ua.y, -2);
        let m = !1;
        (Ua.sitting || Ua.robT >= 0) && (y = d = 0), b && !Ua.exhaust && Ua.st > 0 ? (m = !0, Ua.st -= 22 / (Ua.staEff || 1) * t, Ua.st <= 0 && (Ua.st = 0, Ua.exhaust = !0)) : (Ua.st = Math.min(100, Ua.st + (Ua.sitting ? 30 : p ? 13 : 22) * t), Ua.exhaust && Ua.st > 28 && (Ua.exhaust = !1));
        const v = mt(Ua.x, Ua.y, -2);
        // [v27] 플레이어 부상 — 출혈 데칼 + 저체력 이동 감속/절뚝거림
        woundTick(Ua, t);
        scentTick30(t);
        Ua.swim = v;
        const M = C.reduce((t, e) => t + (e.grabbing && !e.dead ? 1 : 0), 0),
          k = (m ? 212 : 150) * (1 - .22 * Math.min(1, Ua.rec)) * (Ua.reload >= 0 ? .88 : 1) * (v ? .4 : 1) * (Ua.guard ? .58 : 1) * (Ua.aiming ? .62 : 1) * (Ua.taserT > 0 ? .15 : 1) * (M > 0 ? .42 : 1) * (Ua._im || 1) * (Ua.stunT > 0 ? .12 : 1) * (Ua.jack ? 0 : 1) * (Ua.grab ? .55 : 1) * (Ua.drag ? .6 : 1) * (Ua.gear && Ua.gear.sneakers ? 1.16 : 1),
          w = i(p ? 13 : 11, t);
        const _px = Ua.x, _py = Ua.y;
        Ua.vx += (y * k - Ua.vx) * w, Ua.vy += (d * k - Ua.vy) * w, Ua.x += Ua.vx * t, Ua.y += Ua.vy * t, ha(Ua, 13 * $a, 0), Ua.swim && (Ua.vx *= Math.exp(-1.8 * t), Ua.vy *= Math.exp(-1.8 * t), Math.hypot(Ua.vx, Ua.vy) > 30 && (Math.random() < 6 * t && ba(Ua.x, Ua.y, "rgba(235,245,255,.55)", 2, 13, .6), Math.random() < 10 * t && T.push({
          x: Ua.x + e(-6, 6),
          y: Ua.y + e(-6, 6),
          vx: e(-20, 20),
          vy: e(-30, -6),
          life: .5,
          max: .5
        })));
        // [v44] 플레이어 제자리걸음 방지 — 실제 이동량 기준 애니메이션/발소리
        const _mvNow = Math.min(420, Math.hypot(Ua.x - _px, Ua.y - _py) / (t > 1e-4 ? t : 1e-4));
        Ua.mvSpd = void 0 === Ua.mvSpd ? _mvNow : Ua.mvSpd + (_mvNow - Ua.mvSpd) * Math.min(1, 14 * t);
        const S = void 0 !== Ua.mvSpd ? Ua.mvSpd : Math.hypot(Ua.vx, Ua.vy);
        Ua.phase += S * t * (m ? .056 : .048) * (Ua._im && Ua._im < 1 ? .74 : 1);
        const P = Math.floor(Ua.phase / Math.PI);
        if (P !== Ua.stepIdx && (Ua.stepIdx = P, S > 70 && !Ua.swim && L.step(l(S / 272, .2, 1) * (m ? .5 : .35))), Ua.sitting && g) {
          const t = Ua.sitting;
          Ua.sitting = null, t.occ === Ua && (t.occ = null), t.bed ? (Ua.x = t.x + t.w / 2, Ua.y = t.y + t.h + 12, Ua.bedLieT = 0) : (Ua.x = t.x + t.w / 2 + 26 * Math.cos(t.face), Ua.y = t.y + t.h / 2 + 26 * Math.sin(t.face)), ha(Ua, 9, 0)
        }
        Ua.sitting && Ua.sitting.bed && !Ua.dead && (Ua.bedLieT = (Ua.bedLieT || 0) + t, Ua.hp < Ua.maxHp && (Ua.hp = Math.min(Ua.maxHp, Ua.hp + 3.2 * t), Tl())), Ua.talkWith && (g || Ua.veh || Ua.talkWith.dead || (Ua.talkWith.talkT || 0) <= 0) && (Ua.talkWith.dead || (Ua.talkWith.talkT = 0), Ua.talkWith = null), shopRobCd > 0 && (shopRobCd -= t), shopRobPend && !Ua.dead && (shopRobPend.t -= t, shopRobPend.t <= 0 && (function(p30) {
  // [v30] 현금 수령 — 직원이 내민 돈을 받는다. 지폐가 플레이어에게 날아온다.
  if (p30.staff && !p30.staff.dead) {
    for (let bi = 0; bi < 12; bi++) {
      const an30 = Math.atan2(Ua.y - p30.staff.y, Ua.x - p30.staff.x) + e(-.5, .5), sp30 = e(120, 300);
      x.push({ x: p30.staff.x + Math.cos(an30) * 12, y: p30.staff.y + Math.sin(an30) * 12, vx: Math.cos(an30) * sp30, vy: Math.sin(an30) * sp30, life: e(.14, .3), max: .3, drag: 3.4, len: 2.6, w: 1.4, col: "#5fae6a" })
    }
  }
  clearPayAnims30()
}(shopRobPend), Ua.money += shopRobPend.amount, kl(), L.cash(), L.register(), ma(Ua.x, Ua.y - 20, "+₩" + fmt(shopRobPend.amount), "#3a7a44", 13), Ml("₩" + fmt(shopRobPend.amount) + " 손에 넣었다! — 경고: 신고되기 전에 움직여라"), shopRobPend = null)), Ua.robT >= 0 && (p || Xa.down ? (jl(), Ml("강도를 포기했다")) : (Ua.robT += t, gl.style.width = l(Ua.robT / 3.2 * 100, 0, 100) + "%", Ua.robT >= 3.2 && (jl(), Ua.money += 6e5, kl(), ql = 150, vo(2.4, Ua.x, Ua.y), Ml("₩600,000 획득! 경찰이 온다!"), L.register()))), Ua.cool = Math.max(0, Ua.cool - t), ql > 0 && (ql -= t), Ua.reload >= 0 && function(t) {
          Ua.reload += t;
          const a = Ua.reload,
            l = El(),
            n = _a[l];
          if (!Ua.magOut && a > .18) {
            Ua.magOut = !0, Ua.ammo[l].res += Ua.ammo[l].mag, Ua.ammo[l].mag = 0;
            const t = Hl(),
              a = Math.cos(t),
              n = Math.sin(t),
              i = (o(17, 30, Ua.ext) - 3) * $a;
            u.push({
              kind: "mag",
              x: Ua.x + a * i,
              y: Ua.y + n * i,
              z: 8,
              vx: -n * e(-40, 60) + a * e(-30, 20) + .5 * Ua.vx,
              vy: a * e(-40, 60) + n * e(-30, 20) + .5 * Ua.vy,
              vz: e(40, 90),
              rot: t,
              vr: e(-8, 8),
              b: 0,
              rest: !1
            }), L.mag("out"), Rl()
          }
          if (!Ua.magIn && a > .62 * Ua.reloadT && (Ua.magIn = !0, L.mag("in"), Ja = Math.min(.9, Ja + .12)), !Ua.slideRel && a > .78 * Ua.reloadT && (Ua.slideRel = !0, L.mag("slide"), Ja = Math.min(.9, Ja + .1)), a >= Ua.reloadT) {
            const t = Ua.ammo[l],
              e = Math.min(n.mag - t.mag, t.res);
            t.mag += e, t.res -= e, Ua.reload = -1, Ua.slideLock = !1, Rl()
          }
        }(t);
        const W = El();
        Ua.weap = W, (Xa.down || Ya.Space) && !Ua.guard && Ua.taserT <= 0 && Ua.cool <= 0 && Ua.drawT >= 1 && (void 0 === Ua.holT || Ua.holT < 0) && !Ua.sitting && Ua.robT < 0 && !Ua.jack && Ua.stunT <= 0 && function() {
          // [v15] 음식을 들고 있으면 좌클릭 = 던지기
          if (Ua.fslot >= 0 && Ua.foods[Ua.fslot]) return void throwFood();
          const t = El(),
            a = _a[t];
          // [v30.1] 슬롯이 비었거나(El()===undefined) 알 수 없는 아이템이면 무시 — 기존엔 여기서 TypeError로 루프 전체가 깨졌다
          if (!t || !a) return;
          "gun" === a.kind ? Ua.ammo[t].mag > 0 ? Ua.ext > .7 && Ua.drawT >= 1 && function() {
            const t = El(),
              a = _a[t],
              l = Ua.ammo[t];
            // [v33] 인질 처형 사격 — 붙잡은 사람에게는 탄환을 날리지 않고 밀착 명중 처리
            // 한다(총구가 이미 몸에 붙어 있다). 총구가 대상 머리 옆으로 스냅되는 처형 모션.
            const hg33 = (Ua.drag && Ua.drag.p && !Ua.drag.p.dead ? Ua.drag.p : null) || (Ua.grab && Ua.grab.tgt && !Ua.grab.tgt.dead ? Ua.grab.tgt : null);
            let o = Hl();
            if (hg33) {
              Ua.ang = Math.atan2(hg33.y - Ua.y, hg33.x - Ua.x), o = Hl();
              Na(hg33, a.dmg * 1.5, Ua.ang, "player", 1), L.shot()
            } else ua("player", t, Ua.x, Ua.y, o);
            l.mag--, Ua.cool = a.rate, Ua.sinceShot = 0, "pistol" === t && (Ua.slide = 1, Ua.slideLock = 0 === l.mag), Ua.rec = Math.min(1.3, Ua.rec + ("shotgun" === t ? 1.4 : "smg" === t ? .55 : 1)), Ua.bloom = Math.min(.13, Ua.bloom + ("shotgun" === t ? .06 : "smg" === t ? .02 : .028) * (Ua.aiming ? .6 : 1)), Ua.kick += .12 * (Math.random() - .45), Ua.tKick += .02 + e(-.035, .035), Ja = Math.min(.9, Ja + ("shotgun" === t ? .55 : .3)), Za.kx -= 8 * Math.cos(o), Za.ky -= 8 * Math.sin(o), xg(Ua.x, Ua.y, 540), witnessAtrocity(Ua.x, Ua.y, .3, !0), Rl()
          }() : Xa.dryHeld || (Xa.dryHeld = !0, L.dry(), zl()) : "throw" === a.kind ? Ua.gCharge || (Ua.ammo[t].res > 0 ? (Ua.gCharge = { ph: "pin", t: 0, id: t }, L.mag("out")) : Xa.dryHeld || (Xa.dryHeld = !0, L.dry(), zl())) : "fists" === t ? Ua.punchT < 0 && (Ua.punchT = 0, Ua.punchHit = !1, Ua.punchAlt = !Ua.punchAlt, Ua.cool = a.rate) : Ua.swingT < 0 && (Ua.swingT = 0, Ua.swingHit = !1, Ua.swingDir *= -1, Ua.cool = a.rate, L.swing())
        }(), Ua.punchT >= 0 && (Ua.punchT += t / .3, !Ua.punchHit && Ua.punchT > .42 && (Ua.punchHit = !0, Pa(Ua, _a.fists, s)), Ua.punchT >= 1 && (Ua.punchT = -1)), Ua.swingT >= 0 && (Ua.swingT += t / .32, !Ua.swingHit && Ua.swingT > .38 && (Ua.swingHit = !0, Pa(Ua, _a[W], s)), Ua.swingT >= 1.5 && (Ua.swingT = -1)), Ua.rec *= Math.exp(-15 * t), Ua.kick *= Math.exp(-13 * t), Ua.bloom = Math.max(0, Ua.bloom - t * (Ua.aiming ? .34 : .22)), Ua.taserT > 0 && (Ja = Math.max(Ja, Math.min(.3, .14 * Ua.taserT)), Math.random() < 8 * t && x.push({
          x: Ua.x + e(-8, 8),
          y: Ua.y + e(-8, 8),
          vx: e(-140, 140),
          vy: e(-140, 140),
          life: e(.05, .12),
          max: .12,
          drag: 6,
          len: 1,
          w: 1.2,
          col: "#ffe97a"
        }));
        const I = Ua.slideLock ? .85 : 0;
        Ua.slide > I ? Ua.slide = Math.max(I, Ua.slide - 16 * t) : Ua.slide = I;
        const E = Kl();
        Al(E ? E.label : null), ll && (ll = !1, function(t) {
          if (t)
            if ("exit" !== t.type) {
              if ("stand" === t.type) {
                const t = Ua.sitting;
                return Ua.sitting = null, t && (t.occ === Ua && (t.occ = null), t.bed ? (Ua.x = t.x + t.w / 2, Ua.y = t.y + t.h + 12) : (Ua.x = t.x + t.w / 2 + 26 * Math.cos(t.face), Ua.y = t.y + t.h / 2 + 26 * Math.sin(t.face)), Ua.bedLieT = 0), Ua.vx = Ua.vy = 0, void L.door()
              }
              if (!(Ua.veh || Ua.sitting || Ua.robT >= 0))
                if ("veh" === t.type) {
                  (a = t.v);
                  const rideP = "P" === t.seat && (a.ai || a.driver && "player" !== a.driver || void 0 !== a.busLeg);
                  // [v30] 동승 — 운전자를 그대로 두고 오른쪽 좌석에 탄다(차 뺏기 아님)
                  if (!rideP) a.ai && (a.ai = null, a.parked = !0, Ra(Gl(a.x + e(-34, 34), a.y + e(-34, 34), "normal"), a.x, a.y), vo(.5, a.x, a.y), Ml("차를 뺏었다! (절도)")), "police" !== a.kind || a.stolen || (a.stolen = !0, vo(.8, a.x, a.y), Ml("경찰차 탈취!")), a.driver = "player";
                  Ua.veh = a, Ua.vehSeat = rideP ? "P" : "D", Ua.sitting = null, a.riderCol = Ua.pal.uni, a.riderSkin = Ua.pal.skin, a.riderHair = Ua.pal.hair, L.door(), rideP || L.engineStart(), rideP && Ml("동승했다 — 운전자가 목적지까지 데워다 준다. E로 내린다")
                } else if ("jack" === t.type) {
                  (a = t.v);
                  if (Ua.dead || Ua.veh || Ua.sitting) ;
                  else if (a.jackCd > 0) Ml("이 차는 아직 다시 뺏을 수 없다");
                  else {
                    a.ai && (a.jackHold = !0);
                    a.jack = { p: .34, ph: "open", t: 0 }, Ua.jack = { car: a, p: .34 }, Ua.aiming = !1,
                    vo("police" === a.kind ? .9 : .45, a.x, a.y, !0), L.door(),
                    Ml("운전석 문을 잡아 당긴다 — E 연타로 버텨라!")
                  }
                } else if ("jackPush" === t.type) Ua.jack && (Ua.jack.p = Math.min(1, Ua.jack.p + .085), L.thud(0, .4));
                else if ("door" === t.type) t.d.openT = t.d.openT > 0 ? 0 : 1, t.d.autoT = t.d.openT > 0 ? 1.2 : 0, L.door(), Ml(t.d.openT > 0 ? "문을 열어 고정했다" : "문을 닫았다");
              else if ("sit" === t.type) {
                const e = t.p,
                  a = e.x + e.w / 2,
                  l = e.y + e.h / 2;
                Ua.sitting = e, e.occ = Ua, Ua.x = a, Ua.y = l, Ua.ang = e.face, Ua.tAng = e.face, Ua.fAng = e.face, Ua.vx = Ua.vy = 0, L.door(), e.bed && (Ua.bedLieT = 0, Ml("누워서 휴식 중 — 체력이 조금씩 회복된다"))
              } else if ("stall" === t.type) {
                if (Ua.money < 4e3) return Ml("돈이 부족하다"), void L.dry();
                Ua.money -= 4e3, kl(), Ua.hp = Math.min(Ua.maxHp, Ua.hp + 20), L.eat(), Ml("떡볶이 한 입 — 체력 +20")
              } else if ("food" === t.type) {
                // [v15] 진열품 집기 → 인벤토리(음식 칸)에 넣는다
                if (Ua.foods.length >= 4) return Ml("더 이상 들 수 없다 (최대 4개)"), void L.dry();
                const fd = FOODS[t.f.id];
                t.f.taken = !0, t.f.respawnT = e(25, 45);
                const a = unpaidFoods().length > 0;
                Ua.foods.push({
                  id: t.f.id,
                  price: fd.price,
                  paid: !1,
                  noticed: a || function() {
                    // 직원이 지켜보고 있으면 훔치기 표식
                    for (const t of R)
                      if (!t.dead && ("staff" === t.behavior || "guard" === t.behavior)) return canSee(t, Ua.x, Ua.y, {
                        dist: 320,
                        thruDoor: !0
                      });
                    return !1
                  }()
                }), L.door(), Ml(fd.name + " 집었다 — 계산대에서 결제 (미결제 시 신고됨)"), Rl()
              } else if ("pay" === t.type) {
                // [v15] 계산대에서 미결제 음식 일괄 결제
                const e = unpaidTotal();
                if (e <= 0) return void Ml("계산할 물건이 없다");
                if (Ua.money < e) return Ml("돈이 부족하다 — ₩" + fmt(e)), void L.dry();
                Ua.money -= e, kl(), Ua.foods.forEach(t => t.paid = !0), L.register(), L.cash(), Ml("₩" + fmt(e) + " 결제 완료 — 감사합니다, 또 오세요"), Rl()
              } else if ("eatFood" === t.type) {
                // [v15] 들고 있던 음식 먹기
                const e = Ua.foods[Ua.fslot],
                  a = e && FOODS[e.id];
                a && (Ua.hp = Math.min(Ua.maxHp, Ua.hp + a.heal), Ua.st = Math.min(100, Ua.st + a.st), Ua.foods.splice(Ua.fslot, 1), Ua.fslot = -1, L.eat(), Ml(a.name + " 먹었다 — 체력 +" + a.heal), Tl(), Rl())
              } else if ("heal" === t.type) {
                if (Ua.hp >= Ua.maxHp) return void Ml("다친 곳이 없다");
                if (Ua.money < 3e3) return Ml("돈이 부족하다 — 치료비 ₩3,000"), void L.dry();
                Ua.money -= 3e3, kl(), Ua.hp = Ua.maxHp, Ua.st = 100, Ua.exhaust = !1, L.register(), Ml("치료 완료 — 병원을 이용해줘서 고마워요")
              } else if ("shopGuns" === t.type) openGunShop();
              else if ("trunk" === t.type) Ua.drag ? trunkAction30(t.v, "inbody", -1) : openTrunk30(t.v);
              else if ("dragP" === t.type) Ua.drag = { p: t.p }, t.p.reportT = void 0, Ml("끌고 간다 — E로 내려놓기, 트렁크에 넣기 가능");
              else if ("dragC" === t.type) Ua.drag = { c: t.c }, Ml("시체를 끌고 간다 — 시민에게 들키면 신고된다");
              else if ("dropDrag" === t.type) {
                // [v30.3] 놓아주기 — 붙잡은 사람은 선 채로 해방된다(경찰은 곧바로 재교전)
                Ua.drag = null;
                const rp30 = t.v;
                rp30 && !rp30.dead && ("cop" === rp30.kind ? (rp30.held30 = !1, rp30.downT = 0, rp30.state = "engage", rp30.atrocity = Math.max(rp30.atrocity || 0, 1), rp30.gunViol = Math.max(rp30.gunViol || 0, .6), rp30.reactT = Math.max(rp30.reactT || 0, .08)) : (rp30.held30 = !1, rp30.downT = 0, rp30.brave && Math.random() < .4 ? rp30.state = "brawl" : (rp30.state = "flee", rp30.threatByP = !0, rp30.reportT = Math.min(void 0 === rp30.reportT ? 99 : e(1, 2.5)), rp30.reported = !1)), Ml("놓아주었다"))
              }
              else if ("pet" === t.type) petCat30(t.v);
              else if ("shopMart45" === t.type) openMart45();
              else if ("train45" === t.type) train45(t.eq);
              else if ("fish45" === t.type) startFishing45();
              else if ("ignite45" === t.type) igniteGas45();
              else if ("refuel45" === t.type) refuelCar45(t.car);
              else if ("pickBall45" === t.type) pickupBall45(t.b);
              else if ("shoot45" === t.type) throwBall45(Ua.holdBall45);
              else if ("tip46" === t.type) tipBusker46(t.p);
              else if ("rob" === t.type) shopRob();
              else if ("talk" === t.type) Ml("(말 걸기 기능은 현재 꺼져 있다)");
              else if ("vault" === t.type) xn = !0, al = !0, gn = "", un.classList.remove("err"), un.textContent = " ", pn.classList.add("on"), L.door();
              else if ("sewerIn" === t.type) {
                const e = Jt.find(e => e.mx === t.m.x && e.my === t.m.y) || Jt[0];
                Ua.x = Yt.x + 150, Ua.y = e.y + 4, Ua.vx = Ua.vy = 0, Za.x = Ua.x, Za.y = Ua.y, L.door(), Ml("하수도에 숨었다 — 어둠 속이면 경찰도 못 찾는다")
              } else "sewerExit" === t.type && (Ua.x = t.e.mx, Ua.y = t.e.my, Ua.vx = Ua.vy = 0, Za.x = Ua.x, Za.y = Ua.y, L.door(), Ml("지상으로 올라왔다"))
            } else hn();
          var a
        }(E)), C.reduce((t, e) => t + (e.grabbing && !e.dead ? 1 : 0), 0) > 0 && !Ua.dead && Al("경찰에게 붙잡혔다! [이동키 연타] 저항 — 멈추면 구속된다", null), Ua.talkWith && Al(`대화 중 — ${Ua.talkWith.nm} (이동하면 끊긴다)`, null), Za.kx *= Math.exp(-12 * t), Za.ky *= Math.exp(-12 * t), v30Tick(t), Tl()
      }(f),
      function(o) {
        for (let n = R.length - 1; n >= 0; n--) {
          const f = R[n];
          if (f.dead) {
            R.splice(n, 1);
            continue
          }
          // [v27] 구급차 탑승 중(환자·대원) — 업데이트·렌더에서 제외, 차량 위치 동기화는 updateAmbulance가 한다
          if (f.inAmb) continue;
          // [v27] 들것에 부축된 환자 — 자체 AI 정지(직원 복귀·도주가 대원과 위치 다툼을 일으켜
          // 운반이 진행되지 않던 원인). 위치는 medTick이 대원에 동기시킨다.
          if (f.carriedBy) continue;
          // [v30.3] 붙잡혀 함께 이동 중인 사람 — 자체 AI를 멈춘다(위치·방향은 dragTick30이 유지)
          if (f.held30) { f.vx *= .8, f.vy *= .8, f.state = "stun", f.downT = 0; continue }
          if (f.bubbleT -= o, f.cool = Math.max(0, f.cool - o), f.repCd = Math.max(0, (f.repCd || 0) - o), // [v26] 신고 재진입 쿨다운 감소
          // [v44] 119 신고 연출 타이머 — 중상자 주변 시민이 잠시 휴대폰을 꺼내 신고한다
          f.medCallT = Math.max(0, (f.medCallT || 0) - o), f.medCallCd = Math.max(0, (f.medCallCd || 0) - o),
          // [v26] 신고 트리거 게이팅 — 기존엔 상황 종료·진정 유예와 무관하게 threatByP 시민이
          // reportT만 지나면 무조건 reporting 상태로 들었다. 상황이 끝난 뒤(수배 0·tipT 0)
          // 보고가 완료되면 Do()가 tipT=14를 다시 켜 상황이 스스로 재점화됐고,
          // 신고↔도주 무한 진동(플레이어 140px 내 접근 시 reporting이 도주로 깨진 뒤
          // 곧바로 reporting 재진입)의 원인이었다. 이제 (1)상황이 살아 있고 (2)진정 유예가 아니며
          // (3)재진입 쿨다운이 지났을 때만 신고 자세로 전환한다.
          f.threatByP && !f.reported && (go.level > 0 || go.tipT > 0) && !(f.calmT > 0) && !(f.repCd > 0) && void 0 !== f.reportT && "reporting" !== f.state && (f.reportT -= o, f.reportT <= 0 && (Zl(f), f.state = "reporting", f.repT = e(3.5, 5.5), f.path = null, f.partner = null)), f.px = f.x, f.py = f.y, f.downT > 0) {
            f.downT -= o, f.vx *= .8, f.vy *= .8, f.downT <= 0 && (f.state = "wander", Vl(f)), so(f, o);
            continue
          }
          if ((f.talkT || 0) > 0) {
            f.talkT -= o;
            const t = Ua.x - f.x,
              a = Ua.y - f.y,
              l = Math.hypot(t, a) || 1;
            f.ang += r(f.ang, Math.atan2(a, t)) * i(9, o), !f.sitting && l > 46 && !Ua.dead && !Ua.veh ? eo(f, Ua.x - t / l * 42, Ua.y - a / l * 42, 58, o, 0) : (f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o)), f.talkLineT -= o, f.talkLineT <= 0 && !Ua.dead && (f.talkLineT = e(1.3, 2.2), f.chatT = 1.3, Ia(f, f.talkFirst ? Fa(f, f.talkTopic) : Ka(f)), f.talkFirst = !1), f.talkT <= 0 && (f.talkT = 0, Ua.talkWith === f && (Ua.talkWith = null)), so(f, o);
            continue
          }
          // [v27] 구급대원 작업 틱 — 도주·기절·신고·저항 중이면 일반 시민 상태 기계가 대신 처리(자연 후퇴)
          if ("medic" === f.behavior && f.medWork && f.downT <= 0 && (f.talkT || 0) <= 0 && "flee" !== f.state && "stun" !== f.state && "reporting" !== f.state) medTick(f, o);
          // [v29] 재접촉 공포 — 도주가 끝나 배회로 돌아온 시민도 무장 플레이어/고수위 수배범을
          // 다시 보면 도주한다('탈출 후 눈 마주치면 가만히 서 있던' 현상 수정). 0.5s 스태거.
          if (f.seeT = (void 0 === f.seeT ? e(0, .5) : f.seeT) - o, f.seeT <= 0 && !Ua.dead && !Ua.veh && (f.seeT = e(.6, .95), (an.has(f.state) || "service" === f.state) && (Lo() || go.level >= 2.5) && "staff" !== f.behavior && "guard" !== f.behavior && !("medic" === f.behavior && f.medWork))) {
            const sd2 = Math.hypot(Ua.x - f.x, Ua.y - f.y);
            sd2 < 400 && (go.level >= 2.5 || sd2 < 330) && canSee(f, Ua.x, Ua.y, { dist: 400, fov: 1.7, close: 70 }) && (Ql(f, Ua.x, Ua.y, "flee", e(.4, .9), !0), Math.random() < .4 && Ea(f, ["총, 총이다!", "꺼져! 살려줘!", "저기 저 사람!"][a(0, 2)], "#f2f2ee"))
          }
          // [v44] 시민 이동속도 소폭 하향(사용자 요청: 과속 완화) — 기본 배회/도주 12% 감속.
          const h = "jogger" === f.behavior ? 116 : "skater" === f.behavior ? 124 : "cyclist" === f.behavior ? 154 : "phone" === f.behavior ? 44 : "drunk" === f.behavior ? 52 : f.speed * .88;
          switch (f.state) {
            case "wander":
              // [v27] 임무 중인 구급대원은 자율 배회하지 않는다 — 이동은 medTick(임무)이 전담
              if ("medic" === f.behavior && f.medWork) break;
              // [v29] 운동장 축구 학생은 경기 중 배회하지 않는다
              if ("soccer" === f.behavior) {
                soccer.on && soccer.t > 2 ? f.state = "soccer" : (f.behavior = "normal", Vl(f));
                break
              }
              if ("staff" === f.behavior || "vendor" === f.behavior) {
                ro(f, o);
                break
              }
              if ("guard" === f.behavior) {
                no(f, o);
                break
              }
              if ("fisher" === f.behavior) {
                f.state = "fish";
                break
              }
              if ("beggar" === f.behavior) {
                f.state = "beg";
                break
              }
              if ("cleaner" === f.behavior) {
                f.state = "sweep";
                break
              }
              if ("hangout" === f.behavior && f.hg) {
                f.state = "hangout";
                break
              }
              if ("thug" === f.behavior) {
                const t = f.home;
                if (t && Math.hypot(t.x - f.x, t.y - f.y) > 210 && (f.tx = t.x + e(-100, 100), f.ty = t.y + e(-100, 100), f.path = null), !Ua.dead && !Ua.veh && s(f.x, f.y, Ua.x, Ua.y) < 28900 && Math.random() < .3 * o) {
                  f.state = "mug", f.mugT = 0, f.chatT = 1.8;
                  break
                }
              }
              if ("commuter" === f.behavior) {
                if (!f.busStop) {
                  let t = null,
                    e = 1e12;
                  for (const a of Me) {
                    const l = s(f.x, f.y, a.wx, a.wy);
                    l < e && (e = l, t = a)
                  }
                  f.busStop = t
                }
                if (f.busStop) {
                  if (lo(f, f.busStop.wx, f.busStop.wy, .9 * h, o, .1)) {
                    f.state = "waitbus", f.waitT = e(12, 28), f.busFace = f.busStop.f, f.path = null;
                    break
                  }
                } else f.behavior = "normal", Vl(f);
                break
              }
              if ("diner" === f.behavior && !Ua.dead) {
                Ul(f) || Vl(f);
                break
              }
              // [v24] 환자는 병원 침대·병원 내부만 이용(Ul의 타 건물 의자 사용 배제) — Vl의 환자 분기로 처리
              if ("patient" === f.behavior && !Ua.dead) {
                Vl(f);
                break
              }
              if ("thief" === f.behavior && !Ua.dead && !Ua.veh && Ua.money >= 8e3 && s(f.x, f.y, Ua.x, Ua.y) < 176400 && Math.random() < .12 * o) {
                f.state = "stalk";
                break
              }
              if ("group" !== f.behavior || f.group && f.group.leader && !f.group.leader.dead && f.group.leader !== f || (f.behavior = "normal", Vl(f)), "group" === f.behavior && f.group && f.group.leader && f.group.leader !== f) {
                const t = f.group.leader;
                if (Math.hypot(t.x - f.x, t.y - f.y) < 50) {
                  let e = t.x + 30 * Math.cos(f.grpOff),
                    a = t.y + 30 * Math.sin(f.grpOff);
                  const n = ye(e, a);
                  oe[n[1] * te + n[0]] && (e = t.x, a = t.y);
                  const s = Math.hypot(e - f.x, a - f.y);
                  s < 14 ? (f.vx *= Math.exp(-6 * o), f.vy *= Math.exp(-6 * o), f.ang += r(f.ang, t.ang) * i(3, o)) : eo(f, e, a, 1.1 * h * l(s / 40, .2, 1), o, 0)
                } else lo(f, 40 * Math.round(t.x / 40), 40 * Math.round(t.y / 40), 1.15 * h, o) && (f.behavior = "normal", Vl(f))
              } else if ("musician" === f.behavior) f.vx *= Math.exp(-6 * o), f.vy *= Math.exp(-6 * o), f.noteT -= o, f.noteT <= 0 && (f.noteT = .38, M.push({
                x: f.x + e(-6, 6),
                y: f.y - 14,
                life: 1.3,
                ph: e(0, t)
              })), Math.random() < .05 * o && Ea(f, ["라라라~", "노래 신청 받습니다", "오늘 기분 최고!"][a(0, 2)], "#f2f2ee");
              else {
                const t = "drunk" === f.behavior ? .5 : "phone" === f.behavior ? .28 : "skater" === f.behavior ? .12 : 0;
                if (f.idleT > 0) {
                  f.idleT -= o, f.vx *= Math.exp(-7 * o), f.vy *= Math.exp(-7 * o), f.ang = f.idleBase + .6 * Math.sin(1.5 * (f.idleTot - f.idleT) + f.phase);
                  break
                }
                if (lo(f, f.tx, f.ty, h, o, t)) {
                  const t = Math.hypot(f.tx - f.x, f.ty - f.y) < 30;
                  Vl(f), t && yo[f.behavior] && Math.random() < .28 && (f.idleT = f.idleTot = e(.6, 1.7), f.idleBase = f.ang)
                }
                "drunk" === f.behavior && (f.drunkT -= o, f.drunkT <= 0 && (f.drunkT = e(7, 15), f.downT = 2.4, Ea(f, "Zzz...", "#f2f2ee"))), "phone" === f.behavior && Math.random() < .1 * o && Ea(f, ["...", "어어?!", "지금 어디?"][a(0, 2)], "#f2f2ee")
              }
              break;
            case "flee": {
              // [v29] 부축 중이었다면 환자를 내려놓고 도주
              if (f.helpP && f.helpP.carriedBy === f) {
                const qd = f.helpP;
                qd.carriedBy = null, qd.downT = Math.max(qd.downT, 1.4), qd.helpCd = e(15, 30), f.helpP = null, f.helpCd = e(20, 40)
              }
              // [v26] 위협 좌표 갱신은 '실제로 보고 있을 때'만 — 도주자가 시야가 끊긴 뒤에도
              // 플레이어의 실시간 좌표를 추적해 신고·재도주·전염으로 완전 추적이 이어지는
              // 소프트 전지 경로를 끊는다(경찰 무전과 동일한 원칙).
              f.fleeT -= o,
              // [v28] 도주자 위협 좌표 = '보거나 들을 때만' 실시간. 정면 시야(±103°)·뒤돌아
              // 봄(평균 1.2회/초)·매우 근접(<130px)이면 정확 갱신, 420px 내는 소리 모델
              // (대략 방향 + 흔들림), 그 밖엔 마지막 기억에 머문다 — 등 뒤 GPS(360° 추적) 제거.
              f.threatByP && f.threat && function() {
                const gd = Math.hypot(Ua.x - f.x, Ua.y - f.y);
                if (canSee(f, Ua.x, Ua.y, {
                    dist: 420,
                    fov: 1.8,
                    close: 80
                  }) || gd < 130 || Math.random() < 1.2 * o) f.threat.x = Ua.x, f.threat.y = Ua.y;
                else if (gd < 420) {
                  const hh = Math.min(1, 2.2 * o);
                  f.threat.x += (Ua.x - f.threat.x) * hh + e(-9, 9), f.threat.y += (Ua.y - f.threat.y) * hh + e(-9, 9)
                }
              }(), f.refleeT = (f.refleeT || 0) - o;
              const t = f.threat ? Math.hypot(f.threat.x - f.x, f.threat.y - f.y) : 1e9;
              if ((f.refleeT <= 0 || t < 140) && (f.refleeT = e(1, 1.6), f.threat && t < 420)) {
                const t = Math.atan2(f.y - f.threat.y, f.x - f.threat.x);
                // [v20] 재도주 지점도 건물 밖 우선 — 실내에서 도망 못 찾는 현상 제거
                const bl2 = buildingAt(f.x, f.y);
                if (bl2 && bl2.doorObj) {
                  const dp2 = doorPts(bl2);
                  dp2 && (f.tx = dp2.o.x, f.ty = dp2.o.y, f.path = null)
                } else {
                  let escOk = !1;
                  for (const e of [0, .7, -.7, 1.4, -1.4]) {
                    const a = l(f.x + 300 * Math.cos(t + e), 40, 3760),
                      o = l(f.y + 300 * Math.sin(t + e), 40, 2960),
                      n = ye(a, o);
                    if (!oe[n[1] * te + n[0]] && !buildingAt(a, o)) {
                      f.tx = a, f.ty = o, f.path = null, escOk = !0;
                      break
                    }
                  }
                  // [r9] 후보 전부 막혔으면 반대 방향 가장 가까운 자유 칸으로라도
                  if (!escOk) {
                    const gv = ye(f.x + 140 * Math.cos(t), f.y + 140 * Math.sin(t)),
                      fc = de(gv[0], gv[1], 5);
                    fc && (f.tx = fc[0] * Qt + 10, f.ty = fc[1] * Qt + 10, f.path = null)
                  }
                }
              }
              // [r9] 도주 지점에 도착했는데 위협이 250px 안에 있으면 멈추지 않고 재도주 —
              // 문 앞·구석에서 서성이며 비비던 현상 제거
              if (lo(f, f.tx, f.ty, (f.fleeSpd || 150) * .88, o, .12) || f.fleeT <= 0)
                // [v29] 도주 종료 후에도 위협이 가까우면 22%는 숨 돌리느라 얼어붙는다
                t < 250 && f.fleeT > 0 ? (f.refleeT = 0, f.fleeT = Math.max(f.fleeT, 2)) : t < 300 && Math.random() < .22 ? (f.state = "freeze", f.freezeT = e(1, 2.2), f.path = null) : (f.state = "wander", Vl(f));
              break
            }
            case "stun":
              // [v29] 부축 중 타격당함 — 환자 내려놓기
              if (f.helpP && f.helpP.carriedBy === f) {
                const qs = f.helpP;
                qs.carriedBy = null, qs.downT = Math.max(qs.downT, 1.4), qs.helpCd = e(15, 30), f.helpP = null, f.helpCd = e(20, 40)
              }
              if (f.stunT -= o, f.threat) {
                const t = f.x - f.threat.x,
                  e = f.y - f.threat.y,
                  a = (Math.hypot(t, e), .5 * Math.sin(9 * tl + f.phase)),
                  l = Math.atan2(e, t) + a;
                f.vx += (52 * Math.cos(l) - f.vx) * i(6, o), f.vy += (52 * Math.sin(l) - f.vy) * i(6, o), f.ang += r(f.ang, Math.atan2(f.threat.y - f.y, f.threat.x - f.x)) * i(4, o)
              } else f.vx *= Math.exp(-10 * o), f.vy *= Math.exp(-10 * o);
              if (f.x += f.vx * o, f.y += f.vy * o, ha(f, 9, 0), f.stunT <= 0) {
                // [v25] 상황 종료 후 기상 — 수배가 풀렸거나 진정 유예 중이면 옛 위협 좌표로
                // 다시 도주하지 않고 배회로 복귀한다(2차 패닉 전염의 주입원 차단)
                if (go.level <= 0 && go.tipT <= 0 || (f.calmT || 0) > 0 || !f.threat) {
                  f.threat = null, f.reportT = void 0, f.calmT = f.calmT || 22, f.state = "wander", Vl(f, !0);
                  break
                }
                const t = f.hits || 1,
                  a = Math.random();
                let l, o;
                "punch" !== f.hitKind ? (l = a < .8 ? "flee" : a < .9 ? "resist" : "walkaway", o = e(.4, .9)) : t >= 3 ? (l = a < .35 ? "resist" : a < .9 ? "flee" : "walkaway", o = e(.25, .6)) : 2 === t ? (l = a < .15 ? "resist" : a < .75 ? "flee" : "walkaway", o = e(.3, .7)) : (l = a < .3 ? "walkaway" : a < .5 ? "flee" : a < .8 ? "gawk" : a < .9 ? "resist" : "ignore", o = e(.7, 1.6)), Ql(f, f.threat.x, f.threat.y, l, o, !0)
              }
              break;
            case "notice": {
              f.noteT -= o, f.vx *= Math.exp(-5 * o), f.vy *= Math.exp(-5 * o);
              const t = Math.atan2(f.noteP.y - f.y, f.noteP.x - f.x);
              if (f.ang += l(r(f.ang, t) * i(5, o), -3 * o, 3 * o), "flee" === f.noteMode && f.noteP) {
                const t = f.x - f.noteP.x,
                  e = f.y - f.noteP.y,
                  a = Math.hypot(t, e) || 1;
                f.x += t / a * 22 * o, f.y += e / a * 22 * o, ha(f, 9, 0)
              }
              f.noteT <= 0 && to(f);
              break
            }
            case "visit":
              if (f.visitT -= o, f.visitT <= 0 || !f.visitB) {
                f.state = "wander", Vl(f, !0);
                break
              }
              if (lo(f, f.tx, f.ty, .8 * h, o, .08))
                if (f.svcGo) _l(f);
                else {
                  const t = Nl(f.visitB);
                  f.tx = t.x, f.ty = t.y
                } break;
            case "toSeat": {
              const t = f.seat;
              if (!t || t.broken) {
                Zl(f), f.state = "wander", Vl(f, !0);
                break
              }
              const e = t.x + t.w / 2,
                a = t.y + t.h / 2,
                l = Math.hypot(e - f.x, a - f.y);
              (lo(f, f.tx, f.ty, .8 * h, o, 0) || l < 30) && (l < 60 ? Xl(f, t) : (Zl(f), f.state = "wander", Vl(f, !0)));
              break
            }
            case "sit":
              f.sitT -= o, f.vx = 0, f.vy = 0, Math.random() < .04 * o && Ea(f, ["휴...", "다리 좀 쉬자", "아이고"][a(0, 2)], "#f2f2ee"), "diner" === f.behavior && (Math.random() < .14 * o && (f.chatT = 1.3), Math.random() < .1 * o && L.eat()), (f.sitT <= 0 || !f.seat || f.seat.broken) && ("diner" === f.behavior && (f.dineN = (f.dineN || 0) + 1, f.dineN >= 2 && (f.behavior = "normal")), Zl(f), f.state = "wander", Vl(f, !0));
              break;
            case "reporting":
              Math.random() < .22 * o && Ea(f, ["여보세요? 경찰이요!", "방금 목격했어요, 빨리 와주세요!", "총 든 사람이 있어요!"][a(0, 2)], "#f2f2ee");
              if (f.repT -= o, f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(f.y - Ua.y, f.x - Ua.x)) * i(6, o), !Ua.dead && s(f.x, f.y, Ua.x, Ua.y) < 19600) {
                // [v20] 도주 시 문 밖 목표를 새로 잡는다(기존엔 tx/ty가 낡은 지점이라 제자리에서 흔들렸음)
                // [v26] 끼긴 신고에 repCd 부여 — 플레이어가 가까워 신고를 도주로 중단했을 때
                // reportT만 만료되면 즉시 신고 자세로 복귀해 도주↔신고를 무한 반복했다.
                // 쿨다운 동안은 도주에 집중하고, 위협이 멀어진 뒤에 다시 신고한다.
                Yl(f, Ua.x, Ua.y, Math.max(f.fleeT || 0, 3), e(135, 160)), f.reportT = e(3, 5), f.repCd = e(4, 6);
                break
              }
              // [v25] 신고 완료 — reportCool을 주어 직후 사소한 사건으로 같은 신고를 반복하지 않게 한다
              // [v26] threatByP 신고자는 전화 중에도 범인을 보고 있으므로 신고 좌표를 현재 위치로
              // 갱신한다 — 피격 당시 낡은 좌표로 Do()가 경찰을 수백px 밖으로 끌어당기는 것 방지
              f.repT <= 0 && (f.reported = !0, f.threatByP && f.threat && (f.threat.x = Ua.x, f.threat.y = Ua.y), f.threatByP = !1, f.reportCool = e(20, 34), (() => {
                // [v27b] 신고 좌표 신선화 — 목격자가 지금 플레이어를 보고 있으면 현재 좌표로 신고하고,
                // 아니면 낡은 threat 좌표를 src로 넘겨 Do()의 앵커 게이트가 판단하게 한다
                const sees = !Ua.dead && ga(f.x, f.y, Ua.x, Ua.y, !0) && sameSpace(f.x, f.y, Ua.x, Ua.y);
                Do(sees ? Ua.x : f.threat ? f.threat.x : f.x, sees ? Ua.y : f.threat ? f.threat.y : f.y, f)
              })(), f.state = "wander", Vl(f));
              break;
            case "service":
              if (f.svcT -= o, f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(f.svcA.y - f.y, f.svcA.x - f.x)) * i(6, o), f.svcStaff && !f.svcStaff.dead && (f.svcStaff.ang += r(f.svcStaff.ang, Math.atan2(f.y - f.svcStaff.y, f.x - f.svcStaff.x)) * i(8, o)), f.svcT <= 0 || !Ua.dead && s(f.x, f.y, Ua.x, Ua.y) < 3600) {
                const t = f.svcCtr;
                Zl(f), ma(t.x + t.w / 2, t.y - 10, "₩", "#3a7a44", 13), Math.hypot(t.x + t.w / 2 - Ua.x, t.y - Ua.y) < 700 && (L.cash(), L.register()), f.state = "wander", Vl(f, !0)
              }
              break;
            case "fish":
              f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, f.home.face) * i(4, o), Math.random() < .05 * o && (f.chatT = 1.2, ba(f.home.bx, f.home.by, "rgba(230,245,255,.55)", 1.5, 7, .6), Math.random() < .4 && L.splash(0, .12));
              break;
            case "beg":
              f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), !Ua.dead && s(f.x, f.y, Ua.x, Ua.y) < 12100 && Math.random() < .35 * o && (f.chatT = 1.6);
              break;
            case "sweep": {
              const a = f.home,
                l = a.i ? a.a : a.b;
              lo(f, l.x, l.y, 46, o, .08) && (a.i = a.i ? 0 : 1), Math.random() < 2.4 * o && g.push({
                x: f.x + 15 * Math.cos(f.ang) + e(-3, 3),
                y: f.y + 15 * Math.sin(f.ang) + e(-3, 3),
                vx: e(-9, 9),
                vy: e(-9, 9),
                r: 1.4,
                gr: 5,
                life: .5,
                max: .5,
                a: .24,
                spr: "#b8b2a4",
                drag: 2,
                ph: e(0, t)
              });
              break
            }
            case "hangout": {
              const a = f.hg;
              if (!a || !a.members) {
                f.state = "wander", Vl(f);
                break
              }
              const l = a.x + Math.cos(f.slotAng) * a.r,
                n = a.y + Math.sin(f.slotAng) * a.r;
              Math.hypot(l - f.x, n - f.y) > 14 ? ao(f, l, n, .5 * h, o, 0) : (f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(a.y - f.y, a.x - f.x) + .25 * Math.sin(.9 * tl + f.phase)) * i(5, o), Math.random() < .16 * o && !en(f.x, f.y).on && (f.chatT = e(1.2, 2.6)), Math.random() < .025 * o && (f.slotAng = e(0, t)), 
              // [v17] 한데 서 있는 무리도 가끔 흩어져 배회 — 정지 인원 비중 축소
              Math.random() < .022 * o && (f.state = "wander", Vl(f, !0)));
              break
            }
            case "waitbus":
              f.waitT -= o, f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, f.busFace) * i(4, o), Math.random() < .1 * o && (f.chatT = 1.4), f.waitT <= 0 && (f.busStop = null, f.state = "wander", Vl(f));
              break;
            case "mug": {
              if (Ua.dead || Ua.veh) {
                f.state = "wander", Vl(f), f.mugT = 0;
                break
              }
              if (To()) {
                Ra(f, Ua.x, Ua.y), f.mugT = 0;
                break
              }
              const t = Math.hypot(Ua.x - f.x, Ua.y - f.y);
              if (t > 340) {
                f.state = "wander", Vl(f), f.mugT = 0;
                break
              }
              t > 28 ? ao(f, Ua.x, Ua.y, 125, o) : (f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(Ua.y - f.y, Ua.x - f.x)) * i(8, o), f.mugT += o, Math.random() < .6 * o && (f.chatT = .9), f.mugT > 1.6 && f.cool <= 0 && f.punchT < 0 && f.stepT <= 0 && fo(f));
              break
            }
            case "gangup": {
              // [v29] 같이 싸우자 — 용감한 시민 둘이 한 덩치로 접근해 제압을 시도한다
              f.gUpT -= o;
              const gd9 = Math.hypot(Ua.x - f.x, Ua.y - f.y);
              if (Ua.dead || Ua.veh || f.gUpT <= 0 || !f.threat) {
                f.gUpAlly = null, Yl(f, Ua.x, Ua.y, e(2.5, 4), e(150, 170));
                break
              }
              // 정면으로 총을 겨눠지면 35%/초 확률로 소심해져 도주
              if (To() && gd9 < 220 && Math.abs(r(f.ang, Math.atan2(Ua.y - f.y, Ua.x - f.x))) < .5 && Math.random() < .35 * o) {
                f.gUpAlly = null, Yl(f, Ua.x, Ua.y, e(2.5, 4), e(150, 170));
                break
              }
              const ally9 = f.gUpAlly && !f.gUpAlly.dead && "gangup" === f.gUpAlly.state;
              if (!ally9 && Math.random() < .5 * o) {
                f.state = "resist", f.resT = e(4, 6), f.threatByP = !0;
                break
              }
              if (gd9 > 130) mvA(f, Ua.x + (ally9 ? (f.gUpAlly.x > f.x ? -34 : 34) : 0), Ua.y - 44, 1.18 * h, o);
              else {
                f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(Ua.y - f.y, Ua.x - f.x)) * i(10, o), f.guardT = Math.max(f.guardT, .2);
                gd9 < 44 && f.cool <= 0 && f.punchT < 0 && f.stepT <= 0 && fo(f)
              }
              break
            }
            case "freeze":
              // [v29] 손 들고 얼어붙음 — 겨눔·총성 앞에서 도주 대신 얼어 붙는 반응
              f.freezeT -= o, f.vx *= Math.exp(-9 * o), f.vy *= Math.exp(-9 * o), f.guardT = .3, f.ang += r(f.ang, Math.atan2(Ua.y - f.y, Ua.x - f.x)) * i(8, o), f.ang += .05 * Math.sin(30 * tl + f.phase) * o;
              Math.random() < .2 * o && Ea(f, ["손, 손 들었어요!", "죽지 말자…", "우와아—"][a(0, 2)], "#f2f2ee");
              f.freezeT <= 0 && (f.guardT = 0, Yl(f, Ua.x, Ua.y, e(2.5, 4), e(150, 170)));
              break;
            case "help": {
              // [v29] 부축 접근 — 다친 이웃에게 걸어가 어깨를 내준다(#13)
              const q0 = f.helpP;
              if (!q0 || q0.dead || q0.carriedBy && q0.carriedBy !== f || q0.inAmb || injLv(q0) < 1) {
                f.helpP = null, f.state = "wander", Vl(f);
                break
              }
              if (q0.carriedBy === f) {
                f.state = "carryHelp";
                break
              }
              f.helpT -= o;
              if (f.helpT <= 0) {
                q0.helpCd = e(6, 14), f.helpP = null, f.state = "wander", Vl(f);
                break
              }
              Math.hypot(q0.x - f.x, q0.y - f.y) > 26 ? mvA(f, q0.x, q0.y, h, o) : (f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), q0.carriedBy = f, f.state = "carryHelp", f.carryT2 = 0, Ea(f, "기대세요, 천천히 갑시다.", "#f2f2ee"));
              break
            }
            case "carryHelp": {
              // [v29] 병원 호송 — 위험 시 내려놓고 도주, 도착하면 실내에 눕힌다
              const q1 = f.helpP;
              if (!q1 || q1.dead || q1.carriedBy !== f) {
                f.helpP = null, f.state = "wander", Vl(f);
                break
              }
              if ("flee" === f.state || "stun" === f.state) {
                q1.carriedBy = null, q1.downT = Math.max(q1.downT, 1.4), q1.helpCd = e(15, 30), f.helpP = null, f.helpCd = e(20, 40);
                break
              }
              const dp9 = doorPts(Ct),
                tgt9 = dp9 ? dp9.i : { x: Ct.x + Ct.w / 2, y: Ct.y + Ct.h / 2 };
              // [v40] 시민 부축 — 들것 대신 옆에서 어깨를 빌려주며 나란히 걷는다.
              // 환자를 부축자 옆(수직 오프셋)에 붙여 세우고 같은 방향으로 걷게 한다.
              // 부축자 쪽으로 살짝 기대는 자세(tAng 기울임)로 '기대어 걷는' 실루엣을 만든다.
              const side40 = f.supportSide || (f.supportSide = Math.random() < .5 ? 1 : -1),
                pa40 = f.fAng + Math.PI / 2 * side40;
              q1.x = f.x + Math.cos(pa40) * 12 + Math.cos(f.fAng) * 1, q1.y = f.y + Math.sin(pa40) * 12 + Math.sin(f.fAng) * 1;
              q1.fAng = f.fAng, q1.ang = f.fAng, q1.tAng = f.fAng + .22 * side40, q1._im = q1._im || 1, q1.mvSpd = 0;
              const inHosp = buildingAt(f.x, f.y) === Ct;
              if (inHosp || Math.hypot(tgt9.x - f.x, tgt9.y - f.y) < 60) {
                q1.carriedBy = null, q1.stabilized = !0, q1.hp = Math.max(q1.hp, q1.maxHp * .5), q1.bleedT = void 0, q1._im = 1, q1.limpP = 0;
                q1.behavior = "patient", q1.state = "wander", q1.threat = null, q1.fleeT = 0, q1.path = null, Vl(q1);
                Ea(q1, "고맙습니다… 덕분에 살았어요.", "#f2f2ee");
                f.helpP = null, f.helpCd = e(25, 50), f.state = "wander", Vl(f);
                break
              }
              f.carryT2 = (f.carryT2 || 0) + o;
              if (f.carryT2 > 40) {
                q1.carriedBy = null, q1.downT = Math.max(q1.downT, 1.2), q1.helpCd = e(15, 30), f.helpP = null, f.helpCd = e(20, 40), f.state = "wander", Vl(f);
                break
              }
              mvA(f, tgt9.x, tgt9.y, .82 * h, o);
              break
            }
            case "soccer": {
              // [v29] 운동장 축구 — 가장 가까운 팀원이 공을 쫓고, 나머지는 포지션을 잡는다(#14)
              if (!soccer.on) {
                f.state = "wander";
                break
              }
              const atk9 = 0 === f.team ? { x: 2185, y: 2180 } : { x: 1575, y: 2180 },
                own9 = 0 === f.team ? { x: 1575, y: 2180 } : { x: 2185, y: 2180 };
              f.kickCd = Math.max(0, (f.kickCd || 0) - o);
              const mates = soccer.members.filter(m3 => !m3.dead && "soccer" === m3.behavior && m3.team === f.team).sort((b3, c3) => s(b3.x, b3.y, Ft.x, Ft.y) - s(c3.x, c3.y, Ft.x, Ft.y));
              if (mates[0] === f) {
                const d10 = Math.hypot(Ft.x - f.x, Ft.y - f.y);
                if (d10 > 24) mvA(f, Ft.x, Ft.y, 1.3 * h, o);
                else {
                  f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(atk9.y + e(-80, 80) - f.y, atk9.x - f.x)) * i(10, o);
                  f.kickCd <= 0 && (f.kickCd = e(.6, 1.3), Ft.vx = Math.cos(f.ang) * e(230, 330) + f.vx, Ft.vy = Math.sin(f.ang) * e(230, 330) + f.vy, Ft.rot += e(-6, 6), L.thud(0, .55), Math.random() < .3 && Ea(f, ["여기 있다!", "찬다!", "패스!"][a(0, 2)], "#f2f2ee"))
                }
              } else {
                const sl9 = Math.min(mates.length - 1, Math.max(1, mates.indexOf(f))),
                  px9 = l(Ft.x * .5 + own9.x * .5 + Math.cos(f.grpOff || f.phase) * 70, 1580, 2180),
                  py9 = l(Ft.y * .5 + own9.y * .5 + Math.sin(f.grpOff || f.phase) * 55 + 40 * (sl9 - 1.5), 1995, 2365);
                Math.hypot(px9 - f.x, py9 - f.y) > 34 ? mvA(f, px9, py9, 1.05 * h, o) : (f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(Ft.y - f.y, Ft.x - f.x)) * i(4, o))
              }
              break
            }
            case "gawk":
              f.gawkT -= o, f.vx *= Math.exp(-6 * o), f.vy *= Math.exp(-6 * o), f.ang += r(f.ang, Math.atan2(f.gawkP.y - f.y, f.gawkP.x - f.x)) * i(6, o), (!f.gawkP || f.gawkT <= 0 || Math.random() < .12 * o) && (f.state = "wander", Vl(f));
              break;
            case "argue":
              f.stT -= o, f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.partner && !f.partner.dead && (f.ang += r(f.ang, Math.atan2(f.partner.y - f.y, f.partner.x - f.x)) * i(8, o)), Math.random() < .8 * o && Ea(f, ["야!", "뭐라 했나?", "비켜봐", "미쳤나"][a(0, 3)], "#f2f2ee"), (f.stT <= 0 || !f.partner || f.partner.dead) && (f.partner && !f.partner.dead ? (f.state = "brawl", "argue" === f.partner.state && (f.partner.state = "brawl"), Ea(f, "좋아, 해보자!", "#f2f2ee")) : (f.state = "wander", Vl(f), f.partner = null));
              break;
            case "brawl":
              if (!f.partner || f.partner.dead || "flee" === f.partner.state) {
                f.state = "wander", Vl(f), f.partner = null;
                break
              }
              Math.hypot(f.partner.x - f.x, f.partner.y - f.y) > 24 ? ao(f, f.partner.x, f.partner.y, 150, o) : (f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(f.partner.y - f.y, f.partner.x - f.x)) * i(10, o), f.stepT > 0 && (f.x += f.vx * o, f.y += f.vy * o, ha(f, 9, 0)), f.cool <= 0 && f.punchT < 0 && f.stepT <= 0 && fo(f)), f.hp < 14 && (f.state = "flee", f.fleeT = 8, f.threat = {
                x: f.partner.x,
                y: f.partner.y
              }, f.partner.state = "wander", f.partner.partner = null, Vl(f.partner), f.partner = null, Ea(f, "못 이겨!", "#f2f2ee"));
              break;
            case "resist":
              if (f.resT -= o, Ua.dead || Ua.veh || f.resT <= 0 || s(f.x, f.y, Ua.x, Ua.y) > 129600) {
                f.state = "wander", Vl(f);
                break
              }
              if (To()) {
                Ra(f, Ua.x, Ua.y);
                break
              }
              Math.hypot(Ua.x - f.x, Ua.y - f.y) > 28 ? ao(f, Ua.x, Ua.y, 165, o) : (f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o), f.ang += r(f.ang, Math.atan2(Ua.y - f.y, Ua.x - f.x)) * i(10, o), f.stepT > 0 && (f.x += f.vx * o, f.y += f.vy * o, ha(f, 9, 0)), f.cool <= 0 && f.punchT < 0 && f.stepT <= 0 && fo(f));
              break;
            case "stalk": {
              if (Ua.dead || Ua.money < 5e3 || Ua.veh) {
                f.state = "wander", Vl(f);
                break
              }
              const t = Math.hypot(Ua.x - f.x, Ua.y - f.y);
              if (t > 30) {
                if (ao(f, Ua.x, Ua.y, 118, o) && t > 200) {
                  f.state = "wander", Vl(f);
                  break
                }
              } else {
                f.vx *= Math.exp(-8 * o), f.vy *= Math.exp(-8 * o);
                const t = Math.min(Ua.money, 1e3 * a(5, 15));
                Ua.money -= t, f.stoleVal = t, kl(), Ea(f, "꺼억!", "#f2f2ee"), L.cash(), Ml("소매치기에게 ₩" + c(t) + "를 뺏겼다! — 잡아서 되찾자"), vo(.12, Ua.x, Ua.y, !0), f.state = "flee", f.fleeT = 10, f.threat = {
                  x: Ua.x,
                  y: Ua.y
                }
              }
              break
            }
          }
          on(f, o), ln(f), so(f, o)
        }
        const n = [];
        Ua.dead || Ua.veh || Ua.sitting || n.push({
          e: Ua,
          w: 2.2
        });
        // [v29] 들것에 붙은 환자(carriedBy)는 군중 분리에서 제외 — 부축자와 환자가 11px
        // 거리에서 매 프레임 서로 밀어내 부축자가 반대 방향으로 밀려나 운반이 불가능했다
        // (구급대원 운반 지연·부축 호송 실패의 공통 원인). 차량 탑승자(inAmb)도 동일.
        for (const t of R) !t.dead && !t.sitting && t.downT <= 0 && !t.carriedBy && !t.inAmb && n.push({
          e: t,
          w: 1
        });
        for (const t of C) t.dead || n.push({
          e: t,
          w: 1.4
        });
        for (let t = 0; t < n.length; t++) {
          const e = n[t];
          for (let a = t + 1; a < n.length; a++) {
            const t = n[a];
            if ("civ" === e.e.kind && "civ" === t.e.kind && (e.e.partner === t.e || t.e.partner === e.e)) continue;
            const l = t.e.x - e.e.x,
              o = t.e.y - e.e.y,
              i = l * l + o * o;
            if (i >= 225 || i < .01) continue;
            const r = Math.sqrt(i),
              s = l / r,
              f = o / r,
              c = 15 - r,
              h = e.w + t.w,
              y = c * (t.w / h),
              d = c * (e.w / h);
            e.e.x -= s * y, e.e.y -= f * y, t.e.x += s * d, t.e.y += f * d, e.e.vx -= .05 * t.e.vx * (t.w / h), e.e.vy -= .05 * t.e.vy * (t.w / h), t.e.vx += .09 * e.e.vx * (e.w / h), t.e.vy += .09 * e.e.vy * (e.w / h), ha(e.e, 9, 0), ha(t.e, 9, 0)
          }
        }
        if (ho -= o, ho <= 0) {
          ho = .5;
          // [v25] 공포 자가전염 차단 — 기존엔 상황 종료 여부·위협 존재와 무관하게
          // '도주 중인 NPC 190px 내 시민'을 무조건 연쇄 도주시켰다. 도주자가 도주자를
          // 만들고 그 도주자가 또 만들어내는 루프라 상황이 끝나도 패닉이 자체 증식했다.
          // 이제 (1) 수배/목격 상태가 살아 있고 (2) 전염원이 420px 안의 '실제 위협'을
          // 기억하는 경우에만, 실제 위협 좌표를 전달하며 전염시킨다.
          // [v28] 전역 게이트(수배/신고 진행 중) 제거 — 이제 전염원의 '실제 위협 기억'만이
          // 조건. 신고 전 사건에도 주변이 자연히 반응한다. 자가증식 재발 위험은 없음:
          // 상황 종료 시 calmCivilians()가 위협 기억을 지워 전염원 자체가 소멸한다.
          if (!0) {
            const t = [];
            for (const e of R) "flee" === e.state && !e.dead && e.threat && Math.hypot(e.threat.x - e.x, e.threat.y - e.y) < 420 && t.push(e);
            if (t.length)
              for (const a of R)
                if (!(a.dead || "wander" !== a.state && "gawk" !== a.state && "sit" !== a.state && "toSeat" !== a.state && "visit" !== a.state))
                  for (const l of t)
                    if (s(a.x, a.y, l.x, l.y) < 32400) {
                      Ql(a, l.threat.x, l.threat.y, Math.random() < .75 ? "flee" : "walkaway", e(.3, .9), !0);
                      break
                    }
          }
        }
        if (co -= o, co <= 0) {
          co = 1.6;
          const t = R.filter(t => "fighter" === t.behavior && "wander" === t.state && !t.partner && !t.dead && t.downT <= 0);
          for (let a = 0; a < t.length; a++)
            for (let l = a + 1; l < t.length; l++)
              if (!t[a].partner && !t[l].partner && s(t[a].x, t[a].y, t[l].x, t[l].y) < 211600 && sameSpace(t[a].x, t[a].y, t[l].x, t[l].y) && ga(t[a].x, t[a].y, t[l].x, t[l].y, !0)) { // [v28] 벽·공간 너머 무단 매칭 방지
                t[a].partner = t[l], t[l].partner = t[a], t[a].state = t[l].state = "argue", t[a].stT = t[l].stT = e(1.8, 3), t[a].tx = t[l].x, t[l].tx = t[a].x;
                break
              } for (const t of R)
            if ("musician" === t.behavior && !t.dead && "wander" === t.state)
              for (const a of R)
                if (!a.dead && "wander" === a.state && a !== t && "musician" !== a.behavior && "jogger" !== a.behavior && "skater" !== a.behavior && !a.group && s(a.x, a.y, t.x, t.y) < 28900 && Math.random() < .5) {
                  a.state = "gawk", a.gawkT = e(5, 10), a.gawkP = {
                    x: t.x,
                    y: t.y
                  };
                  break
                } for (let t = I.length - 1; t >= 0; t--) {
            const e = I[t];
            if (e.t -= 1.6, e.t <= 0 || Math.random() < .015) {
              for (const t of e.members) t.dead || "hangout" !== t.state || (t.state = "wander", Vl(t));
              I.splice(t, 1)
            }
          }
        }
      }(f),
      function(t) {
        const o = [];
        let n = null,
          f = 1e9;
        for (const t of C) {
          if (t.dead || "arrest" !== t.state) continue;
          o.push(t);
          const e = s(t.x, t.y, Ua.x, Ua.y);
          e < f && (f = e, n = t)
        }
        if (Co -= t, Co <= 0 && (Co = 1, !C.some(t => !t.dead && t.hasTaser))) {
          let t = null,
            e = 1e12;
          for (const a of C) {
            if (a.dead) continue;
            const l = s(a.x, a.y, Ua.x, Ua.y);
            l < e && (e = l, t = a)
          }
          t && (t.hasTaser = !0)
        }
        for (let f = C.length - 1; f >= 0; f--) {
          const c = C[f];
          if (c.dead) {
            C.splice(f, 1);
            continue
          }
          woundTick(c, t), c.sitting && "direct" !== c.state && (c.sitting = !1, c.post && c.post.chair && c.post.chair.occ === c && (c.post.chair.occ = null)), c.bubbleT -= t, c.cool = Math.max(0, c.cool - t), c.chatT = Math.max(0, (c.chatT || 0) - t), c.shoveCool = Math.max(0, (c.shoveCool || 0) - t), c.reactT = Math.max(0, (c.reactT || 0) - t), c.staggerT = Math.max(0, (c.staggerT || 0) - t), c.meleeCool = Math.max(0, (c.meleeCool || 0) - t), c.stuckPathT = Math.max(0, (c.stuckPathT || 0) - t), c.strafeFlipCd = Math.max(0, (c.strafeFlipCd || 0) - t), c.jitCd = Math.max(0, (c.jitCd || 0) - t), "engage" === c.state || (c.slot36 = void 0),
          // [v22] 경찰 체력 — 전력 추격(engage/respond/hunt/arrest)이 이어지면 지쳐 느려진다(최저 68%), 평시엔 회복
          void 0 === c.baseSpd && (c.baseSpd = c.speed),
          c.stam = l((c.stam || 1) + ("engage" === c.state || "arrest" === c.state ? -.05 : "respond" === c.state || "hunt" === c.state ? -.012 : .03) * t, .68, 1),
          c.speed = c.baseSpd * c.stam,
          c.scanCd = Math.max(0, (c.scanCd || 0) - t);
          // [v30.3] 붙잡힌 경찰도 행동을 멈춘다(플레이어에게 끌려 걷는다)
          if (c.downT > 0 || c.held30) {
            const wasDown30 = c.downT > 0;
            c.downT > 0 && (c.downT -= t);
            wasDown30 && c.downT <= 0 && (c.subdued = !1, Ea(c, ["윽, 다시 잡는다!", "이따 보자!"][a(0, 1)], "#f2f2ee"));
            if (c.held30) {
              // [v30.3] 플레이어에게 붙잡혀 끌려 걷는 중 — 위치는 dragTick30이 관리한다
              c.grabbing = !1, c.grabWind = 0, c.taserAim = -1, c.state = "patrol", c.vx = c.vy = 0
            } else {
              c.state = "patrol", c.grabbing = !1, c.grabWind = 0, c.taserAim = -1;
              const kd30 = Math.exp(-9 * t);
              c.vx *= kd30, c.vy *= kd30, c.x += c.vx * t, c.y += c.vy * t, ha(c, 9, 0)
            }
            continue
          }
          const h = Math.hypot(Ua.x - c.x, Ua.y - c.y),
            y = Math.atan2(Ua.y - c.y, Ua.x - c.x),
            // [v31] 공간 관계 컨텍스트 — 대상 실내 여부(pb30)·공간 이동(cross30)·총성 핫(hot30).
            // 이하 교전 독트린 전체(시야각·진입·사격·체포)가 이 세 값을 공유한다.
            pb30 = !Ua.dead && (buildingAt(Ua.x, Ua.y) || buildingAt(Ua.x + .9 * Ua.vx, Ua.y + .9 * Ua.vy)),
            cross30 = !!pb30 && pb30.enter && pb30 !== buildingAt(c.x, c.y),
            hot30 = !Ua.dead && (Ua.sinceShot < 2.5 || wo > 0),
            // [v31] 시야각 — 평시 ±100°, 총성 핫 구간(최근 발포/경찰 피격)에 근거리 ±150°로
            // 넓어진다. 총격전 중 등을 돌린 경찰이 계속 '못 본 것'처럼 행동하던 인지 공백 제거.
            // [v32] 현장 근접 경찰 ±157° — 출동/수색 중 범죄 현장 340px 안에선 뒤쪽까지
            // 살핀다(문을 돌아 접근하며 용의자를 등 지나치는 인지 공백 제거).
            d = h < 55 || Math.abs(r(c.ang, y)) < (hot30 && h < 420 ? 2.6 : 1.75) || ("respond" === c.state || "hunt" === c.state) && h < 340,
            x = !Ua.dead && !(Ua.graceT > 0) && d && canSee(c, Ua.x, Ua.y, {
              dist: 540,
              thruDoor: !0
            }),
            g = Ho();
          let p = 2 === g ? c.gun : 1 === g ? c.sidearm : "fists";
          if (g < 2 && c.hasTaser && "arrest" === c.state && (c.taserAim >= 0 || c.taserT >= 0) && !Ua.veh && Ua.taserT <= 0 && (p = "taser"), null === c.weapTo && (c.weapTo = c.weap), p !== c.weapTo && c.holT < 0 && (c.weapTo = p, c.holT = 0), c.holT >= 0 ? (c.holT += t, c.holT >= .22 && (c.weap = c.weapTo, c.weapTo = null, c.holT = -1, c.drawT = 0)) : c.drawT < 1 && (c.drawT = Math.min(1, c.drawT + t / .3)), g !== c.lastForce && (c.lastForce = g), 0 === go.level && go.tipT <= 0 && ("respond" === c.state || "hunt" === c.state || "arrest" === c.state || "engage" === c.state && !x)) {
            c.state = "patrol";
            const t = We();
            c.tx = t.x, c.ty = t.y
          }
          if (x) {
            if (go.sinceSeen = 0, c.lx = Ua.x, c.ly = Ua.y, c.lostT = 0, c.lvx = Ua.vx, c.lvy = Ua.vy, c.trailT = tl,
            // [v36] 새 목격 = 추론 리셋 — 수색 예측이 진행형(거리 누적)이므로 목격 시마다
            // 수색 단계를 0으로 되돌려 다시 가까운 곳부터 추론한다
            c.searchN = 0,
            // [v32] 무장 확인 — 총을 든 용의자를 목격할 때마다 전역 기억을 갱신한다(120초 유지)
            To() && (Ku = tl),
            // [v30.3] 용의자 건물 전파 — 경찰이 플레이어를 보고 그 위치(또는 진행 방향 앞쪽)가
            // 건물이면 전역 '용의자 건물'로 기록한다(25초 유효). 모든 수색 경찰이 이 건물로 모인다.
            (() => {
              const fx30 = Ua.x + .9 * Ua.vx, fy30 = Ua.y + .9 * Ua.vy,
                sbx30 = buildingAt(Ua.x, Ua.y) || buildingAt(fx30, fy30);
              sbx30 && sbx30.enter && sbx30.doorObj && (go.susBld = sbx30, go.susT = tl)
            })(), Lo() && (go.tipT > 0 || go.level > 0) && (Wo = 3.5, tl - Po > 4.2 && (Po = tl, Ea(c, "그 총 집어넣어라! 천천히 손을 떼라!", "#f2f2ee", 620))), c.radioT -= t, c.radioT <= 0) {
              c.radioT = 1.2;
              for (const t of C) {
                if (t === c || t.dead || "engage" === t.state || s(t.x, t.y, Ua.x, Ua.y) >= 225e4) continue;
                // [v30.3] 무선 수신 확대 — 추적 중인 경찰뿐 아니라 900px 안의 순찰 경찰도
                // 듣고 추적에 합류한다('한 명만 아는' 문제 해소). 마지막 목격 '당시의' 속도도 공유.
                const isHelp30 = "respond" === t.state || "hunt" === t.state || "arrest" === t.state
                  || "patrol" === t.state && go.level > 0 && s(t.x, t.y, Ua.x, Ua.y) < 81e4;
                isHelp30 && (t.lx = Ua.x + 1.3 * Ua.vx + e(-70, 70), t.ly = Ua.y + 1.3 * Ua.vy + e(-70, 70), pb30 && pb30.enter && ([t.lx, t.ly] = clampBld40(t.lx, t.ly, pb30)), t.lvx = Ua.vx, t.lvy = Ua.vy, t.trailT = tl, t.tx = t.lx, t.ty = t.ly, t.path = null, "patrol" === t.state && (t.state = "hunt"))
              }
            }
          } else {
            c.lostT += t;
            // [v31] 총성 청각 채널 — 시야가 막혀도 근거리(480px) 발포는 '대략적 위치'로
            // 추적에 반영하고, 총성 방향으로 고개를 돌려 다음 프레임 시야 게이트(d)가
            // 열리게 한다. 벽 하나 너머 총격에 경찰 전원이 무지각이던 인지 공백 제거.
            if (hot30 && h < 480 && (go.level > 0 || go.tipT > 0)) {
              c.lx = Ua.x + e(-46, 46), c.ly = Ua.y + e(-46, 46), pb30 && pb30.enter && ([c.lx, c.ly] = clampBld40(c.lx, c.ly, pb30)), c.lvx = Ua.vx, c.lvy = Ua.vy;
              c.ang += r(c.ang, y) * i(5, t);
              if ("patrol" === c.state || "respond" === c.state || "hunt" === c.state) c.tx = c.lx, c.ty = c.ly;
            }
            // [v32] 현장 주시 — 출동·수색 경찰은 이동 중에도 목표(현장) 방향을 주시한다.
            // 문을 돌아 접근하는 동안 시야각 게이트에 걸려 용의자를 계속 못 보던 문제 제거.
            // [v39] 벽 너머 목표는 주시하지 않는다 — eo()가 t.ang로 실제 이동 방향을 만드는데
            // v32 회전이 같은 t.ang를 반대 방향으로 되돌려 두 회전이 상쇄·레이칭되면서
            // 경찰이 벽을 정면으로 밀고 그대로 미끄러졌다(사용자 보고: "안에 있는 주인공을
            // 밖의 벽에서 비비며 벽을 인식 못함"의 주원인). 경로가 목표를 향해 이미 틀어지므로
            // 시선이 어긋나는 문제는 없다.
            if (("respond" === c.state || "hunt" === c.state) && (go.level > 0 || go.tipT > 0)) {
              const fx32 = c.tx || go.ax,
                fy32 = c.ty || go.ay;
              isFinite(fx32) && isFinite(fy32) && gaW(c.x, c.y, fx32, fy32) && (c.ang += r(c.ang, Math.atan2(fy32 - c.y, fx32 - c.x)) * i(6, t))
            }
          }
          // [v16] 시야 밖에서는 목격한 폭력 기억이 서서히 희석된다(잊음)
          x || (c.atrocity = Math.max(0, (c.atrocity || 0) - .04 * t), c.gunViol = Math.max(0, (c.gunViol || 0) - .05 * t));
          switch (c.ext += ((c.holT >= 0 || c.drawT < .5 ? .25 : x ? 1 : .6) - c.ext) * i(10, t), "arrest" !== c.state && c.grabbing && (c.grabbing = !1), c.state) {
            case "respond":
              if (x) {
                if (Bo()) c.state = "engage";
                else if (Eo() >= 2) c.state = "engage", c.burstCool = Math.min(c.burstCool, .15), tl - Po > 3.4 && (Po = tl);
                else if (go.level > 0 || go.tipT > 0)
                  // [v36b] 체포는 별 1개 이상일 때만 — 수배가 낮은 무장 가만히 있음(사용자
                  // 보고: 갑자기 체포)은 경계(engage holdFire)로 만족한다. 주의: tipT는
                  // '신고 접수 → 출동 중' 신호일 뿐이고 위협 신고(.12/6초)로도 켜지므로
                  // 체포 권한 판정에 쓰면 안 된다(바로 직전 실패 원인).
                  g > 0 && go.level < 1 ? (c.state = "engage", c.burstCool = Math.min(c.burstCool, .15), tl - Po > 3.4 && (Po = tl)) : (tl - bo > 4 && (bo = tl), c.state = "arrest");
                else {
                  c.state = "patrol";
                  const t = We();
                  c.tx = t.x, c.ty = t.y
                }
                break
              }
              // [v24] 응답 스프린트 — 수위가 높을수록 출동 경찰이 더 빨리 달린다.
              // 기존엔 항상 보통 속도로 걸어와 "별5개인데 늦게 도착"하는 체감의 주원인이었다
              // [v27b] 스프린트 1.25→1.45·1.12→1.2 상향 + 직진 보조 — 먼 거리는 몸 너비 직선(gaW)이
              // 뚫리면 ao 직주로 달린다. 개방된 도로에서 A* 셀 경로는 실제 거리의 ~2배로 우회해
              // (계측: 1100px에 96웨이포인트) 실효 속도가 스펙의 30%까지 떨어졌다.
              // [v34] 2성↑ 스프린트 1.2→1.35 — 우회 경로 감안 도착 시간 단축
              (() => {
                const sp = c.speed * (go.level >= 4 ? 1.28 : go.level >= 2 ? 1.18 : 1),
                  tb2 = buildingAt(c.tx, c.ty);
                let arr;
                // [v40] 문 진입 대기열 — 내 차례가 아니면 문 밖 링에서 대기(벽 비빔·정체 완화)
                const mq40 = doorQueue40(c, t);
                if (mq40) {
                  loTo(c, mq40.x, mq40.y, .8 * sp, t);
                  return
                }
                if (tb2 && tb2.enter && tb2.doorObj && tb2 !== buildingAt(c.x, c.y)) {
                  const dp2 = doorPts(tb2).o;
                  arr = gaW(c.x, c.y, dp2.x, dp2.y) && Math.hypot(c.x - dp2.x, c.y - dp2.y) > 130 ? ao(c, dp2.x, dp2.y, sp, t) : loTo(c, c.tx, c.ty, sp, t)
                } else arr = gaW(c.x, c.y, c.tx, c.ty) && Math.hypot(c.x - c.tx, c.y - c.ty) > 130 ? ao(c, c.tx, c.ty, sp, t) : loTo(c, c.tx, c.ty, sp, t);
                arr && (c.state = "hunt")
              })(), exitHelp36(c, t), Math.random() < .25 * t && h < 400 && Ea(c, ["서 쇠!", "경찰이다!", "멈춰!", "움직이지 마!"][a(0, 3)], "#f2f2ee", 640);
              break;
            case "engage": {
              if (Ua.dead) {
                c.state = "hunt";
                break
              }
              // [v40] 무장 없는 경찰은 교전 자세(조준·원돌기)를 취하지 않는다 — 기존엔 별이
              // 낮아 주먹(force 0)인 경찰도 engage로 들어가 팔을 앞으로 뻗은 채 플레이어 주변을
              // 배회해 '맨주먹으로 총을 겨눈 것처럼' 보였다(사용자 보고). 무장이 없으면
              // 체포 접근(다가가 제압)으로 전환한다.
              if (0 === g) {
                if (go.level > 0 || go.tipT > 0) c.state = "arrest", c.standoffT = 0;
                else {
                  c.state = "patrol";
                  const t40 = We();
                  c.tx = t40.x, c.ty = t40.y
                }
                break
              }
              const atro = (c.gunViol || 0) >= .8,
                // [v27b] 실내 강제 진입 — 플레이어가 출입 가능한 건물 안에 있고 경찰은 밖에 있을 때
                // (별4↑·무장·총기난동 기억) 경계 자세 한계를 8초→3.2초로 단축해 진입 명령(Io)을
                // 빨리 내린다. 기존 8초 경계↔후퇴 사이클은 문 밖에서 원을 그리기만 했다(사용자 보고:
                // 별5 상점 진입 못하고 밖에서 우왕좌왕 원돌기).
                // [v30.4] 문턱 보정 — 플레이어가 문간(문 Rect)에 서 있으면 buildingAt이 null을
                // 반환해 '실내'로 판정되지 않았고 mustClear(강제 진입 단축)가 발동하지 않았다.
                // 진행 방향 앞점까지 함께 본다(용의자 건물 전파와 동일 기준).
                pbn = !Ua.dead && (buildingAt(Ua.x, Ua.y) || buildingAt(Ua.x + .9 * Ua.vx, Ua.y + .9 * Ua.vy)),
                mustClear = pbn && pbn.enter && pbn !== buildingAt(c.x, c.y) && (go.level >= 4 || Eo() >= 2 || atro);
              // [v36b] 무장 중엔 체포로 복귀 금지 — engage 경계 상태가 체포로 넘어가 다시
              // engage로 튀는 바운스와, 무장자에게 곤봉/수갑 접근을 하는 문제를 함께 막는다.
              // 수배 레벨 기준(To는 깜빡거림, tipT는 위협 신고로도 켜짐): 별 1개 미만 = 경계 유지.
              if ((Eo() < 2 || Io > 0) && !Bo() && !atro && go.level >= 1) {
                tl - bo > 4 && (bo = tl), c.state = "arrest", c.standoffT = 0;
                break
              }
              if (!x) {
                // [v16] 시야 상실 — 벽 너머를 아는 척하지 않고 마지막 목격 좌표만 추적
                // [v31] 실내 이탈 추격 단축 — 대상이 실내(cross30)면 문이 닫혀 시야가 끊기는
                // 순간 1.1초 만에 hunt(문 통과 수색)로 넘어간다. 2.5초 유예는 실외 추적에만.
                c.lostT > (cross30 ? 1.1 : 2.5) ? (c.state = "hunt", c.tx = c.lx, c.ty = c.ly) : loTo(c, c.lx, c.ly, .55 * c.speed, t);
                break
              }
              // [v17] 교전 독트린 — 모든 이동/사격 분기가 하나의 판단 체계를 공유한다.
              //  o        : 플레이어가 이 경찰을 조준 중(조준각 + 시야)
              //  aimLostT : 조준선이 끊긴 지속 시간. 첫 조준, 또는 0.8초 이상 끊긴 뒤 다시
              //             겨눈 경우만 '새 조준 이벤트'로 보고 반응 시간을 재부여한다 —
              //             조준선이 살짝 흔들리거나 가로막히는 플리커로 회피가 무한
              //             반복되던 버그를 제거.
              const y = Math.atan2(Ua.y - c.y, Ua.x - c.x),
                // [v21] 조준 판정 교체 — 총을 들고 상대(경찰) 쪽을 바라보면 조준. 단, 경찰이 직접 나를 보고 있을 때만(못 보는 각도면 가만히)
              // [v36] 겨눔 판정 확대 ±29°→±43° — 경찰이 strafe로 흔들면 조준선이 콘을 벗어나
              // '겨눈 적 없다'로 판정되고 경고 3초 카운트다운을 타게 된다(사용자 보고:
              // 총 겨누면 3초 뒤에 총 맞는 것의 직접 원인). 실제 총구 방향 기준으로 관용화.
              o = To() && h < 700 && Math.abs(r(Hl(), y + Math.PI)) < .75 && x,
                freshAim = o && !c.lastAimAt && (void 0 === c.aimLostT || (c.aimLostT || 0) > .8);
              c.aimLostT = o ? 0 : Math.min(3, (c.aimLostT || 0) + t), // [v19] 조준 반응: 근거리 경찰만 회피 동작을 하고, 나머지는 즉각 사격 대응 — 전원이 같이 흐느적거리는 현상 제거
              // [r9] 겨눔 대응 단축 — 겨눔당한 경찰은 0.05~0.18초 내 반응해 사격 개시(티어2는 0.05~0.1)
              // [v29] 근거리 겨눔 반응 0.05~0.18s→0.10~0.26s — 반응(경계 자세)이 눈에 보이게
              // [v30.2] 겨눗당한 경찰 수만큼 반응 시간 단축 — 플레이어가 여러 경찰을 겨눠도
              // 한 명씩 순차적으로 늦게 반응하던 것을 즉시 일제 대응으로
              tl !== aimCnt30.t && (aimCnt30.t = tl, aimCnt30.n = 0), o && aimCnt30.n++;
              // [v40] 겨눔 반응 자연화 — 기존엔 다수가 겨눗당하면 반응이 0.04초까지 압축돼
              // 경찰 전원이 같은 프레임에 일제히 발포했다(사용자 보고: "전부 같은 모션으로
              // 한꺼번에 총을 쏴버린다"). 경찰별 반사신경(reflexJ)으로 반응 시점을 크게
              // 흩뿌려(0.04~0.3초) 순차적으로 대응하게 한다. 정예(티어2)는 조금 빠르다.
              void 0 === c.reflexJ && (c.reflexJ = e(.7, 2.4));
              freshAim && (c.reactT = e(.05, .1) * (2 === c.tier ? .7 : 1) * c.reflexJ), c.lastAimAt = o,
              // [v21] 플레이어가 실제로 발포 중이면 사격 대응 지연을 거의 남기지 않는다
              Ua.sinceShot < 5 && x && (c.reactT = Math.min(c.reactT, e(.05, .12) * c.reflexJ));
              // 무력 사용 사다리 — holdFire(사격 보류)는 '경고 자세'이며 다음 중 하나라도
              // 충족되면 개화한다: (1) 중범죄(수배 2.5성↑, 경찰 조준·폭행 기록) (2) 총기 난동 목격 기억
              // (3) 플레이어가 경찰을 조준 — 반응 시간이 지났으면 거리·체포 단계와 무관하게 정당 방위 사격.
              // [v31] 개화 조건 확장 — 최근 6초 내 발포(=활동 중 총격범)면 즉시 개화.
              // 기존 2.2초는 발포 직후 숨을 고르는 찰나에 경찰 전체가 다시 '경고 자세'로
              // 풀려나는 사이클을 만들었다(사격 지연 체감의 주원인).
              // [v32] 경고 사격 카운트다운 — 무장 용의자에게 경계 자세로 3초 이상 서만 있으면
              // '명령 불복종'으로 보고 개화한다(바라만 보고 멈춰 있는 무장 대치 해소).
              c.warnT = x && To() && c.holdFire ? (c.warnT || 0) + t : Math.max(0, (c.warnT || 0) - 2 * t);
              // [v33] 인질 독트린 — 플레이어가 산 인질을 붙잡고 있으면 경찰은 인질을 위해
              // 발포를 보류한다(경찰 본인을 직접 겨눈 경우만 정당방위). 인질이 죽으면 전원 개화.
              const hos32 = Ua.drag && Ua.drag.p && !Ua.drag.p.dead && "cop" !== Ua.drag.p.kind;
              // [v36] 조준 중 경고 단축 — 플레이어가 경찰 방향으로 총구를 유지하는 동안(ko 활성)
              // 경고 카운트다운을 3초→0.8초로 압축한다. 비조준 무장은 기존대로 3초.
              // [v36b] 경고 사격 카운트다운 — 별 1개 이상 대치에서만 3초. 낮은 수배의 무장
              // 가만히 있음(사용자 보고 시나리오)에선 발사하지 않고 경계만 유지한다.
              // 조준 인정(o)도 별 1개 이상 또는 ko(실제 겨눔)일 때만 발사를 연다.
              c.holdFire = !(Bo() || atro || o && c.reactT <= 0 && (go.level >= 1 || ko > 0) || Ua.sinceShot < 6 && x || c.warnT > (go.level >= 1 ? 3 : 99) || ko > 0 && x && h < 560 && c.warnT > .8) || hos32 && x && !o;
              // [v31] 대치 타이머 — cross30(대상 실내)이면 경고 자세 자체를 진입 카운트다운으로:
              // 실내 3.5초·실외 5초면 진입 명령(Io). 기존 8초 한계는 '문 앞 원돌기'의 시간 예산이었다.
              (c.holdFire && Eo() >= 2 || cross30 && c.holdFire) && h < 520 ? (c.standoffT = (c.standoffT || 0) + t, c.standoffT > (mustClear ? 3 : cross30 ? 3.5 : 5) && Io <= 0 && (Io = 12, c.standoffT = 0, c.cuffT = 0, tl - bo > 3.5 && (bo = tl, Ea(c, "겨눔을 풀어라! 다가간다!", "#f2f2ee", 620)))) : c.standoffT = Math.max(0, (c.standoffT || 0) - 2 * t), c.holdFire !== c.lastHold && (c.holdFire || (c.burstCool = Math.min(c.burstCool, .22), c.burst = "smg" === c.gun ? 5 : 2), c.lastHold = c.holdFire), c.holdFire && tl - Po > 3.4 && (Po = tl, hos32 ? Ea(c, ["인질극이냐! 진정해라!", "총 내리고 인질을 놓아라!", "발포하지 마라! 인질이 있다!"][a(0, 2)], "#f2f2ee", 620) : Ea(c, ["총을 내려놓아라!", "손을 들어!", "겨누지 마라!"][a(0, 2)], "#f2f2ee", 620)), c.strafeT -= t;
              const n = c.hp < (2 === c.tier ? 42 : 26),
                // [v31] 실내 압축 — 같은 건물 안에선 선호 거리를 40%로 눌러 후퇴·원돌기 방지.
                // 실내는 200~300px 폭이라 원래 선호 거리(150~250px)가 벽 밖까지 밀려났다.
                f = (c.preferD + (n ? 115 : 0)) * (pb30 && pb30 === buildingAt(c.x, c.y) ? .4 : 1);
              c.strafeT <= 0 && (c.strafeT = o ? e(.45, 1) : e(.9, 2), c.strafeDir = Math.random() < .5 ? 1 : -1);
              // [v17] 산개 접근 — 동시 교전 경찰이 같은 지점으로 몰려 서로의 사선을 막고
              // 좁은 공간에 뭉치는 문제를 슬롯 오프셋으로 해소한다.
              // [v36b] 슬롯 고정 — peers는 매 프레임 거리 필터로 재구성되므로 indexOf 슬롯이
              // 순간마다 바뀌고 접근 방향·시선이 함께 떨린다(사용자 보고: 경찰 시선 버벅).
              // 경찰별 슬롯 번호를 배정해 유지하고, engage 이탈 시 해제한다.
              // [v36b] 슬롯 고정 — peers는 매 프레임 거리 필터로 재구성되므로 indexOf 슬롯이
              // 순간마다 바뀌고 접근 방향·시선이 함께 떨린다(사용자 보고: 경찰 시선 버벅).
              // 경찰별 슬롯 번호를 배정해 유지한다(engage 이탈 시 공통 틱에서 해제).
              {
                const peers0 = C.filter(t => !t.dead && "engage" === t.state && s(t.x, t.y, Ua.x, Ua.y) < 25e4);
                if (void 0 === c.slot36 || c.slot36 < 0 || peers0[c.slot36] !== c) {
                  const taken36 = new Set(C.map(x2 => x2.slot36).filter(s36 => void 0 !== s36 && s36 >= 0));
                  let s36 = peers0.indexOf(c);
                  taken36.has(s36) && (s36 = 0);
                  while (taken36.has(s36)) s36++;
                  c.slot36 = s36
                }
              }
              const peers = C.filter(t => !t.dead && "engage" === t.state && s(t.x, t.y, Ua.x, Ua.y) < 25e4),
                slot = Math.max(0, Math.min(c.slot36, peers.length - 1)),
                slotA = y + .95 * (slot - (peers.length - 1) / 2),
                canBack = gaW(c.x, c.y, c.x - 52 * Math.cos(y), c.y - 52 * Math.sin(y));
              // strafe 진행 방향에 벽이 있으면 즉시 반대편으로 전환 — 벽을 향해 밀어붙이는 것을 차단
              !(c.strafeFlipCd > 0) && !gaW(c.x, c.y, c.x + 40 * Math.cos(y + Math.PI / 2 * c.strafeDir), c.y + 40 * Math.sin(y + Math.PI / 2 * c.strafeDir)) && (c.strafeDir = -c.strafeDir, c.strafeFlipCd = .5);
              // [v17] 이동 우선순위: 끼임 복구 > 근접 대응 > 조준 회복기(반응 시간) >
              //        체포 강제 접근 > 경고 자세 이격 > 접근(산개) > 선호 거리 유지(산개 strafe)
              if (c.stuckPathT > 0 && h > 60) {
                // 끼임 복구: 잠시 경로 탐색 이동으로 재배치(장애물 우회 후 다시 전술 이동)
                loTo(c, Ua.x, Ua.y, .8 * c.speed, t), c.ang += r(c.ang, y) * i(10, t)
              } else if (h < 52) {
                // [v17] 근접 압박: (1) 밀쳐서 거리 확보 (2) 제압 장비(곤봉) 타격 —
                // 플레이어가 계속 붙어 있어도 무한 후퇴만 하지 않고 대응한다.
                if (c.shoveCool <= 0 && !Ua.taserT) {
                  Ua.vx += 240 * Math.cos(y), Ua.vy += 240 * Math.sin(y), Ua.rec = Math.min(1, Ua.rec + .3), c.punchT = 0, c.punchHit = !0, c.shoveCool = 1.15, c.staggerT = .35, Math.random() < .4 && Ea(c, ["뒤로 물러서라!", "거리를 벌려!"][a(0, 1)], "#f2f2ee", 620)
                } else if (g >= 1 && c.meleeCool <= 0 && c.swingT < 0 && !Ua.taserT) c.swingT = 0, c.swingHit = !1, c.swingDir = -c.swingDir, c.meleeCool = .8, L.swing();
                else if (g < 1 && c.cool <= 0 && c.punchT < 0) c.punchT = 0, c.punchHit = !1, c.punchAlt = !c.punchAlt, c.cool = .55;
                else if (canBack) ao(c, c.x + 56 * Math.cos(y + Math.PI), c.y + 56 * Math.sin(y + Math.PI), .5 * c.speed, t);
                c.ang += r(c.ang, y) * i(10, t)
              } else if (o && c.reactT > 0 && h < 340) {
                // 조준 반응: 총을 겨눈 채 1회 측면 회피 — 회피 공간이 없으면 [v36b] 벽이
                // 아닌 쪽으로, 그마저 없으면 제자리(무장 경계 유지). 뒤로 박는 것 폐지.
                const sd = y + Math.PI / 2 * c.strafeDir;
                gaW(c.x, c.y, c.x + 44 * Math.cos(sd), c.y + 44 * Math.sin(sd)) ? (c.vx += (185 * Math.cos(sd) - c.vx) * i(9, t), c.vy += (185 * Math.sin(sd) - c.vy) * i(9, t), c.x += c.vx * t, c.y += c.vy * t, ha(c, 9, 0)) : canBack ? ao(c, c.x + 56 * Math.cos(y + Math.PI), c.y + 56 * Math.sin(y + Math.PI), .5 * c.speed, t) : (c.vx *= Math.exp(-8 * t), c.vy *= Math.exp(-8 * t));
                c.ang += r(c.ang, y) * i(12, t)
              } else if (cross30 && (!c.holdFire || Io > 0 || mustClear || atro || Bo())) {
                // [v31] 공간 압축(진입 독트린) — 대상이 다른 공간(실내↔실외)에 있으면 거리
                // 유지·산개·strafe를 전부 폐기하고 '문 통과 진입'이 최우선이다. 기존 우선순위에선
                // 선호 거리 오프셋이 문 밖에 걸려 경찰이 문 앞에서 호버링·원돌기만 했다
                // ('들어간 걸 봤는데도 안 들어감'의 구조적 뿌리). loTo의 문 앞→안쪽 2단
                // 동선이 진입을 보장하고, 같은 공간이 되는 순간 본래 교전 독트린이 재개된다.
                // [v40] 진입 대기열 — 여러 경찰이 한 문으로 몰릴 때 차례를 기다린다
                const mqE40 = doorQueue40(c, t, Ua.x, Ua.y);
                mqE40 ? (mvA(c, mqE40.x, mqE40.y, .8 * c.speed, t), c.ang += r(c.ang, y) * i(10, t)) : (mvA(c, Ua.x, Ua.y, .95 * c.speed, t), c.ang += r(c.ang, y) * i(10, t))
              } else if (cross30 && c.holdFire) {
                // [v31] 경고 자세 압축 — 사격 보류 중엔 문 바깥 접근점까지 접근해 대치한다.
                // (기존엔 선호 거리 유지 분기가 문에서 수백 px 떨어진 자세를 유지시켰다)
                const dp31 = doorPts(pb30);
                dp31 && mvA(c, dp31.o.x, dp31.o.y, .8 * c.speed, t), c.ang += r(c.ang, y) * i(10, t)
              } else if (c.holdFire && Io > 0) {
                // 체포 강제 단계: 산개 슬롯으로 접근해 검문 자세
                if (h > 120) mvA(c, Ua.x + Math.cos(slotA) * Math.min(64, .4 * h), Ua.y + Math.sin(slotA) * Math.min(64, .4 * h), .7 * c.speed, t);
                else if (h < 60) c.vx *= Math.exp(-6 * t), c.vy *= Math.exp(-6 * t);
                else {
                  const e = y + Math.PI / 2 * c.strafeDir;
                  c.vx += (70 * Math.cos(e) - c.vx) * i(6, t), c.vy += (70 * Math.sin(e) - c.vy) * i(6, t), c.x += c.vx * t, c.y += c.vy * t, ha(c, 9, 0)
                }
                c.ang += r(c.ang, y) * i(10, t)
              } else if (c.holdFire && o && h < 170) {
                // [v36b] 이격 방향이 벽이면 후퇴 대신 측면 이동 — '입구 정반대 벽에 등을
                // 대고 나를 바라보며 비끼기'(사용자 보고)의 직접 원인이던 무게중 백스텝 제거
                const sdH170 = y + Math.PI / 2 * c.strafeDir;
                canBack ? ao(c, c.x + 56 * Math.cos(y + Math.PI), c.y + 56 * Math.sin(y + Math.PI), .45 * c.speed, t) : (c.vx += (160 * Math.cos(sdH170) - c.vx) * i(6, t), c.vy += (160 * Math.sin(sdH170) - c.vy) * i(6, t), c.x += c.vx * t, c.y += c.vy * t, ha(c, 9, 0)), c.ang += r(c.ang, y) * i(10, t)
              } else if (c.holdFire && h > 130) {
                const tx = Ua.x + Math.cos(slotA) * Math.min(50, .3 * h),
                  ty = Ua.y + Math.sin(slotA) * Math.min(50, .3 * h);
                h < 240 && gaW(c.x, c.y, tx, ty) ? ao(c, tx, ty, .55 * c.speed, t) : loTo(c, tx, ty, .55 * c.speed, t), c.ang += r(c.ang, y) * i(10, t)
              } else if (h > f + 70 && !c.holdFire) {
                // 접근 — 산개 슬롯 오프셋 + 무력 단계별 접근 속도(제압 장비는 안정적으로 접근)
                const ap = 1 === g ? 1.04 : .9,
                  ld = 1 === g ? Math.min(.4, h / 700) : 0,
                  tx = Ua.x + Ua.vx * ld + Math.cos(slotA) * Math.min(80, Math.max(0, .55 * (h - f))),
                  ty = Ua.y + Ua.vy * ld + Math.sin(slotA) * Math.min(80, Math.max(0, .55 * (h - f)));
                // [v23] mvA — 직선이 몸 너비로 뚫릴 때만 직진, 아니면 A* 우회.
                // 기존 ga()는 선 하나만 봐서 코너를 스치는 직진을 골라 벽에 비끼게 만들었다
                mvA(c, tx, ty, ap * c.speed, t), c.ang += r(c.ang, y) * i(10, t)
              } else if (h < f - 70 && To() && !c.holdFire)
                // [v36b] 선호 거리 초과 이탈도 벽 판정 — 막혔으면 제자리 경계
                canBack ? ao(c, c.x + 46 * Math.cos(y + Math.PI), c.y + 46 * Math.sin(y + Math.PI), .55 * c.speed, t) : (c.vx *= Math.exp(-6 * t), c.vy *= Math.exp(-6 * t)), c.ang += r(c.ang, y) * i(6, t);
              else {
                // 선호 거리 유지: 산개 strafe
                const e = y + Math.PI / 2 * c.strafeDir,
                  // [v21] 사격 가능 상태에선 크게 빙글빙글 돌지 않고 미세 이동만 — 원을 그리며 접근하던 현상 제거
                  // [v29] 겨눔당한 경찰은 총구를 유지한 채 제자리 경계 — 210px/s 좌우 원돌기 제거
                  aa = (o ? 42 : 110) * (!c.holdFire && c.reactT <= 0 ? .3 : 1),
                  mx = c.x,
                  my = c.y;
                c.vx += (aa * Math.cos(e) - c.vx) * i(8, t), c.vy += (aa * Math.sin(e) - c.vy) * i(8, t), c.x += c.vx * t, c.y += c.vy * t, ha(c, 9, 0), c.ang += r(c.ang, y) * i(12, t), Math.hypot(c.x - mx, c.y - my) < aa * t * .3 ? c.stuckT += t : c.stuckT = 0
              }
              // [v17] 끼임 복구 — 어떤 이동 분기에서든 1초 이상 제자리면 strafe 반전 +
              // 경로 탐색 재배치(stuckPathT)로 벽 사이에서 못 빠져나가는 상태를 해소한다
              c.stuckT > .6 && (c.stuckT = 0, c.strafeDir = -c.strafeDir, c.strafeT = e(.7, 1.3), c.stuckPathT = 2,
              // [r9] 끼임 복구 시 새 strafe 방향으로 실제 관성 부여 — 벽 사이에서 좌우로만 떨면서 못 빠져나가던 현상 제거
              (() => {
                const sd = y + Math.PI / 2 * c.strafeDir,
                  qb = ye(c.x + 40 * Math.cos(sd), c.y + 40 * Math.sin(sd));
                oe[qb[1] * te + qb[0]] || (c.vx += 150 * Math.cos(sd), c.vy += 150 * Math.sin(sd))
              })());
              if (n && Math.random() < .14 * t) {
                Ea(c, ["부상당했다! 지원 요청!", "지원! 여기 있다!"][a(0, 1)], "#f2f2ee", 660);
                for (const t of C) t === c || t.dead || "engage" === t.state || s(t.x, t.y, c.x, c.y) < 49e4 && (t.burstCool = Math.min(t.burstCool, .3))
              }
              // [v17] 사격 규율: 반응 시간 경과 + 개화(holdFire 해제) 상태에서만 발사.
              // holdFire 판정에 정당 방위(조준 반격)·중범죄·총기 난동 기억이 모두 반영되어 있다.
              // 예측 지점까지 탄로가 막히면 발사하지 않고 측면 이동으로 각도를 연다.
              // [v40] 무장 게이트 — 실제로 총을 뽑아 든(weap === gun, 홀스터/드로우 완료) 경찰만
              // 발사한다. 기존엔 주먹 상태(무장 미완)인 경찰도 burst가 돌면 총을 쏴
              // '총을 들지 않았는데 총을 쏜다'로 보였다. 조준도 매 프레임 목표로 재정렬한다.
              const gunReady = c.weap === c.gun && c.holT < 0 && c.drawT >= 1,
                mayFire = c.reactT <= 0 && !c.holdFire && gunReady;
              mayFire && (c.ang += r(c.ang, y) * i(22, t));
              if (!mayFire) c.burst = 0;
              else if (c.burst > 0) {
                c.burstCool -= t;
                const a = Math.abs(r(c.ang, y));
                // [v40] 발사 각도 정렬 — 조준선이 목표를 향할 때만 발사한다(이상한 곳을 보며
                // 사격하던 문제 제거). 총구(c.ang)는 발사 직전 실제 탄도각으로 맞춘다.
                if (c.burstCool <= 0 && h < 620 && a < .42 && canSee(c, Ua.x, Ua.y, {
                  dist: 620,
                  thruDoor: !0
                })) {
                  const t = l(h / 780, .05, .5),
                    a0 = Ua.x + Ua.vx * t,
                    a1 = Ua.y + Ua.vy * t;
                  if (!ga(c.x, c.y, a0, a1, !0)) c.burstCool = .28, c.strafeT = Math.min(c.strafeT, .3);
                  else if (carBlocksShot30(c.x, c.y, a0, a1)) {
                    // [v30.1] 차량이 사선을 막았다 — 총알을 차체에 낭비하지 말고 측면으로
                    // 빠져 각도를 연다. 막힌 차 반대편으로 strafe 방향을 골라 관성까지 부여.
                    c.burstCool = .3, c.strafeT = Math.max(c.strafeT, e(.5, .9));
                    const bc30 = carBlocksShot30(c.x, c.y, a0, a1),
                      cr30 = (a0 - c.x) * (bc30.y - c.y) - (a1 - c.y) * (bc30.x - c.x),
                      sd30 = y + Math.PI / 2 * (cr30 > 0 ? -1 : 1);
                    c.strafeDir = cr30 > 0 ? -1 : 1;
                    if ((c.carNudgeT || 0) < tl) {
                      c.carNudgeT = tl + 1, c.vx += 130 * Math.cos(sd30), c.vy += 130 * Math.sin(sd30)
                    }
                  } else {
                    const a = Math.atan2(a1 - c.y, a0 - c.x) + e(-.04, .04);
                    zo(c.x, c.y, a, h) ? c.burstCool = .15 : (ua("cop", c.weap, c.x, c.y, a, 6, .42), c.burst--, c.burstCool = .12, c.rec = Math.min(1, c.rec + .45), 0 === c.burst && xg(c.x, c.y, 540), c.kick += e(-.05, .05))
                  }
                }
              } else c.burstCool -= t, c.burstCool <= 0 && (c.burst = "smg" === c.gun ? 5 : 2, c.burstCool = e(.4, .85), xg(c.x, c.y, 540));
              break
            }
            case "arrest": {
              if (Ua.dead) {
                c.state = "patrol";
                const t = We();
                c.tx = t.x, c.ty = t.y, c.cuffT = 0;
                break
              }
              // [v29] 겨눔(ko) 중엔 체포가 아니라 교전 — 곤봉 접근 붕괴 차단
              // [v36b] 무장 중(level<1)에도 경계 우선 — 수갑 대신 holdFire 대치
              // [v40] 무장(총기 위협)일 때만 경계로 전환한다 — 무장이 없는데(주먹) 경계로
              // 넘어가면 교전 분기의 '무장 없음→체포' 가드와 매 프레임 맞물려 바운스했다.
              if (Bo() || ko > 0 || Eo() >= 2 && Io <= 0) {
                tl - mo > 4 && (mo = tl), c.state = "engage", c.cuffT = 0;
                break
              }
              // 상황 정보가 없으면 체포 대신 순찰 복귀(무장이면 경계 유지)
              if (go.level < 1 && go.tipT <= 0) {
                0 === g ? (c.state = "patrol", c.tx = We().x, c.ty = We().y, c.cuffT = 0) : (tl - mo > 4 && (mo = tl), c.state = "engage", c.cuffT = 0);
                break
              }
              if (!x && c.lostT > 3) {
                c.state = "hunt", c.tx = c.lx, c.ty = c.ly, c.cuffT = 0;
                break
              }
              if (Ua.veh && h > 260) {
                if (c.vehGiveT = (c.vehGiveT || 0) + t, c.vehGiveT > 3) {
                  c.state = "hunt", c.tx = c.lx, c.ty = c.ly, c.vehGiveT = 0, c.cuffT = 0;
                  break
                }
              } else c.vehGiveT = 0;
              const e = Math.hypot(Ua.vx, Ua.vy),
                l = C.some(t => t !== c && !t.dead && (t.taserAim >= 0 || t.taserT >= 0 && !t.taserFired));
              if (c.taserAim < 0 && c.taserT < 0 && c.hasTaser && g < 2 && !l && x && !Ua.veh && Ua.taserT <= 0 && c.taserCd <= 0 && !c.grabbing && (e >= 60 && h > 52 && h < 260 || po > 0 && h > 24 && h < 260) && (c.taserAim = 0, tl - Ro > 4.5 && (Ro = tl, Ea(c, "테이저 준비! 멈춰라!", "#f2f2ee", 520))), c.taserAim >= 0) {
                c.vx *= Math.exp(-9 * t), c.vy *= Math.exp(-9 * t), c.ang += r(c.ang, Math.atan2(Ua.y - c.y, Ua.x - c.x)) * i(14, t), c.taserAim += t, !x || Ua.dead || Ua.veh || Ua.taserT > 0 || g >= 2 || h > 330 || h < 46 && e < 60 && po <= 0 ? c.taserAim = -1 : c.taserAim >= 1 && (c.taserAim = -1, c.taserT = 0, c.taserFired = !1);
                break
              }
              if (h > 34) {
                if (c !== n && x && h < 220 && o.length > 1) {
                  const e = Math.atan2(c.y - Ua.y, c.x - Ua.x) + .85 * (o.indexOf(c) - (o.length - 1) / 2),
                    a = Math.min(70, .6 * h);
                  ao(c, Ua.x + Math.cos(e) * a, Ua.y + Math.sin(e) * a, .78 * c.speed, t)
                // [v31] ao→mvA — 닫힌 문 너머 대상에게 직선 ao로 박다 버벅대던 체포 추격을
                // 문 통과 2단 동선으로 교체. 근접 추격도 문을 인지한다.
                } else x && h < 140 ? mvA(c, Ua.x, Ua.y, .78 * c.speed, t) : x ? loTo(c, Ua.x, Ua.y, .78 * c.speed, t) : loTo(c, c.lx, c.ly, .72 * c.speed, t);
                // [v40] eo 조향을 끈 대신 접근 중에도 몸통을 대상으로 향하게 한다(체포 추격)
                x && (c.ang += r(c.ang, Math.atan2(Ua.y - c.y, Ua.x - c.x)) * i(8, t));
                c.cuffT = Math.max(0, c.cuffT - t)
              } else {
                c.vx *= Math.exp(-8 * t), c.vy *= Math.exp(-8 * t), c.ang += r(c.ang, Math.atan2(Ua.y - c.y, Ua.x - c.x)) * i(10, t);
                const e = Math.hypot(Ua.vx, Ua.vy);
                if (c.staggerT = Math.max(0, (c.staggerT || 0) - t), !c.grabbing && c.staggerT <= 0 && h > 21 && !Ua.veh && (ao(c, Ua.x, Ua.y, .8 * c.speed, t), c.vx *= Math.exp(-6 * t), c.vy *= Math.exp(-6 * t)), !c.grabbing && c.staggerT <= 0 && !Ua.veh ? (c.grabWind = (c.grabWind || 0) + t, Math.random() < .6 * t && Ea(c, ["잡는다!", "엎드려!", "가만히 있어!"][a(0, 2)], "#f2f2ee"), c.grabWind > .3 && h < 30 && e < 110 && (c.grabbing = !0, c.grabWind = 0, c.cuffT = Math.min(c.cuffT, .25), (!Ua.grabToastT || tl - Ua.grabToastT > 3) && (Ua.grabToastT = tl, Ml("경찰에게 붙잡혔다 — [이동키 연타]로 저항!")))) : h > 42 && (c.grabWind = 0), c.grabbing) {
                  if (h > 27 && (ao(c, Ua.x, Ua.y, .55 * c.speed, t), c.vx *= Math.exp(-4 * t), c.vy *= Math.exp(-4 * t)), Ua.taserT > 0 ? c.cuffT += 1.7 * t : e > 18 ? c.cuffT -= 1.4 * t : c.cuffT += 1.15 * t, e > 18 && Math.random() < 2.4 * t && ba((c.x + Ua.x) / 2, (c.y + Ua.y) / 2, "rgba(255,255,255,.5)", 2, 11, .22), c.cuffT <= -.35) {
                    c.grabbing = !1, c.grabWind = 0, c.staggerT = .9, c.cuffT = 0, po = Math.max(po, 5);
                    const t = Math.atan2(c.y - Ua.y, c.x - Ua.x);
                    c.vx += 190 * Math.cos(t), c.vy += 190 * Math.sin(t), Ml("손을 뿌리쳤다!")
                  } else if (c.cuffT > 1.5) {
                    qo();
                    break
                  }
                } else if (Ua.taserT > 0) {
                  if (c.cuffT += 1 * t, c.cuffT > 1.6) {
                    qo();
                    break
                  }
                } else if (e > 18 || c.staggerT > 0) c.cuffT = Math.max(0, c.cuffT - t), 1 === g ? c.swingT < 0 && c.meleeCool <= 0 && h < _a[c.sidearm].range + 12 && (c.swingT = 0, c.swingHit = !1, c.swingDir = -c.swingDir, c.meleeCool = .8, L.swing()) : c.punchT < 0 && c.cool <= 0 && h < 30 && (c.punchT = 0, c.punchHit = !1, c.punchAlt = !c.punchAlt, c.cool = .55);
                else if (c.cuffT += .55 * t, c.cuffT > 2.2) {
                  qo();
                  break
                }
              }
              break
            }
            case "hunt":
              if (x) {
                if (Bo()) c.state = "engage";
                else if (Eo() >= 2) c.state = "engage", c.burstCool = Math.min(c.burstCool, .15), tl - Po > 3.4 && (Po = tl);
                else if (go.level > 0 || go.tipT > 0)
                  // [v36b] 체포는 별 1개 이상일 때만 — 수배가 낮은 무장 가만히 있음(사용자
                  // 보고: 갑자기 체포)은 경계(engage holdFire)로 만족한다. 주의: tipT는
                  // '신고 접수 → 출동 중' 신호일 뿐이고 위협 신고(.12/6초)로도 켜지므로
                  // 체포 권한 판정에 쓰면 안 된다(바로 직전 실패 원인).
                  g > 0 && go.level < 1 ? (c.state = "engage", c.burstCool = Math.min(c.burstCool, .15), tl - Po > 3.4 && (Po = tl)) : (tl - bo > 4 && (bo = tl), c.state = "arrest");
                else {
                  c.state = "patrol";
                  const t = We();
                  c.tx = t.x, c.ty = t.y
                }
                break
              }
              // [v22] 현장 수색 스캔 — 목표 지점 도착 시 1.6~3초 멈춰 좌우 두리번한 뒤 다음 지점 탐색
              if ((c.scanT || 0) > 0) {
                c.scanT -= t, c.vx *= Math.exp(-9 * t), c.vy *= Math.exp(-9 * t);
                const sb = c.scanBase || c.ang;
                c.ang += r(c.ang, sb + 1.05 * Math.sin(1.7 * tl + c.phase)) * i(5, t);
                break
              }
              // [v34] 핏자국 역추적(상시) — 부상 용의자가 흘린 피를 수색 중 계속 확인한다.
              // 주변 460px 내 가장 최근 핏자국으로 수색 지점을 옮기고, 70px 안에서 '발견'하면
              // 마지막 목격 좌표를 갱신해 궤적을 따라 사슬처럼 목표에 다가간다.
              {
                let bt34 = null, bd34 = 460 * 460;
                for (const b of blTrail30) {
                  if (b.t < tl - 30) continue;
                  const dd34 = s(c.x, c.y, b.x, b.y);
                  dd34 < bd34 && (bd34 = dd34, bt34 = b)
                }
                if (bt34) {
                  Math.hypot(c.tx - bt34.x, c.ty - bt34.y) > 40 && (c.tx = bt34.x, c.ty = bt34.y, c.path = null, c.pathTx = void 0, c.pathTy = void 0);
                  s(c.x, c.y, bt34.x, bt34.y) < 4900 && (c.lx = bt34.x, c.ly = bt34.y, c.lvx = 0, c.lvy = 0, blTrail30.splice(blTrail30.indexOf(bt34), 1), c.searchN = 0)
                }
              }
              // [v39] 문 통과 구출을 수색(hunt)에도 적용 — 기존엔 respond에만 있어
              // 수색 단계로 넘어간 경찰은 안/밖을 오가며 벽을 비벼도 구출이 없었다.
              exitHelp36(c, t);
              // [v40] 문 진입 대기열 — 수색 중 여러 경찰이 한 건물로 몰릴 때 문 앞 정체 완화
              const mqH40 = doorQueue40(c, t);
              if (mqH40) {
                loTo(c, mqH40.x, mqH40.y, .8 * c.speed, t);
                break
              }
              if (loTo(c, c.tx, c.ty, .85 * c.speed, t)) {
                // [v32] 수색 스캔 단축 1.6~3s→1.1~2.1s·재스캔 쿨 7→5 — 수배자 수색 체감 개선
                // [v36] 고수배 경계 단축 — 3성↑에선 두리번을 0.6~1.2초로 줄여 수색 템포를 올린다
                (c.scanCd || 0) <= 0 && (c.scanT = e(1.1, 2.1) * (go.level >= 3 ? .55 : 1), c.scanBase = c.ang, c.scanCd = 5);
                // [v16] 건물 진입 2단 동선: 마지막 목격 위치가 건물 내부면 loTo가
                // 문 앞(외부 접근점) → 문 통과(내부 진입점) 순서로 우회시킨다
                // [v27b] 수색 건물 확장 — 플레이어를 직접 못 본 경찰은 lx(자기 목격지)가 거리/다른
                // 건물이라 응답해 온 범죄 건물(go.ax가 속한 건물)을 아예 수색하지 않았다. 응답해
                // 도착한 건물 문이 320px 안이면 그 건물을 수색 대상에 넣는다(5성 상점 미진입의
                // 마지막 경로 차단).
                let t = !1;
                // [v37] 냄새 궤적 추적 — 시야를 잃어도 플레이어가 지나간 실제 경로를 따라간다
                // (골목·벽 뒤 은신 시 '다 잊어버림' 해소). 궤적 끝에 도달하면 기존 수색으로 복귀.
                // 궤적을 따라가는 동안 마지막 목격 좌표를 궤적 선두로 갱신해, 추적이 끝난 뒤
                // 수색 폴백이 플레이어가 사라진 지점(궤적 끝)을 중심으로 돌게 한다.
                if (!Ua.dead) {
                  const tp37 = trailAim30(c);
                  if (tp37) {
                    c.tx = tp37.x, c.ty = tp37.y, t = !0;
                    const nw37 = pT30[pT30.length - 1];
                    nw37 && (c.lx = nw37.x, c.ly = nw37.y, c.lvx = 0, c.lvy = 0)
                  }
                }
                const gb = go.level > 0 ? buildingAt(go.ax, go.ay) : null,
                  lb0 = buildingAt(c.lx, c.ly),
                  // [v30.3] 전파된 '용의자 건물'(25초 유효) — 동료가 목격한 건물이면 모두가 거기로 수색하러 모인다
                  sb30 = (go.susT || -99) > tl - 25 && go.susBld && go.susBld.doorObj ? go.susBld : null,
                  lb = lb0 && lb0.doorObj ? lb0 : sb30 ? sb30 : !lb0 && gb && gb.enter && gb.doorObj && (() => {
                    const gd = doorPts(gb);
                    return gd && Math.hypot(c.x - gd.o.x, c.y - gd.o.y) < 320
                  })() ? gb : null;
                if (lb && lb.doorObj && !Ua.dead) {
                  // [v20] 문 앞에 멈춰 서 있지 않고 건물 안쪽을 실제로 수색한다 —
                  // 신고된 범죄 위치가 이 건물이면 그 주변을, 아니면 마지막 목격 지점 주변을 탐색
                  const hs = go.level > 0 && buildingAt(go.ax, go.ay) === lb ? {
                    x: go.ax,
                    y: go.ay
                  } : {
                    x: c.lx,
                    y: c.ly
                  };
                  // [v36] 실내 전각 수색 — 3번째 수색마다 건물 내 '목표 지점에서 가장 먼'
                  // 자유 칸으로 날아가 방을 통째로 훑는다. 기존엔 목격지 ±110px만 무작위로
                  // 돌라 막힌 벽 뒤 방은 영원히 수색하지 못했다(사용자 보고: 벽 뒤 숨으면 두리번만).
                  c.sweep36 = (c.sweep36 || 0) + 1;
                  if (c.sweep36 % 3 === 0) {
                    let far36 = null, fd36 = -1;
                    for (let yy = lb.y + 30; yy < lb.y + lb.h - 30; yy += 24)
                      for (let xx = lb.x + 30; xx < lb.x + lb.w - 30; xx += 24) {
                        const nc36 = ye(xx, yy);
                        if (oe[nc36[1] * te + nc36[0]]) continue;
                        const dd36 = s(xx, yy, hs.x, hs.y) + .3 * s(xx, yy, c.x, c.y);
                        dd36 > fd36 && (fd36 = dd36, far36 = { x: xx, y: yy })
                      }
                    far36 && (c.tx = far36.x, c.ty = far36.y, t = !0)
                  }
                  if (!t) for (const ex35 of [[hs.x, hs.y], [hs.x + 26, hs.y - 20], [hs.x - 26, hs.y + 20]]) {
                    const exx = l(ex35[0], lb.x + 30, lb.x + lb.w - 30),
                      exy = l(ex35[1], lb.y + 30, lb.y + lb.h - 30),
                      nc0 = ye(exx, exy);
                    if (!oe[nc0[1] * te + nc0[0]]) {
                      c.tx = exx, c.ty = exy, t = !0;
                      break
                    }
                  }
                  for (let k = 0; k < 14 && !t; k++) {
                    const sx = l(hs.x + e(-110, 110), lb.x + 30, lb.x + lb.w - 30),
                      sy = l(hs.y + e(-110, 110), lb.y + 30, lb.y + lb.h - 30),
                      nc = ye(sx, sy);
                    oe[nc[1] * te + nc[0]] || (c.tx = sx, c.ty = sy, t = !0)
                  }
                  // [v27b] 수색점 전부 실패 폴백 — 기존엔 hs(가구에 파묘힌 점)를 그대로 찍어 벽에 박혔다.
                  // 문 안쪽 접근점은 buildNav가 통로 칸을 보장하므로 반드시 도달 가능하다. 안쪽에서
                  // 두리번(scan)한 뒤 다음 수색점을 다시 뽑는다.
                  if (!t) {
                    const fdp = doorPts(lb);
                    fdp ? (c.tx = fdp.i.x + e(-20, 20), c.ty = fdp.i.y + e(-8, 22)) : (c.tx = hs.x, c.ty = hs.y)
                  }
                }
                // [v26] 수배 중에는 무작위 건물 문 방문 금지 — hunt가 근처 건물 문을 골라
                // 들어가고, 실내가 가구로 파묘린 매장은 내부 수색 지점이 전부 벽이라
                // 그 건물에서 영구 갇혀 우왕좌왕했다(계측: 은행 남쪽 건물에서 경찰 2명 진동).
                // 수배 중 수색은 신고 건물/마지막 목격 건물로 한정하고, 평시 순찰만 무작위 방문.
                if (!t && go.level <= 0 && go.tipT <= 0 && Math.random() < .45) {
                  let e = null,
                    a = 340;
                  for (const t of it) {
                    if (!t.enter || !t.doorRect) continue;
                    const l = s(c.x, c.y, t.x + t.w / 2, t.y + t.h / 2);
                    l < a * a && (a = Math.sqrt(l), e = t)
                  }
                  if (e) {
                    const a = Nl(e);
                    c.tx = a.x, c.ty = a.y, t = !0
                  }
                }
                if (!t) {
                  // [v30.3] 마지막 목격 '당시의 이동 방향'으로 수색점을 예측한다 — 기존엔 현재
                  // 속도(플레이어가 숨어 멈추면 0)를 써서 목격지 주변만 무작위로 헤맸다.
                  // 이제 숨어도 도망 간 방향을 앞질러 수색하고, 예측점이 건물이면 그 건물로 지정한다.
                  // [v36] 진행형 추론 — 예측 거리를 수색 단계마다 늘린다(1.5→3→4.5→6초분).
                  // 기존 1.5초 고정은 갈림길 꺾임 이후 영원히 같은 반경만 맴돌았다(사용자 보고:
                  // 코너로 꺾으면 모든 경찰이 수색 포기). 늦게 본 속도가 ~0이면(숨어들 때) 목격지
                  // 주위를 황금각으로 회전하며 확장 링 수색을 한다.
                  const sn36 = Math.min(4, c.searchN || 0),
                    lvx36 = c.lvx || 0, lvy36 = c.lvy || 0, lv36 = Math.hypot(lvx36, lvy36);
                  let px30, py30;
                  if (!isFinite(c.lx) || !isFinite(c.ly)) {
                    // [v36] 목격 정보가 없는 출동 경찰 폴백 — lx/ly NaN이면 예측점이 NaN이 되어
                    // 이동 자체가 죽는다. 신고 좌표로 대체한다.
                    c.lx = isFinite(go.ax) ? go.ax : c.x, c.ly = isFinite(go.ay) ? go.ay : c.y, c.lvx = 0, c.lvy = 0
                  }
                  if (lv36 < 20) {
                    const ra36 = 2.39996 * (c.searchN || 0);
                    px30 = c.lx + Math.cos(ra36) * (90 + 120 * sn36), py30 = c.ly + Math.sin(ra36) * (90 + 120 * sn36)
                  } else {
                    const adv36 = 90 + 150 * sn36;
                    px30 = c.lx + lvx36 / lv36 * adv36, py30 = c.ly + lvy36 / lv36 * adv36
                  }
                  px30 += e(-60, 60), py30 += e(-60, 60);
                  const pb30 = buildingAt(px30, py30);
                  if (pb30 && pb30.enter && pb30.doorObj) {
                    go.susBld = pb30, go.susT = tl;
                    const pd30 = doorPts(pb30);
                    pd30 && (px30 = pd30.o.x, py30 = pd30.o.y)
                  }
                  c.tx = l(px30, 60, 7540), c.ty = l(py30, 60, 3740)
                }
                c.searchN = Math.min(6, (c.searchN || 0) + 1);
              }
              break;
            case "direct": {
              if ((go.level > 0 || go.tipT > 0) && canRespond40(c)) {
                c.state = "respond", c.tx = go.ax, c.ty = go.ay;
                break
              }
              if (x && Eo() >= 2) {
                c.state = "engage", c.burstCool = Math.min(c.burstCool, .15), tl - Po > 3.4 && (Po = tl);
                break
              }
              if (!c.post) {
                c.state = "patrol";
                break
              }
              const e = Math.hypot(c.post.x - c.x, c.post.y - c.y);
              if (c.post.chair && !c.post.chair.broken) {
                const e = c.post.x + 22,
                  a = c.post.y + 28,
                  l = Math.hypot(e - c.x, a - c.y);
                c.sitting ? (c.vx *= Math.exp(-8 * t), c.vy *= Math.exp(-8 * t), c.ang += r(c.ang, c.post.face + .16 * Math.sin(.5 * tl + c.phase)) * i(4, t), Math.random() < .08 * t && (c.chatT = 1.2)) : l > 14 ? lo(c, e, a, 88, t) || ao(c, e, a, 88, t) : (c.sitting = !0, c.post.chair.occ = c, c.x = c.post.x, c.y = c.post.y, c.vx = c.vy = 0, c.ang = c.tAng = c.fAng = c.post.face);
                break
              }
              e > 16 ? lo(c, c.post.x, c.post.y, 88, t) : (c.vx *= Math.exp(-8 * t), c.vy *= Math.exp(-8 * t), c.ang += r(c.ang, c.post.face + .5 * Math.sin(.7 * tl)) * i(4, t), Math.random() < .1 * t && (c.chatT = 1.2));
              break
            }
            case "patrol":
              if ("traffic" === c.role && c.post) {
                c.state = "direct";
                break
              }
              // [v30] 무기상점 주인장 — 평시엔 자리 지키기. 겨눔(hostileT)이 살아 있으면
              // 그 자리에서 즉시 교전으로 전환해 난사한다.
              if ("gunsmith" === c.role && c.post) {
                c.state = c.hostileT > 0 ? "engage" : "direct";
                break
              }
              if ("station" === c.role && c.post && go.level <= 0 && go.tipT <= 0) {
                c.state = "direct";
                break
              }
              if (go.level > 0 && canRespond40(c)) {
                c.state = "respond", c.tx = go.ax, c.ty = go.ay;
                break
              }
              if (x && Eo() >= 2) {
                c.state = "engage", c.burstCool = Math.min(c.burstCool, .15), tl - Po > 3.4 && (Po = tl);
                break
              }
              if (c.pWait > 0) {
                c.pWait -= t, c.vx *= Math.exp(-8 * t), c.vy *= Math.exp(-8 * t), c.ang += .7 * Math.sin(.9 * tl + c.phase) * t;
                break
              }
              if (lo(c, c.tx, c.ty, 76, t)) {
                c.pWait = e(1.4, 3.6);
                const t = We();
                c.tx = t.x, c.ty = t.y
              }
          }
          c.swingT >= 0 && (c.swingT += t / .32, !c.swingHit && c.swingT > .38 && (c.swingHit = !0, Pa(c, _a[c.sidearm] || _a.knife, Math.atan2(Ua.y - c.y, Ua.x - c.x))), c.swingT >= 1.5 && (c.swingT = -1)), c.punchT >= 0 && (c.punchT += t / .3, !c.punchHit && c.punchT > .42 && (c.punchHit = !0, Pa(c, _a.fists, Math.atan2(Ua.y - c.y, Ua.x - c.x))), c.punchT >= 1 && (c.punchT = -1)), c.taserCd = Math.max(0, c.taserCd - t), c.taserT >= 0 && (c.taserT += t / .3, !c.taserFired && c.taserT > .5 && (c.taserFired = !0, Ko(c)), c.taserT >= 1 && (c.taserT = -1, c.taserFired = !1, c.taserCd = 3.4)), c.rec *= Math.exp(-12 * t), c.kick *= Math.exp(-13 * t), c.flashT = Math.max(0, (c.flashT || 0) - t), c.tAng += r(c.tAng, c.ang) * i(10, t), c.fAng += r(c.fAng, c.ang) * i(6, t), c.phase += Math.hypot(c.vx, c.vy) * t * .048 * (c._im && c._im < 1 ? .74 : 1);
          // [v16] 막힘 감지 — 같은 목표에서 반복 걸리면 목표를 흔들어 재탐색을 유도한다
          // [v26] 매 프레임 ±55px 지터 제거 — 지터가 lo()의 34px 경로 재사용 창을 매번
          // 깨버려 A* 재탐색이 프레임마다 폐기됐고, 예산 소진 후 직진 폴백(ao)으로 빠져
          // 벽 비끼기가 됐다. 0.8초 쿨다운을 두고 진폭도 ±42px로 축소, pathTx를 지워
          // 재탐색이 확실히 새 경로를 잡게 한다.
          c.stuckT > .55 && !(c.jitCd > 0) && (c.jitCd = .8, c.tx += e(-42, 42), c.ty += e(-42, 42), c.path = null, c.pathTx = void 0, c.pathTy = void 0);
          for (const t of C) {
            if (t === c || t.dead) continue;
            const e = s(c.x, c.y, t.x, t.y);
            if (e < 484 && e > .01) {
              const a = Math.sqrt(e),
                l = (c.x - t.x) / a,
                o = (c.y - t.y) / a;
              c.x += l * (22 - a) * .5, c.y += o * (22 - a) * .5
            }
          }
        }
      }(f),
      function(t) {
        // [v24] 문 끼임 버벅거림 개선 — 감지 반경 48→56px, 개방 속도 3.4→4.6/s, 열림 유지 .55→.85s
        // [v27b] 문 신뢰성 재수정 — (1)예측 개방: 70px(슬라이드 84px) 안에서 문 쪽으로 다가오는 존재는
        // 도착 전에 문을 미리 연다. 스프린트하는 경찰이 반개방(open<.62는 충돌체) 문에 부딪혀
        // 감지 밖으로 튕겨 나가고 문이 닫히는 '문 앞 진동'(상점 진입 실패·문 열고닫기 불가 체감)의
        // 직접 원인을 제거한다. (2)개방 속도 4.6→6.4/s — 0.1초 만에 통과 기준(.62) 도달.
        const hit = (px, py, vx2, vy2, e, a, o, dt2) => {
          const dx = a - px, dy = o - py, d = Math.hypot(dx, dy) || 1;
          // 예측 개방 — 이동 중이고 문 방향 성분이 20px/s 이상이면 먼저 연다
          if (d < (e.slide ? 84 : 70) && (vx2 || vy2) && (vx2 * dx + vy2 * dy) / d > 20) return !0;
          return Math.abs(px - a) < (e.slide ? 70 : 58) && Math.abs(py - o) < 60;
        };
        for (const e of rt) {
          const a = e.x + e.w / 2,
            o = e.y + e.h / 2;
          let n = !1;
          for (const t of R)
            if (!t.dead && !(t.downT > 0) && hit(t.x, t.y, t.vx, t.vy, e, a, o)) {
              n = !0;
              break
            }
          // [v19] 자동문이 플레이어도 감지하도록 수정 — 은행/차량판매점 진입 가능
          if (!n && !Ua.dead && hit(Ua.x, Ua.y, Ua.vx, Ua.vy, e, a, o)) n = !0;
          if (!n)
            for (const t of C)
              if (!t.dead && hit(t.x, t.y, t.vx, t.vy, e, a, o)) {
                n = !0;
                break
              }
          // [v30] 플레이어가 문 46px 안에 서 있으면 문을 열어 둔다(문에 눌려 나가지 않게)
          !n && !Ua.dead && Math.abs(Ua.x - a) < 46 && Math.abs(Ua.y - o) < 46 && (n = !0), e.holdP = n, n && (e.autoT = .85), e.autoT = Math.max(0, e.autoT - t);
          const i = e.openT > 0 || e.autoT > 0 ? 1 : 0,
            r = e.open;
          e.open += l(i - e.open, -6.4 * t, 6.4 * t), (r <= .02 && e.open > .02 || r >= .98 && e.open < .98) && l(1 - Math.hypot(a - Ua.x, o - Ua.y) / 900, .05, .7) > .06 && (!e.sndT || tl - e.sndT > 1.2) && Math.hypot(a - Ua.x, o - Ua.y) < 420 && (e.sndT = tl, L.door()), e.open < .02 && 0 === i && (e.open = 0), e.open > .98 && 1 === i && (e.open = 1)
        }
      }(f),
      function(a) {
        for (const o of A) {
          if (o.flashT = Math.max(0, o.flashT - a), o.honkT = Math.max(0, o.honkT - a), o.hp <= 0 && !o.wrecked && cn(o), o.burnT > 0 && (o.burnT -= a, Math.random() < 20 * a && g.push({
              x: o.x + e(-10, 10),
              y: o.y + e(-8, 8),
              vx: e(-12, 12),
              vy: e(-30, -8),
              r: e(3, 6),
              gr: 20,
              life: e(.35, .8),
              max: .8,
              a: .5,
              spr: Math.random() < .5 ? "#e8862a" : "#26262a",
              drag: 2,
              ph: e(0, t)
            })), o.disabled && (o.v *= Math.exp(-2.5 * a), Math.random() < 6 * a && g.push({
              x: o.x + e(-8, 8),
              y: o.y + e(-8, 8),
              vx: e(-8, 8),
              vy: e(-14, -4),
              r: 3,
              gr: 14,
              life: 1.1,
              max: 1.1,
              a: .34,
              spr: "#3a3a3e",
              drag: 2,
              ph: e(0, t)
            })), o.jackHold || o.jack) o.v *= Math.exp(-5 * a), o.steer *= Math.exp(-3 * a), o.jackHold && !o.jack && (o.jackHold = !1);
          else if (void 0 !== o.busLeg) busDrive30(o, a);
          else if ("player" !== o.driver || Ua.dead) o.ai ? nn(o, a) : o.mission ? rn(o, a) : o.v *= Math.exp(-3 * a);
          else {
            // [v18] 조이스틱 주행 — 위/아래로 가속·브레이크, 좌우로 아날로그 조향
            const t = l((Ya.KeyW || Ya.ArrowUp ? 1 : 0) - (Ya.KeyS || Ya.ArrowDown ? 1 : 0) + (MB.id >= 0 ? -MB.my : 0), -1, 1),
              steerIn = l((Ya.KeyD || Ya.ArrowRight ? 1 : 0) - (Ya.KeyA || Ya.ArrowLeft ? 1 : 0) + (MB.id >= 0 ? MB.mx : 0), -1, 1);
            // [v30] 펑크 바퀴 — 최고 속도 감소(개당 22%) + 앞바퀴 펑크 방향 끌림
            const wf30 = 1 - Math.min(.66, .22 * (o.flatN || 0)),
              maxE30 = (o.disabled ? 30 : o.max * wf30);
            let pull30 = 0;
            for (const wh of o.wheels || []) wh.flat && wh.lx > 0 && (pull30 += wh.ly > 0 ? 1.15 : -1.15);
            // [v42] 연료 — 플레이어가 모는 차는 주행하며 기름이 준다. 바이크는 제외.
            {
              const gasCar = "bike" !== o.kind,
                dry = gasCar && (o.fuel ?? 100) <= 0;
              if (t > 0 && !dry) {
                o.v += o.acc * t * a * wf30;
                gasCar && (o.fuel = Math.max(0, (o.fuel ?? 100) - Math.abs(o.v) * .0022 * a));
                gasCar && (o.fuel ?? 100) < 18 && (!o.fuelWarnT || tl - o.fuelWarnT > 6) && (o.fuelWarnT = tl, Ml("연료가 얼마 없다 — 종합마트 휘발유로 주유하자"));
              } else if (t > 0 && dry) {
                o.v *= Math.exp(-2.2 * a);
                (!o.fuelWarnT || tl - o.fuelWarnT > 5) && (o.fuelWarnT = tl, Ml("기름이 떨어졌다 — 차가 더 이상 나아가지 않는다"));
              } else t < 0 ? o.v -= .85 * o.acc * -t * a : o.v *= Math.exp(-.9 * a)
            }
            o.v = l(o.v, .35 * -maxE30, maxE30), o.steer += (steerIn - o.steer) * i(10, a * (o.flatN ? 1.25 : 1)), Math.abs(o.v) > 4 && (o.ang += (2.5 * o.steer + pull30 * .85 * l(Math.abs(o.v) / 200, 0, 1)) * l(Math.abs(o.v) / 190, 0, 1) * (o.v < 0 ? -1 : 1) * a),
            (o.flatN || 0) > 0 && Math.abs(o.v) > 60 && Math.random() < 9 * a && (g.push({ x: o.x + Math.cos(o.ang) * o.L * .3, y: o.y + Math.sin(o.ang) * o.L * .3, vx: e(-14, 14), vy: e(-24, -6), r: e(2.5, 4.5), gr: 12, life: .5, max: .5, a: .32, spr: "#3a3a40", drag: 2, ph: e(0, t) }), Math.random() < .4 && x.push({ x: o.x + Math.cos(o.ang) * o.L * .3, y: o.y + Math.sin(o.ang) * o.L * .3, vx: e(-120, 120), vy: e(-120, 120), life: e(.05, .1), max: .1, drag: 6, len: 1, w: 1, col: "#ffd76a" }))
          }
          // [v41] 차량 이동 경계를 확장 맵 크기로 — 기존 3770×2970 클램프 때문에 새 지구로
          // 차를 몰고 "밖으로" 나갈 수 없던 버그(원도심 밖으로 차가 못 나감) 수정.
          Math.abs(o.v) > 1 && (o.x += Math.cos(o.ang) * o.v * a, o.y += Math.sin(o.ang) * o.v * a, o.x = l(o.x, 30, j - 30), o.y = l(o.y, 30, G - 30)), sn(o), fn(o)
        }
        for (let t = 0; t < A.length; t++)
          for (let a = t + 1; a < A.length; a++) {
            const o = A[t],
              n = A[a],
              i = o.r + n.r,
              r = s(o.x, o.y, n.x, n.y);
            if (r < i * i && r > .01) {
              const t = Math.sqrt(r),
                a = (n.x - o.x) / t,
                s = (n.y - o.y) / t,
                f = (i - t) / 2;
              o.x -= a * f, o.y -= s * f, n.x += a * f, n.y += s * f;
              const c = Math.abs(o.v - n.v);
              if (c > 150) {
                L.crash(l(c / 500, .3, .9)), o.hp -= .03 * c, n.hp -= .03 * c, o.flashT = n.flashT = .15, o.v *= .5, n.v *= .5, ("player" === o.driver || "player" === n.driver) && (Ja = Math.min(1, Ja + .3), "police" !== o.kind && "police" !== n.kind || vo(.12, o.x, o.y, !0));
                for (let t = 0; t < 5; t++) x.push({
                  x: (o.x + n.x) / 2,
                  y: (o.y + n.y) / 2,
                  vx: e(-240, 240),
                  vy: e(-240, 240),
                  life: e(.1, .16),
                  max: .16,
                  drag: 5,
                  len: 1.1,
                  w: 1.1
                })
              }
            }
          }
      }(f),
      function(a) {
        // [v48] 운동장 경기가 꺼져 있으면(1·2단계) 공 물리·필드 클램프도 쉰다.
        if (soccer.nextT > 1e8) return;
        Kt = Math.max(0, Kt - a), Ft.vx *= Math.exp(-1.5 * a), Ft.vy *= Math.exp(-1.5 * a), Ft.rot += (Ft.vx - Ft.vy) * a / 7 * .5, Ft.x += Ft.vx * a, Ft.y += Ft.vy * a, Ft.x < 1527 && (Ft.x = 1527, Ft.vx = .55 * Math.abs(Ft.vx)), Ft.x > 2233 && (Ft.x = 2233, Ft.vx = .55 * -Math.abs(Ft.vx)), Ft.y < 1937 && (Ft.y = 1937, Ft.vy = .55 * Math.abs(Ft.vy)), Ft.y > 2423 && (Ft.y = 2423, Ft.vy = .55 * -Math.abs(Ft.vy));
        const l = (t, e) => {
          if (t.dead || t.veh) return;
          const a = s(t.x, t.y, Ft.x, Ft.y),
            l = e + 7;
          if (a < l * l && a > .01) {
            const e = Math.sqrt(a),
              o = (Ft.x - t.x) / e,
              n = (Ft.y - t.y) / e;
            Ft.x = t.x + o * l, Ft.y = t.y + n * l;
            const i = Math.hypot(t.vx || 0, t.vy || 0);
            i > 26 && (Ft.vx += o * i * .85, Ft.vy += n * i * .85)
          }
        };
        Ua.dead || Ua.veh || l(Ua, 13);
        for (const t of R) Math.abs(t.x - Ft.x) < 120 && Math.abs(t.y - Ft.y) < 120 && l(t, 9);
        for (const t of C) Math.abs(t.x - Ft.x) < 120 && Math.abs(t.y - Ft.y) < 120 && l(t, 9);
        if (Kt <= 0)
          for (const a of ft)
            if ("goal" === a.kind && Ft.x > a.x - 2 && Ft.x < a.x + a.w + 2 && Ft.y > a.y - 2 && Ft.y < a.y + a.h + 2) {
              Kt = 3, Ml("골~~~!"), ba(Ft.x, Ft.y, "rgba(255,255,255,.9)", 6, 60, .5);
              for (let a = 0; a < 24; a++) {
                const a = e(0, t),
                  l = e(80, 300);
                x.push({
                  x: Ft.x,
                  y: Ft.y,
                  vx: Math.cos(a) * l,
                  vy: Math.sin(a) * l,
                  life: e(.2, .5),
                  max: .5,
                  drag: 3,
                  len: 1.6,
                  w: 1.6
                })
              }
              Ft.x = 1880, Ft.y = 2180, Ft.vx = Ft.vy = 0;
              break
            }
      }(f),
      function(t) {
        if (go.sinceCrime += t, go.sinceSeen += t, go.tipT = Math.max(0, go.tipT - t), po = Math.max(0, po - t), Io = Math.max(0, Io - t), ko = Math.max(0, ko - t), wo = Math.max(0, wo - t), So = Math.max(0, So - t), Ao = Math.max(0, Ao - t), Wo = Math.max(0, Wo - t), go.level > 0 && go.sinceCrime > 10 && go.sinceSeen > 8 && (go.level = Math.max(0, go.level - t * (.07 + Math.min(.09, .006 * go.sinceSeen)))), go.pend && (go.pend.t -= t, go.pend.t <= 0)) {
          const t = go.pend;
          go.pend = null, go.level = Math.min(5, go.level + t.amount), go.ax = t.x, go.ay = t.y;
          for (const e of C) e.dead || "engage" === e.state || (e.state = "respond", e.tx = t.x, e.ty = t.y, e.path = null);
          Oo = tl, wl()
        }
        // [v25] 무전 정보 하달 — 수배 3성 이상이면 본부가 '현재 추정 위치'를 1.2초마다
        // 전 경찰에 뿌린다(초기 설계 복원). 벽·건물 하나 넘어섰다고 나를 잊고 현장을
        // 헤매던 문제를 고친다: hunt/respond 경찰은 마지막 목격 좌표가 아니라 하달된
        // 실제 위치로 경로를 다시 잡고(loTo 문 2단 동선 경유) 건물 진입도 같은 정보를
        // 공유해 합을 맞춰 진입한다. engage/arrest는 이미 실시간 추격이라 제외.
        go.radioT = (go.radioT || 0) - t;
        // [v26] 무전 하달은 '실제 목격 정보'가 살아 있을 때만 — 기존엔 수배 3성+에선 시야와
        // 무관하게 1.2초마다 완전한 실시간 위치가 하달돼 은신이 원리적으로 불가능했고(초기
        // 전지 메커니즘의 소프트 부활), 수배 감소가 목격 여부와 무관하게 멈췄다(수축 계측:
        // 외곽 은신 25초에도 수배 4.13 고정). sinceSeen(마지막 목격 이후 시간) 6초 이내일 때만
        // 하달하고, 그 외엔 마지막 목격 좌표를 유지해 자연스러운 수색·헤짐·체감을 만든다.
        if (go.radioT <= 0 && go.level >= 3 && go.sinceSeen < 6 && !Ua.dead && !(Ua.graceT > 0)) {
          go.radioT = 1.2;
          // [v40] 무전 추정 위치도 용의자가 실내면 그 건물 안으로 제한한다(위 clampBld40 주석)
          const rb40 = buildingAt(Ua.x, Ua.y), rbIn40 = rb40 && rb40.enter ? rb40 : null;
          for (const rc of C) {
            if (rc.dead || "engage" === rc.state || "arrest" === rc.state) continue;
            if ("respond" === rc.state || "hunt" === rc.state) {
              rc.lx = Ua.x, rc.ly = Ua.y, rc.tx = Ua.x + e(-30, 30), rc.ty = Ua.y + e(-30, 30), rbIn40 && ([rc.tx, rc.ty] = clampBld40(rc.tx, rc.ty, rbIn40)), rc.path = null
            } else rc.lx = Ua.x, rc.ly = Ua.y
          }
        }
        wl(),
          function() {
            let t = "",
              e = !1;
            go.level > 0 && (go.sinceSeen > 3 ? t = "숨는 중… 보이지 않으면 수배 하락" : (t = "경찰에게 목격됨", e = !0));
            const a = t + (e ? "!" : "");
            a !== Sl && (Sl = a, cl.textContent = t, cl.style.color = e ? "#b8362e" : "#2a5a3a", cl.style.opacity = t ? ".92" : "0")
          }(), go.spawnT -= t;
        // [v21] 출동 경찰 수 = 수배 등급에 비례
        const copCap = go.level >= 5 ? 9 : go.level >= 4 ? 6 : go.level >= 3 ? 4 : go.level >= 2 ? 3 : go.level >= 1 ? 2 : 0;
        // [v24] 출동 지연 개선 — 1명씩 1.8초 간격 스폰이면 5성 기준 9명이 모이기까지
        // 스폰만 16초 이상 걸렸다. 수위가 높을수록 웨이브로 동시 스폰하고 스폰 지점을
        // 더 가깝게(450~1000px) 잡아 현장 도착 시간을 단축한다.
        // [v34] 스폰 거리 450~1000→320~780px — 우회 경로까지 감안한 실제 도착 시간 단축
        if (C.length < copCap && go.spawnT <= 0) {
          go.spawnT = 1.2;
          const t = Mo(320, 780);
          if (t) {
            const wave = go.level >= 5 ? 3 : go.level >= 3 ? 2 : 1;
            for (let wi = 0; wi < wave && C.length < copCap; wi++) Fo(t.x + e(-34, 34), t.y + e(-34, 34), go.level >= 4 && Math.random() < .6 ? 2 : 1)
          }
        }
        // [v24] 5성에선 경찰차 2대까지 동시 출동(기존 1대), 재출동 대기 8→6초
        if (go.carT -= t, go.level >= 3 && A.filter(t => "police" === t.kind && t.mission).length < (go.level >= 5 ? 2 : 1) && go.carT <= 0 && (Qo(), go.carT = 6), 0 === go.level) {
          let t = !1;
          for (const e of A) "police" === e.kind && e.mission && (e.mission = null, e.sirenOn = !1, e.unloaded = !0, t = !0);
          t && L.alarmStop();
          for (let t = C.length - 1; t >= 0; t--) s(C[t].x, C[t].y, Ua.x, Ua.y) > 256e4 && C.splice(t, 1);
          for (let t = A.length - 1; t >= 0; t--) {
            const e = A[t];
            "police" === e.kind && !e.mission && !e.driver && !e.stolen && s(e.x, e.y, Ua.x, Ua.y) > 196e4 && A.splice(t, 1)
          }
        }
      }(f),
      function(t) {
        Go -= t;
        // [v27] 구급차 임무 상태기계 — 신고 접수→대기→진입→처치→이송→복귀
        updateAmbulance(t);
        // [v29] 운동장 축구 진행(#14)
        soccerTick(t);
        const a = kn() > .4 ? 15 : 30;
        if (R.length < a && Go <= 0) {
          Go = .35;
          const t = Zo(620, 1400);
          t && Yo(t, a - R.length)
        }
        Vo -= t;
        const t0dt = t;
        for (let t = A.length - 1; t >= 0; t--) {
          const e = A[t];
          // [v30.2] 파손 차량 정리 — 부근에 있어도 26초 후 소멸. 잔해가 차선을 영구 막아
          // 뒤로 10대 이상 줄지어 멈추는 교착의 원인이었다. 소멸 시 그을음 자국을 남긴다.
          // (cn()이 파손 시 ai를 null로 만들므로 kind/소유 기준으로 판단한다)
          if (e.wrecked && "player" !== e.driver && !e.stolen) {
            if ((e.wreckT = (e.wreckT || 0) + t0dt) > 26) {
              v.push({
                x: e.x,
                y: e.y,
                r: 16 + Math.random() * 6,
                col: "rgba(40,38,36,.5)",
                a: .55,
                age: 0,
                fade: 90
              }), A.splice(t, 1)
            }
            continue
          }
          e.ai && "player" !== e.driver && !e.stolen && !e.mission && s(e.x, e.y, Ua.x, Ua.y) > 529e4 && A.splice(t, 1)
        }
        let l = 0;
        for (const t of A) t.ai && l++;
        if (l < 15 && Vo <= 0) {
          Vo = .8;
          const t = Mo(500, 1500);
          t && Jo(t)
        }
        for (const e of Te.concat(we, Ce, Ae)) !e.c || e.c.dead ? (void 0 === e.rt && (e.rt = 25), e.rt -= t, e.rt <= 0 && (e.c = oo(e), e.rt = void 0)) : e.rt = void 0;
        // [v24] 침대 입원 환자 리스폰 — 게임 시작 시 6명만 배치되고 재충전이 없어
        // 몇 분 지나면 병원 침대가 텅 비는 현상 수정(누워 있는 환자 4명 미만 시 충전)
        if (R.filter(t => "patient" === t.behavior && !t.dead).length < 5 && Math.random() < .12 * t && newPatient(), R.filter(t => "patient" === t.behavior && !t.dead && t.seat && t.seat.bed).length < 4 && Math.random() < .04 * t && newBedPatient(), Uo(t), No -= t, No <= 0 && (No = 2, 0 === go.level && go.tipT <= 0)) {
          if (C.filter(t => "beat" === t.role).length < 2) {
            const t = Zo(700, 1300);
            if (t) {
              const e = Fo(t.x, t.y, 1);
              e.role = "beat", e.state = "patrol";
              const a = We();
              e.tx = a.x, e.ty = a.y
            }
          }
          if (C.filter(t => "traffic" === t.role).length < 1) {
            let t = null,
              e = 1e12;
            for (const a of N)
              for (const l of $)
                for (const o of [-1, 1])
                  for (const n of [-1, 1]) {
                    const i = 80,
                      r = a + o * i,
                      s = l + n * i,
                      f = Math.hypot(r - Ua.x, s - Ua.y);
                    f > 420 && f < 1100 && f < e && (e = f, t = {
                      x: r,
                      y: s,
                      face: Math.atan2(l - s, a - r)
                    })
                  }
            if (t) {
              const e = Fo(t.x, t.y, 1);
              e.role = "traffic", e.post = t, e.state = "direct", e.tx = t.x, e.ty = t.y
            }
          }
        }
        for (let t = R.length - 1; t >= 0; t--) {
          const e = R[t];
          // [v48] 맵이 2배로 넓어져 원거리 정리 반경도 넓힌다(중심에서 북부 도시 전체가 유지됨).
    !$o.has(e.behavior) && !e.persist46 && s(e.x, e.y, Ua.x, Ua.y) > 2.6e7 && R.splice(t, 1)
        }
        for (; W.length > 40;) W.shift()
      }(f),
      function(t) {
        for (let a = h.length - 1; a >= 0; a--) {
          const o = h[a],
            n = o.v * t,
            i = o.dx * n,
            r = o.dy * n,
            s = xa(o.x, o.y, i, r, !0);
          let f = s ? s.t : 1,
            c = s ? "wall" : null;
          const y = Ta(o, i, r, f);
          y && (f = y.t, c = "ent");
          const d = o.x + i * f,
            g = o.y + r * f;
          if (Ma(o.x, o.y, d, g, o.ric), o.dist += n * f, "ent" === c) {
            const t = y.e;
            if (t === Ua) Ol(o.dmg, Math.atan2(o.dy, o.dx));
            else if (void 0 !== t.L) {
              // [v30] 바퀴 판정 — 명중 지점이 바퀴 근처면 바퀴 내구도를 깎는다.
              // 펑크되면 연기·불꽃과 함께 최고 속도 감소 + 앞바퀴 펑크 시 조향 끌림.
              {
                const lw = carLocal(d, g, t);
                for (const wh of t.wheels || [])
                  if (!wh.flat && (window.__w30 = (window.__w30 || 0) + (Math.hypot(lw.x - wh.lx, lw.y - wh.ly) < 8.2 ? 1 : 0), Math.hypot(lw.x - wh.lx, lw.y - wh.ly) < 8.2)) {
                    wh.hp -= o.dmg;
                    for (let wi = 0; wi < 3; wi++) x.push({
                      x: d, y: g,
                      vx: e(-180, 180), vy: e(-180, 180),
                      life: e(.08, .14), max: .15, drag: 5, len: 1, w: 1, col: "#d8dce2"
                    });
                    wh.hp <= 0 && (wh.flat = !0, t.flatN = (t.flatN || 0) + 1, L.impact("metal", l((d - Ua.x) / 700, -1, 1), .6), "player" === t.driver ? Ml("바퀴가 펑크났다! 조향이 흐트러진다") : t.ai && (t.honkT = 2), t.smokeT = Math.max(t.smokeT || 0, 2.2))
                  }
              }
              t.hp -= .5 * o.dmg, t.flashT = .1;
              for (let t = 0; t < 4; t++) x.push({
                x: d,
                y: g,
                vx: e(-200, 200),
                vy: e(-200, 200),
                life: e(.1, .16),
                max: .18,
                drag: 4.5,
                len: 1.2,
                w: 1.2,
                col: "#ffc35a"
              });
              L.impact("metal", l((d - Ua.x) / 700, -1, 1), l(1 - Math.hypot(d - Ua.x, g - Ua.y) / 1400, .15, .8)), "player" === o.src && vo("police" === t.kind ? .12 : .05, d, g, !0), t.ai && "player" !== t.driver && (t.honkT = 1.2)
            } else {
              // [v21] 헤드샷 판정 — 마우스(총구)가 상대의 머리(중심)에 가깝고 탄퍼짐이 작을 때
              // 적중하면 치명타. 이동/연사로 탄퍼짐이 커지면 일반 명중 처리된다.
              let hsDmg = o.dmg;
              if (o.src === Ua) {
                const spNow = (_a[El()] && "gun" === _a[El()].kind ? _a[El()].spread : 0) + Ua.bloom;
                Math.hypot(Xa.wx - t.x, Xa.wy - t.y) < 8 && spNow < .07 && (hsDmg = o.dmg * 2.6, ma(t.x, t.y - 16, "HEADSHOT", "#ff5a3c", 13))
              }
              Na(t, hsDmg, Math.atan2(o.dy, o.dx), o.src);
            }
            o.dead = !0
          } else if ("wall" === c) ka(o, d, g, s);
          else if (o.x = d, o.y = g, mt(o.x, o.y, 3)) {
            L.splash(l((o.x - Ua.x) / 700, -1, 1), .5);
            for (let t = 0; t < 8; t++) T.push({
              x: o.x,
              y: o.y,
              vx: e(-90, 90),
              vy: e(-90, 90),
              life: e(.2, .4),
              max: .4
            });
            v.push({
              x: o.x,
              y: o.y,
              r: e(4, 7),
              col: "rgba(70,110,150,0.3)",
              a: .5,
              age: 0,
              fade: 3
            }), o.dead = !0
          }
          o.dist >= o.max && (o.dead = !0), o.dead && (h[a] = h[h.length - 1], h.pop())
        }
      }(f),
      function(t) {
        for (let e = m.length - 1; e >= 0; e--) {
          const a = m[e],
            l = a.v * t,
            o = xa(a.x, a.y, a.dx * l, a.dy * l);
          let n = o ? o.t : 1,
            i = o ? "wall" : null;
          if (!i && !Ua.dead && !Ua.veh) {
            const t = pa(a.x, a.y, a.dx * l, a.dy * l, Ua.x, Ua.y, 11);
            t >= 0 && (n = t, i = "player")
          }
          a.pts.push({
            x: a.x,
            y: a.y
          }), a.pts.length > 9 && a.pts.shift(), a.dist += l * n, "player" === i && jo(), i || a.dist >= a.max ? m.splice(e, 1) : (a.x += a.dx * l * n, a.y += a.dy * l * n)
        }
      }(f),
      // [v15] 던진 음식 투사체 + 진열품 리스폰 + 매장 무단 반출 검사
      function(dt) {
        for (let ei = FD.length - 1; ei >= 0; ei--) {
          const o = FD[ei],
            n = o.v * dt,
            i = xa(o.x, o.y, o.dx * n, o.dy * n);
          let s = i ? i.t : 1,
            f = i ? "wall" : null;
          if (!f)
            for (const t of R) {
              if (t.dead || t.downT > 0) continue;
              const e = pa(o.x, o.y, o.dx * n, o.dy * n, t.x, t.y, 10);
              if (e >= 0) {
                s = e, f = "npc", o.hit = t;
                break
              }
            }
          if (!f && !Ua.dead && !Ua.veh && o.dist > 34) {
            const t = pa(o.x, o.y, o.dx * n, o.dy * n, Ua.x, Ua.y, 10);
            t >= 0 && (s = t, f = "none")
          }
          o.dist += n * s, o.x += o.dx * n * s, o.y += o.dy * n * s;
          if ("wall" === f || o.dist >= o.max) {
            foodSplat(o.x, o.y, o.id, "wall" === f), FD.splice(ei, 1);
            continue
          }
          if ("npc" === f) {
            const t = o.hit;
            foodSplat(o.x, o.y, o.id, !1), Jl(t, o.x, o.y, 4, "food"), Ea(t, ["에이! 뭐해!", "던지지 마!", "야!"][a(0, 2)]), Ql(t, Ua.x, Ua.y, Math.random() < .6 ? "resist" : "flee", e(.4, .9), !0), vo(.05, o.x, o.y, !0), FD.splice(ei, 1);
            continue
          }
          "none" === f && FD.splice(ei, 1)
        }
        // 진열품 보충
        for (const e of foodItems) e.taken && (e.respawnT -= dt, e.respawnT <= 0 && (e.taken = !1, e.respawnT = 0));
        // 매장 무단 반출 검사: 편의점·마트 안 → 밖으로 나가는 순간 미결제 음식이 있으면
        const store = buildingAt(Ua.x, Ua.y);
        if (Ua.prevStore && (!store || store !== Ua.prevStore)) {
          const e = unpaidFoods();
          if (e.length > 0 && (e.some(t => t.noticed) || Math.random() < .55)) {
            let t = !1;
            for (const a of R)
              if (!a.dead && ("staff" === a.behavior || "guard" === a.behavior) && a.home && buildingAt(a.x, a.y) === Ua.prevStore) {
                t = !0;
                break
              }
            t ? (vo(.35, Ua.x, Ua.y, !0), Do(Ua.x, Ua.y), Ml("무단 반출을 들키다 — 직원이 경찰에 신고했다!"), Ua.foods.forEach(t => {
              t.paid || (t.noticed = !0)
            })) : Math.random() < .35 && (vo(.2, Ua.x, Ua.y, !0), Ml("아무도 못 본 것 같다… 계산하지 않고 나왔다"))
          }
        }
        Ua.prevStore = store && ("cu" === store.type || "mart" === store.type) ? store : null
      }(f),
      function(a) {
        for (let t = b.length - 1; t >= 0; t--) b[t].age += a, b[t].age > 18 && b.splice(t, 1);
        for (let t = v.length - 1; t >= 0; t--) {
          const e = v[t];
          e.age += a, e.age > e.fade && v.splice(t, 1)
        }
        for (let t = w.length - 1; t >= 0; t--) {
          const e = w[t];
          e.t += a, e.t > 20 && w.splice(t, 1)
        }
        // [v29] 쓰러짐 모션 진행 — 착지 순간 먼지·타격음, 완료 시 시체 전환
        for (let t = fallers.length - 1; t >= 0; t--) {
          const e = fallers[t];
          e.k += a, e.x += e.vx * a, e.y += e.vy * a;
          const dr = Math.exp(-6 * a);
          e.vx *= dr, e.vy *= dr;
          e.k >= .3 && !e.thud && (e.thud = !0, L.thud(l((e.x - Ua.x) / 700, -1, 1), l(1 - Math.hypot(e.x - Ua.x, e.y - Ua.y) / 900, 0, .8)), dust(e.x, e.y));
          e.k >= .55 && (w.push({
            x: e.x,
            y: e.y,
            ang: e.ang + (e.seed - .5) * .5,
            pal: e.pal,
            cs: e.cs,
            t: 0,
            seed: e.seed,
            cop: e.cop,
            pose: e.pose
          }), fallers.splice(t, 1))
        }
        for (let t = y.length - 1; t >= 0; t--) {
          const e = y[t];
          e.life -= a, e.life <= 0 && (y[t] = y[y.length - 1], y.pop())
        }
        for (let t = d.length - 1; t >= 0; t--) {
          const e = d[t];
          e.life -= a, e.life <= 0 && (d[t] = d[d.length - 1], d.pop())
        }
        for (let t = S.length - 1; t >= 0; t--) {
          const e = S[t];
          e.life -= a, e.life <= 0 && (S[t] = S[S.length - 1], S.pop())
        }
        for (let t = P.length - 1; t >= 0; t--) {
          const e = P[t];
          e.life -= a, e.y += e.vy * a, e.vy *= Math.exp(-3 * a), e.life <= 0 && (P[t] = P[P.length - 1], P.pop())
        }
        for (let t = x.length - 1; t >= 0; t--) {
          const e = x[t];
          if (e.life -= a, e.life <= 0) {
            x[t] = x[x.length - 1], x.pop();
            continue
          }
          const l = Math.exp(-e.drag * a);
          e.vx *= l, e.vy *= l, e.x += e.vx * a, e.y += e.vy * a
        }
        for (let t = g.length - 1; t >= 0; t--) {
          const e = g[t];
          if (e.life -= a, e.life <= 0) {
            g[t] = g[g.length - 1], g.pop();
            continue
          }
          const l = Math.exp(-e.drag * a);
          e.vx *= l, e.vy *= l, e.vx += 16 * Math.sin(2.2 * tl + e.ph) * a, e.vy += 16 * Math.cos(1.8 * tl + e.ph) * a, e.x += e.vx * a, e.y += e.vy * a
        }
        for (let t = T.length - 1; t >= 0; t--) {
          const l = T[t];
          if (l.life -= a, l.life <= 0) {
            T[t] = T[T.length - 1], T.pop();
            continue
          }
          const o = Math.exp(-2.4 * a);
          l.vx *= o, l.vy *= o, l.x += l.vx * a, l.y += l.vy * a, Math.random() < .06 && v.push({
            x: l.x,
            y: l.y,
            r: e(2, 4),
            col: "rgba(80,120,160,0.35)",
            a: .4,
            age: 0,
            fade: 6
          })
        }
        for (let t = M.length - 1; t >= 0; t--) {
          const e = M[t];
          e.life -= a, e.life <= 0 ? (M[t] = M[M.length - 1], M.pop()) : (e.x += 14 * Math.sin(3 * tl + e.ph) * a, e.y -= 26 * a)
        }
        for (let t = p.length - 1; t >= 0; t--) {
          const e = p[t];
          if (e.life -= a, e.life <= 0) {
            p[t] = p[p.length - 1], p.pop();
            continue
          }
          e.vz -= 700 * a, e.z += e.vz * a, e.z <= 0 && (e.z = 0, e.vz = .3 * -e.vz, e.vx *= .5, e.vy *= .5, e.vr *= .5, Math.abs(e.vz) < 20 && (e.vz = 0));
          const l = Math.exp((e.z > 0 ? -1.2 : -9) * a);
          e.vx *= l, e.vy *= l, e.x += e.vx * a, e.y += e.vy * a, e.rot += e.vr * a, ha(e, 1.5, .3)
        }
        for (let gi = Gr.length - 1; gi >= 0; gi--) {
          const gr = Gr[gi];
          if (gr.fuse -= a, gr.x += gr.vx * a, gr.y += gr.vy * a, gr.vx *= Math.exp(-1.1 * a), gr.vy *= Math.exp(-1.1 * a), gr.rot += 5 * a, gr.vx || gr.vy) {
            const hi = xa(gr.x - gr.vx * a, gr.y - gr.vy * a, gr.vx * a, gr.vy * a);
            hi && hi.t < 1 && (gr.x += hi.nx * 3, gr.y += hi.ny * 3, gr.vx = -gr.vx * .4, gr.vy = -gr.vy * .4)
          }
          gr.fuse <= 0 && (Gr.splice(gi, 1), explodeGrenade(gr.x, gr.y, gr.big))
        }
        let o = 0;
        for (const t of u) t.rest && o++;
        const n = 1 + .15 * Math.max(0, o - 20);
        for (let t = u.length - 1; t >= 0; t--) {
          const e = u[t];
          if (e.t = (e.t || 0) + a, e.t > 25 && (e.rest = !0), !e.rest) {
            e.fade = 1;
            continue
          }
          e.age = (e.age || 0) + a * n;
          const l = "mag" === e.kind ? 10 : 5;
          e.age > l + 1.2 ? u.splice(t, 1) : e.fade = e.age > l ? 1 - (e.age - l) / 1.2 : 1
        }
        for (const t of u)
          if (!t.rest) {
            if (t.x += t.vx * a, t.y += t.vy * a, t.rot += t.vr * a, t.vz -= 950 * a, t.z += t.vz * a, t.z <= 0)
              if (t.z = 0, Math.abs(t.vz) > 40) {
                if (t.vz = .36 * -t.vz, t.vx *= .62, t.vy *= .62, t.vr *= .55, t.b++, t.b <= 2) {
                  const e = Math.hypot(t.x - Ua.x, t.y - Ua.y),
                    a = l(1 - e / 1100, 0, 1),
                    o = (t.x - Ua.x) / 600;
                  a > .05 && ("mag" === t.kind ? L.thud : L.tink)(o, a)
                }
              } else {
                t.vz = 0;
                const e = Math.exp(-7 * a);
                t.vx *= e, t.vy *= e, t.vr *= e, t.vx * t.vx + t.vy * t.vy < 16 && Math.abs(t.vr) < 1.5 && (t.rest = !0)
              } ha(t, "mag" === t.kind ? 5 : 2.5, .45)
          } for (let t = k.length - 1; t >= 0; t--) {
          const e = k[t];
          if (e.age += a, e.age > 30) k.splice(t, 1);
          else if (!Ua.dead) {
            const l = Math.hypot(e.x - Ua.x, e.y - Ua.y);
            if (l < 30) {
              Ua.money += e.val, L.cash(), Ml("₩" + c(e.val) + " 획득"), k.splice(t, 1), kl();
              continue
            }
            l < 70 && (e.x += (Ua.x - e.x) * i(6, a), e.y += (Ua.y - e.y) * i(6, a))
          }
        }
        for (const l of ft)
          if ("hydrant" === l.kind && l.broken && l.water > 0 && (l.water -= a, Math.random() < .7)) {
            const a = e(0, t),
              o = e(120, 260);
            T.push({
              x: l.x + 6,
              y: l.y + 6,
              vx: Math.cos(a) * o,
              vy: Math.sin(a) * o,
              life: e(.25, .5),
              max: .5
            })
          }
      }(f);
    const E = Ua.veh ? Ua.veh.x : Ua.x,
      B = Ua.veh ? Ua.veh.y : Ua.y,
      O = E + (Xa.x - H / 2) / _n * .25,
      q = B + (Xa.y - z / 2) / _n * .25;
    // [v48] 맵 전체 검수용 카메라 고정 훅 — tools/mapshot.js가 window.__mapView48을
    //   세우면 카메라/줌을 그 값으로 고정한다(없으면 기존 추적 그대로).
    window.__mapView48 ? (Za.x = window.__mapView48.x, Za.y = window.__mapView48.y, _n = window.__mapView48.z) :
      (Za.x += (O - Za.x) * i(8, f), Za.y += (q - Za.y) * i(8, f));
    const F = (Ua.veh ? .82 * D : D) * Il * (Ua.aiming ? 1.14 : 1);
    window.__mapView48 || (_n += (F - _n) * i(4, f)), Ja = Math.max(0, Ja - 1.5 * f),
      function() {
        const t = Tn(),
          e = Math.floor(t),
          a = Math.floor(60 * (t - e)),
          l = e < 6 ? "새벽" : e < 10 ? "아침" : e < 17 ? "낮" : e < 20 ? "저녁" : "밤",
          o = String(e).padStart(2, "0") + ":" + String(a).padStart(2, "0") + " · " + l;
        sl.textContent !== o && (sl.textContent = o)
      }(), window.__DBG = {
        P: Ua,
        vehicles: A,
        civs: R,
        cops: C,
        props: ft,
        ball: Ft,
        BLD: it,
        WANTED: go,
        time: tl,
        paused: al
      }
  }
  let Zn = performance.now();
  kl(), Tl(), Rl(), wl();