/* =============================================================================
 * variants-render.js — 도시 구조 설계안(A/B/C) 캔버스 렌더러
 *
 * drawScheme(ctx, cw, ch, view, scheme, opts)
 *   opts = { roads, lots, parks, water, bridges, districts, boundaries,
 *            labels, trees, piers, specials, grid, time }
 *
 * 브라우저에서는 window.VariantsRender, Node에서는 module.exports.
 * ============================================================================= */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./city-variants.js"));
  else root.VariantsRender = factory(root.CityVariants);
})(typeof globalThis !== "undefined" ? globalThis : this, function (CityVariants) {
  "use strict";

  const CV = CityVariants;

  function lineW(k, world, minPx) {
    return Math.max(world, (minPx == null ? 0.7 : minPx) / k);
  }
  function pathPoly(ctx, poly) {
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
  }
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

  function drawScheme(ctx, cw, ch, view, s, opts) {
    opts = opts || {};
    const k = view.k, ox = view.ox, oy = view.oy;
    const time = opts.time || 0;
    const pal = s.palette;
    const vx0 = -ox / k, vy0 = -oy / k;
    const vx1 = vx0 + cw / k, vy1 = vy0 + ch / k;
    const vis = (bb, m) => {
      m = m == null ? 60 : m;
      if (!bb) return true;
      return !(bb.x0 - m > vx1 || bb.x1 + m < vx0 || bb.y0 - m > vy1 || bb.y1 + m < vy0);
    };

    // 배경
    ctx.fillStyle = "#0b0d12";
    ctx.fillRect(0, 0, cw, ch);

    const map = s.map || CV.MAP;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(k, k);

    // 지도 판
    ctx.fillStyle = "rgba(0,0,0,.35)";
    ctx.fillRect(14, 18, map.w, map.h);

    // 지도 밖으로 나가는 도로 끝/수면을 깔끔하게 자른다
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, map.w, map.h);
    ctx.clip();

    ctx.fillStyle = pal.ground;
    ctx.fillRect(0, 0, map.w, map.h);

    // 지구 색조
    if (opts.districts !== false) drawDistricts(ctx, s);

    // 공원(도로·대지보다 먼저 깔림)
    if (opts.parks !== false) drawParks(ctx, s, k, vis);

    // 대지/건물 자리
    if (opts.lots !== false) drawLots(ctx, s, k, vis);

    // 도로
    if (opts.roads !== false) drawRoads(ctx, s, k, vis);

    // 물 — 도로 위에 덮여 강을 건너는 도로를 자연스럽게 끊는다
    if (opts.water !== false) drawWater(ctx, s, k, vis, time);

    // 섬
    if (opts.water !== false) {
      for (const sp of s.specials) if (sp.type === "island" && vis(sp.bb)) drawIsland(ctx, sp, k);
    }

    // 부두
    if (opts.piers !== false) drawPiers(ctx, s, k, vis);

    // 랜드마크 건물
    if (opts.specials !== false) {
      for (const sp of s.specials) {
        if (sp.type !== "island" && vis(sp.bb)) drawSpecial(ctx, sp, s, k);
      }
    }

    // 다리
    if (opts.bridges !== false) for (const b of s.bridges) drawBridge(ctx, b, k);

    // 나무
    if (opts.trees !== false) drawTrees(ctx, s, k, vis);

    // 지구 경계
    if (opts.boundaries !== false) drawDistrictBounds(ctx, s, k);

    if (opts.grid) drawGrid(ctx, k, map);

    ctx.restore(); // unclip

    ctx.strokeStyle = "rgba(248,246,236,.35)";
    ctx.lineWidth = lineW(k, 4, 1);
    ctx.strokeRect(0, 0, map.w, map.h);

    ctx.restore();

    if (opts.labels !== false) drawLabels(ctx, cw, ch, view, s, opts);
  }

  // ===========================================================================
  // 지구 / 공원
  // ===========================================================================
  function drawDistricts(ctx, s) {
    ctx.save();
    for (const d of s.districts) {
      ctx.globalAlpha = 0.155;
      ctx.fillStyle = d.color;
      pathPoly(ctx, d.poly);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawDistrictBounds(ctx, s, k) {
    ctx.save();
    ctx.setLineDash([lineW(k, 16, 2), lineW(k, 12, 2)]);
    ctx.strokeStyle = "rgba(58,56,46,.16)";
    ctx.lineWidth = lineW(k, 2, 0.6);
    for (const d of s.districts) {
      pathPoly(ctx, d.poly);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParks(ctx, s, k, vis) {
    const pal = s.palette;
    for (const p of s.parks) {
      if (!vis(p.bb)) continue;
      if (p.poly) {
        pathPoly(ctx, p.poly);
        ctx.fillStyle = pal.park;
        ctx.fill();
        ctx.strokeStyle = "rgba(70,92,44,.22)";
        ctx.lineWidth = lineW(k, 2, 0.55);
        ctx.stroke();
        if (p.kind === "major" || p.kind === "belt" || p.kind === "band") {
          // 안쪽 잔디 하이라이트
          ctx.save();
          pathPoly(ctx, p.poly);
          ctx.clip();
          const bb = p.bb;
          ctx.globalAlpha = 0.35;
          ctx.fillStyle = pal.parkLight;
          ctx.beginPath();
          ctx.ellipse(bb.x0 + bb.w * 0.42, bb.y0 + bb.h * 0.38, bb.w * 0.25, bb.h * 0.2, 0.4, 0, 6.2832);
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(bb.x0 + bb.w * 0.66, bb.y0 + bb.h * 0.68, bb.w * 0.18, bb.h * 0.16, -0.2, 0, 6.2832);
          ctx.fill();
          ctx.restore();
          // 산책로
          if (p.kind === "major" || p.kind === "belt") {
            ctx.strokeStyle = "rgba(235,228,205,.6)";
            ctx.lineWidth = lineW(k, 9, 1.2);
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(bb.x0 + bb.w * 0.16, bb.y0 + bb.h * 0.3);
            ctx.quadraticCurveTo(bb.x0 + bb.w * 0.45, bb.y0 + bb.h * 0.12, bb.x0 + bb.w * 0.8, bb.y0 + bb.h * 0.38);
            ctx.quadraticCurveTo(bb.x0 + bb.w * 0.65, bb.y0 + bb.h * 0.72, bb.x0 + bb.w * 0.3, bb.y0 + bb.h * 0.82);
            ctx.stroke();
          }
        }
      } else {
        // 선형 공원(그린웨이)
        ctx.strokeStyle = pal.park;
        ctx.lineWidth = p.w;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(p.line[0][0], p.line[0][1]);
        for (let i = 1; i < p.line.length; i++) ctx.lineTo(p.line[i][0], p.line[i][1]);
        ctx.stroke();
        ctx.strokeStyle = "rgba(220,235,180,.35)";
        ctx.lineWidth = p.w * 0.38;
        ctx.stroke();
      }
    }
  }

  // ===========================================================================
  // 대지(건물 자리)
  // ===========================================================================
  function drawLots(ctx, s, k, vis) {
    ctx.save();
    // 그림자
    ctx.fillStyle = "rgba(20,22,18,.10)";
    for (const l of s.lots) {
      if (!vis(l.bb, 30)) continue;
      ctx.save();
      ctx.translate(5, 6);
      pathPoly(ctx, l.poly);
      ctx.fill();
      ctx.restore();
    }
    // 건물 몸체
    for (const l of s.lots) {
      if (!vis(l.bb, 30)) continue;
      pathPoly(ctx, l.poly);
      ctx.fillStyle = l.fill;
      ctx.fill();
      // 지붕 하이라이트
      if (l.poly.length <= 6) {
        ctx.save();
        pathPoly(ctx, l.poly);
        ctx.clip();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = l.light;
        const bb = l.bb;
        ctx.fillRect(bb.x0, bb.y0, bb.w, Math.max(2, bb.h * 0.32));
        ctx.restore();
      }
      // 안뜰
      if (l.court) {
        const bb = l.bb;
        const cw = bb.w * 0.44, ch = bb.h * 0.46;
        ctx.fillStyle = "rgba(150,176,112,.5)";
        ctx.fillRect(bb.x0 + (bb.w - cw) / 2, bb.y0 + (bb.h - ch) / 2, cw, ch);
      }
      ctx.strokeStyle = l.edge;
      ctx.lineWidth = lineW(k, 1.2, 0.5);
      pathPoly(ctx, l.poly);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ===========================================================================
  // 도로
  // ===========================================================================
  function roadSide(r) {
    return r.cls === "arterial" ? 32 : r.cls === "avenue" ? 25 : r.cls === "street" ? 16 : r.cls === "local" ? 10 : 6;
  }
  function drawRoads(ctx, s, k, vis) {
    const pal = s.palette;
    const roads = s.roads;
    const sorted = roads.slice().sort((a, b) => a.w - b.w);

    // 1) 보도(케이싱)
    ctx.lineJoin = "round";
    ctx.strokeStyle = pal.sidewalk;
    for (const r of sorted) {
      if (!vis(r.bb, 30)) continue;
      ctx.lineCap = r.cls === "lane" ? "round" : "butt";
      ctx.lineWidth = r.w + roadSide(r) * 2;
      ctx.beginPath();
      ctx.moveTo(r.pts[0][0], r.pts[0][1]);
      for (let i = 1; i < r.pts.length; i++) ctx.lineTo(r.pts[i][0], r.pts[i][1]);
      ctx.stroke();
    }
    // 2) 아스팔트
    ctx.strokeStyle = pal.asphalt;
    for (const r of sorted) {
      if (!vis(r.bb, 30)) continue;
      ctx.lineCap = r.cls === "lane" ? "round" : "butt";
      ctx.lineWidth = r.w;
      ctx.beginPath();
      ctx.moveTo(r.pts[0][0], r.pts[0][1]);
      for (let i = 1; i < r.pts.length; i++) ctx.lineTo(r.pts[i][0], r.pts[i][1]);
      ctx.stroke();
    }
    // 3) 중앙선
    ctx.strokeStyle = pal.line;
    ctx.lineWidth = lineW(k, 2.6, 0.6);
    ctx.setLineDash([lineW(k, 34, 2), lineW(k, 28, 2)]);
    for (const r of roads) {
      if (r.cls !== "arterial" && r.cls !== "avenue" && r.cls !== "highway") continue;
      if (!vis(r.bb, 30)) continue;
      ctx.beginPath();
      ctx.moveTo(r.pts[0][0], r.pts[0][1]);
      for (let i = 1; i < r.pts.length; i++) ctx.lineTo(r.pts[i][0], r.pts[i][1]);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // 4) 회전 교차로
    for (const c of s.roundabouts) drawRoundabout(ctx, c, k);
  }

  function drawRoundabout(ctx, c, k) {
    ctx.fillStyle = "rgba(20,24,20,.18)";
    ctx.beginPath(); ctx.arc(c.x + 7, c.y + 8, c.r, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#a09c92";
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(250,246,236,.5)";
    ctx.lineWidth = lineW(k, 2, 0.6);
    ctx.setLineDash([lineW(k, 24, 1.8), lineW(k, 20, 1.8)]);
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.78, 0, 6.2832); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#d8d3c6";
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.5, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#9dbb72";
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.42, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#7fb6c9";
    ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 0.18, 0, 6.2832); ctx.fill();
  }

  // ===========================================================================
  // 물
  // ===========================================================================
  function drawWater(ctx, s, k, vis, time) {
    const pal = s.palette;
    s.water.forEach((w, wi) => {
      if (!vis(w.bb)) return;
      if (w.poly) {
        const bb = w.bb;
        // 둑
        pathPoly(ctx, w.poly);
        ctx.strokeStyle = "#d8cfb4";
        ctx.lineWidth = lineW(k, 18, 2);
        ctx.stroke();
        // 물
        const g = ctx.createLinearGradient(0, bb.y0, 0, bb.y1);
        g.addColorStop(0, pal.water);
        g.addColorStop(0.5, "#3b8196");
        g.addColorStop(1, pal.waterDeep);
        pathPoly(ctx, w.poly);
        ctx.fillStyle = g;
        ctx.fill();
        // 물결
        ctx.save();
        pathPoly(ctx, w.poly);
        ctx.clip();
        const step = 54;
        for (let y = bb.y0 + 20; y < bb.y1; y += step) {
          const amp = 4 + ((y * 0.013 + wi) % 4);
          ctx.beginPath();
          for (let x = bb.x0 - 20; x < bb.x1 + 20; x += 16) {
            const yy = y + Math.sin((x + time * 24 + wi * 60) * 0.008) * amp
              + Math.sin((x - time * 14) * 0.021) * 1.6;
            if (x === bb.x0 - 20) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
          }
          ctx.strokeStyle = (Math.floor((y - bb.y0) / step) % 2 === 0)
            ? "rgba(235,248,248,.16)" : "rgba(18,58,72,.14)";
          ctx.lineWidth = lineW(k, 3.2, 0.6);
          ctx.stroke();
        }
        ctx.restore();
        // 안쪽 어두운 테두리
        pathPoly(ctx, w.poly);
        ctx.strokeStyle = "rgba(28,64,76,.30)";
        ctx.lineWidth = lineW(k, 2, 0.6);
        ctx.stroke();
      } else {
        // 운하/크릭
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.strokeStyle = "#d8cfb4";
        ctx.lineWidth = w.w + lineW(k, 16, 2);
        ctx.beginPath();
        ctx.moveTo(w.line[0][0], w.line[0][1]);
        for (let i = 1; i < w.line.length; i++) ctx.lineTo(w.line[i][0], w.line[i][1]);
        ctx.stroke();
        ctx.strokeStyle = pal.water;
        ctx.lineWidth = w.w;
        ctx.stroke();
        ctx.strokeStyle = "rgba(235,248,248,.20)";
        ctx.lineWidth = Math.max(1, w.w * 0.16);
        ctx.stroke();
      }
    });
  }

  // ===========================================================================
  // 부두 / 다리
  // ===========================================================================
  function drawPiers(ctx, s, k, vis) {
    for (const p of s.piers) {
      const bb = {
        x0: Math.min(p.x0, p.x1), y0: Math.min(p.y0, p.y1),
        x1: Math.max(p.x0, p.x1), y1: Math.max(p.y0, p.y1)
      };
      if (!vis(bb, 40)) continue;
      const ang = Math.atan2(p.y1 - p.y0, p.x1 - p.x0);
      const len = dist(p.x0, p.y0, p.x1, p.y1);
      const cx = (p.x0 + p.x1) / 2, cy = (p.y0 + p.y1) / 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      // 그림자
      ctx.fillStyle = "rgba(10,25,32,.25)";
      rr(ctx, -len / 2 + 8, -p.w / 2 + 10, len, p.w, 4); ctx.fill();
      // 목재 데크
      ctx.fillStyle = "#d7c9a9";
      rr(ctx, -len / 2, -p.w / 2, len, p.w, 4); ctx.fill();
      ctx.strokeStyle = "rgba(92,76,50,.4)";
      ctx.lineWidth = lineW(k, 1.4, 0.5);
      rr(ctx, -len / 2, -p.w / 2, len, p.w, 4); ctx.stroke();
      // 판자
      ctx.strokeStyle = "rgba(112,94,64,.25)";
      ctx.lineWidth = lineW(k, 1, 0.4);
      for (let x = -len / 2 + 12; x < len / 2 - 8; x += 20) {
        ctx.beginPath(); ctx.moveTo(x, -p.w / 2 + 3); ctx.lineTo(x, p.w / 2 - 3); ctx.stroke();
      }
      // 말뚝
      ctx.fillStyle = "rgba(70,58,42,.55)";
      for (let x = -len / 2 + 14; x < len / 2 - 8; x += 34) {
        ctx.fillRect(x - 2, -p.w / 2 + 2, 4, 4);
        ctx.fillRect(x - 2, p.w / 2 - 6, 4, 4);
      }
      ctx.restore();
    }
  }

  function drawBridge(ctx, b, k) {
    const ang = Math.atan2(b.y1 - b.y0, b.x1 - b.x0);
    const len = dist(b.x0, b.y0, b.x1, b.y1);
    const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    const w = b.w;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);

    // 그림자
    ctx.fillStyle = "rgba(8,24,30,.30)";
    rr(ctx, -len / 2 + 10, -w / 2 + 12, len, w, 8); ctx.fill();
    // 교각
    ctx.fillStyle = "rgba(90,86,76,.85)";
    const piers = Math.max(2, Math.round(len / 210));
    for (let i = 1; i < piers; i++) {
      const x = -len / 2 + len * i / piers;
      ctx.fillRect(x - 10, -w / 2 - 6, 20, w + 12);
    }
    // 케이싱/난간
    ctx.fillStyle = "#8b887e";
    rr(ctx, -len / 2, -w / 2 - 8, len, w + 16, 8); ctx.fill();
    // 데크
    ctx.fillStyle = "#d9d3c3";
    rr(ctx, -len / 2, -w / 2, len, w, 6); ctx.fill();
    // 차도
    ctx.fillStyle = "#9c988d";
    rr(ctx, -len / 2 + 10, -w * 0.3, len - 20, w * 0.6, 4); ctx.fill();
    // 중앙 점선
    ctx.strokeStyle = "rgba(250,247,238,.55)";
    ctx.lineWidth = lineW(k, 2.2, 0.55);
    ctx.setLineDash([lineW(k, 22, 1.5), lineW(k, 18, 1.5)]);
    ctx.beginPath(); ctx.moveTo(-len / 2 + 14, 0); ctx.lineTo(len / 2 - 14, 0); ctx.stroke();
    ctx.setLineDash([]);
    // 난간
    ctx.strokeStyle = "rgba(105,100,88,.75)";
    ctx.lineWidth = lineW(k, 2, 0.5);
    ctx.beginPath();
    ctx.moveTo(-len / 2 + 4, -w / 2 + 3); ctx.lineTo(len / 2 - 4, -w / 2 + 3);
    ctx.moveTo(-len / 2 + 4, w / 2 - 3); ctx.lineTo(len / 2 - 4, w / 2 - 3);
    ctx.stroke();

    if (b.type === "suspension" || b.type === "cable") {
      const p1 = -len * 0.26, p2 = len * 0.26;
      const towerH = w * 1.55;
      ctx.fillStyle = "#b9b3a3";
      ctx.fillRect(p1 - 8, -towerH, 16, towerH * 2);
      ctx.fillRect(p2 - 8, -towerH, 16, towerH * 2);
      ctx.strokeStyle = "rgba(175,168,150,.9)";
      ctx.lineWidth = lineW(k, 2.4, 0.6);
      ctx.beginPath();
      // 주 케이블
      ctx.moveTo(-len / 2, -w / 2 + 2);
      ctx.quadraticCurveTo(p1, -towerH, 0, -towerH * 0.55);
      ctx.quadraticCurveTo(p2, -towerH, len / 2, -w / 2 + 2);
      ctx.moveTo(-len / 2, w / 2 - 2);
      ctx.quadraticCurveTo(p1, towerH, 0, towerH * 0.55);
      ctx.quadraticCurveTo(p2, towerH, len / 2, w / 2 - 2);
      ctx.stroke();
      // 행어
      ctx.strokeStyle = "rgba(175,168,150,.5)";
      ctx.lineWidth = lineW(k, 1.1, 0.4);
      for (let x = -len / 2 + 22; x < len / 2 - 16; x += 36) {
        const t = (x + len / 2) / len;
        const yTop = -w / 2 + 2 - Math.sin(t * Math.PI) * (towerH - w * 0.3);
        const yBot = w / 2 - 2 + Math.sin(t * Math.PI) * (towerH - w * 0.3);
        ctx.beginPath(); ctx.moveTo(x, yTop); ctx.lineTo(x, -w / 2 + 4); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, yBot); ctx.lineTo(x, w / 2 - 4); ctx.stroke();
      }
    } else if (b.type === "arch") {
      ctx.strokeStyle = "rgba(150,143,126,.95)";
      ctx.lineWidth = lineW(k, 5, 0.8);
      const archH = w * 0.95;
      ctx.beginPath();
      ctx.moveTo(-len * 0.44, -w / 2);
      ctx.quadraticCurveTo(0, -w / 2 - archH, len * 0.44, -w / 2);
      ctx.moveTo(-len * 0.44, w / 2);
      ctx.quadraticCurveTo(0, w / 2 + archH, len * 0.44, w / 2);
      ctx.stroke();
      ctx.lineWidth = lineW(k, 2.2, 0.55);
      for (const f of [-0.26, 0, 0.26]) {
        const x = len * f;
        const top = -w / 2 - archH * (1 - Math.abs(f) * 1.6);
        const bot = w / 2 + archH * (1 - Math.abs(f) * 1.6);
        ctx.beginPath(); ctx.moveTo(x, -w / 2); ctx.lineTo(x, top); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, w / 2); ctx.lineTo(x, bot); ctx.stroke();
      }
    } else if (b.type === "truss") {
      ctx.strokeStyle = "rgba(150,143,126,.85)";
      ctx.lineWidth = lineW(k, 2.2, 0.55);
      const n = Math.max(3, Math.round(len / 120));
      for (let i = 0; i < n; i++) {
        const x0 = -len / 2 + len * i / n;
        const x1 = -len / 2 + len * (i + 1) / n;
        ctx.beginPath();
        ctx.moveTo(x0, -w / 2); ctx.lineTo(x1, w / 2);
        ctx.moveTo(x0, w / 2); ctx.lineTo(x1, -w / 2);
        ctx.stroke();
      }
    } else if (b.type === "beam") {
      ctx.strokeStyle = "rgba(150,143,126,.8)";
      ctx.lineWidth = lineW(k, 2, 0.5);
      ctx.beginPath();
      ctx.moveTo(-len / 2 + 6, -w / 2 - 10); ctx.lineTo(len / 2 - 6, -w / 2 - 10);
      ctx.moveTo(-len / 2 + 6, w / 2 + 10); ctx.lineTo(len / 2 - 6, w / 2 + 10);
      ctx.stroke();
    } else {
      // foot bridge
      ctx.strokeStyle = "rgba(130,124,108,.7)";
      ctx.lineWidth = lineW(k, 2, 0.5);
      for (let i = 0; i < 3; i++) {
        const x = -len / 2 + (i + 1) * len / 4;
        ctx.beginPath(); ctx.moveTo(x, -w / 2 - 8); ctx.lineTo(x, -w / 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x, w / 2); ctx.lineTo(x, w / 2 + 8); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ===========================================================================
  // 랜드마크
  // ===========================================================================
  function rectSpecialRect(sp) {
    return { x0: sp.rect[0], y0: sp.rect[1], x1: sp.rect[2], y1: sp.rect[3], w: sp.rect[2] - sp.rect[0], h: sp.rect[3] - sp.rect[1] };
  }

  function drawSpecial(ctx, sp, s, k) {
    const pal = s.palette;
    if (sp.type === "campus") return drawCampus(ctx, sp, s, k);
    if (sp.type === "stadium") return drawStadium(ctx, sp, s, k);
    if (sp.type === "yard") return drawYard(ctx, sp, s, k);
    if (sp.type === "port") return drawPort(ctx, sp, s, k);
    if (sp.type === "plaza") return drawPlaza(ctx, sp, s, k);
    if (sp.type === "cathedral") return drawCathedral(ctx, sp, s, k);
    if (sp.type === "museum") return drawMuseum(ctx, sp, s, k);
    if (sp.type === "cityhall") return drawCityHall(ctx, sp, s, k);
    if (sp.type === "opera") return drawOpera(ctx, sp, s, k);
    if (sp.type === "station") return drawStation(ctx, sp, s, k);
    if (sp.type === "marina") return drawMarina(ctx, sp, s, k);
    if (sp.type === "lighthouse") return drawLighthouse(ctx, sp, s, k);
    if (sp.type === "market") return drawMarket(ctx, sp, s, k);
    if (sp.type === "terminal") return drawTerminal(ctx, sp, s, k);
  }

  function drawCampus(ctx, sp, s, k) {
    const pal = s.palette;
    const r = rectSpecialRect(sp);
    ctx.fillStyle = "rgba(160,186,118,.55)";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(92,112,62,.35)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    // 잔디 줄무늬
    ctx.save();
    ctx.beginPath(); ctx.rect(r.x0, r.y0, r.w, r.h); ctx.clip();
    for (let x = r.x0; x < r.x1; x += 46) {
      ctx.fillStyle = "rgba(196,216,156,.18)";
      ctx.fillRect(x, r.y0, 20, r.h);
    }
    ctx.restore();
    const rnd = CV.helpers.mulberry32(310 + Math.round(r.x0));
    const cols = r.w > 1300 ? 4 : 3;
    const rows = r.h > 900 ? 3 : 2;
    const pad = Math.min(r.w, r.h) * 0.13;
    const bw = (r.w - pad * 2) / cols * 0.62;
    const bh = (r.h - pad * 2) / rows * 0.6;
    for (let ry = 0; ry < rows; ry++) {
      for (let cx = 0; cx < cols; cx++) {
        if (rnd() < 0.18) continue;
        const x = r.x0 + pad + (r.w - pad * 2) * (cx + 0.5) / cols - bw / 2;
        const y = r.y0 + pad + (r.h - pad * 2) * (ry + 0.5) / rows - bh / 2;
        ctx.fillStyle = "rgba(20,22,18,.12)";
        ctx.fillRect(x + 6, y + 7, bw, bh);
        ctx.fillStyle = sp.tone === "medical" ? "#d9d7cf" : sp.tone === "culture" ? "#d5c2a2" : "#d8cdb4";
        ctx.fillRect(x, y, bw, bh);
        ctx.strokeStyle = "rgba(82,76,66,.3)";
        ctx.lineWidth = lineW(k, 1.2, 0.5);
        ctx.strokeRect(x, y, bw, bh);
        ctx.strokeStyle = "rgba(110,102,86,.25)";
        ctx.beginPath(); ctx.moveTo(x, y + bh * 0.45); ctx.lineTo(x + bw, y + bh * 0.45); ctx.stroke();
      }
    }
    // 중앙 광장
    ctx.fillStyle = "rgba(226,220,204,.7)";
    ctx.beginPath();
    ctx.ellipse(r.x0 + r.w / 2, r.y0 + r.h / 2, r.w * 0.12, r.h * 0.09, 0, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = "rgba(110,102,86,.3)";
    ctx.lineWidth = lineW(k, 1.2, 0.5);
    ctx.stroke();
  }

  function drawStadium(ctx, sp, s, k) {
    const e = sp.ellipse, cx = e.cx, cy = e.cy;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = "rgba(20,20,18,.16)";
    ctx.beginPath(); ctx.ellipse(10, 12, e.rx, e.ry, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#b45f4c";
    ctx.beginPath(); ctx.ellipse(0, 0, e.rx, e.ry, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#c98a6a";
    ctx.beginPath(); ctx.ellipse(0, 0, e.rx * 0.86, e.ry * 0.86, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#96b468";
    ctx.beginPath(); ctx.ellipse(0, 0, e.rx * 0.62, e.ry * 0.6, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(250,250,242,.65)";
    ctx.lineWidth = lineW(k, 2.2, 0.6);
    ctx.beginPath(); ctx.ellipse(0, 0, e.rx * 0.5, e.ry * 0.48, 0, 0, 6.2832); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-e.rx * 0.24, 0); ctx.lineTo(e.rx * 0.24, 0);
    ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 0, e.rx * 0.17, e.ry * 0.4, 0, 0, 6.2832); ctx.stroke();
    // 관중석 줄
    ctx.strokeStyle = "rgba(90,56,46,.35)";
    ctx.lineWidth = lineW(k, 1.2, 0.5);
    for (let i = 0; i < 4; i++) {
      const f = 0.7 + i * 0.055;
      ctx.beginPath(); ctx.ellipse(0, 0, e.rx * f, e.ry * f, 0, 0, 6.2832); ctx.stroke();
    }
    ctx.restore();
  }

  function drawYard(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    ctx.fillStyle = "rgba(20,22,20,.13)";
    ctx.fillRect(r.x0 + 8, r.y0 + 9, r.w, r.h);
    ctx.fillStyle = "#9d9c95";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(56,56,52,.4)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    const horiz = sp.trackAxis !== "y";
    const n = horiz ? 6 : 7;
    for (let i = 0; i < n; i++) {
      const t = (i + 1) / (n + 1);
      if (horiz) {
        const y = r.y0 + r.h * t;
        ctx.fillStyle = "#77766f";
        ctx.fillRect(r.x0 + 30, y - 13, r.w - 60, 26);
        ctx.strokeStyle = "#d7d4c8";
        ctx.lineWidth = lineW(k, 1.6, 0.5);
        ctx.beginPath();
        ctx.moveTo(r.x0 + 40, y - 4); ctx.lineTo(r.x1 - 40, y - 4);
        ctx.moveTo(r.x0 + 40, y + 4); ctx.lineTo(r.x1 - 40, y + 4);
        ctx.stroke();
        ctx.strokeStyle = "rgba(50,50,46,.5)";
        ctx.lineWidth = lineW(k, 1, 0.4);
        ctx.beginPath();
        for (let x = r.x0 + 52; x < r.x1 - 40; x += 24) { ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); }
        ctx.stroke();
      } else {
        const x = r.x0 + r.w * t;
        ctx.fillStyle = "#77766f";
        ctx.fillRect(x - 13, r.y0 + 30, 26, r.h - 60);
        ctx.strokeStyle = "#d7d4c8";
        ctx.lineWidth = lineW(k, 1.6, 0.5);
        ctx.beginPath();
        ctx.moveTo(x - 4, r.y0 + 40); ctx.lineTo(x - 4, r.y1 - 40);
        ctx.moveTo(x + 4, r.y0 + 40); ctx.lineTo(x + 4, r.y1 - 40);
        ctx.stroke();
      }
    }
    // 열차/창고
    const rnd = CV.helpers.mulberry32(77001 + Math.round(r.x0));
    const carCols = ["#8a5a4f", "#4f6a80", "#6d7a5e", "#8a7a5a"];
    for (let i = 0; i < 8; i++) {
      const y = r.y0 + 50 + rnd() * (r.h - 120);
      const x = r.x0 + 70 + rnd() * (r.w - 400);
      ctx.fillStyle = carCols[Math.floor(rnd() * carCols.length)];
      ctx.fillRect(x, y, 105, 21);
      ctx.fillStyle = "rgba(240,240,235,.35)";
      ctx.fillRect(x + 8, y + 5, 88, 4);
    }
    for (let i = 0; i < 2; i++) {
      const wx = r.x0 + 40 + i * (r.w * 0.46);
      ctx.fillStyle = "#c5c0b2";
      ctx.fillRect(wx, r.y1 - 98, r.w * 0.34, 74);
      ctx.strokeStyle = "rgba(80,76,68,.35)";
      ctx.lineWidth = lineW(k, 1.4, 0.5);
      ctx.strokeRect(wx, r.y1 - 98, r.w * 0.34, 74);
    }
  }

  function drawPort(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    ctx.fillStyle = "rgba(20,22,20,.12)";
    ctx.fillRect(r.x0 + 7, r.y0 + 8, r.w, r.h);
    ctx.fillStyle = "#a8aaa4";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(58,60,58,.35)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    const rnd = CV.helpers.mulberry32(81001 + Math.round(r.x0));
    const cols = ["#b35e4f", "#4f6f9a", "#c2a44e", "#5f8a6a", "#8a7a5a"];
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 9; col++) {
        if (rnd() < 0.2) continue;
        const x = r.x0 + 26 + col * (r.w - 52) / 9;
        const y = r.y0 + 22 + row * (r.h - 44) / 4;
        ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
        ctx.fillRect(x, y, 38, 16);
        ctx.strokeStyle = "rgba(255,255,255,.25)";
        ctx.lineWidth = lineW(k, 1, 0.4);
        ctx.strokeRect(x, y, 38, 16);
      }
    }
    // 크레인
    for (let i = 0; i < 3; i++) {
      const x = r.x0 + r.w * (0.2 + i * 0.3);
      ctx.strokeStyle = "#c58e3b";
      ctx.lineWidth = lineW(k, 5, 0.8);
      ctx.beginPath();
      ctx.moveTo(x, r.y1 - 10); ctx.lineTo(x, r.y0 + 24);
      ctx.moveTo(x, r.y0 + 24); ctx.lineTo(x + r.w * 0.12, r.y0 + 24);
      ctx.stroke();
      ctx.strokeStyle = "rgba(90,70,40,.6)";
      ctx.lineWidth = lineW(k, 1.5, 0.5);
      ctx.beginPath(); ctx.moveTo(x + r.w * 0.1, r.y0 + 24); ctx.lineTo(x + r.w * 0.1, r.y0 + 58); ctx.stroke();
    }
  }

  function drawPlaza(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    const cx = r.x0 + r.w / 2, cy = r.y0 + r.h / 2;
    ctx.fillStyle = "rgba(222,216,201,.9)";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(120,112,96,.22)";
    ctx.lineWidth = lineW(k, 1.2, 0.5);
    for (let x = r.x0 + 26; x < r.x1; x += 44) { ctx.beginPath(); ctx.moveTo(x, r.y0 + 6); ctx.lineTo(x, r.y1 - 6); ctx.stroke(); }
    for (let y = r.y0 + 26; y < r.y1; y += 44) { ctx.beginPath(); ctx.moveTo(r.x0 + 6, y); ctx.lineTo(r.x1 - 6, y); ctx.stroke(); }
    if (sp.tone === "market") {
      // 시장 광장: 가장자리 노점 + 중앙 광장
      const rnd = CV.helpers.mulberry32(7211 + Math.round(r.x0));
      const cols = ["#c98a6a", "#d8d2c2", "#9aae7a", "#b46a52"];
      for (let side = 0; side < 2; side++) {
        const y = side === 0 ? r.y0 + 22 : r.y1 - 34;
        for (let i = 0; i < 8; i++) {
          const x = r.x0 + 24 + i * (r.w - 48) / 7;
          ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
          ctx.fillRect(x, y, 26, 11);
          ctx.fillStyle = "rgba(255,255,255,.3)";
          ctx.fillRect(x + 3, y + 2, 20, 3);
        }
      }
      ctx.fillStyle = "rgba(160,184,118,.5)";
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(r.w, r.h) * 0.12, 0, 6.2832); ctx.fill();
      return;
    }
    if (sp.tone === "statue") {
      ctx.fillStyle = "#b9b2a2";
      ctx.beginPath(); ctx.arc(cx, cy, Math.min(r.w, r.h) * 0.1, 0, 6.2832); ctx.fill();
      ctx.fillStyle = "#8d8778";
      ctx.fillRect(cx - 8, cy - 6, 16, 20);
      ctx.beginPath(); ctx.arc(cx, cy - 14, 7, 0, 6.2832); ctx.fill();
      return;
    }
    ctx.fillStyle = "#7fb6c9";
    ctx.beginPath(); ctx.arc(cx, cy, Math.min(r.w, r.h) * 0.16, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.6)";
    ctx.lineWidth = lineW(k, 1.4, 0.5);
    ctx.beginPath(); ctx.arc(cx, cy, Math.min(r.w, r.h) * 0.1, 0, 6.2832); ctx.stroke();
  }

  function drawCathedral(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    ctx.fillStyle = "rgba(213,202,180,.95)";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(98,84,66,.35)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    const cx = r.x0 + r.w / 2, cy = r.y0 + r.h / 2;
    ctx.fillStyle = "#d8c9ab";
    ctx.fillRect(cx - r.w * 0.42, cy - r.h * 0.1, r.w * 0.84, r.h * 0.2);
    ctx.fillRect(cx - r.w * 0.1, cy - r.h * 0.44, r.w * 0.2, r.h * 0.8);
    ctx.fillStyle = "#8c7a5c";
    ctx.beginPath(); ctx.arc(cx, cy - r.h * 0.1, r.w * 0.12, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(255,248,230,.6)";
    ctx.lineWidth = lineW(k, 1.3, 0.5);
    ctx.beginPath(); ctx.arc(cx, cy - r.h * 0.1, r.w * 0.07, 0, 6.2832); ctx.stroke();
  }


  function drawMuseum(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
    const maritime = sp.tone === "maritime";
    const library = sp.tone === "library";
    const wall = maritime ? "#cdd5d4" : library ? "#d8cdb8" : "#d9cfb8";
    const roof = maritime ? "#7897a0" : library ? "#a98a62" : "#a8956f";
    // 앞마당
    ctx.fillStyle = "rgba(221,215,201,.9)";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(110,102,86,.3)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    // 좌우 날개
    const wingW = r.w * 0.28, wingH = r.h * 0.42;
    for (const sx of [r.x0 + r.w * 0.08, r.x1 - r.w * 0.08 - wingW]) {
      ctx.fillStyle = "rgba(20,22,18,.12)";
      ctx.fillRect(sx + 8, cy - wingH / 2 + 8, wingW, wingH);
      ctx.fillStyle = wall;
      ctx.fillRect(sx, cy - wingH / 2, wingW, wingH);
      ctx.strokeStyle = "rgba(80,74,62,.35)";
      ctx.lineWidth = lineW(k, 1.4, 0.5);
      ctx.strokeRect(sx, cy - wingH / 2, wingW, wingH);
    }
    // 중앙 몸체
    const bw = r.w * 0.34, bh = r.h * 0.56;
    const bx = cx - bw / 2, by = cy - bh / 2;
    ctx.fillStyle = "rgba(20,22,18,.14)";
    ctx.fillRect(bx + 9, by + 10, bw, bh);
    ctx.fillStyle = wall;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "rgba(80,74,62,.4)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(bx, by, bw, bh);
    // 열주
    ctx.strokeStyle = "rgba(100,90,72,.35)";
    ctx.lineWidth = lineW(k, 1.2, 0.45);
    for (let i = 0; i < 6; i++) {
      const x = bx + 8 + i * (bw - 16) / 5;
      ctx.beginPath(); ctx.moveTo(x, by + bh * 0.3); ctx.lineTo(x, by + bh); ctx.stroke();
    }
    // 돔
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.ellipse(cx, by + bh * 0.24, bw * 0.32, bh * 0.22, 0, 0, 6.2832);
    ctx.fill();
    ctx.strokeStyle = "rgba(250,246,232,.55)";
    ctx.lineWidth = lineW(k, 1.5, 0.5);
    ctx.beginPath(); ctx.ellipse(cx, by + bh * 0.24, bw * 0.18, bh * 0.12, 0, 0, 6.2832); ctx.stroke();
    // 계단
    ctx.fillStyle = "rgba(205,198,184,.9)";
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(bx + bw * 0.2 - i * 6, r.y1 - 18 + i * 5, bw * 0.6 + i * 12, 5);
    }
    // 해양박물관: 돛/선체 모티프
    if (maritime) {
      ctx.strokeStyle = "rgba(60,96,108,.55)";
      ctx.lineWidth = lineW(k, 2.4, 0.6);
      ctx.beginPath();
      ctx.moveTo(cx, by - bh * 0.1); ctx.lineTo(cx, by + bh * 0.05);
      ctx.moveTo(cx - bw * 0.18, by - bh * 0.02); ctx.lineTo(cx + bw * 0.1, by + bh * 0.02);
      ctx.stroke();
    }
  }

  function drawCityHall(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
    ctx.fillStyle = "rgba(222,216,201,.92)";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(110,102,86,.3)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    // 좌우 관청동
    const wingW = r.w * 0.3, wingH = r.h * 0.38;
    for (const sx of [r.x0 + r.w * 0.06, r.x1 - r.w * 0.06 - wingW]) {
      ctx.fillStyle = "rgba(20,22,18,.12)";
      ctx.fillRect(sx + 8, cy - wingH / 2 + 8, wingW, wingH);
      ctx.fillStyle = "#d8cdb8";
      ctx.fillRect(sx, cy - wingH / 2, wingW, wingH);
      ctx.strokeStyle = "rgba(80,74,62,.35)";
      ctx.lineWidth = lineW(k, 1.4, 0.5);
      ctx.strokeRect(sx, cy - wingH / 2, wingW, wingH);
    }
    // 중앙동
    const bw = r.w * 0.3, bh = r.h * 0.46;
    const bx = cx - bw / 2, by = cy - bh / 2 + 12;
    ctx.fillStyle = "rgba(20,22,18,.14)";
    ctx.fillRect(bx + 8, by + 9, bw, bh);
    ctx.fillStyle = "#ded3bf";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "rgba(80,74,62,.4)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(bx, by, bw, bh);
    // 시계탑
    const tw = bw * 0.46, th = r.h * 0.34;
    ctx.fillStyle = "#c9b48e";
    ctx.fillRect(cx - tw / 2, by - th, tw, th);
    ctx.strokeStyle = "rgba(80,74,62,.4)";
    ctx.lineWidth = lineW(k, 1.4, 0.5);
    ctx.strokeRect(cx - tw / 2, by - th, tw, th);
    ctx.fillStyle = "#8d7a5a";
    ctx.beginPath(); ctx.arc(cx, by - th * 0.56, th * 0.2, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(250,246,232,.7)";
    ctx.lineWidth = lineW(k, 1.2, 0.45);
    ctx.beginPath(); ctx.arc(cx, by - th * 0.56, th * 0.14, 0, 6.2832); ctx.stroke();
    // 중앙 돔
    ctx.fillStyle = "#9b8a68";
    ctx.beginPath(); ctx.arc(cx, by + bh * 0.18, bw * 0.2, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(250,246,232,.55)";
    ctx.beginPath(); ctx.arc(cx, by + bh * 0.18, bw * 0.12, 0, 6.2832); ctx.stroke();
    // 계단
    ctx.fillStyle = "rgba(205,198,184,.9)";
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(bx + bw * 0.2 - i * 6, r.y1 - 18 + i * 5, bw * 0.6 + i * 12, 5);
    }
  }

  function drawOpera(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    const cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2;
    ctx.fillStyle = "rgba(222,216,201,.92)";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(110,102,86,.3)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    // 곡선 오페라 하우스
    ctx.fillStyle = "rgba(20,22,18,.14)";
    ctx.beginPath(); ctx.ellipse(cx + 9, cy + 10, r.w * 0.32, r.h * 0.3, 0, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#d8cdb8";
    ctx.beginPath(); ctx.ellipse(cx, cy, r.w * 0.32, r.h * 0.3, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(80,74,62,.4)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.stroke();
    // 지붕
    ctx.fillStyle = "#b8a17e";
    ctx.beginPath(); ctx.ellipse(cx, cy - r.h * 0.04, r.w * 0.24, r.h * 0.2, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(250,246,232,.5)";
    ctx.lineWidth = lineW(k, 1.4, 0.5);
    ctx.beginPath(); ctx.ellipse(cx, cy - r.h * 0.04, r.w * 0.14, r.h * 0.12, 0, 0, 6.2832); ctx.stroke();
    // 열주 파사드
    ctx.strokeStyle = "rgba(100,90,72,.4)";
    ctx.lineWidth = lineW(k, 1.2, 0.45);
    for (let i = 0; i < 7; i++) {
      const a = lerp(-0.7, 0.7, i / 6);
      const x = cx + Math.cos(a) * r.w * 0.33;
      const y = cy + r.h * 0.26;
      ctx.beginPath(); ctx.moveTo(x, y - r.h * 0.18); ctx.lineTo(x, y); ctx.stroke();
    }
    // 광장 계단
    ctx.fillStyle = "rgba(205,198,184,.9)";
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(cx - r.w * 0.24 - i * 6, r.y1 - 18 + i * 5, r.w * 0.48 + i * 12, 5);
    }
  }

  function drawStation(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    ctx.fillStyle = "#9e9b90";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(60,58,52,.35)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    // 선로
    for (let i = 0; i < 4; i++) {
      const y = r.y0 + r.h * (0.66 + i * 0.075);
      ctx.fillStyle = "#77766f";
      ctx.fillRect(r.x0 + 20, y - 7, r.w - 40, 14);
      ctx.strokeStyle = "#d7d4c8";
      ctx.lineWidth = lineW(k, 1.2, 0.45);
      ctx.beginPath(); ctx.moveTo(r.x0 + 26, y - 2); ctx.lineTo(r.x1 - 26, y - 2); ctx.stroke();
    }
    // 역사
    ctx.fillStyle = "#d7cdb8";
    ctx.fillRect(r.x0 + r.w * 0.14, r.y0 + r.h * 0.12, r.w * 0.72, r.h * 0.42);
    ctx.strokeStyle = "rgba(92,84,70,.35)";
    ctx.strokeRect(r.x0 + r.w * 0.14, r.y0 + r.h * 0.12, r.w * 0.72, r.h * 0.42);
    ctx.fillStyle = "#a89474";
    ctx.fillRect(r.x0 + r.w * 0.42, r.y0 + r.h * 0.08, r.w * 0.16, r.h * 0.5);
    ctx.strokeStyle = "rgba(255,248,232,.5)";
    ctx.lineWidth = lineW(k, 1.2, 0.45);
    for (let i = 0; i < 6; i++) {
      const x = r.x0 + r.w * (0.2 + i * 0.1);
      ctx.beginPath(); ctx.moveTo(x, r.y0 + r.h * 0.16); ctx.lineTo(x, r.y0 + r.h * 0.5); ctx.stroke();
    }
  }

  function drawMarina(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    // 물 위 정박지
    ctx.fillStyle = "rgba(36,88,104,.55)";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    for (let i = 0; i < 5; i++) {
      const x = r.x0 + r.w * (0.12 + i * 0.19);
      ctx.fillStyle = "#d7c9a9";
      ctx.fillRect(x - 5, r.y0 + 16, 10, r.h - 32);
      // 보트
      for (let j = 0; j < 3; j++) {
        const y = r.y0 + 34 + j * (r.h - 70) / 2;
        ctx.fillStyle = j % 2 ? "#e4ded0" : "#cfc6b5";
        ctx.beginPath();
        ctx.ellipse(x + (j % 2 ? 16 : -16), y, 22, 8, 0, 0, 6.2832);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,.6)";
        ctx.fillRect(x + (j % 2 ? 8 : -24), y - 2, 16, 3);
      }
    }
  }

  function drawLighthouse(ctx, sp, s, k) {
    const c = sp.circle;
    ctx.fillStyle = "rgba(20,20,18,.15)";
    ctx.beginPath(); ctx.arc(c.cx + 6, c.cy + 7, c.r, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#e4ded0";
    ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#b8584c";
    ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r * 0.66, 0, 6.2832); ctx.fill();
    ctx.fillStyle = "#f4ead0";
    ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r * 0.36, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(90,80,66,.5)";
    ctx.lineWidth = lineW(k, 1.4, 0.5);
    ctx.beginPath(); ctx.arc(c.cx, c.cy, c.r, 0, 6.2832); ctx.stroke();
  }


  function drawMarket(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    const fish = sp.tone === "fish";
    // 포장
    ctx.fillStyle = "#ddd7c9";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(110,102,86,.28)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(120,112,96,.16)";
    ctx.lineWidth = lineW(k, 1, 0.45);
    for (let x = r.x0 + 24; x < r.x1; x += 42) { ctx.beginPath(); ctx.moveTo(x, r.y0 + 5); ctx.lineTo(x, r.y1 - 5); ctx.stroke(); }
    for (let y = r.y0 + 24; y < r.y1; y += 42) { ctx.beginPath(); ctx.moveTo(r.x0 + 5, y); ctx.lineTo(r.x1 - 5, y); ctx.stroke(); }
    // 중앙 시장 홀
    const hx = r.x0 + r.w * 0.14, hy = r.y0 + r.h * 0.26;
    const hw = r.w * 0.72, hh = r.h * 0.44;
    ctx.fillStyle = "rgba(20,22,18,.14)";
    ctx.fillRect(hx + 8, hy + 9, hw, hh);
    ctx.fillStyle = fish ? "#5f8794" : "#b46a52";
    ctx.fillRect(hx, hy, hw, hh);
    ctx.strokeStyle = "rgba(60,56,48,.4)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(hx, hy, hw, hh);
    ctx.strokeStyle = "rgba(250,244,230,.45)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.beginPath();
    ctx.moveTo(hx + hw * 0.5, hy + 6); ctx.lineTo(hx + hw * 0.5, hy + hh - 6);
    ctx.stroke();
    for (let i = 1; i < 5; i++) {
      const y = hy + hh * i / 5;
      ctx.beginPath(); ctx.moveTo(hx + 6, y); ctx.lineTo(hx + hw - 6, y); ctx.stroke();
    }
    // 노점 아케이드
    const cols = fish ? ["#7fa3ad", "#d8d2c2", "#5f8794"] : ["#c98a6a", "#e0d6c2", "#b46a52", "#9aae7a"];
    const rnd = CV.helpers.mulberry32(6141 + Math.round(r.x0));
    for (let side = 0; side < 2; side++) {
      const y = side === 0 ? r.y0 + 22 : r.y1 - 34;
      for (let i = 0; i < 7; i++) {
        const x = r.x0 + 22 + i * (r.w - 44) / 6;
        ctx.fillStyle = cols[Math.floor(rnd() * cols.length)];
        ctx.fillRect(x, y, 28, 12);
        ctx.fillStyle = "rgba(255,255,255,.3)";
        ctx.fillRect(x + 3, y + 2, 22, 3);
      }
    }
    // 상자/바구니
    for (let i = 0; i < 8; i++) {
      const x = r.x0 + 20 + rnd() * (r.w - 40);
      const y = r.y0 + 18 + rnd() * (r.h - 36);
      if (x > hx - 8 && x < hx + hw + 8 && y > hy - 8 && y < hy + hh + 8) continue;
      ctx.fillStyle = rnd() < 0.5 ? "#9a7a52" : "#c7b48e";
      ctx.fillRect(x - 5, y - 4, 10, 8);
    }
  }

  function drawTerminal(ctx, sp, s, k) {
    const r = rectSpecialRect(sp);
    // 포장
    ctx.fillStyle = "#d9d4c7";
    ctx.fillRect(r.x0, r.y0, r.w, r.h);
    ctx.strokeStyle = "rgba(100,94,80,.3)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(r.x0, r.y0, r.w, r.h);
    // 터미널 건물
    const bx = r.x0 + r.w * 0.12, by = r.y0 + r.h * 0.16;
    const bw = r.w * 0.76, bh = r.h * 0.42;
    ctx.fillStyle = "rgba(20,22,18,.14)";
    ctx.fillRect(bx + 8, by + 9, bw, bh);
    ctx.fillStyle = "#d8cdb8";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "rgba(80,74,62,.4)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.strokeRect(bx, by, bw, bh);
    // 지붕 능선
    ctx.strokeStyle = "rgba(110,96,74,.4)";
    ctx.lineWidth = lineW(k, 1.4, 0.5);
    ctx.beginPath(); ctx.moveTo(bx + 6, by + bh * 0.5); ctx.lineTo(bx + bw - 6, by + bh * 0.5); ctx.stroke();
    // 캐노피
    ctx.fillStyle = "rgba(245,240,228,.8)";
    for (let i = 0; i < 5; i++) {
      ctx.fillRect(bx + 10 + i * (bw - 20) / 5, by + bh, (bw - 20) / 5 - 3, 10);
    }
    // 중앙 시계탑
    const cx = bx + bw * 0.5;
    ctx.fillStyle = "#c9b48e";
    ctx.fillRect(cx - 14, by - 34, 28, 40);
    ctx.fillStyle = "#8d7a5a";
    ctx.beginPath(); ctx.arc(cx, by - 18, 10, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(250,246,232,.7)";
    ctx.lineWidth = lineW(k, 1.2, 0.45);
    ctx.beginPath(); ctx.arc(cx, by - 18, 7, 0, 6.2832); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, by - 18); ctx.lineTo(cx, by - 23); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, by - 18); ctx.lineTo(cx + 4, by - 16); ctx.stroke();
    // 계류 볼라드/안내선
    ctx.fillStyle = "rgba(90,84,70,.5)";
    for (let i = 0; i < 4; i++) {
      const x = r.x0 + r.w * (0.16 + i * 0.22);
      ctx.fillRect(x - 2, r.y1 - 18, 4, 8);
    }
  }

  function drawIsland(ctx, sp, k) {
    const e = sp.ellipse;
    ctx.save();
    ctx.translate(e.cx, e.cy);
    ctx.rotate(sp.rot || 0);
    // 모래 둑
    ctx.fillStyle = "#d8cfb4";
    ctx.beginPath(); ctx.ellipse(0, 0, e.rx + 18, e.ry + 18, 0, 0, 6.2832); ctx.fill();
    // 육지
    ctx.fillStyle = "#a9bf7c";
    ctx.beginPath(); ctx.ellipse(0, 0, e.rx, e.ry, 0, 0, 6.2832); ctx.fill();
    ctx.strokeStyle = "rgba(74,96,50,.4)";
    ctx.lineWidth = lineW(k, 2, 0.55);
    ctx.stroke();
    // 빌라
    const rnd = CV.helpers.mulberry32(9123 + Math.round(e.cx));
    for (let i = 0; i < (sp.villas || 5); i++) {
      const a = rnd() * 6.2832, rr = Math.sqrt(rnd()) * 0.6;
      const x = Math.cos(a) * e.rx * rr, y = Math.sin(a) * e.ry * rr;
      ctx.fillStyle = "#d9ccb4";
      ctx.fillRect(x - 14, y - 9, 28, 18);
      ctx.strokeStyle = "rgba(90,80,66,.4)";
      ctx.lineWidth = lineW(k, 1, 0.45);
      ctx.strokeRect(x - 14, y - 9, 28, 18);
    }
    // 나무
    for (let i = 0; i < 8; i++) {
      const a = rnd() * 6.2832, rr = 0.45 + rnd() * 0.45;
      drawTree(ctx, k, Math.cos(a) * e.rx * rr, Math.sin(a) * e.ry * rr, 6, "#5c7c42");
    }
    ctx.restore();
  }

  // ===========================================================================
  // 나무 / 격자 / 라벨
  // ===========================================================================
  function drawTree(ctx, k, x, y, r, c) {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.2832); ctx.fill();
    if (r > 4) {
      ctx.fillStyle = "rgba(210,232,168,.28)";
      ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.25, r * 0.5, 0, 6.2832); ctx.fill();
    }
  }

  function drawTrees(ctx, s, k, vis) {
    const map = s.map || CV.MAP;
    for (const t of s.trees) {
      if (t.x < -50 || t.y < -50 || t.x > map.w + 50 || t.y > map.h + 50) continue;
      drawTree(ctx, k, t.x, t.y, t.r, t.c);
    }
  }

  function drawGrid(ctx, k, map) {
    map = map || CV.MAP;
    ctx.strokeStyle = "rgba(255,255,255,.14)";
    ctx.lineWidth = lineW(k, 1.2, 0.5);
    ctx.beginPath();
    for (let x = 0; x <= map.w; x += 500) { ctx.moveTo(x, 0); ctx.lineTo(x, map.h); }
    for (let y = 0; y <= map.h; y += 500) { ctx.moveTo(0, y); ctx.lineTo(map.w, y); }
    ctx.stroke();
  }

  function drawLabels(ctx, cw, ch, view, s, opts) {
    const k = view.k, ox = view.ox, oy = view.oy;
    const showMinor = k > 0.16;
    const showRoad = k > 0.21;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const font = (size, weight) => `${weight || 600} ${size}px "Pretendard","Apple SD Gothic Neo","Malgun Gothic",system-ui,sans-serif`;

    for (const l of s.labels) {
      if (l.kind === "minor" && !showMinor) continue;
      if (l.kind === "road" && !showRoad) continue;
      const x = ox + l.x * k, y = oy + l.y * k;
      if (x < -140 || y < -60 || x > cw + 140 || y > ch + 60) continue;

      if (l.kind === "district") {
        const text = l.text;
        const size = 11;
        ctx.font = font(size, 700);
        const tw = ctx.measureText(text).width;
        const padX = 8, padY = 4, w = tw + padX * 2, h = size + padY * 2;
        ctx.fillStyle = "rgba(30,36,33,.84)";
        rr(ctx, x - w / 2, y - h / 2, w, h, 5); ctx.fill();
        ctx.strokeStyle = "rgba(240,234,214,.18)";
        ctx.lineWidth = 1;
        rr(ctx, x - w / 2, y - h / 2, w, h, 5); ctx.stroke();
        ctx.fillStyle = "#f1ead6";
        ctx.fillText(text, x, y + 0.5);
        continue;
      }

      let size = 10, weight = 700, color = "#37352e";
      if (l.kind === "water") { size = 11; color = "#1f627c"; weight = 700; }
      else if (l.kind === "minor") { size = l.size || 8; weight = 600; color = "#4a4a40"; }
      else if (l.kind === "road") { size = l.size || 8; weight = 600; color = "#5a574c"; }
      else if (l.kind === "landmark") { size = l.size || 10; weight = 700; color = "#37352e"; }
      if (l.size && l.kind !== "minor" && l.kind !== "road") size = l.size;
      ctx.font = font(size, weight);
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = "rgba(248,244,232,.82)";
      ctx.strokeText(l.text, x, y);
      ctx.fillStyle = color;
      ctx.fillText(l.text, x, y);
    }
    ctx.restore();
  }

  return { drawScheme };
});
