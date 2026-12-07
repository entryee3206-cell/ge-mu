// gym-mart-probe.js — v42 헬스장/마트/농구장 기능 계측
const { load } = require("./harness");
const { sb, S, G, pump, feCount, feMsgs } = load(1234);
pump(30);
const out = [];
const ok = (n, c, d) => out.push(`${c ? "✓" : "✗"} ${n}${d ? " — " + d : ""}`);
const gm = S.gymMart();
ok("헬스장/마트 존재", !!gm.gym && !!gm.mart, `${gm.gym.type} ${gm.mart.type}`);
ok("트레이너/점원 스폰", !!gm.trainer && !!gm.clerk && !gm.trainer.dead && !gm.clerk.dead, `${gm.trainer && gm.trainer.nm} / ${gm.clerk && gm.clerk.nm}`);
ok("수배 0에서 별 숨김", !gm.starsShown && G.WANTED.level === 0, `starsShown=${gm.starsShown}`);

// nav: 건물 밖 → 실내
const nav = S.nav();
const reachGym = nav.reach(2680, 2255, 2680, 2040);
const reachMart = nav.reach(3092, 2255, 3092, 2040);
ok("헬스장 출입 연결", reachGym, `reach=${reachGym}`);
ok("마트 출입 연결", reachMart, `reach=${reachMart}`);

// 밖에서는 불투명(fadeK 0), 안에서는 1
S.tp(2680, 2255); pump(40);
const fkOut = gm.gym.fadeK;
S.tp(2680, 1900); pump(40);
const fkIn = gm.gym.fadeK;
ok("건물 밖 불투명", fkOut < .02, `fadeK=${fkOut.toFixed(3)}`);
ok("건물 안 내부 표시", fkIn > .9, `fadeK=${fkIn.toFixed(3)}`);
S.tp(2900, 2400); pump(10);

// 운동 → 힘 증가
S.player.st = 100;
for (let i = 0; i < 5; i++) { S.train("bench"); pump(24); }
const str = S.player.str, dmg = S.player.strDmg;
ok("운동으로 힘 증가", str >= 1, `str=${str} dmg=${dmg}`);
// 데미지 배율 검증
const c1 = G.spawnCiv(2900, 2600); pump(2);
const before = c1.hp;
G.damageEntity(c1, 10, 0, S.player); pump(1);
const lost = before - c1.hp;
ok("힘만큼 피해 증가", Math.abs(lost - 10 * dmg) < .01, `lost=${lost.toFixed(2)} expect=${(10 * dmg).toFixed(2)}`);

// 마트 구매
G.money(500000);
S.buyMart("rod"); S.buyMart("lighter"); S.buyMart("gas"); S.buyMart("sneakers");
S.buyMart("basketball"); S.buyMart("flashlight"); S.buyMart("guitar"); S.buyMart("bike");
const gear = S.player.gear;
const bike = G.vehicles.find(v => v.kind === "bike" && Math.abs(v.x - gm.mart.x) < 300);
ok("마트 구매 반영", !!(gear.rod && gear.lighter && gear.gas && gear.sneakers && gear.basketball && gear.flashlight && gear.guitar && gear.bike && bike), JSON.stringify(gear) + " bike=" + !!bike);
S.buildGear();
const gearHtml = sb.document.getElementById("invGear").innerHTML;
ok("T 생활용품 UI", gearHtml.includes("낚싯대") && gearHtml.includes("휘발유"), gearHtml.slice(0, 80));
S.useGear("flashlight");
ok("손전등 토글", S.player.flash45 === true, `flash45=${S.player.flash45}`);

// 낚시 — 강가로 이동
const sample = S.map().river.center.find(s => Math.abs(s.x - 2000) < 42) || S.map().river.center[50];
const bankY = sample.y - sample.w - 18;
S.tp(2000, bankY); pump(5);
S.startFishing(); pump(30);
const fishing = S.gymMart().fishT > 0;
pump(360);
const foods = S.foods();
ok("낚시 시작/획득", fishing && foods.some(f => f.id === "fish" || f.id === "trout"), `fishT=${fishing} foods=${foods.map(f => f.id).join(",")}`);

// 휘발유 뿌리기 + 점화
S.tp(2900, 2450); pump(5);
const puddleBefore = S.gymMart().puddles.length;
S.pourGas(); pump(2);
const puddleAfter = S.gymMart().puddles.length;
S.igniteGas(); pump(20);
const lit = S.gymMart().puddles.some(p => p.puddle45 && p.puddle45.lit > 0);
pump(420);
ok("휘발유/점화", puddleAfter > puddleBefore && lit && S.gymMart().puddles.length === 0, `before=${puddleBefore} after=${puddleAfter} lit=${lit} now=${S.gymMart().puddles.length}`);

// 농구 슛
S.tp(2950, 2415); pump(10);
const rim = S.gymMart().rims[1];
S.aimAt(rim.x, rim.y);
const score0 = S.gymMart().score;
S.throwBall("basketball"); pump(140);
const score1 = S.gymMart().score;
ok("농구 슛 득점", score1 > score0, `score ${score0} → ${score1}`);

S.openMart();
const shopTitle = sb.document.getElementById("shopTitle").textContent;
const shopItems = sb.document.getElementById("shopItems").innerHTML;
ok("마트 상점 UI", shopTitle.includes("종합마트") && shopItems.includes("낚싯대") && shopItems.includes("기타"), shopTitle);
console.log(out.join("\n"));
console.log("frame errors:", feCount(), feMsgs().slice(0, 3));
if (out.some(l => l.startsWith("✗")) || feCount() > 0) process.exit(1);
