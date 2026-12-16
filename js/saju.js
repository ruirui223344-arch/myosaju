/* 사주 계산 (화면과 무관한 순수 함수). 시각은 한국 표준시 기준. */
window.Saju = (() => {
  const STEMS = [...'甲乙丙丁戊己庚辛壬癸'], STEMS_KO = [...'갑을병정무기경신임계'];
  const BRANCHES = [...'子丑寅卯辰巳午未申酉戌亥'], BRANCHES_KO = [...'자축인묘진사오미신유술해'];
  // 0 목, 1 화, 2 토, 3 금, 4 수
  const BRANCH_EL = [4, 2, 0, 0, 2, 1, 1, 2, 3, 3, 2, 4];
  const mod = (a, n) => ((a % n) + n) % n;
  const parse = s => s.split('-').map(Number);

  // 그레고리력 날짜의 율리우스 적일
  const jdn = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 864e5) + 2440588;

  // 태양 황경(도). 오차 약 0.01도 = 절기 시각으로 십여 분
  function sunLongitude(y, m, d, h) {
    const n = jdn(y, m, d) - 0.5 + (h - 9) / 24 - 2451545;
    const g = (357.528 + 0.9856003 * n) * Math.PI / 180;
    return mod(280.46 + 0.9856474 * n + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g), 360);
  }

  function pillar(i) {
    const s = mod(i, 10), b = mod(i, 12);
    return { s, b, hanja: STEMS[s] + BRANCHES[b], ko: STEMS_KO[s] + BRANCHES_KO[b], el: [s >> 1, BRANCH_EL[b]] };
  }
  // 천간과 지지 번호로 60갑자 번호 찾기
  const index60 = (s, b) => mod(6 * s - 5 * b, 60);

  const dayPillar = date => { const [y, m, d] = parse(date); return pillar(jdn(y, m, d) + 49); };

  /* date 'YYYY-MM-DD', time 'HH:MM' 또는 '' (모르면 정오로 두고 시주는 생략) */
  function chart(date, time) {
    const [y, m, d] = parse(date);
    const [hh, mm] = time ? time.split(':').map(Number) : [12, 0];
    const L = sunLongitude(y, m, d, hh + mm / 60);
    const sajuYear = m <= 2 && L < 315 ? y - 1 : y; // 입춘이 한 해의 시작
    const year = pillar(sajuYear - 4);
    const k = Math.floor(mod(L - 315, 360) / 30);
    const month = pillar(index60(mod((year.s % 5) * 2 + 2 + k, 10), mod(2 + k, 12)));
    const day = pillar(jdn(y, m, d) + 49 + (hh === 23 ? 1 : 0)); // 23시부터 다음 날 자시
    let hour = null;
    if (time) {
      const hb = Math.floor((hh + 1) / 2) % 12;
      hour = pillar(index60(mod((day.s % 5) * 2 + hb, 10), hb));
    }
    const count = [0, 0, 0, 0, 0];
    for (const p of [year, month, day, hour]) if (p) p.el.forEach(e => count[e]++);
    const strong = count.indexOf(Math.max(...count)), weak = count.indexOf(Math.min(...count));
    return { year, month, day, hour, count, strong, weak };
  }

  // 내 오행에서 본 상대 오행: 0 비겁(친구) 1 식상(표현) 2 재성(사냥) 3 관성(긴장) 4 인성(보살핌)
  const relation = (me, other) => mod(other - me, 5);
  const isHap = (a, b) => mod(a + b, 12) === 1;           // 육합
  const isChung = (a, b) => mod(a - b, 12) === 6;         // 충

  function hash(str) {
    let h = 2166136261;
    for (const c of str) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); }
    h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13;
    return h >>> 0;
  }
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  function daily(chart, date, seed) {
    const t = dayPillar(date), rel = relation(chart.day.s >> 1, t.s >> 1);
    const hap = isHap(chart.day.b, t.b), chung = isChung(chart.day.b, t.b);
    const r = key => hash(seed + date + key);
    const score = clamp([72, 82, 78, 60, 86][rel] + (hap ? 10 : 0) - (chung ? 14 : 0) + r('s') % 13 - 6, 40, 99);
    const boost = [[2, 8, 4, 0], [0, 12, 4, -4], [12, 0, 10, 0], [0, -6, 4, 6], [6, 6, -4, 12]][rel];
    const sub = boost.map((b, i) => clamp(score - 8 + b + r('b' + i) % 17, 30, 99));
    return { t, rel, hap, chung, score, sub, r };
  }

  function match(cat, human) {
    const rel = relation(cat.day.s >> 1, human.day.s >> 1);
    const hap = isHap(cat.day.b, human.day.b), chung = isChung(cat.day.b, human.day.b);
    const fill = human.count[cat.weak] >= 2; // 고양이에게 부족한 기운을 집사가 채워 줌
    return { rel, hap, chung, fill, score: clamp([80, 86, 78, 72, 90][rel] + (hap ? 8 : 0) - (chung ? 8 : 0) + (fill ? 5 : 0), 60, 99) };
  }
  return { chart, dayPillar, daily, match, relation, hash, jdn, clamp };
})();
