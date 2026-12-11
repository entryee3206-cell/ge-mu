  function mt(t, e, a) {
    const l = (t - xt) / (pt + a),
      o = (e - gt) / (ut + a);
    return l * l + o * o < 1
  }
  const vt = st({
      x: 700,
      y: 560,
      w: 520,
      h: 400,
      name: "은행",
      enter: !0,
      doorSide: "b",
      doorPos: 960,
      // [v25] 출입구 54→96px 확장 — 좁은 문에 경찰·시민·직원이 몰리며 문에서
      // 끼어 버벅거리던 문제와 5성 출동 지연 체감을 완화한다
      doorW: 96,
      floor: "#d9d2c0",
      sign: "은행",
      signCol: "#6e5a26",
      roofCol: "#9a9484",
      type: "bank"
    }),
    Mt = st({
      x: 1560,
      y: 590,
      w: 380,
      h: 290,
      name: "무기상점",
      enter: !0,
      doorSide: "b",
      doorPos: 1750,
      doorW: 50,
      floor: "#e3ddd2",
      sign: "무기상점",
      signCol: "#8a2f2a",
      roofCol: "#7a5a4a",
      type: "guns"
    }),
    Tt = st({
      x: 1560,
      y: 950,
      w: 460,
      h: 330,
      name: "차량판매점",
      enter: !0,
      doorSide: "b",
      doorPos: 1790,
      doorW: 54,
      floor: "#dde2e6",
      sign: "차량판매",
      signCol: "#2a5a8a",
      roofCol: "#6a7a8a",
      type: "cars"
    }),
    kt = st({
      x: 2560,
      y: 590,
      w: 340,
      h: 270,
      name: "식당",
      enter: !0,
      doorSide: "b",
      doorPos: 2730,
      doorW: 50,
      floor: "#e0d3bd",
      sign: "식당",
      signCol: "#9a5a2a",
      roofCol: "#8a5a3a",
      type: "rest"
    }),
    wt = st({
      x: 2960,
      y: 930,
      w: 340,
      h: 310,
      name: "PC방",
      enter: !0,
      doorSide: "b",
      doorPos: 3130,
      doorW: 50,
      floor: "#232630",
      sign: "PC방",
      signCol: "#2a2a8a",
      roofCol: "#3a3a5a",
      type: "pc"
    }),
    St = st({
      x: 560,
      y: 1680,
      w: 310,
      h: 230,
      name: "편의점",
      enter: !0,
      doorSide: "b",
      doorPos: 715,
      doorW: 50,
      floor: "#e8e4dc",
      sign: "편의점",
      signCol: "#2a7a3a",
      roofCol: "#3a7a4a",
      type: "cu"
    }),
    Pt = st({
      x: 940,
      y: 1960,
      w: 420,
      h: 340,
      name: "마트",
      enter: !0,
      doorSide: "t",
      doorPos: 1150,
      doorW: 54,
      floor: "#ece8e0",
      sign: "마트",
      signCol: "#8a3a2a",
      roofCol: "#8a4a3a",
      type: "mart"
    }),
    Rt = st({
      x: 1560,
      y: 1650,
      w: 380,
      h: 250,
      enter: !1,
      sign: "학교",
      signCol: "#4a4a6a",
      roofCol: "#b0a488",
      type: "school"
    }),
    Ct = st({
      x: 760,
      // [v29] 세로 크기 상단만 38px 축소(하단 1400·출입문·스폰 불변) — #7
      y: 1078,
      w: 520,
      h: 322,
      name: "병원",
      enter: !0,
      doorSide: "b",
      doorPos: 1020,
      doorW: 60,
      floor: "#e9edee",
      sign: "병원",
      signCol: "#b23a3a",
      roofCol: "#dcdcd8",
      type: "hospital"
    }),
    At = st({
      x: 1910,
      y: 515,
      w: 375,
      h: 290,
      name: "경찰서",
      enter: !0,
      doorSide: "b",
      doorPos: 2090,
      doorW: 52,
      floor: "#e0e4ea",
      sign: "경찰서",
      signCol: "#1f3a66",
      roofCol: "#54617a",
      type: "police"
    }),
    Wt = (t, e, a) => function(t, e, a) {
      const l = t.x,
        o = t.y,
        n = t.x + t.w,
        i = t.y + t.h;
      for (const t of ft) {
        const r = t.x + t.w / 2,
          s = t.y + t.h / 2;
        r > l && r < n && s > o && s < i && (t.x += e, t.y += a, t.ob && (t.ob.x += e, t.ob.y += a))
      }
      for (const l of Z) l.bld === t && (l.x += e, l.y += a);
      for (const l of t.wallRects) l.x += e, l.y += a;
      t.doorRect && (t.doorRect.x += e, t.doorRect.y += a), t.doorObj && (t.doorObj.x += e, t.doorObj.y += a);
      for (const l of t.winPts) l.x += e, l.y += a;
      void 0 !== t.doorPos && (t.doorPos += e), t.x += e, t.y += a
    }(t, e - t.x, a - t.y);
  // [v48] 3단계 — 기능 건물 10채를 새 북부 도시의 블록/도로 접면에 맞춰 배치.
  //   (은행·총포상·식당·차량판매·PC·편의점·마트·학교·경찰서·병원)
  Wt(vt, 1660, 1850), Wt(Mt, 1680, 1380), Wt(Tt, 6060, 1960), Wt(kt, 2080, 1380), Wt(wt, 5560, 40), Wt(St, 5200, 40), Wt(Pt, 4490, 3400), Wt(Rt, 6380, 60), Wt(At, 2600, 2700), Wt(Ct, 2590, 800),
    function() {
      {
        const t = vt;
        // [v25] 은행 인테리어 개편 — 기존 배치의 치명적 결함:
        //   1) 카운터 4개 + 칸막이 3개 + 양단의 ATM/커피머신/수직창구가 카운터 봉대 전체 폭을
        //      네비 그리드에서 불통과로 만들어 '문 쪽 로비 ↔ 텔러 부스'가 두 동강났다.
        //      → 텔러·직원은 도망쳐도 문으로 갈 경로가 없어 칸막이·의자 사이에 겨 들어 비끼었다.
        //   2) 손님용 의자가 카운터와 8px 틈으로 물리 포켓을 만들었다.
        //   3) 출입구가 54px로 좁아 NPC가 문에서 몰렸다.
        // 개편: 출구 96px, 창구 4→3부스(부스 사이 56px 통로), 칸막이 제거, 손님 의자 포켓 제거,
        //       관리자 데스크는 가로 배치로 동쪽 통로(x≈1180) 확보, 커피머신은 북서쪽 벽면 이동.
        //       결과: 카운터 봉대를 서쪽 통로·부스 2곳·동쪽 통로 3곳에서 횡단 가능.
        ct(t.x + 120, t.y + 300, 200, 56, "rug", {
          mat: "wood"
        }), ct(t.x + 120, t.y + 330, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }), ct(t.x + 120, t.y + 352, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }), ct(t.x + 340, t.y + 332, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }), ct(t.x + 20, t.y + 347, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 484, t.y + 300, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 480, t.y + 128, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 246, t.y + 120, 26, 26, "pillar", {
          solid: !0,
          mat: "concrete",
          hp: 4e3
        });
        // [v25] 창구 3부스 — 부스 피치 132px(카운터 76 + 통로 56). 칸막이·손님 의자(8px 포켓) 제거.
        for (let e = 0; e < 3; e++) {
          const a = t.x + 96 + 132 * e;
          ct(a, t.y + 215, 76, 18, "counter", {
            solid: !0,
            mat: "wood",
            hp: 320,
            shop: "bank"
          }), ct(a + 12, t.y + 219, 14, 12, "reg", {
            mat: "metal"
          }), ct(a + 2, t.y + 204, 15, 10, "numsign", {
            num: String(e + 1)
          }), ct(a + 30, t.y + 194, 16, 16, "chair", {
            solid: !0,
            mat: "wood",
            hp: 30,
            face: Math.PI / 2,
            teller: !0
          })
        }
        // [v25] 수직 상담 창구 2개(동쪽 통로 봉쇄 원인) 제거 → 가로 관리자 데스크 + 대기 의자 4개.
        // 서쪽(x≈770)·동쪽(x≈1180) 통로와 부스 사이 2곳이 모두 열려 카운터 띠가 완전히 횡단 가능해진다.
        ct(t.x + 400, t.y + 330, 56, 18, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320
        }), ct(t.x + 414, t.y + 334, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 404, t.y + 318, 15, 10, "numsign", {
          num: "03"
        }), ct(t.x + 420, t.y + 306, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          face: Math.PI / 2,
          teller: !0
        }), ct(t.x + 90, t.y + 290, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 90, t.y + 334, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 430, t.y + 250, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 430, t.y + 290, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: -Math.PI / 2
        });
        ct(t.x + 14, t.y + 138, 26, 34, "atm", {
            solid: !0,
            mat: "metal",
            hp: 200
          }), ct(t.x + 14, t.y + 180, 26, 34, "atm", {
            solid: !0,
            mat: "metal",
            hp: 200
          }), ct(t.x + 16, t.y + 96, 20, 26, "coffee", {
            solid: !0,
            mat: "metal",
            hp: 40
          }), ct(t.x + 130, t.y + 4, 44, 16, "poster", {
            col: "#3f8fb0"
          }), ct(t.x + 190, t.y + 4, 44, 16, "poster", {
            col: "#4fae6d"
          }), ct(t.x + 14, t.y + 60, 40, 16, "poster", {
            col: "#8a5fc9"
          }), ct(t.x + 356, t.y + 16, 8, 80, "iwall", {
            solid: !0,
            mat: "concrete",
            hp: 900
          }), ct(t.x + 356, t.y + 130, 8, 8, "iwall", {
            solid: !0,
            mat: "concrete",
            hp: 900
          }), ct(t.x + 364, t.y + 138, 144, 8, "iwall", {
            solid: !0,
            mat: "concrete",
            hp: 900
          }),
          function(t, e) {
            const a = {
              x: t,
              y: e,
              w: 10,
              h: 34,
              axis: "v",
              inward: 1,
              open: 0,
              openT: 0,
              autoT: 0,
              interior: !0
            };
            rt.push(a)
          }(t.x + 355, t.y + 96), ct(t.x + 382, t.y + 16, 92, 22, "vaultdoor", {
            mat: "metal",
            hp: 9999
          }), ct(t.x + 494, t.y + 56, 12, 46, "shelf", {
            solid: !0,
            mat: "metal",
            hp: 70
          }), ct(t.x + 370, t.y + 108, 14, 14, "trash", {
            solid: !0,
            mat: "metal",
            hp: 55
          }), ct(t.x + 500, t.y + 14, 9, 8, "cctv", {}), ct(t.x + 458, t.y + 106, 26, 20, "hatch", {
            mat: "metal",
            hp: 300
          }), ct(t.x + 14, t.y + 374, 9, 8, "cctv", {})
      } {
        const t = Mt;
        ct(t.x + 45, t.y + 16, 130, 18, "gunwall", {
          mat: "wood"
        }), ct(t.x + 205, t.y + 16, 130, 18, "gunwall", {
          mat: "wood"
        }), ct(t.x + 228, t.y + 150, 104, 20, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320,
          shop: "guns"
        }), ct(t.x + 293, t.y + 153, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 25, t.y + 210, 90, 16, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 25, t.y + 244, 90, 16, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 295, t.y + 228, 52, 22, "sofa", {
          solid: !0,
          mat: "wood",
          hp: 90,
          sittable: !0,
          face: Math.PI
        }), ct(t.x + 345, t.y + 78, 18, 22, "cooler", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 22, t.y + 120, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 186, t.y + 18, 14, 18, "target", {}), ct(t.x + 354, t.y + 110, 16, 54, "displaycase", {
          solid: !0,
          mat: "metal",
          hp: 110
        }), ct(t.x + 22, t.y + 20, 9, 8, "cctv", {}),
        // [v30] 무기상점 확장 진열 — 기관총/저격총/헤비머신건 벽걸이, 탄약 진열,
        // 방탄복 거치대, 장검·카람빗 케이스, 다이너마이트 상자, 활 거치대
        ct(t.x + 205, t.y + 62, 130, 16, "gunwall", {
          mat: "wood"
        }), ct(t.x + 160, t.y + 62, 40, 16, "gunwall", {
          mat: "wood"
        }), ct(t.x + 25, t.y + 128, 90, 18, "ammowall", {
          solid: !0,
          mat: "metal",
          hp: 80
        }), ct(t.x + 25, t.y + 178, 90, 18, "vestrack", {
          solid: !0,
          mat: "metal",
          hp: 90
        }), ct(t.x + 186, t.y + 210, 60, 18, "bowrack", {
          mat: "wood"
        }), ct(t.x + 256, t.y + 210, 40, 18, "dynocrates", {
          solid: !0,
          mat: "wood",
          hp: 70
        }), ct(t.x + 132, t.y + 210, 46, 20, "meleecase", {
          mat: "metal"
        }), ct(t.x + 318, t.y + 228, 22, 22, "target", {}), ct(t.x + 366, t.y + 228, 9, 8, "cctv", {})
      } {
        const t = Tt;
        ct(t.x + 60, t.y + 120, 170, 120, "platform", {
          mat: "concrete"
        }), ct(t.x + 85, t.y + 148, 120, 64, "carmodel", {
          solid: !0,
          mat: "metal",
          hp: 200
        }), ct(t.x + 290, t.y + 170, 130, 20, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320,
          shop: "cars"
        }), ct(t.x + 375, t.y + 173, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 330, t.y + 55, 70, 30, "desk", {
          solid: !0,
          mat: "wood",
          hp: 80
        }), ct(t.x + 342, t.y + 91, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 40, t.y + 280, 52, 22, "sofa", {
          solid: !0,
          mat: "wood",
          hp: 90,
          sittable: !0,
          face: 0
        }), ct(t.x + 100, t.y + 287, 26, 18, "table", {
          solid: !0,
          mat: "wood",
          hp: 60
        }), ct(t.x + 22, t.y + 185, 18, 22, "cooler", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 420, t.y + 55, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 22, t.y + 22, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 112, t.y + 292, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }), ct(t.x + 430, t.y + 200, 20, 30, "vending", {
          solid: !0,
          mat: "metal",
          hp: 90
        }), ct(t.x + 444, t.y + 14, 9, 8, "cctv", {})
      } {
        const t = kt;
        ct(t.x + 180, t.y + 16, 8, 100, "divider", {
          solid: !0,
          mat: "wood",
          hp: 260
        }), ct(t.x + 196, t.y + 16, 120, 70, "kitchen", {
          solid: !0,
          mat: "metal",
          hp: 320
        }), ct(t.x + 30, t.y + 100, 150, 20, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320,
          shop: "rest"
        }), ct(t.x + 145, t.y + 103, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 35, t.y + 30, 90, 26, "menuboard", {
          mat: "wood"
        }), ct(t.x + 50, t.y + 128, 14, 14, "stool", {
          solid: !0,
          mat: "wood",
          hp: 25,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 86, t.y + 128, 14, 14, "stool", {
          solid: !0,
          mat: "wood",
          hp: 25,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 122, t.y + 128, 14, 14, "stool", {
          solid: !0,
          mat: "wood",
          hp: 25,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 60, t.y + 180, 52, 34, "table", {
          solid: !0,
          mat: "wood",
          hp: 60
        }), ct(t.x + 38, t.y + 186, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: Math.PI / 2
        }), ct(t.x + 118, t.y + 186, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 206, t.y + 170, 52, 34, "table", {
          solid: !0,
          mat: "wood",
          hp: 60
        }), ct(t.x + 210, t.y + 142, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: Math.PI / 2
        }), ct(t.x + 258, t.y + 176, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 240, t.y + 210, 52, 34, "table", {
          solid: !0,
          mat: "wood",
          hp: 60
        }), ct(t.x + 218, t.y + 216, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: Math.PI / 2
        }), ct(t.x + 298, t.y + 216, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 300, t.y + 108, 18, 22, "cooler", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 20, t.y + 240, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 76, t.y + 190, 20, 14, "dishes", {}), ct(t.x + 216, t.y + 180, 20, 14, "dishes", {}), ct(t.x + 256, t.y + 220, 20, 14, "dishes", {}), ct(t.x + 304, t.y + 176, 20, 30, "vending", {
          solid: !0,
          mat: "metal",
          hp: 90
        }), ct(t.x + 326, t.y + 14, 9, 8, "cctv", {})
      } {
        const t = wt;
        ct(t.x + 40, t.y + 20, 90, 14, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 228, t.y + 60, 110, 18, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320,
          shop: "pc"
        }), ct(t.x + 293, t.y + 63, 14, 12, "reg", {
          mat: "metal"
        });
        for (let e = 0; e < 2; e++)
          for (let a = 0; a < 4; a++) {
            const l = t.x + 40 + 72 * a,
              o = t.y + 130 + 88 * e;
            ct(l, o, 48, 22, "pcdesk", {
              solid: !0,
              mat: "wood",
              hp: 80,
              pc: !0
            }), ct(l + 16, o + 30, 16, 16, "chair", {
              solid: !0,
              mat: "wood",
              hp: 30,
              sittable: !0,
              face: -Math.PI / 2,
              pc: !0
            }), a < 3 && ct(l + 54, o - 4, 5, 34, "divider", {
              solid: !0,
              mat: "wood",
              hp: 120
            })
          }
        ct(t.x + 300, t.y + 252, 18, 22, "cooler", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 25, t.y + 272, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 130, t.y + 272, 52, 22, "sofa", {
          solid: !0,
          mat: "wood",
          hp: 90,
          sittable: !0,
          face: 0
        }), ct(t.x + 190, t.y + 268, 26, 18, "table", {
          solid: !0,
          mat: "wood",
          hp: 60
        }), ct(t.x + 304, t.y + 36, 20, 30, "vending", {
          solid: !0,
          mat: "metal",
          hp: 90
        }), ct(t.x + 326, t.y + 284, 9, 8, "cctv", {})
      } {
        const t = St;
        ct(t.x + 30, t.y + 175, 64, 40, "fridge", {
          solid: !0,
          mat: "metal",
          hp: 140
        }), ct(t.x + 100, t.y + 179, 60, 36, "fridge", {
          solid: !0,
          mat: "metal",
          hp: 140
        }), ct(t.x + 168, t.y + 175, 64, 40, "fridge", {
          solid: !0,
          mat: "metal",
          hp: 140
        }), ct(t.x + 240, t.y + 177, 20, 26, "coffee", {
          solid: !0,
          mat: "metal",
          hp: 40
        }), ct(t.x + 60, t.y + 8, 46, 16, "fridge", {
          solid: !0,
          mat: "metal",
          hp: 140
        }), ct(t.x + 190, t.y + 8, 34, 14, "rack", {
          solid: !0,
          mat: "metal",
          hp: 50
        }), ct(t.x + 30, t.y + 118, 92, 16, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 165, t.y + 118, 110, 16, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 30, t.y + 150, 95, 16, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 165, t.y + 150, 110, 16, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 196, t.y + 55, 100, 18, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320,
          shop: "cu"
        }), ct(t.x + 261, t.y + 58, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 18, t.y + 20, 18, 22, "cooler", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 282, t.y + 20, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 14, t.y + 86, 20, 30, "vending", {
          solid: !0,
          mat: "metal",
          hp: 90
        }), ct(t.x + 240, t.y + 8, 24, 34, "atm", {
          solid: !0,
          mat: "metal",
          hp: 200
        }), ct(t.x + 292, t.y + 20, 9, 8, "cctv", {})
      } {
        const t = Pt;
        for (const e of [128, 188, 248]) ct(t.x + 60, t.y + e, 130, 16, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 220, t.y + e, 130, 16, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        });
        ct(t.x + 318, t.y + 40, 90, 18, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320,
          shop: "mart"
        }), ct(t.x + 373, t.y + 43, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 318, t.y + 78, 90, 18, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320,
          shop: "mart"
        }), ct(t.x + 373, t.y + 81, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 15, t.y + 25, 70, 24, "carts", {
          solid: !0,
          mat: "metal",
          hp: 90
        }), ct(t.x + 15, t.y + 285, 80, 42, "fridge", {
          solid: !0,
          mat: "metal",
          hp: 140
        }), ct(t.x + 395, t.y + 235, 18, 22, "cooler", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 15, t.y + 60, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 16, t.y + 120, 40, 30, "produce", {
          solid: !0,
          mat: "wood",
          hp: 60
        }), ct(t.x + 16, t.y + 155, 40, 30, "produce", {
          solid: !0,
          mat: "wood",
          hp: 60
        }), ct(t.x + 330, t.y + 59, 55, 9, "belt", {}), ct(t.x + 404, t.y + 14, 9, 8, "cctv", {}), ct(t.x + 16, t.y + 318, 9, 8, "cctv", {})
      } {
        const t = Ct;
        // [v19] 확장 병원 인테리어 — 입구 동선 확보, 접수처·진료실·약국·2개 병동 재배치
        for (let e = 0; e < 6; e++) {
          const a = t.x + 18 + 40 * e;
          ct(a, t.y + 16, 22, 44, "bed", {
            solid: !0,
            mat: "metal",
            hp: 120,
            sittable: !0,
            face: Math.PI / 2,
            bed: !0
          }), e < 5 && ct(a + 26, t.y + 14, 6, 40, "curtain", {}), ct(a + 6, t.y + 64, 9, 9, "iv", {})
        }
        for (let e = 0; e < 4; e++) {
          const a = t.x + 320 + 40 * e;
          ct(a, t.y + 16, 22, 44, "bed", {
            solid: !0,
            mat: "metal",
            hp: 120,
            sittable: !0,
            face: Math.PI / 2,
            bed: !0
          }), e < 3 && ct(a + 26, t.y + 14, 6, 40, "curtain", {}), ct(a + 6, t.y + 64, 9, 9, "iv", {})
        }
        ct(t.x + 420, t.y + 120, 76, 18, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320
        }), ct(t.x + 452, t.y + 124, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 428, t.y + 106, 36, 12, "numsign", {
          num: "약국"
        }), ct(t.x + 480, t.y + 20, 18, 34, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 480, t.y + 60, 18, 34, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 120, t.y + 296, 90, 18, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320
        }), ct(t.x + 165, t.y + 300, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 138, t.y + 282, 40, 12, "numsign", {
          num: "접수"
        }), ct(t.x + 24, t.y + 150, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }), ct(t.x + 24, t.y + 172, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }), ct(t.x + 24, t.y + 220, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }),
        // [v29] 데스크·의자는 남벽 기준 배치 — 상단 축소 후에도 문 옆 보도를 막지 않게
        ct(t.x + 300, t.y + t.h - 62, 62, 22, "desk", {
          solid: !0,
          mat: "wood",
          hp: 80
        }), ct(t.x + 330, t.y + t.h - 36, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          face: -Math.PI / 2
        }), ct(t.x + 130, t.y + 250, 26, 18, "medeq", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 350, t.y + 230, 26, 18, "medeq", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 410, t.y + 300, 26, 18, "medeq", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 452, t.y + 250, 18, 22, "vending", {
          solid: !0,
          mat: "metal",
          hp: 90
        }), ct(t.x + 20, t.y + 90, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 296, t.y + 90, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 496, t.y + 326, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }),
        // [v29] 병원 잡동사니 보강(#8) — 휠체어·거들이·산소통·구급함·X-ray 판독기·살균 스탠드·
        // 모니터 카트·쓰레기통·벤치·화분. 출입 통로(x+230~290 남측)는 비워둔다
        ct(t.x + 58, t.y + 248, 22, 26, "wheelchair", {
          face: .8
        }), ct(t.x + 92, t.y + 252, 22, 26, "wheelchair", {
          face: -.6
        }), ct(t.x + 212, t.y + 148, 52, 24, "gurney", {}), ct(t.x + 430, t.y + 178, 52, 24, "gurney", {}), ct(t.x + 494, t.y + 140, 12, 26, "o2tank", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 494, t.y + 172, 12, 26, "o2tank", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 268, t.y + 8, 20, 14, "medbin", {}), ct(t.x + 292, t.y + 8, 30, 18, "xray", {}), ct(t.x + 236, t.y + 96, 18, 22, "cooler", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 212, t.y + 208, 26, 18, "medeq", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 156, t.y + 118, 14, 14, "trash", {
          solid: !0,
          mat: "metal",
          hp: 55
        }), ct(t.x + 340, t.y + 118, 14, 14, "trash", {
          solid: !0,
          mat: "metal",
          hp: 55
        }), ct(t.x + 396, t.y + 252, 38, 14, "bench", {
          solid: !0,
          mat: "wood",
          hp: 70,
          sittable: !0,
          face: -Math.PI / 2
        }), ct(t.x + 62, t.y + 118, 14, 14, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 258, t.y + 8, 9, 8, "cctv", {}), ct(t.x + 310, t.y + 8, 9, 8, "cctv", {})
      } {
        const t = At;
        ct(t.x + 28, t.y + 96, 112, 20, "counter", {
          solid: !0,
          mat: "wood",
          hp: 320
        }), ct(t.x + 118, t.y + 99, 14, 12, "reg", {
          mat: "metal"
        }), ct(t.x + 30, t.y + 80, 36, 12, "numsign", {
          num: "접수"
        });
        for (const [e, a] of [
            [28, 118],
            [88, 118],
            [28, 176],
            [88, 176]
          ]) ct(t.x + e, t.y + a, 56, 26, "desk", {
          solid: !0,
          mat: "wood",
          hp: 80
        }), ct(t.x + e + 20, t.y + a + 34, 16, 16, "chair", {
          solid: !0,
          mat: "wood",
          hp: 30,
          face: -Math.PI / 2,
          policeDesk: !0
        });
        ct(t.x + 82, t.y + 114, 4, 56, "divider", {
          solid: !0,
          mat: "wood",
          hp: 120
        }), ct(t.x + 82, t.y + 172, 4, 56, "divider", {
          solid: !0,
          mat: "wood",
          hp: 120
        }), ct(t.x + 24, t.y + 148, 122, 4, "divider", {
          solid: !0,
          mat: "wood",
          hp: 120
        }), ct(t.x + 24, t.y + 206, 122, 4, "divider", {
          solid: !0,
          mat: "wood",
          hp: 120
        }), ct(t.x + 252, t.y + 138, 106, 8, "cellbars", {
          solid: !0,
          mat: "metal",
          hp: 400
        }), ct(t.x + 252, t.y + 14, 8, 132, "cellbars", {
          solid: !0,
          mat: "metal",
          hp: 400
        }), ct(t.x + 320, t.y + 28, 22, 44, "bed", {
          solid: !0,
          mat: "metal",
          hp: 120,
          sittable: !0,
          face: Math.PI / 2,
          bed: !0
        }), ct(t.x + 20, t.y + 18, 46, 14, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 20, t.y + 40, 46, 14, "shelf", {
          solid: !0,
          mat: "metal",
          hp: 70
        }), ct(t.x + 150, t.y + 10, 92, 20, "menuboard", {
          mat: "wood"
        }), ct(t.x + 254, t.y + 10, 40, 16, "poster", {
          col: "#1f3a66"
        }), ct(t.x + 76, t.y + 10, 40, 16, "poster", {
          col: "#b8362e"
        }), ct(t.x + 36, t.y + 250, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }), ct(t.x + 246, t.y + 250, 62, 16, "waitrow", {
          solid: !0,
          mat: "metal",
          hp: 120
        }), ct(t.x + 330, t.y + 220, 18, 22, "cooler", {
          solid: !0,
          mat: "metal",
          hp: 60
        }), ct(t.x + 66, t.y + 62, 20, 26, "coffee", {
          solid: !0,
          mat: "metal",
          hp: 40
        }), ct(t.x + 344, t.y + 254, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 18, t.y + 262, 16, 16, "plant", {
          mat: "wood",
          hp: 10
        }), ct(t.x + 352, t.y + 240, 9, 8, "cctv", {})
      }
    }(),
    function() {
      const t = {
        cellbars: 1,
        vaultdoor: 1
      };
      for (const e of it) {
        if (!e.enter || !e.doorRect) continue;
        const a = e.doorRect,
          l = "t" === e.doorSide,
          o = a.x - 6,
          n = a.x + a.w + 6,
          i = l ? a.y - 4 : a.y - 106,
          r = l ? a.y + a.h + 110 : a.y + 4;
        for (let e = ft.length - 1; e >= 0; e--) {
          const a = ft[e];
          if (!(!a.solid || a.broken || t[a.kind] || "counter" === a.kind && a.shop || a.x + a.w <= o || a.x >= n || a.y + a.h <= i || a.y >= r)) {
            if (a.ob) {
              const t = Z.indexOf(a.ob);
              t >= 0 && Z.splice(t, 1)
            }
            ft.splice(e, 1)
          }
        }
      }
    }();