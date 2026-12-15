/* 고양이와 방 그림 (SVG 문자열) */
window.Art = (() => {
  // 털옷: n 이름, g 묶음, 색 4개(기본, 그늘, 무늬, 배), pat 무늬, eye 눈 색(둘이면 오드아이)
  // long 장모, flat 납작한 얼굴, round 둥근 얼굴, ear 귀 모양, leg 짧은 다리, mitt 흰 발, t 건강 특성 기본값 [묘종, 털 길이]
  const F = (n, g, [base, shade, mark, belly], o = {}) => ({ n, g, base, shade, mark, belly, pat: '', ...o });
  const FUR = {
    cheese: F('치즈', '코숏', ['#f4a54a', '#dc8428', '#d27322', '#fffaf2'], { pat: 'tabby', wf: 1, eye: '#4fa3e8', t: ['mix', 'short'] }),
    mackerel: F('고등어', '코숏', ['#a9a297', '#8c857b', '#57514b', '#f1ece4'], { pat: 'tabby', wf: 1, eye: '#93c24a', t: ['mix', 'short'] }),
    tuxedo: F('턱시도', '코숏', ['#3a3533', '#282322', '#282322', '#ffffff'], { pat: 'tux', eye: '#e9c04a', t: ['mix', 'short'] }),
    calico: F('삼색이', '코숏', ['#fffaf2', '#eadfd0', '#f09a3a', '#ffffff'], { pat: 'calico', eye: '#e3a53a', t: ['mix', 'short'] }),
    black: F('올블랙', '코숏', ['#3a3438', '#29242a', '#29242a', '#4a434a'], { eye: '#f2c94c', t: ['mix', 'short'] }),
    white: F('올화이트', '코숏', ['#fffdf8', '#e8dfd4', '#e8dfd4', '#ffffff'], { eye: '#6fb6e6', t: ['mix', 'short'] }),
    gray: F('회색', '코숏', ['#8f9bab', '#748092', '#748092', '#a5b0be'], { eye: '#e8b04a', t: ['mix', 'short'] }),
    ragdoll: F('랙돌', '품종묘', ['#fbf3e6', '#e7d8c4', '#8a6a58', '#ffffff'], { pat: 'rag', eye: '#62b4f0', long: 1, mitt: 1, t: ['big', 'long'] }),
    persian: F('페르시안', '품종묘', ['#fdf8f1', '#eadfd2', '#eadfd2', '#ffffff'], { eye: '#e48a2a', long: 1, flat: 1, round: 1, t: ['flat', 'long'] }),
    bengal: F('뱅갈', '품종묘', ['#eab46a', '#d1913f', '#5a3a22', '#fbe9cc'], { pat: 'rosette', eye: '#93c24a', t: ['other', 'short'] }),
    russian: F('러시안 블루', '품종묘', ['#8d9db1', '#74859a', '#74859a', '#a3b1c2'], { eye: '#4fbf6e', ear: 'big', t: ['other', 'short'] }),
    british: F('브리티시 숏헤어', '품종묘', ['#9aa3b0', '#7f8896', '#7f8896', '#aab2bd'], { eye: '#e59a2f', round: 1, t: ['other', 'short'] }),
    fold: F('스코티시 폴드', '품종묘', ['#d9d1c6', '#b6ad9f', '#8a8174', '#f3eee7'], { pat: 'tabby', eye: '#d9a640', ear: 'fold', round: 1, t: ['fold', 'short'] }),
    munchkin: F('먼치킨', '품종묘', ['#f2c88f', '#dca865', '#c98a45', '#fff3e0'], { pat: 'tabby', eye: '#7cb6e0', leg: 1, t: ['short', 'short'] }),
    mainecoon: F('메인쿤', '품종묘', ['#a9774a', '#875a35', '#4e3220', '#f1e2cc'], { pat: 'tabby', eye: '#c9b13a', long: 1, ear: 'tuft', t: ['big', 'long'] }),
    siam: F('샴', '품종묘', ['#efdcc0', '#d6bb95', '#4a3129', '#f6e8d2'], { pat: 'point', eye: '#2f6fd6', ear: 'big', wedge: 1, almond: 1, slim: 1, t: ['other', 'short'] }),
    abyssinian: F('아비시니안', '품종묘', ['#c9814a', '#a8642f', '#7a4523', '#efc79a'], { pat: 'tick', eye: '#9bc04a', ear: 'big', t: ['other', 'short'] }),
    angora: F('터키시 앙고라', '품종묘', ['#ffffff', '#ebe6e0', '#ebe6e0', '#ffffff'], { eye: ['#5aa9e6', '#e8b23a'], long: 1, t: ['other', 'long'] }),
  };
  const INK = '#2b1b17', RED = '#e8703f', YEL = '#ffd23f';
  const n1 = n => +n.toFixed(1);
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const B = rgb(b); return '#' + rgb(a).map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  // 네 갈래 반짝이
  const spark = (x, y, r) => `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}z`;
  // 얼굴 테두리: 샴처럼 턱이 좁은 얼굴은 아래쪽을 좁힌다
  function headPath(rx, { wedge } = {}) {
    let d = '';
    for (let a = 0; a < 360; a += 1.5) {
      const t = a * Math.PI / 180, low = wedge ? Math.max(0, Math.sin(t)) : 0;
      d += (a ? 'L' : 'M') + n1(120 + rx * (1 - .22 * low * low) * Math.cos(t)) + ' ' + n1(94 + 57 * (1 + .08 * low) * Math.sin(t));
    }
    return d + 'z';
  }
  const stars = (fill, list) => `<g fill="${fill}">${list.map(([x, y, r]) => `<path class="tw" d="${spark(x, y, r)}"/>`).join('')}</g>`;

  // 아이템 재질: 위는 밝고 아래는 어두운 그라데이션(u 는 그림마다 다른 id 앞머리)
  const MAT = {
    gold: ['#fff6c2', '#ffd23f', '#c98a0e'], red: ['#ffa688', '#e8703f', '#b0431c'], teal: ['#6cc6cf', '#1f7f88', '#124a50'],
    navy: ['#7488e0', '#3d4fa8', '#212c6e'], purple: ['#b3a7ff', '#7b6cf0', '#4536b0'], pink: ['#ffd0db', '#ff8fa3', '#d9566f'],
    dark: ['#7a5c52', '#3d2b26', '#160d0b'], lav: ['#fbf8ff', '#e4daff', '#b6a2f0'], rose: ['#fff6fa', '#ffd9e9', '#f0a3c4'],
  };
  const itemDefs = u => Object.entries(MAT).map(([k, [a, b, c]]) => `<linearGradient id="${u}${k}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><radialGradient id="${u}${k}R" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`).join('')
    + `<filter id="${u}ds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="2.5" stdDeviation="1.8" flood-color="#2a170f" flood-opacity=".32"/></filter>`;
  const shine = (x, y, rx, ry, r = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#fff" opacity=".8"/>`;
  const gstar = (u, x, y, r) => `<path d="${spark(x, y, r)}" fill="url(#${u}goldR)"/>`;

  // [이름, 자리, 값, 그림(u), 미리보기 viewBox, 앞쪽 그림(u)]
  const WEAR = {
    bell: ['방울 목걸이', 'neck', 40, u => `<g filter="url(#${u}ds)"><path d="M84 139Q120 160 156 139" fill="none" stroke="url(#${u}red)" stroke-width="9" stroke-linecap="round"/><path d="M88 139Q120 156 152 139" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".45"/><circle cx="120" cy="157" r="10.5" fill="url(#${u}goldR)"/><path d="M110.5 158h19" stroke="#9a6a10" stroke-width="2"/><circle cx="120" cy="163" r="2.2" fill="#6e4507"/>${shine(116, 152, 3.6, 2.3, -20)}</g>`],
    pouch: ['복주머니', 'neck', 80, u => `<g filter="url(#${u}ds)"><path d="M84 139Q120 158 156 139" fill="none" stroke="url(#${u}teal)" stroke-width="7" stroke-linecap="round"/><path d="M110 154q-15 27 10 28q25-1 10-28z" fill="url(#${u}redR)"/><path d="M108 155h24" stroke="url(#${u}gold)" stroke-width="5" stroke-linecap="round"/><circle cx="120" cy="169" r="5.5" fill="url(#${u}goldR)"/>${shine(112, 166, 2.6, 5, 15)}</g>`],
    flower: ['꽃 장식', 'hat', 60, u => `<g transform="translate(165 52)" filter="url(#${u}ds)">${[0, 72, 144, 216, 288].map(a => `<ellipse cy="-9" rx="7.5" ry="9.5" fill="url(#${u}pinkR)" transform="rotate(${a})"/>`).join('')}<circle r="6.5" fill="url(#${u}goldR)"/>${shine(-2, -2.5, 2.2, 1.5)}</g>`, '138 24 54 54'],
    gat: ['선비 갓', 'hat', 150, u => `<g filter="url(#${u}ds)"><ellipse cx="120" cy="47" rx="74" ry="12" fill="url(#${u}darkR)"/><path d="M90 46L96 6Q120-2 144 6L150 46Q120 56 90 46z" fill="url(#${u}darkR)"/><path d="M91 40Q120 50 149 40" fill="none" stroke="url(#${u}red)" stroke-width="5"/><path d="M100 10Q102 26 99 40" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".25"/><path d="M60 44Q90 38 120 38" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".22" fill="none"/></g>`],
    cape: ['별빛 망토', 'back', 160,
      u => `<g filter="url(#${u}ds)"><path d="M94 134Q40 146 14 198Q46 186 66 198Q48 222 52 236Q120 244 188 236Q190 176 146 134z" fill="url(#${u}navyR)"/><path d="M92 142Q50 160 30 188" fill="none" stroke="#9aaaf0" stroke-width="5" stroke-linecap="round" opacity=".5"/><path d="M36 214a11 11 0 1 0 13 15a9 9 0 0 1-13-15z" fill="url(#${u}goldR)"/>${gstar(u, 30, 176, 6)}${gstar(u, 176, 206, 6)}${gstar(u, 60, 168, 4)}</g>`,
      '0 120 240 120',
      u => `<g filter="url(#${u}ds)"><path d="M86 138Q120 156 154 138" fill="none" stroke="url(#${u}navy)" stroke-width="8" stroke-linecap="round"/><circle cx="120" cy="150" r="8.5" fill="url(#${u}goldR)"/><path d="${spark(120, 150, 5)}" fill="#fff6c8"/>${shine(116, 146, 2.4, 1.6, -20)}</g>`],
    wizard: ['마법사 모자', 'hat', 180, u => `<g filter="url(#${u}ds)"><path d="M86 48Q104 22 110-6Q114-22 132-26Q122-12 126 2Q134 26 154 48z" fill="url(#${u}purpleR)"/><path d="M104 36Q112 14 114-6" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".35" fill="none"/><ellipse cx="120" cy="48" rx="56" ry="10" fill="url(#${u}purple)"/><path d="M70 46Q95 40 120 40" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".3" fill="none"/><path d="M90 41Q120 51 150 41" fill="none" stroke="url(#${u}gold)" stroke-width="5"/>${gstar(u, 112, 22, 6)}${gstar(u, 128, 4, 4)}<circle cx="132" cy="-26" r="5.5" fill="url(#${u}goldR)"/></g>`, '40 -34 160 96'],
    crown: ['금빛 왕관', 'hat', 250, u => `<g filter="url(#${u}ds)"><path d="M88 52L82 14l21 17L120 4l17 27 21-17-6 38Q120 60 88 52z" fill="url(#${u}gold)" stroke="#c98a0e" stroke-width="1.5" stroke-linejoin="round"/><path d="M90 48Q120 56 152 48" stroke="#c98a0e" stroke-width="3" fill="none" opacity=".6"/><circle cx="120" cy="38" r="6.5" fill="url(#${u}redR)"/>${shine(118, 36, 2, 1.4)}<circle cx="98" cy="42" r="3.5" fill="url(#${u}teal)"/><circle cx="142" cy="42" r="3.5" fill="url(#${u}teal)"/><path d="M90 20l4 22M118 12v14" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".5"/></g>`],
    wings: ['요정 날개', 'back', 220, u => `<g filter="url(#${u}ds)">${['', ' transform="matrix(-1 0 0 1 240 0)"'].map(m => `<g${m}><path d="M98 156Q66 92 26 98Q4 104 12 136Q22 166 94 172z" fill="url(#${u}lavR)" opacity=".92"/><path d="M96 178Q52 178 36 200Q30 224 58 222Q88 216 100 188z" fill="url(#${u}roseR)" opacity=".92"/><path d="M92 162Q60 126 28 116M92 166Q56 150 22 144M94 182Q66 192 46 210" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>${shine(36, 112, 9, 4, -20)}</g>`).join('')}${stars('#fff6c8', [[22, 92, 6], [218, 92, 6], [30, 226, 4]])}</g>`, '0 84 240 150'],
    sea: ['바닷가 방', 'room', 120], hanok: ['달밤 한옥', 'room', 200],
  };
  // 가게 미리보기
  function item(k) {
    const w = WEAR[k], u = 'i' + ++uid;
    if (w[1] === 'room') return room(k, 12);
    return `<svg viewBox="${w[4] || (w[1] === 'hat' ? '40 -5 160 75' : '70 125 100 65')}" aria-hidden="true"><defs>${itemDefs(u)}</defs>${w[3](u)}${w[5] ? w[5](u) : ''}</svg>`;
  }
  // 생김새 꾸미기: 부위별 고를 색과 크기 범위
  const LOOK = {
    body: ['털 색', ['#f6a945', '#fff8ee', '#efdcc0', '#f2c88f', '#c9814a', '#a9774a', '#8f9bab', '#3a3438', '#ffc4d2', '#c9b8f5']],
    ear: ['귀 색', ['#f6a945', '#fff8ee', '#efdcc0', '#8a6a58', '#4a3129', '#8f9bab', '#3a3438', '#ffc4d2', '#c9b8f5']],
    tail: ['꼬리 색', ['#f6a945', '#fff8ee', '#efdcc0', '#8a6a58', '#4a3129', '#8f9bab', '#3a3438', '#ffc4d2', '#c9b8f5']],
    eye: ['눈 색', ['#4fa3e8', '#2f6fd6', '#7fd0f5', '#4fbf6e', '#93c24a', '#e8b04a', '#e48a2a', '#b06ad6', '#e05a8a']],
    eye2: ['오른쪽 눈 색 (오드아이)', ['#4fa3e8', '#2f6fd6', '#7fd0f5', '#4fbf6e', '#93c24a', '#e8b04a', '#e48a2a', '#b06ad6', '#e05a8a']],
    nose: ['코 색', ['#ff8fa3', '#e0566a', '#c98a7a', '#7a5a50', '#3e2a24']],
  };
  const SIZE = { eyeSize: ['눈 크기', .8, 1.3], earSize: ['귀 크기', .8, 1.3] };
  // 그림 캐릭터 생김새: [이름, 최소, 최대, 기본, 단계]. 그림 전체에 색 필터와 크기를 입힌다
  const PAINT = { eyeSize: ['눈 크기', .9, 1.4, 1, .05], tintAmt: ['털 색 강도', .2, 1, .6, .05], hue: ['색조', -180, 180, 0, 5], sat: ['선명도', .4, 1.6, 1, .05], bright: ['밝기', .7, 1.3, 1, .05], size: ['크기', .8, 1.2, 1, .05] };
  const TINT = ['#f4a54a', '#c97b4a', '#ffd27a', '#ff9ec4', '#b9a6ff', '#7fc8ff', '#9be3b0', '#9aa0aa', '#3a3438'];
  // 색 분위기 프리셋: [이름, 색조, 선명도, 밝기]
  const TONES = [['원래대로', 0, 1, 1], ['노을빛', -15, 1.25, 1.03], ['달빛', -170, .85, 1.05], ['솜사탕', -40, .7, 1.1], ['은하수', 230, 1.1, .95], ['새벽 안개', 0, .45, 1.12], ['초코', 0, 1.1, .78]];
  const AURA = ['#ffe27a', '#ffb3d1', '#b9a6ff', '#8fe3ff', '#a8f0c0'];

  const EAR = {
    '': ['M62 78L57 26Q58 16 68 21L108 46z', 'M69 62L67 34L90 49z'],
    big: ['M60 80L49 16Q50 5 62 11L110 48z', 'M68 64L60 26L93 50z'],
    tuft: ['M60 80L49 16Q50 5 62 11L110 48z', 'M68 64L60 26L93 50z'],
    fold: ['M64 66Q56 42 74 37Q96 34 106 48z', 'M72 56Q69 46 79 44Q91 43 97 50z'],
  };

  // 기분이 좋으면 한쪽 앞발을 들어 흔든다. fill 털색, edge 선, paw 발 색, pad 젤리 색
  const waveArm = (fill, edge, paw, pad) => `<g class="wave"><path d="M90 170Q68 144 44 124" fill="none" stroke="${edge}" stroke-width="27" stroke-linecap="round" opacity=".85"/><path d="M90 170Q68 144 44 124" fill="none" stroke="${fill}" stroke-width="22" stroke-linecap="round"/><ellipse cx="40" cy="114" rx="16" ry="15" fill="${paw}" stroke="${edge}" stroke-width="2"/><ellipse cx="41" cy="119" rx="6.5" ry="5.2" fill="${pad}"/>${[[31, 110], [37, 104], [45, 104], [51, 109]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.8" fill="${pad}"/>`).join('')}</g>`;
  let uid = 0;
  // 입체감: 평평한 털색 위에 빛(왼쪽 위 밝게)과 그늘(가장자리 어둡게)을 덧칠하고, 외곽선 대신 흐린 그림자로 경계를 만든다
  function cat({ fur = 'cheese', stage = 2, mood = 'calm', wear = {}, look = {} } = {}) {
    // look: 집사가 바꾼 생김새(색은 #rrggbb, 크기는 배율). 비어 있으면 털옷 기본값
    const C = FUR[fur] || FUR.cheese, id = 'c' + ++uid, L = look || {}, { mark, belly, pat } = C;
    const base = L.body || C.base, shade = L.body ? mix(L.body, '#000000', .16) : C.shade;
    const dark = rgb(base).reduce((a, b) => a + b) / 3 < 90, point = pat === 'point' || pat === 'rag', tip = point ? mark : base;
    const face = dark && pat !== 'tux' ? '#f6e9dc' : pat === 'point' ? '#1a0e0a' : mix(shade, INK, .78);
    const e0 = Array.isArray(C.eye) ? C.eye : [C.eye, C.eye], eyeCol = [L.eye || e0[0], L.eye2 || L.eye || e0[1]];
    const earC = L.ear || tip, tailC = L.tail || tip, esz = L.eyeSize || 1, es = L.earSize || 1;
    const hrx = C.round ? 71 : C.wedge ? 64 : 68, ey = C.flat ? 97 : 93;
    const [hs, bs] = [[1.2, .78], [1.13, .9], [1.08, 1], [1.08, 1], [1.08, 1.02]][stage] || [1, 1], ly = C.leg ? .84 : 1, sx = C.slim ? .9 : 1;
    const W = s => wear[s] && WEAR[wear[s]] && WEAR[wear[s]][1] === s ? WEAR[wear[s]] : null, back = W('back');
    const sad = mood === 'sad', B = 'M66 226C44 172 74 126 120 126S196 172 174 226z', head = headPath(hrx, { wedge: C.wedge });
    const wave = mood === 'happy', WP = [C.mitt || pat === 'tux' || pat === 'point' || pat === 'rag' ? belly : mix(base, '#ffffff', .55), dark ? '#c98a8f' : '#f59aa6'];
    const vol = (d, extra = '') => `<path d="${d}" fill="url(#${id}v)"${extra}/>`;
    const edge = dark ? '#0d0a0b' : mix(shade, '#4a2a18', .6), rim = d => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="2.3" stroke-linejoin="round" opacity=".9"/>`;
    const lidCol = dark ? '#ffe27a' : face;
    const brow = x => `<path d="M${x - 12} ${x < 120 ? ey - 22 : ey - 29}l24 ${x < 120 ? -7 : 7}" stroke="${face}" stroke-width="3.2" stroke-linecap="round"/>`;
    const eye = {
      sleep: x => `<path d="M${x - 12} ${ey}q12 11 24 0" fill="none" stroke="${dark ? '#f6e9dc' : face}" stroke-width="4.2" stroke-linecap="round"/>`,
    }[mood] || ((x, i) => {
      const al = C.almond, ry = al ? 13.5 : sad ? 14.5 : C.pat === 'rag' ? 20.5 : 20, rx = al ? 17 : 18, c = eyeCol[i];
      return `<g transform="rotate(${al ? (x < 120 ? 14 : -14) : 0} ${x} ${ey})"><ellipse cx="${x}" cy="${ey}" rx="${rx + 1.6}" ry="${ry + 1.6}" fill="${dark ? '#120e10' : mix(shade, '#000000', .62)}"/><ellipse cx="${x}" cy="${ey + .5}" rx="${rx}" ry="${ry}" fill="url(#${id}e${i})"/>
<ellipse cx="${x}" cy="${ey + 2}" rx="${al ? 5 : 8}" ry="${al ? 10 : sad ? 9 : 13}" fill="#120c18"/><ellipse cx="${x}" cy="${ey + .5}" rx="${rx}" ry="${ry}" fill="url(#${id}l)"/>
<path d="M${x - 9} ${n1(ey + ry * .5)}Q${x} ${n1(ey + ry * 1.05)} ${x + 9} ${n1(ey + ry * .5)}" fill="none" stroke="${mix(c, '#ffffff', .65)}" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
<ellipse cx="${x - 5.5}" cy="${n1(ey - ry * .42)}" rx="${al ? 5.4 : 6.8}" ry="${al ? 5.4 : 7.6}" fill="#fff"/><circle cx="${x + 6}" cy="${n1(ey + ry * .45)}" r="2.6" fill="#fff"/><path d="${spark(x + 7, n1(ey - ry * .55), 3.2)}" fill="#fff" opacity=".9"/></g>${sad ? brow(x) : ''}`;
    });
    const P = {
      tabby: `<g stroke="${mark}" stroke-width="8" stroke-linecap="round"><path d="M120 34v22M102 38l3 16M138 38l-3 16M50 88h17M52 104h14M190 88h-17M188 104h-14"/></g>`,
      tux: `<path d="M120 70Q109 96 84 104Q78 146 120 152Q162 146 156 104Q131 96 120 70z" fill="${belly}"/>`,
      calico: `<path d="M50 40h62q4 38-28 46Q60 90 48 80z" fill="${mark}"/><path d="M146 30h50v62q-40 0-50-62z" fill="#4a3f3b"/>`,
      // 샴: 코와 입까지 덮는 진한 마스크
      point: `<ellipse cx="120" cy="${ey + 16}" rx="44" ry="42" fill="url(#${id}m)"/>`,
      // 랙돌: 눈가만 옅은 마스크, 이마에서 코·턱까지 하얀 역V
      rag: `<ellipse cx="120" cy="${ey - 2}" rx="62" ry="30" fill="url(#${id}m)" opacity=".8"/><path d="M120 56Q114 82 102 102Q90 124 94 156H146Q150 124 138 102Q126 82 120 56z" fill="${belly}"/>`,
      rosette: `<g stroke="${mark}" stroke-width="5" stroke-linecap="round"><path d="M120 38v16M107 40l2 13M133 40l-2 13M60 100h12M180 100h-12"/></g><g fill="${mark}"><circle cx="62" cy="82" r="5"/><circle cx="178" cy="82" r="5"/><circle cx="96" cy="58" r="4"/><circle cx="144" cy="58" r="4"/><circle cx="70" cy="124" r="4"/><circle cx="170" cy="124" r="4"/></g>`,
      tick: `<g stroke="${mark}" stroke-width="4" stroke-linecap="round" opacity=".8"><path d="M120 40v14M108 42l2 10M132 42l-2 10"/></g>`,
    }[pat] || '';
    // 코숏 치즈·고등어: 첫 화면 그림처럼 코 아래와 턱이 하얀 얼굴
    const whiteFace = C.wf ? `<path d="M120 70Q112 92 96 104Q64 112 60 136Q90 160 120 158Q150 160 180 136Q176 112 144 104Q128 92 120 70z" fill="${belly}"/>` : '';
    const ros = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="7.5" fill="${shade}" stroke="${mark}" stroke-width="4"/>`;
    const body = pat === 'tabby' ? `<g stroke="${mark}" stroke-width="8" stroke-linecap="round"><path d="M62 178h18M60 196h18M178 178h-18M180 196h-18"/></g>`
      : pat === 'calico' ? `<path d="M145 140q45 20 38 70q-38-8-38-70z" fill="${mark}"/>`
      : pat === 'rosette' ? ros(84, 166) + ros(156, 168) + ros(74, 198) + ros(166, 200) + ros(98, 144) + ros(142, 146) : '';
    const paw = C.mitt || pat === 'tux' ? belly : point ? mark : base;
    const [ear, inn] = EAR[C.ear || ''], tuft = C.ear === 'tuft' ? `<path d="M50 14l-6-14M53 12l2-14M48 18l-10-8" stroke="${mark}" stroke-width="3" stroke-linecap="round"/>` : '';
    const tw = C.long ? 33 : 25, T = 'M166 214Q222 214 208 168Q202 150 214 140';
    const wisp = '<path d="M73 52l-4-13M79 48l-1-12M86 46l2-9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>';
    const my = C.flat ? 114 : 115;
    const muzzle = dark && pat !== 'tux' || point ? '' : `<g fill="${mix(base, '#ffffff', .72)}" filter="url(#${id}b2)"><ellipse cx="109" cy="${my}" rx="13" ry="9"/><ellipse cx="131" cy="${my}" rx="13" ry="9"/></g>`;
    const nose = C.flat ? 'M115 108h10l-5 5z' : 'M113.5 106.5h13l-6.5 7.5z';
    const openMouth = mood === 'happy' ? `<path d="M105 ${C.flat ? 118 : 120}Q120 ${C.flat ? 138 : 145} 135 ${C.flat ? 118 : 120}Q120 ${C.flat ? 124 : 127} 105 ${C.flat ? 118 : 120}z" fill="#8a2a36" stroke="${face}" stroke-width="1.6"/><path d="M111 ${C.flat ? 126 : 131}q9 ${C.flat ? 11 : 14} 18 0q-9-4-18 0z" fill="#ff8f9a"/>` : '';
    const mouth = sad ? (C.flat ? 'M112 123q8-7 16 0' : 'M110 127q10-9 20 0') : C.flat ? 'M110 116q5 7 10 0q5 7 10 0' : 'M104 117q8 10 16 0q8 10 16 0';
    const noseC = L.nose ? [mix(L.nose, '#ffffff', .35), mix(L.nose, '#000000', .25)] : pat === 'point' ? ['#7a5a50', '#3e2a24'] : ['#ffa6ae', '#e0566a'];
    const whisk = dark ? '#e8e0d8' : mix(shade, '#000000', .35);
    const extra = stage === 4 ? `<g fill="#fff" filter="url(#${id}b1)"><path d="M30 232q-12-22 16-22q10-18 34-8q22-16 44-2q28-14 42 4q30-4 32 12q18 4 8 18z"/></g>` : '';
    const grad = (i, c) => `<radialGradient id="${id}e${i}" cx=".5" cy=".66" r=".64"><stop offset="0" stop-color="${mix(c, '#ffffff', .62)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', .55)}"/></radialGradient>`;
    const blur = (k, s) => `<filter id="${id}b${k}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
    return `<svg viewBox="0 0 240 240" role="img" aria-label="${C.n} 고양이" class="cat ${mood}">
<defs>${back || W('neck') || W('hat') ? itemDefs(id) : ''}<clipPath id="${id}h"><path d="${head}"/></clipPath><clipPath id="${id}c"><path d="${B}"/></clipPath>${blur(1, .9)}${blur(2, 2.4)}${blur(5, 5)}<filter id="${id}fz" filterUnits="userSpaceOnUse" x="-30" y="-50" width="300" height="320"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>
<radialGradient id="${id}v" cx=".36" cy=".28" r=".82"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? .28 : .55}"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${dark ? .35 : .26}"/></radialGradient>
<radialGradient id="${id}m"><stop offset=".4" stop-color="${mark}" stop-opacity=".95"/><stop offset="1" stop-color="${mark}" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".45" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd2cd"/><stop offset="1" stop-color="#f59a9e"/></linearGradient>
<linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${noseC[0]}"/><stop offset="1" stop-color="${noseC[1]}"/></linearGradient>${grad(0, eyeCol[0])}${grad(1, eyeCol[1])}</defs>
<ellipse cx="120" cy="229" rx="74" ry="9" fill="#3a2418" opacity=".22" filter="url(#${id}b5)"/>
<g transform="translate(0 ${stage === 4 ? -12 : 0})"><g transform="translate(120 228) scale(${n1(bs * sx * 100) / 100} ${n1(bs * ly * 100) / 100}) translate(-120 -228)">${back ? back[3](id) : ''}
<g class="tail" fill="none" stroke-linecap="round" filter="url(#${id}fz)"><path d="${T}" stroke="${mix(tailC, '#000000', .28)}" stroke-width="${tw}"/><path d="${T}" stroke="${tailC}" stroke-width="${tw - 7}" transform="translate(-1.5 -1.5)"/><path d="${T}" stroke="#fff" stroke-width="5" opacity="${dark ? .18 : .4}" transform="translate(-5 -4)" filter="url(#${id}b1)"/></g>
<g filter="url(#${id}fz)"><path d="${B}" fill="${base}"/>${rim(B)}</g><g clip-path="url(#${id}c)"><g filter="url(#${id}b1)">${body}</g><ellipse cx="120" cy="188" rx="31" ry="42" fill="${belly}" filter="url(#${id}b2)"/>${vol(B)}<ellipse cx="120" cy="138" rx="52" ry="14" fill="#2a170f" opacity=".32" filter="url(#${id}b5)"/></g>
${wave ? waveArm(base, edge, WP[0], WP[1]) : ''}${[96, 144].filter(x => !wave || x !== 96).map(x => `<ellipse cx="${x}" cy="230" rx="18" ry="4" fill="#2a170f" opacity=".3" filter="url(#${id}b2)"/><ellipse cx="${x}" cy="220" rx="19" ry="12.5" fill="${paw}"/><ellipse cx="${x}" cy="220" rx="19" ry="12.5" fill="url(#${id}v)" stroke="${edge}" stroke-width="1.6" stroke-opacity=".5"/><path d="M${x - 5} 218v6M${x + 5} 218v6" stroke="${mix(paw, '#000000', .3)}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('')}</g>
<g transform="translate(0 ${n1((1 - bs * ly) * 92)}) translate(120 150) scale(${hs}) translate(-120 -150)">
${[0, 1].map(m => `<g transform="${m ? 'matrix(-1 0 0 1 240 0) ' : ''}translate(86 62) scale(${es}) translate(-86 -62)"><path d="${ear}" fill="${earC}" filter="url(#${id}fz)"/><path d="${ear}" fill="url(#${id}v)"/>${rim(ear)}<path d="${inn}" fill="url(#${id}p)" opacity="${point && !L.ear ? .75 : 1}"/>${tuft}${C.long ? wisp : ''}</g>`).join('')}
<path d="${head}" fill="#2a170f" opacity=".18" filter="url(#${id}b2)" transform="translate(2 4)"/><path d="${head}" fill="${base}" filter="url(#${id}fz)"/><g clip-path="url(#${id}h)"><g filter="url(#${id}b1)">${P}${whiteFace}</g>${muzzle}${vol(head)}</g><g filter="url(#${id}fz)">${rim(head)}</g>
<g filter="url(#${id}b2)" fill="#ff8f8a" opacity=".5"><ellipse cx="70" cy="117" rx="12" ry="7"/><ellipse cx="170" cy="117" rx="12" ry="7"/></g>${[94, 146].map((x, i) => `<g transform="translate(${x} ${ey}) scale(${esz}) translate(${-x} ${-ey})">${eye(x, i)}</g>`).join('')}
<path d="${nose}" fill="url(#${id}n)" stroke="url(#${id}n)" stroke-width="3" stroke-linejoin="round"/><ellipse cx="118" cy="${C.flat ? 108.5 : 108}" rx="2.6" ry="1.4" fill="#fff" opacity=".7"/>${openMouth}<path d="${mouth}" fill="none" stroke="${face}" stroke-width="2.8" stroke-linecap="round"/>
<path d="M58 106l-26-5M58 115l-26 4M182 106l26-5M182 115l26 4" stroke="${whisk}" stroke-width="1.8" stroke-linecap="round" opacity=".75"/>
${stage === 4 ? `<path d="M106 133Q120 188 134 133Q120 140 106 133z" fill="#fff"/><path d="M106 133Q120 188 134 133Q120 140 106 133z" fill="url(#${id}v)"/>` : ''}${back && back[5] ? back[5](id) : ''}${W('neck') ? W('neck')[3](id) : ''}${W('hat') ? W('hat')[3](id) : ''}</g>
${mood === 'sleep' ? `<g font-family="Jua,sans-serif" fill="${INK}"><text x="190" y="52" font-size="24">z</text><text x="206" y="32" font-size="18">z</text></g>` : ''}</g>${extra}
${stage >= 3 ? stars('#fff3b0', [[24, 70, 9], [216, 94, 7], [30, 160, 5]]) : ''}</svg>`;
  }

  /* ── 강아지 ──
   * 색 5개(기본, 그늘, 무늬, 배, 주둥이), ear 귀(drop 늘어진, long 긴 털 귀, puff 곱슬 귀, prick 선 귀, big 큰 선 귀, small 작은 선 귀)
   * coat curly 곱슬·fluffy 복슬, pat 무늬(blaze 이마 흰 줄, ura 볼과 주둥이 흰색, saddle 등 검은 안장, patch 눈가 얼룩), tail 꼬리, top 머리 장식 */
  const D = (n, g, [base, shade, mark, belly, muz], o = {}) => ({ n, g, base, shade, mark, belly, muz, eye: '#4a2c1a', ear: 'drop', tail: 'up', pat: '', ...o });
  const DOG = {
    maltese: D('말티즈', '소형견', ['#fffdf9', '#ece3d9', '#ece3d9', '#ffffff', '#ffffff'], { ear: 'long', top: 'bow', t: ['small', 'long'] }),
    poodle: D('푸들', '소형견', ['#d99a62', '#b9773f', '#a8662f', '#e8b483', '#e5ad7c'], { ear: 'puff', coat: 'curly', top: 'puff', tail: 'pom', t: ['small', 'curly'] }),
    pomeranian: D('포메라니안', '소형견', ['#f3a34e', '#d9822a', '#c9721f', '#ffd9a8', '#ffd2a0'], { ear: 'small', coat: 'fluffy', tail: 'curl', t: ['small', 'long'] }),
    bichon: D('비숑', '소형견', ['#ffffff', '#ebe6e0', '#ebe6e0', '#ffffff', '#ffffff'], { ear: 'puff', coat: 'curly', tail: 'pom', t: ['small', 'curly'] }),
    shihtzu: D('시츄', '소형견', ['#fffaf3', '#e9ddd0', '#c99250', '#ffffff', '#ffffff'], { ear: 'long', pat: 'patch', flat: 1, top: 'bow', tail: 'curl', t: ['flat', 'long'] }),
    chihuahua: D('치와와', '소형견', ['#ecc58f', '#d3a466', '#b9864a', '#fbe8cc', '#f6dcb4'], { ear: 'big', eyeBig: 1, t: ['small', 'short'] }),
    dachshund: D('닥스훈트', '소형견', ['#a2592b', '#7e3f19', '#5e2d10', '#c07a46', '#b46e3c'], { ear: 'drop', leg: 1, long: 1, t: ['long', 'short'] }),
    dmix: D('믹스', '중·대형견', ['#f6e6c6', '#e0c69a', '#d9b27a', '#fffaf0', '#fffaf2'], { ear: 'drop', coat: 'fluffy', t: ['mix', 'short'] }),
    corgi: D('웰시코기', '중·대형견', ['#e8954a', '#c97428', '#b5631c', '#ffffff', '#ffffff'], { ear: 'big', pat: 'blaze', leg: 1, long: 1, tail: 'stub', t: ['long', 'short'] }),
    jindo: D('진돗개', '중·대형견', ['#f3dfb8', '#dcc293', '#c9a670', '#fffaf0', '#fff7ea'], { ear: 'prick', tail: 'curl', t: ['spitz', 'short'] }),
    shiba: D('시바견', '중·대형견', ['#df8a3e', '#bf6a22', '#a9591a', '#fff6ea', '#fff6ea'], { ear: 'prick', pat: 'ura', tail: 'curl', t: ['spitz', 'short'] }),
    beagle: D('비글', '중·대형견', ['#c98a4a', '#a96a2e', '#2b2220', '#ffffff', '#ffffff'], { ear: 'drop', pat: 'saddle', t: ['other', 'short'] }),
    golden: D('골든 리트리버', '중·대형견', ['#e8b066', '#c98d42', '#b57a32', '#f6d29a', '#f1c98d'], { ear: 'drop', tail: 'plume', big: 1, t: ['big', 'long'] }),
  };
  const DEAR = {
    drop: 'M78 50C54 44 40 62 41 94C42 118 55 128 64 117C71 102 74 80 86 58z',
    long: 'M80 48C52 42 34 68 35 108C36 140 50 154 62 140C69 120 72 88 88 56z',
    prick: 'M64 66L60 16Q62 6 72 12L104 46z', big: 'M60 74L44 6Q46-4 58 2L108 48z', small: 'M70 56L66 26Q68 18 76 22L100 46z',
  };
  const ring = (cx, cy, rx, ry, n, r, from = 0, to = 360) => Array.from({ length: n }, (_, i) => { const a = (from + (to - from) * i / (to - from === 360 ? n : n - 1)) * Math.PI / 180; return `<circle cx="${n1(cx + rx * Math.cos(a))}" cy="${n1(cy + ry * Math.sin(a))}" r="${r}"/>`; }).join('');

  function dog({ fur = 'maltese', stage = 2, mood = 'calm', wear = {}, look = {} } = {}) {
    const C = DOG[fur] || DOG.maltese, id = 'd' + ++uid, L = look || {}, { mark, belly, pat } = C;
    const base = L.body || C.base, shade = L.body ? mix(L.body, '#000000', .16) : C.shade, muzC = L.body ? mix(L.body, '#ffffff', .5) : C.muz;
    const dark = rgb(base).reduce((a, b) => a + b) / 3 < 90, face = dark ? '#f6e9dc' : mix(shade, INK, .82);
    const eyeCol = [L.eye || C.eye, L.eye2 || L.eye || C.eye], earC = L.ear || (pat === 'patch' ? mark : base), tailC = L.tail || base;
    const esz = (L.eyeSize || 1) * (C.eyeBig ? 1.12 : 1), es = L.earSize || 1, ey = C.flat ? 94 : 90;
    const [hs, bs] = [[1.2, .78], [1.13, .9], [1.08, 1], [1.08, 1], [1.08, 1.02]][stage] || [1, 1], ly = C.leg ? .82 : 1, sx = C.long ? 1.1 : C.big ? 1.06 : 1;
    const W = s => wear[s] && WEAR[wear[s]] && WEAR[wear[s]][1] === s ? WEAR[wear[s]] : null, back = W('back');
    const wave = mood === 'happy', WP = [pat === 'saddle' || pat === 'blaze' ? belly : mix(base, '#ffffff', .25), '#4a3228'];
    const sad = mood === 'sad', B = 'M66 226C44 172 74 126 120 126S196 172 174 226z', soft = C.coat === 'curly' || C.coat === 'fluffy';
    const edge = dark ? '#0d0a0b' : mix(shade, '#4a2a18', .6);
    // 모양 = 외곽선용(굵은 테두리) 위에 같은 모양을 털색으로 덮어 바깥쪽 절반만 선으로 남긴다
    const shape = (s, fill, extra = '') => `<g filter="url(#${id}fz)"><g fill="${edge}" stroke="${edge}" stroke-width="4.4" opacity=".85">${s}</g><g fill="${fill}"${extra}>${s}</g></g>`;
    const headS = soft ? `<ellipse cx="120" cy="94" rx="62" ry="52"/>${ring(120, 94, 60, 50, 16, C.coat === 'curly' ? 13 : 11)}` : `<ellipse cx="120" cy="94" rx="${C.flat ? 66 : 64}" ry="54"/>`;
    const bodyS = `<path d="${B}"/>${soft ? ring(120, 182, 52, 50, 12, 14, 180, 360) + ring(120, 186, 54, 36, 5, 14, 10, 170) : ''}`;
    const vol = `fill="url(#${id}v)"`;
    // 눈: 강아지는 둥글고 짙은 눈동자
    const eye = {
      sleep: x => `<path d="M${x - 11} ${ey}q11 10 22 0" fill="none" stroke="${dark ? '#f6e9dc' : face}" stroke-width="4.2" stroke-linecap="round"/>`,
    }[mood] || ((x, i) => {
      const ry = sad ? 13 : 16.5, c = eyeCol[i];
      return `<ellipse cx="${x}" cy="${ey}" rx="16.6" ry="${ry + 1.6}" fill="#140d0a"/><ellipse cx="${x}" cy="${ey + .5}" rx="15" ry="${ry}" fill="url(#${id}e${i})"/><ellipse cx="${x}" cy="${ey + 1.5}" rx="9" ry="${sad ? 8 : 10.5}" fill="#120c0a"/><ellipse cx="${x}" cy="${ey + .5}" rx="15" ry="${ry}" fill="url(#${id}l)"/>
<path d="M${x - 8} ${n1(ey + ry * .5)}Q${x} ${n1(ey + ry * 1.05)} ${x + 8} ${n1(ey + ry * .5)}" fill="none" stroke="${mix(c, '#ffffff', .6)}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
<ellipse cx="${x - 5}" cy="${n1(ey - ry * .38)}" rx="6.4" ry="7" fill="#fff"/><circle cx="${x + 5.5}" cy="${n1(ey + ry * .42)}" r="2.4" fill="#fff"/><path d="${spark(x + 6, n1(ey - ry * .5), 3)}" fill="#fff" opacity=".9"/>${sad ? `<path d="M${x - 11} ${x < 120 ? ey - 20 : ey - 26}l22 ${x < 120 ? -6 : 6}" stroke="${face}" stroke-width="3.2" stroke-linecap="round"/>` : ''}`;
    });
    const P = {
      blaze: `<path d="M120 46Q112 66 106 100H134Q128 66 120 46z" fill="${belly}"/>`,
      ura: `<ellipse cx="82" cy="116" rx="20" ry="14" fill="${belly}"/><ellipse cx="158" cy="116" rx="20" ry="14" fill="${belly}"/><path d="M120 60Q114 80 110 100H130Q126 80 120 60z" fill="${belly}" opacity=".7"/>`,
      saddle: `<path d="M120 46Q112 66 106 100H134Q128 66 120 46z" fill="${belly}"/>`,
      patch: `<ellipse cx="92" cy="${ey}" rx="24" ry="20" fill="${mark}" opacity=".75"/><ellipse cx="148" cy="${ey}" rx="24" ry="20" fill="${mark}" opacity=".75"/><path d="M120 40Q112 70 112 100H128Q128 70 120 40z" fill="${belly}"/>`,
    }[pat] || '';
    const bodyPat = pat === 'saddle' ? `<path d="M60 158Q120 128 180 158L186 196Q120 176 54 196z" fill="${mark}"/>` : '';
    const muz = `<ellipse cx="120" cy="${C.flat ? 112 : 117}" rx="${C.flat ? 25 : 29}" ry="${C.flat ? 16 : 20}" fill="${muzC}" filter="url(#${id}b2)"/>`;
    const ny = C.flat ? 104 : 108, noseD = `M108 ${ny}Q120 ${ny - 5} 132 ${ny}Q132 ${ny + 9} 120 ${ny + 12}Q108 ${ny + 9} 108 ${ny}z`;
    const noseC = L.nose ? [mix(L.nose, '#ffffff', .3), mix(L.nose, '#000000', .3)] : ['#5a4038', '#160e0b'];
    const my = ny + 12, mouth = sad ? `<path d="M110 ${my + 10}q10-8 20 0" fill="none" stroke="${face}" stroke-width="2.8" stroke-linecap="round"/>`
      : mood === 'happy' ? `<path d="M120 ${my}v3" stroke="${face}" stroke-width="2.6"/><path d="M107 ${my + 3}Q120 ${my + 24} 133 ${my + 3}Q120 ${my + 7} 107 ${my + 3}z" fill="#7a2730"/><path d="M113 ${my + 9}q7 16 14 0q-7-3-14 0z" fill="#ff8f9a"/><path d="M120 ${my + 10}v8" stroke="#e46b7b" stroke-width="1.5"/>`
      : `<path d="M120 ${my}v4M109 ${my + 3}q5 6 11 1q6 5 11-1" fill="none" stroke="${face}" stroke-width="2.6" stroke-linecap="round"/>`;
    const earD = DEAR[C.ear], hang = ['drop', 'long'].includes(C.ear);
    const oneEar = C.ear === 'puff' ? shape(`<circle cx="62" cy="70" r="13"/><circle cx="52" cy="88" r="15"/><circle cx="50" cy="108" r="14"/><circle cx="56" cy="125" r="12"/>`, earC) + `<g ${vol}><circle cx="52" cy="98" r="24"/></g>`
      : `<path d="${earD}" fill="${earC}" filter="url(#${id}fz)"/><path d="${earD}" ${vol}/><path d="${earD}" fill="none" stroke="${edge}" stroke-width="2" opacity=".55"/>${hang ? '' : `<path d="${earD}" fill="url(#${id}p)" transform="translate(84 46) scale(.62) translate(-84 -46)" opacity=".9"/>`}`;
    const ears = [0, 1].map(m => `<g transform="${m ? 'matrix(-1 0 0 1 240 0) ' : ''}translate(84 58) scale(${es}) translate(-84 -58)">${oneEar}</g>`).join('');
    const top = W('hat') ? '' : C.top === 'puff' ? shape(`<circle cx="104" cy="44" r="15"/><circle cx="120" cy="34" r="17"/><circle cx="136" cy="44" r="15"/>`, base) + `<g ${vol}><circle cx="120" cy="40" r="24"/></g>`
      : C.top === 'bow' ? `<g filter="url(#${id}b0)" transform="translate(120 46)"><path d="M0 0L-18-10Q-22 0-18 10z" fill="#ff8fb1"/><path d="M0 0L18-10Q22 0 18 10z" fill="#ff8fb1"/><circle r="5" fill="#ff6f9a"/><path d="M-16-6Q-12-2-14 4" stroke="#fff" stroke-width="2" fill="none" opacity=".6"/></g>` : '';
    const T = { up: 'M164 198Q200 188 206 148', curl: 'M164 194Q214 192 206 156Q198 136 180 150', plume: 'M164 202Q214 198 210 150', stub: 'M166 198q12-2 16-12', pom: 'M164 198Q196 190 202 158' }[C.tail];
    const tw = { plume: 30, stub: 18, pom: 14, curl: 22, up: 20 }[C.tail] || 20;
    const tail = `<g class="tail" fill="none" stroke-linecap="round" filter="url(#${id}fz)"><path d="${T}" stroke="${mix(tailC, '#000000', .25)}" stroke-width="${tw}"/><path d="${T}" stroke="${tailC}" stroke-width="${tw - 6}" transform="translate(-1.5 -1.5)"/><path d="${T}" stroke="#fff" stroke-width="4" opacity="${dark ? .18 : .35}" transform="translate(-4 -3)" filter="url(#${id}b1)"/></g>${C.tail === 'pom' ? shape(ring(204, 150, 8, 8, 6, 9) + '<circle cx="204" cy="150" r="10"/>', tailC) : ''}`;
    const paw = pat === 'saddle' || pat === 'blaze' ? belly : base;
    const extra = stage === 4 ? `<g fill="#fff" filter="url(#${id}b1)"><path d="M30 232q-12-22 16-22q10-18 34-8q22-16 44-2q28-14 42 4q30-4 32 12q18 4 8 18z"/></g>` : '';
    const grad = (i, c) => `<radialGradient id="${id}e${i}" cx=".5" cy=".66" r=".64"><stop offset="0" stop-color="${mix(c, '#ffffff', .45)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c, '#000000', .55)}"/></radialGradient>`;
    const blur = (k, s) => `<filter id="${id}b${k}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${s}"/></filter>`;
    return `<svg viewBox="0 0 240 240" role="img" aria-label="${C.n} 강아지" class="cat dog ${mood}">
<defs>${back || W('neck') || W('hat') ? itemDefs(id) : ''}<clipPath id="${id}h">${headS}</clipPath><clipPath id="${id}c">${bodyS}</clipPath>${blur(1, .9)}${blur(2, 2.4)}${blur(5, 5)}<filter id="${id}fz" filterUnits="userSpaceOnUse" x="-30" y="-50" width="300" height="320"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="${id}b0" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="1" dy="2" stdDeviation="1.4" flood-color="#2a170f" flood-opacity=".3"/></filter>
<radialGradient id="${id}v" cx=".36" cy=".28" r=".82"><stop offset="0" stop-color="#fff" stop-opacity="${dark ? .28 : .5}"/><stop offset=".38" stop-color="#fff" stop-opacity="0"/><stop offset=".68" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${dark ? .35 : .26}"/></radialGradient>
<linearGradient id="${id}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".45" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd2cd"/><stop offset="1" stop-color="#f59a9e"/></linearGradient>
<radialGradient id="${id}n" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${noseC[0]}"/><stop offset="1" stop-color="${noseC[1]}"/></radialGradient>${grad(0, eyeCol[0])}${grad(1, eyeCol[1])}</defs>
<ellipse cx="120" cy="229" rx="76" ry="9" fill="#3a2418" opacity=".22" filter="url(#${id}b5)"/>
<g transform="translate(0 ${stage === 4 ? -12 : 0})"><g transform="translate(120 228) scale(${n1(bs * sx * 100) / 100} ${n1(bs * ly * 100) / 100}) translate(-120 -228)">${back ? back[3](id) : ''}${tail}
${shape(bodyS, base)}<g clip-path="url(#${id}c)"><g filter="url(#${id}b1)">${bodyPat}</g><ellipse cx="120" cy="186" rx="32" ry="44" fill="${belly}" filter="url(#${id}b2)"/><rect x="40" y="110" width="160" height="130" ${vol}/><ellipse cx="120" cy="138" rx="52" ry="14" fill="#2a170f" opacity=".3" filter="url(#${id}b5)"/></g>
${wave ? waveArm(base, edge, WP[0], WP[1]) : ''}${[96, 144].filter(x => !wave || x !== 96).map(x => `<ellipse cx="${x}" cy="230" rx="18" ry="4" fill="#2a170f" opacity=".3" filter="url(#${id}b2)"/><ellipse cx="${x}" cy="220" rx="19" ry="12.5" fill="${paw}"/><ellipse cx="${x}" cy="220" rx="19" ry="12.5" ${vol} stroke="${edge}" stroke-width="1.6" stroke-opacity=".5"/><path d="M${x - 5} 218v6M${x + 5} 218v6" stroke="${mix(paw, '#000000', .3)}" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('')}</g>
<g transform="translate(0 ${n1((1 - bs * ly) * 92)}) translate(120 150) scale(${hs}) translate(-120 -150)">
${hang || C.ear === 'puff' ? '' : ears}<g filter="url(#${id}b2)" opacity=".18" transform="translate(2 4)" fill="#2a170f">${headS}</g>${shape(headS, base)}${top}
<g clip-path="url(#${id}h)"><g filter="url(#${id}b1)">${P}</g>${muz}<rect x="50" y="36" width="140" height="120" ${vol}/></g>
${hang || C.ear === 'puff' ? ears : ''}
<g filter="url(#${id}b2)" fill="#ff8f8a" opacity=".45"><ellipse cx="74" cy="114" rx="11" ry="6.5"/><ellipse cx="166" cy="114" rx="11" ry="6.5"/></g>${[94, 146].map((x, i) => `<g transform="translate(${x} ${ey}) scale(${n1(esz * 100) / 100}) translate(${-x} ${-ey})">${eye(x, i)}</g>`).join('')}
<path d="${noseD}" fill="url(#${id}n)"/><ellipse cx="114" cy="${ny + 1}" rx="4" ry="2.2" fill="#fff" opacity=".55"/>${mouth}
${stage === 4 ? `<path d="M106 133Q120 188 134 133Q120 140 106 133z" fill="#fff"/><path d="M106 133Q120 188 134 133Q120 140 106 133z" ${vol}/>` : ''}${back && back[5] ? back[5](id) : ''}${W('neck') ? W('neck')[3](id) : ''}${W('hat') ? W('hat')[3](id) : ''}</g>
${mood === 'sleep' ? `<g font-family="Jua,sans-serif" fill="${INK}"><text x="190" y="52" font-size="24">z</text><text x="206" y="32" font-size="18">z</text></g>` : ''}</g>${extra}
${stage >= 3 ? stars('#fff3b0', [[24, 70, 9], [216, 94, 7], [30, 160, 5]]) : ''}</svg>`;
  }
  /* ── 그림 캐릭터 ── 첫 화면 그림에서 오려 낸 고양이·강아지. 생김새를 바꾸지 않았을 때만 쓴다
   * 모두 원본 그림 픽셀 기준: cx 머리 가운데 x, top 정수리 [x, y], tilt 고개 기울기(도), hw 머리 폭, charm 목걸이 장식 [x, y], eyes 눈 [x, y, 눈동자 반지름] */
  const RASTER = {
    'cat:cheese': { src: 'img/pet-cat-cheese.webp', w: 403, h: 600, cx: 252, top: [244, 51], tilt: -13, hw: 297, charm: [311, 360], eyes: [[219, 188, 14], [326, 164, 14]] },
    'dog:dmix': { src: 'img/pet-dog-dmix.webp', w: 415, h: 600, cx: 188, top: [191, 9], tilt: 10, hw: 314, charm: [136, 354], eyes: [[111, 141, 14], [221, 161, 14]] },
    'cat:persian': { src: 'img/pet-cat-persian.webp', w: 433, h: 600, cx: 225, top: [199, 40], tilt: -8, hw: 269, charm: [268, 310], eyes: [[167, 159, 14], [262, 146, 14]] },
    'cat:bengal': { src: 'img/pet-cat-bengal.webp', w: 424, h: 600, cx: 199, top: [182, 72], tilt: -16, hw: 259, charm: [258, 336], eyes: [[167, 189, 14], [257, 164, 14]] },
    'cat:russian': { src: 'img/pet-cat-russian.webp', w: 419, h: 600, cx: 199, top: [195, 76], tilt: -8, hw: 249, charm: [263, 326], eyes: [[162, 192, 14], [257, 178, 14]] },
    'cat:british': { src: 'img/pet-cat-british.webp', w: 456, h: 600, cx: 236, top: [211, 51], tilt: -12, hw: 280, charm: [275, 329], eyes: [[186, 173, 14], [284, 152, 14]] },
    'cat:fold': { src: 'img/pet-cat-fold.webp', w: 468, h: 600, cx: 238, top: [201, 19], tilt: -17, hw: 303, charm: [294, 316], eyes: [[185, 155, 14], [290, 122, 14]] },
    'cat:munchkin': { src: 'img/pet-cat-munchkin.webp', w: 466, h: 600, cx: 229, top: [213, 61], tilt: -16, hw: 293, charm: [291, 364], eyes: [[195, 196, 14], [299, 166, 14]] },
    'cat:mainecoon': { src: 'img/pet-cat-mainecoon.webp', w: 406, h: 600, cx: 196, top: [176, 88], tilt: -14, hw: 235, charm: [246, 341], eyes: [[160, 199, 14], [242, 179, 14]] },
    'cat:siam': { src: 'img/pet-cat-siam.webp', w: 426, h: 600, cx: 203, top: [193, 72], tilt: -19, hw: 263, charm: [263, 331], eyes: [[183, 200, 14], [278, 168, 14]] },
    'cat:abyssinian': { src: 'img/pet-cat-abyssinian.webp', w: 427, h: 600, cx: 199, top: [199, 85], tilt: -16, hw: 240, charm: [278, 335], eyes: [[181, 195, 14], [273, 168, 14]] },
    'cat:angora': { src: 'img/pet-cat-angora.webp', w: 432, h: 600, cx: 187, top: [208, 61], tilt: 11, hw: 255, charm: [152, 314], eyes: [[144, 151, 14], [233, 169, 14]] },
    'dog:poodle': { src: 'img/pet-dog-poodle.webp', w: 450, h: 600, cx: 205, top: [219, 20], tilt: 5, hw: 300, charm: [187, 360], eyes: [[153, 156, 14], [260, 165, 14]] },
    'dog:pomeranian': { src: 'img/pet-dog-pomeranian.webp', w: 465, h: 600, cx: 214, top: [226, 43], tilt: 4, hw: 291, charm: [201, 381], eyes: [[164, 176, 14], [268, 184, 14]] },
    'dog:bichon': { src: 'img/pet-dog-bichon.webp', w: 439, h: 600, cx: 205, top: [219, 35], tilt: 7, hw: 291, charm: [176, 365], eyes: [[150, 164, 14], [253, 177, 14]] },
    'dog:shihtzu': { src: 'img/pet-dog-shihtzu.webp', w: 452, h: 600, cx: 216, top: [236, 65], tilt: 6, hw: 311, charm: [202, 384], eyes: [[167, 191, 14], [277, 203, 14]] },
    'dog:chihuahua': { src: 'img/pet-dog-chihuahua.webp', w: 423, h: 600, cx: 216, top: [209, 89], tilt: 7, hw: 251, charm: [171, 392], eyes: [[125, 215, 14], [260, 231, 14]] },
    'dog:dachshund': { src: 'img/pet-dog-dachshund.webp', w: 466, h: 600, cx: 232, top: [257, 7], tilt: 12, hw: 347, charm: [187, 347], eyes: [[174, 100, 14], [295, 125, 14]] },
    'dog:corgi': { src: 'img/pet-dog-corgi.webp', w: 420, h: 600, cx: 179, top: [178, 95], tilt: -15, hw: 264, charm: [261, 369], eyes: [[157, 205, 12], [250, 180, 12]] },
    'dog:jindo': { src: 'img/pet-dog-jindo.webp', w: 444, h: 600, cx: 217, top: [227, 60], tilt: 9, hw: 261, charm: [174, 360], eyes: [[161, 158, 14], [258, 173, 14]] },
    'dog:shiba': { src: 'img/pet-dog-shiba.webp', w: 457, h: 600, cx: 213, top: [211, 49], tilt: 3, hw: 295, charm: [181, 342] },
    'dog:beagle': { src: 'img/pet-dog-beagle.webp', w: 459, h: 600, cx: 232, top: [205, 6], tilt: -13, hw: 330, charm: [283, 324], eyes: [[172, 129, 14], [287, 102, 14]] },
    'dog:golden': { src: 'img/pet-dog-golden.webp', w: 471, h: 600, cx: 243, top: [250, 5], tilt: 9, hw: 300, charm: [192, 327], eyes: [[179, 110, 14], [285, 127, 14]] },
    'cat:mackerel': { src: 'img/pet-cat-mackerel.webp', w: 455, h: 600, cx: 223, top: [207, 60], tilt: -11, hw: 272, charm: [285, 343], eyes: [[182, 190, 14], [277, 172, 14]] },
    'cat:calico': { src: 'img/pet-cat-calico.webp', w: 455, h: 600, cx: 223, top: [204, 58], tilt: -14, hw: 286, charm: [279, 349], eyes: [[185, 194, 14], [284, 170, 14]] },
    'cat:black': { src: 'img/pet-cat-black.webp', w: 446, h: 600, cx: 219, top: [203, 56], tilt: -12, hw: 286, charm: [268, 326], eyes: [[175, 190, 14], [282, 168, 14]] },
    'cat:white': { src: 'img/pet-cat-white.webp', w: 460, h: 600, cx: 231, top: [207, 53], tilt: -15, hw: 291, charm: [281, 347], eyes: [[188, 190, 14], [292, 163, 14]] },
    'cat:gray': { src: 'img/pet-cat-gray.webp', w: 453, h: 600, cx: 224, top: [203, 57], tilt: -14, hw: 286, charm: [278, 346], eyes: [[182, 191, 14], [284, 165, 14]] },
    'cat:ragdoll': { src: 'img/pet-cat-ragdoll.webp', w: 504, h: 600, cx: 311, top: [261, 53], tilt: -12, hw: 266, charm: [333, 318], eyes: [[233, 153, 14], [326, 134, 14]] },
    'dog:maltese': { src: 'img/pet-dog-maltese.webp', w: 536, h: 600, cx: 279, top: [279, 8], tilt: 10, hw: 344, charm: [205, 379], eyes: [[191, 152, 14], [312, 173, 14]] },
    'cat:tuxedo': { src: 'img/pet-cat-tuxedo.webp', w: 510, h: 600, cx: 303, top: [266, 55], tilt: -8, hw: 272, charm: [323, 325], eyes: [[228, 151, 14], [329, 136, 14]] },
  };
  // 그림 캐릭터는 목줄을 이미 매고 있어서 장식만 그 자리에 겹쳐 단다 (가운데가 0,0)
  const CHARM = {
    bell: u => `<g filter="url(#${u}ds)"><circle r="14" fill="url(#${u}goldR)"/><path d="M-13 1h26" stroke="#9a6a10" stroke-width="2.4"/><circle cy="7" r="2.8" fill="#6e4507"/>${shine(-5, -6.5, 4.6, 3, -20)}</g>`,
    pouch: u => `<g filter="url(#${u}ds)"><path d="M-8-12q-5-7 1-8q4 3 7 0q3 3 7 0q6 1 1 8z" fill="url(#${u}red)"/><path d="M-8-11Q-20 14 0 16Q20 14 8-11z" fill="url(#${u}redR)"/><path d="M-9-11.5h18" stroke="url(#${u}gold)" stroke-width="4" stroke-linecap="round"/><circle cy="3" r="5.5" fill="url(#${u}goldR)"/>${shine(-8, 0, 2.2, 5, 15)}</g>`,
  };
  function painted(R, { sp, fur, stage = 2, mood = 'calm', wear = {}, look = {} }) {
    const L = look || {}, id = 'p' + ++uid, k = 226 / R.h, x0 = n1(120 - R.cx * k), sc = ([.8, .9, 1, 1, 1.03][stage] || 1) * (L.size || 1);
    const moodF = mood === 'sleep' ? 'brightness(.78) saturate(.85)' : mood === 'sad' ? 'saturate(.7) brightness(.92)' : '';
    const filt = [L.hue ? `hue-rotate(${L.hue}deg)` : '', L.sat ? `saturate(${L.sat})` : '', L.bright ? `brightness(${L.bright})` : '', moodF].filter(Boolean).join(' ');
    const img = extra => `<image href="${R.src}" x="${x0}" y="8" width="${n1(R.w * k)}" height="226"${filt ? ` style="filter:${filt}"` : ''}${extra}/>`;
    // 눈: 눈 둘레만 원본(털 색 안 입힌) 그림을 확대해 덮는다. 가장자리는 흐리게 섞는다
    const es = L.eyeSize || 1, eyes = R.eyes && (es !== 1 || L.tint) ? R.eyes : [];
    const eyeDefs = eyes.length ? `<radialGradient id="${id}eg"><stop offset=".62" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>${eyes.map(([ex, ey, r], i) => `<mask id="${id}m${i}"><circle cx="${n1(x0 + ex * k)}" cy="${n1(8 + ey * k)}" r="${n1(r * 2.1 * k * es)}" fill="url(#${id}eg)"/></mask>`).join('')}` : '';
    const eyePatch = eyes.map(([ex, ey], i) => { const cx = n1(x0 + ex * k), cy = n1(8 + ey * k); return `<g mask="url(#${id}m${i})">${img(` transform="translate(${cx} ${cy}) scale(${es}) translate(${-cx} ${-cy})"`)}</g>`; }).join('');
    const W = s => wear[s] && WEAR[wear[s]] && WEAR[wear[s]][1] === s ? WEAR[wear[s]] : null, back = W('back'), hat = W('hat'), charm = W('neck') && CHARM[wear.neck];
    const at = ([x, y]) => [n1(x0 + x * k), n1(8 + y * k)], [tx, ty] = at(R.top), [nx, ny] = at(R.charm);
    // 등 아이템: 몸은 고개와 반대로 기울어 있어서, 목걸이에서 몸통 가운데 쪽으로 옮기고 몸 기울기만큼 돌린다
    const cape = wear.back === 'cape', tl = Math.max(-11, Math.min(11, R.tilt)), bx = n1(nx + tl * 4 * k), lean = n1(-tl * .9);
    const name = (sp === 'dog' ? DOG : FUR)[fur].n;
    return `<svg viewBox="0 0 240 240" role="img" aria-label="${name} ${sp === 'dog' ? '강아지' : '고양이'}" class="cat painted ${mood}">
<defs>${back || hat || charm ? itemDefs(id) : ''}<filter id="${id}b5" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter><filter id="${id}b9" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16"/></filter>${L.tint ? `<filter id="${id}t" color-interpolation-filters="sRGB"><feFlood flood-color="${L.tint}"/><feComposite in2="SourceAlpha" operator="in" result="f"/><feBlend in="f" in2="SourceGraphic" mode="color" result="b"/><feComposite in="b" in2="SourceGraphic" operator="arithmetic" k2="${L.tintAmt ?? .6}" k3="${n1(1 - (L.tintAmt ?? .6))}"/></filter>` : ''}${eyeDefs}</defs>
<ellipse cx="120" cy="231" rx="66" ry="8" fill="#3a2418" opacity=".25" filter="url(#${id}b5)"/>
${L.aura ? `<ellipse cx="120" cy="128" rx="92" ry="100" fill="${L.aura}" opacity=".55" filter="url(#${id}b9)"/>${stars(L.aura, [[30, 60, 6], [212, 80, 5], [24, 170, 4], [214, 190, 5]])}` : ''}
<g transform="translate(120 234) scale(${n1(sc * 100) / 100}) translate(-120 -234)"><g${L.flip ? ' transform="matrix(-1 0 0 1 240 0)"' : ''}><g class="pimg">
${back ? `<g transform="translate(${bx} ${n1(ny - (cape ? 14 : -4))}) rotate(${lean}) scale(${cape ? .92 : .95}) translate(-120 -${cape ? 138 : 162})">${back[3](id)}</g>` : ''}
<g${L.tint ? ` filter="url(#${id}t)"` : ''}>${img('')}</g>${eyePatch}
${charm ? `<g transform="translate(${nx} ${ny}) rotate(${n1(R.tilt / 2)})">${charm(id)}</g>` : ''}
${hat ? `<g transform="translate(${tx} ${ty}) rotate(${R.tilt}) scale(${n1(R.hw * k / 136 * 100) / 100}) translate(-120 -38)">${hat[3](id)}</g>` : ''}</g></g></g>
${mood === 'sleep' ? `<g font-family="Jua,sans-serif" fill="#fff4dd" stroke="#2c2a6e" stroke-width="3" paint-order="stroke"><text x="186" y="52" font-size="26">z</text><text x="204" y="30" font-size="19">z</text></g>` : ''}
${stage >= 3 ? stars('#fff3b0', [[24, 70, 9], [216, 94, 7], [30, 160, 5]]) : ''}</svg>`;
  }
  const pet = o => {
    const sp = o?.sp === 'dog' ? 'dog' : 'cat', R = RASTER[sp + ':' + (o?.fur || (sp === 'dog' ? 'maltese' : 'cheese'))];
    return R ? painted(R, { ...o, sp, fur: o?.fur || (sp === 'dog' ? 'maltese' : 'cheese') }) : sp === 'dog' ? dog(o) : cat(o);
  };
  const breeds = sp => sp === 'dog' ? DOG : FUR;

  /* ── 방: 창밖은 달과 별, 떠다니는 기구가 있는 꿈나라. 원근 바닥, 창빛, 물건마다 빛과 그림자로 입체감 ── */
  const STARS = [[18, 30, 4], [52, 14, 3], [130, 22, 3.5], [176, 52, 2.5], [228, 18, 4], [250, 112, 3], [356, 24, 3], [388, 70, 3.5], [96, 76, 2.5], [160, 102, 3], [372, 128, 2.5], [40, 110, 3], [208, 80, 2]];
  // 공통 재질: v 구(공) 음영, y 원기둥 음영, ds 그림자, bl 흐림
  const roomDefs = r => `<radialGradient id="${r}v" cx=".35" cy=".28" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".6"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></radialGradient>
<linearGradient id="${r}y" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".3" stop-color="#fff" stop-opacity=".3"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".35"/></linearGradient>
<filter id="${r}ds" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="2" dy="4" stdDeviation="3" flood-color="#3a1d0e" flood-opacity=".3"/></filter>
<filter id="${r}bl" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>`;
  const ball = (r, x, y, rad, c, extra = '') => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${c}"${extra}/><circle cx="${x}" cy="${y}" r="${rad}" fill="url(#${r}v)"/>`;
  function vista(r, t, sea) {
    const { night, dusk } = t;
    const balloon = (x, y, s, c) => `<g class="fl" transform="translate(${x} ${y}) scale(${s})"><path d="M-6 14l4 14M6 14l-4 14" stroke="#c9b9a8" stroke-width="1.5"/><rect x="-5" y="27" width="10" height="7" rx="2" fill="#b87a4b"/><rect x="-5" y="27" width="10" height="7" rx="2" fill="url(#${r}y)"/>${ball(r, 0, 0, 17, c)}<path d="M-17 0Q0 8 17 0M0-17Q-8 0 0 17M0-17Q8 0 0 17" fill="none" stroke="#0000001a" stroke-width="1.5"/></g>`;
    let s = `<path d="M0 0h400v240H0z" fill="url(#${r}s)"/>${stars(night ? '#fff8d6' : '#ffffff', night ? STARS : STARS.slice(0, 7))}
<circle cx="306" cy="66" r="80" fill="url(#${r}g)"/>${ball(r, 306, 66, 46, night ? '#fff4cc' : '#f2f6ff')}<g fill="#7a86b8" opacity=".14"><circle cx="292" cy="52" r="9"/><circle cx="322" cy="80" r="12"/><circle cx="318" cy="46" r="5"/><circle cx="288" cy="86" r="5"/></g>
<g transform="translate(64 50) rotate(-18)"><ellipse rx="25" ry="6" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/>${ball(r, 0, 0, 13, '#f7b9cf')}<path d="M-24 1a24 5 0 0 0 48 0" fill="none" stroke="#fff" stroke-width="3" opacity=".95"/></g>${ball(r, 196, 34, 7, '#c7d3ff')}
<g stroke="#fff" stroke-linecap="round"><path class="sh" d="M240 30l46-18" stroke-width="2.5"/><path class="sh d2" d="M120 60l40-16" stroke-width="2"/></g>
${balloon(156, 92, .9, '#fff7f0')}${balloon(250, 136, .6, '#ffe1cc')}${balloon(36, 150, .5, '#f1ecff')}`;
    if (sea) return s;
    const hill = night ? ['#3a5f78', '#2e4d63'] : dusk ? ['#b6c98e', '#8fb47a'] : ['#a8e0a0', '#7fcb83'];
    const flowers = [[20, 222, '#ff9fb8'], [44, 214, '#fff'], [70, 224, '#ffd36b'], [100, 216, '#ffb08a'], [128, 226, '#fff'], [160, 218, '#ff9fb8'], [196, 228, '#ffd36b'], [230, 218, '#c9b5ff'], [262, 226, '#fff'], [294, 214, '#ff9fb8'], [330, 224, '#ffd36b'], [362, 212, '#fff'], [388, 222, '#ffb08a']];
    return s + `<g transform="translate(316 132)"><g fill="${night ? '#5b5f9e' : '#c3cdf0'}"><path d="M0 46V14h10V46zM14 46V0h12V46zM30 46V18h10V46z"/><path d="M-2 14L5 0l7 14zM12 0L20-16 28 0zM28 18l7-12 7 12z"/><path d="M-4 46h50v6h-50z"/></g><path d="M0 46V14h10V46zM14 46V0h12V46zM30 46V18h10V46z" fill="url(#${r}y)"/></g>
<path d="M0 196Q100 154 200 184T400 172V240H0z" fill="${hill[0]}"/><path d="M0 196Q100 154 200 184T400 172V240H0z" fill="url(#${r}hl)"/><path d="M0 218Q120 190 230 212T400 202V240H0z" fill="${hill[1]}"/><path d="M0 218Q120 190 230 212T400 202V240H0z" fill="url(#${r}hl)"/>
<g>${flowers.map(([x, y, c]) => ball(r, x, y, 3.4, c)).join('')}</g>${night ? stars('#fff3a6', [[90, 196, 3], [210, 200, 3], [330, 190, 3]]) : ''}`;
  }

  function room(kind, hour) {
    const t = { night: hour < 6 || hour >= 19, dusk: hour >= 17 && hour < 19 }, r = 'r' + ++uid, N = t.night;
    const sky = kind === 'hanok' ? ['#121a40', '#3a3f86'] : N ? ['#16204d', '#4a4f9a'] : t.dusk ? ['#f78fa7', '#ffd39a'] : ['#6dbcf0', '#d8f1ff'];
    const lin = (id, a, b, v = 1, more = '') => `<linearGradient id="${r}${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"${more}><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    const fade = (id, c, a, b, v = 1) => `<linearGradient id="${r}${id}" x1="0" y1="0" x2="${v ? 0 : 1}" y2="${v ? 1 : 0}"><stop offset="0" stop-color="${c}" stop-opacity="${a}"/><stop offset="1" stop-color="${c}" stop-opacity="${b}"/></linearGradient>`;
    const defs = `<defs>${roomDefs(r)}${lin('s', sky[0], sky[1])}
<radialGradient id="${r}g"><stop offset=".4" stop-color="#fff6d0" stop-opacity="${N || kind === 'hanok' ? .55 : .35}"/><stop offset="1" stop-color="#fff6d0" stop-opacity="0"/></radialGradient>
${lin('w', N ? '#f3c2a6' : '#fff3ea', N ? '#e4a283' : '#ffd0ae')}${lin('sw', N ? '#c98466' : '#f2b896', N ? '#e7a888' : '#ffdcc4', 0)}${lin('sw2', N ? '#e7a888' : '#ffdcc4', N ? '#c98466' : '#f2b896', 0)}
${lin('f', N ? '#b07047' : '#d3925d', N ? '#7d4526' : '#a9622f')}${fade('ao', '#3a1d0e', .32, 0)}${fade('hl', '#ffffff', .25, 0)}${fade('bm', '#fff8e0', N ? .12 : .32, 0)}
<radialGradient id="${r}vg" cx=".5" cy=".38" r=".7"><stop offset=".55" stop-color="#3a1d0e" stop-opacity="0"/><stop offset="1" stop-color="#3a1d0e" stop-opacity=".22"/></radialGradient>
<linearGradient id="${r}cu" x1="0" y1="0" x2=".3" y2="0" spreadMethod="reflect"><stop offset="0" stop-color="#fffaf6"/><stop offset="1" stop-color="#f3cfb8"/></linearGradient>
<radialGradient id="${r}r" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#fff6ec"/><stop offset=".7" stop-color="#ffc39e"/><stop offset="1" stop-color="#f39a6b"/></radialGradient>
<clipPath id="${r}c"><path d="M104 200V100A96 88 0 0 1 296 100V200z"/></clipPath></defs>`;
    const talisman = `<g transform="translate(46 90) rotate(-3) scale(.74)" filter="url(#${r}ds)"><path d="M0 0h52v104H0z" fill="#fff3bd"/><path d="M0 0h52v104H0z" fill="url(#${r}v)" opacity=".6"/><path d="M6 6h40v92H6z" fill="none" stroke="${RED}" stroke-width="2.5"/><path d="M15 22l4-9 6 7h4l6-7 4 9q2 16-12 16T15 22zM26 44v40M14 54h24M16 66q10-8 20 0M16 78q10 10 20 0" fill="none" stroke="${RED}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>`;
    const bulbs = ['#ffd36b', '#ff9fb8', '#9fe3d0', '#c9b5ff', '#ffb08a'];
    const garland = `<path d="M0 10Q100 46 200 18T400 12" fill="none" stroke="#c9845f" stroke-width="2" filter="url(#${r}ds)"/><g>${[20, 58, 96, 134, 172, 228, 266, 304, 342, 380].map((x, i) => { const u = (x % 200) / 200, [a, b, c] = x < 200 ? [10, 46, 18] : [18, -10, 12], y = n1((1 - u) ** 2 * a + 2 * u * (1 - u) * b + u * u * c) + 6; return `<g class="tw"><circle cx="${x}" cy="${y}" r="9" fill="${bulbs[i % 5]}" opacity=".3" filter="url(#${r}bl)"/>${ball(r, x, y, 4.5, bulbs[i % 5])}</g>`; }).join('')}</g>`;
    const potion = (x, c, h) => `<g transform="translate(${x} 150)"><circle cy="-10" r="14" fill="${c}" opacity=".35" filter="url(#${r}bl)"/><path d="M-4 ${-h - 8}h8v${h - 6}a10 10 0 1 1-8 0z" fill="${c}"/><path d="M-4 ${-h - 8}h8v${h - 6}a10 10 0 1 1-8 0z" fill="url(#${r}v)"/><rect x="-5" y="${-h - 12}" width="10" height="6" rx="2" fill="#b87a4b"/><rect x="-5" y="${-h - 12}" width="10" height="6" rx="2" fill="url(#${r}y)"/><ellipse cx="-4" cy="-13" rx="2" ry="4" fill="#fff" opacity=".8"/></g>`;
    // 원근 바닥 널빤지: 소실점(200,140)으로 모이는 선
    const planks = (y0, c) => `<g stroke="${c}" stroke-width="2">${[-320, -230, -140, -50, 40, 130, 220, 310, 400, 490, 580, 670, 760].map(x => `<path d="M${n1(200 + (x - 200) * (y0 - 140) / 180)} ${y0}L${x} 320"/>`).join('')}</g>`;
    let s;
    if (kind === 'sea') {
      s = `<defs>${lin('sea', N ? '#3c7fa0' : '#8fe0ea', N ? '#16455f' : '#2b9fb8')}${lin('sand', '#fbe6ae', '#e4b462')}${lin('leaf', '#5fc27f', '#23774a')}</defs>` + vista(r, t, true) + `<path d="M0 138h400v100H0z" fill="url(#${r}sea)"/><path d="M0 138h400v8H0z" fill="#fff" opacity=".4"/>
<g transform="translate(84 92)" class="fl" filter="url(#${r}ds)"><path d="M-40 0Q0-10 40 0Q30 26 0 40Q-30 26-40 0z" fill="#b98a66"/><path d="M-40 0Q0-10 40 0Q30 26 0 40Q-30 26-40 0z" fill="url(#${r}y)"/><path d="M-42 0Q0-14 42 0Q0 6-42 0z" fill="#7fcb83"/><path d="M-14-2v-16" stroke="#8a5a34" stroke-width="4"/>${ball(r, -14, -24, 10, '#5fb878')}<path d="M8-2V-22h12V-2z" fill="#fff"/><path d="M14-2V-22h6V-2z" fill="#e8ddd6"/><path d="M6-22l8-10 8 10z" fill="#f39a6b"/><path d="M30 4v34" stroke="#bfe9ff" stroke-width="4" opacity=".8"/></g>
<g class="fl d2" transform="translate(220 64)" filter="url(#${r}ds)"><path d="M0 0Q20-22 50-10Q66-4 70 6Q50 4 46 14Q26 20 0 0z" fill="#9fc7ef"/><path d="M0 0Q20-22 50-10Q66-4 70 6Q50 4 46 14Q26 20 0 0z" fill="url(#${r}v)"/><path d="M70 6q10-12 18-4q-8 2-6 12z" fill="#8ab8e6"/><circle cx="14" cy="-4" r="2.5" fill="${INK}"/><path d="M8 4q10 6 26 2" fill="none" stroke="#fff" stroke-width="2"/><path d="M20-18q-4-10 2-14M24-18q4-10 10-10" fill="none" stroke="#dff4ff" stroke-width="2.5" stroke-linecap="round"/></g>
<path d="M0 168q50-12 100 0t100 0t100 0t100 0v50H0z" fill="${N ? '#2b7388' : '#66cdd3'}"/><path d="M0 168q50-12 100 0t100 0t100 0t100 0" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/><path d="M0 168q50-12 100 0t100 0t100 0t100 0v50H0z" fill="url(#${r}ao)" opacity=".5"/>${stars('#fff', [[60, 156, 4], [180, 160, 3], [300, 152, 4], [360, 176, 3]])}
<path d="M0 222q110-34 220-16t180-6v120H0z" fill="url(#${r}sand)"/><path d="M0 222q110-34 220-16t180-6" fill="none" stroke="#fff" stroke-width="5" opacity=".5"/><path d="M0 250q160-30 400-8v78H0z" fill="#e9bd68" opacity=".6"/><path d="M40 270q30-6 60 0M260 280q30-6 60 0M150 300q30-6 60 0" stroke="#d9a654" stroke-width="2" fill="none"/>
<ellipse cx="74" cy="238" rx="30" ry="6" fill="#3a1d0e" opacity=".25" filter="url(#${r}bl)"/><path d="M62 236Q54 150 78 96" stroke="#8a5a34" stroke-width="14" fill="none" stroke-linecap="round"/><path d="M58 236Q50 150 74 96" stroke="#b07a4c" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M57 220h12M56 200h12M57 180h12M60 160h12M64 140h12M69 120h11" stroke="#6a4024" stroke-width="2"/>
<g fill="url(#${r}leaf)" filter="url(#${r}ds)"><path d="M78 98Q20 70 4 118Q44 88 78 98zM78 98Q60 40 18 48Q60 62 78 98zM78 98Q112 46 150 76Q112 74 78 98zM78 98Q130 94 138 138Q116 106 78 98z"/></g>${ball(r, 82, 102, 6, '#8a5a34')}${ball(r, 72, 104, 5, '#7a4a2b')}
<g transform="translate(340 236)" filter="url(#${r}ds)"><path d="M0 0q10-16 20 0z" fill="#ffb3c7"/><path d="M0 0q10-16 20 0z" fill="url(#${r}v)"/><path d="M4 0l6-10M10 0v-12M16 0l-6-10" stroke="#fff" stroke-width="1.5"/></g><path d="M300 244l6-10 6 10z" fill="#c9b5ff" filter="url(#${r}ds)"/>`;
    } else if (kind === 'hanok') {
      const lantern = (x, y, c, d) => `<g class="fl${d}" transform="translate(${x} ${y})"><ellipse rx="20" ry="24" fill="${c}" opacity=".35" filter="url(#${r}bl)"/><rect x="-9" y="-12" width="18" height="24" rx="8" fill="${c}"/><rect x="-9" y="-12" width="18" height="24" rx="8" fill="url(#${r}y)" opacity=".7"/><ellipse cx="-2" cy="-2" rx="4" ry="7" fill="#fff6d0" opacity=".6"/><rect x="-5" y="-15" width="10" height="4" rx="1" fill="#6d3a24"/><rect x="-5" y="12" width="10" height="3" rx="1" fill="#6d3a24"/></g>`;
      s = `<defs>${lin('door', '#fff6d0', '#ffd98a')}${lin('roof', '#4a332c', '#1c110e')}</defs><path d="M0 0h400v240H0z" fill="url(#${r}s)"/>${stars('#fff8d6', STARS)}<circle cx="300" cy="76" r="90" fill="url(#${r}g)"/>${ball(r, 300, 76, 44, '#fff0b3')}<g fill="#c9a94a" opacity=".16"><circle cx="286" cy="62" r="9"/><circle cx="314" cy="92" r="11"/></g>
<path d="M0 178q80-70 170-20t230-30v110H0z" fill="#2d4770"/><path d="M0 178q80-70 170-20t230-30v110H0z" fill="url(#${r}hl)" opacity=".5"/>${lantern(200, 60, '#ffb36b', '')}${lantern(250, 120, '#ff8f8a', ' d2')}${lantern(360, 150, '#ffd36b', '')}${lantern(170, 132, '#ffc2a0', ' d2')}
<path d="M400 6Q360 20 306 30" stroke="#5a3a2e" stroke-width="4" fill="none"/>${[[330, 18], [352, 34], [374, 14], [390, 40], [312, 34]].map(([x, y]) => ball(r, x, y, 7, '#ffc6d9')).join('')}
<g fill="#ffc6d9">${[[230, 172], [150, 190], [300, 196], [340, 210]].map(([x, y]) => `<ellipse class="tw" cx="${x}" cy="${y}" rx="3.5" ry="2.2"/>`).join('')}</g>
<g filter="url(#${r}ds)"><path d="M0 34Q110 66 220 24L206 8Q100 34 0 10z" fill="url(#${r}roof)"/><path d="M0 34Q110 66 220 24" fill="none" stroke="#7a5a4c" stroke-width="3"/></g>
<rect x="0" y="58" width="30" height="170" fill="#8a4b2d"/><rect x="0" y="58" width="30" height="170" fill="url(#${r}y)"/>
<rect x="30" y="64" width="116" height="162" fill="#5a2f1c"/><path d="M36 70h104v150H36z" fill="url(#${r}door)"/><path d="M36 70h104v150H36z" fill="#fff7c8" opacity=".35" class="tw"/><path d="M36 70h104v150H36zM62 70v150M88 70v150M114 70v150M36 108h104M36 146h104M36 184h104" stroke="#6d3a24" stroke-width="5" fill="none" filter="url(#${r}ds)"/>
<path d="M0 220h400v100H0z" fill="url(#${r}f)"/>${planks(220, '#00000022')}<path d="M0 220h400v22H0z" fill="url(#${r}ao)"/><path d="M36 222L0 320h150L140 222z" fill="url(#${r}bm)"/>${stars('#fff3a6', [[160, 210, 3], [380, 200, 3], [240, 150, 2.5]])}`;
    } else {
      // 꿈나라 밤하늘: 별자리, 고리 달, 소용돌이 구름, 풍등, 별방울, 떠 있는 풀섬 (첫 화면 그림과 같은 분위기)
      const swirl = (x, y, k, c = '#f5c9d6') => `<g transform="translate(${x} ${y}) scale(${k})"><g fill="${c}"><circle cx="-34" cy="6" r="18"/><circle cx="-12" cy="-6" r="24"/><circle cx="16" cy="-2" r="22"/><circle cx="38" cy="8" r="16"/><rect x="-52" y="6" width="106" height="18" rx="9"/></g><g fill="#fff" opacity=".35"><circle cx="-14" cy="-12" r="14"/><circle cx="12" cy="-8" r="11"/></g><path d="M-18 4a8 8 0 1 1 10 6M10 6a7 7 0 1 1 9 5M-40 14a6 6 0 1 1 8 4" fill="none" stroke="#fff3f6" stroke-width="2.5" stroke-linecap="round" opacity=".85"/></g>`;
      const lantern = (x, y, k, d = '') => `<g class="fl${d}" transform="translate(${x} ${y}) scale(${k})"><ellipse rx="16" ry="20" fill="#ffb36b" opacity=".45" filter="url(#${r}bl)"/><path d="M-9-11h18l-4 22h-10z" fill="#ffc27a"/><path d="M-9-11h18l-4 22h-10z" fill="url(#${r}y)" opacity=".6"/><path d="M-5 11h10" stroke="#c9743a" stroke-width="2"/><ellipse cx="0" cy="2" rx="4" ry="6" fill="#fff6d0" opacity=".8"/></g>`;
      const bubble = (x, y, rr) => `<g class="fl d2"><circle cx="${x}" cy="${y}" r="${rr}" fill="#ffffff" opacity=".14"/><circle cx="${x}" cy="${y}" r="${rr}" fill="none" stroke="#fff" stroke-width="1.4" opacity=".55"/><path d="${spark(x, y, rr * .55)}" fill="#ffe27a"/><ellipse cx="${x - rr * .4}" cy="${y - rr * .45}" rx="${rr * .25}" ry="${rr * .15}" fill="#fff" opacity=".8"/></g>`;
      const heart = (x, y, k) => `<path class="tw" d="M${x} ${y + 4 * k}l-${5 * k}-${5 * k}a${3 * k} ${3 * k} 0 0 1 ${5 * k}-${4 * k}a${3 * k} ${3 * k} 0 0 1 ${5 * k} ${4 * k}z" fill="#f7a8c4"/>`;
      const islet = (x, y, k) => `<g class="fl" transform="translate(${x} ${y}) scale(${k})" filter="url(#${r}ds)"><path d="M-30 0Q-26 22-6 34Q4 40 10 30Q26 18 30 0z" fill="#8a6248"/><path d="M-30 0Q-26 22-6 34Q4 40 10 30Q26 18 30 0z" fill="url(#${r}y)"/><ellipse rx="32" ry="8" fill="url(#${r}gr)"/><circle cx="-14" cy="-2" r="2.4" fill="#ffd36b"/><circle cx="8" cy="-3" r="2.4" fill="#ff9fb8"/><circle cx="18" cy="0" r="2" fill="#fff"/></g>`;
      const con = (pts) => `<g opacity=".85"><path d="M${pts.map(p => p.join(' ')).join('L')}" fill="none" stroke="#cfd6ff" stroke-width="1.2" opacity=".6"/>${pts.map(([x, y], i) => `<path class="tw" d="${spark(x, y, i % 2 ? 3 : 4.5)}" fill="#fff6d6"/>`).join('')}</g>`;
      const dots = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 89) % 400}" cy="${(i * 53) % 200}" r="${i % 5 ? .9 : 1.5}" fill="#fff" opacity="${.4 + (i % 4) * .15}"/>`).join('');
      s = `<defs><linearGradient id="${r}ds2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16184a"/><stop offset=".42" stop-color="#352f78"/><stop offset=".7" stop-color="#8a6aa8"/><stop offset="1" stop-color="#f2c2c4"/></linearGradient>${lin('gr', '#9fe08a', '#4f9f5a')}
<radialGradient id="${r}mo" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#f3d77e"/></radialGradient></defs>
<path d="M0 0h400v320H0z" fill="url(#${r}ds2)"/><g>${dots}</g>${con([[30, 52], [64, 34], [92, 60], [124, 46], [150, 74], [132, 100]])}${con([[236, 30], [262, 52], [292, 40], [306, 70]])}
<g stroke="#fff" stroke-linecap="round"><path class="sh" d="M200 26l-56 22" stroke-width="2.2"/><path class="sh d2" d="M380 96l-40 18" stroke-width="1.8"/></g>
<g transform="translate(342 62)"><circle r="44" fill="#fff3c4" opacity=".25" filter="url(#${r}bl)"/><ellipse rx="50" ry="11" transform="rotate(-14)" fill="none" stroke="#c9c3ff" stroke-width="3" opacity=".55"/><path d="M8-30a30 30 0 1 0 22 46a24 24 0 0 1-22-46z" fill="url(#${r}mo)"/><path d="M-50 8a50 11 -14 0 0 100-22" transform="rotate(-14)" fill="none" stroke="#e3dcff" stroke-width="3" opacity=".8"/></g>
${swirl(36, 118, .8)}${swirl(372, 150, .7, '#f1c3cf')}${lantern(52, 168, .8)}${lantern(352, 206, .6, ' d2')}${lantern(300, 112, .5)}
${bubble(330, 160, 11)}${bubble(70, 222, 8)}${heart(96, 140, 1)}${heart(290, 150, .8)}${stars('#fff3b0', [[180, 120, 5], [240, 150, 4], [118, 186, 4], [370, 250, 4]])}
${islet(58, 214, .8)}${islet(352, 236, .7)}
<g fill="#f4d3df"><circle cx="20" cy="300" r="40"/><circle cx="80" cy="292" r="34"/><circle cx="330" cy="292" r="36"/><circle cx="388" cy="300" r="40"/><rect x="0" y="296" width="400" height="30"/></g><g fill="#fde9ee"><circle cx="40" cy="312" r="30"/><circle cx="360" cy="312" r="30"/></g>
<g filter="url(#${r}ds)"><path d="M84 284Q94 314 150 322H250Q306 314 316 284z" fill="#8a6248"/><path d="M84 284Q94 314 150 322H250Q306 314 316 284z" fill="url(#${r}y)"/><ellipse cx="200" cy="282" rx="120" ry="20" fill="url(#${r}gr)"/><ellipse cx="200" cy="278" rx="104" ry="12" fill="#fff" opacity=".12"/></g>
${[[100, 280, '#ffd36b'], [118, 290, '#fff'], [282, 288, '#ff9fb8'], [300, 278, '#ffd36b'], [140, 294, '#ff9fb8'], [262, 294, '#fff']].map(([x, y, c]) => ball(r, x, y, 3.4, c)).join('')}`;
    }
    const rug = kind === 'sea' ? `<ellipse cx="200" cy="292" rx="144" ry="26" fill="#3a1d0e" opacity=".25" filter="url(#${r}bl)"/><ellipse cx="200" cy="288" rx="138" ry="26" fill="#f2d29a"/><ellipse cx="200" cy="284" rx="138" ry="26" fill="#fff3cf"/><ellipse cx="200" cy="284" rx="138" ry="26" fill="url(#${r}v)" opacity=".5"/><ellipse cx="200" cy="284" rx="122" ry="20" fill="none" stroke="#f39a6b" stroke-width="3" stroke-dasharray="10 8"/>`
      : `<ellipse cx="200" cy="292" rx="146" ry="27" fill="#3a1d0e" opacity=".3" filter="url(#${r}bl)"/><ellipse cx="200" cy="289" rx="140" ry="27" fill="#d9784a"/><ellipse cx="200" cy="284" rx="140" ry="27" fill="url(#${r}r)"/><ellipse cx="200" cy="284" rx="124" ry="21" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/><ellipse cx="200" cy="284" rx="96" ry="14" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>${stars('#fff8d6', [0, 1, 2, 3, 4, 5, 6, 7].map(i => [n1(200 + 110 * Math.cos(i * Math.PI / 4 + .4)), n1(284 + 18 * Math.sin(i * Math.PI / 4 + .4)), 4]))}`;
    return `<svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${defs}${s}${kind === 'sea' || kind === 'hanok' ? rug : ''}</svg>`;
  }
  const poop = '<svg viewBox="0 0 40 36" aria-hidden="true"><path d="M8 32q-8-8 3-13q-2-8 7-9q0-6 6-8q-1 5 3 8q7 2 5 9q9 5 2 13z" fill="#7a4a2b" stroke="#2b1b17" stroke-width="2"/><circle cx="16" cy="22" r="2" fill="#fff"/><circle cx="25" cy="22" r="2" fill="#fff"/></svg>';
  const toyBall = '<svg viewBox="0 0 60 60" aria-hidden="true"><ellipse cx="30" cy="54" rx="16" ry="4" fill="#3a2418" opacity=".2"/><circle cx="30" cy="30" r="20" fill="#c8e04a"/><path d="M12 22q18 8 36 0M12 38q18-8 36 0" fill="none" stroke="#fff" stroke-width="3"/><circle cx="23" cy="21" r="6" fill="#fff" opacity=".5"/></svg>';
  const toy = '<svg viewBox="0 0 80 60" aria-hidden="true"><path d="M60 42q18 2 14-18" fill="none" stroke="#e0392b" stroke-width="4" stroke-linecap="round"/><path d="M8 42Q14 14 42 18Q66 22 62 46Q36 54 8 42z" fill="#b9b2ab" stroke="#2b1b17" stroke-width="3"/><circle cx="34" cy="17" r="9" fill="#ffb3ac" stroke="#2b1b17" stroke-width="3"/><circle cx="22" cy="32" r="3" fill="#2b1b17"/><circle cx="8" cy="41" r="4" fill="#e0392b"/></svg>';
  const I = {
    home: '<path d="M4 12l8-8 8 8v8h-5v-5H9v5H4z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
    saju: '<path d="M6 3h12v18H6zM9 7h6M9 11h6M12 11v6"/>', heart: '<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1a4 4 0 0 1 8 1c0 6-8 11-8 11z"/>',
    gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    feed: '<path d="M4 12h16l-2 7H6zM7 9q1-3 3-1q2-4 4 0q3-2 3 1"/>', treat: '<path d="M8 3h8l-1 18H9zM8 8h8M11 12h2"/>',
    play: '<path d="M5 20L17 4M17 4q5 5 1 10M18 14l-2 4M18 14l2 4"/>', brush: '<rect x="4" y="5" width="16" height="6" rx="2"/><path d="M6 11v5M10 11v5M14 11v5M18 11v5"/>',
    sleep: '<path d="M19 14A8 8 0 1 1 10 4a7 7 0 0 0 9 10z"/>', clean: '<path d="M14 3l-4 9M6 12h10l2 8H4z"/>', check: '<path d="M5 12l5 5 9-10"/>',
  };
  const icon = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
  return { FUR, DOG, RASTER, WEAR, LOOK, SIZE, PAINT, TONES, AURA, TINT, cat, dog, pet, breeds, room, item, poop, toy, ball: toyBall, icon };
})();
