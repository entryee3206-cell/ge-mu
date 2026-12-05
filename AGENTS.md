# AGENTS.md — 에이전트 개발 가이드 (도시 샌드박스)

이 저장소는 **단일 HTML 게임(city-sandbox-v30.html)**을 **src/ 조각들로 개발**하고,
빌드 스크립트로 다시 단일 HTML을 생성하는 구조다. 이 파일이 사실이다 — 코드를 추측으로
수정하지 말고, 아래 지도와 규칙을 따르라.

## ⛔ 최우선 규칙 (위반 시 작업 전체를 롤백해야 할 수 있음)

1. **`city-sandbox-v30.html`은 생성물이다. 절대 직접 수정 금지.** 수정은 `src/`에 하고
   `node tools/build.js`로 재빌드. (산출물 상단 주석에도 동일 경고가 없어도 이 규칙이 우선)
2. **src/ 파일 재배열 금지.** 파일명 번호(00~99)는 곧 초기화 실행 순서다. top-level
   `let/const`는 TDZ가 있어 순서가 바뀌면 즉사. 파일 간 함수 "호출"은 자유(호이스팅)지만
   top-level 초기화 구문은 반드시 원래 순서를 유지할 것.
3. **`src/10-core-util.js`~`src/40-buildings-nav.js`의 minified 식별자(`Ua`, `Za`, `h`…)를
   리네임 금지.** 동작하는 코드의 대량 리네임은 회귀의 지름길. 읽기 어려우면 아래 용어집 +
   grep으로 확인하고 "주석 추가"로 대응.
4. **새 기능은 새 파일로.** `65-animals.js`처럼 기존 파일에 섹션을 추가하는 대신
   `NN-이름.js`(NN은 끼워 넣을 위치+10)를 만들고 필요하면 기존 파일의 호출 지점만 최소 수정.
   한 파일은 하나의 주제(시스템)만 다룬다.
5. **커밋 전 검증 필수:**
   ```bash
   node tools/build.js   # src → 산출물 재생성
   node tools/check.js   # 드리프트 + 문법 검사
   node tools/smoke.js   # 헤드리스 스모크 (~35초, 프레임 오류·상태 단언)
   ```
   smoke가 실패하면 원인을 규명하기 전까지 커밋 금지. (스모크 자체의 스텁 문제일 수도 있다 —
   `tools/smoke.js` 주석 참고. 게임 버그와 하니스 문제를 구분할 것.)

## 📁 파일 지도 (숫자 = 결합/실행 순서)

| 파일 | 줄 수 | 내용 |
|---|---|---|
| `src/00-head.html` | ~168 | HTML head·CSS 2블록·UI DOM·`<script>(() => {` 오픈 |
| `src/10-core-util.js` | ~580 | 버전 히스토리 주석 + minified 유틸(각도/클램프/라운드렉트/먼지/사운드) ⛔리네임 금지 |
| `src/20-patch-helpers.js` | ~420 | v27b~v28 패치 보조(clearAhead/v28Stand/mergeGaps 등) |
| `src/25-ground-decor.js` | ~170 | 지면 질감 데코(도로 외 바닥) |
| `src/30-world.js` | ~990 | 지역·건물(it)·매장·병원·경찰서 등 월드 초기 데이터 |
| `src/35-food.js` | ~200 | 음식 시스템(FOODS/addFood/계산) + v17 음식 스프라이트 |
| `src/40-buildings-nav.js` | ~1640 | 건물 배치·주차 차량·A* 네비(buildNav) |
| `src/50-raycast-damage.js` | ~420 | 공간 인지(buildingAt/sameSpace/canSee)·시야선(ga)·rayCar·피해 판정 |
| `src/55-citizens.js` | ~990 | 채팅 로그·이름·시민 스폰/행동/대화 |
| `src/60-v30core.js` | ~700 | v30 코어: 링 게이지·카재킹·F 제압·트렁크·버스·CCTV·페이드 |
| `src/65-animals.js` | ~420 | v34 동물: 개·길고양이·비둘기 |
| `src/70-combat.js` | ~200 | 수류탄·폭발 + 메인 keydown 입력 핸들러 ⚠키 수정은 여기 |
| `src/75-gunshop.js` | ~1570 | 무기상점(주인장 AI·판매·강도 협박) + 시민 스폰 Gl |
| `src/80-injury-medic.js` | ~1030 | 부상·구급·구급차 3대 편제·침대 이송·도보 출동 |
| `src/85-police.js` | ~1160 | 비례 대응 + 경찰 AI(대치·진입·수색·체포)·핏자국 역추적 |
| `src/86-nav-smooth.js` | ~64 | v37 네비 성능: 경로 다듬기(string-pulling) 교체(losCells37/smoothPath37) |
| `src/87-trail.js` | ~55 | v37 냄새 궤적: 플레이어 경로 기록(scentTick30)·경찰 궤적 추적(trailAim30) |
| `src/90-update.js` | ~2320 | 문 렌더·현금 수령·플레이어/시민/경찰/총알/차량 업데이트 틱 |
| `src/99-main.js` | ~660 | UI 초기화·게임 시작(Wl)·**__sandbox/__game 디버그 API**·프레임 오류 가드·rAF 루프·IIFE 종료 |

주의: 기능이 버전 순서로 덧붙여진 히스토리 때문에 **관련 코드가 여러 파일에 분산**되어 있다.
예: 시민 스폰은 75-gunshop.js에, 입력은 70-combat.js(키보드)·99-main.js(터치) 등. 수정 전
반드시 grep으로 교차 참조를 확인할 것. "어디 있지?" → `grep -rn "<키워드>" src/`.

## 🧪 검증 도구

| 명령 | 하는 일 | 기대 |
|---|---|---|
| `node tools/build.js` | src/ 17개 조각을 순서대로 결합 → 산출물 생성 | "✓ 빌드 완료" 또는 "✓ up-to-date" |
| `node tools/check.js` | 산출물==src 재조립 비교(드리프트) + 번들 문법 컴파일 | 두 줄 모두 ✓ |
| `node tools/smoke.js` | 헤드리스로 게임 구동: 450프레임 펌프, 디버그 API로 시나리오 유발, 프레임 오류 가드·상태 단언 | "✓ 스모크 통과" (~35초) |
| `node tools/smoke.js 800` | 프레임 수를 늘린 장시간 스모크 (깊은 변경 후 권장) | "✓ 스모크 통과" |
| `node tools/split.js <html>` | 모노리스 HTML을 src/로 재절단 (앵커 기반, 무손실 증명 내장) | 절단 후 반드시 `check.js` |

스모크가 잡는 것: 로드 시 동기 크래시, 프레임당 예외(v34 가드 `window.frameErr34` 호출),
월드 미초기화, 시간 미진행, 스폰/지급/출동 같은 상태 변화 실패, 값 오염(NaN).

스모크의 한계: 렌더 결과(픽셀)는 검증 못 함. 사운드·입력 이벤트는 스텁. 실제 브라우저
확인은 여전히 필요 — <http://localhost:8000/city-sandbox-v30.html> (포트 8000 서버).

### v36 경찰 AI/nav 수정 요약 (2026-12-04)
- **스냅 신뢰성(snap36)**: A* 시작/목표 스냅이 장애물 건너편·파편 지역으로 점프하지 않게
  gaW 직선 도달 + 대형 지역(regionBig36) 우선 (src/75-gunshop.js lo())
- **웨이포인트 전진 임계 완화**: 경찰 10px→16px(끼임 시 24px) — 벽 미끄럼 진동에서 pi 고정 해소
- **경찰서 포스트 착지 보정**: 포스트 좌표가 가구(커피머신) 안에 있던 것 → 자유 칸 스냅 (src/85-police.js)
- **경찰 스폰 스냅**: Fo()가 차단 셀 위에서 시작하지 않게 (src/80-injury-medic.js)
- **구출 슬립 심화**: 직전 구출 6초 내 재끼임이면 반경 확대; v28Stand(대기)도 2회 실패 시 구출
- **exitHelp36(문 통과 구출)**: respond 경찰이 실내↔실외 경계에서 2.4초+ 꼼짝 못 하거나
  문 120px 내 6초 배회 시 문 접근점으로 구출 슬립 (src/40-buildings-nav.js)
- **조준 판정 관용화**: o 콘 ±29°→±43°, ko 콘 ±26°→±35°·지속 1.4→2초, ko 중 경고 3초→0.8초
  (경찰 strafe로 조준선이 깨져 warnT 3초 카운트다운을 타던 것 — "겨누면 3초 뒤 발사" 수정)
- **진행형 수색 추론**: hunt의 목격지 예측이 1.5초 고정 → 수색마다 1.5→3→4.5→6초 확장,
  속도 ~0이면 황금각 확장 링 수색. 실내 수색 3번째마다 건물 최원점 훑기(sweep36)
- 실내 클리어런스 11→9px (문 주변 가구 사이 통로 개방, 실측 이탈률 개선)

알려진 잔여 이슈: 경찰서 문턱에서 인/아웃 바운스하는 경찰이 드물게 있음(스테이션 프로브
3회 중 1회 1명). 파편 포켓 7개는 대부분 벽 봉쇄로 정상적 고립.

### v37 경찰 nav/추적 개선 요약 (2026-12-05)
사용자 보고 2건: (1) 입구로 갈 때 밖에서 벽을 비빔, (2) 골목·벽 뒤 은신 시 추적을 잊음.
- **벽 비빔(순수 추적 조향)**: `lo()`의 경로 추종이 웨이포인트를 직접 겨냥했다. 경찰이
  스프린트로 벽 옆 웨이포인트를 지나쳐 벽에 눌리면, 웨이포인트가 거의 수직이 되어 겨냥각이
  벽을 따라가고 세로로만 진동(기존 stuckT는 '이동은 하므로' 못 잡음 → 구출도 안 됨, 계측:
  한 경찰이 21초 중 91% 벽 비빔). **현재 위치를 경로에 투영한 뒤 그보다 L(16+0.12·속도)만큼
  앞선 점을 겨냥**하는 순수 추적(pure pursuit)으로 교체 → 입구 접근 3방향 프로브 3/3 도착·
  비빔 0~7%(기존: 2/3 미도착). 도착 판정은 웨이포인트 기준 유지.
- **냄새 궤적(src/87-trail.js)**: 플레이어가 이동 중이면 0.22초마다 위치를 16초간 기록.
  경찰은 **목격/무전으로 위치를 아는 시점(c.trailT) 이후의 궤적만** 따라가, 시야를 잃어도
  실제로 지나간 길(골목·코너)을 밟는다. 한 번도 못 본 경찰은 따라오지 않는다(전지 방지).
  16초 이상 자리를 지키면 궤적이 사라져 은신 성립. 궤적 끝 도달 시 기존 수색(건물 훑기)으로
  복귀하며, 그 폴백은 궤적 끝(사라진 지점)을 중심으로 돈다.
  계측(trail-probe): 숨은 곳 최근접 거리 궤적ON 161px vs OFF 506px.
- **회귀 프로브**: `tools/probes/approach-probe.js`(입구 접근 3방향 벽비빔·도착),
  `trail-probe.js`(궤적 추적). 하니스 `load(seed)`로 결정적 재현 지원.
- 검증: build/check ✓, smoke 450·800 ✓(800의 시민 수 단언은 기존 플레이크), nav 9/9,
  station 3/3(기존 플레이크 1/3), idle·aim·arrest 정상.


## 🐛 디버그 API (콘솔/스모크에서 상태 조작·검증)

**신형 `window.__sandbox`** (src/99-main.js 정의):
- `player` (Ua 참조), `give(id)` 무기 지급+장착, `equip(id)`, `heat()` 경찰 출동 시뮬(level 3.4),
  `calm()` 상황 초기화, `wanted()` 수배 레벨 조회, `spawnRiot(x,y)` 티어2 경찰 스폰,
  `tp(x,y)` 순간이동, `med()` 구급 상태, `injLv(e)` 부상 단계, `cops()`/`citizens()`/`cars()`/`animals()`,
  `canSee`/`sameSpace`/`buildingAt`/`ga` (인지 판정 직접 호출), `nav().reach(x1,y1,x2,y2)` 네비 연결성,
  `v28()` 네비/스틱 계측(stand: 탐색 실패 대기 횟수, rescue: 구출 슬립 횟수, merged: 틈 병합 수)

**구형 `window.__game`** (src/99-main.js 말미 정의):
- `spawnCiv(x, y)` ⚠️**좌표 인자 필수** — 없이 부르면 NaN 좌표 시민이 생겨 업데이트가 무한루프에 빠짐
- `spawnCop(x, y)`, `spawnPoliceCar(x, y)`, `teleport(x, y)`, `setTime(0~1)`,
  `addCrime(severity, x, y)` ⚠️**severity는 숫자** (예: 1.2) — 문자열 주면 수배 레벨이 NaN 오염
- `hour`, `darkness`, `zoom`, `civs`, `cops`, `vehicles`, `WANTED`, `BLD`, `bullets`, `cam`, `keys`, `M`(마우스)

## 📖 minified 식별자 용어집 (확인된 것만; 수정 전 grep으로 재확인)

| 식별자 | 의미 | 근거 |
|---|---|---|
| `Ua` | 플레이어 객체 (x,y,vx,vy,hp,money,inv,ammo…) | `__sandbox.player: Ua` |
| `Za` | 카메라 (x,y,kx,ky — k=흔들림) | `__game.cam → Za` |
| `_a` | 무기 정의 테이블 (kind/mag/big…) | `give: _a[t].kind` |
| `go` | 수배·경찰 상태 (level, tipT, sinceCrime, sinceSeen, ax, ay, pend) | `__game.WANTED: go` |
| `R` | 시민 배열 | `__sandbox.citizens: () => R` |
| `C` | 경찰 배열 | `__sandbox.cops: () => C` |
| `A` | 차량 배열(버스·경찰차 포함) | `__game.vehicles: A` |
| `it` | 건물 배열 | `__game.BLD: it` |
| `h` | 총알 배열 | `__game.bullets: h` |
| `Z` | 벽 배열 | `__sandbox.walls: () => Z` |
| `ft` | 소품·가구 배열 | `__game.props: ft` |
| `Xa` | 마우스/조준 입력 상태 | `__game.M: Xa` |
| `Ya` | 키 입력 상태 | `__game.keys: Ya` |
| `L` | 사운드 엔진 (swing/boom/dry/alarmStop…) | `__game.SFX: L` |
| `Ml` | 토스트 표시 | `__game.toast: Ml` |
| `Wl` | 게임 시작/재시작 | `__game.startGame: Wl` |
| `Na` / `wa` / `ht` | damageEntity / damagePropHit / breakProp | `__game` |
| `vo` | addCrime(severity숫자, x, y) | `__game.addCrime: vo` |
| `Fo` / `Qo` / `Gl` | spawnCop / spawnPoliceCar / spawnCiv | `__game` |
| `ua` | shoot (발사) | `__game.shoot: ua` |
| `ja` / `Ia` | startTalk / chatSay | `__game` |
| `ga(x,y,x2,y2,openDoor)` | 시야선 판정(열린 문 통과) | `__sandbox.ga` |
| `tl` | 게임 경과 시간(초) | 프레임 가드·armedMem |
| `Mn`/`vn` | 하루 진행 변수 / 하루 길이 | `setTime: Mn = vn * t / 24` |
| `Tn()` / `kn()` | 현재 시각(hour) / 어둠(0~1) | `__game.hour/darkness` |
| `_n` | 줌 배율 | `__game.zoom: _n` |
| `B` / `E` | 메인 캔버스 2D 컨텍스트 / 캔버스 엘리먼트(추정) | 99-main 렌더 |
| `Rn` | 미니맵 컨텍스트(추정) | 99-main 미니맵 |
| `AN` / `cams30` | 동물 배열 / CCTV 배열 | `__sandbox` |
| `t` | 2π (파일 상단 const t = 2 * Math.PI) | 10-core-util |

## 🔀 일반 워크플로우

1. 태스크 파악 → 파일 지도로 관련 조각 특정 → grep으로 교차 참조 확인
2. `src/` 수정 (새 시스템이면 새 `NN-이름.js`)
3. `node tools/build.js && node tools/check.js && node tools/smoke.js`
4. 커밋: **src/와 산출물을 함께** 커밋 (산출물이 최신 빌드임을 유지)
5. 사용자가 브라우저(<http://localhost:8000/city-sandbox-v30.html>)에서 확인

롤백 기준점: 태그 `pre-split-baseline` (src 분할 이전의 모노리스 원본)
