// station-probe.js — 경찰서 경찰이 출동(이탈) 가능한가 + 네비 지역 건강 검진
// (v36 이전엔 경찰서 내 파편 지역·가구 사이에서 respond 무한 대기 — 사용자 보고 #4의 근원)
const { load } = require("./harness");
const { S, G, pump } = load();
pump(30);
S.tp(600, 2600); S.give("pistol"); S.heat();
pump(5);
const nav = S.nav(), oe = nav.oe, se = nav.se, te = nav.te, Qt = nav.Qt;
const ST = { x0: 1910, y0: 515, x1: 2285, y1: 805 };
const sizes = new Map();
for (let i = 0; i < se.length; i++) if (!oe[i] && se[i]) sizes.set(se[i], (sizes.get(se[i]) || 0) + 1);
const biggest = Math.max(...sizes.values());
console.log(`최대 네비 지역: ${biggest}칸 (${(100 * biggest / [...sizes.values()].reduce((a, b) => a + b, 0)).toFixed(1)}%), 파편(≤15칸): ${[...sizes.values()].filter(s => s <= 15).length}개`);

const stCops = G.cops.filter(c => !c.dead && c.x > ST.x0 - 40 && c.x < ST.x1 + 40 && c.y > ST.y0 - 40 && c.y < ST.y1 + 40);
console.log(`경찰서 근처 경찰 ${stCops.length}명 — 700프레임(≈12초) 내 이탈 추적`);
const result = stCops.map(c => ({ c, exited: false }));
let feFail = false;
for (let f = 0; f < 700; f++) {
  pump(1);
  for (const r of result) {
    if (r.c.dead) continue;
    if (!(r.c.x > ST.x0 && r.c.x < ST.x1 && r.c.y > ST.y0 && r.c.y < ST.y1)) r.exited = true;
  }
}
let ok = 0; const stuckList = [];
for (const r of result) {
  if (r.c.dead || r.exited) ok++;
  else stuckList.push(`${r.c.role}/${r.c.state} @(${Math.round(r.c.x)},${Math.round(r.c.y)})`);
}
console.log(`이탈/사망 ${ok}/${result.length}명`);
stuckList.forEach(s => console.log("  ✗ " + s + " 700프레임 이탈 실패"));
console.log(`수배=${G.WANTED.level.toFixed(2)} 경찰수=${G.cops.length}`);
process.exit(stuckList.length ? 1 : 0);
