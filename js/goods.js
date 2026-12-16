/* 상품 종류 그림. 실제 상품 사진(products.js)이 없을 때 카드에 쓴다.
 * Goods.draw(상품id, 버튼이름, 순번) -> SVG 문자열 */
window.Goods = (() => {
  // [밝은색, 기본색, 짙은색, 배경 위, 배경 아래]
  const COLORS = {
    amber: ['#ffe3a3', '#ffb84d', '#d9822b', '#fff6e0', '#ffe2c2'],
    mint: ['#c9f7e4', '#6fd6b0', '#3a9c7d', '#effcf6', '#cdf0e4'],
    violet: ['#ddd0ff', '#a98bf0', '#7253c4', '#f5f0ff', '#ddd0fb'],
    sky: ['#cdeaff', '#78bff2', '#3f86c4', '#eff8ff', '#cfe6fb'],
    pink: ['#ffd9e6', '#f796b8', '#cf5f88', '#fff2f6', '#fcd5e2'],
    wood: ['#f3d9b5', '#d9a871', '#a87440', '#fff8ec', '#f6e2c6'],
  };
  const ORDER = Object.keys(COLORS);
  let uid = 0;

  const fish = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><path d="M-16 0Q-4-13 12 0Q-4 13-16 0Z"/><path d="M8 0 20-9 17 0 20 9Z"/><circle cx="-8" cy="-2" r="2" fill="#fff"/></g>`;
  const bone = (x, y, s, f, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${f}"><rect x="-14" y="-5" width="28" height="10" rx="4"/><circle cx="-15" cy="-5" r="6.5"/><circle cx="-15" cy="5" r="6.5"/><circle cx="15" cy="-5" r="6.5"/><circle cx="15" cy="5" r="6.5"/></g>`;
  const paw = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${f}"><ellipse cy="5" rx="9" ry="7.5"/><circle cx="-10" cy="-4" r="4"/><circle cx="-3.5" cy="-9" r="4"/><circle cx="4" cy="-9" r="4"/><circle cx="10.5" cy="-4" r="4"/></g>`;
  const tooth = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${f}" d="M-12-10Q-6-15 0-11Q6-15 12-10Q15 0 8 13Q5 15 3 5Q0 1-3 5Q-5 15-8 13Q-15 0-12-10Z"/>`;
  const drop = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" fill="${f}" d="M0-14Q11 1 9 7A9 9 0 0 1-9 7Q-11 1 0-14Z"/>`;
  const shine = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${w / 2}" fill="#fff" opacity=".55"/>`;
  const pill = (x, y, r, a, b) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-15" y="-7.5" width="30" height="15" rx="7.5" fill="${a}"/><path d="M0-7.500h7.500a7.5 7.5 0 0 1 0 15H0Z" fill="${b}"/><rect x="-10" y="-5" width="18" height="3" rx="1.5" fill="#fff" opacity=".6"/></g>`;

  const bottle = (c, icon, extra = '') => `<rect x="74" y="36" width="52" height="24" rx="7" fill="#fff"/><path d="M83 38v20M92 38v20M101 38v20M110 38v20M118 38v20" stroke="${c.d}" stroke-width="2" opacity=".25"/><rect x="62" y="58" width="76" height="102" rx="18" fill="${c.g}"/><rect x="62" y="86" width="76" height="50" fill="#fff"/>${icon}${shine(70, 66, 7, 84)}${extra}`;
  const can = (c, icon) => `<path d="M46 80v58c0 12 24 20 54 20s54-8 54-20V80Z" fill="${c.g}"/><path d="M46 92c0 12 24 20 54 20s54-8 54-20v38c0 12-24 20-54 20s-54-8-54-20Z" fill="#fff" opacity=".92"/><ellipse cx="100" cy="80" rx="54" ry="20" fill="#eef0f6"/><ellipse cx="100" cy="80" rx="45" ry="15" fill="#cfd4e2"/><ellipse cx="100" cy="79" rx="38" ry="11.5" fill="#e6e9f2"/><ellipse cx="108" cy="77" rx="13" ry="5" fill="none" stroke="#9aa2b8" stroke-width="4"/>${icon}${shine(54, 96, 6, 44)}`;
  const bag = (c, icon) => `<path d="M56 46h88l8 108q0 8-8 8H56q-8 0-8-8Z" fill="${c.g}"/><path d="M54 38h92l-2 16H56Z" fill="${c.d}"/><path d="M58 46h84" stroke="#fff" stroke-width="2" stroke-dasharray="5 4" opacity=".7"/><rect x="64" y="72" width="72" height="62" rx="18" fill="#fff"/>${icon}${shine(57, 66, 6, 80)}`;
  const brush = c => `<g transform="rotate(38 100 100)"><rect x="90" y="96" width="20" height="78" rx="10" fill="${c.g}"/><rect x="62" y="38" width="76" height="62" rx="20" fill="${c.g}"/><rect x="70" y="46" width="60" height="46" rx="13" fill="#fff"/>${[0, 1, 2, 3].flatMap(y => [0, 1, 2, 3, 4].map(x => `<circle cx="${78 + x * 11}" cy="${53.5 + y * 10.5}" r="2.6" fill="${c.d}"/>`)).join('')}${shine(94, 106, 5, 54)}</g>`;
  const steps = c => `<path d="M34 158v-34h42V94h42V64h48v94Z" fill="${c.g}"/><path d="M34 124h42v9H34ZM76 94h42v9H76ZM118 64h48v9h-48Z" fill="#fff"/><path d="M76 133v25M118 103v55" stroke="${c.d}" stroke-width="2" opacity=".35"/>${paw(142, 120, 1.1, '#fff')}`;
  const tube = (c, icon) => `<g transform="rotate(-18 100 100)"><path d="M70 44h60l-7 92H77Z" fill="${c.g}"/><rect x="66" y="34" width="68" height="13" rx="4" fill="${c.d}"/><rect x="84" y="136" width="32" height="22" rx="6" fill="#fff"/>${icon}${shine(79, 54, 6, 66)}</g>`;
  const pump = (c, icon) => `<path d="M97 34h30q8 0 8 9v3h-12v-3h-16v21H97Z" fill="${c.d}"/><rect x="84" y="56" width="32" height="14" rx="5" fill="${c.d}"/><rect x="62" y="68" width="76" height="92" rx="22" fill="${c.g}"/><rect x="74" y="90" width="52" height="50" rx="14" fill="#fff"/>${icon}${shine(67, 84, 5, 58)}`;
  const nozzle = (c, icon) => `<path d="M94 32h12l6 34H88Z" fill="#fff"/><rect x="80" y="62" width="40" height="14" rx="5" fill="${c.d}"/><rect x="66" y="74" width="68" height="86" rx="20" fill="${c.g}"/><rect x="76" y="94" width="48" height="48" rx="13" fill="#fff"/>${icon}${shine(70, 90, 4, 54)}`;
  const toothbrush = c => `${tube(c, tooth(100, 90, 1.5, '#fff'))}<g transform="rotate(24 150 110)"><rect x="145" y="60" width="11" height="104" rx="5.5" fill="#fff"/><rect x="145" y="110" width="11" height="54" rx="5.5" fill="${c.l}"/><path d="M134 62h12v28h-12z" fill="${c.l}"/><path d="M134 69h12M134 76h12M134 83h12" stroke="${c.d}" stroke-width="1.5"/></g>`;
  const bowl = (c, inner) => `<path d="M30 100h140l-14 46q-4 12-18 12H62q-14 0-18-12Z" fill="${c.g}"/><ellipse cx="100" cy="100" rx="70" ry="27" fill="${c.l}"/><ellipse cx="100" cy="102" rx="59" ry="20" fill="${c.d}" opacity=".55"/>${inner}${bone(100, 142, .8, '#fff')}`;
  const laundry = c => `<path d="M42 66q0-12 12-12h30q12 0 12 12v86q0 10-10 10H52q-10 0-10-10Z" fill="${c.g}"/><rect x="53" y="34" width="32" height="22" rx="6" fill="${c.d}"/><rect x="50" y="84" width="38" height="50" rx="12" fill="#fff"/>${paw(69, 109, 1.1, c.m)}${shine(46, 72, 4, 70)}<path d="M108 82q0-10 10-10h32q10 0 10 10v72q0 8-8 8h-36q-8 0-8-8Z" fill="#ffc7da"/><rect x="119" y="54" width="30" height="20" rx="6" fill="#e07aa0"/><rect x="115" y="96" width="38" height="44" rx="12" fill="#fff"/><path d="M134 130q-20-13-12-22q7-6 12 2q5-8 12-2q8 9-12 22Z" fill="#f796b8"/><g fill="#fff" stroke="#b9d9f5" stroke-width="2"><circle cx="104" cy="52" r="9"/><circle cx="166" cy="44" r="7"/><circle cx="108" cy="30" r="5"/></g>`;

  // 같은 품목의 2번, 3번은 다른 모양으로
  const toys = [
    c => `<path d="M42 160Q78 74 128 40" fill="none" stroke="${c.d}" stroke-width="8" stroke-linecap="round"/><path d="M42 160 60 124" stroke="${c.m}" stroke-width="13" stroke-linecap="round"/><path d="M128 40Q168 58 146 100" fill="none" stroke="#8c7cae" stroke-width="2.5"/><path d="M146 100Q122 120 128 152Q146 142 147 108ZM147 104Q142 132 152 160Q166 138 150 104ZM150 102Q156 126 180 134Q178 108 152 100Z" fill="${c.g}"/><circle cx="147" cy="101" r="9" fill="#ffd257"/><circle cx="144" cy="98" r="2.5" fill="#fff"/>`,
    c => `<path d="M140 120Q178 116 166 82Q160 66 174 56" fill="none" stroke="${c.d}" stroke-width="6" stroke-linecap="round"/><path d="M36 130Q44 78 96 78Q148 80 148 130Q148 148 130 148H54Q36 148 36 130Z" fill="${c.g}"/><circle cx="80" cy="82" r="17" fill="${c.m}"/><circle cx="80" cy="82" r="10" fill="#ffd9e6"/><circle cx="56" cy="114" r="5" fill="#33265c"/><circle cx="54.5" cy="112" r="1.7" fill="#fff"/><circle cx="36" cy="128" r="6" fill="#f796b8"/><path d="M52 128 28 118M52 132 26 136" stroke="#8c7cae" stroke-width="2"/>${shine(104, 90, 7, 24)}`,
  ];
  const scratch = [
    c => `<path d="M26 136 62 76h112l-28 60Z" fill="${c.g}"/><path d="M26 136h120v12H26ZM146 136l28-60v11l-28 61Z" fill="${c.d}"/><path d="M66 84 38 130M80 84 54 130M94 84 70 130M108 84 86 130M122 84 102 130M136 84 118 130M150 84 134 130" stroke="${c.d}" stroke-width="2.5" opacity=".4"/>${paw(106, 106, 1.5, '#fff')}`,
    c => `<ellipse cx="100" cy="122" rx="76" ry="38" fill="${c.d}"/><ellipse cx="100" cy="114" rx="76" ry="38" fill="${c.g}"/><g fill="none" stroke="${c.d}" stroke-width="2.5" opacity=".45"><ellipse cx="100" cy="114" rx="62" ry="30"/><ellipse cx="100" cy="114" rx="48" ry="22"/></g>${fish(98, 114, 1.5, '#fff')}`,
  ];
  const mats = [
    c => `<path d="M28 134 66 70h106l-34 64Z" fill="${c.g}"/><path d="M28 134h110v10H28ZM138 134l34-64v9l-34 65Z" fill="${c.d}"/><path d="M50 98h104M39 116h108M62 82h101M92 70 60 134M122 70 94 134M148 70 120 134" stroke="#fff" stroke-width="3" opacity=".75"/>`,
    c => `<path d="M60 64h112v74H60Z" fill="${c.g}"/><path d="M60 138h112v10H60Z" fill="${c.d}"/><circle cx="60" cy="106" r="42" fill="${c.d}"/><circle cx="60" cy="106" r="35" fill="${c.l}"/><path d="M60 78a28 28 0 1 1-28 28a22 22 0 1 1 22 22a15 15 0 1 1 8-28" fill="none" stroke="${c.d}" stroke-width="5" stroke-linecap="round"/>${paw(136, 102, 1.5, '#fff')}`,
    c => `<g stroke="#fff" stroke-width="4" stroke-linejoin="round"><path d="M40 92 76 70l40 18-38 24Z" fill="${c.l}"/><path d="m82 67 36-22 40 18-36 22Z" fill="${c.m}"/><path d="m84 115 38-24 42 20-40 26Z" fill="${c.l}"/><path d="m38 98 40 18-38 24-34-20Z" fill="${c.m}" transform="translate(6 2)"/><path d="m86 120 34 20-38 22-36-20Z" fill="${c.g}"/></g>`,
  ];
  const noses = [
    c => `<ellipse cx="100" cy="126" rx="76" ry="34" fill="${c.d}"/>${Array.from({ length: 26 }, (_, i) => { const a = i * 2.4, r = 12 + (i * 37 % 52), x = 100 + Math.cos(a) * r, y = 116 + Math.sin(a) * r * .42; return [y, `<path d="M${x.toFixed(1)} ${y.toFixed(1)}q-13-18-3-30q15 8 11 30Z" fill="${[c.l, c.m, '#a8e0a0', '#ffd9a0'][i % 4]}"/>`]; }).sort((a, b) => a[0] - b[0]).map(x => x[1]).join('')}${bone(122, 96, .8, '#fff', -20)}`,
    c => `<circle cx="100" cy="104" r="58" fill="${c.g}"/><path d="M52 74Q100 104 148 74M44 118Q100 92 156 118M76 52Q98 104 76 156M124 52Q102 104 124 156" fill="none" stroke="#fff" stroke-width="6" opacity=".75"/><circle cx="100" cy="104" r="15" fill="${c.d}"/>${bone(100, 104, .65, '#fff', 30)}<ellipse cx="76" cy="70" rx="13" ry="7" transform="rotate(-38 76 70)" fill="#fff" opacity=".6"/>`,
    c => `<path d="M100 66Q88 42 104 30" fill="none" stroke="#63b06a" stroke-width="8" stroke-linecap="round"/><path d="M102 48Q128 24 142 44Q126 62 102 48Z" fill="#7fd08a"/><path d="M58 92Q66 60 100 66Q134 60 142 92Q146 132 100 164Q54 132 58 92Z" fill="${c.g}"/><path d="M70 96q12 8 24 0M106 112q12 8 24 0M78 126q10 7 20 0" fill="none" stroke="${c.d}" stroke-width="5" stroke-linecap="round"/>${shine(74, 78, 8, 18)}${bone(142, 146, .9, '#fff8ec', -25)}`,
  ];

  const ICON = { o: c => drop(100, 112, 1.2, c.m), p: c => `<g fill="${c.m}"><circle cx="90" cy="106" r="7"/><circle cx="106" cy="102" r="5"/><circle cx="109" cy="117" r="8"/><circle cx="94" cy="121" r="4"/></g>` };
  // id: [색, 그리는 함수]. 배열이면 순번마다 다른 그림
  const omega = c => bottle(c, ICON.o(c), pill(148, 152, -20, '#ffd773', '#ffb02e') + pill(166, 134, 35, '#ffe39a', '#ffc04a'));
  const bio = c => bottle(c, ICON.p(c), pill(150, 150, -25, '#fff', c.m));
  const joint = c => bottle(c, bone(100, 111, 1, c.m, -20), pill(150, 152, 15, '#fff', c.m));
  const DRAW = {
    omega3: ['amber', omega], domega3: ['amber', omega], probiotic: ['mint', bio], dprobiotic: ['mint', bio], joint: ['violet', joint], djoint: ['violet', joint],
    hairball: ['pink', c => tube(c, fish(100, 92, 1.3, '#fff'))],
    calming: ['violet', c => `<path d="M72 70Q100 44 128 70L138 138Q140 160 118 160H82Q60 160 62 138Z" fill="${c.g}"/><ellipse cx="100" cy="70" rx="24" ry="9" fill="${c.d}"/>${paw(100, 118, 1.6, '#fff')}${shine(71, 88, 6, 52)}<path d="M88 56q-10-10 0-20t0-18M112 56q-10-10 0-20t0-18" fill="none" stroke="${c.m}" stroke-width="5" stroke-linecap="round" opacity=".6"/>`],
    fountain: ['sky', c => `<path d="M40 98h120l-8 50q-2 12-14 12H62q-12 0-14-12Z" fill="#fff"/><path d="M44 122h112l-4 26q-2 12-14 12H62q-12 0-14-12Z" fill="${c.g}"/><ellipse cx="100" cy="98" rx="60" ry="22" fill="${c.l}"/><ellipse cx="100" cy="99" rx="49" ry="16" fill="${c.m}"/><path d="M92 96V62Q92 38 116 42Q138 46 136 94" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round"/><path d="M92 96V62Q92 38 116 42Q138 46 136 94" fill="none" stroke="${c.m}" stroke-width="8" stroke-linecap="round"/><ellipse cx="136" cy="98" rx="16" ry="5" fill="none" stroke="#fff" stroke-width="3"/>${drop(60, 60, .8, c.m)}${drop(160, 66, .6, c.m)}`],
    wetfood: ['pink', c => can(c, fish(98, 132, 1.5, c.m))], dstaple: ['amber', c => bag(c, bone(100, 103, 1.3, c.m, -20))],
    brush: ['mint', brush], dbrush: ['sky', brush], dental: ['mint', toothbrush], ddental: ['sky', toothbrush],
    feeder: ['violet', c => `<path d="M28 124 60 74h112l-30 50Z" fill="${c.l}"/><path d="M28 124h114v26H28ZM142 124l30-50v26l-30 50Z" fill="${c.g}"/>${[[70, 90], [104, 90], [138, 90], [56, 110], [92, 110], [126, 110]].map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="6" fill="${c.d}"/>${i % 2 ? '' : `<circle cx="${x - 3}" cy="${y}" r="4" fill="#d9a871"/><circle cx="${x + 4}" cy="${y - 1}" r="4" fill="#eac08c"/>`}`).join('')}`],
    wand: ['pink', ...toys], scratcher: ['wood', ...scratch], steps: ['violet', steps], dsteps: ['sky', steps], laundry: ['sky', laundry], dlaundry: ['sky', laundry],
    dtear: ['sky', c => nozzle(c, drop(100, 118, 1.3, c.m))], dear: ['mint', c => nozzle(c, `<path d="M86 130Q82 98 102 100Q122 104 112 120Q104 124 106 134" fill="none" stroke="${c.m}" stroke-width="6" stroke-linecap="round"/><path d="M96 124Q94 110 104 112" fill="none" stroke="${c.m}" stroke-width="4" stroke-linecap="round"/>`)],
    dchew: ['mint', c => `<g transform="rotate(-28 100 104)"><rect x="30" y="72" width="126" height="26" rx="13" fill="${c.g}"/><path d="M50 72v26M66 72v26M82 72v26M98 72v26M114 72v26M130 72v26" stroke="${c.d}" stroke-width="4" opacity=".5"/></g><g transform="rotate(16 100 120)"><rect x="44" y="114" width="122" height="26" rx="13" fill="${c.m}"/><path d="M64 114v26M80 114v26M96 114v26M112 114v26M128 114v26M144 114v26" stroke="${c.d}" stroke-width="4" opacity=".5"/><rect x="56" y="118" width="96" height="5" rx="2.5" fill="#fff" opacity=".5"/></g>${tooth(54, 56, 1.5, '#fff')}`],
    djointmat: ['mint', ...mats], dnose: ['amber', ...noses],
    dslow: ['pink', c => bowl(c, `<path d="M62 102q14-14 28-3t24-1t26 4M76 112q20-9 44 0" fill="none" stroke="${c.l}" stroke-width="8" stroke-linecap="round"/><g fill="#c98d55"><circle cx="72" cy="96" r="5"/><circle cx="100" cy="92" r="5"/><circle cx="128" cy="94" r="5"/><circle cx="102" cy="107" r="5"/></g>`)],
    dshampoo: ['violet', c => pump(c, paw(100, 116, 1.5, c.m)) + `<g fill="#fff" stroke="${c.m}" stroke-width="2"><circle cx="48" cy="140" r="11"/><circle cx="154" cy="130" r="9"/><circle cx="160" cy="150" r="6"/><circle cx="42" cy="118" r="6"/></g>`],
    dfood: ['wood', c => bag(c, bone(100, 103, 1.3, c.m, -20))],
  };

  function draw(id, name = '', i = 0) {
    const [key, ...shapes] = DRAW[id], k = ++uid;
    const isCan = /캔/.test(name), [l, m, d, b1, b2] = COLORS[ORDER[(ORDER.indexOf(isCan ? 'sky' : key) + (shapes.length > 1 ? i : 0)) % ORDER.length]];
    const c = { l, m, d, g: `url(#gm${k})` }, shape = isCan ? x => can(x, fish(98, 132, 1.5, x.m)) : shapes[i % shapes.length];
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="gm${k}" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${l}"/><stop offset=".45" stop-color="${m}"/><stop offset="1" stop-color="${d}"/></linearGradient><radialGradient id="gb${k}" cx=".5" cy=".35" r=".8"><stop stop-color="${b1}"/><stop offset="1" stop-color="${b2}"/></radialGradient></defs>
<rect width="200" height="200" fill="url(#gb${k})"/><g fill="#fff"><path d="M28 34q2 10 12 12q-10 2-12 12q-2-10-12-12q10-2 12-12ZM174 24q1 6 7 7q-6 1-7 7q-1-6-7-7q6-1 7-7Z"/><circle cx="178" cy="178" r="4"/></g><ellipse cx="100" cy="163" rx="66" ry="10" fill="${d}" opacity=".22"/>${shape(c)}</svg>`;
  }
  return { draw, has: id => Object.hasOwn(DRAW, id) };
})();
