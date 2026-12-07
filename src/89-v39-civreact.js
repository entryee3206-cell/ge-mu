  // ===== [v39] 시민 위협 반응 다양화 ==========================================
  // 사용자 요청 #5 — "시민들 위협 목격 시 여러 반응(같이 싸우기, 반응 딜레이 랜덤)"
  //
  //  ① reactDelay39: 목격→반응까지의 지연에 인물별 고정 성향(jitter)을 곱한다.
  //     같은 사건을 봐도 어떤 사람은 금방 반응하고 어떤 사람은 한 박자 늦다.
  //  ② joinFight39: '같이 싸우기' 반응 — 목격 지연이 끝나면 현장으로 달려가 합류한다.
  //     (a) 근처에 진행 중인 시민 혼전이면 셋이 뒤엉키도록 상대 연결을 회전시켜 합류
  //     (b) 플레이어를 공격하는 싸움이면 용감한 시민은 함께 달려든다
  //     (c) 둘 다 아니면 구경(walkaway/gawk)으로 마무리 — 상태가 죽지 않도록 항상
  //         실체 상태로 빠진다
  //  ③ to()/xo()/xg()의 호출 지점에서만 쓴다(기존 반응 선택 로직은 그대로 유지).

  function reactDelay39(n39, base) {
    // 인물별 고정 성향 — 전역 난수를 쓰지 않도록 걸음 위상(phase)에서 유도한다
    // (하니스/프로브의 시드 재현을 흐리지 않기 위함). 이벤트별 미세 지터도 황금비로.
    void 0 === n39.rj && (n39.rj = ((n39.phase || 0) * .1591549431) % 1);
    void 0 === n39.rjK && (n39.rjK = 0);
    // [v44] 반응 지연 소폭 증가(사용자 요청: 반응속도 완화) — 1.18배
    return Math.max(.1, base * 1.18 * (.5 + 1.6 * n39.rj) * (.75 + .7 * jit39(++n39.rjK)))
  }

  function joinFight39(t39, x, y) {
    if (t39.dead) return;
    // (a) 근처의 진행 중인 시민 혼전에 합류 — 기존 2인 구도를 유지하려고
    //     링크를 회전시킨다:  a → b → 새로합류 → a   (고아 파트너가 생기지 않는다)
    const ally = R.find(q => q !== t39 && !q.dead && "brawl" === q.state && q.partner && !q.partner.dead && s(q.x, q.y, x, y) < 340 * 340 && sameSpace(q.x, q.y, x, y));
    if (ally) {
      const foe = ally.partner;
      foe.partner = t39, t39.partner = ally, t39.state = "brawl", t39.cool = 0, t39.punchT = -1, t39.stepT = 0, t39.path = null, t39.threat = {
        x: x,
        y: y
      }, t39.tx = foe.x, t39.ty = foe.y;
      Ea(t39, ["나도 같이!", "여기 있어!", "잡아라!", "이거 못 참지…"][a(0, 3)], "#f2f2ee", 620);
      return
    }
    // (b) 플레이어를 향한 싸움에 합류 — 용감한 시민만 달려든다
    if (!Ua.dead && s(x, y, Ua.x, Ua.y) < 300 * 300) {
      if (t39.brave) return void Va(t39);
      // 겁 많은 사람은 자리를 피한다 — Ql()은 이미 notice 상태라 먹히지 않으므로
      // 상태를 직접 바꿔야 한다(notice 잔류 → to() 무한 재실행 방지)
      if (Math.random() < .35) return void gawk39(t39, x, y)
    }
    // (c) 싸움이 없으면 지켜보기/물러서기 — 반드시 실체 상태로 빠진다
    Math.hypot(x - t39.x, y - t39.y) < 210 ? Yl(t39, x, y, e(3, 4.5), e(92, 110)) : gawk39(t39, x, y)
  }

  // 구경 상태 진입(notice 밖에서 쓰면 안 된다 — Ql의 force와는 별개 경로)
  function gawk39(t39, x, y) {
    t39.state = "gawk", t39.gawkT = e(3, 6), t39.gawkP = {
      x: x,
      y: y
    }, t39.path = null, t39.partner = null;
    Math.random() < .4 && Ea(t39, ["저기 봐…", "뭐 하는 거야…", "야, 위험해!"][a(0, 2)], "#f2f2ee")
  }
