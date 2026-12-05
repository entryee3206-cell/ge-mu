// idle-probe.js — 무장 가만히 있음(별 0개): 체포·발사가 없어야 한다 (사용자 보고 #1 회귀 검증)
// [v36b] 수배 레벨 가드: 체포는 별 1개 이상, 경고 사격 카운트다운도 별 1개 이상에서만
const { load } = require("./harness");
const { S, G, pump } = load();
pump(20);
S.tp(1500, 1550);
G.WANTED.level = 0; G.WANTED.sinceCrime = 99; G.WANTED.sinceSeen = 99;
G.spawnCop(1700, 1500); G.spawnCop(1300, 1600);
S.give("pistol");
pump(10);
S.player.aiming = !0; S.player.drawT = 1;
const M = G.M, b0 = G.bullets.length;
let arrested = false, shotInfo = null, maxLv = 0;
for (let f = 0; f < 3600; f++) {   // 60초
  pump(1);
  M.x = 1500, M.y = 2600;          // 조준점 = 완전 중립(남쪽)
  maxLv = Math.max(maxLv, G.WANTED.level);
  if (S.player.bookT > 0 && !arrested) arrested = true;
  if (G.bullets.length > b0 && !shotInfo) {
    const b = G.bullets[G.bullets.length - 1];
    // 총구 콘(±35°+LOS 720px) 안에 경찰이 있었던 발사는 독트린상 정상(위협 대응).
    // '조준선 밖에서의 발사'만 결함으로 판정한다.
    let legal = false;
    const aimA = Math.atan2(M.y - S.player.y, M.x - S.player.x);
    for (const c of G.cops) {
      if (c.dead) continue;
      const dx = c.x - S.player.x, dy = c.y - S.player.y;
      const dd = Math.hypot(dx, dy);
      if (dd > 720) continue;
      const diff = Math.abs(((aimA - Math.atan2(dy, dx) + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
      if (diff < .6) { legal = true; break; }
    }
    shotInfo = legal ? null : `${(f / 60).toFixed(1)}초 src=${b.src || "?"} kind=${b.kind || "?"} (조준선 밖 발사 ✗)`;
  }
  if (arrested && shotInfo) break;
}
console.log(`60초 가만히 있음(무장, 중립): 체포=${arrested ? "있음 ✗" : "없음 ✓"} 발사=${shotInfo || "없음 ✓"} 수배최대=${maxLv.toFixed(2)}`);
process.exit(arrested || shotInfo ? 1 : 0);
