import { earlyEras, earlySources } from './early-eras.mjs';

export const bi = (en, ko) => [en, ko];
const era = (year, title, device, image, intro, input, medium, signal, signals, source, finish) =>
  ({ year, title, device, image, intro, input, medium, signal, signals, source, finish, future: year > 2026 });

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
    bi('Rotary movement','회전식 다이얼'), bi('Wired voice','유선 음성'), bi('Connected','연결됨'), [0], ['rotary','pulse','rotaryPhoto'], bi('The voice connection has been established.','음성 통화가 연결되었습니다.')),
  era(2000, bi('SMS','문자 메시지'), bi('Nokia 3310 · GSM handset','노키아 3310 · GSM 휴대전화'), 'scene-nokia',
    bi('A pocket-sized keypad could send a short message across a mobile network.','주머니에 들어가는 휴대전화의 키패드로 이동통신망을 통해 짧은 문자를 보낼 수 있었습니다.'),
    bi('Multi-tap keypad','멀티탭 키패드'), bi('GSM / SMS','GSM / 문자 메시지'), bi('Message sent','문자 발신'), [1], ['nokia','teardown'], bi('The handset reports that your SMS was sent.','휴대전화에 문자 발신이 표시됩니다.')),
  era(2005, bi('Instant messenger','인스턴트 메신저'), bi('Desktop instant messenger','데스크톱 메신저'), 'scene-desktop',
    bi('An internet connection brought messages straight to a desktop window.','인터넷에 연결하면 데스크톱 대화창으로 바로 메시지를 보낼 수 있었습니다.'),
    bi('Keyboard and mouse','키보드와 마우스'), bi('Internet messaging','인터넷 메신저'), bi('Delivered','도착'), [1,2], ['messenger'], bi('The invitation has reached the receiving messenger.','수신 측 메신저에 초대가 도착했습니다.')),
  era(2015, bi('Read receipts','읽음 확인'), bi('iPhone 6–era touchscreen','아이폰 6 시대의 터치스크린'), 'scene-touch',
    bi('Now the conversation could tell you when a message had been seen.','이제 상대가 메시지를 확인했다는 표시까지 볼 수 있었습니다.'),
    bi('Capacitive touch','정전식 터치'), bi('Mobile internet','모바일 인터넷'), bi('Delivered','도착'), [1,3,4], ['touch','messages','read'], bi('The invitation has reached the destination app.','수신 측 앱에 초대가 도착했습니다.')),
  era(2026, bi('Hyperconnection','초연결'), bi('Contemporary mobile device','동시대 스마트폰'), 'products/phone-hero',
    bi('A single handset carries text, voice, video and location.','스마트폰 하나로 문자, 음성, 영상, 위치를 전할 수 있습니다.'),
    bi('Touch, voice and video','터치·음성·영상'), bi('Networked channels','다중 네트워크 채널'), bi('Delivered','도착'), [0,1,3,4,5], ['mobile','read'], bi('Your invitation has reached its destination.','초대가 목적지에 도착했습니다.')),
  era(2040, bi('Spatial communication','공간 소통'), bi('SIGHTLINE · Optical wearable','사이트라인 · 광학 웨어러블'), 'products/glasses-hero',
    bi('The interface leaves the screen and moves into the space around you.','화면을 벗어난 인터페이스가 내 주변 공간으로 들어옵니다.'),
    bi('Spatial target and review','공간 선택과 검토'), bi('Wearable / assisted text','웨어러블 / 문구 보조'), bi('Spatial delivery','전달 상태'), [1,6], ['spatial'], bi('Invitation delivered to the spatial inbox.','초대가 공간 받은편지함에 도착했습니다.')),
  era(2070, bi('Digital representation','디지털 대리인'), bi('RELAY · Telepresence terminal','릴레이 · 원격 현존 단말'), 'scene-relay',
    bi('A terminal can forward a message through a delegated routing service.','단말이 위임된 경로를 통해 메시지를 전달할 수 있습니다.'),
    bi('Delegated routing','위임 전달 경로'), bi('Mediated telepresence','중개형 원격 현존'), bi('Forwarding service','중계 서비스'), [1,7], ['presence'], bi('The invitation has been forwarded to the destination.','초대가 목적지로 전달되었습니다.')),
  era(2100, bi('Neural communication','신경 기반 소통'), bi('TACIT · Intention interface','태싯 · 의도 인터페이스'), 'products/cuff-hero',
    bi('Select what you want to share, then approve how the interface packages it for transmission.','전할 의도를 고르고, 인터페이스가 구성한 전송 내용을 승인하세요.'),
    bi('Intention composition','의도 조합'), bi('Consent-based simulation','동의 기반 시뮬레이션'), bi('Intention transmitted','의도 전송'), [8], ['neural'], bi('Your approved intention has been delivered.','승인한 의도가 도착했습니다.'))
];

const catalog = [...existingEras, ...earlyEras].sort((a,b)=>a.year-b.year);
const primaryYears = new Set([1850,1870,1985,2000,2005,2026,2040,2100]);
export const eras = catalog.filter(era=>primaryYears.has(era.year));
export const archivedEras = catalog.filter(era=>!primaryYears.has(era.year));
export const eraIndex = year => eras.findIndex(era=>era.year === year);

export const talk = bi('Let’s meet someday.', '언젠가 꼭 만나고 싶어요.');
