// Screen coordinates taken from the orthographic rear and front product plates.
export const desktopHardware = {
  center:[645,262],
  width:44,
  ports:{iec:[591,156],ethernet:[544,238]},
  leads:{iec:[557,149],ethernet:[511,231]},
  button:[706,367],
};
const {ports,button}=desktopHardware;
const insertion = ([x,y]) => [x-28,y-2];
const step = (id,from,to,en,ko,options={}) => ({id,from,to,label:[en,ko],...options});

export const setups = {
  1850: [
    step('pen',[674,293],[354,180],'Dip the pen into the inkwell','펜촉을 잉크병에 담그세요',{sound:'paper'}),
    step('fold',[671,327],[474,248],'Fold the written page along the crease','적은 편지를 접는 선에 맞춰 접으세요',{requiresDraft:true,sound:'paper'}),
    step('letter',[363,339],[680,205],'Slide the folded page into the envelope','접은 편지를 봉투에 넣으세요',{sound:'paper'}),
    step('seal',[278,335],[652,242],'Press the seal onto the flap','봉투 덮개에 봉인을 붙이세요',{sound:'closure'}),
    step('turn-envelope',[654,252],null,'Turn the sealed envelope face up','봉인한 봉투를 앞으로 뒤집으세요',{press:true,sound:'paper'}),
    step('address',[645,280],null,'Write the address on the front','봉투 앞면에 주소를 쓰세요',{press:true,sound:'paper'}),
    step('stamp',[313,269],[772,178],'Mark the packet postage paid','해외 우편 요금 납부 표시를 찍으세요',{sound:'paper'}),
    step('post',[369,314],[722,221],'Slip the envelope through the post slot','봉투를 우편함 투입구에 넣으세요',{sound:'closure',send:'post'})
  ],
  1870: [
    step('binding',[244,385],[579,287],'Seat the loose line lead on the open binding post','느슨한 회선을 열린 단자에 끼우세요',{cable:[111,434],wrong:[[430,283]],sound:'contact'})
  ],
  1920: [
    step('receiver',[543,287],[563,122],'Lift the earpiece to request Minji’s line','수화기를 들어 민지의 회선을 요청하세요',{cable:[717,359],sound:'receiver'}),
    step('exchange',[312,407],[632,213],'As the operator, plug into Minji’s jack','교환수로서 민지의 잭에 플러그를 꽂으세요',{cable:[213,443],wrong:[[514,213],[750,213]],sound:'contact',send:'operator'})
  ],
  1985: [
    step('line',[273,380],[665,258],'Seat the modular line cord in the wall jack','모듈러 전화선을 벽면 잭에 꽂으세요',{cable:[116,414],wrong:[[590,258]],sound:'contact'}),
    step('handset',[505,199],[505,87],'Lift the handset off the cradle','받침대에서 수화기를 드세요',{cable:[411,351],sound:'dialtone',stage:1})
  ],
  1995: [
    step('pager-call',[529,353],[588,166],'Lift the sender’s handset to reach the paging service','송신 전화기의 수화기를 들어 호출 서비스에 연결하세요',{cable:[289,415],sound:'receiver'})
  ],
  2000: [
    step('rear-cover',[484,246],[484,155],'Slide off the rear cover','후면 덮개를 밀어 빼세요',{
      slide:[0,-1], settle:[780,246], sound:'release',
      hint:['Grip the cover and slide it toward the top edge. The latch releases as you drag.','덮개를 잡고 위로 밀면 잠금쇠가 풀립니다.']
    }),
    step('sim',[636,369],[484,356],'Insert the SIM card','SIM 카드를 넣으세요',{
      radius:54,sound:'contact',hint:['Drag the SIM to the marked metal holder. The contacts are face down.','SIM을 표시된 금속 홀더에 맞추세요. 접점은 아래를 향합니다.']
    }),
    step('battery',[637,259],[484,245],'Insert the battery','배터리를 넣으세요',{
      radius:60,sound:'cell',hint:['Match the top contacts, then lower the battery into the bay.','상단 접점을 맞춘 뒤 배터리를 홈에 넣으세요.']
    }),
    step('close-cover',[780,246],[484,246],'Close the rear cover','후면 덮개를 닫으세요',{
      radius:62,seatFrom:[484,222],sound:'closure',hint:['Bring the cover over the handset. It slides down to lock.','덮개를 본체 위에 맞추면 아래로 밀려 고정됩니다.']
    }),
    step('inspect',[484,246],[642,246],'Turn the phone over','휴대전화를 뒤집으세요',{
      axis:'x',settle:[484,246],sound:'case',hint:['Drag the handset to the right to reveal its keypad.','휴대전화를 오른쪽으로 끌어 키패드를 보이게 하세요.']
    }),
    step('power',[484,93],null,'Hold the power button','전원 버튼을 길게 누르세요',{
      hold:680,boot:1050,sound:'phone',stage:1,hint:['Press and hold the small key at the top of the handset.','휴대전화 맨 위의 작은 키를 길게 누르세요.']
    })
  ],
  2005: [
    step('iec',[263,387],insertion(ports.iec),'Seat the IEC power connector','IEC 전원 커넥터를 꽂으세요',{cable:[92,369],wrong:[ports.ethernet],sound:'power'}),
    step('ethernet',[270,402],insertion(ports.ethernet),'Clip the Ethernet plug into the RJ‑45 jack','이더넷 플러그를 RJ‑45 잭에 꽂으세요',{cable:[113,468],wrong:[ports.iec],sound:'contact'}),
    step('desktop-power',button,null,'Press the power switch on the front of the tower','본체 앞면의 전원 스위치를 누르세요',{press:true,boot:1050,sound:'desktop',stage:1})
  ],
  2015: [
    step('ejector',[709,366],[546,267],'Press the tool into the eject hole','분리 핀을 배출 구멍에 눌러 넣으세요',{sound:'release'}),
    step('nano-sim',[754,323],[660,264],'Set the nano‑SIM into the tray’s cut corner','잘린 모서리에 맞춰 나노 SIM을 트레이에 넣으세요',{sound:'cell'}),
    step('tray',[658,264],[530,264],'Press the SIM tray flush with the edge','SIM 트레이를 옆면과 평평해질 때까지 밀어 넣으세요',{axis:'x',sound:'closure'}),
    step('wake',[531,148],null,'Press the side button','측면 버튼을 누르세요',{press:true,sound:'phone'}),
    step('unlock',[404,371],[545,371],'Slide across the lock screen','잠금 화면을 옆으로 밀어 여세요',{axis:'x',sound:'phone',stage:1})
  ],
  2026: [
    step('magsafe',[720,301],[341,303],'Bring the phone onto the magnetic charging puck','휴대전화를 자석 충전 패드에 올려놓으세요',{sound:'cell'}),
    step('authenticate',[294,368],[294,227],'Charging · swipe up to unlock','충전 중 · 위로 밀어 잠금 해제',{axis:'y',sound:'phone'})
  ],
  2040: [
    step('undock-ar',[427,324],[427,154],'Lift the optical frame from its dock','광학 프레임을 독에서 들어 올리세요',{axis:'y',sound:'release'}),
    step('view-ar',[427,154],[726,218],'Bring the frame to the viewing position','프레임을 눈앞 위치로 가져오세요',{sound:'spatial'}),
    step('calibrate-ar',[656,235],null,'Hold the near reticle to align both depths','가까운 조준점을 길게 눌러 두 깊이를 정렬하세요',{hold:730,sound:'spatial',stage:1})
  ],
  2070: [
    step('relay-on',[691,349],null,'Press the terminal’s edge switch','단말기 가장자리의 전원 스위치를 누르세요',{press:true,sound:'phone'}),
    step('align-relay',[403,289],[644,207],'Rotate the aperture into the reference outline','조리개를 기준 윤곽에 맞게 돌리세요',{angle:23,sound:'spatial'}),
    step('relay-lock',[644,207],null,'Hold the aligned aperture to open the channel','정렬된 조리개를 길게 눌러 채널을 여세요',{hold:560,sound:'contact'})
  ],
  2100: [
    step('case-tacit',[390,307],[390,151],'Lift the cuff out of its case','이어 커프를 케이스에서 들어 올리세요',{axis:'y',sound:'release'}),
    step('position-tacit',[390,151],[677,246],'Align the cuff with the illustrated ear','이어 커프를 귀 그림에 맞추세요',{sound:'contact'}),
    step('calibrate-tacit',[692,275],null,'Hold the alignment point to calibrate the simulation','정렬점을 길게 눌러 시뮬레이션을 보정하세요',{hold:700,sound:'spatial'})
  ]
};

export function currentSetup(year,chapter) {
  return setups[year]?.[chapter.physical];
}
