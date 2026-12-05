  // ===== [v37] 냄새 궤적(scent trail) — 경찰이 플레이어가 지나간 실제 경로를 따라간다 =====
  // 사용자 보고: "골목에서 내가 어디로 갔는지 모른다. 벽 뒤로 숨으면 다 잊어버린다."
  // 기존 경찰 수색은 '마지막 목격 좌표 + 목격 당시 속도'로 예측할 뿐, 플레이어가 실제로
  // 꺾어 들어간 경로(특히 골목·건물 사이)를 몰라 코너를 돌면 곧바로 헤맸다.
  //
  //  - scentTick30: 플레이어가 살아서 이동 중이면 0.22초마다 위치를 궤적에 남긴다.
  //    최대 90점·16초 유지(오래된 점은 버린다). 16초 이상 자리를 지키면 궤적이 사라져
  //    '은신'이 성립한다(무한 추적 방지).
  //  - trailAim30(c): 경찰 c가 아직 따라가지 않은 궤적 점 중 현재 위치에 가장 가까운 점을
  //    찾아, 그보다 약간 앞선(2점) 점을 목표로 준다. 경찰은 시야를 잃어도 이 궤적을 따라
  //    플레이어가 간 길을 그대로 밟는다.
  //  - 궤적을 '본 시점'(c.trailT) 이후의 점만 따른다. 즉 목격/무전으로 위치를 아는 동안
  //    남긴 궤적만 추적하므로, 한 번도 못 본 경찰이 전지적으로 따라오지 않는다.
  //  호출 지점: src/90-update.js 플레이어 틱(woundTick 뒤), hunt 상태의 목표 선택.
  const TRAIL_LIFE30 = 16,
    TRAIL_MAX30 = 90;
  let pT30 = [],
    pT30T = -9;

  function scentTick30(dt) {
    if (Ua.dead || Ua.veh || Ua.sitting) return;
    const sp = Math.hypot(Ua.vx, Ua.vy);
    if (sp < 18 || tl - pT30T < .22) return;
    pT30T = tl, pT30.push({
      x: Ua.x,
      y: Ua.y,
      t: tl
    });
    pT30.length > TRAIL_MAX30 && pT30.splice(0, pT30.length - TRAIL_MAX30);
    for (; pT30.length && tl - pT30[0].t > TRAIL_LIFE30;) pT30.shift()
  }

  function trailAim30(c) {
    const n = pT30.length;
    if (!n || null == c.trailT) return null;
    if (tl - pT30[n - 1].t > TRAIL_LIFE30) return c.trailT = null;
    let pi = -1,
      pd = 1e18;
    for (let i = 0; i < n; i++) {
      const p = pT30[i];
      if (p.t < c.trailT) continue;
      const d = (p.x - c.x) * (p.x - c.x) + (p.y - c.y) * (p.y - c.y);
      d < pd && (pd = d, pi = i)
    }
    // 궤적 끝(최신 점)까지 도달했으면 추적 종료 — 이후는 기존 수색(건물 훑기)에 맡긴다
    if (pi < 0 || pi >= n - 1) return null;
    return pT30[Math.min(n - 1, pi + 2)]
  }
  // ===== 냄새 궤적 끝 =================================================================
