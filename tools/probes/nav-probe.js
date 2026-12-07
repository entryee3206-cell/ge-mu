// nav-probe.js — 네비 그리드 건강 검진: 지역 파편화 + 건물 문 통로 연결성
const { load } = require("./harness");
const { S, G, pump } = load();
// [v45] 첫 틱에 initWorld30이 네비를 다시 계산한다(45·46·47이 추가한 건물 반영).
pump(2);
const nav = S.nav(), oe = nav.oe, se = nav.se, te = nav.te, ee = nav.ee, Qt = nav.Qt;
console.log(`그리드 ${te}x${ee} (${Qt}px 셀), 벽칸 ${oe.filter(v => v).length}`);
const sizes = new Map();
for (let i = 0; i < se.length; i++) {
  if (oe[i] || !se[i]) continue;
  sizes.set(se[i], (sizes.get(se[i]) || 0) + 1);
}
const arr = [...sizes.values()].sort((a, b) => b - a);
const free = arr.reduce((a, b) => a + b, 0);
console.log(`자유칸 ${free}개, 지역 ${arr.length}개, 최대 지역 ${(100 * arr[0] / free).toFixed(1)}%, 파편(≤15칸) ${arr.filter(s => s <= 15).length}개`);
console.log("파편 위치(정보용): " + (() => {
  const seen = new Set(), spots = [];
  for (let y = 0; y < ee && spots.length < 10; y++)
    for (let x = 0; x < te && spots.length < 10; x++) {
      const i = y * te + x;
      if (!oe[i] && se[i] && sizes.get(se[i]) <= 15 && !seen.has(se[i])) {
        seen.add(se[i]);
        spots.push(`#${se[i]}(${sizes.get(se[i])}@${x * Qt + 10},${y * Qt + 10})`);
      }
    }
  return spots.join(" ");
})());
let ok = 0; const bad = [];
for (const b of G.BLD) {
  if (!b.enter || !b.doorRect || !b.doorObj) continue;
  const dx = b.doorRect.x + b.doorRect.w / 2, dy = b.doorRect.y + b.doorRect.h / 2;
  const inw = { t: [0, 1], b: [0, -1], l: [1, 0], r: [-1, 0] }[b.doorObj.side];
  let linked = false;
  for (const s of [20, 35, 50]) {
    const [icx, icy] = nav.ye(dx + inw[0] * s, dy + inw[1] * s);
    const [ocx, ocy] = nav.ye(dx - inw[0] * s, dy - inw[1] * s);
    const ic = icy * te + icx, oc = ocy * te + ocx;
    if (oe[ic] || oe[oc]) continue;
    if (se[ic] === se[oc]) { linked = true; break; }
  }
  linked ? ok++ : bad.push(`(${Math.round(b.x)},${Math.round(b.y)}) ${b.name || b.type || "?"}`);
}
console.log(`문 통로 연결: ${ok}/${ok + bad.length}`);
bad.forEach(x => console.log("  ✗ " + x));
process.exit(bad.length ? 1 : 0);
