  // ===== [v34] 동물 — 산책 개(시민에게 목줄)·길고양이(쓰다듬기)·비둘기(날아감) =====
  const AN = [];

  function spawnAnimals30() {
    AN.length = 0;
    // 개 털색 [몸통, 배·주둥이], 고양이 털색
    const dogC = [
      ["#8a5a34", "#e8e2d8"], ["#3a3430", "#c8c2b6"],
      ["#c8a05a", "#f2ede2"], ["#6a6a70", "#e8e2d8"]
    ], catC = [
      ["#7a7e86", "#e8e8ea"], ["#c07830", "#f2e8dc"],
      ["#2e2a28", "#d8d4ce"], ["#c8b870", "#efe8d8"]
    ];
    // 개 — 배회 중인 시민에게 붙어 산책한다
    const owners = R.filter(c => !c.dead && "normal" === c.behavior && !c.inAmb && !buildingAt(c.x, c.y));
    for (let i = 0; i < 7 && owners.length; i++) {
      const o = owners.splice(a(0, owners.length - 1), 1)[0],
        cc = dogC[a(0, 3)];
      AN.push({
        kind: "dog", owner: o, x: o.x + e(-24, 24), y: o.y + e(14, 26),
        vx: 0, vy: 0, ang: e(0, t), col: cc[0], col2: cc[1], phase: e(0, t),
        sniffT: e(3, 8), barkT: e(6, 12), tailP: e(0, t), wag: 1
      })
    }
    // 고양이 — 길고양이, 건물 밖 자유 지점에 앉거나 배회
    for (let i = 0; i < 8; i++) {
      let x = 0, y = 0, ok = !1;
      for (let k = 0; k < 20 && !ok; k++) {
        x = e(80, 3760), y = e(80, 2960);
        const g9 = ye(x, y);
        ok = !buildingAt(x, y) && !oe[g9[1] * te + g9[0]]
      }
      const cc = catC[a(0, 3)];
      AN.push({
        kind: "cat", x, y, vx: 0, vy: 0, ang: e(0, t), col: cc[0], col2: cc[1],
        phase: e(0, t), state: Math.random() < .5 ? "sit" : "walk",
        sitT: e(6, 16), walkT: e(2, 5), fleeT: 0, petT: 0, wtx: x, wty: y
      })
    }
    // 비둘기 — 무리 하나가 광장·공원 근처에 둥지
    const fx = e(1500, 2300), fy = e(1750, 2450);
    for (let i = 0; i < 16; i++) {
      let x = fx + e(-170, 170), y = fy + e(-150, 150);
      const g9 = ye(x, y), c9 = de(g9[0], g9[1], 6);
      c9 && (x = c9[0] * Qt + 10, y = c9[1] * Qt + 10);
      AN.push({
        kind: "pigeon", x, y, vx: 0, vy: 0, ang: e(0, t),
        col: Math.random() < .22 ? "#8a94a2" : "#6e7888", phase: e(0, t),
        state: "ground", peckT: e(.5, 2), walkT: 0, flyT: 0, alt: 0, ftx: x, fty: y
      })
    }
  }

  function petCat30(c) {
    c.petT = 1.6, c.state = "sit", c.sitT = e(10, 18), c.fleeT = 0;
    L.tink(0, .12), Ml("길고양이를 쓰다듬었다 — 목 울림이 만족스럽다")
  }

  function animalTick30(dt) {
    for (const an of AN) {
      an.phase += dt * (1.2 + Math.hypot(an.vx, an.vy) * .09);
      const pd = s(Ua.x, Ua.y, an.x, an.y);
      if ("dog" === an.kind) {
        const o = an.owner;
        if (!o || o.dead || o.inAmb) {
          // 주인을 잃은 개 — 제자리 배회
          an.sniffT -= dt, an.vx *= Math.exp(-4 * dt), an.vy *= Math.exp(-4 * dt);
          an.sniffT <= 0 && (an.sniffT = e(3, 7), an.ang = e(0, t)), an.x += Math.cos(an.ang) * 12 * dt, an.y += Math.sin(an.ang) * 12 * dt, ha(an, 6, 0);
          continue
        }
        const dx = o.x - an.x, dy = o.y - an.y, d = Math.hypot(dx, dy) || 1,
          panic = "flee" === o.state || o.threatByP,
          sp = panic ? 230 : d > 110 ? 200 : d > 52 ? 118 : 46;
        an.ang += r(an.ang, Math.atan2(dy, dx)) * i(6, dt);
        an.wag = panic ? 2.2 : 1;
        if (d > 44) {
          // 주인을 향해 달린다 — 옆으로 살짝 치우친 궤적
          const sw = Math.sin(tl * 2.2 + an.tailP) * 14;
          an.vx += (dx / d * sp + Math.cos(an.ang + Math.PI / 2) * sw - an.vx) * i(5, dt);
          an.vy += (dy / d * sp + Math.sin(an.ang + Math.PI / 2) * sw - an.vy) * i(5, dt)
        } else {
          // 곁에 있을 때 — 코를 대고 냄새를 맡거나 느리게 따라 걷는다
          an.vx *= Math.exp(-5 * dt), an.vy *= Math.exp(-5 * dt);
          an.sniffT -= dt, an.sniffT <= 0 && (an.sniffT = e(2.5, 6), an.ang += e(-1.2, 1.2));
          To() && d < 150 && (an.barkT -= dt, an.barkT <= 0 && (an.barkT = e(2.5, 5), Ea(an, "멍! 멍!!", "#f2f2ee", 700)))
        }
        // 주인이 위험하면 경보 짖음
        panic && (an.barkT -= dt, an.barkT <= 0 && (an.barkT = e(1.2, 2.6), Ea(an, "왈왈왈!!", "#f2f2ee", 700)));
        an.x += an.vx * dt, an.y += an.vy * dt, ha(an, 6, 0)
      } else if ("cat" === an.kind) {
        if (an.petT > 0) {
          // 쓰다듬는 중 — 앉아서 눈을 감는다
          an.petT -= dt, an.vx = an.vy = 0, an.state = "sit";
          Math.random() < 3 * dt && g.push({
            x: an.x + e(-6, 6), y: an.y - 14, vx: 0, vy: -26,
            r: e(1.6, 2.6), gr: 3, life: .8, max: .8, a: .8, spr: "#e8a0b8", drag: 1, ph: 0
          });
          continue
        }
        an.fleeT -= dt;
        // 겁먹음 — 전력질주하는 플레이어가 가까이 붙으면 도망
        if (an.fleeT <= 0 && pd < 46 * 46 && Math.hypot(Ua.vx, Ua.vy) > 170) {
          an.fleeT = e(1.6, 2.6), an.ang = Math.atan2(an.y - Ua.y, an.x - Ua.x)
        }
        if (an.fleeT > 0) {
          an.vx += (Math.cos(an.ang) * 230 - an.vx) * i(7, dt), an.vy += (Math.sin(an.ang) * 230 - an.vy) * i(7, dt);
          an.x += an.vx * dt, an.y += an.vy * dt, ha(an, 5, 0), an.state = "walk";
          continue
        }
        if ("sit" === an.state) {
          an.vx = an.vy = 0, an.sitT -= dt, an.sitT <= 0 && (an.state = "walk", an.walkT = e(2, 5), an.ang = e(0, t))
        } else {
          an.walkT -= dt;
          an.vx += (Math.cos(an.ang) * 44 - an.vx) * i(4, dt), an.vy += (Math.sin(an.ang) * 44 - an.vy) * i(4, dt);
          an.x += an.vx * dt, an.y += an.vy * dt, ha(an, 5, 0);
          an.walkT <= 0 && (an.state = "sit", an.sitT = e(6, 16), an.vx = an.vy = 0)
        }
      } else {
        // 비둘기
        if ("fly" === an.state) {
          an.flyT -= dt, an.alt = Math.min(9, an.alt + 26 * dt);
          const dx = an.ftx - an.x, dy = an.fty - an.y, d = Math.hypot(dx, dy) || 1;
          an.ang = Math.atan2(dy, dx);
          an.x += Math.cos(an.ang) * 150 * dt, an.y += Math.sin(an.ang) * 150 * dt;
          (d < 14 || an.flyT <= 0) && (an.state = "ground", an.peckT = e(.5, 2))
        } else {
          an.alt = Math.max(0, an.alt - 30 * dt);
          // 날아가기 — 플레이어 근접 or 근처 총성
          (pd < 55 * 55 || tl - shotT < .35 && pd < 320 * 320) && (an.state = "fly", an.flyT = e(1.8, 3), an.ang = Math.atan2(an.y - Ua.y + e(-40, 40), an.x - Ua.x + e(-40, 40)), an.ftx = an.x + Math.cos(an.ang) * e(130, 260), an.fty = an.y + Math.sin(an.ang) * e(130, 260));
          an.peckT -= dt, an.peckT <= 0 && (an.peckT = e(.6, 2.2), an.peck = !an.peck, Math.random() < .5 && (an.ang += e(-.9, .9), an.walkT = e(.4, 1)));
          if (an.walkT > 0) {
            an.walkT -= dt;
            const st = 26;
            an.x += Math.cos(an.ang) * st * dt, an.y += Math.sin(an.ang) * st * dt, an.headB = 1
          } else an.headB = 0
        }
      }
    }
  }

  function drawAnimal30(an) {
    const s34 = "dog" === an.kind ? 1 : "cat" === an.kind ? .8 : .58;
    B.save(), B.translate(an.x, an.y - (an.alt || 0));
    if (an.alt > 0) {
      // 공중 — 지면 그림자를 바닥에 남긴다
      B.save(), B.translate(0, an.alt), B.fillStyle = "rgba(0,0,0,.13)", B.beginPath(), B.ellipse(0, 2.4, 6.5 * s34, 2.8 * s34, 0, 0, t), B.fill(), B.restore()
    } else {
      B.fillStyle = "rgba(0,0,0,.13)", B.beginPath(), B.ellipse(1, 3.4, 8.6 * s34, 3.2 * s34, 0, 0, t), B.fill()
    }
    B.rotate(an.ang), B.scale(s34, s34);
    const st34 = Math.sin(an.phase * 9);
    if ("dog" === an.kind) {
      // 다리 4개 — 걸음 위상이 반대인 두 쌍
      const lp = st34 * 2.2;
      B.fillStyle = an.col, B.fillRect(-5 + -lp, 2.2, 2, 4), B.fillRect(3.6 + lp, 2.2, 2, 4);
      B.fillStyle = an.col2, B.fillRect(-5 - lp, 2.2, 2, 4), B.fillRect(3.6 - lp, 2.2, 2, 4);
      // 몸통 + 배
      B.fillStyle = an.col, B.beginPath(), B.ellipse(0, 0, 7.4, 3.6, 0, 0, t), B.fill();
      B.fillStyle = an.col2, B.beginPath(), B.ellipse(0, 1.7, 5.4, 1.9, 0, 0, t), B.fill();
      // 꼬리 — 흥분하면 빠르게
      const wag = Math.sin(an.phase * (an.wag || 1) * 10) * .5;
      B.strokeStyle = an.col, B.lineWidth = 1.7, B.lineCap = "round", B.beginPath(), B.moveTo(-7, -.6), B.quadraticCurveTo(-10.4, -1.4 + wag * 3, -11.8, -2.8 + wag * 4.6), B.stroke();
      // 머리·주둥이·코
      B.fillStyle = an.col, B.beginPath(), B.arc(7.2, -1.6, 3.4, 0, t), B.fill();
      B.fillStyle = an.col2, B.beginPath(), B.ellipse(9.7, -.5, 2.3, 1.5, .2, 0, t), B.fill();
      B.fillStyle = "#26221e", B.beginPath(), B.arc(11, -.4, .7, 0, t), B.fill();
      // 축 처진 귀
      B.beginPath(), B.moveTo(5.7, -4.1), B.quadraticCurveTo(4.7, -.5, 6.7, -1), B.quadraticCurveTo(7.5, -3.1, 5.7, -4.1), B.fill();
      // 빨간 목줄 + 나사 장식
      B.strokeStyle = "#b03a2e", B.lineWidth = 1.4, B.beginPath(), B.arc(6.3, -2.1, 2.7, -.4, 1.3), B.stroke();
      B.fillStyle = "#e8c53a", B.beginPath(), B.arc(6.8, .4, .8, 0, t), B.fill();
      // 눈
      B.fillStyle = "#1a1815", B.beginPath(), B.arc(7.9, -2.7, .62, 0, t), B.fill()
    } else if ("cat" === an.kind) {
      const sit = "sit" === an.state,
        pet = an.petT > 0,
        hx = sit ? 2.6 : 5;
      // 꼬리 — 앉으면 몸 주위로 말리고 걸으면 위로 흔들기
      B.strokeStyle = an.col, B.lineWidth = 1.6, B.lineCap = "round";
      if (sit) {
        const tw = Math.sin(an.phase * 2.2) * .45;
        B.beginPath(), B.moveTo(-4.5, 2.6), B.quadraticCurveTo(-8.6, 3.5 + tw, -8.9, -1 + tw * 2), B.quadraticCurveTo(-9, -3.3, -7.5, -3.5), B.stroke()
      } else {
        B.beginPath(), B.moveTo(-4.2, 1.4), B.quadraticCurveTo(-7.6, -1 + Math.sin(an.phase * 7) * 1.7, -8.6, -4.3), B.stroke()
      }
      // 몸통 + 가슴
      B.fillStyle = an.col, B.beginPath(), B.ellipse(sit ? -.6 : 0, 1, sit ? 4.5 : 5.7, sit ? 3.7 : 2.9, 0, 0, t), B.fill();
      B.fillStyle = an.col2, B.beginPath(), B.ellipse(1.5, 1.9, 2.2, 1.5, 0, 0, t), B.fill();
      if (!sit) {
        const lp = st34 * 1.8;
        B.fillStyle = an.col, B.fillRect(-3.4 + lp, 2.4, 1.5, 3), B.fillRect(2.4 - lp, 2.4, 1.5, 3)
      }
      // 머리 + 삼각 귀(안쪽 분홍)
      B.fillStyle = an.col, B.beginPath(), B.arc(hx, -1.8, 3, 0, t), B.fill();
      B.beginPath(), B.moveTo(hx - 1.7, -4.1), B.lineTo(hx - 2, -6.7), B.lineTo(hx, -4.5), B.fill();
      B.beginPath(), B.moveTo(hx + 1, -4.3), B.lineTo(hx + 1.6, -6.8), B.lineTo(hx + 2.3, -4.3), B.fill();
      B.fillStyle = "#d89090", B.beginPath(), B.moveTo(hx - .85, -4.5), B.lineTo(hx - 1, -5.9), B.lineTo(hx, -4.6), B.fill();
      // 얼굴 — 쓰다듬으면 감은 눈, 평소엔 반짝이는 눈 + 노란 코 + 수염
      if (pet) {
        B.strokeStyle = "#1a1815", B.lineWidth = .55;
        B.beginPath(), B.arc(hx - .8, -2.3, .95, .3, 2.85), B.stroke();
        B.beginPath(), B.arc(hx + .9, -2.3, .95, .3, 2.85), B.stroke()
      } else {
        B.fillStyle = "#1a1815", B.beginPath(), B.arc(hx - .7, -2.4, .62, 0, t), B.arc(hx + .9, -2.4, .62, 0, t), B.fill();
        B.fillStyle = "#e8b050", B.fillRect(hx - .5, -1.9, 1, .8)
      }
      B.strokeStyle = "rgba(240,238,232,.7)", B.lineWidth = .4;
      B.beginPath(), B.moveTo(hx + 1.4, -1.3), B.lineTo(hx + 3.6, -.7), B.moveTo(hx + 1.4, -1.3), B.lineTo(hx + 3.5, -1.9), B.stroke();
      // 등줄무늬 (회색·주황 개체만)
      ("#7a7e86" === an.col || "#c07830" === an.col) && (B.strokeStyle = "rgba(20,18,16,.26)", B.lineWidth = 1.1, B.beginPath(), B.moveTo(-1.6, -1.5), B.lineTo(-.6, .5), B.moveTo(.5, -1.7), B.lineTo(1.4, .3), B.stroke());
      // 만족 하트 — 쓰다듬는 동안 위로 떠오른다
      pet && (B.fillStyle = "#e87898", B.save(), B.translate(1.6, -10 + Math.sin(tl * 6) * 1.3), B.rotate(.4), B.beginPath(), B.moveTo(0, 1.7), B.bezierCurveTo(-2.5, -.6, -1.3, -2.7, 0, -1.2), B.bezierCurveTo(1.3, -2.7, 2.5, -.6, 0, 1.7), B.fill(), B.restore())
    } else {
      // 비둘기
      const peck = an.peck && "ground" === an.state,
        fly = "fly" === an.state,
        hb = an.headB ? Math.sin(an.phase * 12) * .6 : 0;
      if (fly) {
        const fl = Math.sin(an.phase * 26) * .9;
        B.fillStyle = an.col;
        B.save(), B.rotate(fl * .55), B.beginPath(), B.ellipse(-1, -3.5, 5.4, 2.2, -.3, 0, t), B.fill(), B.restore();
        B.save(), B.rotate(-fl * .5), B.beginPath(), B.ellipse(1.4, -3.3, 4.7, 1.9, -.2, 0, t), B.fill(), B.restore();
        B.beginPath(), B.ellipse(0, 0, 4.5, 2.2, 0, 0, t), B.fill();
        B.fillStyle = "#d8dce2", B.beginPath(), B.ellipse(-2.6, .5, 2.6, 1.4, 0, 0, t), B.fill();
        B.beginPath(), B.arc(3.7, -1.2, 1.7, 0, t), B.fill();
        B.fillStyle = "#c88030", B.fillRect(5.1, -1.4, 1.5, .8)
      } else {
        B.fillStyle = "rgba(0,0,0,.1)", B.beginPath(), B.ellipse(0, 2.7, 3.6, 1.6, 0, 0, t), B.fill();
        // 몸통·머리 — 걸을 땐 고개가 콕콕
        B.fillStyle = an.col, B.beginPath(), B.ellipse(0, .4, 3.9, 2.3, 0, 0, t), B.fill();
        B.beginPath(), B.arc(3 + hb, -1.1 - (peck ? 1.2 : 0), 1.6, 0, t), B.fill();
        // 목 녹색 광택
        B.fillStyle = "rgba(96,168,124,.62)", B.beginPath(), B.ellipse(2.4, -.6, 1.2, 1, 0, 0, t), B.fill();
        B.fillStyle = "#c88030", B.fillRect(4.2 + hb, -1.3 - (peck ? 1.2 : 0), 1.4, .7);
        B.fillStyle = "#1a1815", B.beginPath(), B.arc(3.9 + hb, -1.5 - (peck ? 1.2 : 0), .42, 0, t), B.fill();
        B.fillStyle = "#59606e", B.beginPath(), B.moveTo(-3.3, .1), B.lineTo(-6.2, -.9), B.lineTo(-6, .9), B.fill();
        B.strokeStyle = "#c88030", B.lineWidth = .8;
        const lp = Math.sin(an.phase * 14) * 1.2;
        B.beginPath(), B.moveTo(-.6, 2.3), B.lineTo(-.6 + lp, 3.7), B.moveTo(1, 2.3), B.lineTo(1 - lp, 3.7), B.stroke()
      }
    }
    B.restore()
  }
  // ----- 렌더 -----
  function v30Render() {
    // CCTV 기둥 + 시야 원뿔
    for (const cm of cams30) {
      const an = cm.base + Math.sin(tl * .45 + cm.ph) * .75;
      if (cm.pole) {
        B.fillStyle = "rgba(0,0,0,.16)", B.beginPath(), B.ellipse(cm.x + 2, cm.y + 3, 6, 4, 0, 0, t), B.fill();
        B.strokeStyle = "#3a3e46", B.lineWidth = 3, B.beginPath(), B.moveTo(cm.x, cm.y), B.lineTo(cm.x, cm.y - 3), B.stroke();
        B.save(), B.translate(cm.x, cm.y - 2), B.rotate(an), B.fillStyle = cm.alarm > 0 ? "#e04a3a" : "#2e3138", f(B, -7, -3.4, 12, 6.8, 2), B.fill(), B.fillStyle = "rgba(255,255,255,.25)", B.fillRect(2.4, -2.2, 2.2, 4.4), B.restore();
        Math.floor(2 * tl) % 2 && (B.fillStyle = cm.alarm > 0 ? "#ff4a3a" : "#c23a30", B.beginPath(), B.arc(cm.x, cm.y - 5, 1.4, 0, t), B.fill())
      }
      // [v30.1] 시야 원뿔(부채꼴) 제거 — 사용자 요청. 카메라·감지 로직은 그대로.
    }
    // 버스 문 + 승객 하차 문
    for (const c of A) {
      if ("bus" === c.kind && c.doorT > .05) {
        const dw = busDoorWorld30(c);
        B.save(), B.translate(dw.x, dw.y), B.rotate(c.ang), B.globalAlpha = .9 * c.doorT;
        B.strokeStyle = "#d8dde2", B.lineWidth = 2.4, B.strokeRect(-4, -9, 8, 18), B.beginPath(), B.moveTo(0, -9), B.lineTo(0, 9), B.stroke();
        B.restore(), B.globalAlpha = 1
      }
      // 트렁크 렌더
      if ((c.trunkT || 0) > .03) {
        const tt30 = c.trunkT,
          rx = c.x + Math.cos(c.ang) * -(c.L / 2), ry = c.y + Math.sin(c.ang) * -(c.L / 2);
        B.save(), B.translate(rx, ry), B.rotate(c.ang);
        // 열린 트렁크 내부
        B.fillStyle = "rgba(12,12,16," + (.85 * tt30).toFixed(2) + ")", f(B, -3, -c.Wd / 2 + 3, 9, c.Wd - 6, 2), B.fill();
        // 시체가 보이면 다리 일부가 삐져나온다
        c.trunkOpen && c.trunk.some(it2 => "body" === it2.type) && (B.fillStyle = "#a8875b", B.fillRect(1, -6, 7, 4), B.fillRect(1, 2, 7, 4));
        // 열린 뚜껑
        B.save(), B.rotate(tt30 * .9), B.fillStyle = c.color, f(B, 0, -c.Wd / 2, 12 * tt30 + 4, c.Wd, 3), B.fill(), B.strokeStyle = "rgba(0,0,0,.35)", B.lineWidth = 1.2, B.stroke(), B.restore();
        B.restore()
      }
      // 카재킹 문 + 인물
      if (c.jack) {
        const dw = carDoorWorld30(c, -1);
        B.save(), B.translate(dw.x, dw.y), B.rotate(c.ang + (c.doorT || 0) * 1.15), B.fillStyle = "rgba(20,22,28,.9)", f(B, -2.4, -8, 5, 16, 2), B.fill(), B.restore();
        // 운전자(차주) — 몸을 젖히며 저항
        const j = c.jack;
        B.save(), B.translate(dw.x, dw.y), B.rotate(c.ang), B.fillStyle = "#3a4436", B.beginPath(), B.arc(2 - ("tug" === j.ph ? Math.sin(10 * tl) * 2.6 : .8), -3, 4, 0, t), B.fill();
        const wob = "tug" === j.ph ? Math.sin(16 * tl) * 2.4 : 0;
        B.strokeStyle = "#3a4436", B.lineWidth = 3.4, B.lineCap = "round", B.beginPath(), B.moveTo(0, -3), B.lineTo(-9 - wob, -5), B.stroke(), B.beginPath(), B.moveTo(0, 2), B.lineTo(-9 + wob, 4), B.stroke(), B.restore();
        // [v30.1] 게이지를 차 회전에 맞춘 운전석 문 위에 붙인다 — 기존(c.y 고정 오프셋)은
        // 세로 차량에서 게이지가 차 반대편에 떠 있었다
        "tug" === j.ph && ringGauge30(dw.x, dw.y - 22, Ua.jack ? Ua.jack.p : 0, "#e8a13a", 15, "E 연타!")
      }
      // NPC 운전자 실루엣(AI 차량)
      if (!c.driver && c.ai && !c.wrecked && Math.abs(c.v) > 1) {
        const px = c.x + Math.cos(c.ang) * c.L * .1 - Math.sin(c.ang) * -(c.Wd / 4),
          py = c.y + Math.sin(c.ang) * c.L * .1 + Math.cos(c.ang) * -(c.Wd / 4);
        B.fillStyle = "rgba(28,30,36,.9)", B.beginPath(), B.arc(px, py, 4.6, 0, t), B.fill()
      }
    }
    // 제압 링 게이지 + 붙잡은 두 사람 모션
    if (Ua.grab) {
      const g = Ua.grab, o = g.tgt;
      // [v30.3] 게이지만 표시 — 팔은 ra()의 기본 팔이 대상을 향해 뻗어 잡는 모양으로
      // 대체됐다(별도 팔 드로잉 제거: 팔 4개 버그).
      ringGauge30((Ua.x + o.x) / 2, (Ua.y + o.y) / 2 - 24, g.p, g.cop ? "#e04a3a" : "#3aa85a", 15, "F 연타")
    }
    // 경찰 끌어내기 게이지
    (Ua.extractP || 0) > 0 && ringGauge30(Ua.x, Ua.y - 34, Ua.extractP, "#4a7ab8", 15, "끌려나가는 중!");
    // 강도 게이지(은행 강도) — 링으로 통일
    Ua.robT >= 0 && ringGauge30(Ua.x, Ua.y - 34, Ua.robT / 3.2, "#e04a3a", 15, "해킹");
    // 시체 끌고 가기
    if (Ua.drag) {
      const c = Ua.drag.c || Ua.drag.p;
      c && ringGauge30(c.x, c.y - 20, 1, "#8a8a90", 9, "")
    }
    // 수류탄 자세
    drawGrenPose30();
    // 돈 내놓는 직원
    for (const st of R) st.payAnim && drawPayAnim30(st);
    // [v30.1] 트렁크 HUD — 모달 대신 트렁크 옆에 소형 목록. 숫자키로 꺼낸다.
    if (trunkOn30) {
      const tc = trunkOn30,
        rx = tc.x + Math.cos(tc.ang) * -(tc.L / 2 + 6),
        ry = tc.y + Math.sin(tc.ang) * -(tc.L / 2 + 6),
        its = tc.trunk.slice(0, 9),
        lw2 = 128,
        lh2 = 24 + Math.max(1, its.length) * 14;
      B.save(), B.translate(rx, ry - lh2 / 2 - 14);
      B.fillStyle = "rgba(250,248,243,.94)", B.strokeStyle = "rgba(20,20,20,.8)", B.lineWidth = 1.5;
      f(B, 0, 0, lw2, lh2, 5), B.fill(), B.stroke();
      B.textAlign = "left", B.textBaseline = "alphabetic", B.fillStyle = "#141414";
      B.font = "bold 10px ui-monospace,monospace", B.fillText("트렁크 (E 닫기)", 8, 15);
      B.font = "9.5px ui-monospace,monospace";
      if (!its.length) {
        B.fillStyle = "rgba(20,20,20,.45)", B.fillText("비어 있다", 8, 31)
      } else its.forEach((it2, i2) => {
        const nm = "body" === it2.type ? "시체" : "wep" === it2.type ? _a[it2.id].name : FOODS[it2.item.id].name;
        B.fillStyle = "body" === it2.type ? "#8a2a22" : "#141414", B.fillText((i2 + 1) + "  " + nm, 8, 31 + 14 * i2)
      });
      B.restore(), B.textAlign = "left", B.globalAlpha = 1
    }
  }
  // ----- 인벤토리(15) -----
  var invOn30 = !1;
  function drawWeapIcon30(id, cv) {
    const g2 = cv.getContext("2d");
    g2.clearRect(0, 0, 30, 30), g2.save(), g2.translate(15, 15), g2.rotate(-.5);
    const dk = "#1c1e24", mt = "#4a4f58", wd2 = "#6a4a2c";
    "fists" === id ? (g2.fillStyle = "#e6b892", g2.beginPath(), g2.arc(-3, 0, 5, 0, 6.2832), g2.arc(4, 0, 4.4, 0, 6.2832), g2.fill()) :
      "bat" === id || "baton" === id ? (g2.fillStyle = "bat" === id ? "#c9a071" : "#2e3138", g2.beginPath(), g2.moveTo(-9, 3), g2.lineTo(10, -3), g2.lineTo(9, 0), g2.lineTo(-9, 5), g2.closePath(), g2.fill()) :
      "knife" === id ? (g2.fillStyle = dk, g2.fillRect(-10, -1, 6, 3), g2.fillStyle = "#c8ccd2", g2.beginPath(), g2.moveTo(-4, -1), g2.lineTo(10, -.5), g2.lineTo(11, 1), g2.lineTo(-4, 2), g2.closePath(), g2.fill()) :
      "longsword" === id ? (g2.fillStyle = dk, g2.fillRect(-13, -1.6, 7, 3.6), g2.fillStyle = "#c8ccd2", g2.fillRect(-6, -1, 18, 2.2)) :
      "karambit" === id ? (g2.strokeStyle = "#c8ccd2", g2.lineWidth = 2.4, g2.beginPath(), g2.arc(1, 2, 7, -1.4, 1.2), g2.stroke()) :
      "pistol" === id ? (g2.fillStyle = dk, g2.fillRect(-8, -3, 14, 5), g2.fillRect(-6, 1, 4, 6)) :
      "smg" === id ? (g2.fillStyle = dk, g2.fillRect(-11, -3, 20, 5), g2.fillRect(-2, 2, 4, 7)) :
      "shotgun" === id ? (g2.fillStyle = wd2, g2.fillRect(-13, -2.6, 9, 5), g2.fillStyle = dk, g2.fillRect(-4, -2.6, 17, 5)) :
      "mg" === id || "hmg" === id ? (g2.fillStyle = dk, g2.fillRect(-13, -3.4, 26, 6), g2.fillStyle = mt, g2.fillRect(-6, 2, 6, 8), "hmg" === id && (g2.fillStyle = mt, g2.fillRect(-10, 2, 10, 5))) :
      "sniper" === id ? (g2.fillStyle = wd2, g2.fillRect(-14, -2.4, 9, 4.6), g2.fillStyle = dk, g2.fillRect(-5, -2.4, 19, 4.6), g2.fillStyle = mt, g2.fillRect(0, -6, 8, 3.4)) :
      "bow" === id ? (g2.strokeStyle = "#c9a86a", g2.lineWidth = 2.4, g2.beginPath(), g2.arc(0, 0, 11, -1.3, 1.3), g2.stroke(), g2.strokeStyle = "rgba(255,255,255,.6)", g2.lineWidth = 1, g2.beginPath(), g2.moveTo(11 * Math.cos(-1.3), 11 * Math.sin(-1.3)), g2.lineTo(11 * Math.cos(1.3), 11 * Math.sin(1.3)), g2.stroke()) :
      "grenade" === id ? (g2.fillStyle = "#3a4a34", g2.beginPath(), g2.arc(0, 2, 6, 0, 6.2832), g2.fill(), g2.fillStyle = "#5a4632", g2.fillRect(-2, -7, 4, 4), g2.fillStyle = "#c23a30", g2.fillRect(-1.6, -9, 3.2, 2)) :
      "dynamite" === id && (g2.fillStyle = "#b8362e", g2.fillRect(-3, -8, 6, 15), g2.fillStyle = "#e8d8b0", g2.fillRect(-1, -11, 2, 4));
    g2.restore()
  }
  function buildHotbar30() {
    const hb = document.getElementById("hotbar");
    if (!hb) return;
    let html = "";
    const nw = Math.min(Ua.inv.length, 8);
    for (let i2 = 0; i2 < nw; i2++) {
      const id = Ua.inv[i2], wd = _a[id];
      let cnt = "";
      "gun" === wd.kind ? cnt = Ua.ammo[id].mag + "|" + Ua.ammo[id].res : "throw" === wd.kind && (cnt = "x" + Ua.ammo[id].res);
      const k30 = i2 < 8 ? i2 + 1 : "";
      html += '<div class="hslot' + (i2 === Ua.slot ? " sel" : "") + '" data-i="' + i2 + '">' + (k30 ? '<span class="hk">' + k30 + "</span>" : '<span class="hk">·</span>') + '<canvas width="30" height="30"></canvas>' + (cnt ? '<span class="ha">' + cnt.split("|").join("+") + "</span>" : "") + "</div>"
    }
    const foods = Ua.foods || [];
    for (let i2 = 0; i2 < 4; i2++) {
      const f = foods[i2];
      html += '<div class="hslot fslot' + (Ua.fslot === i2 ? " sel" : "") + (f ? "" : " empty") + '" data-f="' + i2 + '"><span class="hk">' + (i2 + 6) + "</span>" + (f ? '<span class="hn">' + FOODS[f.id].name + "</span>" + (f.paid ? "" : '<span class="ha">$</span>') : "") + "</div>"
    }
    hb.innerHTML = html;
    const cvs = hb.querySelectorAll(".hslot canvas");
    for (let i2 = 0; i2 < nw; i2++) cvs[i2] && drawWeapIcon30(Ua.inv[i2], cvs[i2]);
    for (const el2 of hb.querySelectorAll(".hslot"))
      el2.addEventListener("pointerdown", ev => {
        if (ev.stopPropagation(), void 0 !== el2.dataset.i) Bl(+el2.dataset.i);
        else {
          const fi = +el2.dataset.f;
          Ua.fslot = Ua.fslot === fi ? -1 : fi, Rl()
        }
      })
  }
  function buildInvFull30() {
    const wq = document.getElementById("invWeap"),
      fq = document.getElementById("invFood"),
      info = document.getElementById("invInfo");
    let html = "";
    Ua.inv.forEach((id, i2) => {
      const wd = _a[id];
      let cnt = "";
      "gun" === wd.kind ? cnt = "탄창 " + Ua.ammo[id].mag + " + 예비 " + Ua.ammo[id].res : "throw" === wd.kind && (cnt = "x" + Ua.ammo[id].res);
      html += '<div class="icell' + (i2 === Ua.slot ? " sel" : "") + '" data-i="' + i2 + '"><canvas width="34" height="34"></canvas><span class="in">' + wd.name + '</span><span class="ia">' + cnt + "</span></div>"
    });
    wq.innerHTML = html;
    let fh = "";
    const foods = Ua.foods || [];
    foods.length ? foods.forEach((f, i2) => {
      fh += '<div class="icell' + (Ua.fslot === i2 ? " sel" : "") + '" data-f="' + i2 + '"><span class="in">' + FOODS[f.id].name + '</span><span class="ia">' + (f.paid ? "결제됨" : "₩" + c(f.price)) + "</span></div>"
    }) : fh = '<div style="font-size:11px;opacity:.5">음식이 없다 — 편의점·마트에서 사자</div>';
    fq.innerHTML = fh;
    // [v42] 생활용품 섹션 — 보유한 마트 물품을 클릭해 사용
    try { buildGear45() } catch (e45) { console.error(e45) }
    info.innerHTML = "소지금 ₩" + c(Ua.money) + (Ua.armor ? " · 방탄복 " + Math.round(Ua.armor.hp) + "%" : " · 방탄복 없음") + (Ua.drag ? " · 끌고 가는 중" : "");
    for (const cv of wq.querySelectorAll("canvas")) drawWeapIcon30(Ua.inv[+cv.parentElement.dataset.i], cv);
    for (const el2 of wq.querySelectorAll(".icell")) el2.addEventListener("click", () => { Bl(+el2.dataset.i), buildInvFull30() });
    for (const el2 of fq.querySelectorAll(".icell")) el2.addEventListener("click", () => { Ua.fslot = +el2.dataset.f, buildInvFull30(), Rl() })
  }
  function openInv30() {
    // [v38] 인벤토리 열 때 al(일시정지 게이트)을 켠다 — 기존엔 클래스만 추가해
    // 1) 패널 뒤에서 게임이 계속 돌아 경찰에게 맞을 수 있었고,
    // 2) window pointerdown 가드가 al을 보지 않아 인벤토리 칸을 클릭하면 그 자리에서
    //    총이 발사됐다(가게·키패드는 al을 켜는데 인벤토리만 예외였다).
    invOn30 = !0, al = !0, document.getElementById("invFull").classList.add("on"), buildInvFull30(), L.door(),
    // [v38] 패널이 뜨는 동안 걸어가지 않도록 held 키·마우스를 비운다(닫을 때 다시 누르면 재개)
    function() {
      for (const k in Ya) Ya[k] = !1;
      Xa.down = !1, Xa.rdown = !1, Xa.dryHeld = !1
    }()
  }
  function closeInv30() {
    invOn30 = !1, al = !1, document.getElementById("invFull").classList.remove("on")
  }
  function toggleInv30() {
    invOn30 ? closeInv30() : openInv30()
  }
  // ===== [v30] 코어 끝 =====
