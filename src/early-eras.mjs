const part = (title, ko, about, description) => ({ title: [title, ko], about: [about, description] });

export const earlySources = {
  post: ['Smithsonian National Postal Museum · Transatlantic Mail', 'https://postalmuseum.si.edu/exhibition/about-philately-covers-and-letters-land-and-sea-overseas-mail/transatlantic-mail'],
  cover: ['Library of Congress · 1848 United States–United Kingdom postal convention', 'https://tile.loc.gov/storage-services/service/ll/lltreaties/lltreaties-ustbv012/lltreaties-ustbv012.pdf'],
  telegraph: ['Library of Congress · Invention of the Telegraph', 'https://www.loc.gov/collections/samuel-morse-papers/articles-and-essays/invention-of-the-telegraph/'],
  exchange: ['Smithsonian · Candlestick desk telephone, 1920', 'https://avpreservation.si.edu/object/nmah_891207'],
  switchboard: ['Library of Congress · Masters of Space, early manual switchboards', 'https://tile.loc.gov/storage-services/public/gdcmassbookdig/mastersofspacemo00towe/mastersofspacemo00towe.pdf'],
  paging: ['Smithsonian · Motorola BPR2000 numeric pager', 'https://americanhistory.si.edu/collections/object/nmah_1344387']
};

const era = (year, title, device, image, intro, input, medium, signal, signals, source, components, finish) =>
  ({ year, title, device, image, intro, input, medium, signal, signals, source, components, finish, future: false });

export const earlyEras = [
  era(1850, ['Handwritten letter','손편지'], ['Paper, pen and post','종이와 펜, 그리고 우편'], 'scene-letter',
    ['Your words have to cross the distance on paper.','종이에 적힌 말이 먼 길을 떠납니다.'],
    ['Ink and paper','잉크와 종이'], ['Postal route','우편 경로'], ['Letter posted','우편 발송'], [11], ['post','cover'], [
      part('Fold','접기','Folding protects the message and reduces the piece to a size the post can carry.','종이를 접으면 글을 보호하고 운반하기 쉬워집니다.'),
      part('Address','주소','A postal address routes a physical object. This exhibition uses a fictional destination.','우편 주소는 종이가 갈 곳을 알려 줍니다. 전시에서는 가상 주소를 사용합니다.'),
      part('Prepaid packet postage','우편선 요금 선납','The 1848 United States–United Kingdom convention set a combined rate of one shilling for a half-ounce letter from Britain.','1848년 영미 우편 협약으로 영국발 반 온스 편지의 합산 요금은 1실링이었습니다.')
    ], ['The letter reached the fictional address.','편지가 가상의 주소에 도착했습니다.']),
  era(1870, ['Telegraph','전신'], ['Manual telegraph key','수동 전신 키'], 'scene-key',
    ['A long journey becomes a handful of short and long signals.','먼 거리를 짧고 긴 신호 몇 개로 건넙니다.'],
    ['Timed press','누르는 길이'], ['Wired code','유선 부호'], ['Telegram dispatched','전보 발신'], [12], ['telegraph'], [
      part('Key','전신 키','A key makes and breaks an electrical circuit. Releasing it ends the signal.','키를 누르면 전기 회로가 연결되고, 손을 떼면 신호가 끊깁니다.'),
      part('Dot and dash','점과 선','Short and long pulses encode symbols. The exhibit teaches a simplified International Morse sequence.','짧고 긴 펄스로 글자를 나타냅니다. 전시에서는 국제 모스 부호를 간단히 체험합니다.'),
      part('Operator','전신 기사','Trained operators could listen to the signals and transcribe words on arrival.','숙련된 기사는 도착한 신호를 듣고 글로 옮길 수 있었습니다.')
    ], ['The receiving office decoded and delivered MEET.','수신 전신국에서 MEET를 해독하고 전달했습니다.']),
  era(1920, ['Operator telephone','교환수 전화'], ['Candlestick telephone','촛대형 전화기'], 'scene-exchange',
    ['Before you could speak to someone, an operator had to connect the line.','상대와 이야기하려면 먼저 교환수가 회선을 이어 줘야 했습니다.'],
    ['Receiver and speech','수화기와 음성'], ['Manual exchange','수동 교환 회선'], ['Connection attempted','전화 연결 시도'], [0], ['exchange','switchboard'], [
      part('Earpiece','수화기','On a candlestick telephone, the receiver lifts from a hook and is held to the ear.','촛대형 전화기는 고리에 걸린 수화기를 들어 귀에 댔습니다.'),
      part('Fixed transmitter','고정 송화기','The mouthpiece stays on the upright body while the earpiece is held separately.','수화기는 손에 들고, 전화기 몸체에 붙은 송화기에 대고 말했습니다.'),
      part('Manual exchange','수동 교환국','An operator at a manual exchange could connect two subscribers through a switchboard.','수동 교환국에서는 교환수가 교환대로 두 가입자를 연결했습니다.')
    ], ['The exchange routed the call to the destination line.','교환국이 목적지 회선으로 통화를 연결했습니다.']),
  era(1995, ['Numeric pager','숫자 호출기'], ['One-way numeric pager','단방향 숫자 호출기'], 'scene-pager',
    ['You leave a number. The next move belongs to the person carrying the pager.','번호를 남기고 호출기를 가진 사람이 전화하기를 기다립니다.'],
    ['Telephone keypad','전화 키패드'], ['One-way radio','단방향 무선 호출'], ['Callback number sent','회신 번호 발신'], [13], ['paging'], [
      part('Numeric display','숫자 표시창','The display could show a callback number alongside an alert.','화면에는 알림과 함께 회신할 번호가 표시될 수 있었습니다.'),
      part('Radio receiver','무선 수신부','A one-way pager receives a radio signal. The sender gets no response from that receiver.','단방향 호출기는 무선 신호를 받습니다. 이 수신기를 통해 발신자가 답을 받지는 않습니다.'),
      part('Callback','회신 전화','The receiver uses a separate telephone to call the number. A numeric page does not carry a chat conversation.','수신자는 다른 전화기로 번호에 전화를 겁니다. 숫자 호출 자체로는 대화를 나눌 수 없습니다.')
    ], ['The paging service transmitted your number to the receiver.','호출 서비스가 수신기에 번호를 전달했습니다.'])
];
