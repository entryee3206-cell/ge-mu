// harness.js — 공용 헤드리스 하니스 (DOM/canvas 스텁 + 로더 + 프레임 펌프)
// 사용: const { load } = require("./harness"); const { sb, S, G, pump } = load();
//  S = window.__sandbox (신형 디버그 API), G = window.__game (구형), pump(n) = n프레임 구동
const fs = require("fs"), vm = require("vm");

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
    createLinearGradient() { return grad; }, createRadialGradient() { return grad; },
    createPattern() { return grad; }, isPointInPath() { return false; },
  };
}

function makeEl(id = "") {
  const t = {
    id, width: 1280, height: 720, children: [], handlers: {}, dataset: {},
    value: "", disabled: false, className: "", scrollTop: 0, scrollLeft: 0,
    get childElementCount() { return this.children.length; },
    get innerHTML() { return this._html || ""; },
    set innerHTML(v) { this._html = String(v); this.children = []; },
    get innerText() { return this._html || ""; }, set innerText(v) { this._html = String(v); },
    get textContent() { return this._html || ""; }, set textContent(v) { this._html = String(v); },
    get firstChild() { return this.children[0] ?? null; },
    get lastChild() { return this.children[this.children.length - 1] ?? null; },
    get offsetWidth() { return 0; }, get offsetHeight() { return 0; },
    get clientWidth() { return 0; }, get clientHeight() { return 0; },
    get parentNode() { return this._parent || (this._parent = makeEl("detached-parent")); },
    get parentElement() { return this.parentNode; },
    classList: {
      _s: new Set(),
      add(...c) { c.forEach(x => this._s.add(x)); },
      remove(...c) { c.forEach(x => this._s.delete(x)); },
      toggle(c, f) { const on = f === undefined ? !this._s.has(c) : !!f; on ? this._s.add(c) : this._s.delete(c); return on; },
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
    querySelector() { return makeEl(); }, querySelectorAll() { return []; },
    focus() {}, blur() {}, click() {},
    getContext() { return t._ctx || (t._ctx = makeCtx()); },
  };
  return t;
}

function load(seed) {
  const html = fs.readFileSync("/workspaces/ge-mu/city-sandbox-v30.html", "utf8");
  const bundle = html.match(/<script>\(\(\) => \{([\s\S]*)\}\)\(\);<\/script>/)[1];
  let sim = 0;
  const rafQ = [], timeouts = [], els = new Map();
  const sb = {
    console: { log() {}, warn() {}, error(...a) { (sb._errs ||= []).push(a.map(String).join(" ")); } },
    document: {
      getElementById(id) { if (!els.has(id)) els.set(id, makeEl(id)); return els.get(id); },
      createElement: t => makeEl(t), body: makeEl("body"), addEventListener() {}, querySelectorAll: () => [],
    },
    performance: { now: () => sim },
    requestAnimationFrame(cb) { rafQ.push(cb); return 1; },
    cancelAnimationFrame() {},
    setTimeout(cb, ms) { timeouts.push({ cb, at: sim + (ms || 0) }); return 1; },
    clearTimeout() {}, setInterval() { return 1; }, clearInterval() {},
    addEventListener() {}, removeEventListener() {},
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    devicePixelRatio: 1, innerWidth: 1280, innerHeight: 720,
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: { userAgent: "probe", maxTouchPoints: 0, vibrate() {} },
    location: { href: "x" }, Image: function () { return makeEl("img"); },
    Path2D: function () { return Omni; },
    _errs: [],
  };
  sb.window = sb; sb.self = sb;
  vm.createContext(sb);
  if (seed !== undefined) {
    // 컨텍스트 내부에서 Math.random을 시드 PRNG로 교체(결정적 재현)
    vm.runInContext(`(()=>{let s=${seed >>> 0};Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}})()`, sb);
  }
  new vm.Script(bundle, { filename: "b.js" }).runInContext(sb);

  let feCount = 0; const feMsgs = [];
  const realFE = sb.window.frameErr34;
  sb.window.frameErr34 = er => { feCount++; feMsgs.push(String(er && er.message || er)); realFE(er); };

  function pump(n) {
    const t0 = Date.now();
    for (let i = 0; i < n; i++) {
      sim += 16.7;
      const q = rafQ.splice(0);
      for (const cb of q) cb(sim);
      for (let k = timeouts.length - 1; k >= 0; k--) {
        if (timeouts[k].at <= sim) { const { cb } = timeouts.splice(k, 1)[0]; try { cb(); } catch (e) {} }
      }
    }
    return Date.now() - t0;
  }
  return { sb, S: sb.__sandbox, G: sb.__game, pump, feCount: () => feCount, feMsgs: () => feMsgs };
}

module.exports = { load };
