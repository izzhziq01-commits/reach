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
    step('pen',[674,293],[354,180],'Drag the pen to the ring beside the inkwell','펜을 잉크병 옆 원까지 끌어 놓으세요',{sound:'paper',hint:['Hold the pen and move it onto the dashed ring. It snaps into the ink when close.','펜을 잡고 점선 원 위로 옮기세요. 가까이 가면 잉크에 맞춰 들어갑니다.']}),
    step('fold',[671,327],[474,248],'Drag the page to the fold line','편지를 접는 선까지 끌어 놓으세요',{requiresDraft:true,sound:'paper'}),
    step('letter',[363,339],[680,205],'Drag the folded letter into the envelope','접은 편지를 봉투 안으로 끌어 넣으세요',{sound:'paper'}),
    step('seal',[278,335],[652,242],'Drag the seal onto the envelope flap','봉인을 봉투 덮개로 끌어 놓으세요',{sound:'closure'}),
    step('turn-envelope',[654,252],null,'Click the envelope to turn it over','봉투를 눌러 앞면으로 뒤집으세요',{press:true,sound:'paper'}),
    step('address',[645,280],null,'Click the front of the envelope to add the address','봉투 앞면을 눌러 주소를 적으세요',{press:true,sound:'paper'}),
    step('stamp',[313,269],[772,178],'Drag the stamp to the marked corner','우표를 표시된 모서리로 끌어 놓으세요',{sound:'paper'}),
    step('post',[369,314],[722,221],'Drag the envelope into the post slot','봉투를 우편함 투입구로 끌어 넣으세요',{sound:'closure',send:'post'})
  ],
  1870: [
    step('binding',[244,385],[579,287],'Drag the loose wire to the marked screw terminal','느슨한 전선을 표시된 나사 단자로 끌어 놓으세요',{cable:[111,434],wrong:[[430,283]],sound:'contact'})
  ],
  1920: [
    step('receiver',[543,287],[563,122],'Lift the earpiece to request Minji’s line','수화기를 들어 민지의 회선을 요청하세요',{cable:[717,359],sound:'receiver'}),
    step('exchange',[312,407],[632,213],'As the operator, plug into Minji’s jack','교환수로서 민지의 잭에 플러그를 꽂으세요',{cable:[213,443],wrong:[[514,213],[750,213]],sound:'contact',send:'operator'})
  ],
  1985: [
    step('line',[273,380],[665,258],'Drag the phone cable to the marked wall jack','전화선을 표시된 벽면 잭으로 끌어 놓으세요',{cable:[116,414],wrong:[[590,258]],sound:'contact'}),
    step('handset',[505,199],[505,87],'Drag the receiver up off its cradle','수화기를 받침대에서 위로 끌어 올리세요',{cable:[411,351],sound:'dialtone',stage:1})
  ],
  1995: [
    step('pager-call',[529,353],[588,166],'Lift the sender’s handset to reach the paging service','송신 전화기의 수화기를 들어 호출 서비스에 연결하세요',{cable:[289,415],sound:'receiver'})
  ],
  2000: [
    step('rear-cover',[484,246],[484,155],'Drag the rear cover upward to slide it off','후면 덮개를 위로 끌어 빼세요',{
      slide:[0,-1], settle:[780,246], sound:'release',
      hint:['Grip the cover and slide it toward the top edge. The latch releases as you drag.','덮개를 잡고 위로 밀면 잠금쇠가 풀립니다.']
    }),
    step('sim',[636,369],[484,356],'Drag the SIM card into the marked metal slot','SIM 카드를 표시된 금속 슬롯으로 끌어 놓으세요',{
      radius:54,sound:'contact',hint:['Drag the SIM to the marked metal holder. The contacts are face down.','SIM을 표시된 금속 홀더에 맞추세요. 접점은 아래를 향합니다.']
    }),
    step('battery',[637,259],[484,245],'Drag the battery into the marked compartment','배터리를 표시된 칸에 끌어 놓으세요',{
      radius:60,sound:'cell',hint:['Match the top contacts, then lower the battery into the bay.','상단 접점을 맞춘 뒤 배터리를 홈에 넣으세요.']
    }),
    step('close-cover',[780,246],[484,246],'Drag the cover back over the handset','덮개를 휴대전화 위로 끌어 닫으세요',{
      radius:62,seatFrom:[484,222],sound:'closure',hint:['Bring the cover over the handset. It slides down to lock.','덮개를 본체 위에 맞추면 아래로 밀려 고정됩니다.']
    }),
    step('inspect',[484,246],[642,246],'Drag the phone right to reveal the keypad','휴대전화를 오른쪽으로 끌어 키패드를 보이게 하세요',{
      axis:'x',settle:[484,246],sound:'case',hint:['Drag the handset to the right to reveal its keypad.','휴대전화를 오른쪽으로 끌어 키패드를 보이게 하세요.']
    }),
    step('power',[484,93],null,'Hold the small power button at the top until the phone starts','휴대전화가 켜질 때까지 위쪽 전원 버튼을 길게 누르세요',{
      hold:680,boot:1050,sound:'phone',stage:1,hint:['Press and hold the small key at the top of the handset.','휴대전화 맨 위의 작은 키를 길게 누르세요.']
    })
  ],
  2005: [
    step('iec',[263,387],insertion(ports.iec),'Drag the power cable to the marked IEC port','전원선을 표시된 IEC 포트로 끌어 놓으세요',{cable:[92,369],wrong:[ports.ethernet],sound:'power'}),
    step('ethernet',[270,402],insertion(ports.ethernet),'Drag the Ethernet cable to the marked RJ‑45 port','이더넷 케이블을 표시된 RJ‑45 포트로 끌어 놓으세요',{cable:[113,468],wrong:[ports.iec],sound:'contact'}),
    step('desktop-power',button,null,'Click the power switch on the front of the tower','본체 앞면의 전원 스위치를 누르세요',{press:true,boot:1050,sound:'desktop',stage:1})
  ],
  2015: [
    step('ejector',[709,366],[546,267],'Press the tool into the eject hole','분리 핀을 배출 구멍에 눌러 넣으세요',{sound:'release'}),
    step('nano-sim',[754,323],[660,264],'Set the nano‑SIM into the tray’s cut corner','잘린 모서리에 맞춰 나노 SIM을 트레이에 넣으세요',{sound:'cell'}),
    step('tray',[658,264],[530,264],'Press the SIM tray flush with the edge','SIM 트레이를 옆면과 평평해질 때까지 밀어 넣으세요',{axis:'x',sound:'closure'}),
    step('wake',[531,148],null,'Press the side button','측면 버튼을 누르세요',{press:true,sound:'phone'}),
    step('unlock',[404,371],[545,371],'Slide across the lock screen','잠금 화면을 옆으로 밀어 여세요',{axis:'x',sound:'phone',stage:1})
  ],
  2026: [
    step('magsafe',[720,301],[341,303],'Drag the phone onto the marked charger','휴대전화를 표시된 충전 패드로 끌어 놓으세요',{sound:'cell'}),
    step('authenticate',[294,368],[294,227],'Swipe up on the charging phone to unlock it','충전 중 · 위로 밀어 잠금 해제',{axis:'y',sound:'phone'})
  ],
  2040: [
    step('undock-ar',[427,324],[427,154],'Lift the glasses from the dock','안경을 위로 끌어 독에서 꺼내세요',{axis:'y',sound:'release',hint:['Drag the frame straight up to the ring.','안경테를 원까지 똑바로 끌어 올리세요.']}),
    step('view-ar',[427,154],[800,218],'Place the glasses on the wearer','착용자의 얼굴에 안경을 놓으세요',{sound:'spatial',hint:['Drag the frame to the ring between the wearer’s eyes.','안경테를 착용자의 두 눈 사이 원으로 끌어 놓으세요.']}),
    step('calibrate-ar',[900,239],null,'Frame fitted. Hold the ring to enter spatial view','안경을 맞췄습니다. 원을 길게 눌러 착용자 시점으로 들어가세요',{hold:730,boot:470,sound:'spatial',stage:1,hint:['Keep holding until the ring fills.','원이 채워질 때까지 계속 누르세요.']})
  ],
  2070: [
    step('relay-on',[691,349],null,'Press the terminal’s edge switch','단말기 가장자리의 전원 스위치를 누르세요',{press:true,sound:'phone'}),
    step('align-relay',[403,289],[644,207],'Rotate the aperture into the reference outline','조리개를 기준 윤곽에 맞게 돌리세요',{angle:23,sound:'spatial'}),
    step('relay-lock',[644,207],null,'Hold the aligned aperture to open the channel','정렬된 조리개를 길게 눌러 채널을 여세요',{hold:560,sound:'contact'})
  ],
  2100: [
    step('case-tacit',[390,307],[390,151],'Drag the cuff up out of its case','이어 커프를 위로 끌어 케이스에서 꺼내세요',{axis:'y',sound:'release'}),
    step('position-tacit',[390,151],[677,246],'Drag the cuff to the marked spot beside the ear','이어 커프를 귀 옆 표시까지 끌어 놓으세요',{sound:'contact'}),
    step('calibrate-tacit',[692,275],null,'Hold the circle until calibration completes','정렬점을 길게 눌러 시뮬레이션을 보정하세요',{hold:700,sound:'spatial'})
  ]
};

export function currentSetup(year,chapter) {
  return setups[year]?.[chapter.physical];
}
