  // ===== [v48] 전면 그래픽 개혁 ==============================================
  //  1) 태양 위치/고도로 그림자 방향·길이를 계산(sunInfo96)해 건물·나무·NPC·차량·
  //     신호등 그림자가 같은 방향으로 비치게 한다.
  //  2) 노을/새벽에는 밤 오버레이 색을 따뜻하게 바꾸고(nightTint96), 화면에
  //     낮은 각도의 빛 번짐(atmosphere96)을 더한다.
  //  3) 도로/보도는 캐시 패턴으로 아스팔트·보도 타일 질감을 깔고, 균열·패치·맨홀·
  //     타이어 자국·횡단보도 앞 점자블록을 결정적으로 배치한다.
  //  4) 신호등은 2D 탑다운용 소형 3구 헤드 + 보행 2구등으로 다시 그린다.
  //  5) 승용차/택시/경찰차/구급차/버스는 깔끔한 탑다운 실루엣(carGfx96)으로 통일한다.
  //  - 패턴/태양값은 캐시하고, 화면 밖 객체는 기존 컬링을 그대로 사용해 비용을 줄인다.

  // ---- 태양/그림자 ----------------------------------------------------------
  let _sunT96 = -1, _sunS96 = null;
  function sunInfo96() {
    if (_sunT96 === tl && _sunS96) return _sunS96;
    const h = Tn();
    let elev = 0, az = 0, night = 0;
    if (h >= 6 && h <= 19) {
      const d = (h - 6) / 13;
      elev = Math.sin(d * Math.PI);
      az = d * Math.PI;
    } else {
      night = 1, az = Math.PI * .25;
    }
    const low = Math.max(0, 1 - elev);
    const len = night ? 3.2 : 5 + 30 * Math.pow(low, 1.25);
    const dx = night ? 4 : -Math.cos(az) * len;
    const dy = night ? 6 : -Math.sin(az) * len;
    _sunT96 = tl;
    return (_sunS96 = { h: h, elev: elev, night: night, dx: dx, dy: dy, len: len })
  }
  function shadowVec96(k) {
    const s = sunInfo96();
    return { x: s.dx * (k || 1), y: s.dy * (k || 1) };
  }
  function shadeRect96(x, y, w, h, a, k) {
    const s = sunInfo96();
    B.fillStyle = "rgba(22,28,44," + (a * (s.night ? .5 : 1)).toFixed(3) + ")";
    B.fillRect(x + s.dx * (k || 1), y + s.dy * (k || 1), w, h);
  }
  function shadeEllipse96(x, y, rx, ry, a, k) {
    const s = sunInfo96();
    B.fillStyle = "rgba(22,28,44," + (a * (s.night ? .5 : 1)).toFixed(3) + ")";
    B.beginPath(), B.ellipse(x + s.dx * (k || 1), y + s.dy * (k || 1), rx, ry, 0, 0, t), B.fill();
  }
  function nightTint96(a) {
    const h = Tn();
    let r = 10, g = 14, b = 38;
    const sunset = Math.max(0, Math.min(1, (20 - h) / 3.2));
    const dawn = Math.max(0, Math.min(1, (h - 4.2) / 3.4));
    const warm = Math.max(sunset, dawn);
    r += 62 * warm; g += 40 * warm; b += 8 * warm;
    return "rgba(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + "," + a + ")";
  }
  function atmosphere96() {
    const h = Tn();
    let warm = 0, dawn = 0, noon = 0;
    if (h >= 16.4 && h <= 20.1) warm = Math.max(0, Math.sin((h - 16.4) / 3.7 * Math.PI)) * .55;
    if (h >= 4.2 && h <= 7.7) dawn = Math.max(0, Math.sin((h - 4.2) / 3.5 * Math.PI)) * .42;
    if (h > 7 && h < 17) noon = Math.sin((h - 7) / 10 * Math.PI) * .05;
    if (warm + dawn + noon < .004) return;
    const SW = E.width || H, SH = E.height || z;
    B.save(), B.setTransform(1, 0, 0, 1, 0, 0);
    if (warm > .004) {
      const g = B.createLinearGradient(0, 0, SW, 0);
      g.addColorStop(0, "rgba(255,132,56," + (warm * .34).toFixed(3) + ")");
      g.addColorStop(.55, "rgba(255,150,76," + (warm * .12).toFixed(3) + ")");
      g.addColorStop(1, "rgba(255,170,110,0)");
      B.fillStyle = g, B.fillRect(0, 0, SW, SH);
    }
    if (dawn > .004) {
      const g = B.createLinearGradient(SW, 0, 0, 0);
      g.addColorStop(0, "rgba(255,158,128," + (dawn * .3).toFixed(3) + ")");
      g.addColorStop(.55, "rgba(255,186,150," + (dawn * .11).toFixed(3) + ")");
      g.addColorStop(1, "rgba(255,200,170,0)");
      B.fillStyle = g, B.fillRect(0, 0, SW, SH);
    }
    if (noon > .004) {
      B.fillStyle = "rgba(255,246,218," + noon.toFixed(3) + ")";
      B.fillRect(0, 0, SW, SH);
    }
    B.restore();
  }

  // ---- 캐시 패턴(아스팔트/보도/옥상) ---------------------------------------
  let _asphalt96, _walk96, _roof96;
  function makePattern96(size, paint) {
    try {
      const cv = document.createElement("canvas");
      cv.width = cv.height = size;
      const c = cv.getContext("2d");
      paint(c, size);
      return B.createPattern(cv, "repeat");
    } catch (e) { return null }
  }
  function roadPattern96() {
    if (void 0 !== _asphalt96) return _asphalt96;
    _asphalt96 = makePattern96(96, (c, s) => {
      let st = 0x51ed27 >>> 0;
      const rnd = () => (st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 260; i++) {
        const l = rnd() < .5 ? 255 : 0;
        c.fillStyle = "rgba(" + l + "," + l + "," + l + "," + (.025 + rnd() * .045).toFixed(3) + ")";
        c.fillRect((rnd() * s) | 0, (rnd() * s) | 0, rnd() < .8 ? 1 : 2, 1)
      }
      c.strokeStyle = "rgba(0,0,0,.04)", c.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        let x = rnd() * s, y = rnd() * s;
        c.moveTo(x, y);
        for (let k = 0; k < 3; k++) c.lineTo(x += (rnd() - .5) * 18, y += (rnd() - .5) * 18);
        c.stroke()
      }
    });
    return _asphalt96;
  }
  function walkPattern96() {
    if (void 0 !== _walk96) return _walk96;
    _walk96 = makePattern96(64, (c, s) => {
      let st = 0x2f6e2b1 >>> 0;
      const rnd = () => (st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296;
      c.fillStyle = "rgba(255,255,255,.045)";
      for (let y = 0; y < s; y += 16) c.fillRect(0, y, s, 1);
      c.fillStyle = "rgba(0,0,0,.035)";
      for (let x = 0; x < s; x += 16) c.fillRect(x, 0, 1, s);
      for (let i = 0; i < 90; i++) {
        const l = rnd() < .5 ? 255 : 30;
        c.fillStyle = "rgba(" + l + "," + l + "," + l + "," + (.02 + rnd() * .04).toFixed(3) + ")";
        c.fillRect((rnd() * s) | 0, (rnd() * s) | 0, 1, 1)
      }
    });
    return _walk96;
  }
  function roofPattern96() {
    if (void 0 !== _roof96) return _roof96;
    _roof96 = makePattern96(64, (c, s) => {
      let st = 0x7a11ce >>> 0;
      const rnd = () => (st = (Math.imul(st, 1664525) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 120; i++) {
        const l = rnd() < .55 ? 255 : 0;
        c.fillStyle = "rgba(" + l + "," + l + "," + l + "," + (.018 + rnd() * .035).toFixed(3) + ")";
        c.fillRect((rnd() * s) | 0, (rnd() * s) | 0, 1 + (rnd() < .2 ? 1 : 0), 1)
      }
      c.strokeStyle = "rgba(0,0,0,.035)", c.lineWidth = 1;
      for (let i = 0; i < 2; i++) {
        const x = rnd() * s, y = rnd() * s;
        c.beginPath(), c.moveTo(x, y), c.lineTo(x + 8 + rnd() * 16, y + 2 + rnd() * 10), c.stroke()
      }
    });
    return _roof96;
  }

  // ---- 도로/보도 디테일 -----------------------------------------------------
  function drawStreetDetail96(e, a, l, o) {
    const vis = (x, y, w, h) => !(x > l || y > o || x + w < e || y + h < a);
    const ap = roadPattern96(), wp = walkPattern96();
    if (ap) {
      B.fillStyle = ap;
      for (const r of tt) if (vis(r.x, r.y, r.w, r.h)) B.fillRect(r.x, r.y, r.w, r.h)
    }
    if (wp) {
      B.fillStyle = wp;
      for (const s of et) if (vis(s.x, s.y, s.w, s.h)) B.fillRect(s.x, s.y, s.w, s.h)
    }
    // 아스팔트 균열/패치/맨홀/타이어 자국 — 사각형마다 결정적(새로고침 동일)
    for (let i = 0; i < tt.length; i++) {
      const r = tt[i];
      if (!vis(r.x, r.y, r.w, r.h)) continue;
      let seed = (Math.imul(r.x | 0, 73856093) ^ Math.imul(r.y | 0, 19349663) ^ Math.imul(r.w | 0, 83492791) ^ ((i + 1) * 2654435761)) >>> 0;
      const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
      const horiz = r.w > r.h;
      if (horiz && r.w > 90) {
        const cy = r.y + r.h / 2;
        B.fillStyle = "rgba(36,38,44,.06)";
        B.fillRect(r.x + 6, cy - r.h * .24 - 2, r.w - 12, 5);
        B.fillRect(r.x + 6, cy + r.h * .24 - 2, r.w - 12, 5)
      } else if (!horiz && r.h > 90) {
        const cx = r.x + r.w / 2;
        B.fillStyle = "rgba(36,38,44,.06)";
        B.fillRect(cx - r.w * .24 - 2, r.y + 6, 5, r.h - 12);
        B.fillRect(cx + r.w * .24 - 2, r.y + 6, 5, r.h - 12)
      }
      for (let k = 0; k < 2; k++) {
        const pw = 8 + rnd() * Math.min(30, r.w * .3), ph = 6 + rnd() * Math.min(20, r.h * .3),
          px = r.x + rnd() * Math.max(1, r.w - pw), py = r.y + rnd() * Math.max(1, r.h - ph);
        B.fillStyle = rnd() < .5 ? "rgba(28,28,32,.10)" : "rgba(132,130,122,.08)";
        B.beginPath(), B.ellipse(px + pw / 2, py + ph / 2, pw / 2, ph / 2, rnd() * 3, 0, t), B.fill()
      }
      B.strokeStyle = "rgba(28,28,32,.15)", B.lineWidth = 1, B.beginPath();
      let cx0 = r.x + r.w * (.2 + rnd() * .6), cy0 = r.y + r.h * (.2 + rnd() * .6);
      B.moveTo(cx0, cy0);
      for (let k = 0; k < 4; k++) B.lineTo(cx0 += (rnd() - .5) * 14, cy0 += (rnd() - .5) * 14);
      B.stroke();
      if (Math.min(r.w, r.h) >= 110 && rnd() < .55) {
        const mx = r.x + r.w * (.25 + rnd() * .5), my = r.y + r.h * (.25 + rnd() * .5);
        B.fillStyle = "rgba(38,38,42,.5)", B.beginPath(), B.arc(mx, my, 5.4, 0, t), B.fill();
        B.strokeStyle = "rgba(150,150,144,.35)", B.lineWidth = 1, B.beginPath(), B.arc(mx, my, 3.9, 0, t), B.stroke();
        B.fillStyle = "rgba(90,90,86,.45)", B.fillRect(mx - 2.2, my - .6, 4.4, 1.2)
      }
    }
    // 횡단보도 앞 점자블록 + 코너 연석 하이라이트
    for (let xi = 0; xi < N.length; xi++)
      for (let yi = 0; yi < $.length; yi++) {
        const i = N[xi], r = $[yi];
        if (r > 4205 || !vis(i - 130, r - 130, 260, 260)) continue;
        for (const sx of [-1, 1])
          for (const sy of [-1, 1]) {
            const px = i + sx * (_ + U - 13), py = r + sy * (_ + U - 13);
            B.fillStyle = "#c7a63a", B.fillRect(px - 7, py - 7, 14, 14);
            B.fillStyle = "rgba(120,90,20,.35)";
            for (let dx = -5; dx <= 5; dx += 4)
              for (let dy = -5; dy <= 5; dy += 4) B.beginPath(), B.arc(px + dx, py + dy, 1.1, 0, t), B.fill();
            B.strokeStyle = "rgba(255,255,255,.18)", B.lineWidth = 1, B.strokeRect(px - 7.5, py - 7.5, 15, 15)
          }
      }
    // 보도 안쪽 연석 하이라이트
    B.strokeStyle = "rgba(255,255,255,.16)", B.lineWidth = 1.4, B.beginPath();
    for (const s of et) {
      if (!vis(s.x, s.y, s.w, s.h)) continue;
      if ("b" === s.curb) B.moveTo(s.x + 2, s.y + s.h - 2), B.lineTo(s.x + s.w - 2, s.y + s.h - 2);
      else if ("t" === s.curb) B.moveTo(s.x + 2, s.y + 2), B.lineTo(s.x + s.w - 2, s.y + 2);
      else if ("r" === s.curb) B.moveTo(s.x + s.w - 2, s.y + 2), B.lineTo(s.x + s.w - 2, s.y + s.h - 2);
      else B.moveTo(s.x + 2, s.y + 2), B.lineTo(s.x + 2, s.y + s.h - 2)
    }
    B.stroke()
  }

  // ---- 2D 탑다운 신호등 -----------------------------------------------------
  function trafficHead96(e, a, cx, cy, state) {
    const s = sunInfo96();
    const dx = cx - e, dy = cy - a, dl = Math.hypot(dx, dy) || 1,
      ux = dx / dl, uy = dy / dl;
    // 기둥 그림자 + 베이스
    B.fillStyle = "rgba(20,24,34,.2)", B.beginPath(), B.ellipse(e + s.dx * .22, a + s.dy * .22, 6, 4, 0, 0, t), B.fill();
    B.fillStyle = "#2a2f37", B.beginPath(), B.arc(e, a, 4.6, 0, t), B.fill();
    B.fillStyle = "#4a515b", B.beginPath(), B.arc(e - .8, a - .8, 2.1, 0, t), B.fill();
    // 짧은 암 → 헤드
    const hx = e + ux * 9, hy = a + uy * 9;
    B.strokeStyle = "#353b43", B.lineWidth = 3, B.lineCap = "round";
    B.beginPath(), B.moveTo(e, a), B.lineTo(hx, hy), B.stroke();
    B.lineCap = "butt";
    // 도로 방향에 수직으로 놓인 3구 헤드
    B.save(), B.translate(hx, hy), B.rotate(Math.atan2(uy, ux) + Math.PI / 2);
    B.fillStyle = "rgba(10,12,16,.55)", f(B, -9.5, -5, 20, 12, 3.4), B.fill();
    B.fillStyle = "#1b1f26", f(B, -10, -6, 20, 12, 3.4), B.fill();
    B.strokeStyle = "#3c434c", B.lineWidth = .9, f(B, -10, -6, 20, 12, 3.4), B.stroke();
    const cols = { red: "#ff4a3a", yellow: "#ffc33a", green: "#45dd76" },
      dim = { red: "#4a1f1b", yellow: "#4a3d18", green: "#173a25" },
      seq = ["red", "yellow", "green"];
    for (let i = 0; i < 3; i++) {
      const lx = -6 + i * 6, nm = seq[i], on = nm === state;
      B.fillStyle = "#080a0d", B.beginPath(), B.arc(lx, 0, 2.7, 0, t), B.fill();
      B.fillStyle = on ? cols[nm] : dim[nm], B.beginPath(), B.arc(lx, 0, 2.1, 0, t), B.fill();
      if (on) {
        B.globalAlpha = .28, B.fillStyle = cols[nm], B.beginPath(), B.arc(lx, 0, 5.6, 0, t), B.fill(), B.globalAlpha = 1;
        B.fillStyle = "rgba(255,255,255,.6)", B.beginPath(), B.arc(lx - .6, -.6, .8, 0, t), B.fill()
      }
    }
    B.fillStyle = "rgba(255,255,255,.08)", B.fillRect(-9, -5.4, 18, 1.2);
    B.restore()
  }
  function walkSignal96(e, a, green) {
    const s = sunInfo96();
    B.fillStyle = "rgba(20,24,34,.18)", B.beginPath(), B.ellipse(e + s.dx * .18, a + s.dy * .18, 4.6, 3.2, 0, 0, t), B.fill();
    B.fillStyle = "#2a2f37", B.beginPath(), B.arc(e, a, 3.6, 0, t), B.fill();
    B.fillStyle = "#505860", B.beginPath(), B.arc(e - .6, a - .6, 1.7, 0, t), B.fill();
    B.fillStyle = "#171b20", f(B, e - 5.5, a - 8.5, 11, 10, 2.4), B.fill();
    B.fillStyle = green ? "#2a3a2c" : "#ff4a3a", B.beginPath(), B.arc(e - 2, a - 5.4, 1.7, 0, t), B.fill();
    B.fillStyle = green ? "#45dd76" : "#2a2e34", B.beginPath(), B.arc(e + 2, a - 5.4, 1.7, 0, t), B.fill();
    if (green) {
      B.globalAlpha = .24, B.fillStyle = "#45dd76", B.beginPath(), B.arc(e + 2, a - 5.4, 4.5, 0, t), B.fill(), B.globalAlpha = 1
    }
    B.strokeStyle = "rgba(255,255,255,.1)", B.lineWidth = .8, f(B, e - 5.5, a - 8.5, 11, 10, 2.4), B.stroke()
  }

  // ---- 탑다운 차량 ----------------------------------------------------------
  function carGfx96(e) {
    const a = e.L, l = e.Wd, hf = a / 2, hw = l / 2;
    const s = sunInfo96();
    const ca = Math.cos(-e.ang), sa = Math.sin(-e.ang);
    const sx = (s.dx * ca - s.dy * sa) * .5, sy = (s.dx * sa + s.dy * ca) * .5;
    // 그림자
    B.fillStyle = "rgba(20,24,36," + (s.night ? .10 : .17) + ")";
    f(B, -hf + 2 + sx, -hw + 2 + sy, a, l, 8), B.fill();
    // 바퀴 — 차체 밖으로 살짝 보이는 4륜
    B.fillStyle = "#17191e";
    for (const [wx, wy] of [[.30 * a, -hw - 1.4], [.30 * a, hw + 1.4], [-.30 * a, -hw - 1.4], [-.30 * a, hw + 1.4]]) {
      f(B, wx - 5.4, wy - 2.3, 10.8, 4.6, 2.1), B.fill()
    }
    if ("bus" === e.kind) {
      // 버스 — 긴 차체 + 창문 열 + 출입문/노선판
      B.fillStyle = e.color || "#e8e4da";
      f(B, -hf, -hw, a, l, 7), B.fill();
      B.save(), f(B, -hf, -hw, a, l, 7), B.clip();
      B.fillStyle = "rgba(255,255,255,.16)", B.fillRect(-hf, -hw, a, l * .26);
      B.fillStyle = "rgba(0,0,0,.13)", B.fillRect(-hf, hw - l * .2, a, l * .2);
      B.fillStyle = "rgba(42,106,74,.9)", B.fillRect(-hf + 5, -hw + 4, a - 10, 4);
      B.restore();
      B.fillStyle = "rgba(150,190,214,.92)";
      for (let i = 0; i < 8; i++) f(B, -hf + 12 + i * (a - 26) / 8, -hw + 9, (a - 30) / 8 - 3.5, l * .30, 2), B.fill();
      for (let i = 0; i < 8; i++) f(B, -hf + 12 + i * (a - 26) / 8, hw - 9 - l * .30, (a - 30) / 8 - 3.5, l * .30, 2), B.fill();
      B.fillStyle = "#1a1d22", f(B, hf - 19, -hw + 3, 12, l - 6, 2), B.fill();
      B.fillStyle = "#f0d23c", f(B, hf - 17, -hw + 4.5, 9, 5, 1.4), B.fill();
      B.fillStyle = "#1a1d22", B.font = "bold 4px sans-serif", B.textAlign = "center", B.fillText("102", hf - 12.5, -hw + 8.2), B.textAlign = "left";
      B.strokeStyle = "rgba(0,0,0,.35)", B.lineWidth = 1.1, f(B, -hf, -hw, a, l, 7), B.stroke();
      B.fillStyle = "#ffe9a8", B.fillRect(hf - 4, -hw + 3.5, 2.6, 4.5), B.fillRect(hf - 4, hw - 8, 2.6, 4.5);
      B.fillStyle = "#d84a3a", B.fillRect(-hf + 1, -hw + 3.5, 2.2, 4.5), B.fillRect(-hf + 1, hw - 8, 2.2, 4.5);
      if (e.wrecked || e.disabled) {
        B.fillStyle = e.wrecked ? "rgba(22,20,24,.8)" : "rgba(40,40,46,.32)";
        f(B, -hf, -hw, a, l, 7), B.fill()
      }
      return
    }
    // 본체
    B.fillStyle = e.flashT > 0 ? "#ff8a5a" : (e.color || "#c94f4f");
    f(B, -hf, -hw, a, l, 8), B.fill();
    B.save(), f(B, -hf, -hw, a, l, 8), B.clip();
    // 상단 하이라이트 / 하단 음영 / 후드·트렁크 결
    B.fillStyle = "rgba(255,255,255,.17)", B.fillRect(-hf, -hw, a, l * .30);
    B.fillStyle = "rgba(0,0,0,.15)", B.fillRect(-hf, hw - l * .24, a, l * .24);
    B.fillStyle = "rgba(0,0,0,.07)", B.fillRect(-hf, -hw, a * .22, l);
    B.fillStyle = "rgba(255,255,255,.06)", B.fillRect(hf - a * .20, -hw, a * .20, l);
    B.strokeStyle = "rgba(0,0,0,.16)", B.lineWidth = 1;
    B.beginPath(), B.moveTo(-hf + 7, -hw + 2), B.lineTo(-hf + 7, hw - 2), B.stroke();
    B.beginPath(), B.moveTo(hf - 8, -hw + 2), B.lineTo(hf - 8, hw - 2), B.stroke();
    // 루프(지붕) 패널
    B.fillStyle = "rgba(255,255,255,.10)", f(B, -a * .19, -hw * .58, a * .40, l * .58, 4), B.fill();
    // 유리 — 앞/뒤/측면
    B.fillStyle = "#9fbccc";
    B.beginPath(), B.moveTo(a * .13, -hw * .56), B.lineTo(a * .27, -hw * .40), B.lineTo(a * .27, hw * .40), B.lineTo(a * .13, hw * .56), B.closePath(), B.fill();
    B.fillStyle = "#8faec2";
    B.beginPath(), B.moveTo(-a * .31, -hw * .48), B.lineTo(-a * .19, -hw * .62), B.lineTo(-a * .19, hw * .62), B.lineTo(-a * .31, hw * .48), B.closePath(), B.fill();
    B.fillStyle = "rgba(164,198,218,.9)";
    f(B, -a * .16, -hw * .76, a * .30, l * .12, 2), B.fill();
    f(B, -a * .16, hw * .64, a * .30, l * .12, 2), B.fill();
    B.fillStyle = "rgba(255,255,255,.42)";
    B.beginPath(), B.moveTo(a * .15, -hw * .48), B.lineTo(a * .24, -hw * .36), B.lineTo(a * .24, -hw * .22), B.lineTo(a * .15, -hw * .32), B.closePath(), B.fill();
    B.restore();
    // 도어 손잡이/거울
    B.fillStyle = "rgba(40,46,54,.78)";
    B.fillRect(a * .03, -hw - 2.2, 3.6, 2), B.fillRect(a * .03, hw + .2, 3.6, 2);
    B.fillStyle = "rgba(30,34,40,.45)";
    B.fillRect(-hf - .8, -hw + 2, 2.4, l - 4), B.fillRect(hf - 1.6, -hw + 2, 2.4, l - 4);
    // 헤드/테일 램프
    B.fillStyle = "#ffe9a8";
    B.fillRect(hf - 3.4, -hw + 3.4, 2.6, 4.4), B.fillRect(hf - 3.4, hw - 7.8, 2.6, 4.4);
    B.fillStyle = "#d84a3a";
    B.fillRect(-hf + .8, -hw + 3.4, 2.2, 4.4), B.fillRect(-hf + .8, hw - 7.8, 2.2, 4.4);
    // 차종별 리버리
    if ("taxi" === e.kind) {
      B.fillStyle = "#141414", f(B, -7, -4.4, 14, 8.8, 2.6), B.fill();
      B.fillStyle = "#ffe9a8", f(B, -5.2, -2.8, 10.4, 5.6, 1.8), B.fill();
      B.fillStyle = "#141414", B.font = "bold 4.5px sans-serif", B.textAlign = "center", B.fillText("TAXI", 0, 1.4), B.textAlign = "left";
      B.fillStyle = "rgba(20,20,20,.75)";
      for (let i = 0; i < 4; i++) B.fillRect(-hf + 3 + i * 4, hw - 2.4, 2, 1.6)
    } else if ("police" === e.kind) {
      B.fillStyle = "#2a4f86", B.fillRect(-hf, -hw, a * .26, l);
      B.fillStyle = "#2a4f86", B.fillRect(-a * .06, -hw, 3.4, l);
      B.fillStyle = "#22252b", f(B, -8, -hw * .44, 16, l * .44, 2.4), B.fill();
      const on = Math.floor(6 * tl) % 2;
      B.fillStyle = on ? "#ff3a3a" : "#3a6aff", B.fillRect(-6, -hw * .40, 6, l * .20), B.fill();
      B.fillStyle = on ? "#3a6aff" : "#ff3a3a", B.fillRect(-6, -hw * .40 + l * .20, 6, l * .20), B.fill();
      if (e.sirenOn) {
        B.globalAlpha = .2 + .13 * Math.sin(12 * tl), B.fillStyle = on ? "#ff5040" : "#5078ff";
        B.beginPath(), B.arc(0, 0, 26, 0, t), B.fill(), B.globalAlpha = 1
      }
    } else if ("ambulance" === e.kind) {
      B.fillStyle = "#d8362a", B.fillRect(-hf + 2, hw - 7.4, a - 4, 4.6);
      B.save(), B.translate(-a * .30, -1), B.fillStyle = "#d8362a", B.fillRect(-2.4, -6.6, 4.8, 13.2), B.fillRect(-6.6, -2.4, 13.2, 4.8), B.restore();
      B.fillStyle = "#22252b", f(B, -10, -hw * .44, 20, l * .44, 2.4), B.fill();
      const on = Math.floor(6 * tl) % 2;
      B.fillStyle = on ? "#ff5a3a" : "#3a6aff", B.fillRect(-8, -hw * .40, 7, l * .20), B.fill();
      B.fillStyle = on ? "#3a6aff" : "#ff5a3a", B.fillRect(-8, -hw * .40 + l * .20, 7, l * .20), B.fill();
      if (e.sirenOn) {
        B.globalAlpha = .2 + .13 * Math.sin(12 * tl), B.fillStyle = on ? "#ff6a4a" : "#6a8aff";
        B.beginPath(), B.arc(0, 0, 30, 0, t), B.fill(), B.globalAlpha = 1
      }
    }
    // 파손/장애/화재
    if (e.wrecked) {
      B.fillStyle = "rgba(22,20,24,.82)", f(B, -hf, -hw, a, l, 8), B.fill();
      B.fillStyle = "rgba(120,110,100,.18)", f(B, a * .10, -hw + 3, a * .16, l - 6, 3), B.fill();
      B.fillStyle = "#18161a", f(B, -a * .3, -hw + 4, a * .12, l - 8, 3), B.fill();
      if (e.burnT > 0) {
        B.globalAlpha = .55 + .35 * Math.random(), B.fillStyle = "#ff8a1e";
        f(B, -a * .26, -hw + 3, a * .58, l - 6, 6), B.fill();
        B.fillStyle = "#ffd23a", f(B, -a * .12, -hw * .3, a * .28, l * .6, 5), B.fill();
        B.globalAlpha = 1
      }
    } else if (e.disabled) {
      B.fillStyle = "rgba(40,40,46,.38)", f(B, -hf, -hw, a, l, 8), B.fill()
    }
  }
