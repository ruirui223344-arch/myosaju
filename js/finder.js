/* 나와 맞는 아이 찾기: 아직 반려동물이 없는 사람의 사주와 생활로 어울리는 품종을 고른다 (순수 함수). Saju 다음에 불러오세요.
 * 점수는 생활 60%, 사주 40%. 실제로 함께 사는 데 중요한 쪽에 무게를 더 둔다.
 * 품종 성향은 흔히 알려진 평균일 뿐이고 아이마다 다르다. */
window.Finder = (() => {
  const { relation, clamp, hash } = Saju;
  const B = (el, energy, shed, size, alone, cuddle, line, care) => ({ el, energy, shed, size, alone, cuddle, line, care });
  // 기운(0 목 1 화 2 토 3 금 4 수), 활동량, 털 빠짐, 필요한 공간, 혼자 잘 있는 정도, 스킨십 (각 1~3)
  // 스코티시 폴드와 먼치킨은 뼈와 관절 문제가 생김새와 함께 유전되므로 일부러 추천하지 않는다.
  const BREEDS = {
    cat: {
      cheese: B(1, 2, 2, 1, 2, 3, '넉살 좋고 사람을 잘 따르는 아이가 많아요.', '먹성이 좋은 편이라 밥 양을 저울로 재 주세요.'),
      mackerel: B(0, 3, 2, 1, 3, 2, '튼튼하고 씩씩한 사냥꾼이에요.', '창밖을 볼 수 있는 높은 자리를 만들어 주세요.'),
      tuxedo: B(3, 2, 2, 1, 2, 2, '장난기와 의젓함을 함께 지녔어요.', '같은 시간에 놀아 주면 금방 생활 리듬이 잡혀요.'),
      calico: B(3, 2, 2, 1, 3, 1, '자기 생각이 뚜렷한 매력쟁이예요.', '먼저 다가올 때까지 기다려 주세요.'),
      black: B(4, 2, 2, 1, 2, 3, '조용히 곁을 지키는 다정한 아이가 많아요.', '입양이 늦어지기 쉬운 털색이라 보호소에서 자주 만날 수 있어요.'),
      white: B(3, 1, 2, 1, 3, 2, '차분하고 섬세한 편이에요.', '파란 눈의 흰 고양이는 귀가 안 들리는 경우가 있어 확인이 필요해요.'),
      gray: B(4, 1, 2, 1, 3, 2, '조용하고 생각이 깊어 보이는 아이예요.', '숨을 수 있는 자리를 하나 마련해 주세요.'),
      ragdoll: B(2, 1, 3, 2, 1, 3, '순하고 안기는 걸 좋아하는 아이가 많아요.', '긴 털을 자주 빗겨 주고, 심장 검사 이력을 확인하세요.'),
      persian: B(2, 1, 3, 1, 3, 2, '느긋하게 쉬는 시간을 좋아해요.', '매일 빗질과 눈물 닦기가 필요하고, 납작한 코 때문에 숨쉬기 힘들 수 있어요.'),
      bengal: B(0, 3, 1, 3, 1, 1, '달리고 오르는 걸 무척 좋아해요.', '하루 여러 번 놀아 주지 않으면 힘들어해요. 캣휠과 높은 공간이 필요해요.'),
      russian: B(4, 2, 1, 1, 2, 1, '낯을 가리지만 가족에게는 깊이 정을 줘요.', '갑작스러운 변화를 어려워하니 환경을 천천히 바꿔 주세요.'),
      british: B(2, 1, 2, 1, 3, 1, '점잖고 혼자 있는 시간도 잘 보내요.', '살이 붙기 쉬워 체중 관리가 중요해요.'),
      mainecoon: B(2, 2, 3, 3, 2, 2, '덩치는 크지만 순한 거인이에요.', '큰 화장실과 튼튼한 캣타워가 필요하고, 심장 검사 이력을 확인하세요.'),
      siam: B(1, 3, 1, 1, 1, 3, '말이 많고 늘 사람 곁에 있고 싶어 해요.', '울음소리가 큰 편이고 외로움을 잘 타요.'),
      abyssinian: B(0, 3, 1, 2, 1, 2, '호기심이 많고 하루 종일 바빠요.', '놀이와 새로운 자극을 매일 챙겨 주세요.'),
      angora: B(3, 2, 2, 1, 2, 2, '우아하고 영리한 편이에요.', '파란 눈의 흰 고양이는 귀가 안 들리는 경우가 있어 확인이 필요해요.'),
    },
    dog: {
      maltese: B(4, 2, 1, 1, 1, 3, '애교가 많고 보호자 곁을 좋아해요.', '매일 빗질과 눈가 관리, 양치가 필요해요.'),
      poodle: B(4, 3, 1, 1, 1, 3, '영리해서 새로운 걸 빨리 배워요.', '털이 계속 자라 정기 미용이 필요하고, 산책과 머리 쓰는 놀이를 좋아해요.'),
      pomeranian: B(1, 2, 3, 1, 2, 2, '작지만 당차고 밝아요.', '잘 짖는 편이고 기관지와 무릎이 약할 수 있어요.'),
      bichon: B(2, 2, 1, 1, 1, 3, '누구와도 잘 지내는 밝은 아이가 많아요.', '털이 잘 엉켜 매일 빗질과 정기 미용이 필요해요.'),
      shihtzu: B(2, 1, 1, 1, 2, 3, '느긋하고 순한 편이에요.', '납작한 코라 더위에 약하고 눈 관리가 필요해요.'),
      chihuahua: B(3, 2, 2, 1, 2, 2, '한 사람을 깊이 따르는 작은 용사예요.', '추위를 많이 타고 낯선 사람에게 예민할 수 있어요.'),
      dachshund: B(0, 2, 2, 1, 2, 2, '용감하고 호기심이 많아요.', '허리 디스크가 잦아 계단과 점프를 줄여 줘야 해요.'),
      dmix: B(0, 2, 2, 1, 2, 3, '세상에 하나뿐인 모습과 성격을 지녔어요.', '다 컸을 때 크기와 성격을 보호소에 꼭 물어보세요.'),
      corgi: B(1, 3, 3, 2, 2, 2, '활발하고 존재감이 뚜렷해요.', '털이 아주 많이 빠지고, 허리와 체중 관리가 필요해요.'),
      jindo: B(3, 3, 3, 3, 2, 1, '가족에게 한결같고 깔끔해요.', '긴 산책이 매일 필요하고 어릴 때 사람, 개와 만나는 연습이 중요해요.'),
      shiba: B(3, 2, 3, 2, 3, 1, '독립적이고 깔끔한 편이에요.', '고집이 있고 털갈이 때 털이 많이 빠져요.'),
      beagle: B(0, 3, 2, 2, 1, 2, '명랑하고 냄새 맡기를 좋아해요.', '목청이 크고 활동량이 많아 긴 산책이 매일 필요해요.'),
      golden: B(2, 3, 3, 3, 1, 3, '다정하고 사람을 무척 좋아해요.', '큰 공간과 긴 산책이 필요하고 털이 많이 빠져요.'),
    },
  };
  const QS = [
    ['want', '어떤 동물이 궁금하세요?', [['any', '둘 다'], ['cat', '고양이'], ['dog', '강아지']]],
    ['away', '하루에 집을 비우는 시간은요?', [['short', '4시간 이하'], ['mid', '4~8시간'], ['long', '8시간 넘게']]],
    ['move', '매일 놀이나 산책에 쓸 수 있는 시간은요?', [['1', '20분쯤'], ['2', '40분쯤'], ['3', '1시간 넘게']]],
    ['home', '어떤 집에 사세요?', [['1', '원룸·작은 집'], ['2', '아파트·빌라'], ['3', '마당 있는 집']]],
    ['hair', '털 날림은 어떠세요?', [['ok', '괜찮아요'], ['mid', '조금이면'], ['no', '힘들어요'], ['allergy', '알레르기가 있어요']]],
    ['love', '어떤 사이가 좋으세요?', [['lap', '꼭 붙어 있는 사이'], ['calm', '서로 편한 거리'], ['play', '같이 뛰노는 사이']]],
  ];
  // 시주는 두 시간마다 바뀌므로 그 단위로만 묻는다. 밤 11시부터는 다음 날로 치기 때문에 자정 앞뒤를 나눈다
  const TIMES = [['', '몰라요'], ['00:30', '밤 12시~1시'], ['02:00', '새벽 1시~3시'], ['04:00', '새벽 3시~5시'], ['06:00', '아침 5시~7시'], ['08:00', '아침 7시~9시'], ['10:00', '오전 9시~11시'], ['12:00', '낮 11시~1시'],
    ['14:00', '낮 1시~3시'], ['16:00', '오후 3시~5시'], ['18:00', '저녁 5시~7시'], ['20:00', '저녁 7시~9시'], ['22:00', '밤 9시~11시'], ['23:30', '밤 11시~12시']];
  const DEFAULTS = { want: 'any', away: 'mid', move: '2', home: '2', hair: 'mid', love: 'lap' };
  const answers = a => Object.fromEntries(QS.map(([k, , o]) => [k, o.some(x => x[0] === a?.[k]) ? a[k] : DEFAULTS[k]]));

  function sajuScore(c, el) {
    const fill = el === c.weak;
    return { rel: relation(c.day.s >> 1, el), fill, score: clamp([84, 86, 80, 70, 92][relation(c.day.s >> 1, el)] + (fill ? 8 : 0), 60, 100) };
  }
  function lifeScore(b, sp, a) {
    const need = b.energy - a.move, lack = 3 - b.alone, shed = b.shed - 1, big = b.size - a.home;
    let s = 86;
    // 산책과 놀이를 즐길 사람에겐 강아지가, 서로 편한 거리를 원하면 고양이가 잘 맞는다
    s += sp === 'dog' ? (a.move - 1) * 5 + (a.love === 'play' ? 8 : 0) + (a.home === 3 ? 4 : 0) : a.love === 'calm' ? 5 : 0;
    s -= a.away === 'long' ? lack * 12 + (sp === 'dog' ? 16 : 4) : a.away === 'mid' ? lack * 5 + (sp === 'dog' ? 4 : 0) : 0;
    s -= need > 0 ? need * (sp === 'dog' ? 16 : 12) : -need * 5;
    if (sp === 'dog' && a.move === 1) s -= 8; // 산책은 거를 수 없다
    if (big > 0) s -= big * 12;
    s -= shed * { ok: 0, mid: 6, no: 16, allergy: 16 }[a.hair];
    s -= { lap: 3 - b.cuddle, calm: 3 - b.alone, play: 3 - b.energy }[a.love] * 8;
    return clamp(s, 10, 100);
  }

  const REL = [
    '나와 닮은 기운이라 말하지 않아도 통해요.', '내 기운이 아이를 북돋아 줘요. 돌보는 재미가 커요.', '내가 이끌어 주는 사이예요. 함께 배우는 즐거움이 있어요.',
    '서로 다른 기운이라 천천히 맞춰 가는 사이예요.', '아이의 기운이 나를 채워 줘요. 곁에만 있어도 힘이 나요.',
  ];
  function reasons(b, sp, a, s, weakName) {
    const r = [];
    if (a.away !== 'short' && b.alone === 3) r.push('혼자 있는 시간을 비교적 잘 보내요.');
    if (b.energy <= a.move) r.push(a.move === 3 && b.energy === 3 ? '활동적인 하루를 함께 즐길 수 있어요.' : '놀아 줄 수 있는 시간과 활동량이 맞아요.');
    if (a.hair !== 'ok' && b.shed === 1) r.push('털이 덜 빠지는 편이에요.');
    if (a.love === 'lap' && b.cuddle === 3) r.push('꼭 붙어 있는 걸 좋아하는 편이에요.');
    if (a.love === 'calm' && b.alone === 3) r.push('서로 편한 거리를 지킬 수 있어요.');
    return [REL[s.rel] + (s.fill ? ` 나에게 적은 ${weakName} 기운도 채워 줘요.` : ''), ...r.slice(0, 2)];
  }
  // 그대로는 힘들 수 있는 점
  function cautions(b, sp, a) {
    const r = [];
    if (a.away === 'long' && (sp === 'dog' || b.alone === 1)) r.push('혼자 있는 시간이 길어요. 돌봐 줄 사람이나 방문 돌봄을 먼저 알아보세요.');
    if (b.energy > a.move) r.push('지금 계획보다 놀이나 산책 시간이 더 필요해요.');
    if (b.size > a.home) r.push('지금 집보다 넓은 공간이 필요할 수 있어요.');
    if (a.hair !== 'ok' && b.shed === 3) r.push('털이 많이 빠져요.');
    return r;
  }

  /* date, time: 사람의 생일과 시각. raw: 생활 질문의 답 */
  function find(date, time, raw) {
    const c = Saju.chart(date, time), t = answers(raw), a = { ...t, move: +t.move, home: +t.home };
    const weakName = Content.EL[c.weak];
    const all = ['cat', 'dog'].flatMap(sp => Object.entries(BREEDS[sp]).map(([key, b]) => {
      const s = sajuScore(c, b.el), life = lifeScore(b, sp, a), exact = life * .6 + s.score * .4;
      return { sp, key, score: clamp(Math.round(exact), 30, 99), life, saju: s.score, exact, tie: hash(date + time + key), line: b.line, care: b.care, why: reasons(b, sp, a, s, weakName), but: cautions(b, sp, a) };
    })).sort((x, y) => y.exact - x.exact || x.tie - y.tie);
    const mean = sp => Math.round(all.filter(x => x.sp === sp).slice(0, 3).reduce((n, x) => n + x.score, 0) / 3);
    const lean = { cat: mean('cat'), dog: mean('dog') }, gap = lean.cat - lean.dog;
    const top = all.filter(x => a.want === 'any' || x.sp === a.want).slice(0, 3);
    return { chart: c, answers: t, lean, winner: Math.abs(gap) < 4 ? 'both' : gap > 0 ? 'cat' : 'dog', top, wait: a.away === 'long' && a.move === 1, allergy: a.hair === 'allergy' };
  }
  // 사람의 일간 기운별 한마디
  const ME = ['뻗어 나가는 나무처럼 꾸준히 아끼고 키우는 힘이 있어요.', '환한 불처럼 표현이 많고 정을 듬뿍 주는 편이에요.', '너른 땅처럼 한결같이 품어 주는 편이에요.', '단단한 쇠처럼 약속과 규칙을 잘 지키는 편이에요.', '깊은 물처럼 말 없는 마음도 잘 알아채는 편이에요.'];
  return { ME, BREEDS, QS, TIMES, DEFAULTS, answers, find };
})();
