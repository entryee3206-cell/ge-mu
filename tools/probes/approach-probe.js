// approach-probe.js — 출동 경찰이 건물 입구로 갈 때 벽을 비비는가 + 실제로 문에 도착하는가
// 사용자 보고: "입구로 가야 하는데 밖에서 벽을 비빈다" 회귀 계측.
// 시나리오: 플레이어를 무기상점 내부에 두고 heat(별3.4) → 개활지에서 경찰 출동.
const { load } = require("/workspaces/ge-mu/tools/probes/harness");
const SEED = parseInt(process.argv[2] || "1234", 10);
const { S, G, pump, feCount, feMsgs } = load(SEED);
pump(30);

const DOOR = { x: 1705, y: 831 };   // 무기상점 문 바깥 접근점
const IN = { x: 1705, y: 767 };     // 문 안쪽
S.tp(IN.x, IN.y);
S.give("pistol");
S.heat();
pump(3);
for (const c of G.cops) c.dead = true;
G.cops.length = 0;

const Z = S.walls();
const rects = [...Z, ...G.BLD];
function distRect(x, y, r) {
  const cx = Math.max(r.x, Math.min(x, r.x + r.w)), cy = Math.max(r.y, Math.min(y, r.y + r.h));
  return Math.hypot(x - cx, y - cy);
}
function nearWall(x, y, thr) { for (const r of rects) if (distRect(x, y, r) < thr) return true; return false; }
function nearestWall(x, y) { let m = 1e9; for (const r of rects) m = Math.min(m, distRect(x, y, r)); return m; }
function inBuilding(x, y) { for (const b of G.BLD) if (b.enter && x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return b; return null; }

// 개활지 출발점(W/E/S/SW). 시작이 건물 안이면 건너뛴다.
const starts = [[1250, 700], [2400, 700], [1705, 980], [1150, 1250]];
const cops = [];
for (const [x, y] of starts) {
  if (inBuilding(x, y)) { console.log(`skip spawn inside building (${x},${y})`); continue; }
  G.spawnCop(x, y);
  const c = G.cops[G.cops.length - 1];
  c.state = "respond"; c.tx = IN.x; c.ty = IN.y; c.path = null;
  cops.push(c);
}

const stat = cops.map(c => ({ c, rub: 0, move: 0, arrived: false, entered: false, minDoor: 1e9, pathSum: 0, px: c.x, py: c.y, traj: [] }));
for (let f = 0; f < 1400; f++) {
  // 플레이어 무적 — 매장 주인에게 사망하면 게임이 재시작되면서 경찰 개체가 교체돼
  // 측정이 무의미해진다(계측 편향의 주원인). 양쪽 빌드 모두 같은 규칙을 적용한다.
  S.player.dead = false, S.player.hp = S.player.maxHp, S.player.downT = 0;
  pump(1);
  for (const s of stat) {
    const c = s.c;
    if (c.dead) continue;
    const sp = Math.hypot(c.vx, c.vy);
    s.pathSum += sp * 0.0167;
    const d = Math.hypot(c.x - DOOR.x, c.y - DOOR.y);
    s.minDoor = Math.min(s.minDoor, d);
    if (d < 45) s.arrived = true;
    if (inBuilding(c.x, c.y)) s.entered = true;
    if (sp > 25) {
      s.move++;
      if (!inBuilding(c.x, c.y) && nearWall(c.x, c.y, 11)) { s.rub++; if (f % 3 === 0) s.traj.push(`f${f}(${Math.round(c.x)},${Math.round(c.y)}) w${nearestWall(c.x, c.y).toFixed(0)}`); }
    }
  }
}
for (const s of stat) {
  const c = s.c;
  console.log(`start(${s.px},${s.py}) state=${c.dead ? "dead" : c.state} 도착=${s.arrived ? "O" : "X"} 입장=${s.entered ? "O" : "X"} 최근접문=${s.minDoor.toFixed(0)} 비빔=${(100 * s.rub / Math.max(1, s.move)).toFixed(0)}%(${s.rub}/${s.move}) 최종=(${Math.round(c.x)},${Math.round(c.y)})`);
  if (s.rub > 10) console.log("   비빔 지점: " + s.traj.slice(0, 14).join(" "));
}
const bad = stat.filter(s => !s.arrived || s.rub / Math.max(1, s.move) > 0.18);
console.log(bad.length ? `✗ ${bad.length}/${stat.length} 문제` : `✓ ${stat.length}/${stat.length} 도착·비빔 정상`);
console.log(`seed=${SEED} 프레임 오류=${feCount()}${feCount() ? " — " + feMsgs().slice(0, 3).join(" | ") : ""}`);
process.exit(bad.length ? 1 : 0);
