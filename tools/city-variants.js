/* =============================================================================
 * city-variants.js — 도시 구조 설계안 3종 (A/B/C) 절차 생성기
 *
 * 게임 본체와 분리된 "구조 검수"용 데이터입니다. 건물은 실제 메쉬가 아니라
 * 도로·수변·공원·지구·대지(건물이 들어갈 자리)의 배치만 생성합니다.
 *
 *   A안  GRID & WATER  — 맨해튼식 정통 격자 + 대각선 + 수변
 *   B안  RING & SPOKE  — 유럽식 방사형 구도시 + 그린벨트 + 부두
 *   C안  BAY & TERRACE — 해안/구릉/크릭이 섞인 유기적 해안도시
 *
 * 브라우저: window.CityVariants, Node: module.exports
 * ============================================================================= */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.CityVariants = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MAP = { w: 11400, h: 9000 };
  const TAU = Math.PI * 2;

  // ===========================================================================
  // 수학 / 기하 유틸
  // ===========================================================================
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const lerp = (a, b, t) => a + (b - a) * t;
  const rndSkip = (rnd, p) => rnd() < p;

  function pick(rnd, entries) {
    let total = 0;
    for (const e of entries) total += e[1];
    let r = rnd() * total;
    for (const e of entries) { r -= e[1]; if (r <= 0) return e[0]; }
    return entries[entries.length - 1][0];
  }

  const rectPoly = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

  function circlePoly(cx, cy, r, steps) {
    steps = steps || 48;
    const out = [];
    for (let i = 0; i < steps; i++) {
      const a = i / steps * TAU;
      out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    return out;
  }

  function ellipsePoly(cx, cy, rx, ry, rot, steps) {
    steps = steps || 56; rot = rot || 0;
    const out = [], c = Math.cos(rot), s = Math.sin(rot);
    for (let i = 0; i < steps; i++) {
      const a = i / steps * TAU;
      const x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      out.push([cx + x * c - y * s, cy + x * s + y * c]);
    }
    return out;
  }

  function annulusPoly(cx, cy, r0, r1, a0, a1, steps) {
    steps = steps || 40;
    const out = [];
    for (let i = 0; i <= steps; i++) {
      const a = lerp(a0, a1, i / steps);
      out.push([cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]);
    }
    for (let i = steps; i >= 0; i--) {
      const a = lerp(a0, a1, i / steps);
      out.push([cx + Math.cos(a) * r0, cy + Math.sin(a) * r0]);
    }
    return out;
  }

  function rotatedRect(cx, cy, w, h, rot) {
    const c = Math.cos(rot), s = Math.sin(rot), hw = w / 2, hh = h / 2;
    return [
      [cx + (-hw * c - -hh * s), cy + (-hw * s + -hh * c)],
      [cx + (hw * c - -hh * s), cy + (hw * s + -hh * c)],
      [cx + (hw * c - hh * s), cy + (hw * s + hh * c)],
      [cx + (-hw * c - hh * s), cy + (-hw * s + hh * c)]
    ];
  }

  function polyBBox(poly) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of poly) {
      if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
      if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
    }
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
  }

  function polyArea(poly) {
    let a = 0;
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length];
      a += p[0] * q[1] - q[0] * p[1];
    }
    return Math.abs(a) / 2;
  }

  function pointInPoly(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  function distToSeg(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
    t = clamp(t, 0, 1);
    const x = x1 + dx * t, y = y1 + dy * t;
    return Math.hypot(px - x, py - y);
  }

  function distToPolyline(px, py, pts) {
    let best = Infinity;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = distToSeg(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      if (d < best) best = d;
    }
    return best;
  }

  function centroid(poly) {
    let x = 0, y = 0;
    for (const p of poly) { x += p[0]; y += p[1]; }
    return [x / poly.length, y / poly.length];
  }

  function insetPoly(poly, f) {
    const c = centroid(poly);
    return poly.map(p => [lerp(p[0], c[0], f), lerp(p[1], c[1], f)]);
  }

  // Catmull-Rom 으로 점 목록을 부드럽게 샘플링
  function smoothLine(points, per) {
    per = per || 10;
    if (points.length < 2) return points.slice();
    const P = points;
    const out = [];
    function C(p0, p1, p2, p3, t) {
      const t2 = t * t, t3 = t2 * t;
      return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    }
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      const n = i === P.length - 2 ? per : per - 1;
      for (let s = 0; s < n; s++) {
        const t = s / (per - 1);
        out.push([C(p0[0], p1[0], p2[0], p3[0], t), C(p0[1], p1[1], p2[1], p3[1], t)]);
      }
    }
    out.push([P[P.length - 1][0], P[P.length - 1][1]]);
    return out;
  }

  function smooth3(points, per) {
    per = per || 10;
    const P = points;
    const out = [];
    function C(p0, p1, p2, p3, t) {
      const t2 = t * t, t3 = t2 * t;
      return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
    }
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      const n = i === P.length - 2 ? per : per - 1;
      for (let s = 0; s < n; s++) {
        const t = s / (per - 1);
        out.push({
          x: C(p0.x, p1.x, p2.x, p3.x, t),
          y: C(p0.y, p1.y, p2.y, p3.y, t),
          w: C(p0.w, p1.w, p2.w, p3.w, t)
        });
      }
    }
    const last = P[P.length - 1];
    out.push({ x: last.x, y: last.y, w: last.w });
    return out;
  }

  function offsetPolyline(pts, dist, side) {
    side = side == null ? 1 : side;
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      dx /= len; dy /= len;
      out.push([pts[i][0] - dy * dist * side, pts[i][1] + dx * dist * side]);
    }
    return out;
  }

  // ===========================================================================
  // 물 / 강 생성
  // ===========================================================================
  function buildRiver(center) {
    const sm = smooth3(center, 14);
    const samples = [];
    for (let i = 0; i < sm.length; i++) {
      const a = sm[Math.max(0, i - 1)], b = sm[Math.min(sm.length - 1, i + 1)];
      let tx = b.x - a.x, ty = b.y - a.y;
      const len = Math.hypot(tx, ty) || 1;
      tx /= len; ty /= len;
      const nx = -ty, ny = tx;
      const s = sm[i];
      const top = [s.x - nx * s.w / 2, s.y - ny * s.w / 2];
      const bottom = [s.x + nx * s.w / 2, s.y + ny * s.w / 2];
      samples.push({ x: s.x, y: s.y, w: s.w, nx, ny, top, bottom });
    }
    const top = samples.map(s => s.top);
    const bottom = samples.map(s => s.bottom).reverse();
    return { samples, top, bottom, poly: top.concat(bottom) };
  }

  function riverPointAtX(river, x) {
    let best = river.samples[0], bd = Infinity;
    for (const s of river.samples) {
      const d = Math.abs(s.x - x);
      if (d < bd) { bd = d; best = s; }
    }
    return best;
  }

  function spanThroughWater(poly, cx, cy, angle, maxT) {
    maxT = maxT || 9000;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    let first = -1, last = -1;
    for (let t = 0; t <= maxT; t += 6) {
      const inside = pointInPoly(cx + dx * t, cy + dy * t, poly);
      if (inside) { if (first < 0) first = t; last = t; }
    }
    if (first < 0) return null;
    return {
      x0: cx + dx * (first - 34), y0: cy + dy * (first - 34),
      x1: cx + dx * (last + 34), y1: cy + dy * (last + 34),
      angle
    };
  }

  // ===========================================================================
  // 스킴 기본 구조
  // ===========================================================================
  function makeScheme(meta) {
    return Object.assign({
      map: MAP,
      water: [],
      parks: [],
      roads: [],
      lots: [],
      specials: [],
      districts: [],
      labels: [],
      bridges: [],
      trees: [],
      piers: [],
      culs: [],
      roundabouts: [],
      stats: {}
    }, meta);
  }

  function addRoad(s, pts, w, cls, name) {
    const road = { pts, w, cls: cls || "street", name: name || "" };
    road.bb = polyBBox(pts);
    s.roads.push(road);
    return road;
  }
  function addWater(s, poly, kind, name) {
    const w = { poly, kind: kind || "water", name: name || "", bb: polyBBox(poly), area: polyArea(poly) };
    s.water.push(w); return w;
  }
  function addWaterLine(s, line, w, name) {
    const item = { line, w, kind: "canal", name: name || "", bb: polyBBox(line) };
    s.water.push(item); return item;
  }
  function addPark(s, poly, name, kind) {
    const p = { poly, name: name || "", kind: kind || "park", bb: polyBBox(poly), area: polyArea(poly) };
    s.parks.push(p); return p;
  }
  function addParkLine(s, line, w, name) {
    const p = { line, w, name: name || "", kind: "greenway", bb: polyBBox(line) };
    s.parks.push(p); return p;
  }
  function addSpecial(s, sp) {
    if (sp.poly) sp.bb = polyBBox(sp.poly);
    s.specials.push(sp); return sp;
  }
  function addDistrict(s, name, poly, color, label, tag) {
    const d = { name, poly, color, label, tag: tag || "", bb: polyBBox(poly) };
    s.districts.push(d);
    if (label) s.labels.push({ x: label.x, y: label.y, text: name, kind: "district" });
    return d;
  }
  function addLabel(s, x, y, text, kind, size) {
    s.labels.push({ x, y, text, kind: kind || "place", size: size || 0 });
  }
  function addTree(s, x, y, r, c) {
    const m = s.map || MAP;
    if (x < 30 || y < 30 || x > m.w - 30 || y > m.h - 30) return;
    s.trees.push({ x, y, r: r || 8, c: c || (Math.random() < 0.5 ? "#5f7f45" : "#6e8f4e") });
  }

  // ===========================================================================
  // 충돌 판정
  // ===========================================================================
  function insideSpecial(sp, x, y, m) {
    m = m || 0;
    if (sp.rect) {
      return x > sp.rect[0] - m && x < sp.rect[2] + m && y > sp.rect[1] - m && y < sp.rect[3] + m;
    }
    if (sp.ellipse) {
      const e = sp.ellipse;
      const dx = (x - e.cx) / (e.rx + m), dy = (y - e.cy) / (e.ry + m);
      return dx * dx + dy * dy < 1;
    }
    if (sp.circle) {
      return Math.hypot(x - sp.circle.cx, y - sp.circle.cy) < sp.circle.r + m;
    }
    if (sp.poly) return pointInPoly(x, y, sp.poly);
    return false;
  }

  function nearRoad(s, x, y, m) {
    for (const r of s.roads) {
      const b = r.bb;
      if (x < b.x0 - m || x > b.x1 + m || y < b.y0 - m || y > b.y1 + m) continue;
      if (distToPolyline(x, y, r.pts) < r.w / 2 + m) return true;
    }
    return false;
  }

  function blocked(s, x, y, m) {
    m = m == null ? 8 : m;
    const mp = s.map || MAP;
    if (x < 0 || y < 0 || x > mp.w || y > mp.h) return true;
    for (const w of s.water) {
      if (w.poly) { if (pointInPoly(x, y, w.poly)) return true; }
      else if (distToPolyline(x, y, w.line) < w.w / 2 + m) return true;
    }
    for (const p of s.parks) {
      if (p.poly) { if (pointInPoly(x, y, p.poly)) return true; }
      else if (distToPolyline(x, y, p.line) < p.w / 2 + m) return true;
    }
    for (const sp of s.specials) if (insideSpecial(sp, x, y, m)) return true;
    for (const c of s.culs) {
      if (Math.hypot(x - c.x, y - c.y) < c.r + 12 + m) return true;
    }
    return nearRoad(s, x, y, m);
  }

  function footprintBlocked(s, poly, m) {
    const c = centroid(poly);
    if (blocked(s, c[0], c[1], m)) return true;
    for (const p of poly) if (blocked(s, p[0], p[1], m)) return true;
    return false;
  }

  // ===========================================================================
  // 대지(건물 자리) 생성
  // ===========================================================================
  function addLot(s, poly, type, opts) {
    opts = opts || {};
    const bb = polyBBox(poly);
    const lot = {
      poly, type, bb,
      court: !!opts.court,
      district: opts.district || "",
      tone: opts.tone == null ? 0 : opts.tone
    };
    s.lots.push(lot);
    return lot;
  }

  function addGridLots(s, area, opt) {
    const rnd = mulberry32(opt.seed || 1);
    const pad = opt.pad == null ? 34 : opt.pad;
    const gapX = opt.gapX == null ? 12 : opt.gapX;
    const gapY = opt.gapY == null ? 16 : opt.gapY;
    const cw = opt.cw, ch = opt.ch;
    const courtP = opt.courtP == null ? 0.18 : opt.courtP;
    const skipP = opt.skipP == null ? 0.05 : opt.skipP;
    const types = opt.types || [["res", 1]];
    let y = area.y0 + pad;
    while (y + ch * 0.62 < area.y1 - pad * 0.5) {
      const rowH = ch * (0.82 + rnd() * 0.45);
      let x = area.x0 + pad + (rnd() - 0.5) * cw * 0.25;
      while (x + cw * 0.45 < area.x1 - pad) {
        let w = cw * (0.62 + rnd() * 0.72);
        if (rnd() < 0.055 && x + w * 1.9 < area.x1 - pad) w *= 1.85;
        const h = rowH * (0.72 + rnd() * 0.3);
        const cx = x + w / 2, cy = y + rowH / 2 + (rnd() - 0.5) * 6;
        const poly = rectPoly(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2);
        const accept = !opt.accept || opt.accept(cx, cy);
        if (accept && !footprintBlocked(s, poly, 7)) {
          if (rnd() > skipP) {
            const type = pick(rnd, types);
            addLot(s, poly, type, {
              court: rnd() < courtP && w > 70 && h > 55,
              district: opt.district,
              tone: (rnd() - 0.5) * (opt.tone || 0)
            });
          } else if (accept && rnd() < 0.45) {
            addLot(s, poly, "green", { district: opt.district });
          }
        }
        x += w + gapX + rnd() * 9;
      }
      y += rowH + gapY + rnd() * 8;
    }
  }

  function addLotsAlongRoad(s, road, opt) {
    opt = opt || {};
    const rnd = mulberry32(opt.seed || 3);
    const spacing = opt.spacing || 150;
    const depth = opt.depth || 100;
    const w = opt.width || spacing * 0.72;
    const types = opt.types || [["res", 1]];
    const pts = road.pts;
    // 누적 길이로 샘플
    let acc = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (segLen < 1) continue;
      let t = spacing - acc;
      while (t < segLen) {
        const u = t / segLen;
        const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
        const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        for (const side of [-1, 1]) {
          const off = road.w / 2 + (opt.sidewalk == null ? 14 : opt.sidewalk) + depth / 2 + 4;
          const lx = x + Math.cos(ang + Math.PI / 2) * off * side;
          const ly = y + Math.sin(ang + Math.PI / 2) * off * side;
          for (let k = 0; k < (opt.rows || 1); k++) {
            const extra = k * (depth + 12);
            const px = lx + Math.cos(ang + Math.PI / 2) * extra * side;
            const py = ly + Math.sin(ang + Math.PI / 2) * extra * side;
            const poly = rotatedRect(px, py, w, depth, ang);
            if (footprintBlocked(s, poly, 6)) continue;
            addLot(s, poly, pick(rnd, types), {
              court: rnd() < (opt.courtP == null ? 0.12 : opt.courtP) && depth > 80,
              district: opt.district,
              tone: (rnd() - 0.5) * (opt.tone || 0)
            });
          }
        }
        t += spacing;
      }
      acc = (acc + segLen) % spacing;
    }
  }

  function addCuldesac(s, x, y, angle, len, seed) {
    const rnd = mulberry32(seed || 1);
    const ex = x + Math.cos(angle) * len;
    const ey = y + Math.sin(angle) * len;
    const r = 62;
    addRoad(s, [[x, y], [ex, ey]], 34, "lane");
    // 원형 회차로 + 주변 주택
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * 0.72 + i / 6 * Math.PI * 1.44 + angle;
      if (Math.abs(((a - angle + Math.PI * 3) % TAU) - Math.PI) < 0.38) continue;
      const hx = ex + Math.cos(a) * (r + 34);
      const hy = ey + Math.sin(a) * (r + 34);
      const poly = rotatedRect(hx, hy, 70 + rnd() * 18, 54 + rnd() * 10, a);
      if (!footprintBlocked(s, poly, 5)) {
        addLot(s, poly, "res", { district: "suburb", tone: (rnd() - 0.5) * 0.1 });
      }
    }
    for (let i = 0; i < 4; i++) {
      addTree(s, ex + (rnd() - 0.5) * 50, ey + (rnd() - 0.5) * 50, 7, "#668546");
    }
    s.culs.push({ x: ex, y: ey, r });
  }

  function addTreesInPoly(s, poly, count, seed) {
    const rnd = mulberry32(seed || 9);
    const bb = polyBBox(poly);
    let tries = 0;
    while (count > 0 && tries < count * 14) {
      tries++;
      const x = lerp(bb.x0, bb.x1, rnd());
      const y = lerp(bb.y0, bb.y1, rnd());
      if (!pointInPoly(x, y, poly)) continue;
      addTree(s, x, y, 6 + rnd() * 7, rnd() < 0.5 ? "#577841" : "#6b8b4a");
      count--;
    }
  }

  function addTreesAlongLine(s, line, spacing, offset, seed) {
    const rnd = mulberry32(seed || 11);
    let acc = 0;
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 1) continue;
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      for (let t = Math.max(0, spacing - acc); t < len; t += spacing) {
        const u = t / len;
        const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
        for (const side of [-1, 1]) {
          const nx = Math.cos(ang + Math.PI / 2) * offset * side;
          const ny = Math.sin(ang + Math.PI / 2) * offset * side;
          if (!blocked(s, x + nx, y + ny, 4)) {
            addTree(s, x + nx, y + ny, 6.5 + rnd() * 3, rnd() < 0.5 ? "#5d7c42" : "#6d8d4c");
          }
        }
      }
      acc = (acc + len) % spacing;
    }
  }

  // ===========================================================================
  // A안 — GRID & WATER
  // ===========================================================================
  function buildA() {
    const s = makeScheme({
      id: "A",
      name: "GRID & WATER",
      nameKo: "격자 + 수변",
      style: "맨해튼식 정통 격자",
      tagline: "읽기 쉽고 확장하기 쉬운 정석. 대각선과 수변으로 반복감을 깬다.",
      idea: "세로 대로와 촘촘한 가로가 만드는 긴 블록. 센트럴파크·대학·경기장 같은 큰 빈 공간이 격자의 리듬을 끊고, 브로드웨이 대각선과 남쪽 플랫부시 대각선이 삼각형 필지를 만든다.",
      pros: [
        "동선 예측이 쉬워 추격전·차량 AI가 가장 안정적",
        "블록이 규칙적이라 건물 배치·스폰·네비 구현이 단순",
        "대로/가로 위계가 한눈에 읽혀 미니맵 가독성 최고"
      ],
      cons: [
        "대각선·공원·수변이 없으면 네트워크가 반복적으로 보임",
        "남쪽 큰 간선 사이가 비면 산업/항만으로만 채워야 함"
      ],
      palette: {
        ground: "#ccc6b6", sidewalk: "#dbd6c9", asphalt: "#97948a", line: "rgba(250,247,238,.62)",
        park: "#9cba72", parkLight: "#b4cf8c", water: "#37798f", waterDeep: "#22566b",
        res: "#d8cfbe", com: "#cbc3b3", mix: "#d2c9b8", ind: "#b9bcc0", civic: "#b6ccbb", green: "#a9c37c",
        edge: "rgba(78,74,64,.35)", label: "#3c3a33"
      }
    });

    const AVENUES = [700, 1700, 2700, 3700, 4700, 5700, 6700, 7700, 8700, 9700, 10700];
    const STREETS = [600, 930, 1260, 1590, 1920, 2250, 2580, 2910, 3240, 3570, 3900, 4230, 4560, 4890, 5220];
    const WIDE = new Set([2250, 3900, 4560, 5220]);

    // ---- 강 ----
    const river = buildRiver([
      { x: -600, y: 6020, w: 410 }, { x: 600, y: 5970, w: 440 },
      { x: 1600, y: 5910, w: 480 }, { x: 2600, y: 5860, w: 520 },
      { x: 3600, y: 5880, w: 470 }, { x: 4600, y: 5990, w: 430 },
      { x: 5600, y: 6100, w: 420 }, { x: 6600, y: 6140, w: 440 },
      { x: 7600, y: 6060, w: 520 }, { x: 8600, y: 5940, w: 530 },
      { x: 9600, y: 5850, w: 510 }, { x: 10600, y: 5890, w: 470 },
      { x: 12000, y: 6000, w: 430 }
    ]);
    addWater(s, river.poly, "river", "EAST RIVER");

    // 강변공원(강 뒤에 깔리는 띠) + 부두
    addPark(s, rectPoly(0, 5460, MAP.w, 6510), "RIVERSIDE PARK", "band");
    addTreesAlongLine(s, river.top, 190, 58, 311);
    addTreesAlongLine(s, river.bottom, 230, 54, 313);

    // ---- 북쪽 도로 ----
    // 센트럴파크는 도로가 관통하지 않는다(공원 경계에서 끊고, 횡단로만 남긴다)
    const PK = { x0: 2785, y0: 1310, x1: 4615, y1: 5170 };
    for (const x of AVENUES) {
      if (x > PK.x0 + 60 && x < PK.x1 - 60) {
        addRoad(s, [[x, 0], [x, PK.y0]], 146, "avenue");
        addRoad(s, [[x, PK.y1], [x, 6020]], 146, "avenue");
      } else {
        addRoad(s, [[x, 0], [x, 6020]], 146, "avenue");
      }
    }
    for (const y of STREETS) {
      const w = WIDE.has(y) ? 108 : 82;
      if (y > PK.y0 + 60 && y < PK.y1 - 60) {
        addRoad(s, [[0, y], [PK.x0, y]], w, "street");
        addRoad(s, [[PK.x1, y], [MAP.w, y]], w, "street");
      } else {
        addRoad(s, [[0, y], [MAP.w, y]], w, "street");
      }
    }
    for (const y of [1920, 3240, 4560]) addRoad(s, [[PK.x0, y], [PK.x1, y]], 34, "local");
    // 브로드웨이 대각선 (콜럼버스 서클 → 강)
    addRoad(s, [[4700, 5220], [5600, 5680], [6700, 6120]], 112, "avenue", "BROADWAY");
    s.roundabouts.push({ x: 4700, y: 5220, r: 174, park: true });

    // ---- 북쪽 지구 ----
    addDistrict(s, "UPTOWN", rectPoly(0, 0, 2785, 5500), "#c7b37e", { x: 1100, y: 320 }, "주거·대학");
    addDistrict(s, "CENTRAL PARK", rectPoly(2785, 1310, 4615, 5170), "#8db063", null, "공원");
    addDistrict(s, "MIDTOWN", rectPoly(4615, 0, MAP.w, 5500), "#c3a97b", { x: 8750, y: 3050 }, "업무·상업");
    addDistrict(s, "RIVERSIDE", rectPoly(0, 5500, MAP.w, 6500), "#9db673", null, "수변");
    addDistrict(s, "WEST YARDS", rectPoly(0, 6500, 2700, MAP.h), "#a8a9a4", { x: 1350, y: 7480 }, "산업·물류");
    addDistrict(s, "SOUTH DOWNTOWN", rectPoly(2700, 6500, 7700, MAP.h), "#c8b17c", { x: 4300, y: 7420 }, "다운타운");
    addDistrict(s, "RAIL DISTRICT", rectPoly(7700, 6500, MAP.w, MAP.h), "#a6a7a2", { x: 10300, y: 7550 }, "철도·항만");

    // ---- 북쪽 랜드마크 ----
    const centralPark = addPark(s, rectPoly(2785, 1310, 4615, 5170), "CENTRAL PARK", "major");
    addWater(s, ellipsePoly(3500, 1990, 335, 205, -0.18), "lake", "RESERVOIR");
    addWater(s, ellipsePoly(3920, 4430, 220, 132, 0.25), "lake", "THE POND");
    addTreesInPoly(s, centralPark.poly, 180, 401);
    addPark(s, rectPoly(5785, 3290, 6615, 3520), "BRYANT PARK", "square");
    addPark(s, rectPoly(4785, 3620, 5615, 3850), "MADISON SQ", "square");
    addPark(s, rectPoly(4785, 4940, 5615, 5170), "UNION SQ", "square");
    addParkLine(s, [[2200, 3510], [2200, 5220]], 42, "HIGHLINE");

    addSpecial(s, { type: "campus", name: "UNIVERSITY", rect: [785, 650, 2615, 1870], tone: "university" });
    addSpecial(s, { type: "campus", name: "MEDICAL CENTER", rect: [6785, 650, 8415, 1870], tone: "medical" });
    addSpecial(s, { type: "stadium", name: "STADIUM", ellipse: { cx: 9200, cy: 2500, rx: 400, ry: 330 } });

    // ---- 남쪽 간선 ----
    const ARTERIALS = [1700, 3700, 5700, 7700, 9700];
    const BOULEVARDS = [6900, 7800, 8700];
    for (const x of ARTERIALS) {
      const p = riverPointAtX(river, x);
      addRoad(s, [[x, p.bottom[1] - 40], [x, MAP.h]], 158, "arterial");
    }
    for (const y of BOULEVARDS) addRoad(s, [[0, y], [MAP.w, y]], 138, "arterial");
    // 남쪽 해안 도로 + 플랫부시 대각선
    addRoad(s, [[0, 6510], [MAP.w, 6510]], 56, "street", "SOUTH ESPLANADE");
    addRoad(s, [[0, 8890], [MAP.w, 8890]], 104, "avenue", "SOUTH SHORE");
    addRoad(s, [[10300, 6420], [9700, 7800], [9000, 9020]], 108, "avenue", "FLATBUSH AV");

    // 큰 간선 사이를 잇는 로컬 격자 — 고립 루프 없이 간선에 직접 연결
    const COLS = [[0, 1700], [1700, 3700], [3700, 5700], [5700, 7700], [7700, 9700], [9700, MAP.w]];
    const ROWS = [[6500, 6900], [6900, 7800], [7800, 8700], [8700, MAP.h]];
    const SUPER = new Set(["4,2", "5,0"]);
    for (let ci = 0; ci < COLS.length; ci++) {
      for (let ri = 0; ri < ROWS.length; ri++) {
        const [x0, x1] = COLS[ci], [y0, y1] = ROWS[ri];
        const key = ci + "," + ri;
        if (SUPER.has(key)) continue;
        const w = x1 - x0, h = y1 - y0;
        const fine = ci === 2 || ci === 3;
        const nv = fine ? (w > 1500 ? 3 : 2) : (w > 1200 ? 2 : 1);
        for (let i = 1; i <= nv; i++) {
          const x = x0 + w * i / (nv + 1);
          addRoad(s, [[x, y0], [x, y1]], fine ? 40 : 48, "local");
        }
        const nh = h > 700 ? 2 : 1;
        for (let i = 1; i <= nh; i++) {
          const y = y0 + h * i / (nh + 1);
          addRoad(s, [[x0, y], [x1, y]], fine ? 38 : 46, "local");
        }
      }
    }

    // ---- 남쪽 랜드마크 ----
    addSpecial(s, {
      type: "yard", name: "RAIL YARD",
      rect: [8270, 7860, 9530, 8640], trackAxis: "x"
    });
    addSpecial(s, {
      type: "port", name: "EAST PORT",
      rect: [9720, 6460, 11330, 6870]
    });
    addSpecial(s, { type: "plaza", name: "WATERFRONT PLZ", rect: [7900, 6680, 9440, 7600] });
    addPark(s, rectPoly(1920, 7920, 3180, 8580), "SOUTH PARK", "major");
    addPark(s, rectPoly(5920, 7060, 6580, 7560), "COURT SQ", "square");
    addTreesInPoly(s, rectPoly(1920, 7920, 3180, 8580), 70, 421);

    // ---- 대지: 북쪽 ----
    addGridLots(s, { x0: 0, y0: 0, x1: 2740, y1: 5480 }, {
      seed: 101, cw: 158, ch: 112, types: [["res", 4], ["mix", 2], ["com", 1]],
      district: "uptown", courtP: 0.24
    });
    addGridLots(s, { x0: 2760, y0: 0, x1: 4640, y1: 1290 }, {
      seed: 102, cw: 140, ch: 100, types: [["res", 3], ["mix", 2]], district: "uptown"
    });
    addGridLots(s, { x0: 2760, y0: 5190, x1: 4640, y1: 5480 }, {
      seed: 103, cw: 140, ch: 100, types: [["mix", 2], ["com", 2]], district: "midtown"
    });
    addGridLots(s, { x0: 4640, y0: 0, x1: MAP.w, y1: 5480 }, {
      seed: 104, cw: 118, ch: 88, types: [["com", 4], ["mix", 3], ["res", 1]],
      district: "midtown", courtP: 0.14, tone: 0.06
    });

    // ---- 대지: 남쪽 ----
    const SOUTH_TYPES = {
      west: [["ind", 5], ["com", 1], ["green", 1]],
      mid: [["com", 4], ["mix", 3], ["res", 2]],
      east: [["ind", 4], ["com", 2], ["mix", 1]]
    };
    for (let ci = 0; ci < COLS.length; ci++) {
      for (let ri = 0; ri < ROWS.length; ri++) {
        const [x0, x1] = COLS[ci], [y0, y1] = ROWS[ri];
        if (SUPER.has(ci + "," + ri)) continue;
        const fine = ci === 2 || ci === 3;
        const types = ci === 0 ? SOUTH_TYPES.west : ci >= 4 ? SOUTH_TYPES.east : SOUTH_TYPES.mid;
        addGridLots(s, { x0, y0, x1, y1 }, {
          seed: 200 + ci * 17 + ri * 31,
          cw: fine ? 102 : 190,
          ch: fine ? 82 : 142,
          types,
          district: ci === 0 ? "westyards" : ci >= 4 ? "raildistrict" : "southdowntown",
          courtP: fine ? 0.12 : 0.06,
          pad: 30
        });
      }
    }

    // ---- 다리 ----
    const bridgeTypes = ["suspension", "arch", "truss", "beam", "cable"];
    const bridgeNames = ["BROOKLYN", "HELL GATE", "QUEENSBORO", "WILLIAMSBURG", "KOSCIUSZKO"];
    ARTERIALS.forEach((x, i) => {
      const p = riverPointAtX(river, x);
      s.bridges.push({
        x0: x, y0: p.top[1] - 10, x1: x, y1: p.bottom[1] + 10,
        w: 136, type: bridgeTypes[i], name: bridgeNames[i]
      });
    });
    s.bridges.push({
      x0: 6700, y0: riverPointAtX(river, 6700).top[1] - 6,
      x1: 6700, y1: riverPointAtX(river, 6700).bottom[1] + 6,
      w: 30, type: "foot", name: "PEDESTRIAN"
    });

    // ---- 부두 ----
    const piersN = [1100, 2300, 3100, 4300, 5100, 6300, 7200, 8300, 9100, 10400];
    const piersS = [1200, 2600, 3100, 5000, 6600, 7000, 8400, 9100, 10400];
    for (const x of piersN) {
      const p = riverPointAtX(river, x);
      const len = 190 + (x % 3) * 45, wid = 86 + (x % 4) * 12;
      s.piers.push({ x0: x, y0: p.top[1] - 20, x1: x, y1: p.top[1] + len, w: wid, kind: "north" });
    }
    for (const x of piersS) {
      const p = riverPointAtX(river, x);
      const len = 210 + (x % 3) * 42, wid = 90 + (x % 4) * 10;
      s.piers.push({ x0: x, y0: p.bottom[1] + 20, x1: x, y1: p.bottom[1] - len, w: wid, kind: "south" });
    }

    // ---- 라벨 ----
    addLabel(s, 3700, 3200, "CENTRAL PARK", "landmark");
    addLabel(s, 1700, 1140, "UNIVERSITY", "landmark");
    addLabel(s, 9200, 2000, "STADIUM", "landmark");
    addLabel(s, 7600, 1120, "MEDICAL CENTER", "landmark", 9);
    addLabel(s, 1290, 4520, "HIGHLINE", "minor", 8);
    addLabel(s, 8400, 8860, "RAIL YARD", "landmark", 9);
    addLabel(s, 10300, 6870, "EAST PORT", "landmark", 9);
    addRoadLabel(s, 1700, 5950, "BROOKLYN BRIDGE", 8);
    addLabel(s, 4700, 5360, "COLUMBUS CIRCLE", "minor", 8);
    addLabel(s, 9300, 6040, "EAST RIVER", "water");
    addLabel(s, 1300, 5650, "RIVERSIDE PARK", "minor", 8);

    return finalize(s);
  }
  function addRoadLabel(s, x, y, text, size) {
    s.labels.push({ x, y, text, kind: "road", size: size || 8 });
  }

  // ===========================================================================
  // B안 — RING & SPOKE
  // ===========================================================================
  function buildB() {
    const s = makeScheme({
      id: "B",
      name: "RING & SPOKE",
      nameKo: "방사형 구도시",
      style: "유럽식 환상·방사형",
      tagline: "중심 광장과 고리가 도시의 위계를 만든다. 그린벨트로 지구를 나눈다.",
      idea: "구도심 성벽 자리(내환), 그린벨트, 외곽 주거지가 동심원으로 겹친다. 16개 방사 대로가 중심과 외곽을 잇고, 강 남쪽은 부두·창고 지구로 분리된다. 외곽 모서리는 낮은 밀도의 정원도시로 채운다.",
      pros: [
        "랜드마크(광장·성당·역)로 도시 중심이 강하게 인지됨",
        "그린벨트가 지구 경계를 자연스럽게 나눠 건물 배치가 쉽다",
        "방사 도로가 다양한 시야와 원거리 동선을 만든다"
      ],
      cons: [
        "방사형 교차로는 차량 AI·신호·길찾기 구현이 가장 어렵다",
        "외곽 모서리 채우기와 부지 분할을 별도로 설계해야 함"
      ],
      palette: {
        ground: "#d2c8b4", sidewalk: "#e0d8c7", asphalt: "#9b9488", line: "rgba(252,248,236,.62)",
        park: "#9bb06d", parkLight: "#b6c98a", water: "#36758b", waterDeep: "#235468",
        res: "#ddceb6", com: "#cfc0a8", mix: "#d7c8b1", ind: "#b9b6ad", civic: "#c9b79a", green: "#a9c078",
        edge: "rgba(84,73,58,.35)", label: "#433d32"
      }
    });

    const C = { x: 5700, y: 2920 };
    const river = buildRiver([
      { x: -600, y: 6600, w: 430 }, { x: 600, y: 6540, w: 470 },
      { x: 1800, y: 6480, w: 520 }, { x: 3000, y: 6440, w: 560 },
      { x: 4200, y: 6460, w: 520 }, { x: 5400, y: 6520, w: 480 },
      { x: 6600, y: 6580, w: 500 }, { x: 7800, y: 6540, w: 540 },
      { x: 9000, y: 6440, w: 560 }, { x: 10200, y: 6380, w: 500 },
      { x: 12000, y: 6440, w: 460 }
    ]);
    addWater(s, river.poly, "river", "THE RIVER");
    addPark(s, rectPoly(0, 6180, MAP.w, 6920), "RIVERSIDE", "band");
    addTreesAlongLine(s, river.top, 260, 58, 911);
    addTreesAlongLine(s, river.bottom, 280, 56, 913);

    // ---- 지구(동심원) ----
    addDistrict(s, "OLD TOWN", circlePoly(C.x, C.y, 620, 64), "#c9a978", { x: C.x, y: 2280 }, "구도심");
    addDistrict(s, "INNER RING", annulusPoly(C.x, C.y, 620, 1720, 0, TAU, 72), "#c8b083", { x: 7100, y: 1920 }, "상업·업무");
    addDistrict(s, "GREEN BELT", annulusPoly(C.x, C.y, 1720, 2200, 0, TAU, 72), "#8fae66", { x: 3900, y: 4650 }, "공원");
    addDistrict(s, "MIDDLE RING", annulusPoly(C.x, C.y, 2200, 3260, 0, TAU, 72), "#cdb98e", { x: 8200, y: 4400 }, "주거");
    addDistrict(s, "OUTER GARDENS", rectPoly(0, 0, 2260, 6350), "#c2b894", { x: 1100, y: 1400 }, "교외");
    addDistrict(s, "EAST GARDENS", rectPoly(9140, 0, MAP.w, 6350), "#c2b894", { x: 10400, y: 1500 }, "교외");
    addDistrict(s, "DOCKLANDS", rectPoly(0, 6620, MAP.w, MAP.h), "#a9a79e", { x: 3100, y: 7600 }, "항만·산업");

    // ---- 그린벨트 / 중심 ----
    const belt = annulusPoly(C.x, C.y, 1740, 2180, 0, TAU, 96);
    addPark(s, belt, "GREEN BELT", "belt");
    addPark(s, circlePoly(C.x, C.y, 250, 56), "CITY PLAZA", "plaza");
    addTreesInPoly(s, belt, 190, 511);

    // ---- 환상 도로 ----
    const rings = [
      { r: 560, w: 86, cls: "street" },
      { r: 900, w: 44, cls: "local" },
      { r: 1180, w: 126, cls: "avenue" },
      { r: 1480, w: 44, cls: "local" },
      { r: 1740, w: 54, cls: "local" },
      { r: 2180, w: 58, cls: "street" },
      { r: 2600, w: 126, cls: "avenue" },
      { r: 2960, w: 46, cls: "local" },
      { r: 3260, w: 96, cls: "avenue" }
    ];
    function ringRadius(base, a) {
      return base * (1 + 0.012 * Math.sin(3 * a + 0.7) + 0.008 * Math.cos(5 * a - 1.3));
    }
    for (const ring of rings) {
      const pts = [];
      for (let i = 0; i <= 96; i++) {
        const a = i / 96 * TAU;
        const r = ringRadius(ring.r, a);
        pts.push([C.x + Math.cos(a) * r, C.y + Math.sin(a) * r]);
      }
      addRoad(s, pts, ring.w, ring.cls, "RING " + Math.round(ring.r));
    }

    // ---- 방사 도로: 중심에는 큰 축 8개, 1180 밖에서 보조 8개가 추가된다 ----
    const spokes8 = [], spokes16 = [], spokeW16 = [];
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU;
      spokes8.push(a);
      const pts = [[C.x, C.y]];
      for (let r = 200; r <= 5000; r += 150) pts.push([C.x + Math.cos(a) * r, C.y + Math.sin(a) * r]);
      addRoad(s, pts, 118, "avenue", "SPOKE " + (i + 1));
    }
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) / 8 * TAU;
      const pts = [];
      for (let r = 1180; r <= 5000; r += 150) pts.push([C.x + Math.cos(a) * r, C.y + Math.sin(a) * r]);
      addRoad(s, pts, 58, "street", "SPOKE M" + (i + 1));
    }
    for (let k = 0; k < 16; k++) {
      const a = k / 16 * TAU;
      spokes16.push(a);
      spokeW16.push(k % 2 === 0 ? 118 : 58);
    }

    // ---- 외곽 연결로 / 정원도시 ----
    addRoad(s, [[200, 600], [1700, 1900], [3100, 2500]], 92, "avenue", "WEST WAY");
    addRoad(s, [[11200, 500], [9700, 1700], [8300, 2350]], 92, "avenue", "EAST WAY");
    addRoad(s, [[200, 6100], [1800, 5200], [3120, 4750]], 88, "avenue", "RIVER WEST");
    addRoad(s, [[11200, 6100], [9400, 5000], [8280, 4680]], 88, "avenue", "RIVER EAST");
    for (const x of [520, 1120, 1720]) addRoad(s, [[x, 1250], [x, 6400]], 44, "local");
    for (const y of [2400, 3300, 4200, 5100, 5900]) addRoad(s, [[0, y], [2300, y]], 42, "local");
    for (const x of [9600, 10200, 10800]) addRoad(s, [[x, 1300], [x, 6400]], 44, "local");
    for (const y of [2300, 3200, 4100, 5000, 5800]) addRoad(s, [[9100, y], [MAP.w, y]], 42, "local");

    // ---- 남쪽 부두 도로 ----
    const southArterials = [1800, 3900, 5700, 7600, 9800];
    for (const x of southArterials) addRoad(s, [[x, 6620], [x, MAP.h]], 132, "arterial");
    for (const y of [7100, 8100, 8880]) addRoad(s, [[0, y], [MAP.w, y]], 116, "street");
    for (const x of [900, 2900, 4800, 6600, 8700, 10800]) addRoad(s, [[x, 6620], [x, MAP.h]], 42, "local", "DOCK");

    // ---- 랜드마크 ----
    addSpecial(s, { type: "cathedral", name: "CATHEDRAL", rect: [C.x - 150, C.y - 360, C.x + 150, C.y - 110] });
    addSpecial(s, { type: "station", name: "GRAND STATION", rect: [6420, 3160, 7480, 3720] });
    addSpecial(s, { type: "stadium", name: "RING STADIUM", ellipse: { cx: 4520, cy: 1770, rx: 430, ry: 300 } });
    addSpecial(s, { type: "plaza", name: "MARKET HALL", rect: [4590, 4090, 5260, 4530] });
    addSpecial(s, { type: "campus", name: "UNIVERSITY", rect: [7710, 1680, 8610, 2390], tone: "university" });
    addPark(s, ellipsePoly(7470, 5320, 420, 250, 0.35), "BOTANIC GARDEN", "major");
    addTreesInPoly(s, ellipsePoly(7470, 5320, 420, 250, 0.35), 80, 521);
    addSpecial(s, { type: "yard", name: "SOUTH RAIL", rect: [1900, 8280, 3760, 8810], trackAxis: "x" });
    addSpecial(s, { type: "port", name: "WEST DOCKS", rect: [700, 6720, 3000, 7040] });
    addSpecial(s, { type: "lighthouse", name: "LIGHT", circle: { cx: 10680, cy: 6780, r: 55 } });

    // ---- 대지 ----
    // 구도심·내환·중환: 실제 링/스포크 사이 공간에만 채운다(도로 위 대지 없음)
    const ringW = rings.map(r => r.w);
    const padR = 10;
    const inner = (i) => rings[i].r * 1.025 + ringW[i] / 2 + padR;
    const outer = (i) => rings[i].r * 0.975 - ringW[i] / 2 - padR;
    const bands = [
      { r0: 290, r1: outer(0), nr: 2, na: 3, sectors: 8, district: "oldtown",
        types: [["com", 4], ["mix", 3], ["res", 1]], skip: 0.08, courtP: 0.22 },
      { r0: inner(0), r1: outer(1), nr: 2, na: 3, sectors: 8, district: "oldtown",
        types: [["com", 4], ["mix", 2], ["res", 2]], skip: 0.08, courtP: 0.24 },
      { r0: inner(1), r1: outer(2), nr: 2, na: 3, sectors: 8, district: "inner",
        types: [["com", 3], ["mix", 3], ["res", 2]], skip: 0.09 },
      { r0: inner(2), r1: outer(3), nr: 2, na: 2, sectors: 16, district: "inner",
        types: [["res", 3], ["mix", 2], ["com", 1]], skip: 0.10, courtP: 0.2 },
      { r0: inner(3), r1: outer(4), nr: 1, na: 2, sectors: 16, district: "inner",
        types: [["res", 3], ["mix", 2]], skip: 0.12, courtP: 0.18 },
      { r0: inner(5), r1: outer(6), nr: 2, na: 2, sectors: 16, district: "middle",
        types: [["res", 5], ["mix", 1], ["green", 1]], skip: 0.14, courtP: 0.12 },
      { r0: inner(6), r1: outer(7), nr: 2, na: 2, sectors: 16, district: "middle",
        types: [["res", 6], ["green", 1]], skip: 0.14, courtP: 0.08 },
      { r0: inner(7), r1: outer(8), nr: 1, na: 2, sectors: 16, district: "middle",
        types: [["res", 6], ["green", 1]], skip: 0.15, courtP: 0.06 }
    ];
    for (const band of bands) {
      const NS = band.sectors;
      for (let si = 0; si < NS; si++) {
        const a0 = spokes16[si * (16 / NS)];
        const a1raw = spokes16[((si + 1) % NS) * (16 / NS)];
        const a1 = a1raw + (si === NS - 1 ? TAU : 0);
        const wA = spokeW16[si * (16 / NS)];
        const wB = spokeW16[(((si + 1) % NS) * (16 / NS))];
        const rmid = (band.r0 + band.r1) / 2;
        const padA = (wA / 2 + 12) / rmid;
        const padB = (wB / 2 + 12) / rmid;
        const aa0 = a0 + padA, aa1 = a1 - padB;
        if (aa1 - aa0 < 0.01) continue;
        for (let ir = 0; ir < band.nr; ir++) {
          for (let ia = 0; ia < band.na; ia++) {
            const rr0 = lerp(band.r0, band.r1, ir / band.nr);
            const rr1 = lerp(band.r0, band.r1, (ir + 1) / band.nr);
            const b0 = lerp(aa0, aa1, ia / band.na);
            const b1 = lerp(aa0, aa1, (ia + 1) / band.na);
            if (rndSkip(mulberry32(9000 + si * 71 + ir * 17 + ia * 5 + band.r0), band.skip)) continue;
            const poly = [];
            for (let k = 0; k <= 3; k++) {
              const a = lerp(b0, b1, k / 3);
              poly.push([C.x + Math.cos(a) * rr1, C.y + Math.sin(a) * rr1]);
            }
            for (let k = 3; k >= 0; k--) {
              const a = lerp(b0, b1, k / 3);
              poly.push([C.x + Math.cos(a) * rr0, C.y + Math.sin(a) * rr0]);
            }
            const shrunk = insetPoly(poly, 0.05);
            if (footprintBlocked(s, shrunk, 6)) continue;
            addLot(s, shrunk, pick(mulberry32(10000 + si * 97 + ir * 31 + ia * 13), band.types), {
              court: mulberry32(11000 + si * 53 + ir * 19 + ia * 7)() < band.courtP,
              district: band.district
            });
          }
        }
      }
    }

    // 외곽 정원도시
    addGridLots(s, { x0: 0, y0: 1200, x1: 2240, y1: 6350 }, {
      seed: 605, cw: 190, ch: 140, types: [["res", 5], ["green", 2], ["mix", 1]],
      district: "outer", courtP: 0.06, skipP: 0.1
    });
    addGridLots(s, { x0: 9160, y0: 1200, x1: MAP.w, y1: 6350 }, {
      seed: 606, cw: 190, ch: 140, types: [["res", 5], ["green", 2], ["mix", 1]],
      district: "east", courtP: 0.06, skipP: 0.1
    });
    addGridLots(s, { x0: 0, y0: 0, x1: 2260, y1: 1150 }, {
      seed: 607, cw: 230, ch: 170, types: [["res", 3], ["green", 3]], district: "outer", skipP: 0.2
    });
    addGridLots(s, { x0: 9140, y0: 0, x1: MAP.w, y1: 1150 }, {
      seed: 608, cw: 230, ch: 170, types: [["res", 3], ["green", 3]], district: "east", skipP: 0.2
    });
    // 방사형 시가지 밖의 네 모서리 공백 — 낮은 밀도의 정원도시로 채운다
    addGridLots(s, { x0: 2240, y0: 0, x1: 9160, y1: 6350 }, {
      seed: 610, cw: 236, ch: 176, types: [["res", 5], ["green", 2]],
      district: "outer", courtP: 0.04, skipP: 0.18,
      accept: (x, y) => Math.hypot(x - C.x, y - C.y) > 3400
    });

    // 남쪽 항만 대지
    for (const y of [[6650, 7060], [7140, 8060], [8140, 8840]]) {
      addGridLots(s, { x0: 0, y0: y[0], x1: MAP.w, y1: y[1] }, {
        seed: 609 + y[0], cw: 220, ch: 152, types: [["ind", 6], ["com", 1], ["green", 1]],
        district: "dock", courtP: 0.04, skipP: 0.03
      });
    }

    // ---- 다리 (방사 축을 따라 비스듬히) ----
    const bridgeSpokes = [3, 4, 5]; // 67.5°, 90°, 112.5° 부근
    const bridgeTypes = ["arch", "suspension", "truss"];
    bridgeSpokes.forEach((si, i) => {
      const a = si / 16 * TAU;
      const span = spanThroughWater(river.poly, C.x, C.y, a, 6000);
      if (span) s.bridges.push({
        x0: span.x0, y0: span.y0, x1: span.x1, y1: span.y1,
        w: 126, type: bridgeTypes[i], name: ["OLD BRIDGE", "GRAND BRIDGE", "EAST BRIDGE"][i]
      });
    });

    // ---- 부두 ----
    for (const x of [1300, 2300, 3300, 4700, 6000, 6900, 8000, 9200, 10300]) {
      const p = riverPointAtX(river, x);
      const len = 210 + (x % 5) * 32, wid = 92 + (x % 3) * 14;
      s.piers.push({ x0: x, y0: p.bottom[1] + 16, x1: x, y1: p.bottom[1] - len, w: wid, kind: "south" });
    }
    for (const x of [2600, 4900, 7200, 9400]) {
      const p = riverPointAtX(river, x);
      const len = 180 + (x % 4) * 28, wid = 84;
      s.piers.push({ x0: x, y0: p.top[1] - 16, x1: x, y1: p.top[1] + len, w: wid, kind: "north" });
    }

    // ---- 라벨 ----
    addLabel(s, C.x, C.y + 330, "CITY PLAZA", "landmark");
    addLabel(s, C.x, C.y - 300, "CATHEDRAL", "landmark", 8);
    addLabel(s, 6950, 3930, "GRAND STATION", "landmark", 9);
    addLabel(s, 4520, 1370, "RING STADIUM", "landmark", 9);
    addLabel(s, 9000, 6050, "THE RIVER", "water");
    addLabel(s, 1160, 2920, "WEST GARDENS", "minor", 8);
    addLabel(s, 10280, 2900, "EAST GARDENS", "minor", 8);
    addLabel(s, 7480, 5280, "BOTANIC", "minor", 8);

    return finalize(s);
  }

  // ===========================================================================
  // C안 — BAY & TERRACE
  // ===========================================================================
  function buildC() {
    const s = makeScheme({
      id: "C",
      name: "BAY & TERRACE",
      nameKo: "해안 + 구릉",
      style: "유기적 해안·지형 도시",
      tagline: "만(灣)과 크릭, 구릉 등고선이 도시 형태를 결정한다. 가장 개성 강한 안.",
      idea: "동남쪽 큰 만이 바다를 만들고, 북서쪽 구릉은 등고선 도로와 막다른길로 이어진다. 중앙의 옛 격자 도심, 크릭을 따라가는 그린웨이, 만을 따라 늘어선 부두가 한 지도에서 대비된다.",
      pros: [
        "지형이 곧 지구 경계라서 지도가 가장 기억에 남음",
        "블록 형태가 다양해 건물 배치가 단조롭지 않음",
        "해안·구릉·평지가 한 판에 공존해 스토리 장소가 풍부"
      ],
      cons: [
        "길찾기·경사·시야 구현이 세 안 중 가장 어렵다",
        "곡선 도로가 많아 미니맵·차량 동선 가독성 관리가 필요"
      ],
      palette: {
        ground: "#c6c8bb", sidewalk: "#d9dacd", asphalt: "#93978f", line: "rgba(250,250,240,.6)",
        park: "#94b372", parkLight: "#aec98a", water: "#2f7189", waterDeep: "#1d5168",
        res: "#d6d1c0", com: "#c8c5b7", mix: "#d0ccbd", ind: "#b4bbb9", civic: "#b7cabf", green: "#a6c07a",
        edge: "rgba(70,78,70,.35)", label: "#333d3a"
      }
    });

    // ---- 만(灣) + 크릭 ----
    const coast = [
      [12000, 4560], [11200, 4720], [10650, 5060], [10280, 5530], [10020, 6010],
      [9680, 6460], [9320, 6870], [8970, 7210], [8620, 7560], [8280, 7910],
      [8040, 8290], [7770, 8660], [7440, 9040]
    ];
    const bayPoly = coast.concat([[12000, 9040]]);
    addWater(s, bayPoly, "bay", "THE BAY");

    const creek = [
      [520, 640], [1180, 1520], [1840, 2440], [2260, 3320], [2380, 3980],
      [2700, 4660], [3260, 5230], [3980, 5640], [4720, 5900], [5520, 6160],
      [6280, 6460], [7000, 6810], [7640, 7210], [8120, 7520]
    ];
    const creekSmooth = smoothLine(creek, 9);
    addWaterLine(s, creekSmooth, 64, "CREEK");
    addParkLine(s, smoothLine(creek, 9), 300, "CREEK GREENWAY");
    addTreesAlongLine(s, creekSmooth, 240, 120, 701);
    // 마리나 정박지 — 크릭 끝과 만 사이의 작은 물골
    addWater(s, rectPoly(7440, 6740, 8520, 7420), "basin", "MARINA BASIN");
    addWaterLine(s, [[8120, 7420], [8120, 7580]], 90, "MARINA CHANNEL");

    // ---- 지구 ----
    addDistrict(s, "NORTH COMMONS", rectPoly(0, 0, MAP.w, 2380), "#c4bf98", { x: 3900, y: 900 }, "주거·공원");
    addDistrict(s, "TERRACE HILLS", rectPoly(0, 2380, 3220, 6200), "#b9b389", { x: 1380, y: 3120 }, "구릉 주거");
    addDistrict(s, "OLD GRID", rectPoly(3220, 2380, 7040, 5920), "#c8ad7d", { x: 5050, y: 4560 }, "옛 도심");
    addDistrict(s, "EASTSIDE", rectPoly(7040, 2380, MAP.w, 6100), "#c4b996", { x: 8850, y: 3800 }, "상업·주거");
    addDistrict(s, "SOUTH MEADOWS", rectPoly(0, 6200, 6600, MAP.h), "#c7c39b", { x: 2500, y: 7900 }, "저밀도·공원");
    addDistrict(s, "BAYFRONT", rectPoly(6600, 5920, MAP.w, MAP.h), "#a9aea7", { x: 7150, y: 8400 }, "항만·부두");

    // ---- 북쪽 / 도심 도로 ----
    const NP = { x0: 3600, y0: 640, x1: 5600, y1: 1900 };
    for (const x of [900, 2000, 3100, 4200, 5300, 6400]) {
      if (x > NP.x0 + 50 && x < NP.x1 - 50) {
        addRoad(s, [[x, 0], [x, NP.y0]], 78, "street");
        addRoad(s, [[x, NP.y1], [x, 2380]], 78, "street");
      } else {
        addRoad(s, [[x, 0], [x, 2380]], 78, "street");
      }
    }
    for (const y of [650, 1350]) {
      addRoad(s, [[0, y], [NP.x0, y]], 74, "street");
      addRoad(s, [[NP.x1, y], [MAP.w, y]], 74, "street");
    }
    addRoad(s, [[0, 2050], [MAP.w, 2050]], 74, "street");
    addRoad(s, [[0, 2320], [MAP.w, 2320]], 118, "avenue", "NORTH PARKWAY");
    addRoad(s, [[2200, 0], [3250, 2300], [4300, 3900]], 104, "avenue", "GRAND PARADE");
    addRoad(s, [[9000, 0], [8200, 2300], [7100, 3800]], 96, "avenue", "EAST RIDGE");

    // 옛 격자 도심
    const GX = [3220, 3880, 4540, 5200, 5860, 6520, 7040];
    const GY = [2380, 2860, 3340, 3880, 4420, 4960, 5480, 5920];
    for (let i = 1; i < GX.length - 1; i++) addRoad(s, [[GX[i], 2380], [GX[i], 5920]], i % 2 ? 48 : 72, i % 2 ? "local" : "street");
    for (let i = 1; i < GY.length - 1; i++) addRoad(s, [[3220, GY[i]], [7040, GY[i]]], i % 2 ? 46 : 70, i % 2 ? "local" : "street");
    addRoad(s, [[3220, 5920], [7040, 5920]], 128, "arterial", "HARBOR BLVD");
    addRoad(s, [[7040, 2380], [7040, 5920]], 120, "arterial", "EAST BLVD");
    addRoad(s, [[3220, 2380], [3220, 5920]], 112, "arterial", "WEST BLVD");
    addRoad(s, [[2500, 2100], [4000, 3160], [5400, 4480], [7040, 5240]], 108, "avenue", "PALACE ST");

    // 구릉 등고선 도로 (타원 고리)
    const H = { x: 1050, y: 3360 };
    function contour(rx, ry, w, cls) {
      const pts = [];
      for (let i = 0; i <= 72; i++) {
        const a = i / 72 * TAU;
        pts.push([H.x + Math.cos(a) * rx, H.y + Math.sin(a) * ry]);
      }
      return addRoad(s, pts, w, cls);
    }
    const c1 = contour(470, 360, 46, "local");
    const c2 = contour(800, 620, 52, "street");
    const c3 = contour(1140, 890, 58, "street");
    const c4 = contour(1500, 1180, 64, "street");
    const c5 = contour(1860, 1440, 72, "avenue");
    const c6 = contour(2180, 1700, 58, "street");
    // 구릉 방사 연결로
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU + 0.18;
      const p0 = [H.x + Math.cos(a) * 380, H.y + Math.sin(a) * 380];
      const p1 = [H.x + Math.cos(a) * 2300, H.y + Math.sin(a) * 1860];
      if (i % 2 === 0) addRoad(s, [p0, p1], 54, "street");
    }
    // 막다른길(컬데삭) 5곳
    addCuldesac(s, 2260, 2160, -0.5, 260, 711);
    addCuldesac(s, 2920, 2960, 0.2, 240, 712);
    addCuldesac(s, 560, 4740, 0.7, 240, 713);
    addCuldesac(s, 1980, 5520, -0.2, 260, 714);
    addCuldesac(s, 2680, 6000, -0.9, 220, 715);

    // 해안 도로 (육지 쪽으로 260 오프셋)
    const coastRoad = offsetPolyline(coast, 270, 1);
    addRoad(s, coastRoad, 118, "avenue", "BAY ROAD");
    // 해안선과 평행한 보조 도로
    const coastRoad2 = offsetPolyline(coast, 620, 1);
    addRoad(s, coastRoad2, 52, "street");

    // 만 북쪽/동쪽 도로
    for (const x of [7600, 8400, 9200, 10000, 10800]) {
      addRoad(s, [[x, 2380], [x, 6200]], 46, "local");
    }
    for (const y of [2700, 3400, 4100, 4800, 5500]) {
      addRoad(s, [[7040, y], [MAP.w, y]], 46, "local");
    }

    // 남서쪽 저밀도 지구 — 만 안쪽의 큰 공백을 채운다
    const SMP = { cx: 4750, cy: 8070, rx: 1120, ry: 430 };
    for (const y of [6650, 7350, 8750]) {
      addRoad(s, [[0, y], [7100, y]], y === 6650 ? 84 : 68, "street");
    }
    addRoad(s, [[0, 8050], [SMP.cx - SMP.rx + 20, 8050]], 68, "street");
    addRoad(s, [[SMP.cx + SMP.rx - 20, 8050], [7100, 8050]], 68, "street");
    for (const x of [700, 1600, 2500, 3400, 4300, 5200, 6100]) {
      if (x === 4300 || x === 5200) {
        addRoad(s, [[x, 6250], [x, SMP.cy - SMP.ry + 20]], 62, "street");
        addRoad(s, [[x, SMP.cy + SMP.ry - 20], [x, MAP.h]], 62, "street");
      } else {
        addRoad(s, [[x, 6250], [x, MAP.h]], 62, "street");
      }
    }
    // 공원을 감싸는 순환로 — 남서쪽 격자에 유일한 곡선 리듬
    addRoad(s, ellipsePoly(SMP.cx, SMP.cy, SMP.rx + 90, SMP.ry + 80, -0.08, 72), 48, "local");
    addRoad(s, [[0, 6250], [6900, 6250]], 90, "avenue", "SOUTH CROSSWAY");

    // ---- 랜드마크 ----
    addPark(s, ellipsePoly(H.x, H.y, 420, 310, 0, 0), "HILLTOP PARK", "major");
    addPark(s, rectPoly(3600, 640, 5600, 1900), "NORTH PARK", "major");
    addPark(s, ellipsePoly(4750, 8070, 1120, 430, -0.08), "SOUTH MEADOWS PARK", "major");
    addPark(s, ellipsePoly(2300, 8620, 360, 190, 0.15), "WEST GREEN", "square");
    addPark(s, rectPoly(2650, 6720, 3320, 7280), "MEADOW SQ", "square");
    addPark(s, rectPoly(8480, 2780, 9120, 3320), "EAST SQUARE", "square");
    addPark(s, rectPoly(9280, 4180, 9920, 4720), "EAST GREEN", "square");
    addPark(s, rectPoly(5960, 4500, 6420, 4880), "OLD TOWN SQ", "square");
    addPark(s, rectPoly(7600, 800, 8200, 1300), "NORTH SQ", "square");
    addTreesInPoly(s, ellipsePoly(H.x, H.y, 420, 310, 0, 0), 80, 721);
    addTreesInPoly(s, rectPoly(3600, 640, 5600, 1900), 150, 722);
    addTreesInPoly(s, ellipsePoly(4750, 8070, 1120, 430, -0.08), 170, 723);
    addTreesInPoly(s, ellipsePoly(2300, 8620, 360, 190, 0.15), 28, 724);
    addTreesInPoly(s, rectPoly(2650, 6720, 3320, 7280), 14, 725);
    addTreesInPoly(s, rectPoly(8480, 2780, 9120, 3320), 16, 726);
    addTreesInPoly(s, rectPoly(9280, 4180, 9920, 4720), 16, 727);
    addTreesInPoly(s, rectPoly(5960, 4500, 6420, 4880), 12, 728);
    addTreesInPoly(s, rectPoly(7600, 800, 8200, 1300), 12, 729);
    addSpecial(s, { type: "stadium", name: "BAY ARENA", ellipse: { cx: 4800, cy: 5480, rx: 380, ry: 260 } });
    addSpecial(s, { type: "station", name: "CENTRAL STATION", rect: [4540, 2860, 5740, 3340] });
    addSpecial(s, { type: "campus", name: "CITY COLLEGE", rect: [3400, 5000, 4300, 5620], tone: "university" });
    addSpecial(s, { type: "port", name: "BAY PORT", rect: [8900, 6120, 10060, 6740] });
    addSpecial(s, { type: "marina", name: "MARINA", rect: [7500, 6800, 8460, 7360] });
    addSpecial(s, { type: "lighthouse", name: "LIGHT", circle: { cx: 9860, cy: 6640, r: 50 } });
    // 만의 섬 2개
    addSpecial(s, {
      type: "island", name: "GULL ISLAND",
      ellipse: { cx: 9420, cy: 7440, rx: 330, ry: 175 }, rot: -0.35, villas: 7
    });
    addSpecial(s, {
      type: "island", name: "FORT ISLAND",
      ellipse: { cx: 8520, cy: 8180, rx: 235, ry: 135 }, rot: 0.2, villas: 4
    });

    // ---- 대지 ----
    // 북쪽 주거
    addGridLots(s, { x0: 0, y0: 0, x1: MAP.w, y1: 2300 }, {
      seed: 801, cw: 168, ch: 120, types: [["res", 5], ["green", 2], ["mix", 1]],
      district: "north", courtP: 0.1, skipP: 0.1
    });
    // 구릉: 등고선을 따라 회전 배치
    for (const road of [c2, c3, c4, c5, c6]) {
      addLotsAlongRoad(s, road, {
        seed: 802 + road.w, spacing: 160, depth: 102, width: 118,
        types: [["res", 6], ["green", 1]], district: "hill", courtP: 0.08, tone: 0.04
      });
    }
    // 구릉 내부 보조 필지
    addGridLots(s, { x0: 80, y0: 3960, x1: 3120, y1: 6180 }, {
      seed: 803, cw: 190, ch: 140, types: [["res", 6], ["green", 1]],
      district: "hill", skipP: 0.16, courtP: 0.02, pad: 20
    });
    // 옛 격자 도심
    addGridLots(s, { x0: 3240, y0: 2400, x1: 7020, y1: 5900 }, {
      seed: 804, cw: 104, ch: 78, types: [["com", 4], ["mix", 3], ["res", 2]],
      district: "grid", courtP: 0.14, tone: 0.05
    });
    // 동쪽 지구
    addGridLots(s, { x0: 7060, y0: 2380, x1: MAP.w, y1: 6150 }, {
      seed: 805, cw: 128, ch: 94, types: [["com", 3], ["mix", 3], ["res", 3], ["green", 1]],
      district: "east", courtP: 0.1
    });
    // 해안 산업지구 — 해안 도로 안쪽
    addLotsAlongRoad(s, { pts: coastRoad, w: 118 }, {
      seed: 806, spacing: 210, depth: 160, width: 165,
      types: [["ind", 6], ["com", 1]], district: "bay", courtP: 0.02, rows: 2, sidewalk: 24
    });
    // 항만/창고 블록
    addGridLots(s, { x0: 6060, y0: 5960, x1: 8780, y1: 7420 }, {
      seed: 807, cw: 230, ch: 160, types: [["ind", 6], ["com", 2]],
      district: "bay", skipP: 0.04, courtP: 0.02
    });
    // 남서쪽 저밀도 주거
    addGridLots(s, { x0: 0, y0: 6280, x1: 6720, y1: MAP.h }, {
      seed: 808, cw: 184, ch: 142, types: [["res", 6], ["green", 2], ["mix", 1]],
      district: "meadow", courtP: 0.05, skipP: 0.12
    });

    // ---- 부두 ----
    for (let i = 2; i < coast.length - 2; i += 2) {
      const a = coast[i], b = coast[i + 1];
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy) || 1;
      // 만(수면) 쪽 법선
      const nx = dy / len, ny = -dx / len;
      const plen = 190 + (i % 3) * 60, pw = 90 + (i % 2) * 24;
      s.piers.push({
        x0: a[0], y0: a[1],
        x1: a[0] + nx * plen, y1: a[1] + ny * plen,
        w: pw, kind: "bay"
      });
    }
    // 크릭을 가로지르는 작은 다리 4개
    for (const pos of [0.18, 0.38, 0.58, 0.78]) {
      const idx = Math.floor(pos * (creekSmooth.length - 1));
      const a = creekSmooth[idx], b = creekSmooth[Math.min(creekSmooth.length - 1, idx + 1)];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
      const nx = Math.cos(ang + Math.PI / 2), ny = Math.sin(ang + Math.PI / 2);
      s.bridges.push({
        x0: a[0] - nx * 130, y0: a[1] - ny * 130,
        x1: a[0] + nx * 130, y1: a[1] + ny * 130,
        w: 66, type: "foot", name: "CREEK BRIDGE"
      });
    }

    // ---- 라벨 ----
    addLabel(s, H.x, H.y - 430, "HILLTOP", "minor", 8);
    addLabel(s, 4600, 1260, "NORTH PARK", "landmark", 9);
    addLabel(s, 5000, 3670, "CENTRAL STATION", "landmark", 9);
    addLabel(s, 4800, 5120, "BAY ARENA", "landmark", 9);
    addLabel(s, 4750, 8070, "SOUTH MEADOWS PARK", "landmark", 9);
    addLabel(s, 9500, 6400, "BAY PORT", "landmark", 9);
    addLabel(s, 7980, 7040, "MARINA", "landmark", 8);
    addLabel(s, 9420, 7450, "GULL I.", "minor", 7);
    addLabel(s, 8520, 8190, "FORT I.", "minor", 7);
    addLabel(s, 9700, 8250, "THE BAY", "water");

    return finalize(s);
  }

  // ===========================================================================
  // A2 — A 기반 2/3 재설계 (기본안)
  // ===========================================================================
  function buildA2() {
    const M = { w: 7600, h: 6000 };
    const s = makeScheme({
      id: "A2",
      name: "GRID & WATER 2/3",
      nameKo: "A 기반 2/3 재설계",
      style: "지구별 격자 변주 + 가든 교외 + 광장·원형교차로",
      tagline: "북쪽 양옆 동네는 도로를 넓고 성기게, 빈 블록은 광장·랜드마크로 채운 안.",
      idea: "업타운과 이스트엔드는 가로 간격을 크게 벌리고 도로 폭을 넓혀 여유 있는 블록으로 바꿨다. 업타운에는 오페라하우스·웨스트병원·업타운 그린/마켓을, 이스트엔드에는 스포츠 아카데미·전시장·트레이닝 그라운드·이스트 마켓을 넣어 빈 블록을 채운다. 반복되던 대형 광장은 하버 마켓(시장 홀)·페리 터미널(터미널 건물)·트레이닝 그라운드로 분화했고, 박물관·시청·오페라·도서관은 서로 다른 건물 타입으로 나눴다. 미드타운은 4,400 대로에서 격자가 반 블록 어긋나고, 공원은 북/남 테두리 도로로 감싼다. 대각선은 북쪽에 없다.",
      pros: [
        "양옆 동네의 도로 간격을 넓혀 답답함을 덜고 블록을 크게 읽힘",
        "빈 블록을 오페라·병원·전시장·시장·운동장으로 채워 목적지가 생김",
        "반복되던 대형 광장을 시장 홀·터미널·트레이닝 그라운드로 분화",
        "박물관·시청·오페라·도서관·해양박물관을 서로 다른 건물 타입으로 구분",
        "비-다리 도로는 강변도로에서 끝나고, 보행 전용 다리는 제거",
        "북쪽 3개 지구의 격자 위상·밀도·가로 폭이 뚜렷이 다름",
        "대각선 없이 커브·원형·격자 전환만으로 변화를 만듦",
        "원형교차로 7곳과 랜드마크로 남쪽·동쪽의 썰렁함도 해소"
      ],
      cons: [
        "지구 경계에서 가로가 어긋나 T자 교차가 많음(의도된 변화)",
        "넓어진 블록과 위상 차이로 차량 AI 경로 예측이 조금 어려움"
      ],
      palette: {
        ground: "#cbc6b7", sidewalk: "#dcd7ca", asphalt: "#96938a", line: "rgba(250,247,238,.62)",
        park: "#9bbb70", parkLight: "#b3cf89", water: "#377a90", waterDeep: "#22566b",
        res: "#d9d0bf", com: "#cbc3b3", mix: "#d2c9b8", ind: "#b9bcc0", civic: "#b7cdbc", green: "#a9c37c",
        edge: "rgba(78,74,64,.35)", label: "#3c3a33"
      },
      map: M
    });

    const AV = [500, 1150, 1800, 2450, 3100, 3750, 4400, 5050, 5700, 6350, 7000];
    const PK = { x0: 1850, y0: 900, x1: 3100, y1: 3450 };
    const EP = { x0: 6450, y0: 2700, x1: 6950, y1: 3350 };
    const UNI = { x0: 550, y0: 500, x1: 1700, y1: 1200 };
    // 업타운: 세 개의 위상이 다른 격자가 이어붙는 구도 (성기고 넓은 도로)
    const UPT_A = [300, 680, 1060, 1440, 1820, 2200, 2580, 2960, 3340];
    const UPT_B = [490, 870, 1250, 1630, 2010, 2390, 2770, 3150];
    const UPT_C = [400, 780, 1160, 1540, 1920, 2300, 2680, 3060, 3440];
    // 미드타운: 4,400 대로를 경계로 동쪽 격자가 반 블록 어긋난다
    const MID_W_ST = [400, 760, 1120, 1480, 1840, 2200, 2560, 2920, 3280];
    const MID_E_ST = [580, 940, 1300, 1660, 2020, 2380, 2740, 3100, 3460];
    // 이스트엔드: 더 성기고 넓은 가로
    const EAST_ST = [600, 1200, 1800, 2400, 3000, 3350];

    // ---- 강 ----
    const river = buildRiver([
      { x: -500, y: 4080, w: 280 }, { x: 500, y: 4040, w: 300 },
      { x: 1400, y: 4010, w: 320 }, { x: 2300, y: 3990, w: 330 },
      { x: 3200, y: 4010, w: 320 }, { x: 4100, y: 4060, w: 300 },
      { x: 5000, y: 4100, w: 310 }, { x: 5900, y: 4090, w: 330 },
      { x: 6800, y: 4050, w: 330 }, { x: 8100, y: 4040, w: 300 }
    ]);
    addWater(s, river.poly, "river", "EAST RIVER");
    addPark(s, rectPoly(0, 3580, M.w, 4260), "RIVERSIDE PARK", "band");
    addTreesAlongLine(s, river.top, 150, 42, 311);
    addTreesAlongLine(s, river.bottom, 170, 40, 313);

    // ---- 북쪽: 지구마다 다른 격자 ----
    // 강변 산책로 — 모든 비-다리 도로는 여기서 끝난다.
    const northDrive = [];
    for (let i = 0; i < river.samples.length; i += 6) {
      const sp = river.samples[i];
      northDrive.push([sp.top[0], sp.top[1] - 34]);
    }
    addRoad(s, northDrive, 54, "avenue", "RIVERSIDE DRIVE");

    // 대로: 다리와 이어지는 5개만 강까지, 나머지는 강변도로에서 끝.
    const BRIDGE_X = new Set([1150, 2450, 3750, 5050, 6350]);
    for (const x of AV) {
      const p = riverPointAtX(river, x);
      const yEnd = BRIDGE_X.has(x) ? p.top[1] + 6 : p.top[1] - 34;
      if (x > PK.x0 + 50 && x < PK.x1 - 50) {
        addRoad(s, [[x, 0], [x, PK.y0]], 100, "avenue");
        addRoad(s, [[x, PK.y1], [x, yEnd]], 100, "avenue");
      } else addRoad(s, [[x, 0], [x, yEnd]], 100, "avenue");
    }

    // 1) UPTOWN — 위상이 다른 세 세밀 격자 + 대학 슈퍼블록 + 작은 크레센트
    function addUptownStreet(x0, x1, y) {
      const segs = [];
      if (y > UNI.y0 + 20 && y < UNI.y1 - 20) {
        if (x0 < UNI.x0) segs.push([x0, Math.min(x1, UNI.x0)]);
        if (x1 > UNI.x1) segs.push([Math.max(x0, UNI.x1), x1]);
      } else segs.push([x0, x1]);
      for (const [a, b] of segs) {
        if (b - a > 20) addRoad(s, [[a, y], [b, y]], 62, "street");
      }
    }
    for (const x of [825, 1412]) {
      addRoad(s, [[x, 0], [x, UNI.y0]], 52, "local");
      addRoad(s, [[x, UNI.y1], [x, 3580]], 52, "local");
    }
    const UPT_COLS = [
      { x0: 0, x1: 825, ys: UPT_A },
      { x0: 825, x1: 1412, ys: UPT_B },
      { x0: 1412, x1: 1800, ys: UPT_C }
    ];
    for (const col of UPT_COLS) {
      for (const y of col.ys) addUptownStreet(col.x0, col.x1, y);
    }
    addRoad(s, [[250, 1060], [425, 970], [600, 1060]], 36, "local", "UPTOWN CRESCENT");
    addRoad(s, [[950, 2010], [1125, 1920], [1300, 2010]], 36, "local", "HARLEM CRESCENT");

    // 2) PARK BAND — 공원 위/아래 테두리 + 성긴 연결
    addRoad(s, [[1800, 900], [3100, 900]], 56, "street", "PARK NORTH");
    addRoad(s, [[1800, 3460], [4400, 3460]], 56, "street", "PARK SOUTH");
    for (const y of [300, 600]) addRoad(s, [[1800, y], [3100, y]], 46, "street");
    for (const y of [1240, 2080, 2920]) addRoad(s, [[PK.x0, y], [PK.x1, y]], 24, "local");

    // 3) MIDTOWN — 4,400 대로를 경계로 동쪽 격자가 반 블록 어긋난다
    for (const y of MID_W_ST) addRoad(s, [[3100, y], [4400, y]], 64, "street");
    for (const y of MID_E_ST) addRoad(s, [[4400, y], [5700, y]], 64, "street");

    // 4) EAST END — 성긴 격자 + 스타디움 동심원/크레센트 + 스타디움 광장
    for (const y of EAST_ST) {
      if (y > EP.y0 + 30 && y < EP.y1 - 30) {
        addRoad(s, [[5700, y], [EP.x0, y]], 52, "street");
        addRoad(s, [[EP.x1, y], [7600, y]], 52, "street");
      } else addRoad(s, [[5700, y], [7600, y]], 70, "street");
    }
    addRoad(s, ellipsePoly(6020, 1620, 360, 300, 0, 64), 48, "street", "STADIUM CIRCUS");
    {
      const pts = [];
      for (let i = 0; i <= 48; i++) {
        const a = lerp(Math.PI / 6, Math.PI * 1.4, i / 48);
        pts.push([6020 + Math.cos(a) * 520, 1620 + Math.sin(a) * 440]);
      }
      addRoad(s, pts, 48, "street", "STADIUM CRESCENT");
      addRoad(s, [[6350, 1840], [6470, 1840]], 40, "local", "CRESCENT LINK E");
      addRoad(s, [[5700, 1202], [5859, 1202]], 40, "local", "CRESCENT LINK W");
    }

    // ---- 원형교차로 ----
    s.roundabouts.push(
      { x: 3100, y: 3450, r: 120, park: true }, // 콜럼버스 서클
      { x: 1150, y: 2360, r: 58 },              // 웨스트 엔드
      { x: 3750, y: 4650, r: 88 },              // 사우스 센트럴
      { x: 5590, y: 5250, r: 88 },              // 플랫부시
      { x: 6350, y: 4650, r: 78 },              // 포트 게이트
      { x: 1150, y: 4650, r: 70 },              // 웨스트 게이트(가든 입구)
      { x: 4400, y: 1840, r: 110 }              // 미드타운 격자 전환점
    );

    // ---- 지구 ----
    addDistrict(s, "UPTOWN", rectPoly(0, 0, 1850, 3580), "#c7b37e", { x: 820, y: 230 }, "세밀 주거·대학");
    addDistrict(s, "CENTRAL PARK", rectPoly(PK.x0, PK.y0, PK.x1, PK.y1), "#8db063", null, "공원");
    addDistrict(s, "MIDTOWN", rectPoly(3100, 0, 5700, 3580), "#c3a97b", { x: 4350, y: 3050 }, "성긴 업무 블록");
    addDistrict(s, "EAST END", rectPoly(5700, 0, M.w, 3580), "#bfa97a", { x: 6900, y: 2250 }, "스타디움·성당");
    addDistrict(s, "RIVERSIDE", rectPoly(0, 3580, M.w, 4260), "#9db673", null, "수변");
    addDistrict(s, "WEST END", rectPoly(0, 4260, 2450, M.h), "#c7b98a", { x: 780, y: 5050 }, "주거·공원");
    addDistrict(s, "SOUTH DOWNTOWN", rectPoly(2450, 4260, 6350, M.h), "#c8b17c", { x: 3350, y: 4930 }, "다운타운");
    addDistrict(s, "HARBOR DISTRICT", rectPoly(6350, 4260, M.w, M.h), "#a8a9a4", { x: 6600, y: 5300 }, "항만·철도");

    // ---- 북쪽 랜드마크 ----
    const centralPark = addPark(s, rectPoly(PK.x0, PK.y0, PK.x1, PK.y1), "CENTRAL PARK", "major");
    addWater(s, ellipsePoly(2300, 1350, 220, 138, -0.18), "lake", "RESERVOIR");
    addWater(s, ellipsePoly(2650, 3020, 150, 88, 0.25), "lake", "THE POND");
    addTreesInPoly(s, centralPark.poly, 135, 401);
    addPark(s, rectPoly(3800, 2250, 4350, 2450), "BRYANT PARK", "square");
    addPark(s, rectPoly(3150, 2600, 3700, 2800), "MADISON SQ", "square");
    addPark(s, rectPoly(3150, 2950, 3700, 3150), "UNION SQ", "square");
    addPark(s, rectPoly(1450, 2100, 1750, 2280), "WEST SQ", "square");
    addPark(s, rectPoly(250, 1120, 600, 1400), "UPTOWN SQ", "square");
    addPark(s, rectPoly(950, 2130, 1300, 2320), "HARLEM SQ", "square");
    const eastPark = addPark(s, rectPoly(6450, 2700, 6950, 3350), "EAST PARK", "major");
    addWater(s, ellipsePoly(6700, 3040, 160, 100, 0.2), "lake", "EAST POND");
    addTreesInPoly(s, eastPark.poly, 40, 402);
    addTreesInPoly(s, rectPoly(1450, 2100, 1750, 2280), 8, 403);
    addTreesInPoly(s, rectPoly(250, 1120, 600, 1400), 8, 404);
    addTreesInPoly(s, rectPoly(950, 2130, 1300, 2320), 8, 405);

    addSpecial(s, { type: "campus", name: "UNIVERSITY", rect: [550, 500, 1700, 1200], tone: "university" });
    addSpecial(s, { type: "campus", name: "MEDICAL CENTER", rect: [4550, 500, 5600, 1200], tone: "medical" });
    addSpecial(s, { type: "stadium", name: "STADIUM", ellipse: { cx: 6020, cy: 1620, rx: 240, ry: 190 } });
    addSpecial(s, { type: "plaza", name: "STADIUM PLAZA", rect: [5900, 2140, 6160, 2330] });
    addSpecial(s, { type: "cathedral", name: "CATHEDRAL", rect: [6420, 980, 6920, 1300] });
    addSpecial(s, { type: "campus", name: "SPORTS ACADEMY", rect: [6420, 1360, 6920, 1760], tone: "culture" });
    addSpecial(s, { type: "campus", name: "EXHIBITION HALL", rect: [7050, 1240, 7480, 1580], tone: "culture" });
    addPark(s, rectPoly(7050, 1850, 7480, 2250), "TRAINING GROUND", "square");
    addTreesInPoly(s, rectPoly(7050, 1850, 7480, 2250), 14, 408);
    addSpecial(s, { type: "plaza", name: "EAST MARKET", rect: [7050, 2450, 7480, 2800], tone: "market" });
    addSpecial(s, { type: "museum", name: "MUSEUM", rect: [3150, 1540, 3700, 1780] });
    addSpecial(s, { type: "station", name: "GRAND STATION", rect: [5100, 2100, 5650, 2600] });
    addSpecial(s, { type: "cityhall", name: "CITY HALL", rect: [4450, 2060, 4850, 2350] });
    addSpecial(s, { type: "campus", name: "CULTURAL CTR", rect: [550, 2700, 1100, 3150], tone: "culture" });
    addSpecial(s, { type: "plaza", name: "WEST MARKET", rect: [1200, 2700, 1750, 3150], tone: "market" });
    addSpecial(s, { type: "opera", name: "OPERA HOUSE", rect: [900, 1300, 1400, 1620] });
    addSpecial(s, { type: "campus", name: "WEST HOSPITAL", rect: [1450, 1560, 1780, 1900], tone: "medical" });
    addSpecial(s, { type: "plaza", name: "OPERA PLAZA", rect: [950, 1720, 1350, 1900], tone: "statue" });
    addSpecial(s, { type: "plaza", name: "UPTOWN MARKET", rect: [150, 1840, 500, 2140], tone: "market" });
    addPark(s, rectPoly(100, 1450, 480, 1700), "UPTOWN GREEN", "square");
    addTreesInPoly(s, rectPoly(100, 1450, 480, 1700), 12, 407);
    addSpecial(s, { type: "terminal", name: "NORTH FERRY", rect: [3800, 3600, 4300, 3820] });
    addSpecial(s, { type: "museum", name: "CENTRAL LIBRARY", rect: [1920, 350, 2400, 590], tone: "library" });
    addPark(s, rectPoly(1920, 640, 2400, 860), "LIBRARY SQ", "square");
    addTreesInPoly(s, rectPoly(1920, 640, 2400, 860), 10, 404);

    // ---- 남쪽 간선 ----
    const ARTERIALS = [1150, 2450, 3750, 5050, 6350];
    const BOULEVARDS = [4650, 5250, 5850];
    for (const x of ARTERIALS) {
      const p = riverPointAtX(river, x);
      addRoad(s, [[x, p.bottom[1] - 30], [x, M.h]], 108, "arterial");
    }
    for (const y of BOULEVARDS) addRoad(s, [[0, y], [M.w, y]], 92, "arterial");
    // 곡선 수변도로 + 남서쪽 공원로
    addRoad(s, [[0, 4350], [1200, 4310], [2400, 4300], [3600, 4320], [4800, 4360], [6000, 4330], [M.w, 4300]], 54, "avenue", "HARBOR DRIVE");
    const westPk = addRoad(s, [[900, 4650], [550, 5000], [1050, 5300], [1200, 5700], [1600, 5900], [2450, 5850]], 44, "street", "WEST PARKWAY");
    // 웨스트 엔드 — 곡선 가든 교외
    const fairLoop = addRoad(s, ellipsePoly(560, 5500, 470, 280, 0, 64), 34, "local", "FAIRGROUND LOOP");
    addRoad(s, [[1030, 5500], [1050, 5300]], 34, "local", "FAIR LINK");
    const westCrescent = addRoad(s, [[550, 5000], [820, 5100], [1000, 5250]], 40, "street", "WEST CRESCENT");
    addCuldesac(s, 300, 4340, Math.PI / 2, 350, 711);
    addCuldesac(s, 900, 4650, Math.PI / 2, 300, 712);
    addCuldesac(s, 1900, 4650, Math.PI / 2, 280, 713);
    // 플랫부시 대각선
    addRoad(s, [[6350, 4200], [5700, 5100], [5050, 6000]], 76, "avenue", "FLATBUSH AV");

    // 큰 간선 사이 로컬 격자 — 모두 간선/대로에 직접 연결
    const COLS = [[0, 1150], [1150, 2450], [2450, 3750], [3750, 5050], [5050, 6350], [6350, M.w]];
    const ROWS = [[4280, 4650], [4650, 5250], [5250, 5850], [5850, M.h]];
    const SUPER = new Set(["5,0", "3,2", "1,2", "5,2"]);
    const GARDEN = new Set(["0,1", "0,2", "0,3", "1,1", "1,2", "1,3"]);
    for (let ci = 0; ci < COLS.length; ci++) {
      for (let ri = 0; ri < ROWS.length; ri++) {
        const [x0, x1] = COLS[ci], [y0, y1] = ROWS[ri];
        if (SUPER.has(ci + "," + ri) || GARDEN.has(ci + "," + ri)) continue;
        const w = x1 - x0, h = y1 - y0;
        const fine = ci === 2 || ci === 3;
        const nv = fine ? 2 : (w > 1000 ? 2 : 1);
        for (let i = 1; i <= nv; i++) {
          const x = x0 + w * i / (nv + 1);
          addRoad(s, [[x, y0], [x, y1]], fine ? 30 : 34, "local");
        }
        if (h > 380) addRoad(s, [[x0, y0 + h / 2], [x1, y0 + h / 2]], 30, "local");
      }
    }

    // ---- 남쪽 랜드마크 ----
    addSpecial(s, { type: "stadium", name: "BAY ARENA", ellipse: { cx: 4400, cy: 4950, rx: 220, ry: 150 } });
    addSpecial(s, { type: "plaza", name: "SOUTH MARKET", rect: [5100, 4700, 5650, 5100], tone: "market" });
    addSpecial(s, { type: "yard", name: "RAIL YARD", rect: [4150, 5320, 4900, 5800], trackAxis: "x" });
    addSpecial(s, { type: "port", name: "EAST PORT", rect: [6400, 4270, 7480, 4570] });
    addSpecial(s, { type: "lighthouse", name: "LIGHT", circle: { cx: 7440, cy: 4400, r: 28 } });
    addSpecial(s, { type: "museum", name: "MARITIME MUSEUM", rect: [5650, 4380, 6100, 4600], tone: "maritime" });
    addSpecial(s, { type: "market", name: "HARBOR MARKET", rect: [6500, 4750, 7050, 5100], tone: "fish" });
    addSpecial(s, { type: "plaza", name: "HARBOR PLAZA", rect: [3820, 4280, 4300, 4540] });
    addSpecial(s, { type: "terminal", name: "FERRY TERMINAL", rect: [4400, 4380, 4800, 4620] });
    addSpecial(s, { type: "campus", name: "TECH COLLEGE", rect: [1250, 4700, 1800, 5050], tone: "university" });

    addPark(s, rectPoly(1500, 5300, 2300, 5800), "SOUTH PARK", "major");
    addTreesInPoly(s, rectPoly(1500, 5300, 2300, 5800), 45, 421);
    const fairground = addPark(s, ellipsePoly(560, 5500, 420, 230, -0.05), "WEST FAIRGROUND", "major");
    addTreesInPoly(s, fairground.poly, 45, 423);
    addPark(s, rectPoly(2100, 4820, 2400, 5120), "WEST GARDEN", "square");
    addTreesInPoly(s, rectPoly(2100, 4820, 2400, 5120), 12, 424);
    addPark(s, rectPoly(6000, 5350, 6330, 5650), "HARBOR SQ", "square");
    addTreesInPoly(s, rectPoly(6000, 5350, 6330, 5650), 10, 425);
    const botanic = addPark(s, ellipsePoly(7050, 5550, 300, 190, -0.12), "BOTANICAL GARDEN", "major");
    addWater(s, ellipsePoly(7050, 5550, 105, 58, -0.12), "lake", "BOTANIC POND");
    addTreesInPoly(s, botanic.poly, 55, 422);

    // ---- 대지: 북쪽 ----
    addGridLots(s, { x0: 0, y0: 0, x1: 1820, y1: 3560 }, {
      seed: 1101, cw: 100, ch: 74, types: [["res", 4], ["mix", 2], ["com", 1]],
      district: "uptown", courtP: 0.22
    });
    addGridLots(s, { x0: 3120, y0: 0, x1: 5680, y1: 3560 }, {
      seed: 1102, cw: 116, ch: 82, types: [["com", 4], ["mix", 3], ["res", 1]],
      district: "midtown", courtP: 0.18, tone: 0.06
    });
    addGridLots(s, { x0: 5720, y0: 0, x1: M.w, y1: 3560 }, {
      seed: 1105, cw: 110, ch: 84, types: [["res", 3], ["mix", 2], ["com", 2]],
      district: "eastend", courtP: 0.12, tone: 0.04
    });
    // 공원 위/아래 중앙 밴드 — 비어 있던 블록
    addGridLots(s, { x0: 1830, y0: 0, x1: 3120, y1: 880 }, {
      seed: 1103, cw: 104, ch: 74, types: [["res", 3], ["mix", 3], ["com", 1]],
      district: "uptown", courtP: 0.22
    });
    addGridLots(s, { x0: 1830, y0: 3470, x1: 3120, y1: 3560 }, {
      seed: 1104, cw: 104, ch: 64, types: [["mix", 3], ["com", 2]],
      district: "midtown", courtP: 0.08, pad: 10
    });

    // ---- 대지: 남쪽 ----
    const TYPES = {
      west: [["ind", 4], ["com", 2], ["green", 1]],
      mid: [["com", 4], ["mix", 3], ["res", 2]],
      east: [["ind", 4], ["com", 2], ["mix", 1]]
    };
    for (let ci = 0; ci < COLS.length; ci++) {
      for (let ri = 0; ri < ROWS.length; ri++) {
        const [x0, x1] = COLS[ci], [y0, y1] = ROWS[ri];
        if (SUPER.has(ci + "," + ri) || GARDEN.has(ci + "," + ri)) continue;
        const fine = ci === 2 || ci === 3;
        const types = ci === 0 ? TYPES.west : ci >= 4 ? TYPES.east : TYPES.mid;
        addGridLots(s, { x0, y0, x1, y1 }, {
          seed: 1200 + ci * 17 + ri * 31,
          cw: fine ? 78 : 132,
          ch: fine ? 62 : 102,
          types,
          district: ci === 0 ? "west" : ci >= 4 ? "harbor" : "southdowntown",
          courtP: fine ? 0.12 : 0.06,
          pad: 22
        });
      }
    }
    // 웨스트 엔드 가든 교외 — 곡선 도로변 + 낮은 밀도 필지
    for (const road of [westPk, fairLoop, westCrescent]) {
      addLotsAlongRoad(s, road, {
        seed: 1300 + Math.round(road.w * 7 + road.pts.length),
        spacing: 118, depth: 86, width: 88,
        types: [["res", 5], ["green", 2], ["mix", 1]],
        district: "west", courtP: 0.05, tone: 0.03
      });
    }
    addGridLots(s, { x0: 0, y0: 4650, x1: 1150, y1: 5250 }, {
      seed: 1305, cw: 148, ch: 106, types: [["res", 5], ["green", 2]], district: "west",
      skipP: 0.2, courtP: 0.04, pad: 14
    });
    addGridLots(s, { x0: 0, y0: 5250, x1: 1150, y1: 5850 }, {
      seed: 1306, cw: 148, ch: 106, types: [["res", 5], ["green", 2]], district: "west",
      skipP: 0.24, courtP: 0.04, pad: 14
    });
    addGridLots(s, { x0: 1150, y0: 4650, x1: 2450, y1: 5250 }, {
      seed: 1307, cw: 132, ch: 98, types: [["res", 5], ["green", 2]], district: "west",
      skipP: 0.2, courtP: 0.04, pad: 18
    });
    addGridLots(s, { x0: 1150, y0: 5250, x1: 2450, y1: 5850 }, {
      seed: 1308, cw: 132, ch: 98, types: [["res", 5], ["green", 2]], district: "west",
      skipP: 0.24, courtP: 0.04, pad: 18
    });

    // ---- 다리 ----
    const bridgeTypes = ["suspension", "arch", "truss", "beam", "cable"];
    const bridgeNames = ["BROOKLYN", "HELL GATE", "QUEENSBORO", "WILLIAMSBURG", "KOSCIUSZKO"];
    ARTERIALS.forEach((x, i) => {
      const p = riverPointAtX(river, x);
      s.bridges.push({
        x0: x, y0: p.top[1] - 8, x1: x, y1: p.bottom[1] + 8,
        w: 96, type: bridgeTypes[i], name: bridgeNames[i]
      });
    });

    // ---- 부두 ----
    const piersN = [700, 1450, 2200, 2950, 3750, 4500, 5250, 6000, 6800];
    const piersS = [800, 1550, 2300, 3050, 3850, 4600, 5350, 6150, 7000];
    for (const x of piersN) {
      const p = riverPointAtX(river, x);
      s.piers.push({ x0: x, y0: p.top[1] - 14, x1: x, y1: p.top[1] + 110 + (x % 3) * 26, w: 54 + (x % 4) * 8, kind: "north" });
    }
    for (const x of piersS) {
      const p = riverPointAtX(river, x);
      s.piers.push({ x0: x, y0: p.bottom[1] + 14, x1: x, y1: p.bottom[1] - 120 - (x % 3) * 26, w: 56 + (x % 4) * 8, kind: "south" });
    }

    // ---- 라벨 ----
    addLabel(s, 2300, 1300, "CENTRAL PARK", "landmark");
    addLabel(s, 1100, 740, "UNIVERSITY", "landmark", 9);
    addLabel(s, 6020, 1300, "STADIUM", "landmark", 9);
    addLabel(s, 5100, 760, "MEDICAL CENTER", "landmark", 8);
    addLabel(s, 5350, 2700, "GRAND STATION", "landmark", 9);
    addLabel(s, 4650, 1980, "CITY HALL", "landmark", 8);
    addLabel(s, 3420, 1430, "MUSEUM", "landmark", 8);
    addLabel(s, 6670, 800, "CATHEDRAL", "landmark", 8);
    addLabel(s, 6670, 1830, "SPORTS ACADEMY", "minor", 7);
    addLabel(s, 7265, 1660, "EXHIBITION HALL", "minor", 7);
    addLabel(s, 7265, 2050, "TRAINING GROUND", "minor", 7);
    addLabel(s, 2160, 320, "CENTRAL LIBRARY", "landmark", 8);
    addLabel(s, 6700, 3400, "EAST PARK", "minor", 8);
    addLabel(s, 4400, 4720, "BAY ARENA", "landmark", 9);
    addLabel(s, 6030, 2400, "STADIUM PLAZA", "minor", 7);
    addLabel(s, 6750, 650, "EAST SQ", "minor", 7);
    addLabel(s, 1900, 5850, "SOUTH PARK", "minor", 8);
    addLabel(s, 560, 5820, "WEST FAIRGROUND", "minor", 8);
    addLabel(s, 1525, 5120, "TECH COLLEGE", "minor", 7);
    addLabel(s, 2250, 5200, "WEST GARDEN", "minor", 7);
    addLabel(s, 7050, 5850, "BOTANICAL", "minor", 8);
    addLabel(s, 6940, 4620, "EAST PORT", "minor", 8);
    addLabel(s, 5875, 4680, "MARITIME MUSEUM", "minor", 7);
    addLabel(s, 6775, 5180, "HARBOR MARKET", "minor", 7);
    addLabel(s, 4600, 4330, "FERRY TERMINAL", "minor", 7);
    addLabel(s, 6165, 5710, "HARBOR SQ", "minor", 7);
    addLabel(s, 4060, 4600, "HARBOR PLAZA", "minor", 7);
    addLabel(s, 1470, 3240, "WEST MARKET", "minor", 7);
    addLabel(s, 1150, 1250, "OPERA HOUSE", "landmark", 8);
    addLabel(s, 1150, 1980, "OPERA PLAZA", "minor", 7);
    addLabel(s, 290, 1575, "UPTOWN GREEN", "minor", 7);
    addLabel(s, 1615, 1980, "WEST HOSPITAL", "minor", 7);
    addLabel(s, 325, 2180, "UPTOWN MARKET", "minor", 7);
    addLabel(s, 7265, 2870, "EAST MARKET", "minor", 7);
    addLabel(s, 825, 3200, "CULTURAL CTR", "minor", 7);
    addLabel(s, 1600, 2190, "WEST SQ", "minor", 7);
    addLabel(s, 425, 1270, "UPTOWN SQ", "minor", 7);
    addLabel(s, 1125, 2225, "HARLEM SQ", "minor", 7);
    addLabel(s, 4050, 3710, "NORTH FERRY", "minor", 7);
    addLabel(s, 5375, 5150, "SOUTH MARKET", "minor", 7);
    addLabel(s, 3100, 3620, "COLUMBUS CIRCLE", "minor", 7);
    addLabel(s, 3000, 4000, "EAST RIVER", "water");
    addLabel(s, 2200, 3830, "RIVERSIDE PARK", "minor", 7);

    return finalize(s);
  }


  // ===========================================================================
  // 마무리: bbox / 통계
  // ===========================================================================
  function finalize(s) {
    let lotArea = 0, parkArea = 0, waterArea = 0;
    const hexRgb = (hex) => {
      hex = hex.replace("#", "");
      if (hex.length === 3) hex = hex.split("").map(c => c + c).join("");
      const n = parseInt(hex, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const shade = (hex, amt) => {
      const [r, g, b] = hexRgb(hex);
      const t = clamp(amt, -1, 1);
      const mix = (c) => t >= 0 ? Math.round(c + (255 - c) * t) : Math.round(c * (1 + t));
      return `rgb(${mix(r)},${mix(g)},${mix(b)})`;
    };
    for (const l of s.lots) {
      l.bb = polyBBox(l.poly);
      lotArea += polyArea(l.poly);
      const base = s.palette[l.type] || s.palette.mix || "#d2c9b8";
      l.fill = shade(base, (l.tone || 0) * 0.9);
      l.light = shade(base, 0.12 + (l.tone || 0) * 0.6);
      l.edge = "rgba(62,60,52,.26)";
    }
    for (const w of s.water) {
      if (w.poly) { w.bb = polyBBox(w.poly); waterArea += polyArea(w.poly); }
      else { w.bb = polyBBox(w.line); }
    }
    for (const p of s.parks) {
      if (p.poly) {
        p.bb = polyBBox(p.poly);
        let a = polyArea(p.poly);
        // 강변공원 띠는 강물 위를 덮으므로 물 면적을 빼고 센다
        if (p.kind === "band") a = Math.max(0, a - waterArea);
        parkArea += a;
      } else { p.bb = polyBBox(p.line); }
    }
    let roadLen = 0;
    for (const r of s.roads) {
      r.bb = polyBBox(r.pts);
      for (let i = 0; i < r.pts.length - 1; i++) {
        roadLen += Math.hypot(r.pts[i + 1][0] - r.pts[i][0], r.pts[i + 1][1] - r.pts[i][1]);
      }
    }
    for (const c of s.culs) { /* culs already roads */ }
    const mapArea = (s.map || MAP).w * (s.map || MAP).h;
    const landArea = mapArea - waterArea;
    s.stats = {
      lots: s.lots.length,
      roads: s.roads.length,
      roadLen: Math.round(roadLen),
      bridges: s.bridges.length,
      districts: s.districts.length,
      parks: s.parks.length,
      trees: s.trees.length,
      piers: s.piers.length,
      waterPct: Math.round(waterArea / mapArea * 1000) / 10,
      parkPct: Math.round(parkArea / mapArea * 1000) / 10,
      lotPct: Math.round(lotArea / landArea * 1000) / 10,
      culs: s.culs.length
    };
    return s;
  }

  const SCHEMES = [buildA2(), buildA(), buildB(), buildC()];

  return {
    MAP,
    MAP2: { w: 7600, h: 6000 },
    SCHEMES,
    get: id => SCHEMES.find(s => s.id === id) || SCHEMES[0],
    helpers: {
      mulberry32, polyBBox, polyArea, pointInPoly, distToPolyline,
      rectPoly, circlePoly, ellipsePoly, smoothLine
    }
  };
});
