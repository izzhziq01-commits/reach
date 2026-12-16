import { eras, facts } from './archive.mjs';
import { button, escape, useDevice, phoneArtifact, smartphoneArtifact } from './devices.mjs';
import { progress } from './session.mjs';
import { rotaryArtifact, telegraphArtifact } from './hardware-view.mjs';
import { deliveryPanel, timeComparison } from './delivery-view.mjs';
import { currentSetup } from './physical-scenes.mjs';
import { physicalView, stepTools } from './physical-view.mjs';
import { postalRoute } from './journey.mjs';
import { galleryView } from './gallery.mjs';
import { galleryAbout } from './gallery-data.mjs';
import { morseWord } from './early-devices.mjs';
import { signalLine } from './signal-line.mjs';

const angle = String.raw`<svg viewBox="0 0 14 14" width="14" height="14" fill="none" aria-hidden="true"><path d="M3 10.5 10.5 3m-5 0h5v5" stroke="currentColor" stroke-width="1.2"/></svg>`;
const media = (id, alt = '', eager = false) => `<img src="./media/${id.endsWith('.webp')?id:id+'.jpg'}" alt="${alt}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const onward = '<svg class="onward" viewBox="0 0 26 14" width="26" height="14" fill="none" aria-hidden="true"><path d="M1 7h23m-6-6 6 6-6 6" stroke="currentColor" stroke-width="2"/></svg>';
const years = (era, index, s, t, tr) => {
  const current = ['chapter','ending'].includes(s.view) && s.index === index;
  const state = progress(s.chapters[index]);
  const stateLabel = state === 'completed' ? tr('complete') : tr(state);
  return `<span class="year-tab ${era.future ? 'future' : ''} ${current ? 'current' : ''}" data-year-marker="${era.year}" role="listitem" ${current ? 'aria-current="step"' : ''} aria-label="${era.year} · ${t(...era.title)} · ${stateLabel}">
  <span class="tick ${state}" title="${stateLabel}"></span><strong>${era.year}</strong></span>`;
};

function timeline(s,t,tr) {
  const group = (start,end,style,name) => `<div class="timeline-group ${style}"><div class="timeline-label"><span>${tr(name)}</span><span>${eras[start].year}—${eras[end-1].year}</span></div><div class="timeline-years" role="list" style="--count:${end-start}">${eras.slice(start,end).map((era,i)=>years(era,start+i,s,t,tr)).join('')}</div></div>`;
  const boundary=eras.findIndex(era=>era.future);
  return `<nav class="timeline shell" aria-label="${t('Exhibition chapters','전시 타임라인')}">${group(0,boundary,'documented','history')}${group(boundary,eras.length,'speculative','future')}</nav>`;
}

function header(preferences,t,tr,view,s) {
  return `<header class="exhibit-tools">
    ${view==='home'?'':`<button type="button" class="brand" data-action="home" aria-label="REACH. ${t('Home','홈')}"><strong>REACH<span>.</span></strong></button>`}
    ${view==='chapter' && !s.replay ? signalLine(s,t) : ''}
    ${['home','onboarding'].includes(view)?`<button type="button" class="language-switch" data-action="language" lang="${preferences.language==='en'?'ko':'en'}">${preferences.language==='en'?'한국어로 보기':'View in English'}</button>`:''}
    <button type="button" class="exhibit-menu-trigger" popovertarget="exhibit-menu">${t('Menu','메뉴')}</button>
    <nav id="exhibit-menu" class="exhibit-menu" popover aria-label="${t('Exhibition menu','전시 메뉴')}">
      ${button('close-menu',t('Close menu','메뉴 닫기'),'menu-close')}
      ${button('sources',t('About REACH.','REACH. 소개'),'quiet')}
      ${button('sound',tr(preferences.sound?'soundOn':'soundOff'),'quiet','',`aria-pressed="${preferences.sound}"`)}
      ${preferences.sound?`${button('music',preferences.music?t('Music on','배경 음악 켜짐'):t('Music off','배경 음악 꺼짐'),'quiet','',`aria-pressed="${preferences.music}"`)}
      ${preferences.music?`<label class="music-level"><span>${t('Music volume','음악 음량')}</span><input type="range" min="0" max="100" step="5" value="${Math.round(preferences.musicLevel*100)}" data-music-level></label>`:''}`:''}
      ${button('language',preferences.language==='en'?'한국어':'English','quiet')}
      ${button('intros',s.skipIntros?t('Era introductions: off','시대 소개: 끔'):t('Era introductions: on','시대 소개: 켬'),'quiet','',`aria-pressed="${!s.skipIntros}"`)}
      ${button('reset-open',t('Restart exhibition','전시 다시 시작'),'quiet')}
    </nav>
  </header>`;
}

function home(t,tr) {
  return `<main id="main" tabindex="-1" class="opening shell">
    <figure class="opening-art">${media('cover-1850-2100',t('A postal envelope, a telephone handset and a long orange cord','우편 봉투, 전화 수화기, 길게 이어진 주황색 선'),true)}</figure>
    <div class="opening-copy">
      <h1>REACH<span class="dot">.</span></h1>
      <p class="opening-premise">${t('Experience how people have sent messages across distances, from handwritten letters in 1850 to imagined communication technologies in 2100.','1850년의 손편지부터 2100년의 상상 속 통신 기술까지, 시대별 소통 방식을 직접 체험해 보세요.')}</p>
      <div class="opening-actions">${button('start',`${t('Begin in 1850','1850년에서 시작')}${onward}`,'primary big-action')}</div>
    </div>
  </main>`;
}

function onboarding(s,t) {
  const fields=[
    ['sender',t('Your name','보내는 사람 이름'),t('e.g. Ren','예: 하루')],
    ['recipient',t('Recipient’s name','받는 사람 이름'),t('e.g. Sol','예: 솔')]
  ];
  return `<main id="main" tabindex="-1" class="onboarding shell">
    <figure class="postcard-art">${media('cover-1850-2100','',true)}</figure>
    <form class="postcard-form" data-onboarding autocomplete="off">
      <h1>${t('Who are you writing to?','누구에게 연락하나요?')}</h1>
      ${fields.map(([key,label,example])=>`<label class="field profile-field"><span>${label}</span><input name="exhibit-${key}" data-profile="${key}" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="${example}" value="${escape(s.profile[key])}" required></label>`).join('')}
      <p class="hint">${t('You will send one message to this person in eight different eras. Names stay on this device.','이 사람에게 여덟 시대의 방식으로 메시지를 보냅니다. 이름은 이 기기에만 남습니다.')}</p>
      <div class="row onboarding-actions">${button('home',t('‹ Back','‹ 뒤로'),'direction')}<button type="submit" class="button primary big-action">${t('Go to 1850','1850년으로 가기')}${onward}</button></div>
    </form>
  </main>`;
}

// The entry button names what the visitor is about to do, so it cannot be read as a heading.
const entry = {
  1850:['Write a letter','편지 쓰기'], 1870:['Send a telegram','전보 보내기'], 1985:['Make a phone call','전화 걸기'], 2000:['Send a text message','문자 보내기'],
  2005:['Chat on a computer','컴퓨터로 채팅하기'], 2026:['Message from a smartphone','스마트폰으로 연락하기'], 2040:['Try the glasses','안경 써 보기'], 2100:['Try the ear piece','귀걸이형 기기 써 보기']
};

// Before entry the introduction is the whole page: the exhibit and its photographs are not rendered beneath it.
function introduction(s,t) {
  const era=eras[s.index];
  return `<main id="main" tabindex="-1" class="chapter" data-year="${era.year}">
    <section class="era-opening" aria-label="${t('Era introduction','시대 소개')}">
      ${media(era.image,'',true)}
      <div class="era-opening-copy shell">
        <p class="era-year">${era.year}</p>
        <h2 aria-level="1">${t(...era.title)}</h2>
        <p class="era-premise">${t(...era.intro)}${era.future?` <span>${t('This exhibit imagines a possible future.','가능한 미래를 상상한 전시입니다.')}</span>`:''}</p>
        <div class="era-actions">
          ${button('enter-era',`<span>${t(...entry[era.year])}</span>${onward}`,'era-entry big-action')}
          <span class="era-minor">${s.replay?button('replay-back',t('‹ Back to comparison','‹ 비교 화면으로'),'link-button'):s.index?button('previous',t(`‹ Back to ${eras[s.index-1].year}`,`‹ ${eras[s.index-1].year}년으로`),'link-button'):button('start',t('‹ Change names','‹ 이름 바꾸기'),'link-button')}
          ${s.replay||s.skipIntros?'':button('skip-intros',t('Skip introductions','시대 소개 건너뛰기'),'link-button')}</span>
        </div>
      </div>
    </section>
  </main>`;
}

function chapter(s,t,tr) {
  if (!s.exhibitEntered) return introduction(s,t);
  const era=eras[s.index];
  const state=s.chapters[s.index];
  const previous=s.index>0;
  const phone=era.year===2000;
  const opened=state.opened;
  const setup = currentSetup(era.year,state);
  const spatial = era.year===2040 && !setup;
  const preparing = Boolean(setup);
  return `<main id="main" tabindex="-1" class="chapter" data-exhibit-entered data-year="${era.year}">
    <div id="era-exhibit" tabindex="-1" class="chapter-top"></div>
    <div class="chapter-grid use ${spatial?'wearer-view':''} ${preparing?'preparing':''}" data-open="${opened}" data-phase="${preparing?'prepare':state.completed?'result':'use'}">
      <div class="chapter-copy sr-only"><h1>${era.year} · ${t(...era.title)}</h1>
      <p>${t('To','받는 사람')} ${t('Minji','민지')}</p></div>
      ${preparing?`
      ${physicalView(era,state,t)}
      ${setup.requiresDraft ? `<div class="device-panel letter-compose">
        <label class="letter-paper"><span class="letter-greeting"><span class="person-name">${t('Dear Minji,','민지에게,')}</span></span><span class="sr-only">${t('Letter text','편지 본문')}</span><textarea id="draft" data-field="draft" maxlength="320" rows="4" placeholder="${t('Write your message…','메시지를 쓰세요…')}">${escape(state.draft)}</textarea><span class="letter-signature person-name">${t('Visitor','보낸이')}</span></label>
        ${button('fill',t('Use sample message','예시 메시지 사용'),'quiet')}
      </div>` : ''}
      ` : `
      <figure class="artifact ${phone?'phone-art':''}">
        ${phone?phoneArtifact(state,t,opened):era.year===2026?smartphoneArtifact(state,t):era.year===1870?telegraphArtifact(t,!state.delivery && state.morse.length<4, state.marks.length + state.morse.join('').length, morseWord[state.morse.length]?.[state.marks.length]):era.year===1985?rotaryArtifact(state,t):era.year===2040?media('products/glasses-reading-room-occupied',t('Visitors reading and browsing in a sunlit library','햇빛이 드는 도서관에서 책을 읽고 고르는 사람들'),true):media(era.year===2100?'products/cuff.webp':era.image,t(...era.device),true)}${era.year===2100?'<canvas class="intention-wave" data-intention-wave width="1018" height="920" aria-hidden="true"></canvas>':''}

        ${era.year===1995 && state.completed?`<button class="pager-received" type="button" data-action="page-inspect" aria-label="${t('Inspect the callback number','회신 번호 살펴보기')}">${escape(state.digits)}</button>`:''}
        ${spatial?`<figcaption>${t('Simulated wearer view','착용자 시점 시뮬레이션')}</figcaption>`:''}
      </figure>
      <div class="device-panel">
        ${state.completed ? deliveryPanel(era,state,t,advanceCue(s,t)) : useDevice(era,state,t,tr)+(state.busy?'':stepTools(era.year,state,t))}

      </div>`}
    </div>
    <nav class="chapter-nav shell" aria-label="${t('Move between eras','시대 이동')}">
      ${s.replay?button('replay-back',t('‹ Back to comparison','‹ 비교 화면으로'),'direction'):previous?button('previous',t('‹ Previous era','‹ 이전 시대'),'direction'):button('start',t('‹ Change names','‹ 이름 바꾸기'),'direction')}
      ${s.replay&&!state.completed?`<p class="replay-note">${t(`Replaying ${era.year}`,`${era.year} 다시 체험 중`)}</p>`:button('to-gallery',t('See photographs from this time ↓','이 시대의 사진 보기 ↓'),'link-button')}
    </nav>
    ${galleryView(era.year,t,state.completed?{label:continueLabel(s,t)}:null)}
    </main>`;
}

function destinationOf(s,t) {
  const next=s.replay?null:eras[s.index+1];
  return next?`${next.year} · ${t(...next.title)}`:t('the comparison','비교 화면');
}
// Short enough to stay on one line; the arrow is drawn, so it cannot wrap on its own.
function continueLabel(s,t) {
  const next=s.replay?null:eras[s.index+1];
  return (next?t(`Continue to ${next.year}`,`${next.year}년으로 계속`):t('See the comparison','비교 화면 보기'))+onward;
}

// After a delivery the journey continues on its own. The cue stands in the result itself, next to the message that arrived.
export function advanceCue(s,t) {
  const destination=destinationOf(s,t);
  if (s.autoPaused) return `<div class="advance-cue paused" data-auto>${button('advance',continueLabel(s,t),'primary big-action continue-era')}</div>`;
  return `<div class="advance-cue" data-auto role="timer" aria-live="off">
      <p><span>${t('Next','다음')}: <strong>${destination}</strong></span> <span class="auto-count">${t('in','')} <b data-auto-count>9</b>${t(' s','초 후')}</span></p>
      <i class="auto-bar" aria-hidden="true"></i>
      ${button('advance',`${t('Continue now','지금 계속')}${onward}`,'primary big-action continue-era')}${button('auto-pause',t('Pause','일시 정지'),'link-button')}
    </div>`;
}

function travelOverlay() {
  return `<div class="travel-overlay" data-travel hidden aria-hidden="true">
    <div class="travel-art" data-travel-art><img data-travel-current alt=""><img data-travel-next alt=""></div>
    <div class="travel-stripe"></div>
    <div class="travel-caption"><span class="travel-wordmark">REACH<span>.</span></span><span data-travel-state></span><strong data-travel-year>1850</strong><small data-travel-era></small></div>
    <i class="travel-charge" aria-hidden="true"></i>
  </div>`;
}

function transmissionOverlay(t) {
  return `<section class="transmission-room" data-transmission hidden role="dialog" aria-modal="true" aria-labelledby="transmission-title">
    <div class="transmission-frame shell">
      <header class="transmission-top"><span class="transmission-wordmark">REACH<span>.</span></span><span class="sr-only" data-dispatch-year></span></header>
      <div class="transmission-copy">
        <p class="sr-only" id="transmission-title" data-dispatch-title></p>
        <h2 data-dispatch-phase aria-live="polite"></h2>
        <p data-dispatch-route class="dispatch-route"></p><p data-dispatch-note class="transmission-note"></p>
        <p class="dispatch-elapsed"><time class="dispatch-clock" data-dispatch-clock></time> <small>${t('simulated time','시뮬레이션 시간')}</small></p>
        <p data-dispatch-payload class="transmission-payload"></p>
      </div>
      <div class="transmission-scene">
        <img data-dispatch-backdrop alt="">
        <div class="transmission-handsets" aria-hidden="true">
          <div><img src="./media/objects/nokia-front.webp" alt="" loading="lazy"><span class="transmission-lcd" data-handset-send></span></div>
          <div><img src="./media/objects/nokia-front.webp" alt="" loading="lazy"><span class="transmission-lcd" data-handset-receiver></span><small class="receiver-caption">${t('Illustrative receiver','수신 단말 연출')}</small></div>
        </div>
        <canvas data-dispatch-canvas width="1148" height="647" aria-hidden="true"></canvas>
      </div>
      <ol class="journey-events" aria-label="${t('Transmission milestones','메시지 전달 과정')}">${Array.from({length:postalRoute.stops.length},()=>'<li data-journey-event hidden><span></span><time></time></li>').join('')}</ol>
      <footer class="transmission-foot">
        <div><small class="sr-only">${t('From','보낸 사람')}</small><strong class="person-name" data-dispatch-from></strong></div>
        ${onward}
        <div><small class="sr-only" data-dispatch-recipient-label>${t('To','받는 사람')}</small><strong class="person-name" data-dispatch-to></strong></div>
        ${button('skip-dispatch',t('Show delivery result','전달 결과 보기'),'quiet','', 'data-dispatch-skip')}
      </footer>
    </div>
  </section>`;
}

function ending(s,t,tr) {
  const letter=s.originalLetter || s.chapters[0].draft.trim();
  return `<main id="main" tabindex="-1" class="ending-page shell">
    <header class="ending-heading">
      <h1><span>${t('One message.','하나의 메시지.')}</span> <span>${t('Eight eras.','여덟 개의 시대.')}</span> <span>${t('250 years.','250년.')}</span></h1>
      <p><b class="person-name">${escape(s.profile.sender)}</b><span aria-hidden="true"> → </span><span class="sr-only">${t(' to ','에서 ' )}</span><b class="person-name">${escape(s.profile.recipient)}</b></p>
    </header>
    ${timeComparison(s.chapters,eras,t)}
    ${letter?`<figure class="ending-message"><figcaption>${t('Opening letter','첫 편지')}</figcaption><blockquote>${escape(letter)}</blockquote></figure>`:''}
    <div class="closing-signature">
      <p class="closing-tagline">${t('en','ko')==='en'?tr('tagline').replace('. ','.<br>'):tr('tagline')}</p>
      <strong>REACH<span>.</span></strong>
      ${button('home',t('Return to the cover','표지로 돌아가기'),'link-button')}
    </div>
  </main>`;
}

function sources(t,tr) {
  return `<main id="main" tabindex="-1" class="page shell sources"><h1>${tr('about')}</h1>
  <p class="lede">${tr('description')}</p>
  <ul>${Object.values(facts).map(([label,url])=>`<li><a href="${url}" target="_blank" rel="noreferrer">${label} ${angle}</a></li>`).join('')}</ul>
  <div class="reference-links license-links"><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a><a href="https://creativecommons.org/licenses/by-sa/2.0/fr/" target="_blank" rel="noreferrer">CC BY-SA 2.0 FR</a><a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noreferrer">CC BY-SA 2.0</a><a href="https://creativecommons.org/licenses/by-nc-sa/3.0/" target="_blank" rel="noreferrer">CC BY-NC-SA 3.0</a></div>
  <p>${t('The Nokia parts photograph is by screw badluck, retouched by Ubcule (CC BY-SA 2.0). The Nokia exterior is a public-domain photo by Discostu. iPhone photographs are by iFixit contributors (CC BY-NC-SA 3.0). ProhibitOnions released the Model 500 specimen photograph into the public domain. Exhibit product illustrations are generated. Feedback sounds are synthesized.','노키아 분해 사진은 screw badluck이 촬영하고 Ubcule이 보정했습니다(CC BY-SA 2.0). 노키아 외관은 Discostu가 퍼블릭 도메인으로 공개한 사진입니다. 아이폰 사진은 iFixit 기여자의 작업입니다(CC BY-NC-SA 3.0). ProhibitOnions는 모델 500 사진을 퍼블릭 도메인으로 공개했습니다. 전시 제품 이미지는 생성형 도구로 제작했으며, 효과음은 합성했습니다.')}</p>
  <p>${t('Photographs in “In everyday life.” are credited under each image. The full source and licence record for every image is in ','“일상 속의 소통”의 사진은 각 이미지 아래에 출처를 표시했습니다. 모든 이미지의 출처와 라이선스 기록은 다음 파일에 있습니다: ')}<a href="./media/gallery/CREDITS.md" target="_blank" rel="noreferrer">CREDITS.md</a>.</p>
  <h2>${t('About the photographs','사진 선정에 대하여')}</h2>
  <ul class="selection-notes">${Object.entries(galleryAbout).map(([year,note])=>`<li><strong>${year}</strong> ${t(...note)}</li>`).join('')}</ul>
  ${button('source-back',tr('back'),'secondary')}</main>`;
}

export function renderView(s,p,t,tr) {
  const pages = { home, onboarding:t=>onboarding(s,t), chapter: (t,tr)=>chapter(s,t,tr),
    ending: (t,tr)=>ending(s,t,tr), sources };
  return header(p,t,tr,s.view,s)+pages[s.view](t,tr)+`<div class="sr-only">${timeline(s,t,tr)}</div>`+travelOverlay()+transmissionOverlay(t)+
    `<dialog id="reset-dialog" aria-labelledby="reset-title"><h2 id="reset-title">${tr('restart')}</h2><p>${t('Clear this visitor’s choices and return to the opening?','이번 관람의 선택을 지우고 시작 화면으로 돌아갈까요?')}</p><div class="row">${button('reset-close',tr('cancel'),'quiet')}${button('reset',tr('reset'),'primary')}</div></dialog>`;
}
