#!/usr/bin/env node
/* =============================================================================
 * check.js — 산출물 무결성 검사
 *
 *  1) 드리프트 검출: src/ 재조립 결과와 커밋된 산출물이 다르면
 *     "산출물이 직접 수정됐다"고 경고한다 (빌드 시 덮어써지기 전에 잡아내는 용도)
 *  2) 문법 검사: 산출물의 JS를 컴파일해 파손 여부 확인
 *
 * 사용: node tools/check.js
 * ============================================================================= */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "src");
const OUT = path.join(ROOT, "city-sandbox-v30.html");

// 1) src 재조립
const files = fs.readdirSync(SRC).filter(f => !f.startsWith(".")).sort();
const rebuilt = files.map(f => fs.readFileSync(path.join(SRC, f), "utf8")).join("\n");

let fail = false;

// 2) 드리프트 검출
const disk = fs.readFileSync(OUT, "utf8");
if (disk !== rebuilt) {
  fail = true;
  console.error("✗ 드리프트: city-sandbox-v30.html이 src/ 재조립 결과와 다릅니다.");
  console.error("    산출물을 직접 수정했나요? 그 변경은 다음 빌드 때 사라집니다.");
  console.error("    → 변경을 src/ 해당 조각에 옮기고 node tools/build.js 하세요.");
  console.error("    → src만 바꿨다면 node tools/build.js 로 산출물을 갱신하세요.");
} else {
  console.log("✓ 드리프트 없음 — 산출물 == src 재조립 결과");
}

// 3) 문법 검사 (IIFE 전체를 컴파일만 하고 실행은 안 함)
const m = disk.match(/<script>\(\(\) => \{([\s\S]*)\}\)\(\);<\/script>/);
if (!m) {
  fail = true;
  console.error("✗ 산출물에서 <script> 번들을 찾지 못함");
} else {
  try {
    new vm.Script(m[1], { filename: "bundle.js" });
    console.log("✓ 문법 검사 통과 — 번들 컴파일 성공");
  } catch (e) {
    fail = true;
    console.error("✗ 문법 오류: " + e.message);
  }
}

process.exit(fail ? 1 : 0);
