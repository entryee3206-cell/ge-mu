#!/usr/bin/env node
/* =============================================================================
 * split.js — 모노리스 HTML을 src/ 조각 파일들로 절단 (재분할 가능)
 *
 * 안전 규칙:
 *  1. 각 앵커는 파일 전체에서 "정확히 한 번" 나와야 함 (0개 또는 2개 이상이면 중단)
 *  2. 조각을 순서대로 다시 붙인 결과가 원본과 바이트 단위로 일치해야만 파일을 씀
 *  3. 어떤 내용도 추가/삭제/수정하지 않는다 — 순수 절단만
 *
 * 사용: node tools/split.js [모노리스 경로]
 * ============================================================================= */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const monolith = path.resolve(process.argv[2] || path.join(ROOT, "city-sandbox-v30.html"));

// 절단 테이블: [파일명, 앵커(시작 라인들, 정확한 연속 일치), 설명]
// 설명은 AGENTS.md 파일 지도의 원본이며 여기서만 관리한다 (src 파일엔 주석을 주입하지 않음)
const CUTS = [
  ["00-head.html", null,
   "HTML head·CSS 2블록·UI DOM·<script>(() => { 오픈"],
  ["10-core-util.js", [
    "  /* =========================================================================",
    "   * [이전 이력] 도시 샌드박스 v29 — 대치 AI·건물 봉쇄·구급·공포 반응·쓰러짐·축구 종합 개편",
   ], "버전 히스토리 주석 + minified 유틸(각도/클램프/라운드렉트/먼지/사운드 등) ⛔식별자 리네임 금지"],
  ["20-patch-helpers.js", [
    "  // ===== [v28] 패치 보조 함수 ==============================================",
   ], "v27b~v28 패치 보조(clearAhead/v28Stand/mergeGaps 등)"],
  ["25-ground-decor.js", [
    "  // ===== [v27b] 지면 질감 데코(도로 제외 바닥 현실화) =================================",
   ], "지면 질감 데코(도로 외 바닥 현실화)"],
  ["30-world.js", [
    "  function mt(t, e, a) {",
   ], "지역·건물(it)·매장·병원·경찰서 등 월드 초기 데이터"],
  ["35-food.js", [
    "  // ===== [v15] 매장 음식 진열 · 쇼핑 · 소지품(음식) 시스템 =====================",
   ], "음식 시스템(FOODS/addFood/계산) + v17 음식 스프라이트"],
  ["40-buildings-nav.js", [
    '  const It = ["#8a6a5a", "#7a8a6a", "#6a7a8a", "#9a8a5a", "#8a5a4a", "#7a6a7a", "#8a7a62"],',
   ], "건물 배치·주차 차량·A* 네비(gcA/buildNav)·mergeGaps"],
  ["50-raycast-damage.js", [
    "  // ===== [v15] 공간 인지 시스템 ==============================================",
   ], "공간 인지(buildingAt/sameSpace/canSee)·시야선(ga)·rayCar·피해 판정 보조"],
  ["55-citizens.js", [
    '  const Ca = document.getElementById("chatlog"),',
   ], "채팅 로그·이름 생성·시민 스폰/행동/대화·대화 시작(ja)"],
  ["60-v30core.js", [
    "  // ===== [v30] 신규 시스템 코어 — 링 게이지·카재킹·F 제압·트렁크·버스·CCTV·페이드 ====",
   ], "v30 코어: 링 게이지·카재킹·F 제압·트렁크·버스(102번)·CCTV·페이드"],
  ["65-animals.js", [
    "  // ===== [v34] 동물 — 산책 개(시민에게 목줄)·길고양이(쓰다듬기)·비둘기(날아감) =====",
   ], "v34 동물: 개·길고양이·비둘기"],
  ["70-combat.js", [
    "  // [v19] 수류탄 투척 + 폭발",
   ], "수류탄·폭발 + 메인 keydown 입력 핸들러(6856행 부근) ⚠입력 수정은 여기"],
  ["75-gunshop.js", [
    "  // ===== [v30] 무기상점 오픈 ==================================================",
   ], "무기상점(주인장 AI·판매·강도 협박 drawPayAnim30)"],
  ["80-injury-medic.js", [
    "  // ===== [v27] 부상·구급 시스템 ==============================================",
   ], "v27 부상·구급 + v29 구급차 3대 편제·침대 이송·도보 출동"],
  ["85-police.js", [
    "  // ===== [v16] 비례 대응(Proportionality) 모듈 ================================",
   ], "v16 비례 대응 + 경찰 AI(대치·진입·수색·체포) ⚠핏자국 역추적 포함"],
  ["90-update.js", [
    "  // [v18] 문짝 1개 렌더: s=짝 길이, P=건물 유형 팔레트 (양문: 바깥쪽 힌지, 안쪽으로 개폐)",
   ], "문 렌더·현금 수령·플레이어/시민/경찰/총알/차량 업데이트 틱"],
  ["99-main.js", [
    "  // [v30] shop은 이제 무기상점·트렁크 UI로 사용 — 인라인 display 지정 제거(class로 제어)",
   ], "UI 초기화·게임 시작(Wl)·__sandbox 디버그 API·프레임 오류 가드·rAF 루프·IIFE 종료"],
];

const raw = fs.readFileSync(monolith, "utf8");
const lines = raw.split("\n");

// 1) 앵커 위치 찾기 + 유일성 검증
const marks = []; // {file, idx, anchor}
let cursor = 0;
for (const [file, anchor, desc] of CUTS) {
  if (!anchor) { marks.push({ file, idx: 0, desc }); continue; }
  // 원본에서 앵커 시퀀스가 등장하는 모든 위치 수집 (전체 유일성 검증용)
  const hits = [];
  for (let i = 0; i <= lines.length - anchor.length; i++) {
    let ok = true;
    for (let j = 0; j < anchor.length; j++) {
      if (lines[i + j] !== anchor[j]) { ok = false; break; }
    }
    if (ok) hits.push(i);
  }
  if (hits.length === 0) {
    console.error(`✗ 앵커를 못 찾음: ${file}\n    ${anchor[0].slice(0, 70)}`);
    process.exit(1);
  }
  if (hits.length > 1) {
    console.error(`✗ 앵커가 유일하지 않음(${hits.length}곳): ${file}\n    ${anchor[0].slice(0, 70)}`);
    process.exit(1);
  }
  const idx = hits[0];
  if (idx <= cursor) {
    console.error(`✗ 앵커 순서 어긋남: ${file} (${idx} <= ${cursor})`);
    process.exit(1);
  }
  marks.push({ file, idx, desc });
  cursor = idx;
}

// 2) 절단 → 재조립 → 바이트 동일성 증명 (실패 시 아무 파일도 쓰지 않음)
const pieces = marks.map((m, i) => {
  const end = i + 1 < marks.length ? marks[i + 1].idx : lines.length;
  return lines.slice(m.idx, end);
});
const rebuilt = [].concat(...pieces).join("\n");
if (rebuilt !== raw) {
  console.error("✗ 재조립 결과가 원본과 다릅니다 — 절단에 손실이 있습니다. 아무것도 쓰지 않고 중단.");
  process.exit(1);
}
console.log("✓ 재조립 바이트 동일성 증명 통과 (" + raw.length.toLocaleString() + " bytes)");

// 3) 이제 안전하게 쓰기
fs.mkdirSync(SRC, { recursive: true });
for (let i = 0; i < marks.length; i++) {
  const { file, desc } = marks[i];
  const text = pieces[i].join("\n");
  fs.writeFileSync(path.join(SRC, file), text);
  console.log(`  ${file.padEnd(22)} ${pieces[i].length.toString().padStart(6)}줄  ${desc}`);
}
console.log(`\n✓ src/ ${marks.length}개 파일 절단 완료. 원본: ${path.basename(monolith)}`);
