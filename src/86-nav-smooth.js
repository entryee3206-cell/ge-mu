  // ===== [v37] 네비 성능 — 경로 다듬기(string-pulling) 교체 ====================
  // 배경(헤드리스 계측): lo()의 다듬기는 '끝점에서 한 칸씩 되돌아오며' 가시 검사(중심 ±13px
  // 3선 × 5px 샘플)를 반복하는 O(n²) 구조다. 긴 경로·장애물이 많은 실내에서는 탐색 1회에
  // 3~32ms가 걸렸고, 경찰 출동 중(교전·총성 → 시민 도주 경로 탐색 포함) 프레임의 61%가 lo(),
  // 그중 46%가 다듬기였다(engage 4~6초 구간 181ms/프레임). 즉 '경찰이 오면 게임이 끊기는'
  // 직접 원인. 경찰 총성 1회에 반경 540px 시민이 전원 도주 경로를 다시 잡으므로 피해가 가장 크다.
  //
  //  - losCells37  : xe()와 완전히 같은 판정(몸 반경 9px + 여유 → 중심 ±13px 3선, 5px 샘플,
  //                  20px 칸 스냅)을 배열 할당 없이 수행. 안전 기준(몸 비비기 방지)은 동일.
  //  - smoothPath37: (1) 끝점 직탐 1회 — 개활지(길·횡도)에서는 기존 결과와 완전히 동일.
  //                  (2) 실패 시 v+2, v+4, v+8… 배수 확장으로 '가시 확정 lo'·'불가시 확정 hi'를
  //                  잡고 그 사이를 이분 탐색. 모든 홉이 같은 가시 판정을 통과하므로 안전성은
  //                  그대로이고, 홉 수는 기존 최적값보다 드물게 약간 많을 뿐이다.
  //  호출 지점: src/75-gunshop.js lo() 말미(다듬기 루프 → smoothPath37). xe() 자체는 미변경.
  function losCells37(x0, y0, x1, y1) {
    const dx = x1 - x0,
      dy = y1 - y0,
      len = Math.hypot(dx, dy);
    if (len < 2) return !0;
    const steps = Math.max(1, Math.ceil(len / 5)),
      ox = -dy / len * 13,
      oy = dx / len * 13;
    for (let k = 1; k < steps; k++) {
      const sx = x0 + dx * k / steps,
        sy = y0 + dy * k / steps;
      let gx = l(Math.floor(sx / Qt), 0, te - 1),
        gy = l(Math.floor(sy / Qt), 0, ee - 1);
      if (oe[gy * te + gx]) return !1;
      gx = l(Math.floor((sx + ox) / Qt), 0, te - 1), gy = l(Math.floor((sy + oy) / Qt), 0, ee - 1);
      if (oe[gy * te + gx]) return !1;
      gx = l(Math.floor((sx - ox) / Qt), 0, te - 1), gy = l(Math.floor((sy - oy) / Qt), 0, ee - 1);
      if (oe[gy * te + gx]) return !1
    }
    return !0
  }

  function smoothPath37(b) {
    const n = b.length,
      m = [b[0]],
      ok = (p, q) => losCells37(b[p][0], b[p][1], b[q][0], b[q][1]);
    let v = 0;
    for (; v < n - 1;) {
      let t = n - 1;
      if (!ok(v, t)) {
        let lo = v + 1,
          hi = n - 1;
        for (let step = 2; v + step < hi;) {
          const c = v + step;
          if (ok(v, c)) lo = c, step *= 2;
          else {
            hi = c;
            break
          }
        }
        for (; hi - lo > 1;) {
          const mid = lo + hi >> 1;
          ok(v, mid) ? lo = mid : hi = mid
        }
        t = lo
      }
      m.push(b[t]), v = t
    }
    return m
  }
