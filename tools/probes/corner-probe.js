// corner-probe.js — 플레이어가 건물 '구석'에 붙어 있을 때 출동 경찰이 실제로 들어오는가
// 사용자 보고: "건물 구석에 딱 붙어 있으면 경찰이 밖에서 들어오려다 앞의 벽을 인식하고
// 버벅거리며 못 들어온다". 원인은 두 가지였다.
//  1) lo()의 A* IIFE 안에서 t/e가 시작 좌표 '숫자'인데 t.x/t.y로 써서 시작 스냅 가시성과
//     buildingAt이 항상 null → 실내에서도 '문 바깥점' 폴백이 발동.
//  2) 청각·무전 추정 위치 지터가 벽 밖으로 튀어 경찰이 건물을 한 바퀴 돌았음.
// 시나리오: 무기상점 모서리 4곳에 플레이어를 두고 heat(별3.4) → 경찰 1명 출동.
// 문턱을 넘은 것만으로는 부족하므로, 벽에서 20px 이상 안쪽(실내)까지 들어와야 통과.
const { load } = require("/workspaces/ge-mu/tools/probes/harness");
const SEED = parseInt(process.argv[2] || "1234", 10);
const FRAMES = parseInt(process.argv[3] || "600", 10);

let bad = 0,
  total = 0,
  feTotal = 0;
const names = ["TL", "TR", "BL", "BR"];
for (let i = 0; i < names.length; i++) {
  const { S, G, pump, feCount } = load(SEED + i);
  pump(30);
  const B = G.BLD.find(b => b.type === "guns");
  const inset = 14,
    pts = {
      TL: [B.x + inset, B.y + inset],
      TR: [B.x + B.w - inset, B.y + inset],
      BL: [B.x + inset, B.y + B.h - inset],
      BR: [B.x + B.w - inset, B.y + B.h - inset]
    },
    [px, py] = pts[names[i]];
  S.player.dead = false;
  S.tp(px, py);
  pump(2);
  S.heat();
  pump(1);
  for (const c of G.cops) c.dead = true;
  G.cops.length = 0;
  G.spawnCop(2000, 900);
  const c = G.cops[G.cops.length - 1];
  c.state = "respond";
  c.path = null;

  let firstIn = -1,
    firstDeep = -1,
    minD = 1e9;
  for (let f = 0; f < FRAMES; f++) {
    S.player.dead = false;
    S.player.hp = S.player.maxHp;
    S.player.downT = 0;
    pump(1);
    const inside = c.x > B.x && c.x < B.x + B.w && c.y > B.y && c.y < B.y + B.h,
      margin = Math.min(c.x - B.x, B.x + B.w - c.x, c.y - B.y, B.y + B.h - c.y);
    inside && firstIn < 0 && (firstIn = f);
    inside && margin > 20 && firstDeep < 0 && (firstDeep = f);
    minD = Math.min(minD, Math.hypot(c.x - S.player.x, c.y - S.player.y));
  }
  total++;
  feTotal += feCount();
  const ok = firstDeep >= 0;
  ok || bad++;
  console.log(`${names[i]} player(${px | 0},${py | 0}) 문턱=${firstIn} 실내=${firstDeep} 최근접=${minD | 0} final=(${c.x | 0},${c.y | 0}) state=${c.state} ${ok ? "O" : "X"}`);
}
console.log(bad ? `✗ ${bad}/${total} 구석 진입 실패` : `✓ ${total}/${total} 구석 진입 정상`);
console.log(`seed=${SEED} 프레임 오류=${feTotal}`);
process.exit(bad || feTotal ? 1 : 0);
