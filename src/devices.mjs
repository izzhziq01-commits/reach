import { fictionalNumber, keyLabels } from './session.mjs';
import { talk, signals } from './archive.mjs';
import { earlyDevice } from './early-devices.mjs';

export const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const button = (action, label, style = '', value = '', extra = '') =>
  `<button type="button" class="button ${style}" data-action="${action}" data-value="${escape(value)}" ${extra}>${label}</button>`;
const recipientName=t=>`<span class="person-name">${t('Minji','민지')}</span>`;
export const methodNames = {
  post:['Handwritten letter','손편지'], telegram:['Telegram','전보'], operator:['Operator call','교환수 전화'], page:['Numeric page','숫자 호출'],
  call: ['Rotary call','회전식 전화'], sms: ['SMS','문자 메시지'], im: ['Instant message','메신저'],
  text: ['Text message','텍스트 메시지'], voice: ['Voice note','음성 메시지'], video: ['Video call','영상 통화'],
  group: ['Group message','그룹 메시지'], location: ['Place invitation','장소 초대'], spatial: ['Spatial invitation','공간 초대'],
  assisted: ['Assisted invitation','문구 보조 초대'], agent: ['Digital representative','디지털 대리인'],
  direct: ['Direct message','직접 메시지'], intent: ['Selected intention','선택한 의도']
};

export function useDevice(era, state, t, tr) {
  const local = {
    b: (action, en, ko, style = '', value = '', extra = '') => button(action, t(en,ko), style, value,extra),
    tr, t, escape
  };
  if (state.busy) return '';
  const interfaceByYear = { 1985: rotary, 2000: sms, 2005: messenger, 2015: touchscreen, 2026: modern, 2040: spatial, 2070: representative, 2100: intention };
  return interfaceByYear[era.year]?.(state,local) ?? earlyDevice(era.year,state,local);
}

function rotary(s,{b,t}) {
  const digits = s.digits;
  return `<div class="rotary-interface">
    <div class="row">${b('book',s.book?'Close address book':'Open address book',s.book?'주소록 닫기':'주소록 열기',!s.book&&!digits?'primary':'quiet','','aria-controls="dial-address" aria-expanded="' + s.book + '"')}${s.stage === 0 ? b('stage','Lift receiver','수화기 들기','primary','1') : b('hang','Hang up','수화기 내려놓기','quiet')}</div>
    ${s.book ? `<div id="dial-address" class="address"><span>${recipientName(t)} · ${t('Boston','보스턴')}</span><strong>555–0135</strong><small>${t('Demonstration number · international exchange','시연 번호 · 국제 교환국')}</small></div>` : ''}
    ${s.stage ? `${!s.book&&!digits?`<p class="dial-next">${t('Click the address book to find Minji’s number.','주소록을 열어 민지의 전화번호를 찾으세요.')}</p>`:''}<div class="dial-record"><output aria-label="${t('Dialled number','입력한 전화번호')}" aria-live="polite">${digits || '—'}</output></div>
    ${s.book||digits?`<p class="device-instruction">${s.book && fictionalNumber.startsWith(digits) && digits.length<fictionalNumber.length
      ? t('Drag the highlighted digit clockwise to the stop, then release.','강조된 숫자를 시계 방향으로 멈춤쇠까지 끈 뒤 놓으세요.')
      : t('Drag each digit clockwise to the stop, or use the number keys.','숫자를 시계 방향으로 멈춤쇠까지 끌거나 숫자 키를 사용하세요.')}</p>`:''}
    <div class="row">${b('erase','Erase last digit','마지막 숫자 지우기','quiet','',''+(digits ? '' : 'disabled'))}${b('transmit','Call Minji','민지에게 전화','primary','call',digits.length === fictionalNumber.length ? '' : 'disabled')}</div>` : `<p class="hint">${t('Find Minji’s number and lift the receiver.','민지의 번호를 찾고 수화기를 들어 보세요.')}</p>`}
    ${s.signal === 'wrong' ? `<p role="status">${t('The number doesn’t match. Open the address book and erase digits to correct it.','번호가 다릅니다. 주소록을 열고 숫자를 지워 고치세요.')}</p>` : ''}
  </div>`;
}

function draft(s,{b,t}, max=320, showCount=true) {
  return `<label class="field"><span>${t('Type your message','메시지를 입력하세요')}</span><textarea id="draft" data-field="draft" maxlength="${max}" rows="2" placeholder="${escape(t(...talk))}">${escape(s.draft)}</textarea></label>
  <div class="row draft-tools">${b('fill','Use sample or previous message','예시 또는 이전 메시지 사용','quiet')}${showCount ? `<output id="count">${s.draft.length} / ${max}</output>` : ''}</div>`;
}

function sms(s,l) {
  const {b,t} = l;
  const instructions = [
    t('The phone is off.','휴대전화가 꺼져 있습니다.'),
    t('MENU / CONTACTS','메뉴 / 연락처'),
    `CONTACTS / ${recipientName(t)}`,
    `${recipientName(t)} / ${t('NEW MESSAGE','새 메시지')}`
  ];
  const steps = [
    b('stage','Switch on','전원 켜기','primary','1'),
    b('stage','Open contacts','연락처 열기','primary','2'),
    b('stage','Minji','민지','primary','3'),
    b('stage','Write SMS','문자 작성','primary','4')
  ];
  return `<div class="sms-interface">
    <div class="lcd"><span>NOKIA 3310 / SMS</span>${s.stage < 4 ? `<strong>${instructions[s.stage]}</strong>` : `<output aria-live="polite">${escape(s.draft) || t('Write message','메시지 작성')}</output>`}</div>
    ${s.stage < 4 ? `<div class="row">${steps[s.stage]}${s.stage > 0 ? b('stage','Back','뒤로','quiet',String(s.stage-1)) : ''}</div>` : `
    <p class="hint keypad-hint" data-keypad-hint><strong>${t('Press the keys on the phone.','휴대전화의 키를 누르세요.')}</strong><span>${t('Tap a number key repeatedly to choose a letter: 2 gives a, b, c. Pause before the next letter on the same key.','같은 숫자 키를 여러 번 누르면 글자가 바뀝니다. 2는 a, b, c입니다. 같은 키로 다음 글자를 입력하려면 잠깐 기다리세요.')}</span></p>
    <details class="alternative" ${s.alt ? 'open' : ''}><summary>${s.longMessage?t('Shorten previous message','이전 메시지 줄이기'):t('Type instead','직접 입력하기')}</summary>${s.longMessage?`<p class="hint">${t('SMS allows 160 characters. Use the original below as a reference for a shorter message.','문자 메시지는 160자까지 보낼 수 있습니다. 아래 원문을 참고해 짧게 써 보세요.')}</p><blockquote>${escape(s.longMessage)}</blockquote>`:''}${draft(s,l,160,false)}</details>
    <div class="row sms-actions">${b('delete','Backspace','지우기','quiet')}<output id="count">${s.draft.length} / 160</output>${b('transmit','Send SMS','문자 보내기','primary','sms',s.draft.trim() ? '' : 'disabled')}</div>
    `}</div>`;
}

function messenger(s,l) {
  const {t,b} = l;
  const steps = [b('stage','Power on','전원 켜기','primary','1'), b('stage','Open Messenger','메신저 열기','primary','2'),
    b('stage','Sign in as Guest','게스트로 로그인','primary','3'), b('stage','Open Minji’s chat','민지와 대화 열기','primary','4')];
  return `<div class="messenger">
    <div class="window-title"><span>●</span> ${t('Desktop Messenger','데스크톱 메신저')}</div>
    ${s.stage >= 3 ? `<div class="presence"><span></span>${recipientName(t)} · ${t('Online','온라인')}</div>` : ''}
    ${s.stage < 4 ? steps[s.stage] : `${draft(s,l)}<div class="row">${b('transmit','Send message','메시지 보내기','primary','im',s.draft.trim()?'':'disabled')}</div>`}
    </div>`;
}

function touchscreen(s,l) {
  const {t,b} = l;
  const steps = [b('stage','Unlock phone','잠금 풀기','primary','1'), b('stage','Open Messages','메시지 열기','primary','2'),
    b('stage','Select Minji','민지 선택','primary','3')];
  return `<div class="touchscreen"><header>${t('Messages','메시지')} ${s.stage >= 3 ? ' / ' + t('Minji','민지') : ''}</header>
    ${s.stage < 3 ? steps[s.stage] : `${draft(s,l)}
    <div class="row">${b('emoji','Add ☺','☺ 추가','quiet')}${b('attach','Add meeting place','만날 장소 추가','quiet')}${b('transmit','Send message','메시지 보내기','primary','text',s.draft.trim()?'':'disabled')}</div>
    ${s.attachment ? `<p class="hint">${t('Attached · Library entrance','첨부됨 · 도서관 입구')}</p>` : ''}`}</div>`;
}

function modern(s,l) {
  const {t,b} = l;
  const methods = ['text','voice','video','group','location'];
  return `<div class="modern-interface"><div class="row modern-user"><span class="avatar" aria-hidden="true">M</span><strong>${recipientName(t)}</strong></div>
    <p class="hint">${t('Tap a messaging option below to reach Minji.','아래에서 민지에게 연락할 방법을 누르세요.')}</p>
    <div class="row methods">${methods.map(method => button('method',t(...methodNames[method]), s.choice === method ? 'selected' : 'quiet',method,`aria-pressed="${s.choice === method}"`)).join('')}</div>
    ${!s.choice ? '' : s.choice === 'video' ? `<p>${t('Start a simulated call to share the invitation.','초대를 전하는 영상 통화를 시뮬레이션합니다.')}</p>${b('transmit','Start video call','영상 통화 시작','primary','video')}` :
      s.choice === 'voice' ? `<p>${t('Listen to a simulated voice invitation.','가상의 음성 초대를 들어 보세요.')}</p><div class="row">${b('voice','Preview voice note','음성 메시지 미리 보기','quiet')}${b('transmit','Send voice note','음성 메시지 보내기','primary','voice')}</div>${s.voice ? `<p class="hint" role="status">“${s.draft.trim()?escape(s.draft.trim()):t(...talk)}”</p>` : ''}` :
      s.choice === 'location' ? `<p>${t('Library entrance · suggested meeting place','도서관 입구 · 만남 장소 제안')}</p>${b('transmit','Share meeting invitation','장소가 담긴 초대 보내기','primary','location')}` :
      `${s.choice === 'group' ? `<p class="hint">${t('Minji and friends','민지와 친구들')}</p>` : ''}${draft(s,l)}${b('transmit','Send invitation','초대 보내기','primary',s.choice,s.draft.trim()?'':'disabled')}`}
  </div>`;
}

function spatial(s,l) {
  const {t,b} = l;
  return `<div class="spatial-interface">
    ${s.stage < 2 ? `<div class="spatial-target">${s.stage === 0 ? b('stage','Activate spatial display','공간 디스플레이 켜기','primary','1') : b('stage','Select Minji','민지 선택','primary','2')}</div>` :
    `<div class="spatial-window">
    ${s.stage === 2 ? b('stage','Write a message','메시지 쓰기','primary','3') : `${draft(s,l)}
    <div class="row">${b('assist','Suggest wording','다른 문구 제안','quiet')}${b('stage','Review draft','문구 검토','quiet','4',s.draft.trim()?'':'disabled')}</div>
    ${s.stage === 4 ? `<p class="hint">${t('Review or edit the wording above, then approve to transmit.','위 문구를 검토하거나 수정한 후 전송을 승인하세요.')}</p>
    <div class="row">${b('stage','Cancel review','검토 취소','quiet','3')}${b('transmit','Approve and send','승인 후 보내기','primary',s.assisted?'assisted':'spatial',s.draft.trim()?'':'disabled')}</div>` : ''}`}</div>`}
    </div>`;
}

function representative(s,{t,b}) {
  return `<div class="relay-interface"><p class="hint">${t('Forwarding service ready','중계 서비스 준비됨')}</p>
    <div class="representative-mark"><span aria-hidden="true">◉</span><div><strong>${t('Authorized digital representative','승인된 디지털 대리인')}</strong><small>${t('Delegated routing','위임된 전달 경로')}</small></div></div>
    ${s.choice === 'agent' ? `<p>${t('“I can route your invitation to the destination inbox.”','“초대를 수신함으로 전달할 수 있습니다.”')}</p>
      <div class="row">${b('transmit','Forward Saturday at 3','토요일 오후 3시 초대 전달','primary','agent')}</div>`:''}
    ${s.choice === 'direct' ? `<blockquote>“${t(...talk)}”</blockquote>${b('transmit','Send directly to Minji','민지에게 직접 보내기','primary','direct')}` : ''}
    <div class="row">${b('method','Talk to representative','디지털 대리인에게 말하기','quiet','agent')}${b('method','Direct message','직접 메시지','quiet','direct')}</div>
    </div>`;
}

const intentFields = [
  ['person',['Person','상대'],[['Minji','민지']]],
  ['act',['Intention','의도'],[['Meet','만나기'],['Spend time together','함께 시간 보내기']]],
  ['tone',['Tone','말투'],[['Friendly','다정하게'],['Direct','간결하게'],['Gentle','부드럽게']]]
];
export { intentFields };

function intention(s,{t,b}) {
  return `<div class="tacit-interface">
    <p class="hint">${s.stage===1?t('Read the interpreted message, then approve or cancel.','해석된 메시지를 읽고 승인하거나 취소하세요.'):t('Select a recipient, intention and tone, then review the simulation.','받는 사람, 의도, 말투를 선택한 뒤 시뮬레이션을 검토하세요.')}</p>
    ${s.stage === 1 ? `<div class="intention-preview">
    <label class="field"><span class="sr-only">${t('Edit transmitted wording','전달 문구 수정')}</span><textarea id="draft" data-field="draft" rows="2" maxlength="320">${escape(s.draft)}</textarea></label>
    <div class="row">${b('stage','Edit selections','선택 수정','quiet','0')}${b('intent-cancel','Cancel transmission','전송 취소','quiet')}${b('transmit','Approve transmission','전송 승인','primary','intent',s.draft.trim()?'':'disabled')}</div></div>` :
    `<div class="intent-slots">${intentFields.map(([field,label,choices]) => `<label class="field"><span>${t(...label)}</span><select data-field="${field}" id="intent-${field}"><option value="">${t('Select','선택')}</option>${choices.map((v,i)=>`<option value="${i}" ${s[field] === String(i) ? 'selected' : ''}>${t(...v)}</option>`).join('')}</select></label>`).join('')}</div>
    ${b('intent-preview','Review intention','의도 검토','primary','',intentFields.every(([field])=>s[field])?'':'disabled')}
    ${s.signal === 'canceled' ? `<p class="hint" role="status">${t('Transmission canceled.','전송을 취소했습니다.')}</p>` : ''}`}
  </div>`;
}

const modernSignals = {
  video: ['Video connection established','영상 통화 연결'],
  voice: ['Voice note delivered','음성 메시지 도착'],
  group: ['Posted in the group','그룹에 게시됨'],
  location: ['Place link sent','장소 링크 발신'],
  text: ['Delivered','도착']
};

export function observedSignal(era,s,t) {
  if (era.year === 2026 && modernSignals[s.method]) return t(...modernSignals[s.method]);
  if (era.year === 2070 && s.method === 'direct') return t('Queued for Minji','민지 확인 대기');
  return t(...era.signal);
}

export function observedSignals(era,s) {
  if (era.year === 2026) {
    if (s.method==='video') return [0,5];
    if (s.method==='text') return [1,3,4,5];
    return s.method==='voice' ? [1,3,5] : [1,5];
  }
  if (era.year === 2070 && s.method === 'direct') return [1];
  return era.signals;
}

const keyPositions = [[20,66.7],[50,68.5],[79,66.7],[21,73.7],[50,75.6],[78,73.7],[23,80.8],[50,82.5],[76,80.8],[24,88.1],[50,90.1],[75,88.1]];

export function phoneArtifact(s,t,opened) {
  const keys=opened && s.stage===4 && !s.busy && !s.delivery;
  return `<div class="nokia-hardware">
    <img src="./media/objects/nokia-front.webp" alt="${t('Assembled grey Nokia 3310','조립 상태의 회색 노키아 3310')}" fetchpriority="high">
    <div class="hardware-lcd" data-contact="${s.stage===3}" aria-hidden="true">${!opened?'3310':s.busy?t('Sending…','전송 중…'):s.completed?t('Sent','전송됨'):s.stage===4?escape(s.draft)||t('New message','새 메시지'):['','MENU','CONTACTS',t('Minji','민지')][s.stage]}</div>
    ${opened && !s.busy && !s.delivery && s.stage>0 && s.stage<4 ? button('stage',`<span class="sr-only">${[null,t('Contacts','연락처'),t('Minji','민지'),t('Write SMS','문자 작성')][s.stage]}</span>`,'hardware-key menu-key',s.stage+1,'style="--key-x:50%;--key-y:53.8%"') : ''}
    ${keys?`<div class="phone-keys" ${s.keyed?'':'data-invite'} role="group" aria-label="${t('Multi-tap keypad','멀티탭 키패드')}">${[...'123456789*0#'].map((key,i)=>{
      const [x,y]=keyPositions[i];
      return button('key',`<span class="sr-only">${key} ${keyLabels[key]}</span>`,'hardware-key',key,`style="--key-x:${x}%;--key-y:${y}%"`);
    }).join('')}</div>`:''}
  </div>`;
}
