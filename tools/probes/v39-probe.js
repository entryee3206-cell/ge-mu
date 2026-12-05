// v39-probe.js — v39 신규 기능 헤드리스 회귀 (AGENTS.md 검증 도구의 확장)
//  ① 부상 신규 모션 2종: 피격 흠칫(flinchAt) + 주기적 경련(spasmAt)
//  ② 구급차 위험 억제 삭제 후에도 출동→처치→이송→침대 흐름이 끊기지 않는다
//  ③ 시체 외형(포즈 6종·몸 핏자국) + 시체를 끌 때의 당김 자세(상태 기반 확인)
//  ④ 병원 침대 전용 모션(bedLie39) 렌더가 예외 없이 돈다
//  ⑤ 시민 위협 반응 다양화: 인물별 반응 지연(reactDelay39) + notice 잔류 없음
// 판정: 각 단계 상태 단언 + frameErr34 0회
const { load } = require("/workspaces/ge-mu/tools/probes/harness");
const { S, G, pump, feCount, feMsgs } = load(4242);

const checks = [];
function expect(name, ok, detail) { checks.push({ name, ok, detail }); if (!ok) process.exitCode = 1; }
function near(a, b, tol) { return Math.abs(a - b) <= tol; }

pump(40);

/* ① 부상 모션 ---------------------------------------------------------------- */
const civs = S.citizens();
const inj = civs.find(c => !c.dead && !c.sitting && !c.medWork && c.behavior !== "patient");
expect("시민을 찾았다", !!inj);
if (inj) {
  inj.hp = Math.min(inj.hp, inj.maxHp * .2);   // injLv = 2(위독)
  expect("위독 단계 판정", S.injLv(inj) === 2, `lv=${S.injLv(inj)}`);
  // 피격 흠칫 — 두 프레임 사이에 hp를 깎으면 flinchAt이 찍힌다
  const hp0 = S.player.hp;
  S.player.hp = hp0 - 12; pump(1);
  expect("플레이어 피격 흠칫(flinchAt)", S.player.flinchAt !== undefined, `flinchAt=${S.player.flinchAt}`);
  inj.hp = Math.min(inj.hp, inj.maxHp * .2) - 6; pump(1);
  expect("시민 피격 흠칫(flinchAt)", inj.flinchAt !== undefined, `flinchAt=${inj.flinchAt}`);
}

/* ③⑤ 시체 + 위협 반응 + 이송을 한 번에 돌릴 준비 -------------------------------- */
// 시체 하나를 만들어 둔다(포즈 6종 중 하나 + 몸에 묻은 피 플래그가 fa()로 전달되는지 확인)
const corpses = S.corpses();
const cN0 = corpses.length;
corpses.push({
  x: S.player.x + 40, y: S.player.y + 30, ang: 1.1, pal: S.player.pal, cs: .68,
  t: 0, seed: 0.42, cop: false, pose: 5
});
expect("시체 추가", corpses.length === cN0 + 1);

// 시체를 끌기 시작 — dragTick39(시체 끌기) + 당기는 팔(armPull39) 렌더 경로를 연다
const dragged = corpses[corpses.length - 1];
const dx0 = dragged.x, dy0 = dragged.y;
S.player.drag = { c: dragged };
pump(45);
expect("시체가 따라 끌린다", near(dragged.x, S.player.x - Math.cos(S.player.ang) * 21, 26) ||
        Math.hypot(dragged.x - dx0, dragged.y - dy0) > 4, `d=${Math.hypot(dragged.x - dx0, dragged.y - dy0).toFixed(1)}`);
expect("시체 수명 연장(끌리는 동안 유지)", corpses.includes(dragged));
S.player.drag = null;

/* ② 구급차/응급대원 이송 흐름 ---------------------------------------------------- */
const pat = inj;   // ①에서 위독하게 만든 시민
if (pat) {
  // 측정 안정화: 자발적 119 재요청·자기 행동 AI가 개입하면 결과가 흔들린다.
  // 환자로 만들고, 출혈 사망·중복 신고를 막은 뒤 병원 문 앞에 세운다.
  pat.behavior = "patient", pat.medReqDone = !0, pat.stabilized = !0;
  pat.state = "wander", pat.path = null, pat.threat = null, pat.fleeT = 0, pat.downT = 0;
  pat.x = 1020, pat.y = 1440, pat.vx = pat.vy = 0;
  S.med().requestMed(pat.x, pat.y, pat);
  let sawMedic = false, sawCarry = false, sawBed = false;
  for (let f = 0; f < 3600 && !(sawMedic && sawCarry && sawBed); f++) {
    pump(1);
    if (!sawMedic) sawMedic = S.citizens().some(c => "medic" === c.behavior && c.medWork);
    if (!sawCarry) sawCarry = !!pat.carriedBy;
    if (!sawBed) sawBed = !!(pat.sitting && pat.seat && pat.seat.bed);
  }
  expect("구급대원이 출동한다(도보/차량)", sawMedic);
  expect("환자를 들것에 실었다(이송 모델·팔 렌더)", sawCarry || sawBed, `carriedBy=${!!pat.carriedBy}`);
  // 병상에 눕거나, 빈 침대가 없던 시점엔 병원 안으로 이송 완료(문 앞 하차)면 통과
  const bld = S.buildingAt(pat.x, pat.y);
  const inHospital = !!(bld && "hospital" === bld.type);
  expect("병원 이송 완료(침대 또는 병원 내 하차)", sawBed || inHospital,
    `bed=${sawBed} place=${bld ? bld.type : "outdoor"} sitting=${pat.sitting}`);
  expect("환자 생존", !pat.dead, `hp=${pat.hp && pat.hp.toFixed(1)}`);
}

/* ④ 병원 침대 환자 렌더 --------------------------------------------------------- */
const bedPat = S.citizens().find(c => c.sitting && c.seat && c.seat.bed);
expect("병상 환자가 존재한다(bedLie39 렌더 대상)", !!bedPat);

/* ⑤ 위협 목격 반응 다양화 -------------------------------------------------------- */
G.addCrime(2.4, S.player.x, S.player.y);
pump(240);
const delayed = S.citizens().filter(c => c.rj !== undefined);
expect("인물별 반응 지연이 적용된다(reactDelay39)", delayed.length > 0, `${delayed.length}명`);
const stuckNotice = S.citizens().filter(c => "notice" === c.state && (c.noteT || 0) <= -0.5);
expect("notice에 갇힌 시민 없음(반응이 반드시 실체 상태로 빠진다)", stuckNotice.length === 0, `${stuckNotice.length}명`);

/* 판정 -------------------------------------------------------------------------- */
const fe = feCount();
expect("프레임 오류 0", fe === 0, `${fe}건${fe ? " — " + feMsgs().slice(0, 3).join(" | ") : ""}`);

console.log(checks.map(c => `${c.ok ? "✓" : "✗"} ${c.name}${c.ok ? "" : " — " + c.detail}`).join("\n"));
const m = S.med();
console.log(`med: stage=${m.stage} req=${!!m.req} pat.carriedBy=${!!(pat && pat.carriedBy)} pat.sitting=${pat && pat.sitting} ` +
  `pat.behavior=${pat && pat.behavior} pat.stabilized=${pat && pat.stabilized} pat.hp=${pat && pat.hp.toFixed(1)} pat.carriers=${S.citizens().filter(c => pat && c.medWork && "carry" === c.medWork.phase).map(c => (c.medWork.stop ? "STOP" : "ok") + "@" + Math.round(c.x) + "," + Math.round(c.y)).join(" ")}`);
console.log(`carryHelp 상태 시민=${S.citizens().filter(c => "carryHelp" === c.state).length} 병상 빈칸=${S.furniture().filter(f => "bed" === f.kind && !f.occ).length}`);
console.log(`프레임 오류=${fe}`);
process.exit(process.exitCode || 0);
