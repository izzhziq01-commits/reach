import { eras, facts } from './archive.mjs';
import { button, escape, useDevice, phoneArtifact } from './devices.mjs';
import { progress } from './session.mjs';
import { rotaryArtifact, telegraphArtifact } from './hardware-view.mjs';
import { deliveryPanel, deliveryTitle, exhibitImage, routeLabel, timeComparison } from './delivery-view.mjs';
import { currentSetup } from './physical-scenes.mjs';
import { physicalView } from './physical-view.mjs';
import { photography, nokiaLayers } from './anatomy.mjs';
import { formatDuration, postalRoute, scenarioFor } from './journey.mjs';
import { modelYears } from './viewer3d/models/index.mjs';
import { galleryView } from './gallery.mjs';
import { signalLine } from './signal-line.mjs';

// Set to false by app.mjs when WebGL is unavailable, so Inside falls back to the still diagram.
export const viewerSupport = { webgl: true };

const angle = String.raw`<svg viewBox="0 0 14 14" width="14" height="14" fill="none" aria-hidden="true"><path d="M3 10.5 10.5 3m-5 0h5v5" stroke="currentColor" stroke-width="1.2"/></svg>`;
const media = (id, alt = '', eager = false) => `<img src="./media/${id.endsWith('.webp')?id:id+'.jpg'}" alt="${alt}" decoding="async" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const numeral = index => String(index + 1).padStart(2,'0');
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
    ${['home','onboarding','departure'].includes(view)?`<button type="button" class="language-switch" data-action="language" lang="${preferences.language==='en'?'ko':'en'}">${preferences.language==='en'?'한국어로 보기':'View in English'}</button>`:''}
    <button type="button" class="exhibit-menu-trigger" popovertarget="exhibit-menu">${t('Menu','메뉴')}</button>
    <nav id="exhibit-menu" class="exhibit-menu" popover aria-label="${t('Exhibition menu','전시 메뉴')}">
      ${button('close-menu',t('Close menu','메뉴 닫기'),'menu-close')}
      ${button('sources',t('About REACH.','REACH. 소개'),'quiet')}
      ${button('sound',tr(preferences.sound?'soundOn':'soundOff'),'quiet','',`aria-pressed="${preferences.sound}"`)}
      ${preferences.sound?`${button('music',preferences.music?t('Music on','배경 음악 켜짐'):t('Music off','배경 음악 꺼짐'),'quiet','',`aria-pressed="${preferences.music}"`)}
      ${preferences.music?`<label class="music-level"><span>${t('Music volume','음악 음량')}</span><input type="range" min="0" max="100" step="5" value="${Math.round(preferences.musicLevel*100)}" data-music-level></label>`:''}`:''}
      ${button('language',preferences.language==='en'?'한국어':'English','quiet')}
      ${button('reset-open',t('Restart exhibition','전시 다시 시작'),'quiet')}
    </nav>
  </header>`;
}

function home(t,tr) {
  return `<main id="main" tabindex="-1" class="opening shell">
    <figure class="opening-art">${media('cover-1850-2100',t('A postal envelope, a telephone handset and a long orange cord','우편 봉투, 전화 수화기, 길게 이어진 주황색 선'),true)}</figure>
    <div class="opening-copy">
      <div class="mastline"><span>${tr('exhibition')}</span><span>1850–2100</span></div>
      <h1>REACH<span class="dot">.</span></h1>
      <div class="opening-actions">${button('start',t('Begin in 1850','1850년에서 시작'),'primary')}</div>
    </div>
    <div class="cover-mark" aria-hidden="true"><span>1850</span><i></i><span>2100</span></div>
  </main>`;
}

function onboarding(s,t) {
  const fields=[
    ['sender',t('Your name','보내는 사람 이름'),t('e.g. Ren','예: 하루')],
    ['recipient',t('Recipient’s name','받는 사람 이름'),t('e.g. Sol','예: 솔')]
  ];
  return `<main id="main" tabindex="-1" class="onboarding shell">
    <figure class="postcard-art">${media('cover-1850-2100','',true)}<span class="postcard-mark"><b>1850</b><small>${t('Outbound','발신')}</small></span></figure>
    <form class="postcard-form" data-onboarding autocomplete="off">
      <p class="dispatch-line">1850 / 2100</p>
      <h1>${t('Who are you writing to?','누구에게 연락하나요?')}</h1>
      ${fields.map(([key,label,example])=>`<label class="field profile-field"><span>${label}</span><input name="exhibit-${key}" data-profile="${key}" maxlength="40" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="${example}" value="${escape(s.profile[key])}" required></label>`).join('')}
      <p class="hint">${t('Names stay on this device.','이름은 이 기기에만 남습니다.')}</p>
      <div class="row"><button type="submit" class="button primary">${t('Set the names','이름 정하기')}</button></div>
    </form>
  </main>`;
}

function departure(s,t) {
  const sender=escape(s.profile.sender);
  const recipient=escape(s.profile.recipient);
  return `<main id="main" tabindex="-1" class="departure shell">
    <div class="envelope-letter"><p class="dispatch-line">1850 <span>${t('First dispatch','첫 발신')}</span></p>
      <h1>${t('To','받는 사람')}<br><em class="person-name">${recipient}</em>.</h1>
      <p>${t('Send a message across eight eras, starting with a letter.','편지부터 시작해 여덟 시대에 걸쳐 메시지를 보내 보세요.')}</p>
      <p class="signature person-name">${sender}</p>
      <p class="departure-context">${routeLabel(t)}</p>
      ${button('depart',t('Take me to 1850','1850년으로'),'primary')}
    </div>
    <img class="departure-art" src="./media/scene-letter.jpg" alt="" decoding="async">
  </main>`;
}

// Using the device needs no top navigation; exploring or comparing shows a way back and the other view.
const exploreLabel = (era,t) => t('Explore inside', era.year===1850?'편지 구성 살펴보기':'기기 내부 살펴보기');
function modeTabs(mode,t,tr,era,completed) {
  if (mode==='use') return '';
  return `<nav class="modes" aria-label="${t('Exhibition modes','전시 모드')}">${button('mode',completed?t('‹ Back to result','‹ 결과로 돌아가기'):t('‹ Back to device','‹ 기기로 돌아가기'),'direction','use')}${mode==='inside'?button('mode',t('Compare delivery times','전달 시간 비교'),'link-button','compare'):button('mode',exploreLabel(era,t),'link-button','inside')}</nav>`;
}

function chapter(s,t,tr) {
  const era=eras[s.index];
  const state=s.chapters[s.index];
  const previous=s.index>0;
  const final=s.index===eras.length-1;
  const canHold=!final || state.completed;
  const phone=era.year===2000;
  const opened=state.opened;
  const setup = currentSetup(era.year,state);
  const spatial = era.year===2040 && !setup && s.mode==='use';
  const preparing = s.mode==='use' && Boolean(setup);
  return `<main id="main" tabindex="-1" class="chapter" ${s.exhibitEntered?'data-exhibit-entered':''} data-year="${era.year}" data-mode="${s.mode}">
    <section class="era-opening" ${s.exhibitEntered?'hidden':''} aria-label="${t('Era introduction','시대 소개')}">
      ${media(era.image,'',true)}
      <div class="era-opening-copy shell">
        <p class="era-year">${era.year}</p>
        <h2>${t(...era.title)}</h2>
        <p class="era-premise">${t(...era.intro)}${era.future?` <span>${t('This exhibit imagines a possible future.','가능한 미래를 상상한 전시입니다.')}</span>`:''}</p>
        ${button('enter-era',t(`Step into ${era.year} ›`,`${era.year}년으로 들어가기 ›`),'era-entry')}
      </div>
    </section>
    <div id="era-exhibit" tabindex="-1" class="chapter-top shell">${modeTabs(s.mode,t,tr,era,state.completed)}</div>
    ${s.mode==='compare'? `<div class="shell">${timeComparison(s.chapters,eras,t)}</div>` : `
    <div class="chapter-grid shell ${s.mode} ${spatial?'wearer-view':''} ${preparing?'preparing':''}" data-open="${opened}">
      <div class="chapter-copy"><h1><span>${era.year}</span><strong>${t(...era.title)}</strong></h1>
      ${s.mode==='use'? `<p class="exhibit-recipient"><span>${t('To','받는 사람')}</span><strong class="person-name">${t('Minji','민지')}</strong>${era.year===1850?`<small>${routeLabel(t)}</small>`:''}</p>` : ''}</div>
      ${s.mode==='inside'?anatomy(era,state,t,tr):preparing?`
      ${physicalView(era,state,t)}
      ${setup.requiresDraft ? `<div class="device-panel letter-compose">
        <label class="letter-paper"><span class="letter-greeting"><span class="person-name">${t('Dear Minji,','민지에게,')}</span></span><span class="sr-only">${t('Letter text','편지 본문')}</span><textarea id="draft" data-field="draft" maxlength="320" rows="4" placeholder="${t('Write your message…','메시지를 쓰세요…')}">${escape(state.draft)}</textarea><span class="letter-signature person-name">${t('Visitor','보낸이')}</span></label>
        ${button('fill',t('Use sample message','예시 메시지 사용'),'quiet')}
      </div>` : ''}
      ${button('mode',exploreLabel(era,t),'artifact-anatomy setup-anatomy','inside')}
      ` : `
      <figure class="artifact ${phone?'phone-art':''}">
        ${phone?phoneArtifact(state,t,opened):era.year===1870?telegraphArtifact(t,!state.delivery && state.morse.length<4, state.marks.length + state.morse.join('').length):era.year===1985?rotaryArtifact(state,t):era.year===2040?media('products/glasses-reading-room-occupied',t('Visitors reading and browsing in a sunlit library','햇빛이 드는 도서관에서 책을 읽고 고르는 사람들'),true):media(era.year===2100?'products/cuff-active':era.image,t(...era.device),true)}

        ${era.year===1995 && state.completed?`<button class="pager-received" type="button" data-action="page-inspect" aria-label="${t('Inspect the callback number','회신 번호 살펴보기')}">${escape(state.digits)}</button>`:''}
        ${spatial?`<figcaption>${t('Simulated wearer view','착용자 시점 시뮬레이션')}</figcaption>`:''}
        ${state.completed?'':button('mode',exploreLabel(era,t),'artifact-anatomy','inside')}
      </figure>
      <div class="device-panel">
        ${state.completed ? deliveryPanel(era,state,t) : useDevice(era,state,t,tr)}

      </div>`}
    </div>`}
    <nav class="chapter-nav shell" aria-label="${t('Move between eras','시대 이동')}">
      ${s.replay?button('replay-back',t('‹ Back to comparison','‹ 비교 화면으로'),'direction'):previous?button('previous',t('‹ Previous era','‹ 이전 시대'),'direction'):'<span></span>'}
      ${advanceCue(s,era,state,final,t)}
    </nav>
    ${s.exhibitEntered && s.mode!=='compare' ? galleryView(era.year,t) : ''}
    </main>`;
}

// The countdown cue alone, so the gallery can pause the journey without re-rendering the page.
export function chapterCue(s,t) {
  const state=s.chapters[s.index];
  return advanceCue(s,eras[s.index],state,s.index===eras.length-1,t);
}

// After a delivery the journey continues on its own.
function advanceCue(s,era,state,final,t) {
  const next=final||s.replay?null:eras[s.index+1];
  const destination=s.replay||final?t('the comparison','비교 화면'):`${next.year} · ${t(...next.title)}`;
  if (s.replay && !state.completed) return `<p class="advance-cue replay-note">${t(`Replaying ${era.year}`,`${era.year} 다시 체험 중`)}</p>`;
  // The journey advances only after the communication succeeds: no skipping ahead.
  if (!state.completed) return '<span></span>';
  if (s.autoPaused) return `<div class="advance-cue paused" data-auto>${button('advance',t(`Continue to ${destination} ›`,`계속하기 · ${destination} ›`),'primary continue-era')}</div>`;
  return `<div class="advance-cue" data-auto role="timer" aria-live="off">
      <p><span>${t('Next','다음')}: <strong>${destination}</strong></span> <span class="auto-count">${t('in','')} <b data-auto-count>9</b>${t(' s','초 후')}</span></p>
      <i class="auto-bar" aria-hidden="true"></i>
      ${button('advance',t('Continue now','지금 계속'),'primary continue-era')}${button('auto-pause',t('Pause','일시 정지'),'link-button')}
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

function pagerCompartment(chapter,t) {
  return `<figure class="pager-compartment" data-pager-compartment style="--door:${chapter.pagerDoor/100}">
    <figcaption>${t('Motorola BRAVO PLUS · battery mechanism diagram','모토로라 BRAVO PLUS · 배터리 구조도')}</figcaption>
    <svg viewBox="0 0 740 244" aria-hidden="true">
      <path d="M164 40Q154 40 154 56V186Q154 202 170 202H527Q544 202 544 183V61Q544 40 525 40Z" class="pager-outline"/>
      <path d="M388 70H510V176H388Z" class="pager-cavity"/>
      <path d="M428 89H479V153H428Z M443 84H465V90H443Z" class="pager-aa"/>
      <path d="M447 102h14m-7-7v14M447 139h14" class="pager-poles"/>
      <path d="M245 180H304V197H245Z M248 184h52m-52 5h52m-52 5h52" class="pager-lock"/>
      <g class="pager-door"><path d="M380 61Q453 63 520 61V183H383Q360 173 380 165Z"/><path d="M479 118L500 118M492 109L500 118 492 126"/></g>
    </svg>
    <label class="layer-control"><span>${t('Slide the battery cover','배터리 덮개 밀기')}</span><input type="range" min="0" max="100" value="${chapter.pagerDoor}" data-pager-door><output>${chapter.pagerDoor}%</output></label>
    <a href="https://americanmessaging.net/wp-content/uploads/2019/10/Bravo_Plus_user_manual.pdf" target="_blank" rel="noreferrer">${t('Motorola user guide · AA battery and lock','모토로라 사용자 안내서 · AA 배터리와 잠금쇠')}</a>
  </figure>`;
}

export const usesModel = (year,chapter) => viewerSupport.webgl && modelYears.includes(year) && !(year===2000 && chapter.study==='photo');
// The Nokia keeps its verified photographic study as a second view.
const studySwitch = (year,chapter,t) => year===2000 && viewerSupport.webgl ? `<div class="row study-switch" role="group" aria-label="${t('View','보기')}">${button('study',t('3D model','3D 모델'),chapter.study==='photo'?'quiet':'selected','3d',`aria-pressed="${chapter.study!=='photo'}"`)}${button('study',t('Photographs','실물 사진'),chapter.study==='photo'?'selected':'quiet','photo',`aria-pressed="${chapter.study==='photo'}"`)}</div>` : '';

function modelStudy(era,s,t,tr) {
  const concept = era.future;
  const views = [['hero','Hero','정면 사선'],['front','Front','앞'],['side','Side','옆'],['top','Top','위']];
  const references = [...era.source, ...(era.year===1870?['chesterKey']:era.year===1985?['rotaryOperating','rotaryRest']:[])];
  return `<section class="anatomy model-anatomy">
    ${studySwitch(era.year,s,t)}
    <div class="anatomy-top"><p class="anatomy-instruction">${t('Drag to turn the model. Select a numbered part to learn about it.','모델을 끌어 돌리고 번호를 선택해 부품을 살펴보세요.')}</p><span>${t(...era.device)}</span></div>
    <div class="anatomy-stage viewer-stage">
      <div class="viewer3d" data-viewer3d tabindex="0" role="group" aria-label="${t('3D model. Drag or use the arrow keys to turn it.','3D 모델. 끌거나 화살표 키로 돌려 보세요.')}" aria-describedby="viewer3d-caption">
        ${era.components.map((part,i)=>`<button type="button" class="viewer3d-pin ${s.component===i?'selected':''}" data-action="component" data-value="${i}" data-pin="${i}" aria-label="${t(...part.title)}">${i+1}</button>`).join('')}
      </div>
      <div class="system-flow">${era.components.map((part,i)=>button('component',`<span>${numeral(i)}</span>${t(...part.title)}`,s.component===i?'selected':'quiet',i,`aria-pressed="${s.component===i}"`)).join('')}</div>
    </div>
    <div class="row viewer3d-cameras" role="group" aria-label="${t('Camera','카메라')}">${views.map(([id,en,ko])=>button('camera',t(en,ko),'quiet',id)).join('')}</div>
    <div class="row anatomy-controls">${button('explode', t('Assembled','조립 상태'),s.explode>0?'quiet':'selected','0',`aria-pressed="${s.explode===0}"`)}${button('explode', t('Disassembled','분해 상태'),s.explode===100?'selected':'quiet','100',`aria-pressed="${s.explode===100}"`)}${button('isolate',s.isolate?t('Show all','전체 보기'):t('Isolate component','부품 분리 보기'),'quiet','',`aria-pressed="${s.isolate}"`)}</div>
    <label class="layer-control"><span>${t('Separate the parts','부품 펼치기')}</span><input type="range" min="0" max="100" value="${s.explode}" data-explode-range aria-valuetext="${s.explode}%"><output>${s.explode}%</output></label>
    <p class="hint anatomy-caption" id="viewer3d-caption">${concept?t('Speculative model · a design proposal, not a product','가상 모델 · 실제 제품이 아닌 디자인 제안입니다'):t('Procedural model · an interpretation, not an engineering drawing','절차적 모델 · 공학 도면이 아닌 해석입니다')}</p>
    <div class="component-info" aria-live="polite"><h2>${t(...era.components[s.component].title)}</h2><p>${t(...era.components[s.component].about)}</p>
      <p class="hint">${s.discoveries.length} / ${era.components.length} ${tr('technical')}</p>
      <div class="reference-links">${references.map(id=>`<a href="${facts[id][1]}" target="_blank" rel="noreferrer">${facts[id][0]} ${angle}</a>`).join('')}</div>
    </div>
  </section>`;
}

function anatomy(era,s,t,tr) {
  if (usesModel(era.year,s)) return modelStudy(era,s,t,tr);
  const component = era.components[s.component];
  const photo = photography[era.year];
  const open = s.explode > 0;
  const detail = open && photo?.coords[s.component];
  const heading = photo?.concept ? t('Conceptual component study','콘셉트 구성 요소') : photo ? t(photo.rendering?'Product component study':'Photographic exploration',photo.rendering?'제품 구성 요소':'실물 사진 탐색') : era.future ? t('Conceptual system diagram','개념 시스템 다이어그램') : t('Functional system diagram','작동 구조 다이어그램');
  const switches = photo ? `<div class="row anatomy-controls">${button('explode', t('Assembled','조립 상태'),open?'quiet':'selected','0',`aria-pressed="${!open}"`)}${button('explode', t('Disassembled','분해 상태'),open?'selected':'quiet','100',`aria-pressed="${open}"`)}${button('zoom',s.zoom?t('Reset zoom','확대 초기화'):t('Zoom','확대'),'quiet','',`aria-pressed="${s.zoom}"`)}${open || photo.layers ? button('isolate',s.isolate?t('Show all','전체 보기'):photo.layers?t('Isolate component','부품 분리 보기'):t('Isolate marker','선택 위치만 보기'),'quiet','',`aria-pressed="${s.isolate}"`):''}</div>` : '';
  const hotspots = photo?.coords.map((location,i)=>location&&(!s.isolate||i===s.component)?`<button type="button" class="hotspot ${s.component===i?'selected':''}" data-action="component" data-value="${i}" data-part-marker="${i}" style="--x:${location[0]}%;--y:${location[1]}%" aria-label="${t(...era.components[i].title)}">${i+1}</button>`:'').join('') || '';
  const references = [...era.source, ...(era.year===2000?['nokiaGreyFront','nokiaGreyInner','nokiaGuide','nokiaService']:era.year===1870?['chesterKey']:era.year===1985?['rotaryOperating','rotaryRest']:[]), ...(photo?.source && !era.source.includes(photo.source) ? [photo.source] : []), ...(era.year === 2026 ? ['iphonePhoto','iphoneSpecs'] : [])];
  return `<section class="anatomy">
    ${studySwitch(era.year,s,t)}
    <div class="anatomy-top"><p class="anatomy-instruction">${heading}</p><span>${t(...era.device)}</span></div>
    <div class="anatomy-stage ${open?'opened':''} ${s.zoom?'zoomed':''}">
      ${photo ? photo.layers ? `<figure class="photo-study layered"><div class="photo-wrap layer-stage ${s.isolate?'isolated':''}" style="--specimen:${s.explode===0?1:0}" data-exploded="${s.explode}" data-selected="${s.component}" ${s.explode>=70 ? 'data-markers' : ''}>
        ${media(photo.assembled,t('Assembled Nokia 3310','조립 상태의 노키아 3310'))}${nokiaLayers(s.component)}<div class="layer-markers">${hotspots}</div>
        </div></figure>` : `<figure class="photo-study still-study"><div class="photo-wrap" ${detail?`style="--detail-x:${detail[0]}%;--detail-y:${detail[1]}%"`: ''}>${media(open? photo.opened:photo.assembled,t(...era.device))}${open?hotspots:''}</div></figure>` :
        `<div class="system-stage"><div class="system-image">${media(era.year===1985?'objects/rotary-bed.webp':era.year===1870?'objects/chester-key.webp':era.image)}</div><div class="system-flow">${era.components.map((part,i)=>button('component',`<span>${numeral(i)}</span>${t(...part.title)}`,s.component===i?'selected':'quiet',i,`aria-pressed="${s.component===i}"`)).join('')}</div></div>`}
    </div>
    ${switches}
    ${era.year===1995 ? pagerCompartment(s,t) : ''}
    ${photo?.layers ? `<p class="hint anatomy-caption">${t('The same grey 3310 appears in setup and use. The exploded components come from a second original 3310.','같은 회색 3310을 준비와 사용에 표시합니다. 분해 부품은 같은 모델의 다른 실물에서 가져왔습니다.')}</p>` : ''}
    ${photo?.layers ? `<label class="layer-control"><span>${t('Photographic separation','실물 사진 레이어 펼치기')}</span><input type="range" min="0" max="100" value="${s.explode}" data-explode-range aria-valuetext="${s.explode}%"><output>${s.explode}%</output></label>` : ''}
    ${photo ? `<div class="component-tabs row">${era.components.map((part,i)=>button('component',`${i+1} · ${t(...part.title)}`,s.component===i?'selected':'quiet',i,`aria-pressed="${s.component===i}"`)).join('')}</div>` : ''}
    <div class="component-info" aria-live="polite"><h2>${t(...component.title)}</h2><p>${t(...component.about)}</p>
      <p class="hint">${s.discoveries.length} / ${era.components.length} ${tr('technical')}${photo?.credit?' · '+photo.credit:''}</p>
      <div class="reference-links">${references.map(id=>`<a href="${facts[id][1]}" target="_blank" rel="noreferrer">${facts[id][0]} ${angle}</a>`).join('')}</div>
    </div>
    </section>`;
}

function transmissionOverlay(t) {
  return `<section class="transmission-room" data-transmission hidden role="dialog" aria-modal="true" aria-labelledby="transmission-title">
    <div class="transmission-frame shell">
      <header class="transmission-top"><span>REACH. <span class="transmission-brand-divider" aria-hidden="true">/</span> ${t('Follow your message','메시지 따라가기')}</span><span data-dispatch-year></span></header>
      <div class="transmission-copy">
        <p class="dispatch-line" id="transmission-title" data-dispatch-title></p>
        <h2 data-dispatch-phase aria-live="polite"></h2>
        <p data-dispatch-route class="dispatch-route"></p><p data-dispatch-note class="transmission-note"></p>
        <small>${t('Simulated elapsed time','시뮬레이션 경과 시간')}</small><time class="dispatch-clock" data-dispatch-clock></time>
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
        <div><small>${t('From','보낸 사람')}</small><strong class="person-name" data-dispatch-from></strong></div>
        <div><small data-dispatch-recipient-label>${t('To','받는 사람')}</small><strong class="person-name" data-dispatch-to></strong></div>
        ${button('skip-dispatch',t('Show delivery result','전달 결과 보기'),'quiet','', 'data-dispatch-skip')}
      </footer>
    </div>
  </section>`;
}

function ending(s,t,tr) {
  const letter=s.originalLetter || s.chapters[0].draft.trim();
  const extremes=[0,eras.length-1].map(i=>{
    const era=eras[i];
    const scenario=s.chapters[i].delivery || scenarioFor(era.year);
    return `<figure class="ending-extreme" data-extreme-year="${era.year}">
      ${exhibitImage(era.year,t(...era.device))}
      <figcaption>
        <span>${era.year} · ${scenario.fiction?t('Speculative','가상'):t('Packet mail','정기 우편선')}</span>
        <strong>${formatDuration(scenario.seconds,t('en','ko'),true)}</strong>
        <span>${deliveryTitle(era,t)}</span>
      </figcaption>
    </figure>`;
  }).join('');
  return `<main id="main" tabindex="-1" class="ending-page shell">
    <header class="ending-heading">
      <h1><span>${t('One message.','하나의 메시지.')}</span><span>${t('Eight eras.','여덟 개의 시대.')}</span><span>${t('250 years.','250년.')}</span></h1>
      <p><b class="person-name">${escape(s.profile.sender)}</b><span aria-hidden="true"> → </span><span class="sr-only">${t(' to ','에서 ' )}</span><b class="person-name">${escape(s.profile.recipient)}</b></p>
    </header>
    ${timeComparison(s.chapters,eras,t,true)}
    <section class="ending-extremes" aria-label="${t('The first and last eras','첫 시대와 마지막 시대')}">${extremes}</section>
    ${letter?`<figure class="ending-message"><figcaption>${t('Opening letter','첫 편지')}</figcaption><blockquote>${escape(letter)}</blockquote></figure>`:''}
    <div class="closing-signature">
      <p class="closing-tagline">${t('en','ko')==='en'?tr('tagline').replace('. ','.<br>'):tr('tagline')}</p>
      <strong>REACH<span>.</span></strong>
      ${button('home',t('Return to the cover','표지로 돌아가기'),'link-button')}
    </div>
  </main>`;
}

function sources(t,tr) {
  return `<main id="main" tabindex="-1" class="page shell sources"><p class="eyebrow red">REACH.</p><h1>${tr('about')}</h1>
  <p class="lede">${tr('description')}</p>
  <ul>${Object.values(facts).map(([label,url])=>`<li><a href="${url}" target="_blank" rel="noreferrer">${label} ${angle}</a></li>`).join('')}</ul>
  <div class="reference-links license-links"><a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a><a href="https://creativecommons.org/licenses/by-sa/2.0/fr/" target="_blank" rel="noreferrer">CC BY-SA 2.0 FR</a><a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noreferrer">CC BY-SA 2.0</a><a href="https://creativecommons.org/licenses/by-nc-sa/3.0/" target="_blank" rel="noreferrer">CC BY-NC-SA 3.0</a></div>
  <p>${t('The Nokia parts photograph is by screw badluck, retouched by Ubcule (CC BY-SA 2.0). The Nokia exterior is a public-domain photo by Discostu. iPhone photographs are by iFixit contributors (CC BY-NC-SA 3.0). ProhibitOnions released the Model 500 specimen photograph into the public domain. Exhibit product illustrations are generated. Feedback sounds are synthesized.','노키아 분해 사진은 screw badluck이 촬영하고 Ubcule이 보정했습니다(CC BY-SA 2.0). 노키아 외관은 Discostu가 퍼블릭 도메인으로 공개한 사진입니다. 아이폰 사진은 iFixit 기여자의 작업입니다(CC BY-NC-SA 3.0). ProhibitOnions는 모델 500 사진을 퍼블릭 도메인으로 공개했습니다. 전시 제품 이미지는 생성형 도구로 제작했으며, 효과음은 합성했습니다.')}</p>
  <p>${t('Photographs in “In everyday life.” are credited under each image. The full source and licence record for every image is in ','“일상 속의 소통”의 사진은 각 이미지 아래에 출처를 표시했습니다. 모든 이미지의 출처와 라이선스 기록은 다음 파일에 있습니다: ')}<a href="./media/gallery/CREDITS.md" target="_blank" rel="noreferrer">CREDITS.md</a>.</p>
  ${button('source-back',tr('back'),'secondary')}</main>`;
}

export function renderView(s,p,t,tr) {
  const pages = { home, onboarding:t=>onboarding(s,t), departure:t=>departure(s,t), chapter: (t,tr)=>chapter(s,t,tr),
    ending: (t,tr)=>ending(s,t,tr), sources };
  return header(p,t,tr,s.view,s)+pages[s.view](t,tr)+`<div class="sr-only">${timeline(s,t,tr)}</div>`+travelOverlay()+transmissionOverlay(t)+
    `<dialog id="reset-dialog" aria-labelledby="reset-title"><h2 id="reset-title">${tr('restart')}</h2><p>${t('Clear this visitor’s choices and return to the opening?','이번 관람의 선택을 지우고 시작 화면으로 돌아갈까요?')}</p><div class="row">${button('reset-close',tr('cancel'),'quiet')}${button('reset',tr('reset'),'primary')}</div></dialog>`;
}
