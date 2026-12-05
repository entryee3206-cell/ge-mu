// arrest-pos-probe.js — 긍정 사례: 별 1개 이상 비무장 대기자는 체포되어야 한다
const { load } = require("./harness");
const { S, G, pump } = load();
pump(20);
S.tp(1500, 1550);
G.WANTED.level = 1.2; G.WANTED.sinceCrime = 0; G.WANTED.sinceSeen = 0;
G.spawnCop(1700, 1500);
pump(5);
let arrested = false;
for (let f = 0; f < 1800; f++) {   // 30초
  pump(1);
  if (S.player.bookT > 0) { arrested = true; console.log(`✓ ${(f / 60).toFixed(1)}초에 체포 완료`); break; }
}
if (!arrested) {
  const c = G.cops[0];
  console.log(`✗ 30초 내 체포 없음 — 경찰 ${c ? c.state : "?"} @(${c ? Math.round(c.x) : "?"},${c ? Math.round(c.y) : "?"})`);
}
process.exit(arrested ? 0 : 1);
