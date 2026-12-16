export const earlySources = {
  post: ['Smithsonian National Postal Museum · Transatlantic Mail', 'https://postalmuseum.si.edu/exhibition/about-philately-covers-and-letters-land-and-sea-overseas-mail/transatlantic-mail'],
  cover: ['Library of Congress · 1848 United States–United Kingdom postal convention', 'https://tile.loc.gov/storage-services/service/ll/lltreaties/lltreaties-ustbv012/lltreaties-ustbv012.pdf'],
  telegraph: ['Library of Congress · Invention of the Telegraph', 'https://www.loc.gov/collections/samuel-morse-papers/articles-and-essays/invention-of-the-telegraph/'],
  exchange: ['Smithsonian · Candlestick desk telephone, 1920', 'https://avpreservation.si.edu/object/nmah_891207'],
  switchboard: ['Library of Congress · Masters of Space, early manual switchboards', 'https://tile.loc.gov/storage-services/public/gdcmassbookdig/mastersofspacemo00towe/mastersofspacemo00towe.pdf'],
  paging: ['Smithsonian · Motorola BPR2000 numeric pager', 'https://americanhistory.si.edu/collections/object/nmah_1344387']
};

const era = (year, title, device, image, intro, input, medium, signal, signals, source, finish) =>
  ({ year, title, device, image, intro, input, medium, signal, signals, source, finish, future: false });

export const earlyEras = [
  era(1850, ['Handwritten letter','손편지'], ['Paper, pen and post','종이와 펜, 그리고 우편'], 'scene-letter',
    ['Your words have to cross the distance on paper.','종이에 적힌 말이 먼 길을 떠납니다.'],
    ['Ink and paper','잉크와 종이'], ['Postal route','우편 경로'], ['Letter posted','우편 발송'], [11], ['post','cover'], ['The letter reached the fictional address.','편지가 가상의 주소에 도착했습니다.']),
  era(1870, ['Telegraph','전신'], ['Manual telegraph key','수동 전신 키'], 'scene-key',
    ['A long journey becomes a handful of short and long signals.','먼 거리를 짧고 긴 신호 몇 개로 건넙니다.'],
    ['Timed press','누르는 길이'], ['Wired code','유선 부호'], ['Telegram dispatched','전보 발신'], [12], ['telegraph'], ['The receiving office decoded and delivered MEET.','수신 전신국에서 MEET를 해독하고 전달했습니다.']),
  era(1920, ['Operator telephone','교환수 전화'], ['Candlestick telephone','촛대형 전화기'], 'scene-exchange',
    ['Before you could speak to someone, an operator had to connect the line.','상대와 이야기하려면 먼저 교환수가 회선을 이어 줘야 했습니다.'],
    ['Receiver and speech','수화기와 음성'], ['Manual exchange','수동 교환 회선'], ['Connection attempted','전화 연결 시도'], [0], ['exchange','switchboard'], ['The exchange routed the call to the destination line.','교환국이 목적지 회선으로 통화를 연결했습니다.']),
  era(1995, ['Numeric pager','숫자 호출기'], ['One-way numeric pager','단방향 숫자 호출기'], 'scene-pager',
    ['You leave a number. The next move belongs to the person carrying the pager.','번호를 남기고 호출기를 가진 사람이 전화하기를 기다립니다.'],
    ['Telephone keypad','전화 키패드'], ['One-way radio','단방향 무선 호출'], ['Callback number sent','회신 번호 발신'], [13], ['paging'], ['The paging service transmitted your number to the receiver.','호출 서비스가 수신기에 번호를 전달했습니다.'])
];
