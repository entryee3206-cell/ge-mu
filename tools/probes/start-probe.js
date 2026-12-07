#!/usr/bin/env node
/* start-probe.js — 게임 시작 직후(아무 입력 없이) 플레이어 피해/수배 별이 오르는지 계측 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const ROOT = path.resolve(__dirname, "..", "..");
const html = fs.readFileSync(path.join(ROOT, "city-sandbox-v30.html"), "utf8");
const m = html.match(/<script>\(\(\) => \{([\s\S]*)\}\)\(\);<\/script>/);
if (!m) { console.error("build first"); process.exit(1); }
const bundle = m[1];
const Omni = new Proxy(function () {}, {
  get(t, p) { if (p === Symbol.toPrimitive) return () => 0; if (p === "valueOf") return () => 0; if (p === "toString") return () => ""; if (p === "then") return undefined; return Omni; },
  apply() { return Omni; }, construct() { return Omni; }, set() { return true; },
});
function makeEl(id = "") {
  const target = {
    id, width: 300, height: 150, children: [], handlers: {}, dataset: {}, value: "", disabled: false, className: "", scrollTop: 0, scrollLeft: 0,
    get childElementCount() { return this.children.length; },
    get innerHTML() { return this._html || ""; }, set innerHTML(v) { this._html = String(v); this.children = []; },
    get innerText() { return this._html || ""; }, set innerText(v) { this._html = String(v); },
    get textContent() { return this._html || ""; }, set textContent(v) { this._html = String(v); },
    get firstChild() { return this.children[0] ?? null; }, get lastChild() { return this.children[this.children.length - 1] ?? null; },
    get offsetWidth() { return 0; }, get offsetHeight() { return 0; }, get clientWidth() { return 0; }, get clientHeight() { return 0; },
    get parentNode() { return this._parent || (this._parent = makeEl("detached-parent")); }, get parentElement() { return this.parentNode; },
    classList: { _s: new Set(), add(...c) { c.forEach(x => this._s.add(x)); }, remove(...c) { c.forEach(x => this._s.delete(x)); }, toggle(c, f) { const on = f === undefined ? !this._s.has(c) : !!f; on ? this._s.add(c) : this._s.delete(c); return on; }, contains(c) { return this._s.has(c); } },
    style: {},
    appendChild(c) { if (c && typeof c === "object") c._parent = this; this.children.push(c); return c; },
    insertBefore(c) { if (c && typeof c === "object") c._parent = this; this.children.push(c); return c; },
    removeChild(c) { const i = this.children.indexOf(c); if (i >= 0) this.children.splice(i, 1); return c; },
    remove() {}, addEventListener(ev, fn) { (this.handlers[ev] ||= []).push(fn); }, removeEventListener() {},
    getBoundingClientRect() { return { left: 0, top: 0, right: 300, bottom: 150, width: 300, height: 150, x: 0, y: 0 }; },
    querySelector() { return makeEl(); }, querySelectorAll() { return []; },
    focus() {}, blur() {}, click() {},
    getContext() { return target._ctx || (target._ctx = makeCtx()); },
  };
  return target;
}
function makeCtx() {
  const grad = { addColorStop() {} };
  return { canvas: { width: 1280, height: 720 }, save() {}, restore() {}, translate() {}, rotate() {}, scale() {}, setTransform() {}, transform() {}, resetTransform() {}, beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, arcTo() {}, bezierCurveTo() {}, quadraticCurveTo() {}, rect() {}, roundRect() {}, fill() {}, stroke() {}, clip() {}, fillRect() {}, strokeRect() {}, clearRect() {}, fillText() {}, strokeText() {}, measureText() { return { width: 0 }; }, drawImage() {}, putImageData() {}, setLineDash() {}, getImageData() { return { data: new Uint8ClampedArray(4), width: 1, height: 1 }; }, createImageData(w, h) { return { data: new Uint8ClampedArray((w || 1) * (h || 1) * 4), width: w, height: h }; }, createLinearGradient() { return grad; }, createRadialGradient() { return grad; }, createPattern() { return grad; }, isPointInPath() { return false; } };
}
const els = new Map();
const document = { getElementById(id) { if (!els.has(id)) els.set(id, makeEl(id)); return els.get(id); }, createElement(tag) { return makeEl(tag); }, createTextNode(t) { return { data: String(t) }; }, body: makeEl("body"), head: makeEl("head"), documentElement: makeEl("html"), addEventListener() {}, removeEventListener() {}, querySelector: () => makeEl(), querySelectorAll: () => [], visibilityState: "visible", hidden: false };
let simTime = 0;
const rafQ = [], timeouts = [], intervals = [];
const sandbox = {
  console: { log() {}, info() {}, warn() {}, error(...a) { (sandbox._consoleErrors ||= []).push(a.map(String).join(" ")); }, debug() {}, trace() {} },
  document, performance: { now: () => simTime },
  requestAnimationFrame(cb) { rafQ.push(cb); return rafQ.length; }, cancelAnimationFrame() {},
  setTimeout(cb, ms) { timeouts.push({ cb, at: simTime + (ms || 0) }); return timeouts.length; }, clearTimeout() {},
  setInterval(cb, ms) { intervals.push({ cb, at: simTime + (ms || 0), ms: ms || 0 }); return intervals.length; }, clearInterval() {},
  addEventListener() {}, removeEventListener() {},
  matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {} }),
  getComputedStyle: () => ({ getPropertyValue: () => "" }),
  devicePixelRatio: 1, innerWidth: 1280, innerHeight: 720, pageXOffset: 0, pageYOffset: 0,
  localStorage: { _d: {}, getItem(k) { return this._d[k] ?? null; }, setItem(k, v) { this._d[k] = String(v); }, removeItem(k) { delete this._d[k]; } },
  navigator: { userAgent: "headless-smoke", maxTouchPoints: 0, vibrate() {}, language: "ko" },
  location: { href: "http://localhost:8000/city-sandbox-v30.html", reload() {}, search: "" },
  Image: function () { return makeEl("img"); }, Audio: function () { return Omni; }, Path2D: function () { return Omni; },
  alert() {}, confirm: () => false, prompt: () => null, _consoleErrors: [],
};
sandbox.window = sandbox; sandbox.self = sandbox; sandbox.globalThis = sandbox;
vm.createContext(sandbox);
new vm.Script(bundle, { filename: "bundle.js" }).runInContext(sandbox, { timeout: 10000 });
let feCount = 0; const feMsgs = [];
const realFE = sandbox.window.frameErr34;
sandbox.window.frameErr34 = er => { feCount++; feMsgs.push(String(er && er.message || er)); };

const FRAMES = parseInt(process.argv[2] || "600", 10);
const DT = 16.7;
function pump(n) {
  for (let i = 0; i < n; i++) {
    simTime += DT;
    const q = rafQ.splice(0, rafQ.length);
    for (const cb of q) cb(simTime);
    for (let k = timeouts.length - 1; k >= 0; k--) {
      if (timeouts[k].at <= simTime) { const { cb } = timeouts.splice(k, 1)[0]; try { cb(); } catch (e) {} }
    }
    if (i % 30 === 0) for (const it of intervals) if (simTime >= it.at) { it.at = simTime + it.ms; try { it.cb(); } catch (e) {} }
  }
}
const SB = sandbox.window.__sandbox, G = sandbox.window.__game;
pump(10);
const P = SB.player;
let prevHp = P.hp, prevLv = G.WANTED.level, prevHurt = P.hurtT, prevSt = P.st;
let events = [];
for (let f = 0; f < FRAMES; f += 1) {
  pump(1);
  const lv = G.WANTED.level;
  if (P.hp !== prevHp || P.hurtT > 0 && prevHurt <= 0 || Math.ceil(lv - .01) !== Math.ceil(prevLv - .01) || P.st < prevSt - .5) {
    events.push(`f${f} t=${simTime.toFixed(0)} hp=${P.hp.toFixed(2)} st=${P.st.toFixed(1)} hurtT=${(P.hurtT||0).toFixed(2)} wanted=${lv} stars=${"★".repeat(Math.ceil(lv - .01))} pos=${P.x.toFixed(0)},${P.y.toFixed(0)}`);
  }
  prevHp = P.hp; prevLv = lv; prevHurt = P.hurtT; prevSt = P.st;
}
console.log("start pos", P.x.toFixed(1), P.y.toFixed(1), "hp", P.hp, "st", P.st, "wanted", G.WANTED.level);
console.log(events.length ? events.slice(0, 60).join("\n") : "no damage/star events");
console.log("final hp", P.hp.toFixed(2), "st", P.st.toFixed(1), "wanted", G.WANTED.level, "frameErrs", feCount, feMsgs.slice(0, 3));
