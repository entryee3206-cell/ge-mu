/* =============================================================================
 * map-preview.js — 도시 구조 설계안 A/B/C 프리뷰 UI
 * city-variants.js + variants-render.js 사용
 * ============================================================================= */
(function () {
  "use strict";

  const CV = window.CityVariants;
  const MR = window.VariantsRender;
  if (!CV || !MR || !CV.SCHEMES) {
    document.body.innerHTML = "<pre style='color:#f88;padding:24px'>city-variants.js / variants-render.js 로드 실패</pre>";
    return;
  }

  const SCHEMES = CV.SCHEMES;
  const ACCENTS = { A2: "#8fd6c0", A: "#7fd1e0", B: "#e0bd7e", C: "#94d39c" };
  const canvas = document.getElementById("map");
  const ctx = canvas.getContext("2d");

  const mapOf = () => SCHEMES[current].map || CV.MAP;

  const opts = {
    roads: true, lots: true, parks: true, water: true, bridges: true,
    districts: true, boundaries: true, labels: true, trees: true,
    piers: true, specials: true, grid: false
  };

  const view = { k: 0.1, ox: 0, oy: 0 };
  let W = 0, H = 0, dpr = 1;
  let fitK = 0.1;
  let current = 0;
  let dragging = false, dragX = 0, dragY = 0;
  let pointerX = -1, pointerY = -1;
  let inited = false;
  let compareOpen = false;

  const $ = id => document.getElementById(id);
  const cxEl = $("cx"), cyEl = $("cy"), zoomEl = $("zoomTxt");

  // ---- 화면 크기 --------------------------------------------------------------
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    if (!inited) { fit(); inited = true; }
    else if (view.k < fitK * 0.9) fit();
    updateZoomText();
  }

  function fit() {
    const pad = 36;
    const map = mapOf();
    const k = Math.min((W - pad * 2) / map.w, (H - pad * 2) / map.h);
    view.k = k; fitK = k;
    view.ox = (W - map.w * k) / 2;
    view.oy = (H - map.h * k) / 2;
    updateZoomText();
  }

  function focusRect(x, y, w, h, pad) {
    pad = pad == null ? 52 : pad;
    const k = Math.min((W - pad * 2) / w, (H - pad * 2) / h);
    view.k = k;
    view.ox = (W - w * k) / 2 - x * k;
    view.oy = (H - h * k) / 2 - y * k;
    updateZoomText();
  }

  function focusCenter() {
    const id = SCHEMES[current].id;
    if (id === "A2") focusRect(2300, 3200, 4200, 2500);
    else if (id === "A") focusRect(2600, 6250, 5200, 2600);
    else if (id === "B") focusRect(2700, 600, 6000, 5300);
    else focusRect(3000, 2000, 4700, 3900);
  }
  function focusWater() {
    const id = SCHEMES[current].id;
    if (id === "A2") focusRect(500, 3500, 6600, 1900);
    else if (id === "A") focusRect(700, 5200, 7200, 1700);
    else if (id === "B") focusRect(1800, 5600, 7800, 1800);
    else focusRect(6000, 5400, 5400, 3600);
  }
  function focusEdge() {
    const id = SCHEMES[current].id;
    if (id === "A2") focusRect(0, 0, 4200, 3200);
    else if (id === "A") focusRect(0, 0, 5400, 4400);
    else if (id === "B") focusRect(0, 0, 3800, 5600);
    else focusRect(0, 1500, 3500, 4500);
  }

  function updateZoomText() {
    if (!zoomEl) return;
    const z = fitK ? view.k / fitK : 1;
    zoomEl.textContent = "확대 " + (z < 10 ? z.toFixed(2) : z.toFixed(1)) + "×";
  }

  // ---- 입력 ------------------------------------------------------------------
  canvas.addEventListener("pointerdown", e => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    dragging = true;
    dragX = e.clientX; dragY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add("dragging");
  });
  canvas.addEventListener("pointermove", e => {
    pointerX = e.clientX; pointerY = e.clientY;
    updateCoords();
    if (!dragging) return;
    const dx = e.clientX - dragX, dy = e.clientY - dragY;
    dragX = e.clientX; dragY = e.clientY;
    view.ox += dx; view.oy += dy;
  });
  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove("dragging");
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
  }
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("pointerleave", () => { pointerX = pointerY = -1; updateCoords(); });

  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    const factor = Math.exp(-e.deltaY * 0.0014);
    const minK = fitK * 0.55, maxK = 2.6;
    const k2 = Math.min(maxK, Math.max(minK, view.k * factor));
    const wx = (e.clientX - view.ox) / view.k;
    const wy = (e.clientY - view.oy) / view.k;
    view.ox = e.clientX - wx * k2;
    view.oy = e.clientY - wy * k2;
    view.k = k2;
    updateZoomText();
  }, { passive: false });

  canvas.addEventListener("dblclick", e => {
    const wx = (e.clientX - view.ox) / view.k;
    const wy = (e.clientY - view.oy) / view.k;
    const k2 = Math.min(2.6, view.k * 1.9);
    view.ox = e.clientX - wx * k2;
    view.oy = e.clientY - wy * k2;
    view.k = k2;
    updateZoomText();
  });

  function updateCoords() {
    if (pointerX < 0) { cxEl.textContent = "—"; cyEl.textContent = "—"; return; }
    const wx = (pointerX - view.ox) / view.k;
    const wy = (pointerY - view.oy) / view.k;
    const map = mapOf();
    const inside = wx >= 0 && wy >= 0 && wx <= map.w && wy <= map.h;
    cxEl.textContent = inside ? Math.round(wx).toLocaleString("en-US") : "—";
    cyEl.textContent = inside ? Math.round(wy).toLocaleString("en-US") : "—";
  }

  // ---- 스킴 전환 --------------------------------------------------------------
  function applyScheme(i, resetView) {
    current = Math.max(0, Math.min(SCHEMES.length - 1, i));
    const s = SCHEMES[current];
    document.documentElement.style.setProperty("--accent", ACCENTS[s.id] || "#7fd1e0");
    document.querySelectorAll("[data-scheme]").forEach(btn => {
      btn.classList.toggle("on", btn.dataset.scheme === s.id);
    });
    $("sName").textContent = s.name;
    $("sStyle").textContent = s.style;
    $("sDims").textContent = s.map.w.toLocaleString("en-US") + " × " + s.map.h.toLocaleString("en-US") + (s.id === "A2" ? " · 2/3" : " · 3×");
    $("sTag").textContent = s.tagline;
    $("sIdea").textContent = s.idea;

    const st = s.stats;
    $("stLots").textContent = st.lots.toLocaleString("en-US");
    $("stLotsSub").textContent = "건물 자리 · " + st.lotPct + "%";
    $("stRoads").textContent = st.roads.toLocaleString("en-US");
    $("stRoadsSub").textContent = Math.round(st.roadLen / 1000) + "k · 도로 위계";
    $("stPark").textContent = st.parkPct + "%";
    $("stParkSub").textContent = st.parks + "곳 공원";
    $("stWater").textContent = st.waterPct + "%";
    $("stWaterSub").textContent = st.piers + "개 부두";
    $("stBridge").textContent = st.bridges.toLocaleString("en-US");
    $("stBridgeSub").textContent = "교량";
    $("stDistricts").textContent = st.districts;
    $("stDistrictsSub").textContent = st.trees.toLocaleString("en-US") + " 그루";

    fillList($("sPros"), s.pros);
    fillList($("sCons"), s.cons);
    if (resetView) fit();
  }

  function fillList(el, arr) {
    el.innerHTML = "";
    for (const t of arr) {
      const li = document.createElement("li");
      li.textContent = t;
      el.appendChild(li);
    }
  }

  document.querySelectorAll("[data-scheme]").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = SCHEMES.findIndex(s => s.id === btn.dataset.scheme);
      applyScheme(idx < 0 ? 0 : idx, true);
    });
  });

  // ---- 레이어 -----------------------------------------------------------------
  document.querySelectorAll("[data-opt]").forEach(btn => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.opt;
      opts[name] = !opts[name];
      btn.classList.toggle("on", !!opts[name]);
    });
  });

  // ---- 버튼 -------------------------------------------------------------------
  $("fit").addEventListener("click", fit);
  $("center").addEventListener("click", focusCenter);
  $("waterView").addEventListener("click", focusWater);
  $("edgeView").addEventListener("click", focusEdge);
  $("shot").addEventListener("click", () => {
    canvas.toBlob(blob => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "city-" + SCHEMES[current].id + "-" + Date.now() + ".png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 3000);
    }, "image/png");
  });

  // ---- 접기 / 키보드 ----------------------------------------------------------
  const panel = $("panel"), collapseBtn = $("collapse");
  collapseBtn.addEventListener("click", () => {
    panel.classList.toggle("collapsed");
    collapseBtn.textContent = panel.classList.contains("collapsed") ? "+" : "−";
  });

  window.addEventListener("keydown", e => {
    if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
    const key = e.key.toLowerCase();
    if (key === "0") { fit(); e.preventDefault(); }
    else if (key === "1") { applyScheme(0, true); closeCompare(); e.preventDefault(); }
    else if (key === "2") { applyScheme(1, true); closeCompare(); e.preventDefault(); }
    else if (key === "3") { applyScheme(2, true); closeCompare(); e.preventDefault(); }
    else if (key === "4") { applyScheme(3, true); closeCompare(); e.preventDefault(); }
    else if (key === "c") { openCompare(); e.preventDefault(); }
    else if (key === "g") { toggle("grid"); e.preventDefault(); }
    else if (key === "r") { toggle("roads"); e.preventDefault(); }
    else if (key === "b") { toggle("bridges"); e.preventDefault(); }
    else if (key === "l") { toggle("labels"); e.preventDefault(); }
    else if (key === "escape") { closeCompare(); }
  });

  function toggle(name) {
    opts[name] = !opts[name];
    const btn = document.querySelector('[data-opt="' + name + '"]');
    if (btn) btn.classList.toggle("on", !!opts[name]);
  }

  // ---- 스케일 바 --------------------------------------------------------------
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function drawScaleBar() {
    const candidates = [100, 200, 500, 1000, 2000, 5000, 10000];
    const target = 132 / view.k;
    let len = candidates[candidates.length - 1];
    for (const c of candidates) { if (c >= target) { len = c; break; } }
    const barW = len * view.k;
    const x = W - barW - 26;
    const y = H - 30;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "rgba(10,13,18,.62)";
    roundRect(ctx, x - 12, y - 24, barW + 24, 34, 8);
    ctx.fill();

    ctx.strokeStyle = "rgba(232,240,248,.8)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y - 3); ctx.lineTo(x, y - 9);
    ctx.lineTo(x + barW, y - 9); ctx.lineTo(x + barW, y - 3);
    ctx.moveTo(x, y - 6); ctx.lineTo(x + barW, y - 6);
    ctx.stroke();

    ctx.fillStyle = "rgba(210,222,236,.9)";
    ctx.font = "10px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText(len.toLocaleString("en-US"), x + barW / 2, y - 11);
    ctx.restore();
  }

  // ---- 비교 오버레이 ----------------------------------------------------------
  let compareBuilt = false;
  function openCompare() {
    compareOpen = true;
    $("compare").classList.add("open");
    if (!compareBuilt) buildCompare();
    renderCompare();
  }
  function closeCompare() {
    compareOpen = false;
    $("compare").classList.remove("open");
  }
  $("compareBtn").addEventListener("click", openCompare);
  $("compareClose").addEventListener("click", closeCompare);
  $("compare").addEventListener("click", e => { if (e.target === $("compare")) closeCompare(); });

  function buildCompare() {
    const box = $("compareCards");
    box.innerHTML = "";
    SCHEMES.forEach((s, i) => {
      const card = document.createElement("div");
      card.className = "card";
      card.dataset.idx = i;
      const c = document.createElement("canvas");
      c.width = 520; c.height = 411;
      card.appendChild(c);
      const cap = document.createElement("div");
      cap.className = "cap";
      cap.innerHTML = "<b>" + s.id + " · " + s.name + "</b><span>" + s.style + "</span>" +
        "<p>" + s.tagline + "</p>" +
        "<p>대지 " + s.stats.lots.toLocaleString("en-US") + " · 도로 " + s.stats.roads +
        " · 공원 " + s.stats.parkPct + "% · 수변 " + s.stats.waterPct + "% · 다리 " + s.stats.bridges + "</p>";
      card.appendChild(cap);
      card.addEventListener("click", () => { applyScheme(i, true); closeCompare(); });
      box.appendChild(card);
      s._thumbCanvas = c;
    });
    compareBuilt = true;
  }

  function renderCompare() {
    if (!compareBuilt) return;
    SCHEMES.forEach(s => {
      const c = s._thumbCanvas;
      if (!c) return;
      const g = c.getContext("2d");
      const cw = c.width, ch = c.height;
      const map = s.map || CV.MAP;
      const k = Math.min((cw - 10) / map.w, (ch - 10) / map.h);
      const v = { k, ox: (cw - map.w * k) / 2, oy: (ch - map.h * k) / 2 };
      MR.drawScheme(g, cw, ch, v, s, Object.assign({}, opts, { time: 2.4, grid: false }));
    });
  }

  // ---- 렌더 루프 --------------------------------------------------------------
  let lastDraw = 0;
  function loop(ts) {
    requestAnimationFrame(loop);
    if (ts - lastDraw < 30) return;
    lastDraw = ts;
    if (compareOpen) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    MR.drawScheme(ctx, W, H, view, SCHEMES[current], Object.assign({}, opts, { time: ts / 1000 }));
    drawScaleBar();
  }

  window.addEventListener("resize", () => { resize(); if (compareOpen) renderCompare(); });
  applyScheme(0, false);
  resize();
  requestAnimationFrame(loop);
})();
