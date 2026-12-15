/* ★ 수익화 설정: 이 파일만 고치면 됩니다.
 * 쿠팡 파트너스(https://partners.coupang.com)에서 만든 링크를 따옴표 안에 붙여 넣으세요.
 * 예) omega3: 'https://link.coupang.com/a/xxxxxx'
 * 비워 두면 일반 쿠팡 검색으로 연결되며, 이때는 수수료가 생기지 않습니다.
 * 여기에 Access Key / Secret Key는 절대 넣지 마세요. 누구나 볼 수 있는 파일입니다. */
window.APP_CONFIG = {
  partnerLinks: {
    omega3: '',
    probiotic: '',
    joint: '',
    hairball: '',
    calming: '',
    fountain: '',
    wetfood: '',
    brush: '',
    dental: '',
    feeder: '',
    wand: '',
    steps: '',
    scratcher: '',
    // 강아지
    domega3: '',
    dprobiotic: '',
    djoint: '',
    dwet: '',
    dtear: '',
    ddental: '',
    dchew: '',
    djointmat: '',
    dsteps: '',
    dnose: '',
    dslow: '',
    dbrush: '',
    dshampoo: '',
    dear: '',
  },
  /* 자세한 사주 풀이 결제. sajuDetail = 스토어에 등록할 상품 ID, price = 화면에 보이는 값.
   * preview: true 이면 결제 기능이 없을 때 '개발용 미리보기' 버튼으로 풀이를 열 수 있어요. 스토어에 올리기 전에 꼭 false 로 바꾸세요. */
  pay: { sajuDetail: 'saju_detail', price: '1,000원', preview: false },
  // 쿠팡 파트너스 필수 문구. 안내된 문장 그대로 두세요
  disclosure: '* 이 게시물은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.',
};
