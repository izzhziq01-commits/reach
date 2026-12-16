import { fictionalNumber, keyLabels } from './session.mjs';
import { talk, signals } from './archive.mjs';
import { earlyDevice } from './early-devices.mjs';
import { nextStage } from './recovery.mjs';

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

// One sentence that says what to press and what will happen, set above the control it describes.
const say=text=>`<p class="device-instruction">${text}</p>`;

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
  const digits = s.digits, next = fictionalNumber[digits.length];
  const slip = s.signal.startsWith('digit:') && s.signal.slice(6);
  const number = [...fictionalNumber].map((digit,i)=>`${i===3?'<i>–</i>':''}<b class="${i<digits.length?'dialled':i===digits.length?'next':''}">${digit}</b>`).join('');
  const book = s.book || digits ? `<div id="dial-address" class="address address-page"><span>${recipientName(t)} · ${t('Boston','보스턴')}</span><strong aria-label="${t('Number','전화번호')} 555 0135">${number}</strong></div>`
    : `<button type="button" class="address address-cover" data-action="book" aria-expanded="false"><span>${t('Address book','주소록')}</span><small>${t('Click to open','눌러서 열기')}</small></button>`;
  return `<div class="rotary-interface">
    ${say(!s.book && !digits ? t('Open the address book to find Minji’s number.','주소록을 열어 민지의 전화번호를 찾으세요.')
      : next ? t(`Click the highlighted ${next}, or drag it round to the metal stop.`,`표시된 ${next}번을 누르거나 금속 멈춤쇠까지 돌리세요.`)
      : t('The number is complete. Press Call Minji.','번호를 다 눌렀어요. 민지에게 전화를 누르세요.'))}
    ${book}
    <div class="dial-record sr-only"><output aria-label="${t('Dialled number','입력한 전화번호')}" aria-live="polite">${digits || '—'}</output><small>${digits.length} / ${fictionalNumber.length}</small></div>
    ${slip?`<p class="step-error" role="status">${next?t(`That was ${slip}. Try the highlighted ${next} again.`,`${slip}번을 눌렀어요. 표시된 ${next}번을 다시 눌러 보세요.`):''}</p>`:''}
    ${next?'':b('transmit','Call Minji','민지에게 전화','primary','call')}
    ${digits?`<div class="row">${b('erase','Erase last digit','마지막 숫자 지우기','quiet')}${b('clear-number','Clear number','번호 모두 지우기','quiet')}</div>`:''}
  </div>`;
}

function draft(s,{b,t}, max=320, showCount=true) {
  return `<label class="field"><span>${s.draft.trim()?t('Your message is ready. Change it if you like, then send it.','메시지가 준비됐어요. 원하면 고친 다음 보내세요.'):t('Type your message, then send it.','메시지를 입력한 다음 보내세요.')}</span><textarea id="draft" data-field="draft" maxlength="${max}" rows="2" placeholder="${escape(t(...talk))}">${escape(s.draft)}</textarea></label>
  <div class="row draft-tools">${s.draft.trim()?'':b('fill','Write it for me','대신 써 주기','quiet')}${showCount ? `<output id="count">${s.draft.length} / ${max}</output>` : ''}</div>`;
}

function sms(s,l) {
  const {b,t} = l;
  const screens = {
    1:[t('Press the wide key under the phone’s screen to open your contacts.','휴대전화 화면 아래의 넓은 키를 눌러 연락처를 여세요.'),b('stage','Open contacts','연락처 열기','primary',2)],
    2:[t('Minji is selected. Press the wide key again to write a text message.','민지가 선택됐어요. 넓은 키를 다시 눌러 문자를 쓰세요.'),b('stage','Write to Minji','민지에게 쓰기','primary',4)]
  };
  const screen = screens[s.stage];
  return `<div class="sms-interface">
    ${screen?say(screen[0]):''}
    ${screen ? `<div class="row">${screen[1]}</div>` : `
    <div class="lcd sr-only"><output aria-live="polite">${escape(s.draft) || t('Write message','메시지 작성')}</output></div>
    <p class="hint keypad-hint" data-keypad-hint><strong>${s.draft.trim()&&!s.keyed?t('Your message is on the phone. Press Send SMS, or change it with the number keys.','메시지가 휴대전화에 있어요. 문자 보내기를 누르거나 숫자 키로 고치세요.'):t('Press the number keys on the phone to write. Then press Send SMS.','휴대전화의 숫자 키를 눌러 글을 쓴 다음 문자 보내기를 누르세요.')}</strong><span>${t('Key 2 once is A, twice is B, three times is C.','2번 키는 한 번에 A, 두 번에 B, 세 번에 C입니다.')}</span></p>
    <details class="alternative" ${s.alt ? 'open' : ''}><summary>${s.longMessage?t('Shorten previous message','이전 메시지 줄이기'):t('Type with my keyboard instead','내 키보드로 입력하기')}</summary>${s.longMessage?`<p class="hint">${t('SMS allows 160 characters. Use the original below as a reference for a shorter message.','문자 메시지는 160자까지 보낼 수 있습니다. 아래 원문을 참고해 짧게 써 보세요.')}</p><blockquote>${escape(s.longMessage)}</blockquote>`:''}${draft(s,l,160,false)}</details>
    <div class="row sms-actions">${b('delete','Delete letter','한 글자 지우기','quiet')}<output id="count">${s.draft.length} / 160</output>${b('transmit','Send SMS','문자 보내기','primary','sms',s.draft.trim() ? '' : 'disabled')}</div>
    `}</div>`;
}

function messenger(s,l) {
  const {t,b} = l;
  const screens = {
    1:[t('Open the chat program on the computer.','컴퓨터의 채팅 프로그램을 여세요.'),b('stage','Open Messenger','메신저 열기','primary',3)],
    3:[t('Minji is online. Open the chat.','민지가 온라인이에요. 대화를 여세요.'),b('stage','Chat with Minji','민지와 대화하기','primary',4)]
  };
  const screen = screens[s.stage];
  return `${screen?say(screen[0]):say(t('Your message goes to Minji’s screen. Check it, then send it.','메시지가 민지의 화면으로 갑니다. 확인한 다음 보내세요.'))}<div class="messenger">
    <div class="window-title"><span>●</span> ${t('Desktop Messenger','데스크톱 메신저')}</div>
    ${s.stage >= 3 ? `<div class="presence"><span></span>${recipientName(t)} · ${t('Online','온라인')}</div>` : ''}
    ${screen ? screen[1] : `${draft(s,l)}<div class="row">${b('transmit','Send message','메시지 보내기','primary','im',s.draft.trim()?'':'disabled')}</div>`}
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

const shape=d=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const methodIcons={
  text:shape('<path d="M4 5h16v11H11l-4.5 4v-4H4z"/>'),
  voice:shape('<path d="M12 4v9m0 0a3 3 0 0 1-3-3V7a3 3 0 0 1 6 0v3a3 3 0 0 1-3 3zM6 10.5a6 6 0 0 0 12 0M12 16.5V20"/>'),
  video:shape('<path d="M3.5 7h11v10h-11zM14.5 11l6-3.5v9l-6-3.5"/>'),
  group:shape('<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.4-4 2.6-5.8 5.5-5.8s5.1 1.8 5.5 5.8M15 5.6a3.2 3.2 0 0 1 0 5.8M16.8 13.6c2.1.7 3.4 2.4 3.7 5.4"/>'),
  location:shape('<path d="M12 21c4-4.7 6.2-8 6.2-11a6.2 6.2 0 0 0-12.4 0c0 3 2.2 6.3 6.2 11z"/><circle cx="12" cy="10" r="2.3"/>')
};
const shortNames={text:['Text','텍스트'],voice:['Voice','음성'],video:['Video','영상'],group:['Group','그룹'],location:['Place','장소']};
const voiceBars='<span class="voice-bars" aria-hidden="true">'+[5,9,14,8,18,12,20,10,16,7,13,18,9,14,6,10].map(h=>`<i style="height:${h/20*100}%"></i>`).join('')+'</span>';
const meetingPlace=t=>`<span class="place-card"><svg viewBox="0 0 200 96" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M-5 70 205 34M42-5 66 101M128-5 150 101M-5 22 205 4"/><path class="place-pin" d="M106 62c9-11 14-18 14-25a14 14 0 0 0-28 0c0 7 5 14 14 25z"/></svg><b>${t('Library entrance','도서관 입구')}</b></span>`;

// The same handset as in the introduction, now unlocked and facing the visitor.
function handset(t,screen,extra='') {
  return `<div class="smartphone" ${extra}><i class="phone-island" aria-hidden="true"></i>
    <div class="phone-status" aria-hidden="true"><span>15:00</span><svg viewBox="0 0 34 16"><rect x="1" y="2" width="27" height="12" rx="3.5"/><rect class="full" x="3.5" y="4.5" width="22" height="7" rx="1.5"/><path d="M31 6v4"/></svg></div>
    <div class="phone-screen">${screen}</div></div>`;
}

function modern(s,l) {
  const {t,b} = l;
  const methods = ['text','voice','video','group','location'];
  const name=recipientName(t);
  const pick=method=>button('method',methodIcons[method]+`<span>${s.choice?t(...shortNames[method]):t(...methodNames[method])}</span>`, s.choice===method?'selected':'choice',method,`aria-label="${t(...methodNames[method])}" aria-pressed="${s.choice===method}"`);
  const list=`<div class="methods">${methods.map(pick).join('')}</div>`;
  if (!s.choice) return `<div class="modern-interface">${say(t('Choose how to reach Minji on the phone. Any of these works.','민지에게 연락할 방법을 휴대전화에서 고르세요. 무엇이든 괜찮아요.'))}
    ${handset(t,`<p class="phone-contact">${name}</p>${list}`,s.justDone==='authenticate'?'data-arrives':'')}</div>`;
  const written=s.draft.trim();
  const compose=`<div class="phone-compose">${draft(s,l)}${s.choice==='group'?b('transmit','Send to the group','그룹에 보내기','primary','group',written?'':'disabled'):b('transmit','Send message','메시지 보내기','primary','text',written?'':'disabled')}</div>`;
  const write=written?t('Your message is on the phone. Change it if you like, then send it.','메시지가 휴대전화에 있어요. 원하면 고친 다음 보내세요.'):t('Type your message on the phone, then send it.','휴대전화에 메시지를 입력한 다음 보내세요.');
  const [instruction,title,body]={
    text:[write,name,compose],
    group:[write,t('Minji and friends','민지와 친구들'),compose],
    voice:[t('Listen to the voice note first, or send it straight away.','음성 메시지를 먼저 들어 보거나 바로 보내세요.'),name,
      `<div class="phone-compose"><div class="phone-voice">${voiceBars}${s.voice?`<p role="status">“${written?escape(written):t(...talk)}”</p>`:''}</div>${b('voice','Preview voice note','음성 메시지 미리 보기','quiet')}${b('transmit','Send voice note','음성 메시지 보내기','primary','voice')}</div>`],
    video:[t('Press the button to start a pretend video call.','버튼을 누르면 가상의 영상 통화가 시작됩니다.'),name,
      `<div class="phone-compose">${b('transmit','Start video call','영상 통화 시작','primary','video')}</div>`],
    location:[t('Share a place to meet: the library entrance.','만날 장소를 보내세요: 도서관 입구'),name,
      `<div class="phone-compose">${meetingPlace(t)}${b('transmit','Share meeting invitation','장소가 담긴 초대 보내기','primary','location')}</div>`]
  }[s.choice];
  return `<div class="modern-interface">${say(instruction)}${handset(t,`<p class="phone-title">${title}</p>${list}${body}`)}</div>`;
}

// While it travels and once it has arrived, the phone keeps showing what was sent.
export function smartphoneArtifact(s,t) {
  if (!s.busy && !s.delivery) return '';
  const sent={voice:`<span class="phone-voice">${voiceBars}</span>`,video:`<span>${t('Video call','영상 통화')}</span>`,location:meetingPlace(t)}[s.method] ?? `<span>${escape(s.sent)}</span>`;
  const state=!s.delivery?t('Sending…','보내는 중…'):t(...(modernSignals[s.method]||modernSignals.text));
  return handset(t,`<p class="phone-title">${s.method==='group'?t('Minji and friends','민지와 친구들'):recipientName(t)}</p><div class="phone-sent">${sent}<small>${state}</small></div>`);
}

function spatial(s,l) {
  const {t,b} = l;
  return `<div class="spatial-interface"><div class="spatial-window">
    ${s.stage < 3 ? say(t('You are looking through the glasses. Choose who to write to.','안경을 통해 보고 있어요. 받을 사람을 고르세요.'))+b('stage','Minji','민지','primary spatial-person',3) :
    `${draft(s,l)}
    <div class="row">${b('assist','Let the glasses suggest','안경이 문구 제안','quiet')}${b('transmit','Send to Minji','민지에게 보내기','primary',s.assisted?'assisted':'spatial',s.draft.trim()?'':'disabled')}</div>`}
    </div></div>`;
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
  ['act',['What to say','하고 싶은 말'],[['Meet','만나기'],['Spend time together','함께 시간 보내기']]],
  ['tone',['How it sounds','말투'],[['Friendly','다정하게'],['Direct','간결하게'],['Gentle','부드럽게']]]
];
export { intentFields };

function intention(s,{t,b}) {
  const ready=intentFields.every(([field])=>s[field]);
  if (s.stage === 1) return `<div class="tacit-interface"><div class="intention-preview">
    ${say(t('This is the message. Change it if you like, then approve it.','이 메시지가 전송됩니다. 원하면 고친 다음 승인하세요.'))}
    <label class="field"><span class="sr-only">${t('Edit the message','메시지 수정')}</span><textarea id="draft" data-field="draft" rows="2" maxlength="320">${escape(s.draft)}</textarea></label>
    <div class="row">${b('transmit','Approve and send','승인하고 보내기','primary','intent',s.draft.trim()?'':'disabled')}</div></div></div>`;
  return `<div class="tacit-interface">
    ${say(t('Choose what you want to say to Minji and how it should sound.','민지에게 하고 싶은 말과 말투를 고르세요.'))}
    ${intentFields.filter(([field])=>field!=='person').map(([field,label,choices])=>`<fieldset class="intent-choice" data-intent="${field}"><legend>${t(...label)}</legend><div class="row">${choices.map((choice,i)=>b('intent',...choice,s[field]===String(i)?'selected':'choice',`${field}:${i}`,`aria-pressed="${s[field]===String(i)}"`)).join('')}</div></fieldset>`).join('')}
    ${ready?'':`<p class="hint intent-next">${t('Choose one from each line.','줄마다 하나씩 고르세요.')}</p>`}
    ${b('intent-preview','See the message','메시지 보기','primary','',ready?'':'disabled')}
    <p class="hint">${t('This imagined device sends only what you choose. It does not read thoughts.','이 상상의 기기는 직접 고른 내용만 보냅니다. 생각을 읽지 않습니다.')}</p>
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
    <div class="hardware-lcd" data-contact="${s.stage===2}" aria-hidden="true">${!opened?'3310':s.busy?t('Sending…','전송 중…'):s.completed?t('Sent','전송됨'):s.stage===4?escape(s.draft)||t('New message','새 메시지'):['',t('MENU','메뉴'),t('Minji','민지')][s.stage]}</div>
    ${opened && !s.busy && !s.delivery && s.stage>0 && s.stage<4 ? button('stage',`<span class="sr-only">${[null,t('Open contacts','연락처 열기'),t('Write to Minji','민지에게 쓰기')][s.stage]}</span>`,'hardware-key menu-key',nextStage(2000,s.stage),'style="--key-x:50%;--key-y:53.8%"') : ''}
    ${keys?`<div class="phone-keys" ${s.keyed?'':'data-invite'} role="group" aria-label="${t('Multi-tap keypad','멀티탭 키패드')}">${[...'123456789*0#'].map((key,i)=>{
      const [x,y]=keyPositions[i];
      return button('key',`<span class="sr-only">${key} ${keyLabels[key]}</span>`,'hardware-key',key,`style="--key-x:${x}%;--key-y:${y}%"`);
    }).join('')}</div>`:''}
  </div>`;
}
