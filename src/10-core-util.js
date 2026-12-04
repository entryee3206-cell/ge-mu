  /* =========================================================================
   * [이전 이력] 도시 샌드박스 v29 — 대치 AI·건물 봉쇄·구급·공포 반응·쓰러짐·축구 종합 개편
   * -------------------------------------------------------------------------
   * [v31] 경찰 AI 판단 구조 개편 — 실내 대치·사격 대응·문 앞 호버링·끼임 종합 수정:
   *   0) canSee 잔여 sameSpace 게이트 제거 — v28 주석은 철회를 선언했지만 코드엔 남아
   *      '열린 문 너머 150px 초과'를 전부 실명 처리(교전·체포·사격 판정 전부 파생 오류).
   *   1) 공간 압축(진입 독트린) — 대상이 다른 공간(실내↔실외)이면 거리 유지·strafe 폐기,
   *      '문 통과 진입' 최우선. 기존엔 선호 거리(150~250px) 오프셋이 문 밖에 걸려
   *      문 앞에서 호버링·원돌기만 했다(사용자 보고: 들어간 걸 봤는데도 안 들어감).
   *   2) 사격 개화 단축 — 최근 6초 내 발포(총격범)면 즉시 개화(기존 2.2s), 조준각
   *      .55→.72rad, 버스트 리필 .7~1.5s→.4~.85s, 겨눔당한 즉응 sinceShot 2.4→5s.
   *   3) zo(사선 시민 금지선)에 시야·공간 추가 — 벽 뒤 시민까지 금지선으로 쳐서
   *      번잡한 거리 사격이 봉쇄됐던 것 수정.
   *   4) 총성 청각 채널 — 시야가 막혀도 480px 내 발포는 대략적 위치 추적 + 총성 방향
   *      으로 고개 돌림(시야각은 총성 핫 구간 ±150°로 확대). 벽 하나 너머 총격에
   *      경찰 전원이 무지각이던 인지 공백 제거.
   *   5) 무장 용의자 독트린 상향 — 총 든 채 1.5성↑ = 총기 대응 2단계(기존 1단계라
   *      곤봉 접근하다 순살 = 사격 대응이 구조적으로 늦음).
   *   6) 실내 선호 거리 40% 압축 — 실내 폭 200~300px에 150~250px 선호 거리는 벽 밖으로
   *      밀려나 후퇴 원돌기를 만들었다. 실내 대치 전환 교전 전환 지연(lostT 2.5→1.1s).
   *   7) ao() 끼임=도착 잔여 버그(v26이 lo()에만 적용) 수정 — respond가 벽에 막히기만
   *      해도 hunt로 넘어가는 가짜 진행 제거. 체포 추격 ao→mvA(문 인지 동선).
   *   8) 대치 타이머 개편 — 실내 3.5초/실외 5초 경계 자세 → 진입 명령(기존 8초는
   *      문 앞 원돌기의 시간 예산이었다). 교전 전환 즉시 장전(burstCool ≤.15).
   *   9) 검증: 헤드리스 하니스에서 출동→접근(5~17s)→실내 진입(도착 후 1~3s)→교전
   *      전환→개화→실사격(플레이어 피해 확인)→체포까지 전 구간 통과, 런타임 에러 0.
   * -------------------------------------------------------------------------
   * [이전 이력] 도시 샌드박스 v29 — 대치 AI·건물 봉쇄·구급·공포 반응·쓰러짐·축구 종합 개편
   * -------------------------------------------------------------------------
   * [v35] 경찰 네비 근본 개선·구급차 3대 편제·침대 이송·도보 출동:
   *   1) 지역 불일치 진입 버전 — 실외 경찰 + 실내 목표(다른 네비 지역) 조합에서
   *      기존 재스냅은 목표를 '경찰 쪽 벽 근처 칸'으로 옮겨 벽을 뚫으려고 비끼었다.
   *      이제 문 안쪽 접근점으로 들어간 뒤 원 목표를 다시 잡는다.
   *   2) 실내 네비 여유 13→11px — 진열대·카운터가 실내를 쪼개 만드는 지역 파편화 완화
   *      (건물 소속 벽·가구만 적용, 통관 없는 벽 관통은 여전히 불가).
   *   3) 수색 수렴 — 마지막 목격 좌표 '그 자체'를 수색점으로 먼저 시도(무작위 확산 대신).
   *   4) 구급차 3대 편제 — 병원에 3대 상시 대기, 배차 대기열(MEDQ)과 최근접 가용 배차.
   *      유닛별 독립 상태머신 — 동시 다중 임무 가능.
   *   5) 침대 이송 — 병원 도착 후 빈 침대가 있으면 대원이 들것으로 병동까지 호송해 눕힌다
   *      (toBed 단계). 없으면 기존대로 문 앞 하차.
   *   6) 도보 출동 — 병원 인근(640px) 환자는 구급차 대신 응급대원 2인이 걸어가서
   *      처치·부축·침대 호송한다.
   *   7) 안전 판정 완화 — 위험 반경 축소(총성 340→260 등)·대기 6→3.5초·강제 진입 16→10초.
   * -------------------------------------------------------------------------
   * [이전 이력] 도시 샌드박스 v29 — 대치 AI·건물 봉쇄·구급·공포 반응·쓰러짐·축구 종합 개편
   * -------------------------------------------------------------------------
   * [v34] 핏자국 역추적·동물(개·고양이·비둘기)·프레임 오류 가드:
   *   1) 프레임 오류 가드 — 업데이트·렌더의 예외가 게임 전체를 즉사시키는 것을 막고
   *      콘솔+토스트로 원인을 노출한다(환경별 크래시·재시작 증상 진단용).
   *   2) 핏자국 역추적 — 부상 플레이어가 이동하며 흘린 피(30초 유지·최대 36개)를
   *      hunt 경찰이 단서로 삼는다. 주변 460px 내 최근 핏자국을 수색 지점으로 삼고,
   *      70px 안에서 발견하면 마지막 목격 좌표를 갱신 — 궤적을 따라 사슬처럼 접근.
   *   3) 동물 — 개 7마리(배회 시민에게 목줄, 주인 도주 시 함께 짖으며 따라감, 총 들면
   *      경보짖), 길고양이 8마리(앉기·배회·접근 시 도주, 가까이서 E로 쓰다듬기 —
   *      하트·감은 눈·가르랑), 비둘기 16마리 무리(쪼아댐·걷기·고개 콕콕, 근접·총성에
   *      날아오르고 착지). 전용 벡터 드로잉(다리 애니·꼬리 흔들기·귀·목줄·목 광택).
   * -------------------------------------------------------------------------
   * [이전 이력] 도시 샌드박스 v29 — 대치 AI·건물 봉쇄·구급·공포 반응·쓰러짐·축구 종합 개편
   * -------------------------------------------------------------------------
   * [v33] 붙잡기·인질 시스템 개편 — 전용 포즈·모션·인질 운용:
   *   1) 붙잡기 전용 포즈 — 버티는 자는 양팔을 뻗어 뿌리치고 몸을 비틀며, 굴복한
   *      인질은 팔이 늘어진 채 미세 떨림. 플레이어는 양팔이 대상을 향한다.
   *   2) 시체 끌기 전용 모션 — 어깨 업기 → 소매 잡아 땅에 끌기. 시체는 뒤쪽 바닥에
   *      반쯤 눕고 걸음에 맞춰 펄럭이며, 빠르게 끌면 먼지·핏자국이 일어난다.
   *   3) F 붙잡기 완전 밀착 — 사거리 54→34px. 저항 강화(감쇠 .11→.15·용감 +.06·경찰 .26).
   *   4) 영구 포박 폐지 — 제압 성공해도 잡힌 자는 계속 버틴다(holdT 6.5~9.5s) — 시간이
   *      지나면 뿌리치고 도주·신고. 총을 겨누고 잡으면 겁먹어 11~15s 버틴다(인질 시간).
   *   5) 무기 위압 — 총 든 채 붙잡으면 저항이 절반으로 줄어든다.
   *   6) 잡은 사람 전용 공격 모션 — 주먹·칼 타격 시 팔이 대상 몸통 깊이 찌르듯 들어가고,
   *      총을 들면 팔이 대상 머리 옆으로 올라가는 인질 처형 자세. 발사 시 총구 스냅
   *      밀착 명중(피해 ×1.5).
   *   7) 인질 독트린 — 산 인질을 잡고 있으면 경찰은 발포를 보류하고(경찰 직접 겨눔만
   *      예외) "인질극이냐!" 경고하며 조심스럽게 접근한다. 인질은 총알 방패가 된다.
   *      인질을 처형하면 무전으로 전 경찰이 즉시 교전 독입으로 전환한다.
   * -------------------------------------------------------------------------
   * [이전 이력] 도시 샌드박스 v29 — 대치 AI·건물 봉쇄·구급·공포 반응·쓰러짐·축구 종합 개편
   * -------------------------------------------------------------------------
   * [v32] 사용자 후속 보고 6건 — 문 비끼기·수색 지연·경고 사격·부축 가시화·구급차 경직·무장 기억:
   *   1) 문 통로 네비 확폭 — 기존 문 중심 ±12px 라인만 확보해 A* 경로가 20px 미로가 됐고
   *      경로 다듬기(±13px 샘플)가 문턱에서 실패 → 문설주에 몸을 비비며 못 들어가던 경찰.
   *      이제 문 전체 폭+8px를 네비로 개방해 경로가 문 중앙을 지난다.
   *   2) 실내 수색 밀도 — 수색 반경 170→110px(마지막 목격지 주변을 촘촘히), 스캔 1.6~3s
   *      →1.1~2.1s, 재스캔 쿨 7→5s, 수색 속도 .78→.85. 진열대 뒤 소실자 수색 지연 단축.
   *   3) 경고 사격 카운트다운 — 무장 용의자에게 경계 자세 3초 초과 시 '명령 불복종' 개화
   *      (바라만 보고 서 있는 무장 대치 해소). holdFire 해제 경로에 warnT 추가.
   *   4) 무장 확인 기억(Ku) — 총 든 용의자 목격 시 120초간 기억 → 별이 줄어도 무장자
   *      판정(Eo 2단계) 유지. 실제 경찰은 수배 등급이 낮아져도 무장자 앞에서 무장을
   *      해제하지 않는다. 체포·석방·사망 시에만 리셋. 진입 명령 중에도 총 유지(Ho).
   *   5) 부축 대원 가시화 — 스트레처+환자가 대원 스프라이트 위에 덮여 대원이 묻혀 보이던
   *      렌더 순서 수정(스트레처 뒤 대원 재렌더).
   *   6) 구급차 경직 정지 제거 — (a)건물 범위(±16px) 꼬리만 닿아도 거리 무관 주행 스킵→
   *      26~30초 경직이던 것을 '목표 근접 시'로 한정. (b)사이렌 차량 양보: 일반 차량은
   *      사이렌 차를 '앞 차'로 세지 않고, 뒤 260px 내 접근 시 신호 정지 해제+가속 비켜주기.
   *   7) shelf(진열대) LOWOB 추가 — 진열대가 시야·총알까지 완전 차단해 '진열대 뒤에
   *      있는데 경찰이 못 보고 못 쏘고' 우왕좌왕하던 문제의 직접 원인. 허리 높이 가구인
   *      진열대는 이제 시선·총알이 통과(이동 충돌은 유지). displaycase·rack과 정합.
   *   8) 현장 근접 인지 — 출동·수색 경찰은 현장 340px 안에선 시야각 ±157°로 확대하고
   *      이동 중에도 현장 방향을 주시한다(문을 돌아 접근하며 용의자를 등 지나치는
   *      인지 공백 제거). 검증: 진입 7~22s·교전 전환·개화 8~10s·실사격 피해 확인.
   * -------------------------------------------------------------------------
   * [이전 이력] 도시 샌드박스 v29 — 대치 AI·건물 봉쇄·구급·공포 반응·쓰러짐·축구 종합 개편
   * -------------------------------------------------------------------------
   * [v29] 사용자 보고 14건 + 헤드리스 계측으로 확정한 근본 결함 수정:
   *   0) 치명: mergeGaps가 '다른 건물끼리' 병합 — 은행 상단 벽(12px)과 15px 떨어진
   *      인접 상가가 한 rect로 합쳐져 은행 내부 전체(515,515,770,400)가 충돌체가 됐다.
   *      계측 결과 은행·차량판매점·식당·PC방·편의점 5개 건물이 문이 열려도 들어갈 수 없는
   *      봉쇄 상태(문 통과 reach 전부 실패). 이제 서로 다른 건물 간 병합 금지.
   *   1) 경찰 대치 — 겨눔 인정 각 ±9°는 마우스 1px 흔들림에도 풀려 ko 플래그가 꺼지고,
   *      곤봉을 든 채 옆으로 접근(arrest 슬롯)하는 독트린 붕괴가 반복됐다.
   *      겨눔 판정 ±26°·720px로 확대, 겨눔당한 경찰은 제자리 경계(좌우 미끄럼 폐지),
   *      체포 대신 교전, 근거리 반응 한 박자(0.12~0.26s) 부여.
   *   2) (0)과 동일 — 은행 진입 복구.
   *   3) 건물 탈출자 재접촉 공포 — 도주 종료 후 배회 중인 시민도 무장 플레이어/고수위
   *      수배범을 보면 다시 도주(0.5s 스태거 시야 검사). 탈출 지점 선택도 플레이어
   *      180px 이내 후보 기피.
   *   4) 구급차 호출 구멍 — 이전 임무 '복귀 중(return)'에 ambSt가 남아 medScan·자체 신고가
   *      전부 무시됐다(위험상황이 끝나도 구급차가 안 오던 1차 원인). 복귀 중 재출동 허용,
   *      중상(2)에 더해 쓰러진 중등증(1+downT)도 신고, 환자 회복 시 조용한 취소.
   *   5) 상황 중계 토스트 제거 — "경찰이 총을 꺼냈다/누군가 신고했다/수배 상승" 등
   *      상단 중계 문구 삭제(사용자 요청). 경위 대사는 말풍선(Ea)으로 이관.
   *   6) 절뚝임 고정측 부상 — 시드로 다친 다리를 정하고 그쪽 보폭 42%·리프트 35% 위축,
   *      딛는 위상에서 상체 기울임+가라앉음(좌우 대칭 흔들림 제거).
   *   7) 병원 세로 축소 — 상단만 38px(y 1040→1078, h 360→322), 하단 출입문·스폰 불변.
   *   8) 병원 잡동사니 — 휠체어·거들이·산소통·구급함·X-ray 판독기·살균 스탠드·
   *      모니터 카트·쓰레기통·벤치·화분 추가(신규 소품 5종 렌더 포함).
   *   9) 공포 반응 다양화 — 즉시 도주 외에 손 들고 얼어붙기(freeze), 곁의 용감한 시민을
   *      불러 같이 제압 시도(gangup), 도주 중 지나치는 사람에게 외쳐 알리기, 도주 후
   *      숨 돌리다 얼어붙기. 총 겨눔 직접 대면 시에도 40%는 손 들고 정지.
   *  10) 구급대원 마무리 — 임무 종료 대원이 병원 안으로 걸어들어가 퇴장(제자리 냉동·
   *      노상 소멸 제거), 이탈 시에도 자연 배회 후 퇴장.
   *  11) 시체 정교화 — 자국 혈흔 웅덩이(2.6초 성장)·위성 혈점·시체 각도 시드 변주.
   *  12) 쓰러짐 전용 모션 — 즉사 시 서 있는 몸이 0.55초에 걸쳐 무너진 뒤 시체 전환,
   *      다운(downT) 진입/기상에도 같은 모션( fallK/riseK ).
   *  13) 이웃 부축 — 중등증 부상자를 건강한 이웃이 발견해 병원까지 부축(door 안까지 호송,
   *      위험 시 내려놓고 도주). 부상자는 주기적으로 도움을 청한다.
   *  14) 축구장 — 골대를 골라인(1575/2185)에 정위치, 골포스트 표시. 60~150초마다
   *      학생 3대 3 경기가 시작돼 실제 공을 추적·키크·포지션을 잡는다(80~140초 후 해산).
   * -------------------------------------------------------------------------
   * [이전 이력] 도시 샌드박스 v26 — 경찰 길잃음·신고 진동·상황 재점화 근본 수정
   * -------------------------------------------------------------------------
   * [v26] 헤드리스 계측으로 확정한 3대 근원 수정:
   *   1) 경찰 길 잃음/우왕좌완 — lo()가 '끼임 0.7초'를 '도착'으로 반환해 respond 경찰이
   *      도착도 안 했는데 hunt로 넘어가고, hunt는 가짜 도착마다 수색 지점을 갈아엎어
   *      건물 주위를 맴돌았다(계측: 21명 중 5명 영구 미진입, 언스틱 227회). 이제 끼임은
   *      목표 60px 내에서만 도착으로 인정, 멀리서는 경로 폐기→재탐색.
   *      + 경찰 목표 지터(±55px)가 매 프레임 발동돼 A* 재탐색을 프레임마다 폐기하던 것도
   *      0.8초 쿨다운으로 정리(예산 고갈→직진 폴백→벽 비끼기 경로 차단).
   *   2) 신고↔도주 무한 진동 — reporting 도중 플레이어 140px 접근 시 도주로 깨진 뒤
   *      reportT 만료와 함께 즉시 reporting 재진입(직원 상태 계측: reporting 6회).
   *      repCd(4~6초) 쿨다운으로 진동 차단.
   *   3) 종료된 상황 재점화 — 상황 종료 후에도 threatByP 시민의 reportT가 무게이팅 없이
   *      만료되면 reporting이 시작되고, 완료 시 Do()가 tipT=14를 다시 켜 경찰 재출동·
   *      패닉 재전염이 스스로 도는 구조였다. 신고 트리거에 '상황 생존+진정 유예' 게이트를
   *      걸고 calmCivilians·기상 시 reportT를 전역 해제해 재점화 경로 제거.
   *   + 직원 무장 손님 즉시 인지 — 총기 이벤트 없이도 총 든 손님 200px 내 도주 자세
   *      (기존 계측: 무장 손님 앞에서 9초간 무반응 접객)
   *   + 네비 파편화 근원 제거 — 주차 차량이 보도(+9px)에 걸쳐 블록 모서리 통로를 봉쇄해
   *      건물 주변 도로망이 네비 지역으로 쪼개졌고, 지역 불일치 재스냅 실패 → 직진 폴백 →
   *      벽 비끼기 무한 루프의 뿌리였다(계측: 은행 북측 보도 경찰이 남문 경로 영구 탐색 실패).
   *      주차선을 도로 안쪽으로(-20px), 차량 장애물 판정도 AABB 채우기→13px 거리 판정(벽과 동일).
   *      지역 불일치 시 시작이 건물 내부면 '자기 건물 바깥 문점' 경유로 탈출 경로 보장.
   *   + 수배 중 무작위 건물 출입 금지 — hunt가 근처 건물 문을 골라 가구에 파묘린 실내에
   *      진입해 영구 갇히던 경로 차단(수배 중 수색은 신고/목격 건물로 한정).
   *   + 신고 좌표 정합 — 도주 중 시민의 threat는 피격 당시 좌표라 수백px 어긋나고, Do()가
   *      출동 중 경찰 전원을 그 좌표로 끌어당겨 블록 왕복 출동이 생겼다(계측: 응답 경찰 tx가
   *      (832,726)↔(1067,1241) 오감). 신고 시 threatByP 좌표는 현재 목격 좌표로 갱신,
   *      Do()는 현장 300px 내 경찰은 현장 유지(멀리 있는 경찰만 신고 좌표로).
   *   + 무전·위협 좌표 '실시간 목격' 원칙(초기 전지 메커니즘과의 충돌 해소) — 수배 3성+ 무전
   *      하달과 도주자 위협 좌표 추적 모두 실제 시야가 살아 있을 때만(sinceSeen<6 / canSee).
   *      시야가 끊기면 정보가 낡아 수배가 감소하고 은신이 가능해진다(계측: 기존 은신 25초에도
   *      수배 4.13 고정 → 해소).
   *   + 직원 현장 대기 — 수배 상황 동안 직장(현장 건물) 밖 직원은 자리 복귀하지 않고 대기
   *      ('도주→직장 복귀→재도주' 욕구 충돌 제거, 계측: 5성 추격 30초에 직원 5/6 은행 복귀 → 해소).
   *      언스틱 4회 반복 실패 시 연속 끼임과 무관하게 구출 슬립(붙벽 진동 루프 탈출).
   * -------------------------------------------------------------------------
   * [시스템 지도]
   *  - 유틸/사운드      : 파일 상단 (t, e, a, l, ... 유틸, L 사운드 엔진)
   *  - 지형/건물        : X(충돌 rect), st(건물), ct(소품), 도어(rt)
   *  - 공간 인지        : buildingAt / sameSpace / canSee
   *      · 경찰·NPC·목격자 판정이 모두 이 모듈을 거친다
   *  - 경로 탐색        : lo(A* 가중 탐색) + xe(3선 샘플링 다듬기) + loTo(문 통과 2단 동선)
   *      · 건물 진입 시 "문 앞(외부) → 문 통과(내부)" 순서로 우회 — 장애물 비빔 제거
   *  - [v23] 네비게이션 개편: BFS→A*(직진 10·대각 14, 옥타일 휴리스틱, 이진 힙) —
   *      칸 수가 아닌 실제 이동 거리 기준 최단 경로. 목표 스냅이 벽 반대편 지역에
   *      떨어져도 같은 지역 자유 칸으로 재스냅. 경로 다듬기 여유 9→13px(충돌 반경 9px 초과)로
   *      모서리 비끼기 제거. gaW(너비 인지 직선 판정)·mvA(직진/경로 선택기)·언스틱 기동
   *      (0.7초 끼임 시 가장 가까운 자유 칸으로 몸을 빼고 경로 전체 재탐색) 추가.
   *  - [v24] 끼임·패닉·출동 3종 버그 수정:
   *      1) 창형(윈도우) 끼임 감지 — 벽 반사 진동으로 매 프레임 조금씩 움직이는 NPC는
   *         기존 프레임 단위 끼임 판정을 통과하지 못해 책상·의자·칸막이 사이에서
   *         영원히 비끼던 문제 수정(1.2초 창 동안 명령 이동량 대비 순수 이동량 판정)
   *      2) 상황 종료(체포·사망 후송치) 시 시민·직원 패닉 즉시 해제 — threatByP 시민은
   *         threat 좌표를 플레이어 위치로 계속 갱신해 경찰서·병원 앞에서도 재도주/
   *         패닉 대사가 반복되던 현상 제거
   *      3) 병원 환자 유지 — 침대 입원 환자 리스폰 + 환자가 병원 밖으로 배회하지 않게 수정
   *      4) 경찰 출동 지연 개선 — 수위 비례 동시 스폰 웨이브, 응답 스프린트,
   *         5성 경찰차 2대, 고수위 신고 지연 단축
   *      5) 문 끼임 버벅거림 개선 — 자동문 감지 반경·개방 속도·유지 시간 상향
   *  - 음식 상점        : FOODS / foodItems / drawFoodSprite(실물형 스프라이트)
   *      · [v17] 진열은 '실존 가구'(문 통로 정리에서 살아남은 선반·냉장고) 기준 동적 배치
   *  - 인벤토리         : Rl() — 무기 행(1~5) + 음식 행(6~9) 2단 구성
   *  - [v16] 비례 대응  : witnessAtrocity — 경찰은 '수배 등급'이 아니라
   *      '내가 목격한 폭력의 크기(atrocity/gunViol)'에 비례해 무력을 쓴다.
   *  - [v17] 교전 독트린: engage 상태 = 하나의 판단 체계를 모든 분기가 공유
   *      1) 조준 이벤트: 첫 조준 또는 0.8초 이상 끊긴 뒤의 재조준에만 반응 시간(reactT)
   *         부여 — 조준선 플리커로 회피가 무한 반복되던 버그 제거
   *      2) 무력 사다리: holdFire(경고 자세)는 중범죄·총기 난동 기억·조준 반격 중 하나라도
   *         충족되면 개화 — 수배 성 수와 무관하게 반응 시간 경과 후 반드시 대응
   *      3) 근접 압박: 밀치기(shove) → 곤봉/주먹 제압 → 막혔을 때만 짧은 후퇴
   *      4) 산개 접근: 동시 교전 경찰이 슬롯 오프셋으로 접근 — 사선 차단·군집 해소
   *      5) 사격 규율: 반응 시간 전 발사 금지 + 예측 지점 탄로(ga) 검증
   *      6) 끼임 복구: 1초 제자리 → strafe 반전 + 경로 탐색 재배치(stuckPathT)
   *  - NPC/경찰 AI      : xo(공포), vo(목격/신고), ro(직원), no(경비), cop state machine
   *  - 메인 루프        : Un(업데이트) + render IIFE
   * ------------------------------------------------------------------------- */
  "use strict";
  const t = 2 * Math.PI,
    e = (t, e) => t + Math.random() * (e - t),
    a = (t, a) => Math.floor(e(t, a + 1)),
    l = (t, e, a) => t < e ? e : t > a ? a : t,
    o = (t, e, a) => t + (e - t) * a,
    n = t => (t = l(t, 0, 1)) * t * (3 - 2 * t),
    i = (t, e) => 1 - Math.exp(-t * e),
    r = (e, a) => {
      let l = (a - e) % t;
      return l > Math.PI && (l -= t), l < -Math.PI && (l += t), l
    },
    s = (t, e, a, l) => {
      const o = t - a,
        n = e - l;
      return o * o + n * n
    };

  function f(t, e, a, l, o, n) {
    n = Math.min(n, l / 2, o / 2), t.beginPath(), t.moveTo(e + n, a), t.lineTo(e + l - n, a), t.arcTo(e + l, a, e + l, a + n, n), t.lineTo(e + l, a + o - n), t.arcTo(e + l, a + o, e + l - n, a + o, n), t.lineTo(e + n, a + o), t.arcTo(e, a + o, e, a + o - n, n), t.lineTo(e, a + n), t.arcTo(e, a, e + n, a, n), t.closePath()
  }
  // [v15] 렌더 스코프에서 f(뷰 크기 숫자)에 가려지므로 별칭 제공
  const rrect = f;
  const c = t => Math.max(0, Math.round(t)).toLocaleString("ko-KR"),
    // [v15] 금액 포맷 별칭 (Un 스코프의 지역 c에 가려지므로)
    fmt = c,
    h = [],
    y = [],
    d = [],
    x = [],
    g = [],
    p = [],
    u = [],
    b = [],
    m = [],
    v = [],
    M = [],
    T = [],
    k = [],
    w = [],
    S = [],
    P = [],
    R = [],
    C = [],
    A = [],
    W = [],
    I = [],
    L = (() => {
      let t, e, a, o, n = null,
        i = !1,
        r = 0,
        s = 0,
        f = 0;
      const c = () => n && "running" === n.state && !i;

      function h(t, o, i) {
        const r = n.createGain();
        r.gain.value = i;
        let s = r;
        if (n.createStereoPanner) {
          const e = n.createStereoPanner();
          e.pan.value = l(t, -1, 1), r.connect(e), s = e
        }
        if (s.connect(e), o > 0) {
          const t = n.createGain();
          t.gain.value = o, s.connect(t), t.connect(a)
        }
        return r
      }

      function y(t, e, a, l, i, r, s, f, c) {
        const h = n.createBufferSource();
        h.buffer = o;
        const y = n.createBiquadFilter();
        y.type = a, y.Q.value = r, y.frequency.setValueAtTime(l, t), y.frequency.exponentialRampToValueAtTime(Math.max(20, i), t + e);
        const d = n.createGain();
        d.gain.setValueAtTime(s, t), d.gain.exponentialRampToValueAtTime(1e-4, t + f), h.connect(y), y.connect(d), d.connect(c), h.start(t, Math.random()), h.stop(t + Math.max(e, f) + .03)
      }

      function d(t, e, a, l, o, i, r) {
        const s = n.createOscillator();
        s.type = e, s.frequency.setValueAtTime(a, t), s.frequency.exponentialRampToValueAtTime(Math.max(20, l), t + o);
        const f = n.createGain();
        f.gain.setValueAtTime(i, t), f.gain.exponentialRampToValueAtTime(1e-4, t + o), s.connect(f), f.connect(r), s.start(t), s.stop(t + o + .03)
      }
      let x = null,
        g = !1,
        p = null;
      return {
        init: function() {
          if (n) return void("suspended" === n.state && n.resume());
          const l = window.AudioContext || window.webkitAudioContext;
          if (l) try {
            n = new l, t = n.createGain(), t.gain.value = i ? 0 : .8;
            const r = n.createDynamicsCompressor();
            r.threshold.value = -16, r.knee.value = 12, r.ratio.value = 5, r.attack.value = .002, r.release.value = .18, t.connect(r), r.connect(n.destination), e = n.createGain(), e.connect(t), a = n.createConvolver();
            const s = 1.4 * n.sampleRate | 0,
              f = n.createBuffer(2, s, n.sampleRate);
            for (let t = 0; t < 2; t++) {
              const e = f.getChannelData(t);
              let a = 0;
              for (let t = 0; t < s; t++) a += (2 * Math.random() - 1 - a) * Math.max(.07, 1 - t / s * .92), e[t] = a * Math.pow(1 - t / s, 2.6) * 1.6
            }
            a.buffer = f;
            const c = n.createGain();
            c.gain.value = .55, a.connect(c), c.connect(t), o = n.createBuffer(1, 2 * n.sampleRate | 0, n.sampleRate);
            const h = o.getChannelData(0);
            for (let t = 0; t < h.length; t++) h[t] = 2 * Math.random() - 1
          } catch (t) {
            n = null
          }
        },
        alarmStart: function(t) {
          if (!n || x) return;
          const a = "siren" === t;
          x = setInterval(() => {
            if (!c()) return;
            // [v19] 출동 중인 경찰차가 없으면 사이렌을 자동 종료하고, 멀리 있으면 소리를 생략한다
            const sc = A.find(t => t.mission && t.sirenOn && !t.wrecked);
            if (!sc) return clearInterval(x), x = null, void 0;
            if (Math.hypot(sc.x - Ua.x, sc.y - Ua.y) > 1500) return;
            const t = n.currentTime;
            a ? d(t, "sawtooth", g ? 620 : 880, g ? 700 : 940, .34, .1, e) : d(t, "square", g ? 720 : 980, g ? 700 : 960, .3, .14, e), g = !g
          }, a ? 360 : 430)
        },
        alarmStop: function() {
          x && (clearInterval(x), x = null)
        },
        engineStart: function() {
          if (n && !p) try {
            const t = n.createOscillator();
            t.type = "sawtooth", t.frequency.value = 60;
            const a = n.createBiquadFilter();
            a.type = "lowpass", a.frequency.value = 320;
            const l = n.createGain();
            l.gain.value = 0, t.connect(a), a.connect(l), l.connect(e), t.start(), l.gain.linearRampToValueAtTime(.05, n.currentTime + .3), p = {
              o: t,
              f: a,
              g: l
            }
          } catch (t) {
            p = null
          }
        },
        engineUpdate: function(t) {
          if (p && n) try {
            p.o.frequency.value = 52 + .24 * Math.abs(t), p.f.frequency.value = 280 + 1.3 * Math.abs(t)
          } catch (t) {}
        },
        engineStop: function() {
          if (p && n) try {
            const t = p;
            p = null, t.g.gain.linearRampToValueAtTime(0, n.currentTime + .25), setTimeout(() => {
              try {
                t.o.stop()
              } catch (t) {}
            }, 300)
          } catch (t) {
            p = null
          } else p = null
        },
        shot() {
          if (!c()) return;
          const t = n.currentTime + .001,
            e = h(0, .5, 1),
            a = .92 + .16 * Math.random();
          y(t, .045, "highpass", 4200, 1800, .7, 1, .05, e), y(t, .16, "lowpass", 9e3 * a, 420, .7, 1.2, .17, e), d(t, "sine", 190 * a, 46, .16, 1.1, e), d(t, "triangle", 420 * a, 90, .07, .35, e), y(t + .012, .3, "bandpass", 2200, 380, .9, .35, .34, e)
        },
        shotLite() {
          if (!c()) return;
          const t = n.currentTime + .001,
            e = h(0, .35, .7),
            a = .9 + .2 * Math.random();
          y(t, .03, "highpass", 5e3, 2400, .7, .7, .04, e), y(t, .1, "lowpass", 8e3 * a, 500, .7, .8, .11, e), d(t, "sine", 230 * a, 70, .1, .7, e)
        },
        shotgunSfx() {
          if (!c()) return;
          const t = n.currentTime + .001,
            e = h(0, .6, 1.1);
          y(t, .09, "lowpass", 6500, 300, .6, 1.3, .22, e), d(t, "sine", 140, 34, .24, 1.3, e), y(t + .02, .34, "bandpass", 1500, 260, .8, .5, .36, e)
        },
        dry() {
          if (!c()) return;
          const t = n.currentTime,
            e = h(0, .08, .6);
          y(t, .02, "highpass", 2500, 2500, 1, .8, .03, e), d(t, "square", 1400, 900, .03, .12, e)
        },
        tink(t, e) {
          if (!c()) return;
          const a = n.currentTime;
          if (a - r < .03) return;
          r = a;
          const l = h(t, .25, .5 * e),
            o = 3e3 + 2400 * Math.random();
          d(a, "sine", o, .98 * o, .16, .5, l), d(a, "sine", 1.62 * o, 1.6 * o, .1, .25, l), y(a, .01, "highpass", 5e3, 5e3, 1, .4, .02, l)
        },
        thud(t, e) {
          if (!c()) return;
          const a = n.currentTime,
            l = h(t, .2, .7 * e);
          y(a, .05, "lowpass", 1800, 500, .8, .8, .08, l), d(a, "sine", 160, 70, .08, .6, l)
        },
        impact(t, e, a) {
          if (!c()) return;
          const l = n.currentTime,
            o = h(e, .3, a);
          if ("metal" === t) {
            y(l, .03, "highpass", 3e3, 3e3, 1, .7, .04, o);
            const t = 1700 + 900 * Math.random();
            d(l, "sine", t, .9 * t, .28, .45, o), d(l, "triangle", 2.3 * t, 2.2 * t, .12, .2, o)
          } else if ("wood" === t) y(l, .07, "lowpass", 2500, 500, .8, .9, .09, o), d(l, "sine", 240 + 60 * Math.random(), 110, .09, .7, o);
          else if ("glass" === t) {
            y(l, .05, "highpass", 3600, 3600, 1, .8, .06, o);
            for (let t = 0; t < 3; t++) d(l + .02 * t, "sine", 2600 + 1800 * Math.random(), 1400, .12, .22, o)
          } else y(l, .08, "lowpass", 3500, 700, .7, .8, .1, o), d(l, "sine", 120, 60, .08, .5, o), y(l, .02, "highpass", 4e3, 4e3, 1, .3, .03, o)
        },
        zing(t, e) {
          if (!c()) return;
          const a = n.currentTime,
            l = h(t, .4, e);
          d(a, "sine", 3200 + 600 * Math.random(), 700, .42, .28, l), y(a, .3, "bandpass", 4200, 1200, 3, .18, .3, l)
        },
        step(t) {
          if (!c()) return;
          const e = n.currentTime,
            a = h(0, .05, t);
          y(e, .05, "lowpass", 650 + 200 * Math.random(), 200, .7, .55, .07, a)
        },
        punch(t, e) {
          if (!c()) return;
          const a = n.currentTime,
            l = h(t, .15, e);
          y(a, .05, "lowpass", 1400, 300, .8, .9, .07, l), d(a, "sine", 190 + 40 * Math.random(), 60, .1, .8, l)
        },
        swing() {
          c() && y(n.currentTime, .16, "bandpass", 1700, 380, 2.2, .5, .16, h(0, .1, .5))
        },
        hurt(t, e) {
          if (!c()) return;
          const a = n.currentTime;
          if (a - f < .09) return;
          f = a;
          const l = n.currentTime,
            o = h(t, .2, e);
          d(l, "sawtooth", 260, 110, .13, .28, o), y(l, .06, "lowpass", 1200, 300, .8, .35, .08, o)
        },
        taserFire() {
          if (!c()) return;
          const t = n.currentTime,
            e = h(0, .15, .7);
          d(t, "sawtooth", 850, 210, .16, .35, e), y(t, .12, "bandpass", 2600, 900, 2.4, .3, .14, e)
        },
        taserHit() {
          if (!c()) return;
          const t = n.currentTime,
            e = h(0, .15, .85);
          for (let a = 0; a < 5; a++) y(t + .045 * a, .05, "bandpass", 2800 - 200 * a, 800, 3, .5, .06, e);
          d(t, "sawtooth", 320, 70, .3, .4, e)
        },
        scream(t, e) {
          if (!c()) return;
          const a = n.currentTime;
          if (a - s < .5) return;
          s = a;
          const l = n.currentTime,
            o = h(t, .35, .8 * e),
            i = 620 + 240 * Math.random();
          d(l, "sine", i, 1.5 * i, .14, .3, o), d(l + .13, "sine", 1.4 * i, .6 * i, .24, .26, o)
        },
        horn() {
          if (!c()) return;
          const t = n.currentTime,
            e = h(0, .2, .5);
          d(t, "square", 392, 385, .42, .22, e), d(t, "square", 494, 486, .42, .18, e)
        },
        crash(t) {
          if (!c()) return;
          const e = n.currentTime,
            a = h(0, .4, t);
          y(e, .28, "lowpass", 2600, 160, .7, 1, .3, a);
          const l = 1800 + 900 * Math.random();
          d(e, "sine", l, .5 * l, .3, .4, a), y(e + .05, .12, "bandpass", 2e3, 800, 1.4, .4, .14, a)
        },
        boom(t) {
          if (!c()) return;
          const e = n.currentTime + .001,
            a = h(0, .7, t);
          y(e, .5, "lowpass", 1400, 90, .5, 1.6, .45, a), d(e, "sine", 90, 28, .5, 1.4, a), y(e + .05, .7, "bandpass", 500, 80, .8, .7, .5, a)
        },
        door() {
          if (!c()) return;
          const t = n.currentTime,
            e = h(0, .1, .5);
          y(t, .02, "highpass", 2600, 2600, 1, .5, .03, e), d(t + .02, "sine", 170, 85, .09, .4, e)
        },
        register() {
          if (!c()) return;
          const t = n.currentTime,
            e = h(0, .15, .6);
          d(t, "sine", 1250, 1240, .1, .3, e), d(t + .1, "sine", 1660, 1650, .14, .3, e)
        },
        cash() {
          if (!c()) return;
          const t = n.currentTime,
            e = h(0, .1, .55);
          y(t, .1, "bandpass", 3200, 1600, 1.6, .4, .12, e), d(t + .04, "sine", 1500, 1480, .1, .2, e)
        },
        splash(t, e) {
          c() && y(n.currentTime, .22, "highpass", 1400, 500, .8, .5, .24, h(t, .15, e))
        },
        eat() {
          if (!c()) return;
          const t = n.currentTime,
            e = h(0, .05, .5);
          y(t, .07, "lowpass", 900, 400, .8, .4, .08, e), y(t + .12, .07, "lowpass", 800, 350, .8, .35, .08, e)
        },
        mag(t) {
          if (!c()) return;
          const e = n.currentTime,
            a = h(0, .12, .7);
          "out" === t ? (y(e, .02, "highpass", 3e3, 3e3, 1, .7, .04, a), d(e, "square", 900, 500, .05, .12, a)) : "in" === t ? (y(e, .05, "lowpass", 2200, 400, .8, .9, .08, a), d(e, "sine", 210, 90, .09, .8, a), y(e + .03, .02, "highpass", 3500, 3500, 1, .5, .03, a)) : (y(e, .03, "highpass", 2200, 2200, 1, .9, .05, a), d(e, "square", 640, 420, .06, .14, a), d(e + .045, "triangle", 300, 180, .07, .3, a))
        },
        hitmark(t) {
          if (!c()) return;
          const e = n.currentTime,
            a = h(0, .15, .8);
          y(e, .045, "lowpass", 2200, 380, .8, .85, .06, a), d(e, "sine", t ? 150 : 215, 58, .1, .75, a), d(e + .004, "square", t ? 300 : 520, t ? 170 : 250, .05, .14, a)
        },
        toggleMute: () => (i = !i, t && (t.gain.value = i ? 0 : .8), i)
      }
    })(),
    E = document.getElementById("c"),
    B = E.getContext("2d");
  let H = 0,
    z = 0,
    O = 1,
    D = 1;

  function q() {
    O = Math.min(window.devicePixelRatio || 1, 2), H = window.innerWidth, z = window.innerHeight, E.width = Math.round(H * O), E.height = Math.round(z * O), D = l(Math.min(z / 620, H / 980), .72, 2)
  }
  window.addEventListener("resize", q), q();
  const F = "#b4b2ac",
    K = "#97959a",
    j = 3800,
    G = 3e3,
    V = 100,
    N = [400, 1400, 2400, 3400],
    $ = [400, 1500, 2600],
    _ = 65,
    U = 30,
    Z = [];

  function X(t, e, a, l, o, n) {
    const i = Object.assign({
      x: t,
      y: e,
      w: a,
      h: l,
      mat: o
    }, n || {});
    return Z.push(i), i
  }
