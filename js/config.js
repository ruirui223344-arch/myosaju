/* ★ 수익화 설정: 이 파일만 고치면 됩니다.
 * 쿠팡 파트너스(https://partners.coupang.com)에서 만든 링크를 따옴표 안에 붙여 넣으세요.
 * 예) omega3: 'https://link.coupang.com/a/xxxxxx'
 * 링크가 여러 개면 [['버튼 이름', '링크'], ...] 로 적으세요. 끝에 'young'(한 살 전) 또는 'adult'(한 살부터)를 붙이면 그 나이에만 보입니다.
 * 비워 두면 일반 쿠팡 검색으로 연결되며, 이때는 수수료가 생기지 않습니다.
 * 여기에 Access Key / Secret Key는 절대 넣지 마세요. 누구나 볼 수 있는 파일입니다. */
window.APP_CONFIG = {
  partnerLinks: {
    omega3: [
      ['영양제', 'https://link.coupang.com/a/jvkryjRmr6'],
      ['오메가 습식캔', 'https://link.coupang.com/a/jvpy0DFp5E'],
    ],
    probiotic: 'https://link.coupang.com/a/jvpdNopba0',
    joint: '',
    hairball: '',
    calming: '',
    fountain: 'https://link.coupang.com/a/jvpgL60Sd2',
    wetfood: [
      ['키튼용', 'https://link.coupang.com/a/jvpsFfhOi4', 'young'],
      ['성묘용', 'https://link.coupang.com/a/jvpIxu6prw', 'adult'],
    ],
    brush: '',
    dental: '',
    feeder: '',
    wand: [
      ['1번', 'https://link.coupang.com/a/jvpKmQOk3O'],
      ['2번', 'https://link.coupang.com/a/jvpQBrwYH6'],
    ],
    steps: '',
    scratcher: [
      ['러그 1번', 'https://link.coupang.com/a/jvkhh45rLU'],
      ['러그 2번', 'https://link.coupang.com/a/jvkkptF3Aa'],
    ],
    laundry: 'https://link.coupang.com/a/jvjxLckjEO',
    // 강아지
    domega3: 'https://link.coupang.com/a/jvqkE0b0Uu',
    dprobiotic: '',
    djoint: 'https://link.coupang.com/a/jvqfbSg2b6',
    dwet: '',
    dtear: '',
    ddental: 'https://link.coupang.com/a/jvqcYN57L2',
    dchew: '',
    djointmat: [
      ['1번', 'https://link.coupang.com/a/jvp0ipyEyi'],
      ['2번', 'https://link.coupang.com/a/jvp2agDZls'],
      ['3번', 'https://link.coupang.com/a/jvp3A0TrO0'],
    ],
    dsteps: '',
    dnose: [
      ['1번', 'https://link.coupang.com/a/jvpUhRBC8q'],
      ['2번', 'https://link.coupang.com/a/jvpXNTe7sO'],
      ['3번', 'https://link.coupang.com/a/jvpYKIniWi'],
    ],
    dslow: '',
    dbrush: '',
    dshampoo: '',
    dear: '',
    dfood: 'https://link.coupang.com/a/jvqiBMcXjE',
    dlaundry: 'https://link.coupang.com/a/jvjxLckjEO',
  },
  /* 자세한 사주 풀이 결제. sajuDetail = 스토어에 등록할 상품 ID, price = 화면에 보이는 값.
   * preview: true 이면 결제 기능이 없을 때 '개발용 미리보기' 버튼으로 풀이를 열 수 있어요. 스토어에 올리기 전에 꼭 false 로 바꾸세요. */
  pay: { sajuDetail: 'saju_detail', price: '1,000원', preview: false },
  // 쿠팡 파트너스 필수 문구. 안내된 문장 그대로 두세요
  disclosure: '* 이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.',
};
