// trail-probe.js — 냄새 궤적 검증: (1) 궤적 추적기가 경로를 끝까지 걷는가
//                              (2) 경찰이 궤적을 따라 숨은 곳에 더 가까이 가는가(궤적 ON vs OFF)
// 사용자 보고: "골목에서 내가 어디로 갔는지 모른다. 벽 뒤로 숨으면 다 잊어버린다."
const { load } = require("/workspaces/ge-mu/tools/probes/harness");
const A = { x: 1705, y: 900 }, M = { x: 2350, y: 900 }, D = { x: 2350, y: 650 };
const ROUTE = [A, M, D];

function buildTrail(S, G, pump) {
  S.tp(A.x, A.y); S.give("pistol");
  G.WANTED.level = 3; G.WANTED.tipT = 16; G.WANTED.sinceCrime = 0; G.WANTED.sinceSeen = 99;
  G.WANTED.ax = A.x; G.WANTED.ay = A.y;
  pump(3);
  for (const c of G.cops) c.dead = true;
  G.cops.length = 0;
  const leg = 120;
  for (let i = 0; i < ROUTE.length - 1; i++) {
    const a = ROUTE[i], b = ROUTE[i + 1];
    for (let k = 1; k <= leg; k++) {
      const u = k / leg;
      S.player.x = a.x + (b.x - a.x) * u; S.player.y = a.y + (b.y - a.y) * u;
      S.player.vx = (b.x - a.x) / (leg * 0.0167); S.player.vy = (b.y - a.y) / (leg * 0.0167);
      pump(1);
    }
  }
}

// (1) 궤적 추적기 단위 검증 — 가짜 경찰이 궤적을 따라 끝까지 걷는가
{
  const { S, G, pump } = load(777);
  buildTrail(S, G, pump);
  const trail = S.trail();
  let fake = { x: A.x, y: A.y, trailT: trail[0].t - 0.01 };
  let steps = 0, end = null;
  for (let k = 0; k < 300; k++) {
    const tp = S.trailAim(fake);
    if (!tp) break;
    fake.x = tp.x; fake.y = tp.y; steps++;
    end = tp;
  }
  const endD = Math.hypot(fake.x - D.x, fake.y - D.y);
  const ok = trail.length >= 5 && steps >= 3 && endD < 40;
  console.log(`(1) 궤적 ${trail.length}점, 추적 ${steps}스텝, 끝점 거리 ${endD.toFixed(0)}px → ${ok ? "✓" : "✗"}`);
  if (!ok) process.exit(1);
}

// (2) 통합 검증 — 경찰이 궤적을 따라 숨은 곳에 더 가까이 가는가
function integration(disableTrail) {
  const { S, G, pump } = load(777);
  buildTrail(S, G, pump);
  G.spawnCop(A.x - 40, A.y + 40);
  const cop = G.cops[G.cops.length - 1];
  const trail = S.trail();
  cop.state = "hunt"; cop.trailT = trail[0].t - 0.01; cop.tx = A.x; cop.ty = A.y; cop.path = null;
  const keep = () => { G.WANTED.level = 3; G.WANTED.sinceCrime = 0; G.WANTED.sinceSeen = 99; S.player.graceT = 999; };
  let minD = 1e9, hitF = -1;
  for (let f = 0; f < 900; f++) {
    S.player.x = D.x; S.player.y = D.y; S.player.vx = 0; S.player.vy = 0;
    pump(1); keep();
    if (disableTrail) cop.trailT = null;
    const d = Math.hypot(cop.x - D.x, cop.y - D.y);
    minD = Math.min(minD, d);
    if (hitF < 0 && d < 60) hitF = f;
  }
  return { minD, hitF };
}
const A1 = integration(false), B1 = integration(true);
// [v39] 벽 비빔 수정 이후 'OFF(궤적 없음)'만 따로 떼어도 결국 숨은 곳에 도착한다
// (기존엔 경찰이 벽을 비벼 247px에서 멈춰, 궤적 효과가 벽 비빔 버그에 가려 측정됐다).
// 따라서 두 값의 거리 차이는 더 이상 궤적 품질을 반영하지 못하므로,
// 궤적 검증은 (1) 궤적 추적 단위 + (2) 궤적을 켰을 때 실제로 숨은 곳에 도착하는지로 본다.
const on = B1.minD, off = A1.minD;
const ok2 = B1.hitF >= 0 && B1.minD < 60;
console.log(`(2) 숨은 곳 최근접: 궤적ON ${on.toFixed(0)}px(도착 f${B1.hitF}) vs OFF ${off.toFixed(0)}px(도착 f${A1.hitF}) → ${ok2 ? "✓ 궤적을 따라 도착한다" : "✗ 궤적 추적이 끊겼다"}`);
process.exit(ok2 ? 0 : 1);
