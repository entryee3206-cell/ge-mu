#!/usr/bin/env node
/* =============================================================================
 * smoke.js — 헤드리스 스모크 테스트 (브라우저 없이 게임을 구동해 크래시를 잡는다)
 *
 * 원리:
 *  1. DOM/canvas/audio를 스텁으로 대체한 vm 컨텍스트에서 빌드 산출물의 JS를 실행
 *  2. 게임이 스스로 시작(Wl)되고 rAF 루프가 돌면, 하니스가 N프레임을 수동으로 펌프
 *  3. window.__sandbox API로 시나리오를 유발(시민/경찰 스폰, 무기 지급 등)
 *  4. 코드가 갖고 있는 v34 프레임 오류 가드(window.frameErr34) 호출 횟수를 단언
 *
 * 판정: frameErr34 호출 0회 + 동기 예외 0건 → 통과
 * 사용: node tools/smoke.js [프레임 수=900]
 * ============================================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "city-sandbox-v30.html"), "utf8");
const m = html.match(/<script>\(\(\) => \{([\s\S]*)\}\)\(\);<\/script>/);
if (!m) { console.error("✗ 산출물에서 <script> 번들을 찾지 못함 — 먼저 node tools/build.js"); process.exit(1); }
const bundle = m[1];

/* ---- 범용 스텁 ------------------------------------------------------------- */
// 어떤 속성 접근/호출/생성이든 흡수하고 산술엔 0으로 강제되는 만능 스텁
const Omni = new Proxy(function () {}, {
  get(t, p) {
    if (p === Symbol.toPrimitive) return () => 0;
    if (p === "valueOf") return () => 0;
    if (p === "toString") return () => "";
    if (p === "then") return undefined; // Promise 오염 방지
    return Omni;
  },
  apply() { return Omni; },
  construct() { return Omni; },
  set() { return true; },
});

function makeEl(id = "") {
  const target = {
    id, width: 300, height: 150, children: [], handlers: {}, dataset: {},
    value: "", disabled: false,
    className: "", scrollTop: 0, scrollLeft: 0,
    get childElementCount() { return this.children.length; },
    get innerHTML() { return this._html || ""; },
    set innerHTML(v) { this._html = String(v); this.children = []; },
    get innerText() { return this._html || ""; },
    set innerText(v) { this._html = String(v); },
    get textContent() { return this._html || ""; },
    set textContent(v) { this._html = String(v); },
    get firstChild() { return this.children[0] ?? null; },
    get lastChild() { return this.children[this.children.length - 1] ?? null; },
    get offsetWidth() { return 0; },
    get offsetHeight() { return 0; },
    get clientWidth() { return 0; },
    get clientHeight() { return 0; },
    get parentNode() { return this._parent || (this._parent = makeEl("detached-parent")); },
    get parentElement() { return this.parentNode; },
    classList: {
      _s: new Set(),
      add(...c) { c.forEach(x => this._s.add(x)); },
      remove(...c) { c.forEach(x => this._s.delete(x)); },
      toggle(c, f) {
        const on = f === undefined ? !this._s.has(c) : !!f;
        on ? this._s.add(c) : this._s.delete(c);
        return on;
      },
      contains(c) { return this._s.has(c); },
    },
    style: {},
    appendChild(c) { if (c && typeof c === "object") c._parent = this; this.children.push(c); return c; },
    insertBefore(c) { if (c && typeof c === "object") c._parent = this; this.children.push(c); return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); return c; },
    remove() {},
    addEventListener(ev, fn) { (this.handlers[ev] ||= []).push(fn); },
    removeEventListener() {},
    getBoundingClientRect() { return { left: 0, top: 0, right: 300, bottom: 150, width: 300, height: 150, x: 0, y: 0 }; },
    querySelector() { return makeEl(); },
    querySelectorAll() { return []; },
    focus() {}, blur() {}, click() {},
    getContext() { return target._ctx || (target._ctx = makeCtx()); },
  };
  return target;
}

/* 2D 컨텍스트 스텁 — Proxy(Omni) 대신 plain object: 프레임당 수만 번 호출되므로
 * trap 오버헤드가 하니스 전체 속도를 지배한다. 실측 ~43ms/프레임 → 목표 <5ms. */
function makeCtx() {
  const grad = { addColorStop() {} };
  return {
    canvas: { width: 1280, height: 720 },
    save() {}, restore() {}, translate() {}, rotate() {}, scale() {},
    setTransform() {}, transform() {}, resetTransform() {},
    beginPath() {}, closePath() {}, moveTo() {}, lineTo() {},
    arc() {}, ellipse() {}, arcTo() {}, bezierCurveTo() {}, quadraticCurveTo() {},
    rect() {}, roundRect() {}, fill() {}, stroke() {}, clip() {},
    fillRect() {}, strokeRect() {}, clearRect() {},
    fillText() {}, strokeText() {}, measureText() { return { width: 0 }; },
    drawImage() {}, putImageData() {}, setLineDash() {},
    getImageData() { return { data: new Uint8ClampedArray(4), width: 1, height: 1 }; },
    createImageData(w, h) { return { data: new Uint8ClampedArray((w || 1) * (h || 1) * 4), width: w, height: h }; },
    createLinearGradient() { return grad; },
    createRadialGradient() { return grad; },
    createPattern() { return grad; },
    isPointInPath() { return false; },
  };
}

/* ---- 컨텍스트 구성 --------------------------------------------------------- */
const els = new Map();
const document = {
  getElementById(id) { if (!els.has(id)) els.set(id, makeEl(id)); return els.get(id); },
  createElement(tag) { return makeEl(tag); },
  createTextNode(t) { return { data: String(t) }; },
  body: makeEl("body"), head: makeEl("head"), documentElement: makeEl("html"),
  addEventListener() {}, removeEventListener() {},
  querySelector: () => makeEl(), querySelectorAll: () => [],
  visibilityState: "visible", hidden: false,
};

let simTime = 0;                       // ms — 하니스가 통제하는 게임 시각
const rafQ = [], timeouts = [], intervals = [];
const sandbox = {
  console: { log() {}, info() {}, warn() {}, error(...a) { (sandbox._consoleErrors ||= []).push(a.map(String).join(" ")); }, debug() {}, trace() {} },
  document,
  performance: { now: () => simTime },
  requestAnimationFrame(cb) { rafQ.push(cb); return rafQ.length; },
  cancelAnimationFrame() {},
  setTimeout(cb, ms) { timeouts.push({ cb, at: simTime + (ms || 0) }); return timeouts.length; },
  clearTimeout() {},
  setInterval(cb, ms) { intervals.push({ cb, at: simTime + (ms || 0), ms: ms || 0 }); return intervals.length; },
  clearInterval() {},
  addEventListener() {}, removeEventListener() {},
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} }),
  getComputedStyle: () => ({ getPropertyValue: () => "" }),
  devicePixelRatio: 1, innerWidth: 1280, innerHeight: 720, pageXOffset: 0, pageYOffset: 0,
  localStorage: { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
  navigator: { userAgent: "headless-smoke", maxTouchPoints: 0, vibrate() {}, language: "ko" },
  location: { href: "http://localhost:8000/city-sandbox-v30.html", reload() {}, search: "" },
  Image: function () { return makeEl("img"); },
  Audio: function () { return Omni; },
  Path2D: function () { return Omni; },
  alert() {}, confirm: () => false, prompt: () => null,
  _consoleErrors: [],
};
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;

vm.createContext(sandbox);
try {
  new vm.Script(bundle, { filename: "bundle.js" }).runInContext(sandbox, { timeout: 10000 });
} catch (e) {
  console.error("✗ 번들 실행 중 동기 예외:\n" + (e.stack || e));
  process.exit(1);
}

// 프레임 오류 가드 래핑 — 게임 루프는 매 호출마다 window.frameErr34를 프로퍼티 조회하므로 치환이 적용된다
let feCount = 0; const feMsgs = [];
const realFE = sandbox.window.frameErr34;
if (typeof realFE !== "function") {
  console.error("✗ window.frameErr34를 찾지 못함 — 번들이 바뀌었나? (프레임 가드는 99-main.js)");
  process.exit(1);
}
sandbox.window.frameErr34 = er => { feCount++; feMsgs.push(String(er && er.message || er)); realFE(er); };

/* ---- 프레임 펌프 ------------------------------------------------------------ */
const FRAMES = parseInt(process.argv[2] || "450", 10); // 하니스 오버헤드로 프레임당 수십 ms — 기본 450프레임 ≈ 7.5초 게임시간
const DT = 16.7;

function pump(n) {
  for (let i = 0; i < n; i++) {
    simTime += DT;
    const q = rafQ.splice(0, rafQ.length);
    for (const cb of q) cb(simTime);
    // 예약된 setTimeout 실행
    for (let k = timeouts.length - 1; k >= 0; k--) {
      if (timeouts[k].at <= simTime) { const { cb } = timeouts.splice(k, 1)[0]; try { cb(); } catch (e) { console.error("setTimeout 예외:", e.message); } }
    }
    // setInterval: 30프레임마다 1회씩 실행(부담 완화)
    if (i % 30 === 0) {
      for (const it of intervals) {
        if (simTime >= it.at) { it.at = simTime + it.ms; try { it.cb(); } catch (e) { console.error("setInterval 예외:", e.message); } }
      }
    }
    if (feCount > 0) break; // 첫 프레임 오류에서 중단 — 원인 분석이 우선
  }
}

pump(200); // 1단계: 안정화 (월드 초기화 + 자동 시작 후 기본 틱)

// 2단계: 디버그 API로 시나리오 유발
//  - window.__sandbox  (신형: give/heat/spawnRiot/tp/med/...)
//  - window.__game     (구형: spawnCiv/spawnCop/teleport/setTime/addCrime/hour/civs...)
const SB = sandbox.window.__sandbox, G = sandbox.window.__game;
if (!SB || !G) { console.error(`✗ 디버그 API 없음 (sandbox=${!!SB}, game=${!!G})`); process.exit(1); }

// poke: 함수가 없으면 조용히 넘어가지 않고 실패한다 (거짓 양성 금지)
const pokes = [];
function poke(name, host, fn) {
  if (typeof fn !== "function") {
    pokes.push(`✗ ${name} — API가 존재하지 않음`); process.exitCode = 1;
    return;
  }
  try { fn(); pokes.push(`✓ ${name}`); }
  catch (e) { pokes.push(`✗ ${name}: ${e.message}`); process.exitCode = 1; }
}

// 2-a) 사전 상태 스냅샷 (시뮬레이션이 실제로 돌고 있는지 판정하는 기준값)
const hour0 = G.hour, civs0 = (G.civs || []).length;
if (typeof hour0 !== "number" || !isFinite(hour0)) {
  console.error(`✗ 게임 시각(hour)이 비정상: ${hour0} — 월드 초기화 실패`); process.exit(1);
}
if (!(civs0 > 0)) {
  console.error(`✗ 시민 ${civs0}명 — 월드가 채워지지 않았다`); process.exit(1);
}

poke("game.spawnCiv", G, () => G.spawnCiv(1700, 1700));
poke("game.spawnCop", G, () => G.spawnCop(1700, 1700));
poke("game.spawnPoliceCar", G, () => G.spawnPoliceCar(1700, 1700));
poke("game.teleport", G, () => G.teleport(1700, 1700));
poke("game.setTime", G, () => G.setTime(0.5));
poke("game.addCrime", G, () => G.addCrime(1.2, 1700, 1700));
poke("sandbox.give(pistol)", SB, () => SB.give("pistol"));
poke("sandbox.heat(출동)", SB, () => SB.heat());
poke("sandbox.spawnRiot", SB, () => SB.spawnRiot(1700, 1700));

pump(FRAMES - 200); // 3단계: 시나리오 구동 중 틱

/* ---- 사후 상태 단언: 시뮬레이션이 살아 있는지 ------------------------------ */
const checks = [];
function expect(name, ok, detail) { checks.push({ name, ok, detail }); if (!ok) process.exitCode = 1; }

expect("시간이 흐른다", G.hour !== hour0, `hour ${hour0} → ${G.hour}`);
const civs1 = (G.civs || []).length;
expect("스폰이 반영된다", civs1 > civs0, `시민 ${civs0} → ${civs1}`);
expect("무기 지급이 반영된다", !!(SB.player && SB.player.inv && SB.player.inv.includes("pistol")),
       `inv=${SB.player && SB.player.inv && SB.player.inv.join(",")}`);
expect("수배 레벨 오염 없음", Number.isFinite(G.WANTED && G.WANTED.level), `level=${G.WANTED && G.WANTED.level}`);
expect("경찰이 출동한다", (G.cops || []).some(c => !c.dead), `cops=${(G.cops || []).length}`);

/* ---- 판정 ------------------------------------------------------------------- */
const errs = sandbox._consoleErrors || [];
let fail = process.exitCode === 1;

console.log(pokes.join("\n"));
console.log(checks.map(c => `${c.ok ? "✓" : "✗"} ${c.name}${c.ok ? "" : " — " + c.detail}`).join("\n"));
console.log(`프레임: ${FRAMES} (dt=${DT}ms, 시뮬 시간 ${(FRAMES * DT / 1000).toFixed(1)}초)`);
console.log(`프레임 오류 가드 호출: ${feCount}`);
if (feMsgs.length) console.log("오류 목록:\n  - " + feMsgs.slice(0, 10).join("\n  - "));
if (errs.length) console.log(`콘솔 error 호출: ${errs.length} (첫 3개: ${errs.slice(0, 3).join(" | ").slice(0, 200)})`);

if (fail || feCount > 0) { console.error("\n✗ 스모크 실패"); process.exit(1); }
console.log("\n✓ 스모크 통과 — 월드 초기화·시간 진행·스폰·경찰 출동까지 정상, 프레임 오류 0");
