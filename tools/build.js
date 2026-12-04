#!/usr/bin/env node
/* =============================================================================
 * build.js — src/ 조각들을 순서대로 재결합해 단일 HTML 산출물 생성
 *
 * 규칙:
 *  - src/ 파일명 오름차순(사전순)이 곧 결합 순서다. 번호는 실행/정의 순서를 의미하며
 *    절대 재배열 금지 (top-level let/const 초기화 순서 = TDZ, 바뀌면 즉사)
 *  - 산출물 city-sandbox-v30.html은 생성물이다. 직접 수정 금지 — 수정은 src/에 하고 재빌드
 *
 * 사용: node tools/build.js
 * ============================================================================= */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const OUT = path.join(ROOT, "city-sandbox-v30.html");

const files = fs.readdirSync(SRC).filter(f => !f.startsWith(".")).sort();
if (!files.length) { console.error("✗ src/ 가 비어 있습니다"); process.exit(1); }

// 파일명이 "숫자-이름" 규칙을 따르는지 검사 (정렬 사고 방지)
for (const f of files) {
  if (!/^\d{2}[-.]/.test(f)) {
    console.error(`✗ 파일명 규칙 위반: src/${f} — "NN-이름" 형식이어야 결합 순서가 보장됩니다`);
    process.exit(1);
  }
}

const parts = files.map(f => fs.readFileSync(path.join(SRC, f), "utf8"));
// 조각 저장 시 마지막 개행이 잘리므로 결합 시 라인 구분자를 복원한다
// (split.js의 무손실 증명 = lines.join("\n") 와 동일한 의미)
const out = parts.join("\n");

if (!out.includes("<script>(() => {") || !out.trimEnd().endsWith("</html>")) {
  console.error("✗ 결합 결과가 올바른 HTML이 아닙니다 (script 오픈/종료 확인 실패)");
  process.exit(1);
}

// 산출물이 이미 동일하면 쓰지 않음(타임스탬프 보존)
const prev = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : null;
if (prev === out) {
  console.log(`✓ up-to-date — ${files.length}개 조각, 변경 없음`);
} else {
  fs.writeFileSync(OUT, out);
  const kb = (out.length / 1024).toFixed(0);
  console.log(`✓ 빌드 완료 — ${files.length}개 조각 → ${path.basename(OUT)} (${kb} KB)`);
}
