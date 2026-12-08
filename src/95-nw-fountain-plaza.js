// ===== [v46/v47] 북서쪽 분수 광장 전체 — 사진처럼 실제 도시 광장으로 =====
// v46: 분수 광장(2000,3350,r=80)을 실제 광장처럼 포장·방사로·분수로 채웠다.
// v47: 블록(1495..2305 × 2695..3605) 남쪽을 가득 채우도록 r=360으로 확대하고,
//      원형 패턴을 내접시킨 **직사각형 석조 광장**으로 다시 그린다. 16방향 방사로가
//      광장 모서리까지 뻗고, 나무·벤치·가로등·노점·화단을 확대된 크기에 맞춰 배치한다.
// 원상복구: 이 파일 삭제 + 99-main.js 분수 분기 원상복구.
// 충돌 객체(ct)는 추가하지 않으므로 네비/충돌에 영향 없음. (가장자리 소품은 46-plaza-life가 ct로 둔다)

const NWFP_X = 1900, NWFP_Y = 3245, NWFP_R = 360;
const NWFP_HW = NWFP_R * 1.125, NWFP_HH = NWFP_R - 2; // 405 / 358 — 블록 폭·높이에 맞춤

function drawNWFountainPlaza44(p) {
  if (!p || "fountain" !== p.type) return;
  const x = p.x, y = p.y, R = p.r;
  // [v47] 블록 폭 810을 가득 채우는 직사각형 광장. p.r(360) 원이 세로로 내접한다.
  const hw = R * 1.125, hh = R - 2;
  const x0 = x - hw, x1 = x + hw, y0 = y - hh, y1 = y + hh;
  if (!n(x0 - 8, y0 - 8, (x1 - x0) + 16, (y1 - y0) + 16)) return;
  B.save();
  const night = kn() > 0.15;
  const t46 = tl;
  const Rc = hh - 8;            // 원형 패턴 반경(≈350)
  const Fr = R * 0.26;          // 중앙 분수 반경(≈94) — 46-plaza-life의 중앙 소품보다 안쪽
  const cx = x, cy = y;

  // 광장 밖으로 삐져나가지 않게 직사각형으로 자른다.
  B.beginPath(), B.rect(x0, y0, x1 - x0, y1 - y0), B.clip();

  // ----------------------------------------------------------------
  // 1) 바닥 전체 — 석조 포장 (26px 체커)
  // ----------------------------------------------------------------
  {
    B.fillStyle = "#e4ded2";
    B.fillRect(x0, y0, x1 - x0, y1 - y0);
    const tw = 26;
    for (let yy = y0; yy < y1; yy += tw) {
      for (let xx = x0; xx < x1; xx += tw) {
        const odd = ((Math.floor((xx - x) / tw) + Math.floor((yy - y) / tw)) & 1) === 0;
        B.fillStyle = odd ? "#eae4d8" : "#ddd6c8";
        B.fillRect(xx + 0.5, yy + 0.5, tw - 1, tw - 1);
      }
    }
    // 가장자리 석조 테두리
    B.strokeStyle = "#c4bcae", B.lineWidth = 12;
    B.strokeRect(x0 + 7, y0 + 7, x1 - x0 - 14, y1 - y0 - 14);
    B.strokeStyle = "rgba(255,255,255,.22)", B.lineWidth = 2;
    B.strokeRect(x0 + 14, y0 + 14, x1 - x0 - 28, y1 - y0 - 28);
  }

  // ----------------------------------------------------------------
  // 2) 동심원 보행로 — 확대된 광장에 맞춰 4층
  // ----------------------------------------------------------------
  {
    B.fillStyle = "#d8d2c6", B.beginPath(), B.arc(cx, cy, Rc, 0, t), B.fill();
    B.fillStyle = "#d2ccc0", B.beginPath(), B.arc(cx, cy, Rc * .80, 0, t), B.fill();
    B.fillStyle = "#dcd6ca", B.beginPath(), B.arc(cx, cy, Rc * .58, 0, t), B.fill();
    B.fillStyle = "#d6cfc2", B.beginPath(), B.arc(cx, cy, Rc * .36, 0, t), B.fill();
    B.fillStyle = "#f2efe6", B.beginPath(), B.arc(cx, cy, Fr * 1.62, 0, t), B.fill();

    B.strokeStyle = "#b8b0a4", B.lineWidth = 1.8;
    for (const rr of [Rc, Rc * .80, Rc * .58, Rc * .36, Fr * 1.62]) {
      B.beginPath(), B.arc(cx, cy, rr, 0, t), B.stroke();
    }
    B.strokeStyle = "rgba(255,255,255,.28)", B.lineWidth = 1;
    for (const rr of [Rc - 2, Rc * .80 + 2, Rc * .58 + 2]) {
      B.beginPath(), B.arc(cx, cy, rr, 0, t), B.stroke();
    }
  }

  // ----------------------------------------------------------------
  // 3) 방사형 산책로 — 16방향, 광장 네 모서리까지 뻗는다
  // ----------------------------------------------------------------
  {
    // 사각형 경계까지의 거리
    const edgeDist = a => {
      const ca = Math.cos(a), sa = Math.sin(a);
      let d = 1e9;
      if (ca > 1e-6) d = Math.min(d, (x1 - 12 - cx) / ca);
      else if (ca < -1e-6) d = Math.min(d, (x0 + 12 - cx) / ca);
      if (sa > 1e-6) d = Math.min(d, (y1 - 12 - cy) / sa);
      else if (sa < -1e-6) d = Math.min(d, (y0 + 12 - cy) / sa);
      return d;
    };
    B.lineCap = "round";
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * t + .06;
      const r1 = Fr * 1.12, r2 = edgeDist(a) - 6;
      if (r2 <= r1) continue;
      B.strokeStyle = "#e9e3d7", B.lineWidth = 15;
      B.beginPath();
      B.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      B.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      B.stroke();
      B.strokeStyle = "#d7d0c2", B.lineWidth = 9;
      B.beginPath();
      B.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      B.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      B.stroke();
      // 방사로 끝점의 작은 원형 쉼터
      const ex = cx + Math.cos(a) * r2, ey = cy + Math.sin(a) * r2;
      if (ex > x0 + 18 && ex < x1 - 18 && ey > y0 + 18 && ey < y1 - 18) {
        B.fillStyle = "#ded8cc", B.beginPath(), B.arc(ex, ey, 13, 0, t), B.fill();
        B.strokeStyle = "#bdb4a6", B.lineWidth = 1.4;
        B.beginPath(), B.arc(ex, ey, 13, 0, t), B.stroke();
        B.fillStyle = "#c9c2b4", B.beginPath(), B.arc(ex, ey, 5, 0, t), B.fill();
      }
    }
    B.lineCap = "butt";
  }

  // ----------------------------------------------------------------
  // 4) 중앙 분수 (광장 심장) — 3단 대형 분수
  // ----------------------------------------------------------------
  drawFountain45(cx, cy, Fr, 1);
  // 분수 테두리 모자이크 링
  {
    B.strokeStyle = "rgba(150,120,80,.28)", B.lineWidth = 2;
    B.beginPath(), B.arc(cx, cy, Fr * 1.20, 0, t), B.stroke();
    for (let i = 0; i < 48; i++) {
      const a = i / 48 * t + .1;
      B.fillStyle = i % 3 ? "rgba(242,239,230,.65)" : "rgba(150,120,80,.4)";
      B.save(), B.translate(cx + Math.cos(a) * Fr * 1.20, cy + Math.sin(a) * Fr * 1.20), B.rotate(a);
      B.fillRect(-2.4, -2.4, 4.8, 4.8), B.restore();
    }
  }

  // ----------------------------------------------------------------
  // 5) 나무 — 내부/중간/외곽 링 + 모서리·측면
  // ----------------------------------------------------------------
  {
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * t + .32;
      drawPlazaTree44(cx + Math.cos(a) * Rc * .50, cy + Math.sin(a) * Rc * .50, 12);
    }
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * t + .12;
      drawPlazaTree44(cx + Math.cos(a) * Rc * .71, cy + Math.sin(a) * Rc * .71, 14);
    }
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * t + .05;
      drawPlazaTree44(cx + Math.cos(a) * Rc * .93, cy + Math.sin(a) * Rc * .93, 16);
    }
    // 네 모서리 + 좌우 측면 띠
    for (const [tx, ty] of [
      [x0 + 42, y0 + 46], [x1 - 42, y0 + 46], [x0 + 42, y1 - 46], [x1 - 42, y1 - 46],
      [x0 + 22, cy - 150], [x0 + 22, cy + 40], [x1 - 22, cy - 150], [x1 - 22, cy + 40]
    ]) drawPlazaTree44(tx, ty, 15);
  }

  // ----------------------------------------------------------------
  // 6) 벤치 — 외곽 링 + 좌우 측면
  // ----------------------------------------------------------------
  {
    const benchAt = (bx, by, face) => {
      B.save();
      B.translate(bx, by), B.rotate(face);
      B.fillStyle = "rgba(0,0,0,.14)";
      B.beginPath(), B.ellipse(2, 4, 23, 7, 0, 0, t), B.fill();
      B.fillStyle = "#4a3a2c";
      B.fillRect(-20, -4, 40, 8);
      B.fillRect(-20, -12, 6, 8);
      B.fillRect(14, -12, 6, 8);
      B.fillStyle = "#3a2a20";
      B.fillRect(-22, -6, 4, 4);
      B.fillRect(18, -6, 4, 4);
      B.fillStyle = "#5a4836";
      B.fillRect(-18, -3, 36, 2);
      B.restore();
    };
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * t + .2;
      benchAt(cx + Math.cos(a) * Rc * .80, cy + Math.sin(a) * Rc * .80, a + Math.PI / 2);
    }
    for (const by of [cy - 120, cy + 60, cy + 200]) {
      benchAt(x0 + 26, by, -Math.PI / 2);
      benchAt(x1 - 26, by, Math.PI / 2);
    }
  }

  // ----------------------------------------------------------------
  // 7) 가로등 — 외곽 링 + 모서리·측면 (밤에 발광)
  // ----------------------------------------------------------------
  {
    const drawLamp = (lx, ly, glowR) => {
      if (night) {
        const lg = B.createRadialGradient(lx, ly, 1, lx, ly, glowR);
        lg.addColorStop(0, "rgba(255,226,150,.44)");
        lg.addColorStop(.5, "rgba(255,214,120,.15)");
        lg.addColorStop(1, "rgba(255,214,120,0)");
        B.fillStyle = lg, B.beginPath(), B.arc(lx, ly, glowR, 0, t), B.fill();
        B.fillStyle = "rgba(255,238,190,.95)";
        B.beginPath(), B.arc(lx, ly, 2.6, 0, t), B.fill();
      } else {
        B.fillStyle = "rgba(0,0,0,.14)";
        B.beginPath(), B.ellipse(lx + 2, ly + 3, 5, 2.8, 0, 0, t), B.fill();
        B.fillStyle = "#6e6e72", B.fillRect(lx - 1.6, ly - 11, 3.2, 11);
        B.fillStyle = "#4a4a4c", B.fillRect(lx - 2.4, ly - 13.4, 4.8, 2.4);
        B.fillStyle = "rgba(255,248,210,.85)", B.beginPath(), B.arc(lx, ly - 12.3, 1.7, 0, t), B.fill();
      }
    };
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * t + .30;
      drawLamp(cx + Math.cos(a) * Rc * .86, cy + Math.sin(a) * Rc * .86, 34);
    }
    for (const [lx, ly] of [
      [x0 + 30, y0 + 30], [x1 - 30, y0 + 30], [x0 + 30, y1 - 30], [x1 - 30, y1 - 30],
      [x0 + 16, cy - 60], [x0 + 16, cy + 140], [x1 - 16, cy - 60], [x1 - 16, cy + 140],
      [cx - 180, y1 - 18], [cx + 180, y1 - 18]
    ]) drawLamp(lx, ly, 30);
  }

  // ----------------------------------------------------------------
  // 8) 노점 / 매점 — 모서리 4곳 (확대된 광장의 상업 띠)
  // ----------------------------------------------------------------
  {
    const drawStall = (kx, ky, rot) => {
      B.save();
      B.translate(kx, ky), B.rotate(rot);
      B.scale(1.35, 1.35);
      // 지붕
      B.fillStyle = "#c94f4f";
      B.beginPath(), B.moveTo(-16, -6), B.lineTo(16, -6), B.lineTo(10, 16), B.lineTo(-10, 16), B.closePath(), B.fill();
      B.strokeStyle = "#9a3a30", B.lineWidth = 1.4;
      B.beginPath(), B.moveTo(-16, -6), B.lineTo(16, -6), B.lineTo(10, 16), B.lineTo(-10, 16), B.closePath(), B.stroke();
      // 지붕 줄무늬
      B.fillStyle = "rgba(255,255,255,.35)";
      for (let k = -10; k <= 10; k += 8) B.fillRect(k, -6, 3.4, 22);
      // 매대
      B.fillStyle = "#e8c24a";
      B.fillRect(-12, 2, 24, 10);
      B.fillStyle = "#d8a441";
      B.fillRect(-12, 2, 24, 3);
      // 기둥
      B.fillStyle = "#6a5a42";
      B.fillRect(-5, 10, 4, 10);
      B.fillRect(1, 10, 4, 10);
      B.restore();
      B.fillStyle = "#fffdf0";
      B.font = "12px ui-monospace, monospace";
      B.textAlign = "center";
      B.fillText("떡볶이", kx, ky - 16);
      B.textAlign = "left";
    };
    drawStall(x0 + 74, y0 + 76, 0.22);
    drawStall(x1 - 74, y0 + 76, -0.22);
    drawStall(x0 + 74, y1 - 72, Math.PI - 0.22);
    drawStall(x1 - 74, y1 - 72, Math.PI + 0.22);
  }

  // ----------------------------------------------------------------
  // 9) 꽃밭 — 모서리와 테두리 (확대된 빈 면을 채운다)
  // ----------------------------------------------------------------
  {
    const cols = ["#d97fa4", "#e8c24a", "#f2efe6", "#c95a4a", "#8fb0e8"];
    const bed = (bx, by, rr) => {
      B.fillStyle = "rgba(164,156,142,.55)";
      B.beginPath(), B.ellipse(bx, by, rr + 3.2, rr * .70 + 2.4, .3, 0, t), B.fill();
      B.fillStyle = "rgba(74,115,52,.6)";
      B.beginPath(), B.ellipse(bx, by, rr + 1, rr * .58, .3, 0, t), B.fill();
      for (let k = 0; k < 7; k++) {
        const a = k / 7 * t + bx * .01, d = rr * (.28 + .55 * ((k * 37) % 10) / 10);
        B.fillStyle = cols[(k + ((bx + by) | 0)) % cols.length];
        B.beginPath(), B.arc(bx + Math.cos(a) * d, by + Math.sin(a) * d * .66, 1.8, 0, t), B.fill();
      }
    };
    // 모서리 화단
    for (const [bx, by] of [[x0 + 26, y0 + 24], [x1 - 26, y0 + 24], [x0 + 26, y1 - 24], [x1 - 26, y1 - 24]])
      bed(bx, by, 15);
    // 좌우·아래 테두리 화단
    for (const by of [cy - 210, cy - 20, cy + 120, cy + 230]) {
      bed(x0 + 16, by, 8);
      bed(x1 - 16, by, 8);
    }
    for (const bx of [cx - 260, cx - 120, cx + 120, cx + 260]) bed(bx, y1 - 16, 8);
  }

  // ----------------------------------------------------------------
  // 10) 야간 광장 후광
  // ----------------------------------------------------------------
  if (night) {
    const ng = B.createRadialGradient(cx, cy, Rc * .35, cx, cy, Rc * 1.45);
    ng.addColorStop(0, "rgba(255,226,150,.17)");
    ng.addColorStop(.5, "rgba(255,214,120,.07)");
    ng.addColorStop(1, "rgba(255,214,120,0)");
    B.globalCompositeOperation = "lighter";
    B.fillStyle = ng;
    B.beginPath(), B.arc(cx, cy, Rc * 1.45, 0, t), B.fill();
    B.globalCompositeOperation = "source-over";
  }

  B.restore();
}

// 사진 스타일 광장 나무 (줄기 + 원형 수관)
function drawPlazaTree44(tx, ty, r) {
  B.save();
  B.translate(tx, ty);
  const _sv96 = shadowVec96(.42);
  B.fillStyle = "rgba(0,0,0,.14)";
  B.beginPath(), B.ellipse(_sv96.x, _sv96.y, r * .9, r * .42, 0, 0, t), B.fill();
  B.fillStyle = "#5a4a32";
  B.fillRect(-2.5, -4, 5, 10);
  const grad = B.createRadialGradient(-r * .25, -6 - r * .3, r * .1, 0, -6, r);
  grad.addColorStop(0, "#6a8a44");
  grad.addColorStop(.5, "#4a6a30");
  grad.addColorStop(1, "#33512a");
  B.fillStyle = grad;
  B.beginPath(), B.arc(0, -6, r, 0, t), B.fill();
  B.strokeStyle = "rgba(40,60,20,.5)";
  B.lineWidth = 1;
  B.beginPath(), B.arc(0, -6, r, 0, t), B.stroke();
  // 하이라이트 잎 덩어리
  B.fillStyle = "rgba(140,180,90,.35)";
  B.beginPath(), B.arc(-r * .28, -6 - r * .32, r * .46, 0, t), B.fill();
  B.restore();
}
