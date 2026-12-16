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
// `tip` is where the part really touches, measured from its centre: the nib, the fork, the plug's contacts.
// The ring is drawn there, so the ring, the hit area and the finished position are one point.
export const contact = (step,[x,y]) => [x+(step.tip?.[0]||0),y+(step.tip?.[1]||0)];
const step = (id,from,to,en,ko,options={}) => ({id,from,to,label:[en,ko],...options});

export const setups = {
  1850: [
    step('pen',[674,293],[360,177],'Dip the pen in the ink pot','펜촉을 잉크병에 담그세요',{tip:[-85,11],ring:6.8,radius:78,sound:'paper',done:['Pen dipped in ink','펜에 잉크를 묻혔어요'],hint:['Press on the pen, keep holding, and bring its tip to the ink. Then let go.','펜을 누른 채 펜촉을 잉크까지 옮긴 다음 손을 떼세요.']}),
    step('fold',[737,292],[605,308],'Drag the right half over to fold the page','오른쪽 절반을 왼쪽으로 끌어 접으세요',{requiresDraft:true,rest:[671,300],radius:56,sound:'paper',done:['Letter folded','편지를 접었어요'],hint:['Let go on the circle. The page folds in half.','원 위에서 손을 떼면 편지지가 반으로 접힙니다.']}),
    step('letter',[363,339],[657,198],'Drag the folded letter into the envelope','접은 편지를 봉투 안으로 끌어 넣으세요',{sound:'paper',done:['Letter is inside','편지를 넣었어요'],hint:['Drop it on the circle in the open envelope.','열린 봉투의 원 위에 놓으세요.']}),
    step('seal',[278,335],[654,256],'Drag the red wax seal onto the envelope','빨간 봉인을 봉투 위로 끌어 놓으세요',{sound:'closure',done:['Envelope closed','봉투를 닫았어요'],hint:['Drop it on the circle to close the envelope.','원 위에 놓으면 봉투가 닫힙니다.']}),
    step('turn-envelope',[654,252],null,'Click the envelope to turn it over','봉투를 눌러 뒤집으세요',{press:true,sound:'paper',done:['Address written','주소를 적었어요'],hint:['Minji’s address is written on the front for you.','앞면에 민지의 주소가 적힙니다.']}),
    step('stamp',[313,269],[772,178],'Drag the round PAID stamp to the top corner','둥근 우표를 위쪽 모서리로 끌어 놓으세요',{sound:'paper',done:['Postage paid','우표를 붙였어요'],hint:['Drop it on the circle at the top right of the envelope.','봉투 오른쪽 위의 원에 놓으세요.']}),
    step('post',[369,314],[722,221],'Drag the envelope into the post box','봉투를 우체통에 끌어 넣으세요',{sound:'closure',send:'post',hint:['Drop it on the slot. This sends your letter to Minji.','투입구에 놓으면 민지에게 편지가 발송됩니다.']})
  ],
  1870: [
    step('binding',[244,385],[577,287],'Drag the loose wire to the telegraph','떨어진 전선을 전신기로 끌어 놓으세요',{tip:[22,-1],cable:[111,434],wrong:[[430,283]],sound:'contact',done:['Telegraph connected','전신기를 연결했어요'],hint:['Pull the metal end of the wire to the circle. This connects the line.','전선의 금속 끝을 원까지 끌면 회선이 연결됩니다.']})
  ],
  1920: [
    step('receiver',[543,287],[563,122],'Lift the earpiece to request Minji’s line','수화기를 들어 민지의 회선을 요청하세요',{cable:[717,359],sound:'receiver'}),
    step('exchange',[312,407],[632,213],'As the operator, plug into Minji’s jack','교환수로서 민지의 잭에 플러그를 꽂으세요',{cable:[213,443],wrong:[[514,213],[750,213]],sound:'contact',send:'operator'})
  ],
  1985: [
    step('line',[273,380],[655,262],'Drag the phone cable into the wall socket','전화선을 벽 소켓에 끌어 꽂으세요',{cable:[116,414],tip:[40,-4],wrong:[[550,262]],sound:'contact',done:['Phone connected','전화를 연결했어요'],hint:['Use the socket marked LINE, under the circle.','원이 표시된 LINE 소켓에 꽂으세요.']}),
    step('handset',[505,199],[505,87],'Drag the receiver up to pick up the phone','수화기를 위로 끌어 전화를 드세요',{cable:[411,351],sound:'dialtone',stage:1,done:['You hear the dial tone','신호음이 들려요'],hint:['The receiver is the part you hold to your ear. Lift it to the circle.','수화기는 귀에 대는 부분입니다. 원까지 들어 올리세요.']})
  ],
  1995: [
    step('pager-call',[529,353],[588,166],'Lift the sender’s handset to reach the paging service','송신 전화기의 수화기를 들어 호출 서비스에 연결하세요',{cable:[289,415],sound:'receiver'})
  ],
  2000: [
    step('rear-cover',[484,246],[484,155],'Drag the back cover up to take it off','뒷면 덮개를 위로 끌어 빼세요',{
      slide:[0,-1], settle:[780,246], sound:'release', done:['Cover is off','덮개를 열었어요'],
      hint:['Press on the cover and slide it toward the top of the phone.','덮개를 누른 채 휴대전화 위쪽으로 미세요.']
    }),
    step('sim',[636,369],[484,356],'Drag the small SIM card into the phone','작은 SIM 카드를 휴대전화에 끌어 넣으세요',{
      radius:54,sound:'contact',done:['SIM card is in','SIM 카드를 넣었어요'],hint:['Drop it on the circle at the bottom. The SIM card gives the phone its number.','아래쪽 원에 놓으세요. SIM 카드가 있어야 전화번호를 쓸 수 있습니다.']
    }),
    step('battery',[637,259],[484,245],'Drag the battery into the phone','배터리를 휴대전화에 끌어 넣으세요',{
      radius:60,sound:'cell',done:['Battery is in','배터리를 넣었어요'],hint:['Drop it on the circle in the empty space.','비어 있는 칸의 원 위에 놓으세요.']
    }),
    step('close-cover',[780,246],[484,246],'Drag the cover back onto the phone','덮개를 휴대전화 위로 다시 끌어 놓으세요',{
      radius:62,seatFrom:[484,222],sound:'closure',done:['Cover is closed','덮개를 닫았어요'],hint:['Drop it on the circle. It clicks shut.','원 위에 놓으면 딸깍 닫힙니다.']
    }),
    step('inspect',[484,246],[642,246],'Drag the phone to the right to turn it over','휴대전화를 오른쪽으로 끌어 뒤집으세요',{
      axis:'x',settle:[484,246],sound:'case',done:['Keypad is facing you','키패드가 보여요'],hint:['You will see the screen and the keypad.','화면과 키패드가 나타납니다.']
    }),
    step('power',[484,93],null,'Press and hold the power button at the top','맨 위의 전원 버튼을 길게 누르세요',{
      hold:680,boot:1050,sound:'phone',stage:1,done:['Phone is on','휴대전화를 켰어요'],hint:['Keep holding until the circle fills.','원이 다 찰 때까지 계속 누르세요.']
    })
  ],
  2005: [
    step('iec',[263,387],insertion(ports.iec),'Drag the black power cable into the computer','검은색 전원선을 컴퓨터에 끌어 꽂으세요',{tip:[28,2],cable:[92,369],wrong:[ports.ethernet],sound:'power',done:['Power connected','전원을 연결했어요'],hint:['Drop the plug on the circled socket at the top.','위쪽 원이 표시된 소켓에 꽂으세요.']}),
    step('ethernet',[270,402],insertion(ports.ethernet),'Drag the white internet cable into the computer','흰색 인터넷 선을 컴퓨터에 끌어 꽂으세요',{tip:[28,2],cable:[113,468],wrong:[ports.iec],sound:'contact',done:['Internet connected','인터넷을 연결했어요'],hint:['Drop the plug on the circled socket below the power cable.','전원선 아래, 원이 표시된 소켓에 꽂으세요.']}),
    step('desktop-power',button,null,'Click the power button to turn the computer on','전원 버튼을 눌러 컴퓨터를 켜세요',{press:true,boot:1050,sound:'desktop',stage:1,done:['Computer is on','컴퓨터를 켰어요'],hint:['It is the round button at the bottom right of the computer.','컴퓨터 오른쪽 아래의 둥근 버튼입니다.']})
  ],
  2015: [
    step('ejector',[709,366],[546,267],'Press the tool into the eject hole','분리 핀을 배출 구멍에 눌러 넣으세요',{sound:'release'}),
    step('nano-sim',[754,323],[660,264],'Set the nano‑SIM into the tray’s cut corner','잘린 모서리에 맞춰 나노 SIM을 트레이에 넣으세요',{sound:'cell'}),
    step('tray',[658,264],[530,264],'Press the SIM tray flush with the edge','SIM 트레이를 옆면과 평평해질 때까지 밀어 넣으세요',{axis:'x',sound:'closure'}),
    step('wake',[531,148],null,'Press the side button','측면 버튼을 누르세요',{press:true,sound:'phone'}),
    step('unlock',[404,371],[545,371],'Slide across the lock screen','잠금 화면을 옆으로 밀어 여세요',{axis:'x',sound:'phone',stage:1})
  ],
  2026: [
    step('magsafe',[720,301],[341,303],'Drag the phone onto the round charger','휴대전화를 둥근 충전기로 끌어 놓으세요',{sound:'cell',done:['Phone is charging','충전 중이에요'],hint:['Drop it on the circle. It snaps into place.','원 위에 놓으면 딱 맞게 붙습니다.']}),
    step('authenticate',[294,368],[294,227],'Swipe up on the phone to unlock it','휴대전화를 위로 밀어 잠금을 푸세요',{axis:'y',sound:'phone',done:['Phone unlocked','잠금을 풀었어요'],hint:['Press on the line near the bottom of the screen and drag it up to the circle.','화면 아래쪽 선을 누른 채 원까지 위로 끄세요.']})
  ],
  2040: [
    step('undock-ar',[427,324],[427,154],'Drag the glasses up off the stand','안경을 위로 끌어 거치대에서 꺼내세요',{axis:'y',sound:'release',done:['Glasses picked up','안경을 들었어요'],hint:['Press on the glasses and lift them to the circle.','안경을 누른 채 원까지 들어 올리세요.']}),
    step('view-ar',[427,154],[800,218],'Drag the glasses onto the person’s face','안경을 사람의 얼굴로 끌어 씌우세요',{sound:'spatial',done:['Glasses fit','안경을 썼어요'],hint:['Drop them on the circle between the eyes.','두 눈 사이의 원에 놓으세요.']}),
    step('calibrate-ar',[898,226],null,'Press and hold the button on the glasses','안경의 버튼을 길게 누르세요',{hold:730,boot:470,sound:'spatial',stage:1,done:['You now see through the glasses','이제 안경을 통해 보고 있어요'],hint:['Keep holding until the circle fills. Then you look through the glasses.','원이 다 찰 때까지 누르면 안경을 통해 보게 됩니다.']})
  ],
  2070: [
    step('relay-on',[691,349],null,'Press the terminal’s edge switch','단말기 가장자리의 전원 스위치를 누르세요',{press:true,sound:'phone'}),
    step('align-relay',[403,289],[644,207],'Rotate the aperture into the reference outline','조리개를 기준 윤곽에 맞게 돌리세요',{angle:23,sound:'spatial'}),
    step('relay-lock',[644,207],null,'Hold the aligned aperture to open the channel','정렬된 조리개를 길게 눌러 채널을 여세요',{hold:560,sound:'contact'})
  ],
  2100: [
    step('case-tacit',[390,307],[390,151],'Drag the ear piece up out of its case','귀에 거는 기기를 위로 끌어 케이스에서 꺼내세요',{axis:'y',sound:'release',done:['Ear piece picked up','기기를 들었어요'],hint:['Press on the curved piece and lift it to the circle.','굽은 기기를 누른 채 원까지 들어 올리세요.']}),
    step('position-tacit',[390,151],[677,246],'Drag the ear piece onto the ear','기기를 귀로 끌어 거세요',{sound:'contact',done:['Ear piece is on','기기를 걸었어요'],hint:['Drop it on the circle over the ear outline.','귀 그림 위의 원에 놓으세요.']}),
    step('calibrate-tacit',[654,311],null,'Press and hold the button on the ear piece','기기의 버튼을 길게 누르세요',{hold:700,sound:'spatial',done:['Ready. You choose what to share','준비됐어요. 보낼 내용은 직접 고릅니다'],hint:['Keep holding until the circle fills. This turns the imagined device on.','원이 다 찰 때까지 누르면 가상의 기기가 켜집니다.']})
  ]
};

export function currentSetup(year,chapter) {
  return setups[year]?.[chapter.physical];
}
