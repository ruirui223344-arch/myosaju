(() => {
  const { EL, EL_HANJA, EL_COLOR, COLORS } = Content;
  // 동물(고양이·강아지)마다 바뀌는 문구, 말투, 건강 규칙. 키우는 아이가 정해질 때마다 setKind()로 맞춘다
  let STEM, BODY, REL, BRANCH, SUBS, SPOTS, TOYS, MISSIONS, CARDS, MATCH, W = Reading.W.cat, H = Health;
  function setKind() {
    const sp = S?.cat.sp === 'dog' ? 'dog' : 'cat';
    ({ STEM, BODY, REL, BRANCH, SUBS, SPOTS, TOYS, MISSIONS, CARDS, MATCH } = sp === 'dog' ? { ...Content, ...Content.dog } : Content);
    W = Reading.W[sp]; H = Health.of(sp);
  }
  const { icon } = Art, CFG = window.APP_CONFIG, KEY = 'myo-saju-v1';
  const N = window.Native || { isNative: false }; // 앱 전용 기능 (www/js/native.js, npm run build로 생성)
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const pad = n => String(n).padStart(2, '0');
  const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const shift = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() + n); return d; };
  function josa(w, a, b) {
    const c = w.charCodeAt(w.length - 1) - 0xac00;
    return w + (c >= 0 && c < 11172 && c % 28 ? a : b);
  }
  const named = t => t.replaceAll('{n}을(를)', () => josa(S.cat.name, '을', '를')).replaceAll('{n}', () => S.cat.name);
  // 날짜 칸: 숫자 8자리만 치면 2022.05.14 꼴로 점을 넣고, 저장할 때는 2022-05-14로 바꾼다
  const dots = v => { const x = String(v || '').replace(/\D/g, '').slice(0, 8); return [x.slice(0, 4), x.slice(4, 6), x.slice(6)].filter(Boolean).join('.'); };
  const toIso = v => { const x = String(v || '').replace(/\D/g, ''); return x.length === 8 ? `${x.slice(0, 4)}-${x.slice(4, 6)}-${x.slice(6)}` : ''; };
  const dateInput = (id, name, v, ph) => `<input id="${id}" class="dt" name="${name}" type="text" inputmode="numeric" autocomplete="off" maxlength="10" placeholder="${ph}" value="${dots(v)}">`;
  const isDate = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && s >= '1920-01-01' && !isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);

  let S = null, tab = 'home', gameTimer = 0;

  /* ── 저장 ── */
  const num = (v, d, a = 0, b = 1e9) => Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d;
  const strs = a => Array.isArray(a) ? a.filter(x => typeof x === 'string') : [];
  // 저장본이나 백업 코드는 믿지 않고 항목마다 확인해서 다시 만든다
  // 생김새: 부위별 색(#rrggbb)과 크기 배율만 받는다
  const hex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : '';
  function normLook(l) {
    const o = {};
    // 그림 캐릭터: 색조·선명도·밝기·크기, 좌우 뒤집기, 후광 색
    for (const [k, [, a, b, d]] of Object.entries(Art.PAINT)) { const v = Number(l?.[k]); if (l?.[k] !== '' && Number.isFinite(v) && v >= a && v <= b && v !== d) o[k] = Math.round(v * 100) / 100; }
    if (l?.flip === true || l?.flip === 'on') o.flip = true;
    if (hex(l?.aura)) o.aura = hex(l.aura);
    if (hex(l?.tint)) o.tint = hex(l.tint); else delete o.tintAmt;
    return o;
  }
  function normalize(o) {
    const c = o?.cat;
    if (!c || typeof c.name !== 'string' || !c.name.trim() || !isDate(c.date)) return null;
    const now = Date.now(), f = Pet.fresh(now), p = o.pet || {}, pet = {};
    for (const k of ['full', 'joy', 'clean', 'energy']) pet[k] = num(p[k], f[k], 5, 100);
    pet.poop = num(p.poop, 0, 0, 3); pet.xp = num(p.xp, 0, 0, 1e6); pet.coins = Math.floor(num(p.coins, f.coins));
    pet.last = num(p.last, now, 0, now); pet.sleepFrom = num(p.sleepFrom, 0, 0, now); pet.sleepTo = num(p.sleepTo, 0, 0, now + 18e5);
    const own = strs(o.own).filter(k => Object.hasOwn(Art.WEAR, k)), wear = {};
    for (const s of ['hat', 'neck', 'back', 'room']) if (own.includes(o.wear?.[s]) && Art.WEAR[o.wear[s]][1] === s) wear[s] = o.wear[s];
    const d = o.day || {}, h = o.health, sp = c.sp === 'dog' ? 'dog' : 'cat', HS = Health.of(sp);
    return {
      cat: {
        name: c.name.trim().slice(0, 12), sp, fur: Object.hasOwn(Art.breeds(sp), c.fur) ? c.fur : sp === 'dog' ? 'maltese' : 'cheese', kind: c.kind === 'met' ? 'met' : 'birth',
        date: c.date, time: /^([01]\d|2[0-3]):[0-5]\d$/.test(c.time) ? c.time : '', metAge: num(c.metAge, 9, 0, 300),
      },
      butler: isDate(o.butler) ? o.butler : '', pet, own, wear,
      day: { date: isDate(d.date) ? d.date : '', done: strs(d.done), card: Content.CARDS[d.card] && Number.isInteger(d.card) ? d.card : -1, games: num(d.games, 0), seen: !!d.seen, bonus: !!d.bonus, pets: num(d.pets, 0) },
      streak: { n: num(o.streak?.n, 0), best: num(o.streak?.best, 0), last: isDate(o.streak?.last) ? o.streak.last : '' },
      cards: [...new Set((Array.isArray(o.cards) ? o.cards : []).filter(i => Number.isInteger(i) && Content.CARDS[i]))],
      look: normLook(o.look),
      mates: (Array.isArray(o.mates) ? o.mates : []).filter(m => typeof m?.name === 'string' && m.name.trim() && isDate(m.date)).slice(0, 5).map(m => ({ name: m.name.trim().slice(0, 12), sp: m.sp === 'dog' ? 'dog' : 'cat', date: m.date })),
      paid: strs(o.paid).filter(x => x.length < 80).slice(0, 30),
      traits: Object.fromEntries(Object.entries(HS.TRAITS).map(([k, [, opts]]) => [k, Object.hasOwn(opts, o.traits?.[k]) ? o.traits[k] : ''])),
      weights: (Array.isArray(o.weights) ? o.weights : []).filter(w => isDate(w?.d) && w.kg >= .1 && w.kg <= HS.MAX_KG && Number.isFinite(w.kg)).map(w => ({ d: w.d, kg: w.kg })).sort((a, b) => a.d < b.d ? -1 : 1).slice(-60),
      remind: { on: !!o.remind?.on, time: /^([01]\d|2[0-3]):[0-5]\d$/.test(o.remind?.time) ? o.remind.time : '09:00' },
      health: h ? { body: ['ok', 'over', 'thin'].includes(h.body) ? h.body : 'ok', signs: strs(h.signs), red: strs(h.red), vet: !!h.vet, at: isDate(h.at) ? h.at : ymd() } : null,
    };
  }
  // 웹은 localStorage, 앱은 OS가 지우지 않는 저장소(Preferences)에도 함께 저장한다
  function save() {
    if (!S) return;
    const v = JSON.stringify(S);
    try { localStorage.setItem(KEY, v); } catch { /* 저장이 막힌 브라우저 */ }
    N.save?.(KEY, v);
  }
  async function load() {
    let v = null;
    try { v = await N.load?.(KEY); } catch { /* 앱 저장소를 못 읽으면 아래로 */ }
    try { v ??= localStorage.getItem(KEY); } catch { /* 저장소 없음 */ }
    try { return normalize(JSON.parse(v)); } catch { return null; }
  }

  const chartOf = () => Saju.chart(S.cat.date, S.cat.time);
  const seed = () => S.cat.name + S.cat.date;
  function months() {
    const [y, m, d] = S.cat.date.split('-').map(Number), t = new Date();
    const n = (t.getFullYear() - y) * 12 + t.getMonth() + 1 - m - (t.getDate() < d ? 1 : 0);
    return Math.max(0, n) + (S.cat.kind === 'met' ? S.cat.metAge : 0);
  }

  function rollDay() {
    const t = ymd(), s = S.streak;
    if (S.day.date === t) return false;
    S.day = { date: t, done: [], card: -1, games: 0, seen: false, bonus: false, pets: 0 };
    s.n = s.last === ymd(shift(-1)) ? s.n + 1 : 1;
    s.best = Math.max(s.best, s.n); s.last = t;
    const gift = 10 + Math.min(s.n, 7) * 5;
    S.pet.coins += gift; save();
    toast(`${s.n}일째 출석! 엽전 ${gift}냥을 받았어요`);
    return true;
  }
  const missions = () => {
    const h = Saju.hash(S.day.date + 'm') % 10;
    return [0, 1, 2, 3].map(i => MISSIONS[(h + i * 3) % 10]);
  };

  /* ── 작은 도구 ── */
  let toastTimer, sayTimer;
  function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('on'), 2600); }
  function say(t) { const e = $('#say'); e.textContent = t; e.hidden = false; clearTimeout(sayTimer); sayTimer = setTimeout(() => { if ($('#say')) $('#say').hidden = true; }, 2400); }
  function modal(html) {
    const d = $('#modal'); d.innerHTML = html;
    // 첫 입력 칸 대신 제목에 초점: 휴대폰에서 창을 열자마자 키보드가 올라오지 않게
    const h = d.querySelector('h2'); if (h) { h.tabIndex = -1; h.autofocus = true; }
    if (!d.open) d.showModal(); else h?.focus();
    d.scrollTop = 0;
  }
  const closeBtn = t => `<button type="button" class="btn" data-act="close">${t}</button>`;
  const me = (mood, stage = Pet.stage(Pet.level(S.pet.xp).lv)) => Art.pet({ sp: S.cat.sp, fur: S.cat.fur, stage, mood, wear: S.wear, look: S.look });
  const bar = (label, v, color, txt) => `<div class="bar"><span>${label}</span><i><b style="width:${v}%;background:${color}"></b></i><em>${txt ?? Math.round(v)}</em></div>`;
  // 경험치는 항상 이 함수로 올린다: 레벨업 보상과 성장 알림
  function gainXp(n) {
    const a = Pet.level(S.pet.xp).lv; S.pet.xp += n;
    const b = Pet.level(S.pet.xp).lv, gift = 20 * (b - a);
    if (b > a) {
      S.pet.coins += gift;
      const st = Pet.stage(b);
      if (st > Pet.stage(a)) modal(`<div class="center"><div class="portrait">${me('happy', st)}</div><h2>${esc(josa(S.cat.name, '이', '가'))} 자랐어요</h2><p>이제 <b>${W.stages[st]}</b>예요. 축하 엽전 ${gift}냥도 받았어요.</p>${closeBtn('같이 축하하기')}</div>`);
      else toast(`레벨 ${b} 달성! 엽전 ${gift}냥을 받았어요`);
    }
    save();
  }

  /* ── 첫 화면 ── */
  function furPicker(sp, fur) {
    const B = Art.breeds(sp), K = Reading.W[sp], def = sp === 'dog' ? 'maltese' : 'cheese';
    return `<legend>${K.breedLabel}</legend>${K.breedGroups.map(g => `<p class="furg">${g}</p><div class="furs">${Object.entries(B).filter(([, f]) => f.g === g).map(([k, f]) => `<label><input type="radio" name="fur" value="${k}" ${k === (B[fur] ? fur : def) ? 'checked' : ''}><span>${Art.pet({ sp, fur: k })}${f.n}</span></label>`).join('')}</div>`).join('')}`;
  }
  function formHtml(c = {}) {
    const sp = c.sp === 'dog' ? 'dog' : 'cat';
    const ages = [[3, '6개월 미만'], [9, '6개월~1살'], [24, '1~3살'], [60, '4~6살'], [96, '7살 이상']];
    return `<form id="catForm" class="form" novalidate>
<div><label for="f-name">이름</label><input id="f-name" name="name" maxlength="12" autocomplete="off" placeholder="예: 나비" value="${esc(c.name || '')}"></div>
<fieldset><legend>누구를 모셨나요?</legend><div class="seg"><label><input type="radio" name="sp" value="cat" ${sp === 'cat' ? 'checked' : ''}><span>고양이</span></label><label><input type="radio" name="sp" value="dog" ${sp === 'dog' ? 'checked' : ''}><span>강아지</span></label></div></fieldset>
<fieldset id="furSet">${furPicker(sp, c.fur)}</fieldset>
<fieldset><legend>어떤 날짜를 아세요?</legend><div class="seg"><label><input type="radio" name="kind" value="birth" ${c.kind !== 'met' ? 'checked' : ''}><span>태어난 날</span></label><label><input type="radio" name="kind" value="met" ${c.kind === 'met' ? 'checked' : ''}><span>가족이 된 날</span></label></div></fieldset>
<div class="two"><div><label for="f-date">날짜(양력, 숫자 8자리)</label>${dateInput('f-date', 'date', c.date, '예: 20220514')}</div>
<div><label for="f-time">시각(몰라도 돼요)</label><input id="f-time" type="time" name="time" value="${c.time || ''}"></div></div>
<div id="metAge" ${c.kind === 'met' ? '' : 'hidden'}><label for="f-age">그때 나이(추정)</label><select id="f-age" name="metAge">${ages.map(([v, t]) => `<option value="${v}" ${v === (c.metAge ?? 9) ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
<p id="formErr" class="err" role="alert"></p><button class="btn big">${c.name ? '저장하기' : '사주 보고 키우기'}</button></form>`;
  }
  function renderStart(c) {
    document.body.className = 'start'; delete document.body.dataset.tab; S = null; setKind();
    $('#app').innerHTML = `<section class="hero"><h1>묘한사주</h1><p>우리 아이 사주 보고, 매일 조금씩 같이 크기</p><img class="heroArt" src="img/hero.webp" alt="밤하늘 구름 위에서 손을 맞잡은 고양이와 강아지" width="900" height="900"></section>
<section class="panel">${adHtml()}${c ? `<h2 id="raise">${Art.breeds(c.sp)[c.fur].n}, 앱에서 먼저 키워 봐요</h2><p>이름만 지어 주면 돼요. 오늘을 가족이 된 날로 넣어 두었어요.</p><button class="link" data-act="find">다른 아이 찾아보기</button>` : `<button class="finder" data-act="find"><span class="duo">${Art.pet({ sp: 'cat', fur: 'cheese', mood: 'happy' })}${Art.pet({ sp: 'dog', fur: 'maltese', mood: 'happy' })}</span><span><b>나와 맞는 아이 찾기</b>아직 반려동물이 없다면 내 사주로 알아보세요</span></button><h2>어떤 아이를 모셨나요?</h2>`}${formHtml(c)}<button class="link" data-act="sample">예시로 먼저 구경하기</button><button class="link" data-act="restore">백업 코드로 불러오기</button><p class="fine">입력한 내용은 이 기기에만 저장돼요. 사주와 운세는 재미로 봐 주세요.</p></section>`;
  }

  /* ── 나와 맞는 아이 찾기: 반려동물이 없는 사람용. 입력한 생일은 저장하지 않는다 ── */
  let found = null, findIn = {};
  function findHtml() {
    const a = Finder.answers(findIn);
    return `<h2>나와 맞는 아이 찾기</h2><p>내 사주와 생활을 함께 보고 어울리는 품종을 골라 드려요.</p><form id="findForm" class="form" novalidate>
<div class="two"><div><label for="f-me">내 생일(양력, 숫자 8자리)</label>${dateInput('f-me', 'date', findIn.date, '예: 19930821')}</div><div><label for="f-met">태어난 시간</label><select id="f-met" name="time">${Finder.TIMES.map(([v, t]) => `<option value="${v}" ${v === (findIn.time || '') ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
${Finder.QS.map(([k, q, o]) => `<fieldset><legend>${q}</legend><div class="chips">${o.map(([v, t]) => `<label><input type="radio" name="${k}" value="${v}" ${a[k] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>`).join('')}
<p id="findErr" class="err" role="alert"></p><button class="btn big">결과 보기</button></form><p class="fine">입력한 내용은 저장하지 않아요.</p><button class="link" data-act="close">닫기</button>`;
  }
  const breedName = x => Art.breeds(x.sp)[x.key].n, spName = sp => Reading.W[sp].pet;
  function foundHtml(r) {
    const c = r.chart, w = r.winner, st = Finder.ME[c.day.s >> 1];
    const pick = (x, i) => `<article class="mate"><div class="mhead"><span class="mpic">${Art.pet({ sp: x.sp, fur: x.key, mood: 'happy' })}</span><div><b>${i + 1}위 ${breedName(x)}</b><span>${spName(x.sp)}</span></div><em>${x.score}<small>점</small></em></div>
<p>${x.line}</p><ul class="tips">${x.why.map(t => `<li>${t}</li>`).join('')}</ul>${x.but.length ? `<p class="note"><b>지금 생활에서 걸리는 점</b><br>${x.but.join(' ')}</p>` : ''}<p><b>알아 두세요</b> ${x.care}</p>
${S ? '' : `<button class="btn ghost" data-act="raise" data-k="${i}">앱에서 먼저 키워 보기</button>`}</article>`;
    return `<h2>${w === 'both' ? '고양이와 강아지, 둘 다 잘 맞아요' : `${josa(spName(w), '이', '가')} 더 잘 맞아요`}</h2><div class="stats flat">${['cat', 'dog'].map(sp => bar(spName(sp), r.lean[sp], sp === 'cat' ? '#8f6ee6' : '#e8703f')).join('')}</div>
<p>태어난 날의 기운은 <b>${EL[c.day.s >> 1]}(${EL_HANJA[c.day.s >> 1]})</b>이에요. ${st} ${EL[c.weak]} 기운은 ${c.count[c.weak] ? '적은' : '비어 있는'} 편이에요.</p>
${r.wait ? '<p class="note">집을 오래 비우고 함께할 시간이 짧은 때예요. 지금 바로 데려오기보다 돌봐 줄 사람과 시간을 먼저 마련해 보세요.</p>' : ''}${r.allergy ? '<p class="note">알레르기가 전혀 없는 품종은 없어요. 데려오기 전에 여러 번 만나 보고 병원에서 검사도 받아 보세요.</p>' : ''}
${r.top.map(pick).join('')}
<h3>데려오기 전에</h3><ul class="tips"><li>10년 넘게 함께할 식구예요. 같이 사는 사람 모두와 먼저 이야기해 보세요.</li><li>밥값과 병원비를 매달 얼마나 쓸 수 있는지 적어 보세요.</li><li>같은 품종도 성격은 제각각이에요. 꼭 직접 만나 보세요.</li><li>보호소에서 가족을 기다리는 아이들도 있어요.</li></ul>
<a class="btn ghost" href="https://www.animal.go.kr/" target="_blank" rel="noopener">국가동물보호정보시스템에서 보기</a>
<p class="fine">점수에는 생활을 60%, 사주를 40% 담았어요. 사주는 재미로 봐 주세요.</p>
<button class="btn big" data-act="findShare">결과 공유하기</button><button class="link" data-act="find">다시 해 보기</button><button class="link" data-act="close">닫기</button>`;
  }

  /* ── 틀 ── */
  const TABS = [['home', '우리집', 'home'], ['today', '오늘운세', 'sun'], ['saju', '사주', 'saju'], ['health', '건강', 'heart']];
  function renderApp() {
    document.body.className = 'in';
    $('#app').innerHTML = `<header><strong>묘한사주</strong><span id="coins"></span><button class="ib" data-act="settings" aria-label="설정">${icon('gear')}</button></header>
<div class="cols"><section id="home" aria-label="${W.home}"></section><main id="view"></main></div>
<nav aria-label="메뉴">${TABS.map(([k, t, i]) => `<button data-tab="${k}">${icon(i)}${t}</button>`).join('')}</nav>`;
    renderHome(); go(tab);
  }
  function go(t) {
    tab = t; document.body.dataset.tab = t;
    document.querySelectorAll('nav button').forEach(b => b.dataset.tab === t ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    if (t === 'today' && !S.day.seen) { S.day.seen = true; gainXp(5); renderHome(); }
    renderView(); scrollTo(0, 0);
  }
  const renderView = () => { $('#view').innerHTML = { home: viewHome, today: viewToday, saju: viewSaju, health: viewHealth }[tab](); };

  function renderHome() {
    const p = S.pet, now = Date.now(), L = Pet.level(p.xp), st = Pet.stage(L.lv), asleep = Pet.sleeping(p, now), poops = Math.floor(p.poop);
    const acts = asleep ? [['wake', '깨우기', 'sun']] : [['feed', '밥', 'feed'], ['treat', `${W.treat} 15냥`, 'treat'], ['game', '놀기', 'play'], ['brush', '빗질', 'brush'], ['sleep', '낮잠', 'sleep'], ['clean', W.clean, 'clean']];
    $('#coins').textContent = `엽전 ${p.coins}냥`;
    $('#home').innerHTML = `<div class="room">${Art.room(S.wear.room, new Date().getHours())}<p id="say" role="status" hidden></p>
<button class="petBtn" data-act="pet" aria-label="${esc(S.cat.name)} 쓰다듬기">${me(Pet.mood(p, now), st)}</button>${poops ? `<div class="poops">${Art.poop.repeat(poops)}</div>` : ''}
<div class="tag"><b>${esc(S.cat.name)}</b><span>Lv.${L.lv} ${W.stages[st]}</span><i><b style="width:${L.have / L.need * 100}%"></b></i></div></div>
<div class="stats">${bar('포만감', p.full, '#f2c26b')}${bar('행복', p.joy, '#f08c8c')}${bar('깔끔함', p.clean, '#6fbfc4')}${bar('기력', p.energy, '#8cc78c')}</div>
<div class="acts">${acts.map(([a, t, i]) => `<button data-act="${a}">${icon(i)}${t}</button>`).join('')}</div>${asleep ? `<p class="fine center">${Math.ceil((p.sleepTo - now) / 6e4)}분 뒤에 개운하게 일어나요.</p>` : ''}`;
  }

  /* ── 우리집 ── */
  function viewHome() {
    const ms = missions(), done = ms.filter(m => S.day.done.includes(m[0])).length, L = Pet.level(S.pet.xp), next = Pet.STAGES.find(s => s[0] > L.lv);
    const item = ([k, w]) => {
      const own = S.own.includes(k), on = S.wear[w[1]] === k;
      const pic = Art.item(k);
      return `<button data-act="wear" data-k="${k}" aria-pressed="${on}"><span class="pic">${pic}</span>${w[0]}<b>${on ? '쓰는 중' : own ? '쓰기' : w[2] + '냥'}</b></button>`;
    };
    return `<section class="panel"><div class="row"><h2>오늘의 ${W.owner} 미션</h2><b>${done} / 4</b></div><p>실제 우리 ${W.pet}에게 해 주고 표시하세요. 하나에 엽전 10냥, 모두 하면 30냥을 더 드려요.</p>
<ul class="checks">${ms.map(([k, t]) => `<li><button data-act="mission" data-k="${k}" aria-pressed="${S.day.done.includes(k)}"><span>${icon('check')}</span>${t}</button></li>`).join('')}</ul></section>
<section class="panel yellow"><div class="row"><h2>${S.streak.n}일째 함께</h2><span>최고 ${S.streak.best}일</span></div><div class="week">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${i <= S.streak.n ? 'on' : ''}">${i < 7 ? i + '일' : '7일+'}<b>${10 + i * 5}냥</b></span>`).join('')}</div><p>${next ? `다음 성장은 레벨 ${next[0]}, <b>${W.stages[Pet.STAGES.indexOf(next)]}</b>예요.` : `가장 높은 단계인 ${josa(W.stages[4], '이', '가')} 되었어요.`}</p></section>
<section class="panel"><div class="row"><h2>꾸미기</h2><button class="ib2" data-act="look">생김새 바꾸기</button></div><p>눈, 귀, 꼬리 색과 크기는 무료로 바꿀 수 있어요.</p><div class="shop">${Object.entries(Art.WEAR).map(item).join('')}</div></section>`;
  }

  /* ── 오늘운세 ── */
  function viewToday() {
    const c = chartOf(), f = Saju.daily(c, ymd(), seed()), R = REL[f.rel], d = new Date(), col = COLORS[f.r('c') % 6], card = S.day.card;
    const week = [0, 1, 2, 3, 4, 5, 6].map(i => { const x = shift(i); return [x, Saju.daily(c, ymd(x), seed()).score]; });
    const paw = '<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="39" rx="13" ry="10"/><circle cx="13" cy="27" r="5"/><circle cx="24" cy="18" r="5.5"/><circle cx="36" cy="18" r="5.5"/><circle cx="47" cy="27" r="5"/></svg>';
    return `<section class="panel red"><p>${d.getMonth() + 1}월 ${d.getDate()}일 ${f.t.ko}일(${f.t.hanja})</p><div class="score"><h1>${R[0]}</h1><b>${f.score}<small>점</small></b></div>
<p class="lead">${esc(named(R[1][f.r('t') % 4]))} ${BRANCH[f.t.b]}</p>${f.hap ? '<p class="note">일진과 짝을 이루는 날이에요. 새 친구나 새 물건을 만나기 좋아요.</p>' : ''}${f.chung ? '<p class="note">일진과 부딪히는 날이에요. 가구 옮기기처럼 큰 변화는 내일로 미뤄요.</p>' : ''}</section>
<section class="panel"><h2>${esc(S.cat.name)}의 기운</h2><div class="stats flat">${f.sub.map((v, i) => bar(SUBS[i], v, ['#f2c26b', '#f08c8c', '#6fbfc4', '#8aa6e0'][i])).join('')}</div>
<dl class="lucky"><div><dt>행운의 색</dt><dd><i style="background:${col[1]}"></i>${col[0]}</dd></div><div><dt>명당</dt><dd>${SPOTS[f.r('p') % 8]}</dd></div><div><dt>행운템</dt><dd>${TOYS[f.r('y') % 8]}</dd></div></dl><button class="btn ghost" data-act="share">오늘 운세 공유하기</button></section>
<section class="panel yellow"><h2>오늘의 ${W.talisman}</h2>${card < 0
        ? `<p>마음이 가는 한 장을 고르세요. 하루에 한 번만 뽑을 수 있어요.</p><div class="cards">${[0, 1, 2].map(i => `<button class="talis back" data-act="card" data-k="${i}" aria-label="${i + 1}번째 부적 뽑기">${paw}</button>`).join('')}</div>`
        : `<div class="drawn"><div class="talis"><b>${CARDS[card][0]}</b><span>${CARDS[card][1]}</span></div><p class="lead">${CARDS[card][2]}</p></div>`}
<h3>부적첩 ${S.cards.length} / 12</h3><div class="album">${CARDS.map((x, i) => S.cards.includes(i) ? `<span class="on">${x[0]}</span>` : '<span>?</span>').join('')}</div></section>
<section class="panel"><h2>앞으로 7일</h2><div class="days">${week.map(([x, v], i) => `<div class="${i ? '' : 'now'}"><b>${v}</b><i style="height:${v * 1.1}px"></i><span>${i ? '일월화수목금토'[x.getDay()] : '오늘'}</span></div>`).join('')}</div></section>`;
  }

  /* ── 사주 ── */
  const paidKey = () => `saju_detail:${S.cat.sp}:${S.cat.date}:${S.cat.time}`;
  function viewSaju() {
    const c = chartOf(), sp = S.cat.sp, st = STEM[c.day.s], more = Reading.STEM_MORE[sp][c.day.s], total = c.count.reduce((a, b) => a + b);
    const m = S.butler ? Saju.match(c, Saju.chart(S.butler, '')) : null, Y = new Date().getFullYear(), yr = Reading.year(c, Y), ani = Reading.DAY_ANIMAL[c.day.b];
    const cell = (p, i) => p ? `<td style="background:${EL_COLOR[p.el[i]]}"><b>${p.hanja[i]}</b>${p.ko[i]} ${EL[p.el[i]]}</td>` : '<td style="background:#7a6b63"><b>?</b>모름</td>';
    const cols = [c.hour, c.day, c.month, c.year], o = W.owner, nm = S.cat.name;
    const fill = ['초록빛 장난감과 새 놀이로', '햇볕 드는 창가로', '흙빛 담요와 규칙적인 밥시간으로', '방울 소리와 하얀 쿠션으로', '졸졸 흐르는 물과 조용한 구석으로'][c.weak];
    const mates = S.mates.map((x, i) => [i, x, Reading.mate({ name: nm, sp, chart: c }, { name: x.name, sp: x.sp, chart: Saju.chart(x.date, '') })]);
    const tipsShown = new Set();
    const mateHtml = ([i, x, r]) => {
      const key = [sp, x.sp].sort().join('-'), tips = tipsShown.has(key) ? '' : (tipsShown.add(key), `<details class="mtips"><summary>${{ 'cat-cat': '고양이끼리', 'cat-dog': '고양이와 강아지', 'dog-dog': '강아지끼리' }[key]} 합사 준비 팁</summary><ul class="tips">${r.tips.map(t => `<li>${t}</li>`).join('')}</ul></details>`);
      return `<article class="mate"><div class="mhead"><span class="mpic">${Art.pet({ sp: x.sp, fur: x.sp === 'dog' ? 'dmix' : 'cheese', mood: 'happy' })}</span><div><b>${esc(x.name)}</b><span>${x.sp === 'dog' ? '강아지' : '고양이'} · ${x.date.replaceAll('-', '. ')}</span></div><em>${r.score}<small>점</small></em></div>
<h3>${esc(r.title)}</h3><p>${esc(r.text)}</p>${r.notes.map(n => `<p class="note">${esc(n)}</p>`).join('')}${tips}<button class="link" data-act="mateDel" data-k="${i}">${esc(x.name)} 지우기</button></article>`;
    };
    const d = Reading.detail(c, Y, seed()), open = S.paid.includes(paidKey());
    const monthLi = x => `<li><b>${x.m}월</b><span class="ms" style="--v:${x.score}%">${x.score}</span><p>${x.text}</p></li>`;
    const full = `<h3>${Y}년 달마다 운세</h3><ol class="months">${d.months.map(monthLi).join('')}</ol>
<h3>평생 흐름</h3><dl class="life">${['어릴 때', '한창때', '나이 들어'].map((t, i) => `<div><dt>${t}</dt><dd>${d.life[i]}</dd></div>`).join('')}</dl>
<h3>조심할 계절 · ${d.season[0]}</h3><p>${d.season[1]}</p><h3>부족한 기운 채우기</h3><p>${d.weak}</p>
<h3>행운 처방</h3><dl class="lucky"><div><dt>행운의 색</dt><dd>${d.lucky[0]}</dd></div><div><dt>행운의 숫자</dt><dd>${d.lucky[1]}</dd></div><div><dt>좋은 방향</dt><dd>${d.lucky[2]}</dd></div><div><dt>행운템</dt><dd>${d.lucky[3]}</dd></div></dl>`;
    // 잠긴 상태에서는 실제 풀이 대신 자리만 흐리게 보여 준다
    const locked = `<h3>${Y}년 달마다 운세</h3><ol class="months">${d.months.slice(0, 2).map(monthLi).join('')}</ol><div class="lock" aria-hidden="true"><ol class="months">${[3, 4, 5].map(n => `<li><b>${n}월</b><span class="ms" style="--v:70%">··</span><p>이달의 흐름과 챙겨 줄 일을 자세히 풀어 드려요. 기운이 오르는 때와 조심할 때를 함께 알려 드려요.</p></li>`).join('')}</ol><p>평생 흐름 · 조심할 계절 · 부족한 기운 채우기 · 행운 처방</p></div>
<ul class="tips"><li>12달 운세와 달마다 챙길 일</li><li>어릴 때부터 나이 들어서까지 평생 흐름</li><li>조심할 계절과 부족한 기운 채우는 법</li><li>행운의 색, 숫자, 방향, 물건</li></ul>
<button class="btn big pay" data-act="buy">자세한 풀이 보기 · ${CFG.pay.price}</button><p class="fine center">한 번 결제하면 ${esc(nm)}의 자세한 풀이를 계속 볼 수 있어요.</p>`;
    return `<section class="panel yellow"><p>${S.cat.kind === 'met' ? '가족이 된 날' : '태어난 날'} ${S.cat.date.replaceAll('-', '. ')}</p><h1>${st[0]}</h1><p class="lead">${st[1]}</p>
<table class="pillars"><thead><tr><th>시주</th><th>일주</th><th>월주</th><th>연주</th></tr></thead><tbody><tr>${cols.map(p => cell(p, 0)).join('')}</tr><tr>${cols.map(p => cell(p, 1)).join('')}</tr></tbody></table></section>
<section class="panel"><h2>${esc(nm)}의 성격</h2><dl class="trait"><div><dt>잘하는 것</dt><dd>${more[0]}</dd></div><div><dt>챙겨 줄 것</dt><dd>${more[1]}</dd></div><div><dt>좋아하는 것</dt><dd>${more[2]}</dd></div></dl>
<p class="note">태어난 날의 지지는 <b>${c.day.ko[1]}(${ani[0]})</b>예요. ${ani[1]}</p></section>
<section class="panel"><h2>오행 균형</h2><div class="stats flat">${c.count.map((n, i) => bar(`${EL_HANJA[i]} ${EL[i]}`, n / total * 100, EL_COLOR[i], n + '개')).join('')}</div>
<p>${EL[c.strong]} 기운이 가장 뚜렷하고, ${EL[c.weak]} 기운은 ${c.count[c.weak] ? '적은' : '비어 있는'} 편이에요. ${fill} 살짝 채워 주세요.</p>
<h3>많은 기운 · ${EL[c.strong]}</h3><p>${Reading.EL_MORE[c.strong][0]}</p><h3>적은 기운 · ${EL[c.weak]}</h3><p>${Reading.EL_MORE[c.weak][1]}</p></section>
<section class="panel yellow"><p>${Y}년 ${yr.pillar.ko}년(${yr.pillar.hanja})</p><h2>${yr.title}</h2><p class="lead">${Reading.fill(yr.text, { o, n: nm })}</p>${yr.hap ? '<p class="note">올해의 기운과 짝을 이뤄 좋은 인연이 찾아와요.</p>' : ''}${yr.chung ? '<p class="note">올해의 기운과 부딪혀요. 이사나 큰 변화는 천천히, 건강검진은 꼭 챙겨 주세요.</p>' : ''}</section>
<section class="panel red"><h2>${o}와의 궁합</h2>${m ? `<div class="score"><h3>${MATCH[m.rel][0]}</h3><b>${m.score}<small>점</small></b></div><p class="lead">${esc(named(MATCH[m.rel][1]))}</p>${m.fill ? `<p class="note">${esc(nm)}에게 적은 ${EL[c.weak]} 기운을 ${o}가 넉넉히 가지고 있어요.</p>` : ''}${m.hap ? '<p class="note">두 일지가 짝을 이루는 인연이에요.</p>' : ''}${m.chung ? '<p class="note">서로 속도가 달라요. 다가오길 기다려 주는 게 비결이에요.</p>' : ''}` : `<p>${o}의 생일을 넣으면 둘의 일주로 궁합을 봐요.</p>`}
<form id="butlerForm" class="inline"><label for="f-butler">${o} 생일(양력)</label>${dateInput('f-butler', 'd', S.butler, '예: 19930821')}<button class="btn">${m ? '다시 보기' : '궁합 보기'}</button></form></section>
<section class="panel" id="mates"><h2>합사 궁합</h2><p>함께 사는 아이나 새로 데려올 아이의 생일을 넣으면 ${esc(josa(nm, '과', '와'))} 잘 지낼지 봐 드려요. 고양이, 강아지 모두 돼요.</p>${mates.map(mateHtml).join('')}
${S.mates.length < 5 ? `<form id="mateForm" class="form"><div class="seg"><label><input type="radio" name="sp" value="cat" ${sp === 'cat' ? 'checked' : ''}><span>고양이</span></label><label><input type="radio" name="sp" value="dog" ${sp === 'dog' ? 'checked' : ''}><span>강아지</span></label></div>
<div class="two"><div><label for="f-mname">이름</label><input id="f-mname" name="name" maxlength="12" autocomplete="off" placeholder="예: 코코"></div><div><label for="f-mdate">생일(숫자 8자리)</label>${dateInput('f-mdate', 'date', '', '예: 20210301')}</div></div>
<p id="mateErr" class="err" role="alert"></p><button class="btn">합사 궁합 보기</button></form>` : ''}</section>
<section class="panel yellow"><h2>나와 맞는 아이 찾기</h2><p>아직 반려동물이 없는 가족이나 친구의 생일로 어울리는 고양이와 강아지를 찾아보세요.</p><button class="btn" data-act="find">찾아보기</button></section>
<section class="panel paid" id="detail"><h2>자세한 풀이</h2>${open ? full : locked}</section>
<section class="panel"><p class="fine">연주는 입춘, 월주는 절기를 기준으로 계산해요. ${S.cat.time ? '' : '시각을 몰라 시주는 빼고 풀이했어요. '}절기가 바뀌는 날에 태어났다면 시각에 따라 달라질 수 있어요. 사주 풀이는 재미로 봐 주세요.</p></section>`;
  }

  /* ── 건강 ── */
  function traitForm() {
    const t = S.traits, n = Object.values(t).filter(Boolean).length;
    return `<section class="panel"><details ${n ? '' : 'open'}><summary><h2>${W.owner}가 아는 특성</h2><span>${n ? `${n}개 골랐어요 · 고치기` : '아는 것만 골라 주세요'}</span></summary>
<form id="traitForm" class="form">${Object.entries(H.TRAITS).map(([k, [label, opts]]) => `<fieldset><legend>${label}</legend><div class="chips">${Object.entries({ ...opts, '': '모름' }).map(([v, x]) => `<label><input type="radio" name="${k}" value="${v}" ${v === t[k] ? 'checked' : ''}><span>${x}</span></label>`).join('')}</div></fieldset>`).join('')}
<button class="btn big">특성 저장하기</button></form></details></section>`;
  }
  function careHtml(c) {
    if (!c.areas.length && !c.tips.length) return '';
    const top = c.areas[0];
    return `<section class="panel red" id="care"><p>${W.owner}가 고른 정보로 본 생활 체질</p><h1>${top ? H.CARE[top.k][0] : '무던무던 체질'}</h1>
${c.areas.length ? `<ol class="care">${c.areas.slice(0, 3).map(a => `<li><h3>${H.CARE[a.k][1]}</h3><p>${a.why.join(' · ')}</p><p>${H.CARE[a.k][2]}</p></li>`).join('')}</ol>` : ''}
${c.tips.length ? `<h3>함께 알아 두세요</h3><ul class="tips">${c.tips.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</section>`;
  }
  function weightHtml() {
    const w = S.weights, last = w[w.length - 1], c = H.weightChange(w);
    const msg = !c ? '' : c.level === 'vet' ? '석 달 안에 10% 넘게 줄었어요. 일부러 감량한 게 아니라면 빨리 병원에 가 보세요.' : c.level === 'watch' ? '석 달 안에 5% 넘게 줄었어요. 며칠 안에 다시 재 보고, 계속 줄면 병원에 문의하세요.' : '';
    const recent = w.slice(-6), max = Math.max(...recent.map(x => x.kg));
    return `<section class="panel yellow"><div class="row"><h2>체중 기록</h2>${last ? `<b>${last.kg}kg</b>` : ''}</div>${w.length ? `<div class="days weights">${recent.map((x, i) => `<div class="${i === recent.length - 1 ? 'now' : ''}"><b>${x.kg}</b><i style="height:${x.kg / max * 70}px"></i><span>${x.d.slice(5).replace('-', '/')}</span></div>`).join('')}</div>` : `<p>${W.owner}가 안고 잰 무게에서 ${W.owner} 몸무게를 빼면 돼요.</p>`}${msg ? `<p class="note">${msg}</p>` : ''}
<form id="weightForm" class="inline"><label for="f-kg">오늘 몸무게(kg)</label><input id="f-kg" name="kg" type="number" inputmode="decimal" step="0.01" min="0.1" max="${H.MAX_KG}" required placeholder="예: ${S.cat.sp === 'dog' ? 6.5 : 4.2}"><button class="btn">기록하기</button></form></section>`;
  }
  function viewHealth() {
    const b = BODY[chartOf().strong], h = S.health, mo = months(), age = mo < 12 ? `${mo}개월` : `${Math.floor(mo / 12)}살`;
    const box = (n, list, sel) => list.map(([k, t]) => `<label class="pick"><input type="checkbox" name="${n}" value="${k}" ${sel?.includes(k) ? 'checked' : ''}><span>${t}</span></label>`).join('');
    const life = H.care(S.traits, { months: mo, body: h?.body, signs: h?.signs }), loss = H.weightChange(S.weights)?.level === 'vet';
    const r = h && H.evaluate({ ...h, months: mo, traits: S.traits, loss });
    return `<section class="panel yellow"><p>사주로 본 재미 체질</p><h1>${b[0]}</h1><p class="lead">${b[1]}</p><ul class="tips">${b[2].map(t => `<li>${t}</li>`).join('')}</ul></section>
${weightHtml()}${careHtml(life)}${traitForm()}
${r ? resultHtml(r, h) : ''}
<section class="panel"><h2>${h ? '건강 체크 다시 하기' : '1분 건강 체크'}</h2><p>추천은 사주가 아니라 고른 특성과 여기 답한 내용으로만 정해요. 나이는 ${age}${S.cat.kind === 'met' ? '쯤으' : ''}로 볼게요.</p>
<form id="healthForm" class="form"><fieldset><legend>옆구리를 만져 보면</legend>${H.BODY.map(([k, t]) => `<label class="pick"><input type="radio" name="body" value="${k}" ${k === (h?.body || 'ok') ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
<fieldset><legend>요즘 이런 점이 있나요?</legend>${box('signs', H.SIGNS, h?.signs)}</fieldset>
<fieldset><legend>혹시 이런 증상이 있나요?</legend>${box('red', H.RED, h?.red)}</fieldset>
<fieldset><legend>병원 정보</legend><label class="pick"><input type="checkbox" name="vet" ${h?.vet ? 'checked' : ''}><span>지병이 있거나, 약·처방식을 먹거나, 임신·수유 중이에요</span></label></fieldset>
<button class="btn big">결과 보기</button></form><p class="fine">이 체크는 진단이 아니에요. 걱정되는 증상이 있으면 동물병원에 문의하세요. 사람용 영양제와 약은 ${W.pet}에게 주지 마세요.</p></section>
${r && r.level !== 'ok' ? '' : extraHtml(h, r?.items)}<section class="panel adTop">${adHtml()}</section>`;
  }
  // 쿠팡 파트너스 대가성 문구: 첫 화면, 추천 상품 바로 위, 건강 탭 맨 아래에 항상 보인다
  const adHtml = () => `<p class="ad">${esc(CFG.disclosure)}</p>`;
  const card = p => `<a class="prod" href="${esc(p.url)}" target="_blank" rel="sponsored noopener"><span class="ph"><img src="${esc(p.image)}" alt="" loading="lazy" decoding="async">${p.rocket ? '<b class="rocket">로켓배송</b>' : ''}</span><span class="pn">${esc(p.name)}</span><span class="go">쿠팡에서 보기</span></a>`;
  // 상품 사진이 없으면 종류를 나타낸 그림을 쓴다
  const drawn = (id, p, x, i, partner) => x.image ? `<a class="prod banner" href="${esc(x.url)}" target="_blank" rel="sponsored noopener" referrerpolicy="unsafe-url"><img src="${esc(x.image)}" data-goods="${id}" data-i="${i}" width="120" height="240" alt="쿠팡에서 보기" loading="lazy" decoding="async"><span class="pn">${esc(x.name)}</span></a>` : `<a class="prod" href="${esc(x.url)}" target="_blank" rel="noopener ${partner ? 'sponsored' : 'nofollow'}"><span class="ph">${Goods.draw(id, x.name, i)}</span><span class="pn">${esc(x.name || p.name)}</span><span class="go">쿠팡에서 보기</span></a>`;
  const goodsHtml = ([p, l, id]) => `<article><h3>${p.name}</h3><p>${p.why}</p><p><b>고르는 법</b> ${p.pick}</p>${p.ev ? `<p><b>근거 수준</b> ${p.ev}</p>` : ''}<div class="shelf">${l.products.length ? l.products.map(card).join('') : (l.links.length ? l.links : [{ name: '', url: l.url }]).map((x, i) => drawn(id, p, x, i, l.partner)).join('')}</div></article>`;
  const DRAWN = '<p class="fine">사진이 없는 상품은 종류를 나타낸 그림으로 보여 드려요. 옵션, 가격, 재고는 쿠팡에서 확인하세요.</p>';
  // 오프라인 등으로 쿠팡 이미지를 못 받으면 그림으로 바꾼다
  document.addEventListener('error', e => {
    const im = e.target;
    if (im.dataset?.goods) im.outerHTML = `<span class="ph">${Goods.draw(im.dataset.goods, '', +im.dataset.i)}</span>`;
  }, true);
  function extraHtml(h, used = []) {
    const cat = window.PRODUCT_CATALOG, mo = months(), ids = H.extras(CFG, cat, { months: mo, vet: h?.vet }).filter(i => !used.includes(i));
    return ids.length ? `<section class="panel" id="extra"><h2>함께 쓰는 용품</h2><p class="fine">건강 체크 결과와 상관없이 골라 둔 용품이에요.</p>${adHtml()}<div class="goods">${ids.map(i => goodsHtml([H.PRODUCTS[i], H.offers(i, CFG, cat, mo), i])).join('')}</div>${DRAWN}</section>` : '';
  }
  function resultHtml(r, h) {
    if (r.level !== 'ok') {
      const u = r.level === 'urgent';
      return `<section class="panel red" id="result"><h2>${u ? '지금 바로 동물병원에 연락하세요' : '영양제보다 진료가 먼저예요'}</h2><ul class="tips">${r.red.map(x => `<li>${x[1]}</li>`).join('')}</ul><p>${u ? H.URGENT : '되도록 오늘이나 내일 안에 진료를 받아 주세요. 언제부터 그랬는지 적어 가면 도움이 돼요.'}</p><p>그래서 상품 추천은 보여 드리지 않았어요.</p></section>`;
    }
    const cat = window.PRODUCT_CATALOG, goods = r.items.map(i => [H.PRODUCTS[i], H.offers(i, CFG, cat, months()), i]);
    const shown = goods.some(g => g[1].products.length), drew = goods.some(g => !g[1].products.length);
    return `<section class="panel" id="result"><h2>${r.none ? '지금은 영양제가 꼭 필요하지 않아요' : `${esc(S.cat.name)}에게 맞춘 추천`}</h2><p class="fine">${h.at.replaceAll('-', '. ')} 체크 기준</p>${r.none ? '<p>완전사료를 잘 먹고 있다면 그대로 충분해요. 대신 생활용품 하나만 골라 봤어요.</p>' : ''}${r.notes.map(n => `<p class="note">${n}</p>`).join('')}
${adHtml()}
<div class="goods">${goods.map(goodsHtml).join('')}</div>
${shown ? `<p class="fine">가격, 재고, 배송은 쿠팡에서 확인하세요.${cat.fetchedAt ? ` 상품 목록은 ${esc(cat.fetchedAt.replaceAll('-', '. '))} 기준이에요.` : ''}</p>` : ''}
${drew ? DRAWN : ''}<p class="fine">${H.FINAL}</p></section>`;
  }

  /* ── 놀이 ── */
  function startGame() {
    if (S.pet.energy < 20) return say(W.say.tired);
    S.pet.energy -= 10; save();
    let score = 0, left = 20, at = -1, step = 0;
    modal(`<div class="center"><h2>${W.game}</h2><p id="gInfo"></p><div class="holes">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<button data-hole aria-label="${i}번 구멍"></button>`).join('')}</div><button class="link" data-act="close">그만하기</button></div>`);
    const holes = [...document.querySelectorAll('[data-hole]')], info = $('#gInfo');
    const show = () => { info.textContent = `남은 시간 ${Math.ceil(left)}초, 잡은 ${W.catchWhat} ${score}${W.catchUnit}`; };
    const move = () => { if (at >= 0) holes[at].innerHTML = ''; let n; do n = Math.floor(Math.random() * 9); while (n === at); at = n; step = 0; holes[n].innerHTML = S.cat.sp === 'dog' ? Art.ball : Art.toy; };
    const hit = i => { if (i === at && left > 0) { score++; move(); show(); } };
    holes.forEach((h, i) => {
      h.onpointerdown = () => hit(i);
      h.onkeydown = e => { if (!e.repeat && (e.key === 'Enter' || e.key === ' ')) hit(i); };
    });
    move(); show();
    clearInterval(gameTimer);
    gameTimer = setInterval(() => {
      left -= .1; step += .1;
      if (step > Math.max(.55, .95 - score * .015)) move();
      show();
      if (left > 0) return;
      clearInterval(gameTimer);
      const paid = S.day.games < 3, coin = paid ? Math.min(20, score) : 0;
      S.day.games++; S.pet.joy = Math.min(100, S.pet.joy + 10 + score); S.pet.coins += coin;
      modal(`<div class="center"><div class="portrait">${me('happy')}</div><h2>${score}${W.catchUnit} 잡았어요</h2><p>${paid ? `엽전 ${coin}냥을 받았어요.` : '오늘 엽전은 다 받았어요. 행복은 계속 올라가요.'}</p>${closeBtn('돌아가기')}</div>`);
      gainXp(paid ? 8 : 0); renderHome();
    }, 100);
  }

  const copy = async (text, ok) => {
    try { await navigator.clipboard.writeText(text); toast(ok); }
    catch { modal(`<h2>길게 눌러 복사하세요</h2><textarea id="copyText" readonly rows="7">${esc(text)}</textarea>${closeBtn('닫기')}`); }
  };
  const siteUrl = () => location.protocol === 'https:' && window.top === window ? location.href.split('#')[0] : '';
  async function sendText(text, ok) {
    const url = siteUrl();
    if (N.isNative) try { await N.share(CFG.siteUrl ? `${text}\n${CFG.siteUrl}` : text); return; } catch (e) { if (/cancel/i.test(e.message)) return; }
    if (navigator.share) try { await navigator.share(url ? { text, url } : { text }); return; } catch (e) { if (e.name === 'AbortError') return; }
    copy(text + (url && '\n' + url), ok);
  }
  function share() {
    const f = Saju.daily(chartOf(), ymd(), seed()), R = REL[f.rel];
    const text = `[묘한사주] ${S.cat.name}의 오늘은 '${R[0]}' ${f.score}점!\n${named(R[1][f.r('t') % 4])}`;
    return sendText(text, '운세를 복사했어요');
  }

  /* ── 생김새 바꾸기 ── */
  const lookCat = l => Art.pet({ sp: S.cat.sp, fur: S.cat.fur, stage: Pet.stage(Pet.level(S.pet.xp).lv), mood: 'calm', wear: S.wear, look: l });
  function lookHtml(l) {
    const sw = ([k, [t, list]]) => {
      const own = l[k] && !list.includes(l[k]);
      return `<fieldset><legend>${t}</legend><div class="sws"><label class="sw def"><input type="radio" name="${k}" value="" ${l[k] ? '' : 'checked'}><span>${k === 'aura' ? '없음' : '원래 색'}</span></label>${list.map(c => `<label class="sw"><input type="radio" name="${k}" value="${c}" ${l[k] === c ? 'checked' : ''} aria-label="${t} ${c}"><span style="background:${c}"></span></label>`).join('')}<label class="sw cus"><input type="radio" name="${k}" value="${own ? l[k] : '#ffffff'}" data-cus ${own ? 'checked' : ''} aria-label="${t} 직접 고른 색"><span${own ? ` style="background:${l[k]}"` : ''}></span><input type="color" data-for="${k}" value="${own ? l[k] : '#ffffff'}" aria-label="${t} 직접 고르기"></label></div></fieldset>`;
    };
    const rng = ([k, [t, a, b]]) => `<label class="rng">${t}<input type="range" name="${k}" min="${a}" max="${b}" step=".05" value="${l[k] || 1}"><output>${Math.round((l[k] || 1) * 100)}%</output></label>`;
    const fmt = (k, v) => k === 'hue' ? `${Math.round(v)}°` : Math.round(v * 100) + '%';
    const prng = ([k, [t, a, b, d, st]]) => `<label class="rng">${t}<input type="range" name="${k}" min="${a}" max="${b}" step="${st}" value="${l[k] ?? d}"><output>${fmt(k, l[k] ?? d)}</output></label>`;
    const paint = `<fieldset><legend>색 분위기</legend><div class="tones">${Art.TONES.map((x, i) => `<button type="button" class="tone" data-act="tone" data-k="${i}">${x[0]}</button>`).join('')}</div></fieldset>${sw(['tint', ['털 색', Art.TINT]])}${Object.entries(Art.PAINT).map(prng).join('')}
<label class="pick"><input type="checkbox" name="flip" ${l.flip ? 'checked' : ''}><span>좌우 뒤집기</span></label>${sw(['aura', ['후광', Art.AURA]])}`;
    return `<h2>생김새 바꾸기</h2><form id="lookForm" class="form"><div class="lookPrev" id="lookPrev">${lookCat(l)}</div>${paint}
<div class="row"><button type="button" class="btn ghost" data-act="lookReset">처음 모습으로</button><button class="btn">저장하기</button></div><button type="button" class="link" data-act="close">그만두기</button></form>`;
  }
  // 지금 보이는 칸의 값만 바꾸고, 다른 스타일에서 저장해 둔 값은 그대로 둔다
  const readLook = f => normLook({ ...S.look, ...Object.fromEntries(new FormData(f)), ...(f.flip ? { flip: f.flip.checked } : {}) });

  /* ── 버튼 ── */
  function care(n) { const r = Pet.act(S.pet, n); if (r.ok) { N.tap?.(); gainXp(Pet.ACTS[n].xp); } renderHome(); say(r.ok ? W.say[n][0] : r.why === 'coin' ? W.say.coin : W.say[n][1]); }
  async function setReminder(on, time) {
    const [hh, mm] = time.split(':').map(Number);
    let ok = false;
    try { ok = await N.setReminder(on, hh, mm, S.cat.name); } catch { /* 알림을 쓸 수 없는 기기 */ }
    S.remind = { on: on && ok, time }; save();
    if (on) toast(ok ? `매일 ${time}에 운세 알림을 보내 드릴게요` : '알림 권한이 꺼져 있어요. 휴대폰 설정에서 켜 주세요');
    if ($('#remindOn')) $('#remindOn').checked = S.remind.on;
  }
  const remindHtml = () => N.isNative ? `<hr><h3>운세 알림</h3><div class="remind"><label class="switch"><input type="checkbox" id="remindOn" ${S.remind.on ? 'checked' : ''}><span>매일 알림 받기</span></label><label for="remindTime" class="sr">알림 시각</label><input type="time" id="remindTime" value="${S.remind.time}"></div>` : '';
  const ACT = {
    sample() { S = normalize({ cat: { name: '나비', fur: 'calico', kind: 'birth', date: '2022-05-14', time: '07:30' }, traits: { sex: 'f', neuter: 'yes', breed: 'mix', hair: 'short', food: 'dry', home: 'in', family: 'one', active: 'low', mind: 'shy' } }); tab = 'home'; begin(); },
    close() { $('#modal').close(); },
    find: () => modal(findHtml()),
    findShare() { $('#modal').close(); return sendText(`[묘한사주] 나와 맞는 아이는?\n${found.top.map((x, i) => `${i + 1}위 ${breedName(x)} ${x.score}점`).join('\n')}`, '결과를 복사했어요'); },
    raise(k) { const x = found.top[k]; $('#modal').close(); renderStart({ sp: x.sp, fur: x.key, kind: 'met', date: ymd(), metAge: 3 }); $('#raise').scrollIntoView(); },
    look() { modal(lookHtml(S.look)); },
    mateDel(k) { S.mates.splice(Number(k), 1); save(); renderView(); $('#mates').scrollIntoView(); },
    // 자세한 풀이 결제: 앱 결제 기능(N.purchase)이 있으면 그것으로, 없으면 준비 중 안내
    async buy() {
      const P = CFG.pay;
      if (N.purchase) {
        try { if (await N.purchase(P.sajuDetail)) { S.paid.push(paidKey()); save(); renderView(); $('#detail').scrollIntoView(); toast('자세한 풀이가 열렸어요'); } }
        catch { toast('결제를 마치지 못했어요. 잠시 뒤 다시 시도해 주세요'); }
        return;
      }
      modal(`<h2>결제 준비 중이에요</h2><p>자세한 풀이(${P.price})는 앱이 스토어에 올라간 뒤 결제할 수 있어요.</p>${P.preview ? '<button class="btn" data-act="preview">개발용 미리보기로 열기</button>' : ''}${closeBtn('닫기')}`);
    },
    preview() { if (!CFG.pay.preview) return; S.paid.push(paidKey()); save(); $('#modal').close(); renderView(); $('#detail').scrollIntoView(); toast('개발용 미리보기로 열었어요'); },
    lookReset() { modal(lookHtml({})); },
    // 색 분위기 프리셋: 색조·선명도·밝기 막대를 한 번에 맞춘다
    tone(i) {
      const [, h, s, b] = Art.TONES[i], f = $('#lookForm');
      for (const [k, v] of [['hue', h], ['sat', s], ['bright', b]]) { f[k].value = v; f[k].dispatchEvent(new Event('input', { bubbles: true })); }
    },
    pet() {
      N.tap?.();
      if (Pet.sleeping(S.pet, Date.now())) return say('쿨… 쿨…');
      S.pet.joy = Math.min(100, S.pet.joy + 2);
      gainXp(S.day.pets++ < 10 ? 1 : 0); renderHome();
      say(W.say.pet[Math.floor(Math.random() * W.say.pet.length)]);
    },
    feed: () => care('feed'), treat: () => care('treat'), brush: () => care('brush'), game: startGame,
    sleep() { if (S.pet.energy > 85) return say(W.say.awake); S.pet.sleepFrom = Date.now(); S.pet.sleepTo = S.pet.sleepFrom + 18e5; save(); renderHome(); },
    wake() { S.pet.sleepTo = Date.now(); save(); renderHome(); say(W.say.woke); },
    clean() {
      if (S.pet.poop < 1) return say(W.say.clean0);
      S.pet.poop = 0; S.pet.clean = Math.min(100, S.pet.clean + 15); gainXp(6); renderHome(); say(W.say.clean);
    },
    mission(k) {
      if (S.day.done.includes(k)) return;
      S.day.done.push(k);
      const all = !S.day.bonus && missions().every(m => S.day.done.includes(m[0]));
      if (all) S.day.bonus = true;
      S.pet.coins += all ? 40 : 10;
      toast(all ? '오늘 미션 완료! 엽전 40냥' : '잘했어요! 엽전 10냥');
      gainXp(all ? 20 : 8); renderHome(); renderView();
    },
    wear(k) {
      const w = Art.WEAR[k], on = S.wear[w[1]] === k;
      if (!S.own.includes(k)) {
        if (S.pet.coins < w[2]) return toast(`엽전이 ${w[2] - S.pet.coins}냥 모자라요`);
        S.pet.coins -= w[2]; S.own.push(k);
      }
      if (on) delete S.wear[w[1]]; else S.wear[w[1]] = k;
      save(); renderHome(); renderView();
    },
    card(k) {
      if (S.day.card >= 0) return;
      const i = Saju.hash(seed() + S.day.date + 'card' + k) % 12, isNew = !S.cards.includes(i);
      S.day.card = i; if (isNew) S.cards.push(i);
      S.pet.coins += isNew ? 10 : 15;
      toast(isNew ? '새 부적을 모았어요! 엽전 10냥' : '이미 있는 부적이라 엽전 15냥으로 바꿨어요');
      gainXp(5); renderHome(); renderView();
    },
    share,
    restore: () => modal(`<h2>백업 불러오기</h2><form id="restoreForm" class="form"><div><label for="f-code">백업 코드</label><textarea id="f-code" name="code" rows="5"></textarea></div><p class="fine">지금 이 기기에 있는 아이는 백업 내용으로 바뀌어요.</p><p id="restoreErr" class="err" role="alert"></p><button class="btn">불러오기</button><button type="button" class="link" data-act="close">취소</button></form>`),
    settings: () => modal(`<h2>${W.pet} 정보</h2>${formHtml(S.cat)}${remindHtml()}<hr><h3>백업</h3><p class="fine">${N.isNative ? `앱을 지우면 ${W.pet}도 사라져요.` : `브라우저 기록을 지우면 ${W.pet}도 사라져요.`} 코드를 메모장에 보관해 두세요.</p><button class="btn ghost" data-act="backup">백업 코드 복사</button><button class="btn ghost" data-act="restore">백업 불러오기</button><button class="link" data-act="resetAsk">처음부터 다시 시작</button><button class="link" data-act="close">닫기</button>`),
    backup() { $('#modal').close(); copy(JSON.stringify(S), '백업 코드를 복사했어요'); },
    resetAsk: () => modal(`<h2>정말 처음부터 시작할까요?</h2><p>${esc(S.cat.name)}의 레벨, 엽전, 부적이 모두 지워지고 되돌릴 수 없어요.</p>${closeBtn('계속 키우기')}<button class="link" data-act="reset">모두 지우기</button>`),
    reset() { if (S?.remind.on) N.setReminder?.(false).catch(() => {}); S = null; try { localStorage.removeItem(KEY); } catch { /* 저장소 없음 */ } N.remove?.(KEY); $('#modal').close(); renderStart(); scrollTo(0, 0); },
  };
  function begin() { setKind(); if ($('#modal').open) $('#modal').close(); Pet.tick(S.pet, Date.now()); renderApp(); if (rollDay()) { renderHome(); renderView(); } save(); }

  document.addEventListener('click', e => {
    const ext = N.isNative && e.target.closest('a[target=_blank]');
    if (ext) { e.preventDefault(); N.openUrl(ext.href).catch(() => toast('링크를 열 수 없어요')); return; } // 앱에서는 시스템 브라우저나 쿠팡 앱으로
    const b = e.target.closest('button');
    if (!b || !(b.dataset.act || b.dataset.tab)) return;
    if (S) {
      Pet.tick(S.pet, Date.now());
      if (rollDay()) { renderHome(); renderView(); if (b.dataset.act !== 'close') return; } // 자정을 넘긴 화면은 새 날로 바꾼다
    }
    if (b.dataset.tab) go(b.dataset.tab); else ACT[b.dataset.act](b.dataset.k);
  });
  document.addEventListener('change', e => {
    if (e.target.id === 'remindOn' || (e.target.id === 'remindTime' && S.remind.on)) { if ($('#remindTime').value) setReminder($('#remindOn').checked, $('#remindTime').value); return; } if (e.target.name === 'kind') $('#metAge').hidden = e.target.value !== 'met'; if (e.target.name === 'sp' && e.target.closest('#catForm')) $('#furSet').innerHTML = furPicker(e.target.value); });
  document.addEventListener('input', e => {
    const lf = e.target.closest?.('#lookForm');
    if (lf) {
      const t = e.target;
      if (t.type === 'color') { const r = lf.querySelector(`input[data-cus][name="${t.dataset.for}"]`); r.value = t.value; r.checked = true; r.nextElementSibling.style.background = t.value; }
      if (t.type === 'range') t.nextElementSibling.textContent = t.name === 'hue' ? `${t.value}°` : Math.round(t.value * 100) + '%';
      $('#lookPrev').innerHTML = lookCat(readLook(lf)); return;
    } if (e.target.classList?.contains('dt')) { const t = e.target, v = dots(t.value); if (t.value !== v) t.value = v; } });
  document.addEventListener('submit', e => {
    e.preventDefault(); const f = e.target, d = new FormData(f);
    if (f.id === 'catForm') {
      const cat = { ...Object.fromEntries(d), date: toIso(d.get('date')), metAge: Number(d.get('metAge')) };
      const err = !cat.name.trim() ? '이름을 알려 주세요.' : !isDate(cat.date) || cat.date < '1990-01-01' ? '날짜를 20220514처럼 숫자 8자리로 입력해 주세요.' : cat.date > ymd() ? '오늘까지의 날짜를 입력해 주세요.' : '';
      if (err) { $('#formErr').textContent = err; return; }
      if (!S) tab = 'saju';
      const renamed = S && S.cat.name !== cat.name.trim();
      // 묘종을 고르면 건강 특성의 묘종과 털 길이를 비어 있을 때만 채운다
      const [breed, hair] = Art.breeds(cat.sp)[cat.fur]?.t || [], traits = { ...S?.traits }, moved = S && S.cat.sp !== cat.sp;
      if (moved) { delete traits.breed; delete traits.hair; }
      if (!traits.breed && breed) traits.breed = breed;
      if (!traits.hair && hair) traits.hair = hair;
      S = normalize({ ...S, cat, traits, health: moved ? null : S?.health, weights: moved ? [] : S?.weights, look: moved ? {} : S?.look }); begin();
      if (renamed && S.remind.on) setReminder(true, S.remind.time); // 알림 문구의 이름 바꾸기
    } else if (f.id === 'findForm') {
      findIn = Object.fromEntries(d); const b = toIso(findIn.date);
      if (!isDate(b) || b > ymd()) { $('#findErr').textContent = '생일을 19930821처럼 숫자 8자리로 입력해 주세요.'; $('#f-me').focus(); return; }
      found = Finder.find(b, findIn.time, findIn); modal(foundHtml(found));
    } else if (f.id === 'lookForm') {
      S.look = readLook(f); save(); renderHome(); $('#modal').close(); toast('생김새를 바꿨어요');
    } else if (f.id === 'mateForm') {
      const m = { name: String(d.get('name') || '').trim(), sp: d.get('sp'), date: toIso(d.get('date')) };
      const err = !m.name ? '이름을 알려 주세요.' : !isDate(m.date) || m.date > ymd() ? '생일을 20210301처럼 숫자 8자리로 입력해 주세요.' : '';
      if (err) { $('#mateErr').textContent = err; return; }
      S = normalize({ ...S, mates: [...S.mates, m] }); save(); renderView(); $('#mates').scrollIntoView();
    } else if (f.id === 'butlerForm') {
      const b = toIso(d.get('d'));
      if (!isDate(b) || b > ymd()) return toast('생일을 19930821처럼 숫자 8자리로 입력해 주세요');
      S.butler = b; save(); renderView();
    } else if (f.id === 'traitForm') {
      S = normalize({ ...S, traits: Object.fromEntries(d) }); save(); renderView();
      toast('특성을 저장했어요'); ($('#care') || $('#view')).scrollIntoView();
    } else if (f.id === 'weightForm') {
      const kg = Math.round(Number(d.get('kg')) * 100) / 100;
      if (!(kg >= .1 && kg <= H.MAX_KG)) return;
      S = normalize({ ...S, weights: [...S.weights.filter(w => w.d !== ymd()), { d: ymd(), kg }] }); save(); renderView();
      toast('몸무게를 기록했어요'); $('#weightForm').closest('section').scrollIntoView();
    } else if (f.id === 'healthForm') {
      S.health = { body: d.get('body'), signs: d.getAll('signs'), red: d.getAll('red'), vet: d.has('vet'), at: ymd() };
      save(); renderView(); $('#result').scrollIntoView();
    } else if (f.id === 'restoreForm') {
      let n = null; try { n = normalize(JSON.parse(d.get('code'))); } catch { /* 아래에서 안내 */ }
      if (!n) { $('#restoreErr').textContent = '코드를 읽을 수 없어요. 처음부터 끝까지 복사했는지 확인해 주세요.'; return; }
      S = n; tab = 'home'; begin(); toast('불러왔어요');
    }
  });
  $('#modal').addEventListener('close', () => clearInterval(gameTimer));
  function refresh() {
    if (!S || document.hidden) return;
    Pet.tick(S.pet, Date.now());
    const rolled = rollDay(); save();
    if ($('#say').hidden) renderHome();
    if (rolled) renderView();
  }
  setInterval(refresh, 3e4); document.addEventListener('visibilitychange', refresh); N.onResume?.(refresh);
  // 안드로이드 뒤로 가기: 창 닫기, 그다음 우리집 탭, 그다음 앱 내리기
  N.onBack?.(() => {
    if ($('#modal').open) { $('#modal').close(); return true; }
    if (S && tab !== 'home') { go('home'); return true; }
    return false;
  });

  load().then(s => { S = s; if (S) begin(); else renderStart(); });
  if (!N.isNative && 'serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
