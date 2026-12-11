#!/usr/bin/env node
/* =============================================================================
 * mapshot.js — 실제 게임 렌더러로 맵 전체 스크린샷(PNG)을 뽑는 헤드리스 도구
 *
 *   node tools/mapshot.js <out.png> [cx] [cy] [zoom] [w] [h] [frames]
 *
 *  - smoke.js와 같은 vm 샌드박스를 쓰되, 메인 캔버스만 @napi-rs/canvas 실캔버스로
 *    바꿔 게임의 draw 코드가 그대로 픽셀을 만든다.
 *  - 카메라/줌은 게임 쪽 디버그 훅(window.__mapView48)으로 고정한다.
 *    (src/90-update.js 카메라 블록 — 훅이 없으면 플레이어를 따라간다)
 *  - 출력은 tools/previews/ 아래 PNG.
 * ============================================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "city-sandbox-v30.html"), "utf8");
const m = html.match(/<script>\(\(\) => \{([\s\S]*)\}\)\(\);<\/script>/);
if (!m) { console.error("✗ 번들을 찾지 못함 — 먼저 node tools/build.js"); process.exit(1); }
const bundle = m[1];

let napi;
for (const p of ["@napi-rs/canvas", "C:/Users/jungju/AppData/Local/Temp/opencode/canvas/node_modules/@napi-rs/canvas"]) {
  try { napi = require(p); break; } catch (e) {}
}
if (!napi) { console.error("✗ @napi-rs/canvas 필요"); process.exit(1); }
const { createCanvas, Path2D } = napi;

const argv = process.argv.slice(2);
const OUT = path.resolve(ROOT, argv[0] || "tools/previews/mapshot.png");
const CX = +(argv[1] || 3800), CY = +(argv[2] || 1900), ZOOM = +(argv[3] || 0.25);
const VW = +(argv[4] || 1950), VH = +(argv[5] || 1000);
const FRAMES = +(argv[6] || 90);
const STAGE = +(argv[7] || 0); // 0=그대로, 2/3=검수 단계 강제

const mainCanvas = createCanvas(VW, VH);
const mainCtx = mainCanvas.getContext("2d");

const Omni = new Proxy(function () {}, {
  get(t, p) {
    if (p === Symbol.toPrimitive) return () => 0;
    if (p === "valueOf") return () => 0;
    if (p === "toString") return () => "";
    if (p === "then") return undefined;
    return Omni;
  },
  apply() { return Omni; }, construct() { return Omni; }, set() { return true; },
});

function makeEl(id = "", tag = "") {
  const isCanvas = tag === "canvas" || id === "c" || id === "minimap";
  const el = {
    id, tagName: tag ? tag.toUpperCase() : "DIV", children: [], handlers: {}, dataset: {},
    value: "", disabled: false, className: "", scrollTop: 0, scrollLeft: 0,
    get childElementCount() { return this.children.length; },
    get innerHTML() { return this._html || ""; },
    set innerHTML(v) { this._html = String(v); this.children = []; },
    get innerText() { return this._html || ""; },
    set innerText(v) { this._html = String(v); },
    get textContent() { return this._html || ""; },
    set textContent(v) { this._html = String(v); },
    get firstChild() { return this.children[0] ?? null; },
    get lastChild() { return this.children[this.children.length - 1] ?? null; },
    get offsetWidth() { return VW; }, get offsetHeight() { return VH; },
    get clientWidth() { return VW; }, get clientHeight() { return VH; },
    get parentNode() { return this._parent || (this._parent = makeEl("detached-parent")); },
    get parentElement() { return this.parentNode; },
    classList: {
      _s: new Set(),
      add(...c) { c.forEach(x => this._s.add(x)); },
      remove(...c) { c.forEach(x => this._s.delete(x)); },
      toggle(c, f) { const on = f === undefined ? !this._s.has(c) : !!f; on ? this._s.add(c) : this._s.delete(c); return on; },
      contains(c) { return this._s.has(c); },
    },
    style: {}, appendChild(c) { if (c && typeof c === "object") c._parent = this; this.children.push(c); return c; },
    insertBefore(c) { if (c && typeof c === "object") c._parent = this; this.children.push(c); return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); return c; },
    remove() {}, addEventListener(ev, fn) { (this.handlers[ev] ||= []).push(fn); },
    removeEventListener() {}, focus() {}, blur() {}, click() {},
    getBoundingClientRect() { return { left: 0, top: 0, right: VW, bottom: VH, width: VW, height: VH, x: 0, y: 0 }; },
    querySelector() { return makeEl(); }, querySelectorAll() { return []; },
  };
  if (isCanvas) {
    const cv = id === "c" ? mainCanvas : createCanvas(id === "minimap" ? 200 : 300, id === "minimap" ? 158 : 150);
    let ctx = null;
    el.width = cv.width; el.height = cv.height;
    el.getContext = () => ctx || (ctx = cv.getContext("2d"));
    el._canvas = cv;
    Object.defineProperty(el, "width", { get: () => cv.width, set: v => { cv.width = v; } });
    Object.defineProperty(el, "height", { get: () => cv.height, set: v => { cv.height = v; } });
  } else {
    el.getContext = () => Omni;
  }
  return el;
}

const els = new Map();
const document = {
  getElementById(id) { if (!els.has(id)) els.set(id, makeEl(id, id === "c" || id === "minimap" ? "canvas" : "")); return els.get(id); },
  createElement(tag) { return makeEl("", tag); },
  createTextNode(t) { return { data: String(t) }; },
  body: makeEl("body"), head: makeEl("head"), documentElement: makeEl("html"),
  addEventListener() {}, removeEventListener() {},
  querySelector: () => makeEl(), querySelectorAll: () => [],
  visibilityState: "visible", hidden: false,
};

let simTime = 0;
const rafQ = [], timeouts = [], intervals = [];
const sandbox = {
  console: { log() {}, info() {}, warn() {}, error(...a) { (sandbox._consoleErrors ||= []).push(a.map(String).join(" ")); }, debug() {}, trace() {} },
  document,
  performance: { now: () => simTime },
  requestAnimationFrame(cb) { rafQ.push(cb); return rafQ.length; },
  cancelAnimationFrame() {},
  setTimeout(cb, ms) { timeouts.push({ cb, at: simTime + (ms || 0) }); return timeouts.length; },
  clearTimeout() {}, setInterval(cb, ms) { intervals.push({ cb, at: simTime + (ms || 0), ms: ms || 0 }); return intervals.length; },
  clearInterval() {},
  addEventListener() {}, removeEventListener() {},
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} }),
  getComputedStyle: () => ({ getPropertyValue: () => "" }),
  devicePixelRatio: 1, innerWidth: VW, innerHeight: VH, pageXOffset: 0, pageYOffset: 0,
  localStorage: { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
  navigator: { userAgent: "mapshot", maxTouchPoints: 0, vibrate() {}, language: "ko" },
  location: { href: "http://localhost:8000/city-sandbox-v30.html", reload() {}, search: "" },
  Image: function () { return makeEl("img", "img"); },
  Audio: function () { return Omni; },
  Path2D, alert() {}, confirm: () => false, prompt: () => null,
  _consoleErrors: [],
};
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);

try {
  new vm.Script(bundle, { filename: "bundle.js" }).runInContext(sandbox, { timeout: 20000 });
} catch (e) {
  console.error("✗ 번들 실행 예외:\n" + (e.stack || e)); process.exit(1);
}

let feCount = 0; const feMsgs = [];
const realFE = sandbox.window.frameErr34;
if (typeof realFE === "function") {
  sandbox.window.frameErr34 = er => { feCount++; feMsgs.push(String(er && er.message || er)); realFE(er); };
}

const DT = 16.7;
function pump(n) {
  for (let i = 0; i < n; i++) {
    simTime += DT;
    const q = rafQ.splice(0, rafQ.length);
    for (const cb of q) cb(simTime);
    for (let k = timeouts.length - 1; k >= 0; k--) if (timeouts[k].at <= simTime) {
      const { cb } = timeouts.splice(k, 1)[0];
      try { cb(); } catch (e) {}
    }
    if (i % 30 === 0) for (const it of intervals) if (simTime >= it.at) { it.at = simTime + it.ms; try { it.cb(); } catch (e) {} }
  }
}

pump(30); // 월드 초기화 + 1차 nav 빌드

const G = sandbox.window.__game, SB = sandbox.window.__sandbox;
if (!G) { console.error("✗ __game 없음"); process.exit(1); }

// 플레이어를 화면 밖(남쪽 초지)으로 보내고 카메라를 고정한다.
G.teleport(120, 5850);
// 조준선/크로스헤어가 화면 가운데에 찍히지 않게 마우스 화면 좌표를 밖으로.
try { G.M.x = -2000; G.M.y = -2000; } catch (e) {}
if (STAGE && SB && SB.setStage48) SB.setStage48(STAGE);
sandbox.window.__mapView48 = { x: CX, y: CY, z: ZOOM };
pump(FRAMES);

const canvas = document.getElementById("c")._canvas;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, canvas.toBuffer("image/png"));
console.log(`✓ ${path.relative(ROOT, OUT)}  ${canvas.width}x${canvas.height}  view(${CX},${CY}) zoom=${ZOOM}`);
if (feCount) { console.log(`프레임 오류 ${feCount}건:\n  - ` + feMsgs.slice(0, 8).join("\n  - ")); }
if ((sandbox._consoleErrors || []).length) console.log("콘솔 error: " + sandbox._consoleErrors.slice(0, 3).join(" | "));
