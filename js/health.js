/* 건강 체크 규칙 (순수 함수). 추천은 사주가 아니라 보호자가 답한 생활 정보로만 정합니다.
 * Health 는 고양이용, Health.dog 는 강아지용이며 쓰는 법은 같습니다. Health.of('cat'|'dog') 로 고르세요. */
window.Health = (() => {
  const isCoupang = s => { try { const u = new URL(s); return u.protocol === 'https:' && /(^|\.)coupang\.com$/.test(u.hostname); } catch { return false; } };

  const isBanner = s => /^https:\/\/[\w-]+\.coupangcdn\.com\/image\/affiliate\/banner\/[\w@.]+$/.test(s || '');
  /* 체중 기록 [{d:'YYYY-MM-DD', kg}] 날짜순. 최근 90일 최고치와 비교 */
  function weightChange(log) {
    if (log.length < 2) return null;
    const last = log[log.length - 1], from = Date.parse(last.d) - 90 * 864e5;
    const past = log.slice(0, -1).filter(w => Date.parse(w.d) >= from);
    if (!past.length) return null;
    const top = Math.max(...past.map(w => w.kg)), pct = (last.kg - top) / top * 100;
    return { pct, level: pct <= -10 ? 'vet' : pct <= -5 ? 'watch' : 'ok' };
  }

  /* D: 동물별 자료. rules(t, ctx, add, tip) 가 특성과 답변으로 챙길 것을 더한다 */
  function make(D) {
    const { RED, SIGNS, BODY, PRODUCTS, BY_SIGN, TRAITS, CARE } = D;

    /* 특성과 건강 체크 답변으로 챙길 것의 순서를 정한다. why = 사용자에게 보여 주는 이유 */
    function care(t, { months, body = '', signs = [] }) {
      const area = {}, tips = [], items = [];
      const add = (k, pt, why, ...ids) => { (area[k] ||= { k, pt: 0, why: [] }).pt += pt; area[k].why.push(why); items.push(...ids); };
      D.rules(t, { months, body, signs }, add, x => tips.push(x));
      return { areas: Object.values(area).sort((a, b) => b.pt - a.pt), tips, items: [...new Set(items)] };
    }

    /* a: {months, body, signs[], red[], vet, traits, loss} -> 결과. loss = 체중 기록에서 큰 감소가 보임 */
    function evaluate(a) {
      const lost = a.loss && a.body !== 'over';
      const red = RED.filter(r => a.red.includes(r[0]) || (lost && r[0] === 'loss'));
      if (red.length) return { level: red.some(r => r[2]) ? 'urgent' : 'vet', red, items: [], notes: [] };
      const notes = [], young = a.months < 12;
      let ids = a.signs.flatMap(s => BY_SIGN[s] || []);
      if (a.body === 'over') { ids.push(...D.diet); notes.push('체중은 급하게 줄이면 몸에 무리가 가요. 감량 계획은 병원에서 세워 주세요.'); }
      if (a.body === 'thin') notes.push('마른 편이라면 영양제보다 원인 확인이 먼저예요. 가까운 시일에 진료를 받아 보세요.');
      for (const s of a.signs) if (D.signNotes[s]) notes.push(D.signNotes[s]);
      if (a.months >= 84) notes.push('7살부터는 1년에 한두 번 건강검진을 권해요.');
      ids.push(...care(a.traits || {}, a).items);
      if (a.traits?.food === 'wet') ids = ids.filter(i => i !== D.wet);
      if (young || a.vet || a.body === 'thin') {
        if (ids.some(i => PRODUCTS[i].sup)) notes.push(young ? '한 살 전에는 성장기용 완전사료가 우선이라 영양제는 추천하지 않았어요.' : '영양제는 수의사와 상의한 뒤 고르도록 추천에서 뺐어요.');
        ids = ids.filter(i => !PRODUCTS[i].sup);
      }
      if (a.vet) ids = ids.filter(i => i !== D.wet); // 처방식과 충돌할 수 있음
      ids = [...new Set(ids)];
      const none = !ids.length;
      if (none) ids = [D.fallback];
      return { level: 'ok', red, none, notes, items: ids.slice(0, 5) };
    }

    /* 설정값은 링크 하나이거나 [[이름, 링크, 이미지, 나이?], ...]. months 를 주면 나이에 맞는 것만 남긴다 */
    function links(id, config, months) {
      const own = config.partnerLinks?.[id], age = months === undefined ? '' : months < 12 ? 'young' : 'adult';
      return (Array.isArray(own) ? own : [['', own]]).filter(([, url, , only]) => isCoupang(url) && (!only || !age || only === age))
        .map(([name, url, image]) => ({ name, url: new URL(url).href, image: isBanner(image) ? image : '' }));
    }
    function link(id, config, months) {
      const own = links(id, config, months)[0];
      if (own) return { url: own.url, partner: true };
      return { url: 'https://www.coupang.com/np/search?q=' + encodeURIComponent(PRODUCTS[id].q), partner: false };
    }
    /* 받아 둔 실제 상품(www/js/products.js, npm run products로 생성)이 있으면 그것을, 없으면 링크 하나를 준다.
     * catalog: { fetchedAt, items: { [상품id]: [{ name, image, url, rocket }] } } */
    function offers(id, config, catalog, months) {
      const list = (catalog?.items?.[id] || []).filter(p =>
        p && typeof p.name === 'string' && p.name.trim() && isCoupang(p.url) && /^products\/[\w-]+\.(jpg|jpeg|png|webp)$/.test(p.image),
      ).slice(0, 3).map(p => ({ name: p.name.trim().slice(0, 80), image: p.image, url: p.url, rocket: p.rocket === true }));
      return list.length ? { products: list, partner: true } : { products: [], links: links(id, config, months), ...link(id, config, months) };
    }
    /* 건강 체크와 상관없이 보여 주는 용품. 직접 넣은 링크나 받아 둔 상품이 있을 때만. 기능성 사료(diet)는 한 살 전과 병원 관리 중에, 주식 사료(food)는 병원 관리 중에 뺀다 */
    function extras(config, catalog, { months, vet }) {
      return D.extra.filter(id => !(PRODUCTS[id].diet && months < 12) && !((PRODUCTS[id].diet || PRODUCTS[id].food) && vet) && offers(id, config, catalog, months).partner);
    }
    return { RED, SIGNS, BODY, PRODUCTS, TRAITS, CARE, MAX_KG: D.maxKg, URGENT: D.urgent, FINAL: D.final, care, weightChange, evaluate, link, offers, extras };
  }

  const BODY = [['ok', '갈비뼈가 살짝 만져져요'], ['over', '갈비뼈를 찾기 어려워요'], ['thin', '뼈가 도드라져 보여요']];

  /* ── 고양이 ── */
  const cat = make({
    maxKg: 20, wet: 'wetfood', extra: ['scratcher', 'laundry'], fallback: 'scratcher', diet: ['feeder', 'wand'],
    urgent: '소변이 막히거나 숨쉬기 힘든 상태는 빠르게 위험해질 수 있어요. 밤이라면 24시 동물병원을 찾아 주세요.',
    final: '영양제는 한 번에 한 가지만, 표시된 급여량으로 시작하세요. 종합비타민과 타우린은 완전사료를 먹는다면 보통 따로 필요하지 않아요.',
    RED: [
      ['pee', '소변을 못 보거나 화장실만 자꾸 들락거려요', 1],
      ['breath', '입을 벌리고 숨 쉬거나 숨이 가빠요', 1],
      ['eat', '하루 가까이 거의 먹지 않아요'],
      ['vomit', '구토나 설사를 반복하거나 피가 보여요'],
      ['loss', '살이 눈에 띄게 빠졌어요'],
      ['thirst', '갑자기 물과 소변이 많이 늘었어요'],
      ['limp', '다리를 절거나 만지면 아파해요'],
    ],
    SIGNS: [
      ['coat', '털이 푸석하거나 비듬이 있어요'],
      ['hair', '헤어볼을 종종 토해요'],
      ['stool', '가끔 변이 무른 편이에요'],
      ['water', '물을 잘 안 마셔요'],
      ['stress', '낯선 소리나 변화에 예민해요'],
      ['teeth', '입 냄새나 치석이 신경 쓰여요'],
      ['jump', '예전보다 높은 곳에 덜 올라가요'],
      ['bored', '하루 놀이 시간이 10분도 안 돼요'],
    ],
    BODY,
    PRODUCTS: {
      omega3: { name: '고양이용 오메가3', sup: 1, q: '고양이 오메가3 EPA DHA', why: '피부와 털 관리에 쓰는 성분이에요.', pick: 'EPA·DHA 함량이 적힌 고양이 전용 제품. 비타민 A·D가 많은 간유는 제외하세요.', ev: '보조제 중 연구가 많은 편' },
      probiotic: { name: '고양이 유산균', sup: 1, q: '고양이 유산균', why: '변이 가끔 무를 때 시도해 보는 보조제예요.', pick: '균종과 균수를 표시한 반려묘용 제품. 변이 계속 무르면 병원이 먼저예요.', ev: '근거가 제한적' },
      joint: { name: '고양이 관절 영양제', sup: 1, q: '고양이 관절 영양제', why: '나이 든 고양이의 관절 관리에 쓰여요.', pick: '고양이용 급여량이 적힌 제품. 덜 뛰는 건 통증 신호일 수 있으니 진료 후에 시작하세요.', ev: '연구 결과가 엇갈림' },
      hairball: { name: '헤어볼 케어 간식', sup: 1, q: '고양이 헤어볼 영양제', why: '삼킨 털의 배출을 도우려고 먹여요.', pick: '표시된 양만 주고, 빗질을 함께 해 주세요.', ev: '근거가 제한적' },
      calming: { name: '고양이 페로몬 디퓨저', q: '고양이 페로몬 디퓨저', why: '먹이지 않고 환경을 편하게 만드는 방법이에요.', pick: '고양이 전용 제품만. 일반 아로마 오일은 고양이에게 위험할 수 있어요.' },
      fountain: { name: '고양이 정수기', q: '고양이 정수기', why: '흐르는 물을 좋아하는 아이의 음수량을 늘려 줘요.', pick: '세척이 쉽고 소음이 작은 제품.' },
      wetfood: { name: '고양이 습식 사료', q: '고양이 주식캔', why: '먹으면서 자연스럽게 수분을 채워요.', pick: "'완전사료' 표시가 없으면 주식 대신 간식으로만, 하루 양의 10% 안에서 주세요." },
      brush: { name: '빗질용 브러시', q: '고양이 브러쉬 빗', why: '죽은 털을 먼저 걷어 내면 삼키는 털이 줄어요.', pick: '털 길이에 맞고 끝이 둥근 제품.' },
      dental: { name: '고양이 칫솔·치약', q: '고양이 칫솔 치약', why: '치석 예방의 기본은 양치예요.', pick: '고양이 전용 치약만. 사람 치약은 쓰면 안 돼요.' },
      feeder: { name: '퍼즐 급식기', q: '고양이 퍼즐 급식기', why: '천천히 먹으면서 움직임도 늘려요.', pick: '쉬운 난이도부터 시작하고 하루 급여량은 그대로.' },
      wand: { name: '고양이 장난감', q: '고양이 낚시대 장난감', why: '짧고 자주 하는 사냥놀이에 좋아요.', pick: '삼킬 만한 작은 부품이 없는 제품. 끈이 달린 장난감은 놀이 후에 꼭 치워 두세요.' },
      steps: { name: '반려묘 계단', q: '고양이 계단 스텝', why: '높은 곳을 편하게 오르내리게 도와요.', pick: '미끄럽지 않고 폭이 넓은 제품.' },
      scratcher: { name: '스크래처', q: '고양이 스크래처', why: '긁기는 모든 고양이에게 필요한 본능이에요.', pick: '몸을 쭉 뻗을 길이에, 흔들리지 않는 제품.' },
      laundry: { name: '펫 세탁세제·섬유유연제', q: '펫 세탁세제 섬유유연제', why: '담요, 방석, 옷에 밴 털과 냄새를 관리할 때 써요.', pick: '향이 약한 제품을 정량만 쓰고 충분히 헹궈 주세요. 세제와 유연제는 아이가 핥지 못하는 곳에 두세요.' },
    },
    BY_SIGN: {
      coat: ['omega3', 'brush'], hair: ['brush', 'hairball'], stool: ['probiotic'], water: ['fountain', 'wetfood'],
      stress: ['calming'], teeth: ['dental'], jump: ['steps', 'joint'], bored: ['wand', 'feeder'],
    },
    signNotes: {
      jump: '점프가 줄어든 건 관절 통증의 신호일 수 있어요. 병원에서 먼저 확인해 주세요.',
      teeth: '이미 생긴 치석은 양치로 없어지지 않아요. 구강 검진을 함께 받아 보세요.',
    },
    /* ── 집사가 고르는 특성 ── 고르지 않은 항목은 '' (모름)이며 판단에 쓰지 않는다 */
    TRAITS: {
      sex: ['성별', { m: '남아', f: '여아' }],
      neuter: ['중성화', { yes: '했어요', no: '안 했어요' }],
      breed: ['묘종·체형', { mix: '코숏·믹스', flat: '페르시안·엑조틱(납작한 얼굴)', fold: '스코티시 폴드', short: '먼치킨(짧은 다리)', big: '메인쿤·랙돌(대형)', other: '그 밖의 묘종' }],
      hair: ['털 길이', { short: '단모', long: '장모', none: '거의 없음' }],
      food: ['주로 먹는 밥', { dry: '건사료', mix: '건식+습식', wet: '습식', raw: '생식·자가식' }],
      home: ['생활 공간', { in: '실내에서만', out: '외출도 해요' }],
      family: ['함께 사는 고양이', { one: '혼자예요', many: '둘 이상이에요' }],
      active: ['활동량', { low: '느긋해요', mid: '보통이에요', high: '우다다 많아요' }],
      mind: ['성격', { shy: '겁이 많아요', calm: '무던해요', social: '사람을 좋아해요' }],
    },
    CARE: {
      water: ['촉촉 물 체질', '물과 소변 챙기기', '물그릇을 여러 곳에 두고, 매일 소변 덩어리 수와 크기를 살펴보세요.'],
      joint: ['살금살금 관절 체질', '관절 챙기기', '미끄러운 바닥에 매트를 깔고 오르내릴 중간 발판을 놓아 주세요.'],
      weight: ['포동포동 체질', '체중 챙기기', '사료를 저울로 재고, 2주마다 같은 시간에 몸무게를 적어 보세요.'],
      coat: ['보들보들 털 체질', '털과 피부 챙기기', '짧게 자주 빗기고, 빗으면서 피부와 멍울을 함께 살펴보세요.'],
      heart: ['콩닥콩닥 체질', '숨과 심장 챙기기', '푹 잘 때 1분 호흡수를 세어 두세요. 평소보다 빨라지거나 30회를 넘으면 병원에 문의하세요.'],
      mind: ['말랑말랑 마음 체질', '스트레스 챙기기', '숨을 곳과 높은 자리를 만들고, 큰 변화는 조금씩 나눠서 해 주세요.'],
    },
    rules(t, { months, body, signs }, add, tip) {
      if (signs.includes('water')) add('water', 3, '물을 잘 안 마셔요');
      if (t.food === 'dry') add('water', 2, '건사료는 수분이 적어요', 'fountain', 'wetfood');
      if (t.sex === 'm') add('water', 2, '남아는 요도가 좁아 막히면 더 위험해요');
      if (t.breed === 'fold') add('joint', 4, '폴드는 유전적으로 관절 통증이 생기기 쉬워요', 'steps');
      if (t.breed === 'short') add('joint', 2, '다리가 짧아 높은 곳에서 부담이 커요', 'steps');
      if (signs.includes('jump')) add('joint', 3, '예전보다 덜 뛰어요');
      if (months >= 120) add('joint', 2, '열 살이 넘으면 관절염이 흔해요', 'steps');
      if (body === 'over') add('weight', 4, '갈비뼈를 찾기 어려워요');
      if (t.neuter === 'yes') add('weight', 1, '중성화 후에는 살이 붙기 쉬워요');
      if (t.active === 'low') add('weight', 1, '움직임이 적은 편이에요', 'wand', 'feeder');
      if (t.hair === 'long') add('coat', 3, '긴 털은 엉키고 삼키기 쉬워요', 'brush');
      if (t.hair === 'none') add('coat', 3, '털이 없어 피지, 추위, 햇볕에 약해요');
      if (signs.includes('coat') || signs.includes('hair')) add('coat', 2, '털이나 헤어볼 고민이 있어요');
      if (t.breed === 'flat') add('heart', 3, '코가 짧아 더위와 호흡에 약해요');
      if (t.breed === 'big') add('heart', 3, '유전성 심장병이 알려진 묘종이에요');
      if (t.mind === 'shy') add('mind', 3, '겁이 많은 성격이에요', 'calming');
      if (signs.includes('stress')) add('mind', 2, '소리나 변화에 예민해요');
      if (t.family === 'many') add('mind', 1, '여럿이 살면 자리다툼이 생길 수 있어요');

      if (t.breed === 'fold') tip('걷는 모습이 뻣뻣하거나 꼬리를 만지면 싫어하는지 병원에서 확인받으세요.');
      if (t.breed === 'flat') tip('눈가를 매일 닦아 주고, 페르시안 계열은 신장 낭종 검사를 병원에 물어보세요.');
      if (t.breed === 'big') tip('건강검진 때 심장 초음파가 필요한지 물어보세요.');
      if (t.hair === 'none') tip('피부 닦는 주기와 방법은 병원에서 상담하고, 겨울엔 따뜻한 자리를 마련해 주세요.');
      if (t.neuter === 'no') tip(t.sex === 'f' ? '중성화하지 않은 여아는 자궁과 유선 질환 위험이 있어요. 시기를 병원과 상의하세요.' : '중성화 시기와 장단점을 병원과 상의해 보세요.');
      if (t.home === 'out') tip('외출하는 아이는 예방접종, 기생충 예방, 내장칩을 꼭 챙겨 주세요.');
      if (t.family === 'many') tip('화장실은 고양이 수보다 하나 더, 밥그릇은 서로 안 보이는 곳에 두세요.');
      if (t.food === 'raw') tip('생식은 세균과 영양 불균형 위험이 있어요. 식단을 수의사와 점검해 보세요.');
      if (t.active === 'high') tip('창문 방충망과 삼킬 수 있는 끈을 한 번 더 점검해 주세요.');
    },
  });

  /* ── 강아지 ── 상품 id는 고양이와 겹치지 않게 d로 시작한다 */
  const dog = make({
    maxKg: 90, wet: '', extra: ['dstaple', 'dfood', 'dlaundry'], fallback: 'dnose', diet: ['dslow', 'dnose'],
    urgent: '숨쉬기 힘들거나, 배가 부풀며 헛구역질하거나, 독성 음식을 먹은 경우는 몇 시간 안에 위험해질 수 있어요. 밤이라면 24시 동물병원을 찾아 주세요.',
    final: '영양제는 한 번에 한 가지만, 몸무게에 맞는 급여량으로 시작하세요. 완전사료를 먹는다면 종합비타민은 보통 따로 필요하지 않아요.',
    RED: [
      ['breath', '숨이 가쁘거나 잇몸·혀 색이 파랗거나 하얘요', 1],
      ['bloat', '배가 부풀고 토하려는데 나오지 않아요', 1],
      ['toxin', '초콜릿, 포도, 자일리톨, 양파 같은 걸 먹었어요', 1],
      ['seizure', '경련을 하거나 쓰러졌어요', 1],
      ['pee', '소변을 못 보거나 피가 섞여 나와요'],
      ['vomit', '구토나 설사를 반복하거나 피가 보여요'],
      ['eat', '하루 넘게 거의 먹지 않아요'],
      ['loss', '살이 눈에 띄게 빠졌어요'],
      ['thirst', '갑자기 물과 소변이 많이 늘었어요'],
      ['limp', '다리를 들고 걷거나 만지면 아파해요'],
    ],
    SIGNS: [
      ['coat', '털이 푸석하거나 비듬, 가려움이 있어요'],
      ['tear', '눈물 자국이 진해요'],
      ['stool', '가끔 변이 무른 편이에요'],
      ['teeth', '입 냄새나 치석이 신경 쓰여요'],
      ['joint', '계단이나 소파 오르기를 망설여요'],
      ['slip', '미끄러운 바닥에서 자주 미끄러져요'],
      ['ear', '귀를 자주 긁거나 냄새가 나요'],
      ['alone', '혼자 있을 때 짖거나 물건을 망가뜨려요'],
      ['bored', '산책과 놀이가 하루 30분이 안 돼요'],
    ],
    BODY,
    PRODUCTS: {
      domega3: { name: '강아지용 오메가3', sup: 1, q: '강아지 오메가3', why: '피부와 털, 가려움 관리에 쓰는 성분이에요.', pick: 'EPA·DHA 함량과 몸무게별 급여량이 적힌 반려견 제품.', ev: '보조제 중 연구가 많은 편' },
      dprobiotic: { name: '강아지 유산균', sup: 1, q: '강아지 유산균', why: '변이 가끔 무를 때 시도해 보는 보조제예요.', pick: '균종과 균수를 표시한 반려견용 제품. 설사가 이어지면 병원이 먼저예요.', ev: '근거가 제한적' },
      djoint: { name: '강아지 관절 영양제', sup: 1, q: '강아지 관절 영양제', why: '슬개골, 고관절처럼 관절이 약한 아이들이 많이 먹어요.', pick: '글루코사민·초록입홍합 함량과 몸무게별 급여량이 적힌 제품. 절뚝이면 진료가 먼저예요.', ev: '연구 결과가 엇갈림' },
      dstaple: { name: '강아지 주식 사료', food: 1, q: '오리젠 강아지 사료', why: '매일 먹는 밥이 건강의 기본이에요.', pick: '나이에 맞는 제품을 고르고, 일주일쯤 기존 사료와 섞어 바꿔 주세요. 열량이 높은 편이면 양을 저울로 재세요.' },
      dtear: { name: '눈물 자국 세정제', q: '강아지 눈물자국 세정제', why: '눈 밑 털이 젖어 변색되는 걸 줄여요.', pick: '눈에 들어가도 자극이 적은 반려견 전용 제품. 눈곱이 노랗거나 눈을 비비면 병원이 먼저예요.' },
      ddental: { name: '강아지 칫솔·치약', q: '강아지 칫솔 치약', why: '치석 예방의 기본은 매일 양치예요.', pick: '반려견 전용 치약만. 사람 치약의 자일리톨은 강아지에게 위험해요.' },
      dchew: { name: '덴탈껌', q: '강아지 덴탈껌', why: '씹으면서 치태를 줄이는 보조 수단이에요.', pick: '티니는 2~7kg 소형견용이에요. 몸무게에 맞는 크기로, 통째로 삼키지 않게 지켜봐 주세요. 양치를 대신하진 못해요.' },
      djointmat: { name: '미끄럼 방지 매트', q: '강아지 미끄럼방지 매트', why: '미끄러운 바닥은 슬개골과 허리에 부담을 줘요.', pick: '자주 다니는 길과 소파 앞에 깔고, 세탁이 쉬운 제품.' },
      dsteps: { name: '강아지 계단·슬로프', q: '강아지 계단 슬로프', why: '소파나 침대에서 뛰어내리는 충격을 줄여요.', pick: '경사가 완만하고 미끄럽지 않은 제품. 허리가 긴 견종은 슬로프가 좋아요.' },
      dnose: { name: '노즈워크 장난감', q: '강아지 노즈워크', why: '냄새 맡기는 짧은 시간에도 머리와 마음을 지치게 해 줘요.', pick: '쉬운 단계부터, 간식은 하루 양에서 덜어서 숨겨 주세요.' },
      dslow: { name: '슬로우 식기', q: '강아지 슬로우 식기', why: '급하게 먹는 걸 막아 포만감을 늘리고 체하지 않게 해요.', pick: '입 크기에 맞는 홈 깊이, 미끄럼 방지 바닥.' },
      dbrush: { name: '슬리커 브러시', q: '강아지 슬리커 브러쉬', why: '죽은 털과 엉킴을 풀어 피부를 숨 쉬게 해요.', pick: '털 길이에 맞고 끝이 둥근 핀. 곱슬 털은 일자 빗을 함께 쓰세요.' },
      dshampoo: { name: '저자극 강아지 샴푸', q: '강아지 저자극 샴푸', why: '피부가 예민한 아이의 목욕에 써요.', pick: '반려견 전용, 향이 약한 제품. 사람 샴푸는 피부를 상하게 해요.' },
      dear: { name: '강아지 귀 세정제', q: '강아지 귀세정제', why: '귀 안을 깨끗하게 유지해요.', pick: '면봉을 깊이 넣지 말고 겉만 닦아요. 냄새, 진물, 붉은 기가 있으면 병원이 먼저예요.' },
      dfood: { name: '강아지 기능성 사료', diet: 1, q: '강아지 기능성 사료', why: '오메가3 함량을 높여 피부와 관절 관리를 돕도록 나온 사료예요.', pick: '대상 나이를 확인하고, 먹이기 전에 수의사와 상의하세요. 일주일쯤 기존 사료와 섞어 바꿔 주세요.' },
      dlaundry: { name: '펫 세탁세제·섬유유연제', q: '펫 세탁세제 섬유유연제', why: '담요, 방석, 옷에 밴 털과 냄새를 관리할 때 써요.', pick: '향이 약한 제품을 정량만 쓰고 충분히 헹궈 주세요. 세제와 유연제는 아이가 핥지 못하는 곳에 두세요.' },
    },
    BY_SIGN: {
      coat: ['domega3', 'dshampoo', 'dbrush'], tear: ['dtear'], stool: ['dprobiotic'], teeth: ['ddental', 'dchew'],
      joint: ['dsteps', 'djoint'], slip: ['djointmat'], ear: ['dear'], alone: ['dnose'], bored: ['dnose'],
    },
    signNotes: {
      joint: '오르기를 망설이는 건 관절이나 허리 통증의 신호일 수 있어요. 병원에서 먼저 확인해 주세요.',
      teeth: '이미 생긴 치석은 양치로 없어지지 않아요. 스케일링이 필요한지 구강 검진을 받아 보세요.',
      ear: '귀 냄새와 가려움은 외이염일 때가 많아요. 세정제만 쓰기 전에 진료로 원인을 확인해 주세요.',
      alone: '혼자 있을 때 힘들어한다면 외출 전 산책과 노즈워크로 기운을 빼 주고, 심하면 행동 상담을 받아 보세요.',
    },
    TRAITS: {
      sex: ['성별', { m: '남아', f: '여아' }],
      neuter: ['중성화', { yes: '했어요', no: '안 했어요' }],
      breed: ['견종·체형', { mix: '믹스', small: '소형견(말티즈·푸들·포메 등)', flat: '단두종(시츄·퍼그·불독)', long: '허리가 긴 견종(닥스훈트·웰시코기)', spitz: '진돗개·시바(이중모)', big: '대형견(리트리버 등)', other: '그 밖의 견종' }],
      hair: ['털', { short: '단모', long: '장모', curly: '곱슬(푸들·비숑)' }],
      food: ['주로 먹는 밥', { dry: '건사료', mix: '건식+습식', wet: '습식·화식', raw: '생식·자가식' }],
      walk: ['산책', { lot: '하루 두 번 이상', some: '하루 한 번', few: '거의 못 해요' }],
      family: ['함께 사는 동물', { one: '혼자예요', many: '다른 아이가 있어요' }],
      active: ['활동량', { low: '느긋해요', mid: '보통이에요', high: '에너지 넘쳐요' }],
      mind: ['성격', { shy: '겁이 많아요', calm: '무던해요', social: '사람을 좋아해요' }],
    },
    CARE: {
      joint: ['튼튼 관절 체질', '관절과 허리 챙기기', '미끄러운 바닥엔 매트를, 소파 앞엔 계단을 두고 뛰어내리는 걸 줄여 주세요.'],
      weight: ['포동포동 체질', '체중 챙기기', '사료를 저울로 재고, 간식은 하루 열량의 10% 안으로, 2주마다 몸무게를 적어 보세요.'],
      coat: ['보송보송 털 체질', '털과 피부 챙기기', '짧게 자주 빗기고, 목욕은 2~4주 간격으로 잘 말려 주세요.'],
      teeth: ['반짝 이빨 체질', '이빨 챙기기', '하루 한 번 양치가 목표예요. 처음엔 손가락으로 잇몸 만지기부터 시작하세요.'],
      breath: ['헥헥 숨 체질', '숨과 더위 챙기기', '여름엔 아침저녁 서늘할 때만 산책하고, 자는 동안 1분 호흡수를 세어 두세요.'],
      mind: ['말랑말랑 마음 체질', '마음 챙기기', '외출 전 산책과 노즈워크로 기운을 빼 주고, 혼자 있는 시간은 조금씩 늘려 주세요.'],
    },
    rules(t, { months, body, signs }, add, tip) {
      if (t.breed === 'small') { add('joint', 3, '소형견은 슬개골 탈구가 흔해요', 'djointmat'); add('teeth', 3, '작은 입에 이가 촘촘해 치석이 잘 생겨요', 'ddental'); }
      if (t.breed === 'long') add('joint', 4, '허리가 길어 디스크에 주의해야 해요', 'dsteps', 'djointmat');
      if (t.breed === 'big') add('joint', 3, '대형견은 고관절 이형성증이 알려져 있어요', 'djointmat');
      if (signs.includes('joint') || signs.includes('slip')) add('joint', 3, '오르내리거나 미끄러질 때 불편해 보여요');
      if (months >= 96) add('joint', 2, '여덟 살이 넘으면 관절이 약해지기 쉬워요');
      if (body === 'over') add('weight', 4, '갈비뼈를 찾기 어려워요', 'dslow');
      if (t.neuter === 'yes') add('weight', 1, '중성화 후에는 살이 붙기 쉬워요');
      if (t.walk === 'few') add('weight', 2, '산책이 적은 편이에요', 'dnose');
      if (t.active === 'low') add('weight', 1, '움직임이 적은 편이에요');
      if (t.hair === 'long' || t.hair === 'curly') add('coat', 3, t.hair === 'curly' ? '곱슬 털은 엉키기 쉬워 미용 주기를 지켜야 해요' : '긴 털은 엉키고 피부가 숨쉬기 어려워요', 'dbrush');
      if (t.breed === 'spitz') add('coat', 2, '이중모라 털갈이가 많아요', 'dbrush');
      if (signs.includes('coat')) add('coat', 2, '털이나 피부 고민이 있어요');
      if (signs.includes('teeth')) add('teeth', 2, '입 냄새나 치석이 보여요');
      if (t.breed === 'flat') add('breath', 4, '코가 짧아 더위와 호흡에 약해요');
      if (t.mind === 'shy') add('mind', 3, '겁이 많은 성격이에요', 'dnose');
      if (signs.includes('alone')) add('mind', 3, '혼자 있는 시간을 힘들어해요');
      if (t.active === 'high' && t.walk !== 'lot') add('mind', 2, '에너지에 비해 산책이 부족해요', 'dnose');

      if (t.breed === 'small') tip('걸을 때 한쪽 뒷다리를 들고 깡충 뛰면 슬개골을 확인받으세요.');
      if (t.breed === 'long') tip('계단 오르내리기와 두 발로 서기를 줄이고, 안을 땐 허리를 받쳐 주세요.');
      if (t.breed === 'flat') tip('눈이 튀어나와 다치기 쉬워요. 눈을 비비거나 충혈되면 바로 병원에 가세요.');
      if (t.breed === 'big') tip('밥 먹은 직후 격한 운동은 위가 꼬이는 위험이 있어요. 1시간쯤 쉬게 해 주세요.');
      if (t.neuter === 'no') tip(t.sex === 'f' ? '중성화하지 않은 여아는 자궁축농증과 유선 종양 위험이 있어요. 시기를 병원과 상의하세요.' : '중성화하지 않은 남아는 나이 들며 전립선 문제가 생기기 쉬워요. 병원과 상의해 보세요.');
      if (t.walk === 'lot' || t.walk === 'some') tip('풀숲 산책 뒤엔 진드기를 살피고, 심장사상충과 외부 기생충 예방을 매달 챙겨 주세요.');
      if (t.family === 'many') tip('밥과 간식은 따로 주고, 장난감 다툼이 있으면 각자 쉴 공간을 나눠 주세요.');
      if (t.food === 'raw') tip('생식은 세균과 영양 불균형 위험이 있어요. 식단을 수의사와 점검해 보세요.');
      tip('포도, 초콜릿, 자일리톨, 양파·마늘은 소량도 위험해요. 식탁 음식은 나눠 주지 마세요.');
    },
  });

  return { ...cat, dog, of: sp => sp === 'dog' ? dog : cat };
})();
