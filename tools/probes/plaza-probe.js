// plaza-probe.js — v43 강변/분수 광장 연출 계측
const { load } = require("./harness");
const out = [];
const ok = (n, c, d) => out.push(`${c ? "✓" : "✗"} ${n}${d ? " — " + d : ""}`);

// 1) 배우/벤치/비둘기
{
  const { S, G, pump, feCount } = load(1234);
  pump(40);
  const P = S.plaza(), nav = S.nav();
  const alive = a => (a || []).filter(x => x && !x.dead).length;
  ok("광장 배우 스폰", alive(P.tourists) >= 12 && alive(P.buskers) >= 2 && alive(P.audiences) >= 10 && alive(P.pickpockets) >= 2,
    `관광 ${alive(P.tourists)} · 버스커 ${alive(P.buskers)} · 구경 ${alive(P.audiences)} · 소매치기 ${alive(P.pickpockets)}`);
  ok("벤치 군상", P.sitters.length >= 6 && P.sitters.every(c => "sit" === c.state && c.sitting),
    P.sitters.map(c => c.role).join(","));
  ok("직장인/화가/노인", alive(P.offices) >= 3 && alive(P.painters) >= 1 && !!P.feeder && alive(P.picnics) === 0,
    `office ${alive(P.offices)} painter ${alive(P.painters)} picnic ${alive(P.picnics)}`);
  ok("비둘기 떼", P.pigeons.length >= 9, `${P.pigeons.length}마리`);
  // [v45] 파라솔/돗자리 제거 + 가장자리 링(수풀/화단/볼라드/세로벤치)
  {
    const f = S.furniture();
    const cnt = k => f.filter(p => k === p.kind).length;
    ok("파라솔·돗자리 제거", cnt("plazaTable46") === 0 && cnt("picnic46") === 0 && alive(P.picnics) === 0,
      `table ${cnt("plazaTable46")} picnic ${cnt("picnic46")}`);
    ok("광장 가장자리 링", cnt("hedge46") >= 20 && cnt("planter46") >= 10 && cnt("bollard46") >= 20 && cnt("benchV46") >= 2,
      `hedge ${cnt("hedge46")} planter ${cnt("planter46")} bollard ${cnt("bollard46")} benchV ${cnt("benchV46")}`);
  }

  // 2) 관광객 사진 — 소매치기 변수를 잠시 제거
  P.pickpockets.forEach(p => p.dead = true);
  pump(5);
  S.tp(P.fountain.x, P.fountain.y + 42); pump(900);
  const shots = P.tourists.reduce((n, t) => n + (t.photoCount46 || 0), 0);
  ok("관광객 사진 촬영", shots >= 4, `총 ${shots}회`);

  // 3) 노인 모이
  S.tp(P.feeder.feedSpot46.x, P.feeder.feedSpot46.y + 70); pump(600);
  const nearBird = P.pigeons.filter(pg => Math.hypot(pg.x - P.feeder.feedSpot46.x, pg.y - P.feeder.feedSpot46.y) < 130).length;
  ok("노인 비둘기 먹이", nearBird >= 4, `모이 주변 ${nearBird}마리`);

  // 4) 팁 상호작용 — 버스커 케이스 프롬프트
  const buskerCase = S.furniture().find(p => "buskerCase46" === p.kind);
  S.tp(buskerCase.x + buskerCase.w / 2, buskerCase.y + buskerCase.h / 2 + 28); pump(3);
  const pr = S.prompt();
  G.money(50000);
  let before = 0;
  S.player.money = 50000; before = S.player.money;
  if (pr && "tip46" === pr.type) S.tipBusker(pr.p);
  ok("버스커 팁", !!pr && "tip46" === pr.type && S.player.money < before, `prompt=${pr && pr.type} ₩${before}→${S.player.money}`);
  ok("프레임 오류 0", feCount() === 0);
}

// 5) 소매치기 — 플레이어를 멀리 두고 광장 관광객을 노리는지
{
  const { S, G, pump, feCount } = load(99);
  pump(40);
  const P = S.plaza();
  S.tp(P.fountain.x + 900, P.fountain.y + 900);
  let stolen = 0;
  for (let k = 0; k < 4; k++) {
    pump(600);
    stolen = P.tourists.concat(P.audiences, P.picnics, P.kids).filter(v => "flee" === v.state).length;
    if (stolen > 0) break;
  }
  ok("소매치기 범행", stolen > 0, `도주 피해자 ${stolen}명`);
  ok("소매치기 프레임 오류 0", feCount() === 0);
}

console.log(out.join("\n"));
if (out.some(l => l.startsWith("✗"))) process.exit(1);
