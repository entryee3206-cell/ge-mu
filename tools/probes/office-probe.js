// office-probe.js — v45 북서 사무동 · 옥상 장식 계측
const { load } = require("./harness");
const out = [];
const ok = (n, c, d) => out.push(`${c ? "✓" : "✗"} ${n}${d ? " — " + d : ""}`);

{
  const { S, G, pump, feCount } = load(2025);
  pump(40);
  const O = S.office(), b = O.bld;
  ok("사무동 생성", !!b && b.enter && "office" === b.type && b.w >= 700,
    b && `${b.name || "office"} (${b.x},${b.y}) ${b.w}×${b.h}`);
  ok("옛 배경 건물 3채 제거", G.BLD.filter(v => !v.enter && v.y === 2255).length === 0,
    `남은 y2255 배경건물 ${G.BLD.filter(v => !v.enter && v.y === 2255).length}`);

  ok("오픈오피스 가구", O.desks >= 5 && O.chairs >= 6 && O.meeting >= 1 && O.whiteboard >= 1 && O.printer >= 1,
    `책상 ${O.desks} 의자 ${O.chairs} 회의 ${O.meeting} 화이트보드 ${O.whiteboard} 프린터 ${O.printer}`);
  ok("직원 착석", O.staff.length >= 8 && O.staff.every(c => c.sitting && "sit" === c.state),
    `${O.staff.length}명 — ${O.staff.map(c => c.nm).join(",")}`);

  const nav = S.nav(), d = b.doorRect,
    ox = d.x + d.w / 2, oy = d.y + d.h + 20;
  const reach = (x, y) => nav.reach(ox, oy, x, y);
  ok("사무실 출입 연결", reach(b.x + b.w / 2, b.y + b.h / 2) && reach(b.x + 395, b.y + 220),
    `door(${Math.round(ox)},${Math.round(oy)})`);
  ok("회의실/탕비실 도달", reach(b.x + 470, b.y + 108) && reach(b.x + 640, b.y + 230),
    "meeting + breakroom");

  // 옥상 장식 — 사무동과 일반 주택 모두 배치가 생성되는지
  const plan = S.roofPlan(b);
  const kinds = plan ? plan.list.map(p => p.type) : [];
  ok("사무동 옥상 설비", !!plan && plan.list.length >= 6 && kinds.indexOf("hvac") >= 0 && (kinds.indexOf("vent") >= 0 || kinds.indexOf("skylight") >= 0),
    plan ? `${plan.list.length}개 [${kinds.join(",")}]` : "no plan");
  const house = G.BLD.find(v => !v.enter && v.w >= 120 && v.h >= 90);
  const hp = house ? S.roofPlan(house) : null;
  ok("일반 건물 옥상 설비", !!hp && hp.list.length >= 1,
    house && hp ? `${house.w}×${house.h} → ${hp.list.length}개` : "no house");

  ok("프레임 오류 0", feCount() === 0);
}

console.log(out.join("\n"));
if (out.some(l => l.startsWith("✗"))) process.exit(1);
