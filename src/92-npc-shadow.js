  // ===== [v45] NPC 그림자 — 다층 소프트 + 접지 + 보행 반응 =====================
  //  기존 ra()는 단일 타원(rgba(0,0,0,.16)) 하나만 그려 발밑이 평면적으로 보였다.
  //  이제 몸 실루엣(몸통·머리·두 발)을 닮은 3~4겹의 옅은 그림자를 그리고,
  //  걷기 위상에 따라 아주 미세하게 흔들리게 한다. 건물 그림자와 같은 방향(+2,+4)을
  //  유지해 광원이 일관돼 보이게 한다.
  //  - 캔버스 shadowBlur는 쓰지 않는다(액터 수가 많아 프레임 비용이 큼).
  //  - globalAlpha를 건드리지 않고 rgba만 써서 상위 페이드(실내 크로스페이드)와 충돌하지 않는다.
  function npcShadow92(e, sc) {
    if (!e) return;
    sc = sc || e.cs || .68;
    const sp = Math.hypot(e.vx || 0, e.vy || 0) || 0,
      run = Math.min(1, sp / 230),
      ph = e.phase || 0,
      ang = e.fAng || e.ang || 0,
      // 걸을수록 접지점이 살짝 앞뒤로 흔들린다(발 교대)
      sway = Math.sin(ph * 2) * .7 * run,
      bob = Math.abs(Math.cos(ph)) * .35 * run,
      // [v48] 태양 방향 그림자 — 건물/나무와 같은 광원을 공유한다.
      _sv96 = shadowVec96(.28),
      cx = e.x + _sv96.x,
      cy = e.y + _sv96.y + bob;
    B.save();
    B.translate(cx + sway, cy);
    B.rotate(ang);
    // 1) 넓고 옅은 외곽 — 바닥에 번지는 빛
    B.fillStyle = "rgba(0,0,0,.045)";
    B.beginPath(), B.ellipse(-.6, 0, 10.6 * sc, 7.8 * sc, 0, 0, t), B.fill();
    // 2) 몸통 그림자
    B.fillStyle = "rgba(0,0,0,.075)";
    B.beginPath(), B.ellipse(0, .2, 8.2 * sc, 5.9 * sc, 0, 0, t), B.fill();
    // 3) 머리 쪽(전방) — 몸통보다 살짝 진한 작은 덩어리
    B.fillStyle = "rgba(0,0,0,.055)";
    B.beginPath(), B.ellipse(4.3 * sc, -.4, 4.1 * sc, 3.5 * sc, 0, 0, t), B.fill();
    // 4) 접지 — 두 발 아래 진한 타원 2개
    B.fillStyle = "rgba(0,0,0,.125)";
    B.beginPath(), B.ellipse(-2.2 * sc, 2.3 * sc, 3.2 * sc, 2.1 * sc, 0, 0, t), B.fill();
    B.beginPath(), B.ellipse(-2.5 * sc, -2.3 * sc, 3.1 * sc, 2.0 * sc, 0, 0, t), B.fill();
    // 5) 달릴 때 뒤로 길게 끌리는 잔상(속도 비례)
    if (run > .2) {
      B.fillStyle = "rgba(0,0,0," + (.03 * run).toFixed(3) + ")";
      B.beginPath(), B.ellipse(-5.6 * sc * run, 0, 7.2 * sc, 4.4 * sc, 0, 0, t), B.fill()
    }
    B.restore()
  }
