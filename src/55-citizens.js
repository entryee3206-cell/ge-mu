  const Ca = document.getElementById("chatlog"),
    Aa = [],
    Wa = 470;

  function Ia(t, e, a, l) {
    // [v19] 대화를 말풍선으로 출력 — 캐릭터 머리 위에 표시되고 머리 위 말풍선은
    // 이미 존재하던 ca() 렌더러가 그린다. 플레이어 대사만 말풍선 + 로그 병행.
    if (!e || !el || Ua.bookT > 0) return;
    const o = l || Wa,
      txt = String(e);
    // [v21] 말풍선은 삭제(더미 유지) — 모든 대사·메시지는 하단 출력 로그로만 흘러간다
    if (t && t !== Ua) {
      if (t.dead || s(t.x, t.y, Ua.x, Ua.y) > o * o) return;
    }
    Aa.push({
      nm: t && t.nm || "???",
      txt: txt,
      col: a || "#f2f2ee",
      born: tl
    }), Aa.length > 6 && Aa.shift(), La(!0)
  }

  function La(t) {
    let e = !!t;
    for (let t = Aa.length - 1; t >= 0; t--) tl - Aa[t].born > 6.4 && (Aa.splice(t, 1), e = !0);
    (e || Ca.childElementCount !== Aa.length) && (Ca.innerHTML = Aa.map(t => `<div class="cl"><b style="color:${"나"===t.nm?"#8fd0ff":"#ffd76a"}">${t.nm}</b><span style="color:${t.col}">${t.txt}</span></div>`).join(""));
    const a = Aa.length;
    for (let t = 0; t < a; t++) {
      const e = Ca.children[t];
      if (!e) continue;
      const o = Aa[t],
        n = l(1 - Math.max(0, tl - o.born - 4.6) / 1.8, 0, 1),
        i = Math.pow(.58, a - 1 - t);
      e.style.opacity = (i * n).toFixed(3)
    }
  }

  function Ea(t, e, l, o) {
    t && !t.dead && Ia(t, Array.isArray(e) ? e[a(0, e.length - 1)] : e, l, o)
  }
  const Ba = ["김", "이", "박", "최", "정", "강", "조", "윤", "장", "임", "한", "오", "서", "신", "권"],
    Ha = [{
      t: "greet",
      s: "안녕하세요."
    }, {
      t: "greet",
      s: "저기... 실례합니다."
    }, {
      t: "greet",
      s: "수고 많으세요."
    }, {
      t: "time",
      s: "지금 몇 시예요?"
    }, {
      t: "time",
      s: "시간 좀 물어봐도 될까요?"
    }, {
      t: "weather",
      s: "오늘 날씨 좋네요."
    }, {
      t: "weather",
      s: "날이 좀 이상하지 않아요?"
    }, {
      t: "food",
      s: "맛있는 집 없을까요?"
    }, {
      t: "food",
      s: "점심 뭐 먹을까 고민이에요."
    }, {
      t: "dir",
      s: "이 근처 처음이네요. 뭐가 있어요?"
    }, {
      t: "dir",
      s: "길을 잃었는데... 도와주실래요?"
    }, {
      t: "small",
      s: "옷이 잘 어울리네요."
    }, {
      t: "small",
      s: "휴... 오늘 힘들다."
    }, {
      t: "small",
      s: "바쁘신가 봐요. 죄송해요."
    }, {
      t: "heal",
      s: "다친 곳이 있어서 왔어요."
    }, {
      t: "heal",
      s: "치료 받으러 왔는데요."
    }, {
      t: "bank",
      s: "통장 만들고 싶은데요."
    }, {
      t: "bank",
      s: "돈을 좀 바꾸고 싶은데요."
    }, {
      t: "shop",
      s: "뭐가 인기 있어요?"
    }, {
      t: "shop",
      s: "이거 얼마예요?"
    }],
    za = {
      civ: {
        greet: 3,
        time: 1.5,
        weather: 2,
        food: 2,
        dir: 2,
        small: 3
      },
      teller: {
        greet: 2,
        bank: 5,
        dir: 1,
        small: 1
      },
      clerk: {
        greet: 2,
        shop: 5,
        food: 1.5,
        dir: 1,
        small: 1
      },
      nurse: {
        greet: 2,
        heal: 5,
        dir: 1,
        small: 1
      },
      doctor: {
        greet: 1.5,
        heal: 5,
        small: 1
      },
      copstaff: {
        greet: 2,
        dir: 3,
        small: 1
      },
      guard: {
        greet: 2,
        dir: 3,
        small: 1
      },
      vendor: {
        greet: 2,
        food: 5,
        weather: 1.5,
        small: 1.5
      },
      cop: {
        greet: 2,
        dir: 2,
        small: 1.5
      },
      beggar: {
        greet: 2,
        food: 2,
        time: 1,
        small: 2
      },
      thug: {
        greet: 2,
        dir: 1,
        small: 1.5,
        food: 1
      },
      fisher: {
        greet: 2,
        weather: 3,
        small: 2
      },
      cleaner: {
        greet: 2,
        dir: 1.5,
        small: 1
      },
      musician: {
        greet: 2,
        small: 3,
        dir: 1
      },
      patient: {
        greet: 2,
        heal: 3,
        small: 2
      }
    },
    Oa = {
      civ: {
        greet: ["안녕하세요!", "네, 안녕하세요 ^^", "아, 네네.", "좋은 하루 보내세요!", "어, 네? 아 미안, 딴생각 했어."],
        weather: ["그러게요, 날이 좋네요.", "근데 오후엔 흐려진다던데.", "요즘 날씨가 이상하다 좀.", "쌀쌀해졌어요. 옷 따뜻하게 하세요."],
        food: ["저기 노점 떡볶이가 유명해요.", "남쪽 식당 괜찮아요.", "편의점이라도 드시고 가세요.", "PC방 옆 국밥집 진짜예요."],
        dir: ["경찰서는 북쪽 블록이에요.", "병원은 동쪽 끝이고요.", "은행은 큰 길 따라 가면 나와요.", "모르시면 경찰한테 물어보세요.", "공원 쪽으로 가면 벤치도 많아요."],
        small: ["고맙네요 ^^", "저도요, 하루가 길어요.", "아이고, 고생 많으시네요.", "^^", "...", "?"]
      },
      teller: {
        greet: ["안녕하세요, 고객님.", "어서 오세요."],
        bank: ["번호표 뽑으시고 상담 부스로 가세요.", "통장 발급은 신분증 지참해 주세요.", "환전은 2번 창구로요.", "예·적금 상품 안내드릴까요?", "금고 관계자이신가요?"],
        dir: ["ATM은 저쪽 셀프 코너에요.", "커피머신은 무료예요."],
        small: ["오늘 손님이 많네요 ^^", "실례지만 업무 중이라요."]
      },
      clerk: {
        greet: ["어서 오세요!", "안녕하세요, 손님!"],
        shop: ["오늘 라면이 세일이에요!", "인기는 냉장고 음료예요.", "아이스크림 새로 들었어요.", "잡지 코너도 둘러보세요."],
        food: ["여기 있는 것도 괜찮아요 ^^", "저기 뒤쪽 간식도 볼만해요."],
        dir: ["계산은 앞 카운터로 해주세요."],
        small: ["봉투 필요하세요?", "장바구니는 가져오셨어요?"]
      },
      nurse: {
        greet: ["안녕하세요, 접수 도와드릴게요."],
        heal: ["어디가 불편하세요?", "접수부터 하고 3번 진료실로 가세요.", "큰 병은 없으니 안심하세요.", "약은 약국 창구에서 받으세요.", "주사 맞으면 조금 아플 수 있어요."],
        dir: ["진료실은 안쪽이에요.", "약국은 남동쪽 코너요."],
        small: ["무리하지 마시고 푹 쉬세요.", "보험증 가지고 오셨어요?"]
      },
      doctor: {
        greet: ["어디가 불편해서 왔나?"],
        heal: ["여기 눌러보면 아파요?", "깊게 숨을 쉬어 보세요.", "다행히 큰 병은 없네요.", "금방 나을 거니 걱정 말게."],
        dir: ["진료는 여기서 받아요."],
        small: ["밥 잘 챙겨 먹어야 해요.", "무리하지 마세요."]
      },
      copstaff: {
        greet: ["민원 업무입니다. 무엇을 도와드릴까요?"],
        dir: ["분실 신고는 저 창구로요.", "안전 신고는 112!"],
        small: ["서류가 밀려서 그래요, 죄송해요."]
      },
      guard: {
        greet: ["...관계자이신가요?"],
        dir: ["금고실 통행은 허가된 사람만.", "일 끝나면 나가 주세요."],
        small: ["수상한 사람 보면 바로 말해요.", "..."]
      },
      vendor: {
        greet: ["어서 오세요 ^^"],
        food: ["오늘 소스가 특별해! 한 그릇 어때요?", "아줌마 손맛을 알아요?", "옛날엔 이 골목에 사람이 바글바글했지."],
        weather: ["덥네, 얼른 팔아야지.", "비 오면 장사 망이야."],
        dir: ["이 근방은 내가 다 알아요. 뭐 찾아요?"],
        small: ["^^ 손님 말리가 있네."]
      },
      cop: {
        greet: ["민원은 접수처로.", "안전하게 다니세요."],
        dir: ["수상하면 바로 신고하세요.", "경찰서는 북쪽 블록이에요."],
        small: ["요즘 죄질이 거칠어졌다 좀.", "오늘 순찰 구역이 바뀌었어."]
      },
      beggar: {
        greet: ["...동전 한 닢만...", "감사합니다 ^^"],
        food: ["...먹은 게 며칠째인지..."],
        time: ["시간은... 아무 소용 없구려."],
        small: ["세상이 이렇게 됐다.", "하루도 따뜻했던 날이 없구려."]
      },
      thug: {
        greet: ["뭐 봐?", "...꺼져."],
        dir: ["이 동네는 우리 구역이다."],
        small: ["닥쳐.", "...?"],
        food: ["돈 있으면 내놔. 그게 답이야."]
      },
      fisher: {
        greet: ["쉿... 입질이 왔다."],
        weather: ["이 물때면 잡히는 건데.", "바람만 안 불면 살아요."],
        small: ["오늘은 낚시가 안 터지네."]
      },
      cleaner: {
        greet: ["...쓱쓱"],
        dir: ["쓰레기 함부로 버리지 마세요!"],
        small: ["청도 좀 제대로.", "사람들이 담배꽁초를 어디다 버려."]
      },
      musician: {
        greet: ["라라라~ ♪"],
        small: ["이 곡 아세요? 옛날 명곡이요.", "노래 신청 받아요!"],
        dir: ["노래 들으며 한 바퀴 돌아보세요 ♪"]
      },
      patient: {
        greet: ["아... 여기 언제 나가지."],
        heal: ["나도 여기 환자예요...", "침대가 편하긴 해요."],
        small: ["면회 와주는 사람이 없어서...", "병원 냉기는 언제나 그렇죠."]
      }
    },
    Da = {
      time: ["시계 안 보고 다니면 큰일 나요.", "어쩐다, 늦었네. 얼른 가야겠다."],
      weather: ["우산 챙기세요.", "환절기에 감기 조심하세요."],
      food: ["한번 드셔보세요 ^^", "주말엔 줄 서요."],
      dir: ["천천히 가세요.", "길 잃으면 경찰한테 물어보세요."],
      bank: ["기다리시면 번호표 호출해 드려요.", "다음 손님 님 — 이쪽으로요."],
      heal: ["몸조심하세요.", "물 많이 드시고요."],
      shop: ["또 오세요 ^^", "세일은 이번 주까지예요."],
      greet: ["...", "^^"],
      small: ["...", "^^", "그러게 말이에요."]
    };

  function qa(t) {
    return "cop" === t.kind ? "cop" : "staff" === t.behavior || "guard" === t.behavior ? t.role || "clerk" : Oa[t.behavior] ? t.behavior : "civ"
  }

  function Fa(t, e) {
    if ("time" === e) {
      if ("drunk" === t.behavior) return ["...몇 시냐고...? 술맛이야...", "어어?! 몇시가 뭐야..."][a(0, 1)];
      const e = Tn(),
        l = Math.floor(e);
      return `${l<12?"오전":"오후"} ${l%12==0?12:l%12}시 ${Math.floor(60*(e-l))}분이요. 잘 챙겨 다니세요.`
    }
    const l = qa(t),
      o = Oa[l] && Oa[l][e],
      n = o && o.length ? o : Oa.civ[e] || Oa.civ.greet;
    return n[a(0, n.length - 1)]
  }

  function Ka(t) {
    const e = Da[t.talkTopic];
    if (e && Math.random() < .4) return e[a(0, e.length - 1)];
    let l = Ga.civ;
    return "cop" === t.kind ? l = Ga.cop : "staff" === t.behavior || "guard" === t.behavior ? l = "teller" === t.role ? Ga.teller : "copstaff" === t.role ? Ga.copstaff : "nurse" === t.role ? Ga.nurse : "doctor" === t.role ? Ga.doctor : "guard" === t.role ? Ga.guard : Ga.clerk : Ga[t.behavior] && (l = Ga[t.behavior]), l[a(0, l.length - 1)]
  }

  function ja(t) {
    if (!t || t.dead || t.downT > 0) return;
    const a = function(t) {
      const e = qa(t),
        a = za[e] || za.civ,
        l = {};
      for (const t of Ha) a[t.t] && (l[t.t] = l[t.t] || []).push(t);
      let o = 0;
      for (const t in l) o += a[t] * l[t].length;
      let n = Math.random() * o;
      for (const t in l)
        for (const e of l[t])
          if (n -= a[t], n <= 0) return e;
      return Ha[0]
    }(t);
    t.talkT = e(3.4, 5), t.talkLineT = .8, t.talkTopic = a.t, t.talkFirst = !0, Ua.talkWith = t, Ia(Ua, a.s), t.chatT = 1.2
  }
  const Ga = {
    civ: ["안녕하세요!", "...", "네?", "^^", "아, 네네.", "좋은 하루 보내세요!", "?", "...!", "바쁘다 좀.", "실례지만 누구세요?", "글쎄요... 잘 모르겠어요.", "그러게 말이에요.", "아이고, 손님. 웬일이에요.", "나도 그 소식 들었어.", "날씨가 이상하다 좀.", "오늘 하루만 더 버티자...", "같은 얘기만 반복하네.", "좋아 보이네요! 무슨 일 있어요?", "가까이 오지 마세요. 콜레라!", "아, 더워. 여름이 싫다."],
    teller: ["안녕하세요, 고객님.", "번호표는 뽑으셨어요?", "...", "통장 발급은 상담 부스로 안내해 드릴게요.", "금고 관계자이신가요?", "!", "신분증 준비하셨어요?", "오늘 손님이 많아서 조금 기다리셔야 해요.", "예·적금 상품도 있어요. 끊어 드릴까요?", "다음 손님 님 — 이쪽으로요."],
    clerk: ["어서 오세요!", "무엇을 찾으세요?", "...", "계산은 앞 카운터로 해주세요.", "^^", "오늘 라면이 세일이에요!", "봉투 필요하세요?", "장바구니는 가져오셨어요?", "저기 뒤쪽도 한번 둘러보세요."],
    nurse: ["어디가 불편하세요?", "접수 도와드릴게요.", "...", "큰 병은 없으니 안심하세요.", "약은 약국 창구에서.", "3번 진료실로 가시면 돼요.", "주사 맞으면 조금 아플 수 있어요.", "무리하지 마시고 푹 쉬세요.", "보험증 가지고 오셨어요?"],
    doctor: ["깊게 숨을 쉬어 보세요.", "...", "다행히 큰 병은 없네요.", "무리하지 마세요.", "여기 눌러보면 아파요?", "금방 나을 거니 걱정 말게요.", "몸 상하지 않게 밥 잘 챙겨 먹어요."],
    copstaff: ["민원 업무입니다.", "...", "안전 신고는 112!", "수배 중인 인상착의가 있으면 알려주세요.", "!", "서류 작성이 필요한데, 여기서 도와드려요.", "분실 신고는 저 창구로요."],
    guard: ["...", "관계자 외 출입은 제한됩니다.", "...!", "금고실 통행은 허가된 사람만.", "오늘은 볼일이 끝났나요?", "수상한 사람 보면 바로 말해요."],
    vendor: ["떡볶이 한 그릇 어때요?", "^^ 오늘 소스가 특별해!", "...", "아줌마 손맛을 알아요?", "옛날엔 이 골목에 사람이 바글바글했지."],
    beggar: ["...", "동전 한 닢만...", "!", "감사합니다 ^^", "하루도 따뜻했던 날이 없구려.", "세상이 이렇게 됐다."],
    thug: ["뭐 봐?", "...?", "꺼져!", "닥쳐.", "이 동네는 우리 구역이다.", "돈 있으면 내놔."],
    fisher: ["쉿... 입질이 왔다.", "...", "오늘은 낚시가 안 터지네.", "이 물때면 잡히는 건데."],
    cleaner: ["쓰레기 함부로 버리지 마세요!", "...쓱쓱", "청도 좀 제대로.", "사람들이 담배꽁초를 어디다 버려."],
    musician: ["라라라~ ♪", "노래 신청 받아요!", "^^", "이 곡 아세요? 옛날 명곡이요."],
    patient: ["아... 여기 언제 나가지.", "...", "병원 냉기는 언제나 그렇죠.", "!", "침대가 편하긴 해요.", "면회 와주는 사람이 없어서..."],
    cop: ["민원은 접수처로.", "...", "안전하게 다니세요.", "수상하면 바로 신고!", "오늘 순찰 구역이 바뀌었어.", "어디 죄질이 거칠어졌다 좀."]
  };

  function Va(t) {
    t.dead || (t.talkT = 0, Ua.talkWith === t && (Ua.talkWith = null), t.state = "resist", t.resT = 10, Ea(t, ["이 자식!", "덤벼!", "좋아, 해보자!", "배짱이 있구나!"][a(0, 3)], "#f2f2ee", 620))
  }

  function Na(o, n, i, r, f) {
    if (o.dead) return;
    // [v42] 플레이어의 힘 스탯 — 근접·총기 등 플레이어가 준 피해에 배율 적용
    (r === Ua || "player" === r || "punch" === r) && Ua.strDmg > 1 && (n *= Ua.strDmg);
    Number.isFinite(i) || (i = Math.atan2(o.y - Ua.y, o.x - Ua.x));
    // [v30] 강화 경찰 방탄복 — 총탄 피해 35% 감소(폭발은 15%만). 시각 오버레이는 렌더단에서.
    o.kind === "cop" && 2 === o.tier && (n *= "boom" === r ? .85 : .65), o.hp -= n, o.flashT = .12;
    const c = "player" === r || "punch" === r ? 44 + .9 * n : 60;
    o.vx += Math.cos(i) * c, o.vy += Math.sin(i) * c,
      function(a, l, o) {
        v.push({
          x: a + e(-3, 3),
          y: l + e(-3, 3),
          r: e(2.5, 5.5),
          col: "#7a1e18",
          a: .5,
          age: 0,
          fade: 24
        }), v.length > 150 && v.splice(0, v.length - 150);
        for (let n = 0; n < 4; n++) {
          const n = o + e(-.7, .7),
            i = e(60, 180);
          p.push({
            x: a,
            y: l,
            z: 5,
            vx: Math.cos(n) * i,
            vy: Math.sin(n) * i,
            vz: e(30, 90),
            rot: e(0, t),
            vr: e(-15, 15),
            w: e(1.5, 3),
            h: e(1, 2),
            col: "#8a241c",
            life: e(.3, .5),
            max: 1
          })
        }
      }(o.x, o.y, i), "player" !== r && "punch" !== r || function(t, a, l, o, n, i) {
        Qa = Math.max(Qa, n ? .085 : 2 === i ? .07 : 1 === i ? .05 : .015), Ja = Math.min(1, Ja + (n ? .16 : i ? .13 : .04)), ba(t, a, n ? "255,110,70" : "255,225,160", 3, n ? 30 : 17, n ? .22 : .15);
        const r = n ? 8 : 2 === i ? 6 : 4;
        for (let o = 0; o < r; o++) {
          const o = l + Math.PI + e(-.95, .95),
            i = e(160, 430);
          x.push({
            x: t,
            y: a,
            vx: Math.cos(o) * i,
            vy: Math.sin(o) * i,
            life: e(.08, .16),
            max: .16,
            drag: 5,
            len: 1.3,
            w: 1.6,
            col: n ? "#ffcf9a" : "#fff1c8"
          })
        }(i > 0 || o >= 15 || n) && ba(t, a, n ? "#ff5a3c" : "#ffe9b0", 3, n ? 20 : 14, n ? .4 : .26), L.hitmark(2 === i || n)
      }(o.x, o.y, i, n, o.hp <= 0, f || 0);
    const h = l((o.x - Ua.x) / 700, -1, 1),
      y = l(1 - Math.hypot(o.x - Ua.x, o.y - Ua.y) / 1400, .1, 1);
    // [v33] 인질 처형 전파 — 붙잡고 있던 인질(산 사람)이 사망하면 전 경찰이 교전 독입으로
    // 전환한다(무전 전파 — 시야 밖 경찰도 즉시 무력 대응). witnessAtrocity와 별개로 전원에게 기억을 심는다.
    o.hp <= 0 && Ua.drag && Ua.drag.p === o && (Ml("인질을 처형했다 — 전 경찰 교전 독입!"), function() {
      for (const t of C) t.dead || (t.gunViol = 2, t.atrocity = 2, t.burst = "smg" === t.gun ? 5 : 2, t.burstCool = Math.min(t.burstCool, .25), "engage" !== t.state && (t.state = "engage", t.tx = Ua.x, t.ty = Ua.y, t.path = null))
    }());
    if (L.hurt(h, .9 * y), "civ" === o.kind) "player" === r || "punch" === r ? (o.hp > 0 && (o.brave && !To() && Math.random() < .8 ? Va(o) : Jl(o, Ua.x, Ua.y, "punch" === r ? "punch" : "hurt", !0)), vo(o.hp <= 0 ? .9 : .22, o.x, o.y), witnessAtrocity(o.x, o.y, "punch" === r ? .25 : o.hp <= 0 ? 1.3 : .6, "punch" !== r)) : o.hp > 0 && ("cop" === r ? Math.random() < .7 && Jl(o, o.x - 90 * Math.cos(i), o.y - 90 * Math.sin(i), "hurt") : "car" === r && Math.random() < .6 && Jl(o, o.x - 90 * Math.cos(i), o.y - 90 * Math.sin(i), "hurt")), o.hp <= 0 && function(t) {
      // [v29] 즉사 시체 대신 쓰러짐 모션(0.55s) — 부축 중이던 환자는 내려놓는다
      // [v30.2] 쓰러짐 전용 모션 제거(사용자 요청) — 사망 즉시 시체 생성
      t.dead = !0, Zl(t), spawnFaller(t);
      for (const q4 of R) q4.carriedBy === t && (q4.carriedBy = null, q4.downT = Math.max(q4.downT, 1.5), q4.helpCd = e(15, 30));
      // [v19] 시체 목격 공포도 시야·같은 공간으로 제한 — 건물 안 사람이 멋대로 도망가지 않게
      // [v39] 목격 반응 다양화(도주·구경·얼어붙기) + 인물별 랜덤 반응 지연
      for (const a of R) {
        const m39 = Math.random();
        !a.dead && s(a.x, a.y, t.x, t.y) < 102400 && ga(a.x, a.y, t.x, t.y) && sameSpace(a.x, a.y, t.x, t.y) && Ql(a, t.x, t.y, m39 < .72 ? "flee" : m39 < .9 ? "gawk" : "freeze", reactDelay39(a, e(.7, 1.7) + Math.hypot(a.x - t.x, a.y - t.y) / 800))
      }
      Math.hypot(t.x - Ua.x, t.y - Ua.y) < 800 && L.scream(l((t.x - Ua.x) / 700, -1, 1), 1)
    }(o);
    else if ("cop" === o.kind) {
      "player" !== r && "punch" !== r || (po = 6, f || (wo = 12)), "player" !== r && "punch" !== r || !o.grabbing || (o.grabbing = !1, o.grabWind = 0, o.staggerT = .9);
      for (const t of C) t === o || t.dead || "engage" === t.state || "arrest" === t.state || s(t.x, t.y, o.x, o.y) < 230400 && ga(t.x, t.y, o.x, o.y, !0) && (t.state = "respond", t.tx = Ua.x + e(-40, 40), t.ty = Ua.y + e(-40, 40), t.path = null, t.burstCool = Math.min(t.burstCool, .5));
      "player" === r && (vo(o.hp <= 0 ? 1.5 : .5, o.x, o.y), witnessAtrocity(o.x, o.y, o.hp <= 0 ? 1.5 : .8, !0)), o.hp <= 0 && function(t) {
        // [v30.2] 쓰러짐 전용 모션 제거(사용자 요청) — 경찰 사망도 즉시 시체 생성
        t.dead = !0, spawnFaller(t);
        for (const e of C) e === t || e.dead || s(e.x, e.y, t.x, t.y) < 25e4 && (e.burstCool = Math.min(e.burstCool, .4), Math.random() < .5 && Ea(e, ["사살한다!", "지원 요청!", "도망 못 간다!"][a(0, 2)], "#f2f2ee", 700));
        Math.hypot(t.x - Ua.x, t.y - Ua.y) < 800 && L.scream(l((t.x - Ua.x) / 700, -1, 1), .8)
      }(o)
    }
  }
  const $a = .68,
    _a = {
      fists: {
        id: "fists",
        name: "주먹",
        kind: "melee",
        dmg: 9,
        rate: .34,
        range: 27,
        arc: .9,
        kb: 50
      },
      bat: {
        id: "bat",
        name: "야구 배트",
        kind: "melee",
        dmg: 24,
        rate: .55,
        range: 44,
        arc: 1.5,
        kb: 170,
        price: 15e3
      },
      knife: {
        id: "knife",
        name: "칼",
        kind: "melee",
        dmg: 16,
        rate: .3,
        range: 31,
        arc: .8,
        kb: 50,
        price: 2e4
      },
      baton: {
        id: "baton",
        name: "진압봉",
        kind: "melee",
        dmg: 10,
        rate: .5,
        range: 34,
        arc: 1.2,
        kb: 130,
        price: 45e3
      },
      pistol: {
        id: "pistol",
        name: "권총",
        kind: "gun",
        dmg: 26,
        rate: .13,
        mag: 15,
        reload: 1.55,
        spread: .012,
        rng: 850,
        price: 12e4,
        ammoPrice: 3e3,
        ammoPack: 15
      },
      taser: {
        id: "taser",
        name: "테이저",
        kind: "gun",
        dmg: 0,
        rate: .1,
        mag: 1,
        reload: 3.4,
        spread: 0,
        rng: 230,
        copOnly: !0
      },
      smg: {
        id: "smg",
        name: "기관단총",
        kind: "gun",
        dmg: 11,
        rate: .085,
        mag: 30,
        reload: 1.9,
        spread: .05,
        rng: 700,
        price: 35e4,
        ammoPrice: 5e3,
        ammoPack: 30
      },
      shotgun: {
        id: "shotgun",
        name: "산탄총",
        kind: "gun",
        dmg: 9,
        pellets: 7,
        rate: .85,
        mag: 6,
        reload: 2.2,
        spread: .085,
        rng: 480,
        price: 3e5,
        ammoPrice: 6e3,
        ammoPack: 8
      },
      // [v19] 수류탄 — 던지면 1.9초 뒤 폭발, 벽에 튕김
      grenade: {
        id: "grenade",
        name: "수류탄",
        kind: "throw",
        dmg: 90,
        rate: .9,
        rng: 470,
        price: 25e3
      },
      // [v30] 무기상점 확장 라인업 — 기관총·저격총·헤비 머신건·활(화살)·장검·카람빗·다이너마이트
      mg: {
        id: "mg",
        name: "기관총",
        kind: "gun",
        dmg: 13,
        rate: .095,
        mag: 60,
        reload: 3.6,
        spread: .055,
        rng: 820,
        price: 52e4,
        ammoPrice: 8e3,
        ammoPack: 60,
        twoHand: !0
      },
      sniper: {
        id: "sniper",
        name: "저격총",
        kind: "gun",
        dmg: 86,
        rate: 1.3,
        mag: 5,
        reload: 2.9,
        spread: .004,
        rng: 1500,
        price: 68e4,
        ammoPrice: 9e3,
        ammoPack: 10,
        twoHand: !0
      },
      hmg: {
        id: "hmg",
        name: "헤비 머신건",
        kind: "gun",
        dmg: 17,
        rate: .078,
        mag: 110,
        reload: 5.2,
        spread: .1,
        rng: 780,
        price: 98e4,
        ammoPrice: 15e3,
        ammoPack: 110,
        twoHand: !0,
        heavy: !0
      },
      bow: {
        id: "bow",
        name: "활",
        kind: "gun",
        dmg: 38,
        rate: 1.05,
        mag: 1,
        reload: 1.15,
        spread: .012,
        rng: 720,
        speed: 1150,
        silent: !0,
        price: 9e4,
        ammoName: "화살",
        ammoPrice: 6e3,
        ammoPack: 20
      },
      longsword: {
        id: "longsword",
        name: "장검",
        kind: "melee",
        dmg: 44,
        rate: .8,
        range: 54,
        arc: 1.7,
        kb: 230,
        price: 13e4
      },
      karambit: {
        id: "karambit",
        name: "카람빗",
        kind: "melee",
        dmg: 14,
        rate: .21,
        range: 27,
        arc: .75,
        kb: 40,
        price: 6e4
      },
      dynamite: {
        id: "dynamite",
        name: "다이너마이트",
        kind: "throw",
        dmg: 125,
        rate: 1.15,
        rng: 560,
        big: !0,
        price: 45e3
      }
    },
    Ua = {
      kind: "player",
      // [v48] 새 북부 도시 시작점 — 상업 코어 내부도로(y=1900) 북측 보도, 마켓 광장 앞.
      x: 2700,
      y: 1854,
      vx: 0,
      vy: 0,
      ang: -Math.PI / 2,
      tAng: -Math.PI / 2,
      fAng: -Math.PI / 2,
      phase: 0,
      ext: .45,
      tKick: 0,
      kick: 0,
      rec: 0,
      slide: 0,
      slideLock: !1,
      hp: 100,
      maxHp: 100,
      st: 100,
      exhaust: !1,
      // [v42] 힘/생활용품 — 헬스장 운동으로 힘이 오르면 피해가 세지고 스태미나 소모가 줄어든다.
      str: 0,
      strDmg: 1,
      staEff: 1,
      gear: {},
      holdBall45: null,
      flash45: !1,
      fishT45: 0,
      trainT45: 0,
      trainCd45: 0,
      trainRep45: 0,
      readCd45: 0,
      guitarT45: 0,
      money: 8e4,
      inv: ["fists", "bat", "knife", "pistol", "shotgun", "grenade"],
      slot: 0,
      ammo: {
        pistol: {
          mag: _a.pistol.mag,
          res: 4 * _a.pistol.mag
        },
        shotgun: {
          mag: _a.shotgun.mag,
          res: 4 * _a.shotgun.mag
        },
        grenade: {
          mag: 1,
          res: 3
        }
      },
      punchT: -1,
      punchHit: !1,
      punchAlt: !1,
      swingT: -1,
      swingHit: !1,
      swingDir: 1,
      taserT: 0,
      aiming: !1,
      kbAim: !1,
      kbPrev: !1,
      cool: 0,
      reload: -1,
      reloadT: 1.55,
      magOut: !1,
      magIn: !1,
      slideRel: !1,
      sinceShot: 99,
      stepIdx: 0,
      bloom: 0,
      smokeAcc: 0,
      heat: 0,
      sitting: null,
      veh: null,
      robT: -1,
      robP: null,
      dead: !1,
      deadT: 0,
      hurtT: 0,
      hurtDir: 0,
      foods: [],
      fslot: -1,
      // [v42] 시작 직후 4초 무적 — 스폰 자리에서 차/경찰/시민에게 우연히 맞는 '시작 피해' 방지
      graceT: 4,
      prevStore: null,
      pal: {
        uni: "#1d2027",
        pant: "#2f3640",
        shoe: "#2a2420",
        skin: "#e6b892",
        hair: "#553827",
        bag: !0,
        bagCol: "#58684c",
        bagEdge: "#434f38"
      },
      cs: $a,
      weap: null
    },
    Za = {
      x: Ua.x,
      y: Ua.y,
      kx: 0,
      ky: 0
    },
    Xa = {
      x: innerWidth / 2,
      y: innerHeight / 2 - 200,
      wx: 0,
      wy: 0,
      down: !1,
      rdown: !1,
      dryHeld: !1
    },
    Ya = Object.create(null);
  let Ja = 0,
    Qa = 0,
    tl = 0,
    el = !1,
    al = !1,
    ll = !1;
  const nl = document.getElementById("hpBar"),
    il = document.getElementById("stBar"),
    hpGhost = document.getElementById("hpGhost"),
    stGhost = document.getElementById("stGhost"),
    hpLbl = document.getElementById("hpLbl"),
    stLbl = document.getElementById("stLbl"),
    rl = document.getElementById("money"),
    sl = document.getElementById("clock"),
    fl = document.getElementById("stars"),
    cl = document.getElementById("hideHint"),
    hl = document.getElementById("slots"),
    yl = document.getElementById("prompt"),
    dl = document.getElementById("toast"),
    xl = document.getElementById("robWrap"),
    gl = document.getElementById("robBar"),
    pl = document.getElementById("shop"),
    ul = (document.getElementById("shopTitle"), document.getElementById("shopMoney"), document.getElementById("shopItems"), document.getElementById("death")),
    ml = document.getElementById("jail"),
    cartEl = document.getElementById("cartChip");
  let vl = 0;
  // [v38] 토스트 큐 — 기존엔 슬롯 1개 + 1.4초 고정이라 연속 발생한 메시지가
  // 즉시 지워졌다(예: "돈이 부족하다"가 같은 프레임의 다른 토스트에 덮임).
  // 이제 FIFO 큐로 쌓아 순서대로 표시하고, 긴 메시지는 읽을 시간을 더 준다.
  const Mq = [];
  let MqRun = !1;

  function Ml(t) {
    void 0 !== t && null !== t && (Mq.push(String(t)), Mq.length > 4 && Mq.shift(), MqPump())
  }

  function MqPump() {
    if (MqRun) return;
    const t = Mq.shift();
    if (void 0 === t) return;
    MqRun = !0, dl.textContent = t, dl.classList.add("on");
    const d = 1400 + Math.min(1400, 45 * t.length);
    vl = setTimeout(() => {
      dl.classList.remove("on"), vl = setTimeout(() => {
        MqRun = !1, MqPump()
      }, 240)
    }, d)
  }

  // [v30] 체력·스태미나 바 개편 — 즉시 반응하는 메인 게이지 + 늦게 따라오는 잔상(고스트) 게이지,
  // 수치 표기, 저체력 펄스·탈진 시 시각 피드백. '줄어드는 게 안 보인다' 문제를 잔상으로 해결.
  const T30 = {
    hp: 100,
    hpG: 100,
    st: 100,
    stG: 100,
    lt: 0
  };
  function Tl() {
    const dt = Math.min(.05, Math.max(.001, tl - T30.lt));
    T30.lt = tl;
    const hp = l(Ua.hp / Ua.maxHp * 100, 0, 100),
      st = l(Ua.st, 0, 100);
    T30.hp += (hp - T30.hp) * (hp < T30.hp ? i(16, dt) : i(9, dt));
    T30.st += (st - T30.st) * (st < T30.st ? i(16, dt) : i(9, dt));
    T30.hpG += (T30.hp - T30.hpG) * (T30.hpG > T30.hp ? i(4.2, dt) : 1);
    T30.stG += (T30.st - T30.stG) * (T30.stG > T30.st ? i(4.2, dt) : 1);
    nl.style.width = T30.hp.toFixed(1) + "%", il.style.width = T30.st.toFixed(1) + "%";
    hpGhost.style.width = T30.hpG.toFixed(1) + "%", stGhost.style.width = T30.stG.toFixed(1) + "%";
    const hpl = "체력 " + Math.ceil(Ua.hp);
    if (hpLbl.textContent !== hpl) hpLbl.textContent = hpl;
    const stl = "스태미너 " + Math.ceil(Ua.st);
    if (stLbl.textContent !== stl) stLbl.textContent = stl;
    const lowCls = "bar" + (Ua.hp / Ua.maxHp < .3 ? " low" : "");
    if (nl.parentElement.className !== lowCls) nl.parentElement.className = lowCls;
    const exhCls = "bar" + (Ua.exhaust ? " exh" : "");
    if (il.parentElement.className !== exhCls) il.parentElement.className = exhCls;
  }

  function kl() {
    rl.textContent = c(Ua.money)
  }

  function wl() {
    const t = Math.ceil(go.level - .01);
    // [v42] 수배 0이면 별 UI 자체를 숨긴다 — 시작하자마자 '☆☆☆☆☆' 상자가 뜨던 문제.
    if (t <= 0) {
      fl.textContent !== "" && (fl.textContent = "");
      fl.style.display !== "none" && (fl.style.display = "none");
      return;
    }
    const e = "★".repeat(t) + "☆".repeat(Math.max(0, 5 - t));
    fl.style.display !== "block" && (fl.style.display = "block");
    fl.textContent !== e && (fl.textContent = e, fl.style.color = t >= 3 ? "#b8362e" : "#141414")
  }
  let Sl = "",
    Pl = "";

  function Rl() {
    // [v15] 재구성된 인벤토리: 위 = 무기(1~5), 아래 = 음식(6~9). 미결제 표시를 함께 보여준다.
    const t = Ua.inv[Ua.slot],
      e = Ua.inv.join(",") + "|" + t + "|" + (t && _a[t] && "gun" === _a[t].kind ? Ua.ammo[t].mag + "/" + Ua.ammo[t].res : t && _a[t] && "throw" === _a[t].kind ? "x" + Ua.ammo[t].res : "") + "|" + (Ua.foods || []).map(t => t.id + (t.paid ? "" : "!")).join(",") + "|" + Ua.fslot;
    e !== Pl && (Pl = e, buildHotbar30(), hl.innerHTML = "",
      function() {
        const t = document.createElement("div");
        t.className = "row";
        const e = document.createElement("div");
        e.className = "rowTitle", e.textContent = "무기", t.appendChild(e), Ua.inv.forEach((t2, e2) => {
          const a = _a[t2],
            l = document.createElement("div");
          l.className = "slot" + (e2 === Ua.slot ? " sel" : "");
          let o = "";
          "gun" === a.kind ? o = Ua.ammo[t2].mag + " + " + Ua.ammo[t2].res : "throw" === a.kind && (o = "× " + Ua.ammo[t2].res), l.innerHTML = '<div class="k">' + (e2 + 1) + '</div><div class="n">' + a.name + "</div>" + (o ? '<div class="a">' + o + "</div>" : ""), t.appendChild(l)
        }), hl.appendChild(t);
        const a = Ua.foods || [];
        if (a.length) {
          const e = document.createElement("div");
          e.className = "row";
          const l = document.createElement("div");
          l.className = "rowTitle", l.textContent = "음식", e.appendChild(l);
          for (let t2 = 0; t2 < Math.max(4, a.length); t2++) {
            const l2 = document.createElement("div"),
              o = a[t2];
            l2.className = "slot food" + (Ua.fslot === t2 ? " sel" : "") + (o && !o.paid ? " unpaid" : "") + (o ? "" : " empty");
            const n = o ? FOODS[o.id] : null;
            l2.innerHTML = '<div class="k">' + (t2 + 6) + "</div>" + (n ? '<div class="n">' + n.name + '</div><div class="a">' + (o.paid ? "결제됨" : "₩" + c(o.price)) + "</div>" : ""), e.appendChild(l2)
          }
          hl.appendChild(e)
        }
      }());
    // [v15] 미결제 음식 칩
    const a = unpaidTotal();
    a > 0 ? (cartEl.textContent = "미결제 " + unpaidFoods().length + "개 · ₩" + c(a), cartEl.classList.add("on")) : cartEl.classList.remove("on")
  }
  let Cl = "";

  // [v38] 프롬프트 키 배지 선택 가능하게 — 기존엔 모든 프롬프트에 무조건 "<b>E</b>"가 붙어
  // "E 경찰에게 붙잡혔다! [이동키 연타] 저항" 처럼 틀린 키 안내가 나왔다.
  // Al(text) = E 배지(기본), Al(text, null) = 배지 없음, Al(text, "F") = 지정 키.
  function Al(t, k) {
    const b = void 0 === k ? "E" : k;
    const h = t ? (b ? "<b>" + b + "</b>" : "") + t : "";
    h !== Cl && (Cl = h, h ? (yl.innerHTML = h, yl.classList.add("on")) : yl.classList.remove("on"))
  }

  // [v19] 병원복 입은 환자 스폰
  function newPatient() {
    const p = Gl(Ct.x + Ct.w / 2 + e(-30, 30), Ct.y + Ct.h + 24, "patient");
    return p.speed = 52, p.pal.uni = "#dfe7ec", p.pal.pant = "#e9edf0", p.pal.jk = "", p.pal.trim = "", p.pal.bag = !1, p.pal.sbag = !1, p
  }

  // [v21] 침대에 누워 있는 입원 환자 — 병동 침대(상단 벽 쪽)에 배치한다
  function newBedPatient() {
    const p = newPatient();
    const beds = ft.filter(t => "bed" === t.kind && !t.broken && !t.occ && t.x > Ct.x && t.x < Ct.x + Ct.w && t.y > Ct.y && t.y < Ct.y + 100);
    const b = beds.length ? beds[a(0, beds.length - 1)] : null;
    if (!b) return p;
    b.occ = p, p.seat = b, p.sitting = !0, p.state = "sit", p.sitT = e(60, 140),
      p.x = b.x + b.w / 2, p.y = b.y + b.h / 2, p.vx = p.vy = 0,
      p.ang = p.tAng = p.fAng = Math.PI / 2, p.tx = p.x, p.ty = p.y;
    return p
  }

  // [v15] "클릭 시 시작" 화면 제거 — 게임을 곧바로 시작한다 (소리는 첫 입력 시 켜진다)
  function Wl() {
    el || (el = !0, E.focus(), function() {
      // [v42] 시작 상태 초기화 — 이전 상태/우연한 피격으로 체력·수배·별이 남지 않게.
      Ua.hp = Ua.maxHp, Ua.st = 100, Ua.exhaust = !1, Ua.hurtT = 0, Ua.hurtDir = 0,
      Ua.graceT = Math.max(Ua.graceT || 0, 4), go.level = 0, go.tipT = 0, go.pend = null;
      wl(), Tl(), kl();
      for (const t of Te.concat(we, Ce, Pe, Ae)) t.c = oo(t);
      for (const t of Re) {
        const e = Fo(t.x, t.y, 1);
        e.role = "station", e.post = t, e.state = "direct", e.tx = e.x, e.ty = e.y
      }
      for (let t = 0; t < 4; t++) newPatient();
      for (let t = 0; t < 6; t++) newBedPatient();
      for (let t = 0; t < 36; t++) {
        const t = Zo(200, 1200);
        t && Yo(t)
      }
      for (let t = 0; t < 12; t++) {
        const t = Mo(250, 1600);
        t && Jo(t)
      }
      Uo(99), spawnAnimals30()
    }())
  }
  // [v18] 모바일 조작 — 왼쪽 화면 조이스틱(이동·시선·조향) + 공격/상호작용 버튼
  const MB = {
    id: -1,
    bx: 0,
    by: 0,
    mx: 0,
    my: 0,
    RAD: 60
  };
  const mJo = document.getElementById("joyBase"),
    mKn = document.getElementById("joyKnob"),
    mBF = document.getElementById("mBtnFire"),
    mBE = document.getElementById("mBtnE");
  const mIsTouch = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;

  function mJoyHome() {
    mJo.style.left = "104px", mJo.style.top = innerHeight - 130 + "px", mKn.style.transform = "translate(0px,0px)"
  }
  let mMode = !1;
  const modeBtn = document.getElementById("modeBtn");
  if (mIsTouch) {
    // [v18b] 터치 기기에서도 기본은 PC 모드 — 상단 버튼으로만 모바일 모드 전환
    modeBtn.classList.add("on"), mJo.classList.add("idle"), mJoyHome(), modeBtn.addEventListener("pointerdown", t => {
      t.stopPropagation(), t.preventDefault(), L.init()
    }), modeBtn.addEventListener("click", t => {
      t.stopPropagation(), mMode = !mMode, document.body.classList.toggle("touch", mMode), modeBtn.textContent = mMode ? "PC 모드" : "모바일 모드", mMode || (MB.id = -1, MB.mx = MB.my = 0, MB.fireHeld = !1, Xa.down = !1, mJo.classList.remove("on"), mJo.classList.add("idle"), mJoyHome())
    });
    const mBind = (t, a, o) => {
      t.addEventListener("pointerdown", e => {
        e.stopPropagation(), e.preventDefault(), L.init();
        try {
          t.setPointerCapture(e.pointerId)
        } catch (t2) {}
        a()
      }), t.addEventListener("pointerup", e => {
        e.stopPropagation(), o()
      }), t.addEventListener("pointercancel", e => {
        e.stopPropagation(), o()
      })
    };
    mBind(mBF, () => (MB.fireHeld = !0, Xa.down = !0, Xa.dryHeld = !1), () => (MB.fireHeld = !1, Xa.down = !1, Xa.dryHeld = !1)), mBind(mBE, () => {
      al || (ll = !0)
    }, () => {})
  }

  function mJoyStart(t) {
    return !(!mMode || "mouse" === t.pointerType || MB.id >= 0 || !el || al || t.clientX > .45 * innerWidth) && (L.init(), MB.id = t.pointerId, MB.bx = t.clientX, MB.by = t.clientY, MB.mx = MB.my = 0, mJo.style.left = MB.bx + "px", mJo.style.top = MB.by + "px", mJo.classList.remove("idle"), mJo.classList.add("on"), mKn.style.transform = "translate(0px,0px)", !0)
  }

  function mJoyMove(t) {
    if (t.pointerId === MB.id) {
      let e = t.clientX - MB.bx,
        a = t.clientY - MB.by;
      const o = Math.hypot(e, a);
      o > MB.RAD && (e *= MB.RAD / o, a *= MB.RAD / o);
      const n = Math.hypot(e, a) / MB.RAD;
      n < .12 ? (MB.mx = 0, MB.my = 0) : (MB.mx = e / MB.RAD, MB.my = a / MB.RAD), mKn.style.transform = "translate(" + e + "px," + a + "px)"
    }
  }

  function mJoyEnd(t) {
    t.pointerId === MB.id && (MB.id = -1, MB.mx = MB.my = 0, mJo.classList.remove("on"), mJo.classList.add("idle"), mJoyHome())
  }
  window.addEventListener("pointerdown", t => {
    if (mJoyStart(t)) return;
    if (mMode && "mouse" !== t.pointerType) return;
    al || (L.init(), 0 === t.button && (Xa.x = t.clientX, Xa.y = t.clientY, Xa.down = !0, Xa.dryHeld = !1), 2 === t.button && (Xa.rdown = !0))
  }), window.addEventListener("pointerup", t => {
    mJoyEnd(t), 0 === t.button && !MB.fireHeld && (Xa.down = !1, Xa.dryHeld = !1), 2 === t.button && (Xa.rdown = !1)
  }), window.addEventListener("pointercancel", t => {
    mJoyEnd(t), MB.fireHeld || (Xa.down = !1), Xa.rdown = !1
  }), window.addEventListener("pointermove", t => {
    mJoyMove(t), (!mMode || "mouse" === t.pointerType) && (Xa.x = t.clientX, Xa.y = t.clientY)
  }), window.addEventListener("contextmenu", t => t.preventDefault());
  let Il = 1;

  function Ll(t) {
    Il = l(Il * t, .4, 3)
  }
  E.addEventListener("wheel", t => {
    t.preventDefault(), el && Ll(Math.exp(.0012 * -t.deltaY))
  }, {
    passive: !1
  });
  {
    const t = document.getElementById("help");
    t && (t.innerHTML = t.innerHTML.replace("<br>\n  체포", "<br>  체포"))
  }

  function El() {
    return Ua.inv[Ua.slot]
  }

  function Bl(t) {
    t === Ua.slot && void 0 === Ua.holT || t < 0 || t >= Ua.inv.length || t === Ua.slot && Ua.drawT >= 1 || (Ua.nextSlot = t, Ua.holT = 0, Ua.reload = -1, Xa.dryHeld = !1)
  }

  function Hl() {
    return Ua.ang + Ua.kick
  }