import { earlyEras, earlySources } from './early-eras.mjs';

export const bi = (en, ko) => [en, ko];
const component = (en, ko, about, 설명) => ({ title: bi(en, ko), about: bi(about, 설명) });
const era = (year, title, device, image, intro, input, medium, signal, signals, source, components, finish) =>
  ({ year, title, device, image, intro, input, medium, signal, signals, source, components, finish, future: year > 2026 });

export const facts = {
  chesterKey: ['Benjamin Healley / Museums Victoria · Chester No. 309 (CC BY 4.0)', 'https://collections.museumsvictoria.com.au/items/396963'],
  rotaryOperating: ['Infrogmation of New Orleans · Model 500 with the receiver off hook (CC BY-SA 3.0)', 'https://commons.wikimedia.org/wiki/File:BellWesternElectricRotaryPhoneC.jpg'],
  rotaryRest: ['Infrogmation of New Orleans · Model 500 on hook (CC BY-SA 3.0)', 'https://commons.wikimedia.org/wiki/File:BellWesternElectricRotaryPhoneA.jpg'],
  postalRail: ['National Postal Museum · early railway mail', 'https://postalmuseum.si.edu/research-article/the-railway-mail-service-history-of-the-service/the-creation-1832-1864'],
  wireHistory: ['Library of Congress · invention and use of the telegraph', 'https://www.loc.gov/collections/samuel-morse-papers/articles-and-essays/invention-of-the-telegraph/'],
  gsmStandard: ['ETSI · GSM 03.40 short message service', 'https://www.etsi.org/deliver/etsi_gts/03/0340/05.02.00_60/gsmts_0340v050200p.pdf'],

  nokiaGreyFront: ['Multicherry · grey Nokia 3310 front photograph (CC BY-SA 4.0)', 'https://commons.wikimedia.org/wiki/File:Nokia_3310_grey_front_(tidied_and_enhanced).jpg'],
  nokiaGreyRear: ['Multicherry · grey Nokia 3310 back photograph (CC BY-SA 4.0)', 'https://commons.wikimedia.org/wiki/File:Nokia_3310_grey_back.jpg'],
  nokiaGreyInner: ['Multicherry · same Nokia 3310 without battery or SIM (CC BY-SA 4.0)', 'https://commons.wikimedia.org/wiki/File:Nokia_3310_grey_inside_without_battery_or_SIM.jpg'],
  nokiaGuide: ['Nokia · original 3310 user guide, pp. 24–27', 'https://ringtones.specialtyansweringservice.net/wp-content/uploads/2014/08/manuals/nokia-3310-userguide.pdf'],
  iecPhoto: ['Boivie · IEC C13 cable photograph (CC0 1.0)', 'https://commons.wikimedia.org/wiki/File:SANS_164-2_IEC_60320_C13_cable.jpg'],
  ethernetPhoto: ['David Monniaux · Ethernet plug photograph (CC BY-SA 2.0 FR)', 'https://commons.wikimedia.org/wiki/File:Ethernet_RJ45_connector_p1160054.jpg'],
  desktopHardware: ['Dell · OptiPlex GX620 hardware and connectors', 'https://dl.dell.com/manuals/all-products/esuprt_desktop/esuprt_optiplex_desktop/optiplex-gx620_user%27s%20guide_en-us.pdf'],
  iphoneSix: ['Beamish4 · iPhone 6 silver front photograph (CC BY-SA 4.0)', 'https://commons.wikimedia.org/wiki/File:Apple_iPhone_6_(Silver)_-_Front.jpg'],
  simTray: ['Apple · iPhone SIM tray locations and replacement', 'https://support.apple.com/en-ge/109357'],
  magnetic: ['Apple · MagSafe magnetic alignment', 'https://support.apple.com/en-eg/105047'],
  bellModular: ['Bell System Practices · 500DM modular connection', 'https://www.telephonecollectors.info/index.php/browse/bsps-bell-system/most-popular/502-sets-cb/2850-502-521-402-i5-service-500c-d-500dm-telephone-sets-tl/file'],
  bunnell: ['Smithsonian · Bunnell key and sounder binding posts', 'https://americanhistory.si.edu/collections/object/nmah_1336704'],

  ...earlySources,
  nokiaFace: ['Discostu · Nokia 3310 blue (public domain)', 'https://commons.wikimedia.org/wiki/File:Nokia_3310_blue.jpg'],
  rotary: ['Cooper Hewitt · Model 500 Telephone', 'https://www.cooperhewitt.org/wp-content/uploads/2018/04/BobGselects_Brochure_013118_finalspreads_lo_res.pdf'],
  pulse: ['Ralph O. Meyer · Old-Time Telephones', 'https://atcaonline.com/wp-content/uploads/2020/06/Ralph-O-Meyer-3rd-Ed.pdf'],
  rotaryPhoto: ['ProhibitOnions · Western Electric Model 500 photograph', 'https://commons.wikimedia.org/wiki/File:WE500dialphone.jpg'],
  nokia: ['Nokia · 3310 disassembly documentation', 'https://www.ifixit.com/Document/jcxWJK5xlhpGMayn/Nokia-3310-Disassembly.pdf'],
  teardown: ['iFixit contributors · Original Nokia 3310 Teardown', 'https://www.ifixit.com/Teardown/Original%2BNokia%2B3310%2BTeardown/182666'],
  nokiaService: ['Nokia · 3310 service disassembly instructions', 'https://www.ifixit.com/Document/jcxWJK5xlhpGMayn/Nokia-3310-Disassembly.pdf'],
  nokiaPhoto: ['screw badluck / Ubcule · Disassembled Nokia 3310 photograph', 'https://commons.wikimedia.org/wiki/File:Nokia_3310_disassembled_(filtered)_(no_border).jpg'],
  messenger: ['Microsoft · MSN Messenger 7.0 release, 2005', 'https://news.microsoft.com/source/2005/04/07/global-availability-of-msn-messenger-and-msn-spaces-connects-people-around-the-world/'],
  touch: ['Apple · iPhone 6 technical specifications', 'https://support.apple.com/en-gb/111954'],
  messages: ['Apple · iPhone 6 accessibility documentation, 2014', 'https://www.apple.com/accessibility/pdf/iPhone_6_VPAT.pdf'],
  read: ['Apple · Read receipts in Messages', 'https://support.apple.com/en-gb/guide/iphone/iph5e713a045/ios/27'],
  mobile: ['iFixit · iPhone 16 teardown, 2024', 'https://www.ifixit.com/News/100352/we-hot-wired-the-iphone-16'],
  iphonePhoto: ['Alex Diaz-Kokaisl and contributors · Assembled iPhone 16 photograph', 'https://www.ifixit.com/Guide/iPhone%2B16%2BScreen%2BReplacement/177288'],
  iphoneSpecs: ['Apple · iPhone 16 technical specifications', 'https://support.apple.com/en-us/121029'],
  nokiaSize: ['National Communications Commission, Taiwan · Nokia 3310 specimen dimensions', 'https://www.ncc.gov.tw/chinese/files/07051/477_942_070517_1.pdf'],
  spatial: ['Microsoft · HoloLens 2 hardware', 'https://learn.microsoft.com/en-us/hololens/hololens2-hardware'],
  presence: ['Google Research · Project Starline', 'https://research.google/pubs/project-starline-a-high-fidelity-telepresence-system/'],
  neural: ['Willett et al. · A high-performance speech neuroprosthesis', 'https://doi.org/10.1038/s41586-023-06377-x']
};

export const signals = [
  bi('Call attempted', '통화 시도'), bi('Message sent', '메시지 발신'), bi('Online presence', '온라인 상태'),
  bi('Delivery confirmed', '수신 확인'), bi('Read status', '읽음 표시'), bi('Recent social activity', '최근 소셜 활동'),
  bi('Estimated availability', '전달 상태'), bi('Representative response', '대리인 응답'),
  bi('Intention transmitted', '의도 전송'), bi('Actual circumstances', '실제 상황'), bi('Genuine understanding', '서로에 대한 이해'),
  bi('Letter posted','우편 발송'), bi('Telegram dispatched','전보 발신'), bi('Callback number sent','회신 번호 발신')
];
export const deviceDimensions = {
  1985: { height: 123, width: 210, source: 'rotary' },
  2000: { height: 113, width: 48, source: 'nokiaSize' },
  2015: { height: 138.1, width: 67, source: 'touch' },
  2026: { height: 147.6, width: 71.6, source: 'iphoneSpecs' }
};

const existingEras = [
  era(1985, bi('Rotary telephone','회전식 전화'), bi('Household rotary telephone','가정용 회전식 전화기'), 'scene-rotary',
    bi('To reach a person, you first had to reach a place.','누군가에게 닿으려면 먼저 그 사람이 있을 장소로 전화를 걸어야 했습니다.'),
    bi('Rotary movement','회전식 다이얼'), bi('Wired voice','유선 음성'), bi('Connected','연결됨'), [0], ['rotary','pulse','rotaryPhoto'], [
      component('Handset','수화기','Separate transmitter and receiver convert sound to electrical change and back. Speech travels over the connected line.','송화기와 수화기는 소리와 전기 신호를 서로 바꿉니다. 음성은 연결된 회선을 따라 이동합니다.'),
      component('Pulse dial','펄스 다이얼','A spring returns the finger wheel. During its return, contacts interrupt the line a counted number of times: ten pulses for zero.','손가락을 놓으면 스프링이 다이얼을 되돌립니다. 이때 접점이 회선을 숫자만큼 끊어 신호를 보냅니다. 0은 열 번입니다.'),
      component('Ringer','벨 장치','An incoming ringing signal drives the bell mechanism. Anyone near the shared household extension can hear it.','전화가 오면 신호가 벨을 울립니다. 같은 집에서 전화기 가까이에 있는 사람이라면 누구나 들을 수 있습니다.'),
      component('Line connection','유선 연결','The household number routes the call to a fixed telephone line.','집 전화번호로 걸면 통화가 고정 전화 회선으로 연결됩니다.')
    ], bi('The voice connection has been established.','음성 통화가 연결되었습니다.')),
  era(2000, bi('SMS','문자 메시지'), bi('Nokia 3310 · GSM handset','노키아 3310 · GSM 휴대전화'), 'scene-nokia',
    bi('A pocket-sized keypad could send a short message across a mobile network.','주머니에 들어가는 휴대전화의 키패드로 이동통신망을 통해 짧은 문자를 보낼 수 있었습니다.'),
    bi('Multi-tap keypad','멀티탭 키패드'), bi('GSM / SMS','GSM / 문자 메시지'), bi('Message sent','문자 발신'), [1], ['nokia','teardown'], [
      component('Front housing','전면 하우징','The removable front shell holds the keys in position and protects the LCD window.','분리형 전면 하우징은 키를 고정하고 LCD 창을 보호합니다.'),
      component('Monochrome LCD','흑백 LCD','The display shows a small text area. Short messages let a conversation fit within that limited space.','작은 화면에는 짧은 글을 표시할 수 있습니다. 그 제한된 공간에서도 문자로 대화를 나눌 수 있었습니다.'),
      component('Main board','메인보드','The board processes input and runs the phone’s communication electronics. The keys alone produce no radio signal.','기판은 키 입력을 처리하고 통신 회로를 제어합니다. 키를 누르는 행위 자체가 전파를 만드는 것은 아닙니다.'),
      component('Removable battery','분리형 배터리','Removing the rear cover exposes the battery. Mobile power made communication independent of a fixed telephone socket.','뒷면 커버를 열면 배터리가 보입니다. 이동식 전원 덕분에 고정 전화 단자 없이도 통신할 수 있었습니다.'),
      component('Inner chassis and antenna area','내부 섀시와 안테나 영역','The inner structure holds the board and shields electronics. The internal antenna links the handset to the GSM network.','내부 구조는 기판을 지지하고 회로를 차폐합니다. 내장 안테나로 GSM 망에 연결합니다.'),
      component('Rear battery cover','후면 배터리 커버','This cover slides away to expose the user-removable battery.','후면 커버를 밀어 빼면 사용자가 교체할 수 있는 배터리가 보입니다.'),
      component('Keypad membrane','키패드 멤브레인','Flexible keys press contacts beneath them. Several letters share each number key, and the timing of presses determines the selected letter.','유연한 키를 누르면 아래 접점이 닫힙니다. 숫자 키 하나에 여러 글자가 배정되며 누르는 간격에 따라 글자가 정해집니다.')
    ], bi('The handset reports that your SMS was sent.','휴대전화에 문자 발신이 표시됩니다.')),
  era(2005, bi('Instant messenger','인스턴트 메신저'), bi('Desktop instant messenger','데스크톱 메신저'), 'scene-desktop',
    bi('An internet connection brought messages straight to a desktop window.','인터넷에 연결하면 데스크톱 대화창으로 바로 메시지를 보낼 수 있었습니다.'),
    bi('Keyboard and mouse','키보드와 마우스'), bi('Internet messaging','인터넷 메신저'), bi('Delivered','도착'), [1,2], ['messenger'], [
      component('Keyboard','키보드','A full keyboard turns typing into a rapid back-and-forth. A desktop environment also ties that input to a workplace or room.','키보드는 빠른 대화를 가능하게 합니다. 데스크톱이라는 환경은 그 대화를 특정 공간과 연결합니다.'),
      component('Messaging client','메신저 프로그램','Separate contact and conversation views make it possible to browse presence before starting a chat.','연락처와 대화창이 나뉘어 있어 대화 전에 접속 상태부터 볼 수 있습니다.'),
      component('Presence service','접속 상태 서비스','The messenger reports which accounts are connected to the service.','메신저가 서비스에 연결된 계정의 상태를 표시합니다.'),
      component('Network link','네트워크 연결','Internet messaging can carry text and richer media over the same application connection.','인터넷 메신저에서는 하나의 연결로 글뿐 아니라 다양한 미디어도 주고받을 수 있습니다.')
    ], bi('The invitation has reached the receiving messenger.','수신 측 메신저에 초대가 도착했습니다.')),
  era(2015, bi('Read receipts','읽음 확인'), bi('iPhone 6–era touchscreen','아이폰 6 시대의 터치스크린'), 'scene-touch',
    bi('Now the conversation could tell you when a message had been seen.','이제 상대가 메시지를 확인했다는 표시까지 볼 수 있었습니다.'),
    bi('Capacitive touch','정전식 터치'), bi('Mobile internet','모바일 인터넷'), bi('Delivered','도착'), [1,3,4], ['touch','messages','read'], [
      component('Touch display','터치 디스플레이','The touch layer and display let a single surface switch between keyboard, conversation and map.','터치층과 디스플레이가 하나의 표면을 키보드, 대화창, 지도로 바꿉니다.'),
      component('Mobile radio','이동통신 무선부','Wi-Fi and cellular data let a chat continue beyond a desktop network connection.','와이파이와 셀룰러 데이터 덕분에 책상 앞을 떠나서도 대화를 이어갈 수 있습니다.'),
      component('Camera and location','카메라와 위치','Sensors let an invitation carry a photograph or a place as well as words.','센서를 활용해 초대에 글뿐 아니라 사진이나 장소도 담을 수 있습니다.'),
      component('Read receipt','읽음 확인','A read receipt is an application status that can be controlled in settings.','읽음 확인은 앱의 설정에서 제어할 수 있는 상태 표시입니다.')
    ], bi('The invitation has reached the destination app.','수신 측 앱에 초대가 도착했습니다.')),
  era(2026, bi('Hyperconnection','초연결'), bi('Contemporary mobile device','동시대 스마트폰'), 'products/phone-hero',
    bi('A single handset carries text, voice, video and location.','스마트폰 하나로 문자, 음성, 영상, 위치를 전할 수 있습니다.'),
    bi('Touch, voice and video','터치·음성·영상'), bi('Networked channels','다중 네트워크 채널'), bi('Delivered','도착'), [0,1,3,4,5], ['mobile','read'], [
      component('Display assembly','디스플레이 모듈','One interface can switch among messaging, calls and activity feeds without changing devices.','기기를 바꾸지 않고도 같은 화면에서 메시지, 통화, 활동 피드를 오갈 수 있습니다.'),
      component('Camera module','카메라 모듈','The camera turns gesture and expression into video data for transmission.','카메라가 표정과 몸짓을 전송 가능한 영상 데이터로 바꿉니다.'),
      component('Logic board','로직 보드','Processing and communication circuits coordinate inputs, notifications and the return of status signals.','처리 회로와 통신 회로는 입력을 처리하고 알림과 상태 신호를 주고받습니다.'),
      component('Battery','배터리','The battery powers the display, processor and radios while the phone is carried.','이동 중에도 배터리가 화면, 프로세서, 무선 회로에 전력을 공급합니다.'),
      component('Network status','네트워크 상태','The interface displays status updates reported by the network and messaging services.','인터페이스가 네트워크와 메시지 서비스에서 받은 상태를 표시합니다.')
    ], bi('Your invitation has reached its destination.','초대가 목적지에 도착했습니다.')),
  era(2040, bi('Spatial communication','공간 소통'), bi('SIGHTLINE · Optical wearable','사이트라인 · 광학 웨어러블'), 'products/glasses-hero',
    bi('The interface leaves the screen and moves into the space around you.','화면을 벗어난 인터페이스가 내 주변 공간으로 들어옵니다.'),
    bi('Spatial target and review','공간 선택과 검토'), bi('Wearable / assisted text','웨어러블 / 문구 보조'), bi('Spatial delivery','전달 상태'), [1,6], ['spatial'], [
      component('Optical layer','광학 레이어','The fictional lens guides display light into the wearer’s field of view. Contemporary optical see-through headsets inspire the concept.','가상의 렌즈가 화면 빛을 착용자의 시야에 전달합니다. 현실의 투과형 광학 헤드셋에서 영감을 얻었습니다.'),
      component('Spatial anchors','공간 기준점','The exhibit keeps three interface elements at independent depths. These are rendered browser positions in the simulation.','전시 속 세 인터페이스 요소는 서로 다른 깊이에 놓입니다. 브라우저가 시뮬레이션에서 그 위치를 그립니다.'),
      component('Draft assistant','문구 작성 보조','The assistant offers an alternative phrasing. The sender can edit or decline it before any simulated send.','보조 기능이 다른 표현을 제안합니다. 발신자는 전송을 시뮬레이션하기 전에 수정하거나 거절할 수 있습니다.'),
      component('Delivery indicator','전달 상태','The concept display marks the transmission as it reaches the spatial inbox.','이 콘셉트의 디스플레이는 메시지가 공간 받은편지함에 도착했음을 표시합니다.')
    ], bi('Invitation delivered to the spatial inbox.','초대가 공간 받은편지함에 도착했습니다.')),
  era(2070, bi('Digital representation','디지털 대리인'), bi('RELAY · Telepresence terminal','릴레이 · 원격 현존 단말'), 'scene-relay',
    bi('A terminal can forward a message through a delegated routing service.','단말이 위임된 경로를 통해 메시지를 전달할 수 있습니다.'),
    bi('Delegated routing','위임 전달 경로'), bi('Mediated telepresence','중개형 원격 현존'), bi('Forwarding service','중계 서비스'), [1,7], ['presence'], [
      component('Live capture','실시간 캡처','The concept draws on telepresence research that carries audiovisual cues such as gaze and spatial audio.','시선과 공간 음향 같은 시청각 단서를 전달하는 원격 현존 연구에서 영감을 얻었습니다.'),
      component('Identity boundary','신원 구분','The terminal labels whether an invitation is sent directly or via a forwarding service.','단말이 초대를 직접 보내는지 중계 서비스를 거치는지 표시합니다.'),
      component('Delegated permissions','위임된 권한','The simulated representative is authorized to forward an invitation to the recipient’s inbox.','가상의 대리인에게 수신함으로 초대를 전달할 권한이 부여됩니다.'),
      component('Routing receipt','경로 확인','A receipt records when the forwarding system passes the invitation to the destination.','중계 시스템이 초대를 목적지에 전달하면 그 기록을 표시합니다.')
    ], bi('The invitation has been forwarded to the destination.','초대가 목적지로 전달되었습니다.')),
  era(2100, bi('Neural communication','신경 기반 소통'), bi('TACIT · Intention interface','태싯 · 의도 인터페이스'), 'products/cuff-hero',
    bi('Select what you want to share, then approve how the interface packages it for transmission.','전할 의도를 고르고, 인터페이스가 구성한 전송 내용을 승인하세요.'),
    bi('Intention composition','의도 조합'), bi('Consent-based simulation','동의 기반 시뮬레이션'), bi('Intention transmitted','의도 전송'), [8], ['neural'], [
      component('Contact surface','접촉 표면','The soft interface is an industrial-design concept. It has no demonstrated sensing capability.','부드러운 접촉면은 산업디자인 콘셉트입니다. 검증된 감지 기능은 없습니다.'),
      component('Selected intention','선택한 의도','A browser control supplies every input. Research on speech neuroprostheses does not establish unrestricted thought reading.','모든 입력은 브라우저에서 선택합니다. 발화 신경보철 연구가 제한 없는 생각 읽기를 입증한 것은 아닙니다.'),
      component('Interpretation layer','해석 레이어','The scenario composes a possible representation from the visitor’s choices. Its wording can be reviewed and edited.','시나리오는 관람객의 선택을 바탕으로 하나의 표현을 구성합니다. 문구를 검토하고 수정할 수 있습니다.'),
      component('Consent controller','동의 제어기','The sender reviews and approves the selected information before the simulation transmits it.','발신자가 선택한 정보를 검토하고 승인하면 시뮬레이션에서 전송합니다.')
    ], bi('Your approved intention has been delivered.','승인한 의도가 도착했습니다.'))
];

const catalog = [...existingEras, ...earlyEras].sort((a,b)=>a.year-b.year);
const primaryYears = new Set([1850,1870,1985,2000,2005,2026,2040,2100]);
export const eras = catalog.filter(era=>primaryYears.has(era.year));
export const archivedEras = catalog.filter(era=>!primaryYears.has(era.year));
export const eraIndex = year => eras.findIndex(era=>era.year === year);

export const talk = bi('Let’s meet someday.', '언젠가 만나요.');
