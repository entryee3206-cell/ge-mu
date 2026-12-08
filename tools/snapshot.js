#!/usr/bin/env node
/* =============================================================================
 * snapshot.js — 도시 구조 설계안 A/B/C를 PNG로 렌더 (검수/공유용)
 *
 * 사용:
 *   NODE_PATH=/tmp/opencode/canvas/node_modules node tools/snapshot.js
 *
 * 결과: tools/previews/
 *   A-full.png / B-full.png / C-full.png
 *   A-center.png / B-center.png / C-center.png
 *   A-water.png / B-water.png / C-water.png
 *   compare.png  (3안 한 장 비교)
 * ============================================================================= */
const fs = require("fs");
const path = require("path");

let createCanvas;
try {
  ({ createCanvas } = require("@napi-rs/canvas"));
} catch (e) {
  console.error("✗ @napi-rs/canvas 가 필요합니다.");
  console.error("  mkdir -p /tmp/opencode/canvas && cd /tmp/opencode/canvas && npm init -y && npm i @napi-rs/canvas");
  console.error("  NODE_PATH=/tmp/opencode/canvas/node_modules node tools/snapshot.js");
  process.exit(1);
}

const CV = require("./city-variants.js");
const MR = require("./variants-render.js");
const MAP = CV.MAP;

const OUT = path.join(__dirname, "previews");
fs.mkdirSync(OUT, { recursive: true });

function viewFor(cw, ch, vp, pad) {
  pad = pad == null ? 0 : pad;
  const k = Math.min((cw - pad * 2) / vp.w, (ch - pad * 2) / vp.h);
  return {
    k,
    ox: (cw - vp.w * k) / 2 - vp.x * k,
    oy: (ch - vp.h * k) / 2 - vp.y * k
  };
}

const BASE = {
  roads: true, lots: true, parks: true, water: true, bridges: true,
  districts: true, boundaries: true, labels: true, trees: true,
  piers: true, specials: true, grid: false, time: 3.2
};

function render(name, cw, ch, scheme, vp, opts) {
  const canvas = createCanvas(cw, ch);
  const ctx = canvas.getContext("2d");
  const view = viewFor(cw, ch, vp, 18);
  MR.drawScheme(ctx, cw, ch, view, scheme, Object.assign({}, BASE, opts || {}));
  const file = path.join(OUT, name + ".png");
  fs.writeFileSync(file, canvas.toBuffer("image/png"));
  console.log("✓", path.relative(process.cwd(), file), `${cw}×${ch}`, `k=${view.k.toFixed(3)}`);
}

const CENTER = {
  A2: { x: 2000, y: 2500, w: 4600, h: 2600 },
  A: { x: 2550, y: 6150, w: 5400, h: 2750 },
  B: { x: 2600, y: 420, w: 6200, h: 5550 },
  C: { x: 2650, y: 1900, w: 5400, h: 4350 }
};
const WATER = {
  A2: { x: 350, y: 3450, w: 6900, h: 1900 },
  A: { x: 400, y: 5150, w: 7800, h: 1900 },
  B: { x: 1600, y: 5450, w: 8200, h: 2100 },
  C: { x: 5600, y: 5150, w: 5800, h: 3850 }
};

for (const s of CV.SCHEMES) {
  const map = s.map || CV.MAP;
  render(s.id + "-full", 1600, 1263, s, { x: 0, y: 0, w: map.w, h: map.h });
  render(s.id + "-center", 1400, 900, s, CENTER[s.id]);
  render(s.id + "-water", 1500, 820, s, WATER[s.id]);
}
// A′ 상세 크롭
{
  const s = CV.SCHEMES.find(x => x.id === "A2");
  render("A2-south", 1600, 780, s, { x: 2000, y: 4000, w: 4600, h: 2000 });
  render("A2-west", 1500, 900, s, { x: 0, y: 4100, w: 3000, h: 1850 });
  render("A2-harbor", 1500, 1000, s, { x: 4700, y: 4050, w: 2900, h: 1950 });
  render("A2-north", 1800, 860, s, { x: 0, y: 0, w: 7600, h: 3600 });
}

// 4안 비교 시트
{
  const cw = 2200, ch = 620, pad = 22, labelH = 54;
  const canvas = createCanvas(cw, ch);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0b0d12";
  ctx.fillRect(0, 0, cw, ch);
  const panelW = (cw - pad * (CV.SCHEMES.length + 1)) / CV.SCHEMES.length;
  const panelH = ch - pad * 2 - labelH;
  CV.SCHEMES.forEach((s, i) => {
    const x = pad + i * (panelW + pad);
    const y = pad;
    const map = s.map || CV.MAP;
    const view = viewFor(panelW, panelH, { x: 0, y: 0, w: map.w, h: map.h }, 4);
    ctx.save();
    ctx.translate(x, y);
    MR.drawScheme(ctx, panelW, panelH, view, s, Object.assign({}, BASE, { labels: true, time: 2.2 }));
    ctx.restore();

    ctx.fillStyle = "#e6ebf3";
    ctx.font = "700 18px 'DejaVu Sans', sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(s.id + " · " + s.name, x + 4, y + panelH + 28);
    ctx.fillStyle = "#8d99aa";
    ctx.font = "11px 'DejaVu Sans', sans-serif";
    ctx.fillText("LOTS " + s.stats.lots.toLocaleString("en-US") +
      "  ·  ROADS " + s.stats.roads + "  ·  PARK " + s.stats.parkPct + "%" +
      "  ·  WATER " + s.stats.waterPct + "%  ·  BRIDGES " + s.stats.bridges, x + 4, y + panelH + 46);
  });
  const file = path.join(OUT, "compare.png");
  fs.writeFileSync(file, canvas.toBuffer("image/png"));
  console.log("✓", path.relative(process.cwd(), file), `${cw}×${ch}`);
}
