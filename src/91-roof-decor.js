  // ===== [v45] 옥상 장식 — 건물 외형 디테일 ==================================
  //  v42에서 "라디오처럼 보이던 상자"를 일괄 제거한 뒤 모든 지붕이 파라펫+타일 결만
  //  남아 밋밋했다. 이 파일은 건물별로 결정적인(새로고침해도 같은) 옥상 설비를 배치한다.
  //  - HVAC 실외기(팬 그릴/배관/LED), 환풍구, 천창, 급수탑, 안테나, 태양광 패널,
  //    옥상 출입문(계단실), 위성 안테나, 배관 런.
  //  - 배치 결과는 건물 객체에 1회 캐시(bld._roof45)해 매 프레임 재계산하지 않는다.
  //  - 85-police.js의 En()과 99-main.js의 배경 건물 분기에서 호출된다.
  function roofHash91(b) {
    let s = (b.x * 73856093) ^ (b.y * 19349663) ^ (b.w * 83492791) ^ (b.h * 2654435761) ^ 0x9e3779b9;
    return s >>> 0
  }
  function roofRnd91(st) {
    st.s = (Math.imul(st.s, 1664525) + 1013904223) >>> 0;
    return st.s / 4294967296
  }
  function roofPlan91(b) {
    if (b._roof45) return b._roof45;
    const st = { s: roofHash91(b) }, rnd = () => roofRnd91(st);
    const w = b.w, h = b.h, area = w * h, M = 15;
    const cx = b.x + w / 2, cy = b.y + h / 2;
    const keepC = ("hospital" === b.type || "police" === b.type || "bank" === b.type) ? 46 : 0;
    const occ = [], list = [];
    function place(pw, ph) {
      for (let k = 0; k < 26; k++) {
        const x = b.x + M + rnd() * Math.max(1, w - M * 2 - pw),
          y = b.y + M + rnd() * Math.max(1, h - M * 2 - ph);
        if (keepC && Math.hypot(x + pw / 2 - cx, y + ph / 2 - cy) < keepC) continue;
        let hit = !1;
        for (const o of occ)
          if (x < o.x + o.w + 5 && x + pw + 5 > o.x && y < o.y + o.h + 5 && y + ph + 5 > o.y) { hit = !0; break }
        if (hit) continue;
        const it2 = { x: x, y: y, w: pw, h: ph };
        occ.push(it2);
        return it2
      }
      return null
    }
    const add = (type, pw, ph, extra) => {
      const p = place(pw, ph);
      if (!p) return null;
      list.push(Object.assign({ type: type, x: p.x, y: p.y, w: pw, h: ph }, extra || {}));
      return p
    };
    const small = area < 11000;
    // HVAC — 큰 건물일수록 여러 대. 작은 주택은 1대 또는 환풍구만.
    const hv = small ? (rnd() < .65 ? 1 : 0) : Math.max(1, Math.min(4, Math.round(area / 26000)));
    for (let i = 0; i < hv; i++) {
      const big = !small && rnd() < .45;
      add("hvac", big ? 34 : 27, big ? 24 : 19, { big: big, seed: (rnd() * 1e6) | 0 })
    }
    // 환풍구 — 항상 1~3개
    const vn = 1 + ((rnd() * (small ? 2 : 3)) | 0);
    for (let i = 0; i < vn; i++) add("vent", 9 + rnd() * 3, 9 + rnd() * 3, { seed: (rnd() * 1e6) | 0 });
    // 천창 — 중대형 건물
    if (area > 17000 && rnd() < .5) add("skylight", 30 + rnd() * 16, 20 + rnd() * 10, {});
    // 급수탑 — 큰 건물
    if (area > 33000 && rnd() < .42) add("tank", 24, 24, {});
    // 태양광 — 큰 지붕
    if (area > 21000 && rnd() < .3) add("solar", 38 + rnd() * 14, 24 + rnd() * 8, {});
    // 옥상 출입문(계단실) — 큰 건물
    if (area > 30000 && rnd() < .55) add("stair", 34, 27, {});
    // 안테나/위성 — 작은 확률
    if (rnd() < .36) add("antenna", 11, 11, {});
    if (rnd() < .22) add("dish", 13, 13, {});
    // 배관 런 — 0~2줄, 지붕 안쪽 가장자리를 따라
    const pipes = [];
    if (w > 110 && rnd() < .55) {
      const horizontal = rnd() < .5;
      pipes.push(horizontal ? {
        x1: b.x + M, y1: b.y + M + 6, x2: b.x + w - M, y2: b.y + M + 6
      } : {
        x1: b.x + M + 6, y1: b.y + M, x2: b.x + M + 6, y2: b.y + h - M
      })
    }
    if (rnd() < .3) pipes.push({
      x1: b.x + M, y1: b.y + h - M - 6, x2: b.x + w - M, y2: b.y + h - M - 6
    });
    // 그리기 순서 — 작은 것부터 깔고 큰 설비를 위에.
    const order = { skylight: 0, solar: 1, stair: 2, tank: 3, hvac: 4, vent: 5, antenna: 6, dish: 7 };
    list.sort((a, c) => (order[a.type] || 9) - (order[c.type] || 9));
    return (b._roof45 = { list: list, pipes: pipes })
  }

  function roofDecor91(b, night) {
    if (!b || b.w < 46 || b.h < 42) return;
    const plan = roofPlan91(b), l = b.x, o = b.y, n = b.w, i = b.h;
    // 파라펫 모서리 캡 + 안쪽 음영 — 지붕 윤곽을 또렷하게.
    B.fillStyle = "rgba(0,0,0,.10)";
    B.fillRect(l + 6, o + 6, n - 12, 2), B.fillRect(l + 6, o + i - 8, n - 12, 2);
    B.fillRect(l + 6, o + 6, 2, i - 12), B.fillRect(l + n - 8, o + 6, 2, i - 12);
    B.fillStyle = "rgba(255,255,255,.10)";
    B.fillRect(l + 4, o + 4, n - 8, 1.4), B.fillRect(l + 4, o + 4, 1.4, i - 8);
    for (const [x, y] of [[l + 4, o + 4], [l + n - 9, o + 4], [l + 4, o + i - 9], [l + n - 9, o + i - 9]]) {
      B.fillStyle = "rgba(0,0,0,.18)", B.fillRect(x, y, 5, 5);
      B.fillStyle = "rgba(255,255,255,.16)", B.fillRect(x + .6, y + .6, 3.8, 1.4)
    }
    // 배관 런
    for (const p of plan.pipes) {
      B.strokeStyle = "rgba(40,40,44,.42)", B.lineWidth = 3;
      B.beginPath(), B.moveTo(p.x1, p.y1), B.lineTo(p.x2, p.y2), B.stroke();
      B.strokeStyle = "rgba(170,176,184,.5)", B.lineWidth = 1.2;
      B.beginPath(), B.moveTo(p.x1, p.y1 - .8), B.lineTo(p.x2, p.y2 - .8), B.stroke();
      const len = Math.hypot(p.x2 - p.x1, p.y2 - p.y1), ux = (p.x2 - p.x1) / len, uy = (p.y2 - p.y1) / len;
      for (let d = 18; d < len; d += 42) {
        const x = p.x1 + ux * d, y = p.y1 + uy * d;
        B.fillStyle = "rgba(30,30,34,.5)";
        B.fillRect(x - 3, y - 3, 6, 6)
      }
    }
    // 종류별 렌더 — roofPlan91에서 이미 정렬해 캐시했다.
    for (const d of plan.list) {
      const x = d.x, y = d.y, w = d.w, h = d.h;
      if ("hvac" === d.type) {
        B.fillStyle = "rgba(0,0,0,.20)", B.fillRect(x + 3, y + 4, w, h);
        B.fillStyle = "#9aa0a8", B.fillRect(x, y, w, h);
        B.fillStyle = "#c3c8ce", B.fillRect(x + 1, y + 1, w - 2, h - 3);
        B.fillStyle = "#b0b6bd", B.fillRect(x + 2, y + 2, w - 4, h * .42);
        B.strokeStyle = "#7f858d", B.lineWidth = 1.2, B.strokeRect(x + .6, y + .6, w - 1.2, h - 1.2);
        // 팬 그릴 — 큰 실외기는 2팬
        const fans = d.big ? 2 : 1, fr = Math.min(h * .3, w * .26);
        for (let f = 0; f < fans; f++) {
          const fx = x + w * (fans === 2 ? (f ? .7 : .3) : .5), fy = y + h * .42;
          B.fillStyle = "#4a4f57", B.beginPath(), B.arc(fx, fy, fr, 0, t), B.fill();
          B.strokeStyle = "#7d838b", B.lineWidth = 1;
          for (let k = 0; k < 4; k++) {
            const a = k / 4 * t + (d.seed % 7) * .1;
            B.beginPath(), B.moveTo(fx, fy), B.lineTo(fx + Math.cos(a) * fr * .78, fy + Math.sin(a) * fr * .78), B.stroke()
          }
          B.fillStyle = "#9aa0a8", B.beginPath(), B.arc(fx, fy, fr * .22, 0, t), B.fill()
        }
        // 측면 배관 + 상태 LED
        B.strokeStyle = "#6f757d", B.lineWidth = 2;
        B.beginPath(), B.moveTo(x + 2, y + h - 3), B.lineTo(x + 2, y - 5), B.lineTo(x - 4, y - 5), B.stroke();
        B.fillStyle = night ? "#7fe08a" : "#5a626a", B.fillRect(x + w - 5, y + 3, 2.4, 2.4)
      } else if ("vent" === d.type) {
        const cx = x + w / 2, cy = y + h / 2, r = Math.min(w, h) * .5;
        B.fillStyle = "rgba(0,0,0,.18)", B.beginPath(), B.ellipse(cx + 2, cy + 2.5, r + 1.5, r * .8, 0, 0, t), B.fill();
        B.fillStyle = "#7d838b", B.beginPath(), B.arc(cx, cy, r, 0, t), B.fill();
        B.fillStyle = "#a8aeb5", B.beginPath(), B.arc(cx - .6, cy - .8, r * .72, 0, t), B.fill();
        B.fillStyle = "#3f444c", B.beginPath(), B.arc(cx, cy, r * .4, 0, t), B.fill();
        B.strokeStyle = "#c8ccd2", B.lineWidth = .9, B.beginPath(), B.arc(cx, cy, r * .55, 0, t), B.stroke()
      } else if ("skylight" === d.type) {
        B.fillStyle = "rgba(0,0,0,.16)", B.fillRect(x + 3, y + 4, w, h);
        B.fillStyle = "#8f959e", B.fillRect(x, y, w, h);
        B.fillStyle = "#a8c8dc", B.fillRect(x + 2, y + 2, w - 4, h - 4);
        B.fillStyle = "rgba(225,242,252,.66)", B.fillRect(x + 3, y + 3, w - 6, h * .34);
        B.strokeStyle = "#6f757d", B.lineWidth = 1.2;
        for (let gx = x + w / 3; gx < x + w - 2; gx += w / 3) B.beginPath(), B.moveTo(gx, y + 1), B.lineTo(gx, y + h - 1), B.stroke();
        B.beginPath(), B.moveTo(x + 1, y + h / 2), B.lineTo(x + w - 1, y + h / 2), B.stroke();
        B.strokeStyle = "rgba(255,255,255,.45)", B.beginPath(), B.moveTo(x + 4, y + h - 4), B.lineTo(x + w - 5, y + 5), B.stroke()
      } else if ("solar" === d.type) {
        B.fillStyle = "rgba(0,0,0,.16)", B.fillRect(x + 3, y + 4, w, h);
        B.fillStyle = "#3f4650", B.fillRect(x, y, w, h);
        B.fillStyle = "#2f4a6a", B.fillRect(x + 1, y + 1, w - 2, h - 2);
        B.strokeStyle = "rgba(150,190,225,.6)", B.lineWidth = .8;
        for (let gx = x + 4; gx < x + w - 2; gx += 6) B.beginPath(), B.moveTo(gx, y + 2), B.lineTo(gx, y + h - 2), B.stroke();
        for (let gy = y + 4; gy < y + h - 2; gy += 6) B.beginPath(), B.moveTo(x + 2, gy), B.lineTo(x + w - 2, gy), B.stroke();
        B.fillStyle = "rgba(190,225,255,.18)", B.beginPath(), B.moveTo(x + 2, y + h - 3), B.lineTo(x + w * .55, y + 2), B.lineTo(x + w * .72, y + 2), B.lineTo(x + 2, y + h * .72), B.closePath(), B.fill()
      } else if ("tank" === d.type) {
        const cx = x + w / 2, cy = y + h / 2, r = w * .42;
        B.fillStyle = "rgba(0,0,0,.20)", B.beginPath(), B.ellipse(cx + 3, cy + 4, r + 2, r * .8, 0, 0, t), B.fill();
        // 다리
        B.fillStyle = "#5a6068";
        for (const [dx, dy] of [[-r * .7, -r * .7], [r * .7, -r * .7], [-r * .7, r * .7], [r * .7, r * .7]]) B.fillRect(cx + dx - 1.6, cy + dy - 1.6, 3.2, 3.2);
        B.fillStyle = "#8a9098", B.beginPath(), B.arc(cx, cy, r, 0, t), B.fill();
        B.fillStyle = "#b8bec6", B.beginPath(), B.arc(cx - .8, cy - 1, r * .78, 0, t), B.fill();
        B.strokeStyle = "#6f757d", B.lineWidth = 1.6;
        for (const rr of [r * .9, r * .55]) B.beginPath(), B.arc(cx, cy, rr, 0, t), B.stroke();
        B.fillStyle = "#5a6068", B.beginPath(), B.arc(cx, cy, r * .16, 0, t), B.fill();
        // 사다리
        B.strokeStyle = "#5a6068", B.lineWidth = 1.2;
        B.beginPath(), B.moveTo(cx + r * .62, cy - r * .5), B.lineTo(cx + r * .62, cy + r * .62), B.stroke();
        for (let ly = cy - r * .45; ly < cy + r * .6; ly += 3) B.beginPath(), B.moveTo(cx + r * .48, ly), B.lineTo(cx + r * .76, ly), B.stroke()
      } else if ("stair" === d.type) {
        B.fillStyle = "rgba(0,0,0,.20)", B.fillRect(x + 3, y + 4, w, h);
        B.fillStyle = "#8a8f96", B.fillRect(x, y, w, h);
        B.fillStyle = "#a8adb4", B.fillRect(x + 1.5, y + 1.5, w - 3, h - 3);
        B.fillStyle = "#6f757d", B.fillRect(x + 4, y + h - 9, w - 8, 7);
        B.fillStyle = "#3f444c", B.fillRect(x + w - 9, y + h - 9, 5, 6);
        B.fillStyle = "#c8ccd2", B.fillRect(x + w - 7.5, y + h - 5, 2, 2);
        B.fillStyle = "#7d838b", B.fillRect(x + 4, y + 3, w - 8, 3);
        B.fillStyle = night ? "#ffd76a" : "#e8eaee", B.fillRect(x + 5, y + 4, 3, 1.4)
      } else if ("antenna" === d.type) {
        const cx = x + w / 2, cy = y + h / 2;
        B.fillStyle = "rgba(0,0,0,.16)", B.beginPath(), B.ellipse(cx + 2, cy + 2.5, 5, 3, 0, 0, t), B.fill();
        B.fillStyle = "#4a4f57", B.beginPath(), B.arc(cx, cy, 3.4, 0, t), B.fill();
        B.strokeStyle = "#6f757d", B.lineWidth = 1.4;
        B.beginPath(), B.moveTo(cx, cy), B.lineTo(cx, cy - 15), B.stroke();
        B.lineWidth = .9;
        for (const ddy of [-5, -9, -13]) B.beginPath(), B.moveTo(cx - 4, cy + ddy), B.lineTo(cx + 4, cy + ddy), B.stroke();
        B.fillStyle = night ? "#ff6a5a" : "#8a3a30", B.beginPath(), B.arc(cx, cy - 16, 1.5, 0, t), B.fill()
      } else if ("dish" === d.type) {
        const cx = x + w / 2, cy = y + h / 2;
        B.fillStyle = "rgba(0,0,0,.16)", B.beginPath(), B.ellipse(cx + 2, cy + 2.5, 6, 3.4, 0, 0, t), B.fill();
        B.fillStyle = "#d8dce2", B.beginPath(), B.ellipse(cx, cy, 5.4, 3.6, -.5, 0, t), B.fill();
        B.fillStyle = "#a8aeb5", B.beginPath(), B.ellipse(cx - .5, cy + .4, 3.8, 2.4, -.5, 0, t), B.fill();
        B.strokeStyle = "#6f757d", B.lineWidth = 1;
        B.beginPath(), B.moveTo(cx + 2, cy + 1), B.lineTo(cx + 6, cy + 4), B.stroke();
        B.fillStyle = "#3f444c", B.beginPath(), B.arc(cx + 6, cy + 4, 1.2, 0, t), B.fill()
      }
    }
  }
