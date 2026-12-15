/* 다마고치 규칙 (순수 함수). 돌보지 않아도 죽거나 떠나지 않습니다. */
window.Pet = (() => {
  const H = 36e5, lim = n => Math.max(5, Math.min(100, n));
  const STAGES = [[1, '아기 고양이'], [3, '캣초딩'], [6, '어엿한 어른묘'], [10, '동네 미묘'], [15, '신선묘']];
  // 말풍선 문구는 동물별로 Reading.W[sp].say 에 있다. act 는 결과만 돌려준다: ok 성공, full 이미 충분, coin 엽전 부족
  const ACTS = {
    feed: { stat: 'full', add: 35, xp: 6 },
    treat: { stat: 'joy', add: 25, full: 8, xp: 10, cost: 15 },
    brush: { stat: 'clean', add: 40, xp: 6 },
  };
  const fresh = now => ({ full: 70, joy: 70, clean: 75, energy: 80, poop: 0, xp: 0, coins: 30, last: now, sleepFrom: 0, sleepTo: 0 });

  function tick(p, now) {
    const h = Math.max(0, now - p.last) / H;
    const asleep = Math.min(h, Math.max(0, Math.min(now, p.sleepTo) - Math.max(p.last, p.sleepFrom)) / H);
    p.full = lim(p.full - 5 * h); p.joy = lim(p.joy - 3.5 * h);
    p.poop = Math.min(3, p.poop + h / 5);
    p.clean = lim(p.clean - (2 + Math.floor(p.poop)) * h);
    p.energy = lim(p.energy - 3 * (h - asleep) + 120 * asleep);
    p.last = now;
  }
  const sleeping = (p, now) => now < p.sleepTo;
  function level(xp) {
    let lv = 1, need = 40;
    while (xp >= need) { xp -= need; lv++; need = 40 * lv; }
    return { lv, have: xp, need };
  }
  const stage = lv => STAGES.filter(s => lv >= s[0]).length - 1;

  function act(p, name) {
    const a = ACTS[name];
    if (p[a.stat] >= 92) return { ok: false, why: 'full' };
    if (a.cost && p.coins < a.cost) return { ok: false, why: 'coin' };
    if (a.cost) p.coins -= a.cost;
    p[a.stat] = lim(p[a.stat] + a.add);
    if (a.full) p.full = lim(p.full + a.full);
    p.xp += a.xp;
    return { ok: true };
  }
  const mood = (p, now) => sleeping(p, now) ? 'sleep' : Math.min(p.full, p.joy, p.clean, p.energy) < 25 ? 'sad' : p.joy > 65 ? 'happy' : 'calm';
  return { STAGES, ACTS, fresh, tick, sleeping, level, stage, act, mood };
})();
