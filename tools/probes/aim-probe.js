// aim-probe.js — 조준 반응속도: 별 1.2·2.5에서 경찰에게 총구를 유지하면 1초 내 발사
// (v36b 이전엔 warnT 3초 카운트다운으로 4초 걸렸다 — 사용자 보고 #4)
const { load } = require("./harness");
function run(label, level, trackEvery) {
  const { sb, S, G, pump } = load();
  pump(20);
  S.tp(1500, 1500);
  G.WANTED.level = level; G.WANTED.sinceCrime = 0; G.WANTED.sinceSeen = 0;
  const cop = G.spawnCop(1800, 1500);
  S.give("pistol");
  pump(10);
  S.player.aiming = !0; S.player.drawT = 1;
  const M = G.M, Za = G.cam, cEl = sb.document.getElementById("c");
  const b0 = G.bullets.length;
  let shotAt = -1;
  for (let f = 0; f < 420; f++) {
    pump(1);
    if (f % trackEvery === 0) {
      const H = cEl.width || 1280, Z2 = cEl.height || 720;
      M.x = (cop.x - (Za.x + Za.kx)) * G.zoom + H / 2;
      M.y = (cop.y - (Za.y + Za.ky)) * G.zoom + Z2 / 2;
    }
    if (G.bullets.length > b0 && shotAt < 0) { shotAt = f; break; }
  }
  const sec = shotAt < 0 ? "없음" : (shotAt / 60).toFixed(2) + "s";
  console.log(`${label}: 첫 발사 ${sec}`);
  process.exitCode = shotAt < 0 || shotAt / 60 > 1.5 ? 1 : process.exitCode;
}
run("정확조준(level1.2)  ", 1.2, 1);
run("지연추적 0.8s(level1.2)", 1.2, 48);
run("정확조준(level2.5)  ", 2.5, 1);
