import { eras, talk } from './archive.mjs';
import { copy } from './locale.mjs';
import { createSession, fictionalNumber, measureAction, tap, backspace } from './session.mjs';
import { arm, silence, feedback, soundscape, pauseSound, transmissionSound, anatomySound, closingSound, physicalSound } from './audio.mjs';
import { dialLimit } from './hardware-view.mjs';
import { renderView, usesModel, viewerSupport, chapterCue } from './views.mjs';
import { initGallery, captureGallery, restoreGallery } from './gallery.mjs';
import { escape, intentFields } from './devices.mjs';
import { dashThreshold, morseWord, pulseSymbol, pageNumber } from './early-devices.mjs';
import { callNames, day, eventNames, formatDuration, nextPostalStop, postalDay, postalRoute, scenarioFor } from './journey.mjs';
import { createTransmission, morsePulses, transmissionFor } from './transmission.mjs';
import { currentSetup } from './physical-scenes.mjs';
import { createManipulation } from './manipulation.mjs';
import { paintNokia } from './anatomy.mjs';
import { paintTransmission } from './transmission-art.mjs';
import { calendarAt, createTraveler } from './travel.mjs';
import { configureMusic, musicScene, musicResolve, musicHidden } from './soundtrack.mjs';

const root = document.querySelector('#app');
let s = createSession();
const preferences = { language: 'en', sound: true, music: true, musicLevel: .6 };
let lastAction = null;
let drag;
let sourceView;
let speech;
let suppressDigitClick = false;
let morsePress, holdPointer, anatomyPointer, anatomyFrame, dispatch;
let spaceDown = false;
let enterTravel = false;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const preloaded = new Map();
let lastTravelPair = '';
let viewer, viewerRequest, viewerFocus = false;

try {
  preferences.language = localStorage.getItem('disconnected-language') === 'ko' ? 'ko' : 'en';
  preferences.sound = localStorage.getItem('disconnected-sound') !== 'off';
  preferences.music = localStorage.getItem('disconnected-music') !== 'off';
  const storedLevel = Number(localStorage.getItem('disconnected-music-level'));
  if (localStorage.getItem('disconnected-music-level') !== null && Number.isFinite(storedLevel)) preferences.musicLevel = Math.min(1,Math.max(0,storedLevel/100));
} catch {}
configureMusic({ enabled: preferences.sound && preferences.music, level: preferences.musicLevel });

const t = (en,ko) => {
  const korean=preferences.language==='ko';
  return (korean?ko:en).replace(korean?/보낸이|민지/g:/\b(?:Visitor|Minji)\b/g,
    token=>s.profile[token==='Visitor'||token==='보낸이'?'sender':'recipient'] || token);
};
const htmlT = (en,ko)=>escape(t(en,ko));
const tr = id => t(...copy[id]);
const state = () => s.chapters[s.index];
const current = () => eras[s.index];

const manipulation = createManipulation(root,{
  configured:()=>s.view==='chapter' && s.mode==='use' ? currentSetup(current().year,state()) : undefined,
  ready:()=>!traveler.active() && !traveler.held() && !dispatch && !state().busy && !state().booting,
  complete:completeSetup,
  refuse(step) {
    const live = root.querySelector('[data-work-status]');
    const bench=live?.closest('.workshop')?.querySelector('[data-workbench]');
    if (bench) {
      const retries=Number(bench.dataset.attempts || 0)+1;
      bench.dataset.attempts=retries;
      bench.toggleAttribute('data-demonstrate',retries>=2);
    }
    if (live) live.textContent = step.hold
      ? t('Hold a little longer until the indicator completes.','표시가 끝날 때까지 조금 더 길게 누르세요.')
      : step.id==='view-ar'?t('Try again. Drop the bridge of the glasses on the ring between the wearer’s eyes.','다시 시도하세요. 안경의 코받침을 착용자의 두 눈 사이 원에 맞추세요.')
        : step.to?t('Try again. Follow the marked destination.','다시 시도하세요. 표시된 위치에 맞춰 보세요.')
        :t('Try again. Press the marked part.','다시 시도하세요. 표시된 부품을 누르세요.');
  }
});

function completeSetup(step) {
  const chapter=state();
  const year=current().year;
  if (currentSetup(year,chapter)!==step) return;
  record();
  if (step.sound==='dialtone') silenceAll();
  if (!step.send) physicalSound(step.sound,preferences.sound);
  if (step.requiresDraft && !chapter.draft.trim()) return;
  if (step.boot) {
    chapter.booting = true;
    render();
    setTimeout(()=>{
      chapter.booting = false;
      finishSetup(chapter,year,step);
    },step.boot);
  } else finishSetup(chapter,year,step);
}

function finishSetup(chapter,year,step) {
  chapter.physical+=1;
  chapter.opened=!currentSetup(year,chapter);
  if (step.stage!==undefined) chapter.stage=step.stage;
  if (step.id==='post') chapter.stage=5;
  if (state()!==chapter || s.view!=='chapter' || s.mode!=='use') return;
  if (step.send) {
    send(step.send);
    physicalSound(step.sound,preferences.sound);
    return;
  }
  render();
  if (step.id==='pen') root.querySelector('#draft')?.focus({preventScroll:true});
  else (root.querySelector('[data-grip]:not(:disabled)') || root.querySelector('[data-morse-key], .device-panel .primary:not(:disabled)'))?.focus({preventScroll:true});
}

const hues = ['#8bacc1','#ce653f','#f1a38f','#8ab6b4','#53a49d','#ea754e','#ebca94','#d9c4a3'];
function preload(index) {
  if (!eras[index] || preloaded.has(index)) return;
  const image=new Image();
  image.src='./media/'+eras[index].image+'.jpg';
  preloaded.set(index,image);
}
function renderTravel(trip,phase,amount) {
  const overlay = root.querySelector('[data-travel]');
  const traveling = phase === 'transitioning';
  if (preferences.sound && traveling && amount > .35) musicScene(trip.ending ? 'ending' : trip.to, 'travel');
  const progress = traveling ? amount : 0;
  const intensity = traveling ? Math.pow(1 - amount,.65) : amount;
  const position = trip.from + (trip.to - trip.from) * progress;
  overlay.hidden = false;
  overlay.dataset.phase = phase;
  overlay.dataset.position = position.toFixed(3);
  overlay.style.setProperty('--fraction',progress);
  overlay.style.setProperty('--wipe',`${(1-progress)*115}%`);
  overlay.style.setProperty('--intensity',intensity);
  overlay.style.setProperty('--scene-color',hues[trip.from]);
  const pair = `${trip.from}/${trip.to}/${trip.ending}`;
  if (lastTravelPair !== pair) {
    overlay.querySelector('[data-travel-current]').src = './media/'+eras[trip.from].image+'.jpg';
    overlay.querySelector('[data-travel-next]').src = './media/'+(trip.ending?eras[0].image:eras[trip.to].image)+'.jpg';
    lastTravelPair = pair;
  }
  overlay.querySelector('[data-travel-year]').textContent = calendarAt(eras,position);
  overlay.querySelector('[data-travel-era]').textContent = t(...eras[Math.round(position)].title);
  overlay.querySelector('[data-travel-state]').textContent = traveling ?
    trip.ending ? t('Delivery comparison','전달 시간 비교') :
    eras[trip.to].future && !eras[trip.from].future ? t('Into the speculative future','가상의 미래로') : t('In transit','이동 중') :
    phase === 'reversing' ? t('Charge released','충전 해제') : t('Charging','충전 중');
  soundscape(position,intensity * 2,intensity,preferences.sound);
}

const traveler = createTraveler({
  paint: renderTravel,
  clear() {
    root.classList.remove('in-transit');
    root.querySelector('[data-travel]').hidden = true;
    sceneSound();
  },
  land(trip) {
    // A trip started by automatic progression or the Continue button needs no held key.
    if (autoRelease) { autoRelease=false; queueMicrotask(()=>traveler.release()); }
    if (trip.ending) {
      navigate('ending');
      if (preferences.sound && !document.hidden) {
        closingSound();
      }
    } else {
      go(trip.to);
      if (!document.hidden) feedback('arrival',preferences.sound);
    }
  }
});

function startTravel() {
  if (s.view!=='chapter' || state().busy || state().booting || dispatch || drag || manipulation.active() || morsePress || anatomyFrame !== undefined ||
    anatomyPointer !== undefined || root.querySelector('dialog[open]')) return false;
  const ending = s.index === eras.length - 1;
  if (ending && !state().completed) return false;
  if (preferences.sound) void arm();
  if (!traveler.press({from:s.index,to:Math.min(s.index+1,eras.length-1),ending})) return false;
  root.classList.add('in-transit');
  lastAction = null;
  return true;
}

// Automatic progression: once a delivery is shown, the next era (or the comparison) follows after a readable pause.
// It freezes while the visitor explores inside, opens the menu or a dialog, or leaves the tab, and can be paused.
const AUTO_MS = 9000;
const auto = { index:-1, remaining:AUTO_MS, last:0, timer:undefined, pointed:false };
// Only a deliberate move onto the invitation counts: a pointer left resting where Send was must not stall the journey.
document.addEventListener('pointermove',event=>{ auto.pointed=!!event.target.closest?.('.explore-invite'); },{passive:true});
let autoRelease = false;
function autoBlocked() {
  return s.mode!=='use' || document.hidden || dispatch || traveler.active() || manipulation.active() ||
    root.querySelector('dialog[open]') || root.querySelector('#exhibit-menu:popover-open');
}
function syncAuto() {
  const eligible = s.view==='chapter' && s.exhibitEntered && state().completed;
  if (!eligible) { clearInterval(auto.timer); auto.timer=undefined; auto.index=-1; return; }
  if (auto.index!==s.index) { auto.index=s.index; auto.remaining=AUTO_MS; }
  auto.last=performance.now();
  auto.pointed=false;
  if (auto.timer===undefined) auto.timer=setInterval(tickAuto,200);
  paintAuto();
}
function paintAuto() {
  const cue=root.querySelector('[data-auto]');
  if (!cue) return;
  cue.style.setProperty('--auto',String(1-auto.remaining/AUTO_MS));
  const count=cue.querySelector('[data-auto-count]');
  if (count) count.textContent=String(Math.max(1,Math.ceil(auto.remaining/1000)));
}
function tickAuto() {
  const now=performance.now(), elapsed=now-auto.last;
  auto.last=now;
  // Hovering or focusing the Explore inside invitation holds the countdown so the feature can be discovered.
  const held=root.querySelector('.explore-invite:focus-within') || auto.pointed && root.querySelector('.explore-invite:hover');
  root.querySelector('[data-auto]')?.toggleAttribute('data-held',!!held);
  if (s.autoPaused || held || autoBlocked()) return;
  auto.remaining-=elapsed;
  paintAuto();
  if (auto.remaining<=0) advance();
}
// Deliberately browsing the photographs pauses a running countdown; the cue turns into a Continue button.
// Only the cue is replaced, so the gallery keeps its scroll position, focus and any drag in progress.
function pauseForGallery() {
  if (s.view!=='chapter' || s.mode!=='use' || s.autoPaused || auto.timer===undefined || !state().completed) return;
  s.autoPaused = true;
  const cue = root.querySelector('[data-auto]');
  if (cue) cue.outerHTML = chapterCue(s,htmlT);
}
initGallery(root,{ onInteract: pauseForGallery });
function advance() {
  clearInterval(auto.timer); auto.timer=undefined; auto.index=-1;
  if (s.replay) return endReplay();
  autoRelease=true;
  if (!startTravel()) autoRelease=false;
}
// Replay from the comparison: the chosen era starts fresh, and an unfinished replay restores the earlier result.
function startReplay(index) {
  const fresh=createSession().chapters[index];
  s.replay={index,saved:structuredClone(s.chapters[index])};
  s.chapters[index]=fresh;
  go(index);
}
function endReplay() {
  const replay=s.replay;
  if (replay && !s.chapters[replay.index].completed) s.chapters[replay.index]=replay.saved;
  s.replay=null;
  navigate('ending');
}

function sceneSound() {
  if (s.view==='chapter' && preferences.sound && !document.hidden) soundscape(s.index);
  else pauseSound();
  updateMusic();
}

// The soundtrack follows the visitor: landing motif, the current era's arrangement, or the resolved ending.
// It sits lower while a device is being operated and lowest while exploring inside one.
function updateMusic() {
  if (!preferences.sound) return;
  if (s.view === 'chapter') {
    const ch = state();
    const mood = traveler.active() ? 'travel' : !s.exhibitEntered ? 'intro' : s.mode !== 'use' ? 'anatomy' : ch.completed ? 'result' : 'interact';
    if (traveler.active()) return musicScene(undefined, mood); // the crossing itself chooses when to crossfade
    return musicScene(s.index, mood);
  }
  if (s.view === 'ending') return musicScene('ending', 'ending');
  if (['home','onboarding','departure'].includes(s.view)) return musicScene('landing', 'landing');
}

function finishProfile() {
  s.profile.sender=s.profile.sender.trim()||t('Ren','하루');
  s.profile.recipient=s.profile.recipient.trim()||t('Sol','솔');
  navigate('departure');
}

function render(focus = false) {
  manipulation.cancel();
  const active = document.activeElement;
  const action = active?.dataset?.action;
  const value = active?.dataset?.value;
  const field = active?.dataset?.field;
  const range = active?.hasAttribute?.('data-explode-range');
  const lever = active?.hasAttribute?.('data-morse-key');
  const scroll = document.querySelector('.timeline')?.scrollLeft || 0;
  const galleryState = captureGallery(root);
  stopAnatomy();
  lastTravelPair='';
  root.innerHTML = renderView(s,preferences,htmlT,id=>escape(tr(id)));
  const galleryFocused = restoreGallery(root,galleryState);
  syncAuto();
  updateMusic();
  if (s.view==='chapter' && current().year===2000 && s.mode==='inside' && !modelInside()) applyAnatomy(state().explode,false);
  syncViewer();
  if (s.view==='chapter') for (const offset of [-1,0,1,2]) preload(s.index+offset);
  sceneSound();
  document.documentElement.lang = preferences.language;
  document.title = 'REACH. — '+tr('title');
  for (const meta of document.querySelectorAll('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]')) {
    meta.content = tr('description');
  }
  for (const meta of document.querySelectorAll('meta[property="og:title"], meta[name="twitter:title"]')) {
    meta.content = document.title;
  }
  document.querySelector('meta[property="og:locale"]').content = preferences.language==='ko' ? 'ko_KR' : 'en_US';
  document.querySelector('meta[property="og:locale:alternate"]').content = preferences.language==='ko' ? 'en_US' : 'ko_KR';
  document.querySelector('.skip').textContent = t('Skip to exhibition','전시 본문으로 건너뛰기');
  document.querySelector('.timeline').scrollLeft = scroll;
  if (focus) {
    window.scrollTo(0,0);
    const focusTarget=s.view==='onboarding'?(root.querySelector('[data-profile]')||root.querySelector('#main')):root.querySelector('#main');
    focusTarget.focus({preventScroll:true});
  } else if (!galleryFocused) {
    const matching = [...root.querySelectorAll('[data-action], [data-field]')].find(element =>
      (action && element.dataset.action === action && element.dataset.value === value) ||
      (field && element.dataset.field === field));
    if (active?.closest('#exhibit-menu')) root.querySelector('.exhibit-menu-trigger')?.focus({preventScroll:true});
    else if (lever) (root.querySelector('[data-morse-key]') || root.querySelector('.tape-send'))?.focus({preventScroll:true});
    else if (range) root.querySelector('[data-explode-range]')?.focus({preventScroll:true});
    else if (matching && !matching.disabled) matching.focus({ preventScroll: true });
    else if (active?.closest('#main')) {
      const replacement = root.querySelector('.device-panel .primary:not(:disabled), .device-panel summary');
      replacement?.focus({preventScroll: true});
    }
  }
}

function record() {
  if (state().busy) return;
  const now = performance.now();
  measureAction(state(),now,lastAction);
  lastAction = now;
}

function silenceAll() {
  silence();
  if (speech) {
    window.speechSynthesis.cancel();
    speech = undefined;
  }
}

function speakInvitation(message) {
  if (!preferences.sound || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
  const lang = t('en','ko');
  const voice = window.speechSynthesis.getVoices().find(v=>v.localService && v.lang.startsWith(lang));
  if (!voice) return;
  silenceAll();
  speech = new SpeechSynthesisUtterance(message);
  speech.voice = voice;
  speech.volume = 0.42;
  window.speechSynthesis.speak(speech);
}

function navigate(view) {
  stopAnatomy();
  morsePress=undefined;
  silenceAll();
  lastAction = null;
  drag = undefined;
  s.view = view;
  render(true);
}

function go(index) {
  s.index = index;
  s.autoPaused = false;
  s.mode = 'use';
  s.exhibitEntered = false;
  const chapter=state();
  if (!chapter.visited && index>0 && s.message) {
    if (current().year===2000 && s.message.length>160) chapter.longMessage=s.message;
    else chapter.draft=s.message;
  }
  chapter.visited = true;
  navigate('chapter');
}

const rotateToStop = dialLimit;

function returnDial(wheel, angle) {
  if (wheel && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    wheel.animate([{transform:`rotate(${angle}deg)`},{transform:'rotate(0deg)'}],{duration:Math.round(120+angle*1.85),easing:'cubic-bezier(.2,.57,.46,1)'});
  }
}

function dialDigit(value, returnAngle = rotateToStop(value)) {
  const ch = state();
  if (s.view !== 'chapter' || s.mode !== 'use' || !ch.opened || current().year !== 1985 || ch.stage !== 1 || ch.completed || ch.busy || ch.digits.length >= 7) return;
  record();
  ch.dialStarted ||= performance.now();
  ch.digits += value;
  ch.signal = '';
  feedback('dial',preferences.sound,value);
  render();
  returnDial(root.querySelector('[data-dial]'),returnAngle);
}

const transit=.21;
const arrival=.76;

const transmission=createTransmission({
  sample(progress) {
    const {overlay,spec,payload,scenario,postal}=dispatch;
    const movement=Math.min(1,progress/arrival);
    const elapsed=Math.floor(scenario.seconds*movement);
    const stop=postal?nextPostalStop(elapsed):null;
    const phase=progress>=arrival?2:progress>=transit?1:0;
    const names=scenario.live?callNames:eventNames;
    if (overlay.dataset.phase!==String(phase)) {
      overlay.dataset.phase=phase;
      overlay.querySelector('[data-dispatch-phase]').textContent=t(...names[phase]);
      overlay.querySelector('[data-dispatch-note]').textContent=t(...spec.phases[phase]);
      overlay.querySelector('[data-handset-send]').textContent=phase?t('Sent','전송됨'):t('Sending…','발신 중…');
      overlay.querySelector('[data-handset-receiver]').textContent=phase===2?t('1 message','문자 1개'):'';
      overlay.querySelector('.receiver-caption').classList.toggle('visible',phase===2);
      if (!postal) [...overlay.querySelectorAll('[data-journey-event]')].forEach((event,i)=>event.hidden=i>phase);
    }
    if (postal && dispatch.stop!==stop) {
      dispatch.stop=stop;
      overlay.dataset.postalStop=stop;
      overlay.querySelector('[data-dispatch-note]').textContent=t(...postalRoute.stops[stop].title);
      [...overlay.querySelectorAll('[data-journey-event]')].forEach((event,i)=>{
        event.hidden=i>stop;
        if(i===stop) event.setAttribute('aria-current','step');
        else event.removeAttribute('aria-current');
      });
    }
    if (elapsed!==dispatch.elapsed) {
      dispatch.elapsed=elapsed;
      overlay.querySelector('[data-dispatch-clock]').textContent=postal?postalDay(Math.floor(elapsed/day),preferences.language):elapsed||!scenario.seconds?formatDuration(elapsed,preferences.language):t('0s','0초');
    }
    overlay.dataset.progress=progress.toFixed(3);
    overlay.style.setProperty('--signal',movement);
    overlay.style.setProperty('--daylight',spec.kind==='postal'?Math.sin(Math.PI*movement):0);
    const frame=reducedMotion.matches?(postal?postalRoute.stops[stop].day*day/scenario.seconds:[0,.48,1][phase]):movement;
    paintTransmission(overlay.querySelector('canvas'),spec.kind,frame,spec.kind==='rotary'?dispatch.chapter.digits:payload);
  },
  cue(phase) {
    transmissionSound(dispatch.spec.kind,phase,preferences.sound);
  },
  finish(skipped) {
    const {chapter}=dispatch;
    chapter.busy=null;
    chapter.completed=true;
    dispatch=undefined;
    if (skipped) silenceAll();
    lastAction=null;
    render(true);
    // A short resolution of the motif marks a successful delivery.
    if (preferences.sound && !document.hidden) musicResolve();
  }
});

function beginDispatch(method) {
  const chapter=state();
  const spec=transmissionFor(current().year,method);
  const scenario=scenarioFor(current().year,method);
  const payload=method==='telegram'?'MEET':chapter.sent;
  chapter.delivery=scenario;
  silenceAll();
  chapter.busy=spec.phases[0];
  render();
  const overlay=root.querySelector('[data-transmission]');
  const write=(name,value)=>{ overlay.querySelector(`[data-dispatch-${name}]`).textContent=value; };
  overlay.dataset.kind=spec.kind;
  overlay.querySelector('[data-dispatch-backdrop]').src='./media/'+spec.art+'.jpg';
  write('year',current().year);
  write('title',t(...spec.title));
  write('payload',payload);
  write('from',s.profile.sender);
  write('to',s.profile.recipient);
  const postal=spec.kind==='postal';
  const names=postal?postalRoute.stops.map(stop=>stop.title):scenario.live?callNames:eventNames;
  if (postal) write('route',t(...postalRoute.from)+' → '+t(...postalRoute.to)+' · '+t('Via Halifax','핼리팩스 경유'));
  for (const [i,event] of [...overlay.querySelectorAll('[data-journey-event]')].entries()) {
    event.querySelector('span').textContent=names[i]?t(...names[i]):'';
    event.querySelector('time').textContent=postal?postalDay(postalRoute.stops[i].day,preferences.language):i===2?formatDuration(scenario.seconds,preferences.language):'';
    event.hidden=i!==0;
  }
  overlay.hidden=false;
  for (const element of root.children) if (element!==overlay) element.inert=true;
  overlay.querySelector('[data-dispatch-skip]').focus({preventScroll:true});
  const cues=[[0,0],[transit,1],[arrival,2]];
  if (spec.kind==='morse') cues.push(...morsePulses.map(([offset,mark])=>[offset*arrival,mark]));
  cues.sort((a,b)=>a[0]-b[0]);
  dispatch={overlay,spec,chapter,scenario,payload,postal};
  transmission.play(spec,cues);
}

function send(method) {
  const ch=state();
  if (!ch.opened || ch.booting || dispatch || ch.delivery) return;
  if (method==='call' && ch.digits!==fictionalNumber) {
    ch.signal='wrong';
    return render();
  }
  if (method==='post' && (ch.stage!==5 || !ch.draft.trim())) return;
  if (method==='telegram' && ch.morse.join(' ')!==morseWord.join(' ')) return;
  if (['sms','im','text','group','spatial','assisted','intent'].includes(method) && !ch.draft.trim()) return;
  ch.sent=method==='telegram'?'MEET':ch.draft.trim()||s.message||t(...talk);
  if (method==='post' && !s.originalLetter) s.originalLetter=ch.sent;
  if (method!=='telegram' && !(method==='sms' && ch.longMessage)) s.message=ch.sent;
  ch.method=method;
  if (method==='call') ch.dialSeconds=Math.round((performance.now()-(ch.dialStarted||performance.now()))/1000);
  ch.signal='';
  ch.pending=null;
  beginDispatch(method);
}

const modelInside = () => s.view==='chapter' && s.mode==='inside' && usesModel(current().year,state());

// Mounts the persistent 3D viewer into the freshly rendered Inside panel, or detaches it.
function syncViewer() {
  const host = root.querySelector('[data-viewer3d]');
  if (!host) return viewer?.detach();
  if (!viewer) {
    viewerRequest ??= import('./viewer3d/viewer.mjs').then(({ createViewer }) => {
      viewer = createViewer({
        onPick: component => perform('component', String(component)),
        reducedMotion: () => reducedMotion.matches
      });
      if (!viewer) viewerSupport.webgl = false;
      else window.__viewer3d = viewer;
      if (root.querySelector('[data-viewer3d]')) render();
    });
    return;
  }
  const chapter = state();
  const style = getComputedStyle(root.querySelector('main'));
  viewer.attach(host);
  viewer.show(current().year, { scene: style.getPropertyValue('--scene').trim() || undefined, accent: style.getPropertyValue('--accent').trim() || undefined }, {
    recipient: t('Minji','민지'), sender: t('Visitor','보낸이'), street: postalRoute.address.slice(0,2).join(' · '), invitation: chapter.draft.trim() || t(...talk)
  })
    .then(() => {
      if (host !== root.querySelector('[data-viewer3d]')) return;
      viewer.setExplode(chapter.explode);
      viewer.setIsolate(chapter.isolate);
      viewer.select(chapter.component, viewerFocus);
      viewerFocus = false;
    });
}

function explodeSound(before, amount) {
  if (amount === before) return;
  const passes = at => Math.min(amount,before)<at && Math.max(amount,before)>=at;
  if (amount===0) anatomySound('close',preferences.sound);
  else if (before===0) anatomySound('open',preferences.sound);
  else if (passes(18)) anatomySound('release',preferences.sound);
  else if ([38,61,84].some(passes)) anatomySound('guide',preferences.sound);
}

function stopAnatomy() {
  if (anatomyFrame !== undefined) cancelAnimationFrame(anatomyFrame);
  anatomyFrame = undefined;
}

function applyAnatomy(amount,playSound=true) {
  const stage = root.querySelector('.layer-stage');
  if (!stage) return;
  const chapter = state();
  const before = chapter.explode;
  chapter.explode = amount;
  paintNokia(stage,amount);
  stage.toggleAttribute('data-markers',amount>=70);
  const range = root.querySelector('[data-explode-range]');
  range.value = amount;
  range.setAttribute('aria-valuetext',`${Math.round(amount)}%`);
  range.nextElementSibling.value = `${Math.round(amount)}%`;
  for (const control of root.querySelectorAll('[data-action="explode"]')) {
    const selected = Number(control.dataset.value) === 0 ? amount === 0 : amount === 100;
    control.classList.toggle('selected',selected);
    control.classList.toggle('quiet',!selected);
    control.setAttribute('aria-pressed',selected);
  }
  if (playSound) explodeSound(before, amount);
}

function moveAnatomy(destination) {
  stopAnatomy();
  const from = state().explode;
  if (from===destination) return;
  if (reducedMotion.matches) return applyAnatomy(destination);
  const start = performance.now();
  function move(now) {
    const progress = Math.min(1,(now-start)/650);
    const smooth = progress*progress*(3-2*progress);
    applyAnatomy(from+(destination-from)*smooth);
    if (progress<1) anatomyFrame = requestAnimationFrame(move);
    else anatomyFrame = undefined;
  }
  anatomyFrame = requestAnimationFrame(move);
}

const actions = {
  'morse-mark':(ch,v)=>{
    const pattern=morseWord[ch.morse.length];
    if (!pattern) return;
    if (v!==pattern[ch.marks.length]) {
      ch.signal='code';
      feedback('nudge',preferences.sound);
      return;
    }
    ch.signal='';
    ch.marks+=v;
    feedback('morse',preferences.sound,v);
    if (ch.marks===pattern) {
      ch.morse.push(pattern);
      ch.marks='';
    }
  },
  'page-key':(ch,key)=>{
    if (key==='clear') ch.digits='';
    else if (key==='erase') ch.digits=ch.digits.slice(0,-1);
    else if (ch.digits.length<7) ch.digits+=key;
    ch.signal='';
    feedback('key',preferences.sound,key);
  },
  'page-inspect':ch=>{ch.signal='pager-inspect';feedback('key',preferences.sound);},
  'page-fill':ch=>{ch.digits=pageNumber;ch.signal='';feedback('key',preferences.sound);},
  stage: (ch,v) => {
    ch.stage = Number(v);
    feedback(current().year===2000?'key':'lever',preferences.sound,v);
  },
  book: ch => { ch.book = !ch.book; },
  hang: ch => {
    ch.stage=0; ch.digits=''; ch.signal=''; ch.opened=false; ch.physical=1;
    silenceAll();
    physicalSound('receiver',preferences.sound);
  },
  erase: ch => { ch.digits = ch.digits.slice(0,-1); ch.signal = ''; },
  key: (ch,v) => { ch.keyed=true; tap(ch,v,performance.now()); feedback('key',preferences.sound,v); },
  delete: ch => backspace(ch),
  fill: ch => { ch.draft = (current().year!==1850 && !ch.longMessage && s.message) || t(...talk); ch.pending = null; },
  emoji: ch => { if (ch.draft.length < 159) ch.draft += ' ☺'; },
  attach: ch => { ch.attachment = ch.attachment ? '' : 'library'; },
  method: (ch,v) => { ch.choice = v; },
  voice: ch => { ch.voice = true; speakInvitation(ch.draft.trim()||t(...talk)); },
  assist: ch => {
    ch.draft ||= s.message || t(...talk);
    ch.assisted = true;
    ch.stage = 4;
    feedback('scene-spatial',preferences.sound);
  },
  'intent-preview': ch => {
    if (!intentFields.every(([id])=>ch[id])) return;
    const wording = ch.act==='1' ? [
      ['Let’s spend some time together.','같이 시간을 보내요.'],
      ['Can we spend some time together?','같이 시간을 보낼 수 있을까요?'],
      ['If you’d like, we can spend some time together.','괜찮다면 같이 시간을 보내요.']
    ] : [
      talk,
      ['Can we meet sometime?','언젠가 만날 수 있을까요?'],
      ['If you’d like, we can meet sometime.','괜찮다면 언젠가 만나요.']
    ];
    ch.draft ||= s.message || t(...wording[Number(ch.tone)]);
    ch.stage = 1;
    ch.signal = '';
  },
  'intent-cancel': ch => { ch.stage = 0; ch.signal = 'canceled'; },
  activity: ch => { ch.signal = 'activity'; },
  receipt: ch => { ch.signal = 'receipt'; }
};

function perform(action,value) {
  const ch = state();
  if (dispatch) {
    if (action === 'skip-dispatch') transmission.stop();
    return;
  }
  if (traveler.active() || manipulation.active()) return;
  if (action === 'previous' && s.view === 'chapter' && s.index > 0 && !s.replay) return go(s.index-1);
  // The signal line lets a visitor skip ahead or return to any era; a message in progress (sending) is never cut off.
  if (action === 'jump' && s.view === 'chapter' && !s.replay && !ch.busy && !ch.booting) { const to=Number(value); if (to!==s.index && eras[to]) { silenceAll(); return go(to); } return; }
  if (action === 'advance' && s.view === 'chapter') return advance();
  if (action === 'replay-back') return endReplay();
  if (action === 'replay' && s.view === 'ending') return startReplay(Number(value));
  if (action === 'auto-pause') { s.autoPaused = true; return render(); }
  if (action === 'transmit') {
    if (s.view==='chapter' && s.mode==='use' && !ch.busy) {
      record();
      return send(value);
    }
    return;
  }
  if (action === 'digit') return dialDigit(value);
  if (Object.hasOwn(actions,action)) {
    if (s.view !== 'chapter' || s.mode !== 'use' || ch.busy || ch.booting || (!ch.opened && action!=='fill')) return;
    record();
    actions[action](ch,value);
    return render();
  }
  switch (action) {
    case 'sound':
      preferences.sound = !preferences.sound;
      try { localStorage.setItem('disconnected-sound',preferences.sound?'on':'off'); } catch {}
      configureMusic({ enabled: preferences.sound && preferences.music });
      if (preferences.sound) arm().then(sceneSound);
      else { silenceAll(); pauseSound(); }
      break;
    case 'music':
      preferences.music = !preferences.music;
      try { localStorage.setItem('disconnected-music',preferences.music?'on':'off'); } catch {}
      configureMusic({ enabled: preferences.sound && preferences.music });
      if (preferences.sound) arm().then(updateMusic);
      break;
    case 'language':
      preferences.language = t('ko','en');
      try { localStorage.setItem('disconnected-language',preferences.language); } catch {}
      break;
    case 'close-menu':
      root.querySelector('#exhibit-menu')?.hidePopover();
      root.querySelector('.exhibit-menu-trigger')?.focus();
      return;
    case 'enter-era': {
      s.exhibitEntered = true;
      render(true);
      root.querySelector('#era-exhibit')?.focus({preventScroll:true});
      return;
    }
    case 'home': return navigate('home');
    case 'start': return navigate('onboarding');
    case 'depart': return go(0);
    case 'artifact-reset':
      if (s.view!=='chapter' || s.mode!=='use' || ch.busy || ch.booting) return;
      Object.assign(ch,{physical:0,opened:false,stage:0,digits:'',morse:[],marks:'',signal:'',alt:false,pending:null});
      silenceAll();
      break;
    case 'mode':
      if (s.mode === value) return;
          stopAnatomy();
      silenceAll();
      lastAction = null;
      s.mode = value;
      // Leaving the result to explore pauses the countdown; Continue resumes the journey.
      if (ch.completed && value !== 'use') s.autoPaused = true;
      if (value === 'inside' && !ch.discoveries.includes(ch.component)) ch.discoveries.push(ch.component);
      break;
    case 'component':
      ch.component = Number(value);
      viewerFocus = modelInside();
      if (current().year===2000 || viewerFocus) anatomySound('inspect',preferences.sound);
      if (!ch.discoveries.includes(ch.component)) ch.discoveries.push(ch.component);
      break;
    case 'study':
      ch.study = value;
      ch.zoom = false;
      ch.isolate = false;
      break;
    case 'camera':
      viewer?.view(value);
      return;
    case 'explode':
      if (modelInside()) {
        explodeSound(ch.explode, Number(value));
        ch.explode = Number(value);
        break;
      }
      if (current().year===2000) {
        if (ch.zoom || ch.isolate) {
          ch.zoom=ch.isolate=false;
          render();
        }
        return moveAnatomy(Number(value));
      }
      ch.explode = Number(value);
      ch.zoom = false;
      ch.isolate = false;
      break;
    case 'isolate':
      ch.isolate = !ch.isolate;
      if (ch.isolate && current().year===2000 && ch.explode===0) ch.explode=100;
      break;
    case 'zoom':
      ch.zoom = !ch.zoom;
      if (ch.zoom && current().year===2000 && ch.explode>0) ch.isolate=true;
      if (!ch.zoom && current().year===2000) ch.isolate=false;
      break;
    case 'sources': if (s.view !== 'sources') sourceView = s.view; return navigate('sources');
    case 'source-back': return navigate(sourceView || 'home');
    case 'reset-open': render(); return document.querySelector('#reset-dialog').showModal();
    case 'reset-close': return document.querySelector('#reset-dialog').close();
    case 'reset':
      s = createSession();
      sourceView = undefined;
      return navigate('home');
    default: return;
  }
  render();
}

root.addEventListener('click', e => {
  if (e.target.closest('[data-grip]') && preferences.sound) void arm();
  const target = e.target.closest('button[data-action]');
  if (!target || target.disabled) return;
  if (suppressDigitClick && target.dataset.action === 'digit') return;
  if (preferences.sound && target.dataset.action !== 'sound' && !dispatch) void arm().then(updateMusic);
  perform(target.dataset.action,target.dataset.value ?? '');
});

root.addEventListener('submit',e=>{
  if (!e.target.matches('[data-onboarding]')) return;
  e.preventDefault();
  const blank=[...e.target.querySelectorAll('[data-profile]')].find(input=>!input.value.trim());
  if (blank) return blank.focus();
  finishProfile();
});

root.addEventListener('input',e=>{
  if (e.target.matches('[data-music-level]')) {
    preferences.musicLevel = Number(e.target.value)/100;
    try { localStorage.setItem('disconnected-music-level',String(e.target.value)); } catch {}
    configureMusic({ level: preferences.musicLevel });
    return;
  }
  const profileField=e.target.dataset.profile;
  if (profileField) {
    s.profile[profileField]=Array.from(e.target.value).slice(0,40).join('');
    return;
  }
  if (e.target.dataset.field==='digits') {
    record();
    const digits=e.target.value.replace(/[^0-9]/g,'').slice(0,7);
    e.target.value=digits;
    state().digits=digits;
    const send=root.querySelector('[data-action="transmit"]');
    if (send) send.disabled=digits.length!==7;
    return;
  }

  if (e.target.hasAttribute('data-pager-door')) {
    const previous=state().pagerDoor;
    const amount=Number(e.target.value);
    state().pagerDoor=amount;
    root.querySelector('[data-pager-compartment]').style.setProperty('--door',amount/100);
    e.target.nextElementSibling.value = amount + '%';
    if (amount!==previous && (amount===0 || amount===100)) physicalSound(amount===0?'closure':'release',preferences.sound);
    return;
  }
  if (e.target.hasAttribute('data-explode-range') && modelInside()) {
    const chapter = state(), amount = Number(e.target.value);
    explodeSound(chapter.explode, amount);
    chapter.explode = amount;
    viewer?.setExplode(amount);
    e.target.setAttribute('aria-valuetext',`${amount}%`);
    e.target.nextElementSibling.value = `${amount}%`;
    for (const control of root.querySelectorAll('[data-action="explode"]')) {
      const chosen = Number(control.dataset.value) === amount;
      control.classList.toggle('selected',chosen);
      control.classList.toggle('quiet',!chosen);
      control.setAttribute('aria-pressed',chosen);
    }
    return;
  }
  if (e.target.hasAttribute('data-explode-range')) {
    stopAnatomy();
    applyAnatomy(Number(e.target.value));
    return;
  }
  if (e.target.dataset.field !== 'draft') return;
  const ch = state();
  record();
  ch.draft = e.target.value;
  ch.pending = null;
  const count = root.querySelector('#count');
  if (count) count.value = ch.draft.length + ' / ' + e.target.maxLength;
  const lcd = root.querySelector('.lcd output');
  if (lcd) lcd.textContent = ch.draft || t('Write message','메시지 작성');
  const ink = root.querySelector('[data-letter-ink]');
  if (ink) {
    ink.textContent=ch.draft;
    const fold=root.querySelector('[data-grip="fold"]');
    if (fold) {
      fold.disabled=!ch.draft.trim();
      const destination=root.querySelector('[data-drop]');
      if (destination) destination.hidden=fold.disabled;
      const instruction=root.querySelector('#work-instruction');
      if (instruction) instruction.textContent=fold.disabled
        ? t('Write your letter to unlock the fold.','편지를 쓰면 접을 수 있습니다.')
        : fold.getAttribute('aria-label');
    }
  }
  const physicalLCD = root.querySelector('.hardware-lcd');
  if (physicalLCD) physicalLCD.textContent = ch.draft || t('New message','새 메시지');
  for (const control of root.querySelectorAll('[data-action="transmit"], [data-action="stage"][data-value="4"], [data-action="letter-step"][data-value="1"]')) {
    control.disabled = !ch.draft.trim();
  }
});

root.addEventListener('change', e=>{
  const target = e.target;
  if (intentFields.some(([field])=>field===target.dataset.field)) {
    record();
    state()[target.dataset.field] = target.value;
    render();
  }
});
root.addEventListener('toggle', e=>{
  if (!e.target.open && !e.target.isConnected) return;
  if (e.target.matches('.alternative')) state().alt = e.target.open;
  if (e.target.matches('.morse-assist')) state().morseAssist = e.target.open;
},true);

const isEditable=target=>target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');

function startMorse(target,pointer) {
  if (morsePress || dispatch || traveler.active() || traveler.held() || !state().opened || state().morse.length===morseWord.length) return;
  if (preferences.sound) void arm();
  morsePress={target,pointer,time:performance.now()};
  target.dataset.pressed='true';
  target.style.setProperty('--dash-ms',dashThreshold+'ms');
  physicalSound('contact',preferences.sound);
}

function endMorse() {
  if (!morsePress) return;
  const {time,target}=morsePress;
  morsePress=undefined;
  delete target.dataset.pressed;
  const mark=pulseSymbol(performance.now()-time);
  physicalSound('release',preferences.sound);
  perform('morse-mark',mark);
}

document.addEventListener('keydown', e => {
  const space = e.code === 'Space';
  if (e.key==='Escape' && manipulation.active()) manipulation.cancel();
  const first = space && !spaceDown && !e.repeat;
  if (space) spaceDown = true;
  if (dispatch) {
    if (e.key === 'Escape') transmission.stop();
    if (e.key === 'Tab') e.preventDefault();
    return;
  }
  if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented || document.querySelector('dialog[open]')) return;
  if (e.target.matches?.('[data-viewer3d]') && viewer?.keydown(e)) return e.preventDefault();
  if (e.key==='Enter' && e.target.matches?.('[data-morse-key]')) {
    e.preventDefault();
    if (!e.repeat) startMorse(e.target,null);
    return;
  }
  if (e.key==='Enter' && e.target.matches?.('[data-hold]')) {
    e.preventDefault();
    if (!e.repeat && !spaceDown && holdPointer===undefined) enterTravel=startTravel();
    return;
  }
  if (space && !isEditable(e.target)) {
    if (s.view==='chapter' && (e.target.closest('#main') && !e.target.closest('[data-action="enter-era"], [data-gallery]') || traveler.held() || e.target===document.body)) {
      e.preventDefault();
      if (first && !enterTravel && holdPointer === undefined) startTravel();
      return;
    }
  }
  if (s.view !== 'chapter' || s.mode !== 'use' || state().busy || state().completed || e.target.matches('input, textarea, select, [contenteditable]')) return;
  if (current().year === 1985 && state().stage === 1 && /^\d$/.test(e.key)) {
    e.preventDefault();
    dialDigit(e.key);
  } else if (current().year === 2000 && state().stage === 4 && (/^[\d*#]$/.test(e.key) || e.key === 'Backspace')) {
    e.preventDefault();
    perform(e.key==='Backspace'?'delete':'key',e.key);
  } else if (current().year === 2000 && state().stage === 4 && /^\p{L}$/u.test(e.key)) {
    // Letters typed on a computer keyboard do nothing here: point to the phone's own keypad instead.
    const hint=root.querySelector('[data-keypad-hint]');
    if (hint) { hint.removeAttribute('data-nudge'); void hint.offsetWidth; hint.setAttribute('data-nudge',''); }
    root.querySelector('.phone-keys')?.setAttribute('data-invite','');
  }
});

document.addEventListener('keyup',e=>{
  if(e.key==='Enter' && enterTravel) { enterTravel=false; e.preventDefault(); traveler.release(); return; }
  if(e.key==='Enter' && morsePress?.pointer===null) { e.preventDefault(); endMorse(); return; }
  if (e.code!=='Space') return;
  spaceDown = false;
  if(traveler.held() && !enterTravel && holdPointer===undefined) {
    e.preventDefault();
    traveler.release();
  }
});

root.addEventListener('pointerdown',e=>{
  if (e.target.closest('[data-grip]') && preferences.sound) void arm();
  if (e.button!==0 || !e.isPrimary) return;
  const hold=e.target.closest('[data-hold]');
  const morse=e.target.closest('[data-morse-key]');
  if (e.target.matches('[data-explode-range], [data-pager-door]')) {
    stopAnatomy();
    anatomyPointer = e.pointerId;
  }
  if (hold && !spaceDown && startTravel()) {
    holdPointer=e.pointerId;
    root.setPointerCapture(e.pointerId);
    e.preventDefault();
  } else if (morse) {
    startMorse(morse,e.pointerId);
    if (morsePress) morse.setPointerCapture(e.pointerId);
    e.preventDefault();
  }
});
root.addEventListener('pointerup',e=>{
  if (anatomyPointer === e.pointerId) anatomyPointer = undefined;
  if (holdPointer===e.pointerId) {
    holdPointer=undefined;
    traveler.release();
  }
  if (morsePress?.pointer===e.pointerId) endMorse();
});
for (const event of ['pointercancel','lostpointercapture']) root.addEventListener(event,e=>{
  if (anatomyPointer === e.pointerId) anatomyPointer = undefined;
  if (holdPointer===e.pointerId) {
    holdPointer=undefined;
    traveler.release();
  }
  if (morsePress?.pointer===e.pointerId) {
    delete morsePress.target.dataset.pressed;
    morsePress=undefined;
  }
});

document.addEventListener('pointerup',e=>{ if (anatomyPointer === e.pointerId) anatomyPointer=undefined; });

const pointerAngle = (event,rect) => Math.atan2(event.clientY-rect.top-rect.height/2,event.clientX-rect.left-rect.width/2)*180/Math.PI;
root.addEventListener('pointerdown',e=>{
  const digit = e.target.closest('.dial-digit');
  if (!digit || e.button !== 0 || !e.isPrimary) return;
  const wheel = digit.closest('[data-dial]');
  const rect = wheel.getBoundingClientRect();
  const start = pointerAngle(e,rect);
  const limit = rotateToStop(digit.dataset.value);
  drag = {wheel, rect, start, limit, digit:digit.dataset.value, pointer:e.pointerId, degrees:0};
  digit.setPointerCapture(e.pointerId);
});
root.addEventListener('pointermove',e=>{
  if (drag?.pointer !== e.pointerId) return;
  const angle = pointerAngle(e,drag.rect);
  const delta = (angle-drag.start+540)%360-180;
  drag.start = angle;
  const previous=drag.degrees;
  drag.degrees = Math.max(0,Math.min(drag.limit,drag.degrees+delta));
  if (Math.floor(previous/27)!==Math.floor(drag.degrees/27)) physicalSound('rotary',preferences.sound);
  drag.wheel.style.transform = `rotate(${drag.degrees}deg)`;
});
root.addEventListener('pointerup',e=>{
  if (drag?.pointer !== e.pointerId) return;
  const {digit,degrees,wheel,limit} = drag;
  drag = undefined;
  wheel.style.transform = '';
  if (degrees < 6) return;
  suppressDigitClick = true;
  setTimeout(()=>{suppressDigitClick=false;},0);
  // The finger stop is forgiving: releasing close to it still dials the digit.
  if (degrees >= limit-18) dialDigit(digit,degrees);
  else returnDial(wheel,degrees);
});
root.addEventListener('pointercancel',e=>{
  if (drag?.pointer !== e.pointerId) return;
  drag.wheel.style.transform = '';
  drag = undefined;
});
function interrupt() {
  manipulation.cancel();
  lastAction = null;
  holdPointer = anatomyPointer = undefined;
  spaceDown = false;
  enterTravel = false;
  if (morsePress) delete morsePress.target.dataset.pressed;
  morsePress = undefined;
  if (drag) drag.wheel.style.transform = '';
  drag = undefined;
  traveler.interrupt();
  stopAnatomy();
  if (dispatch) transmission.pause();
  silenceAll();
  pauseSound();
}
document.addEventListener('focusin',e=>{
  if (manipulation.active() && !e.target.closest('[data-grip]')) manipulation.cancel();
  if (traveler.state()==='charging' && isEditable(e.target)) traveler.release();
});
function resumeScene() {
  sceneSound();
  if (!document.hidden && dispatch) transmission.resume();
}
document.addEventListener('visibilitychange',()=>{ musicHidden(document.hidden); document.hidden?interrupt():resumeScene(); });
window.addEventListener('blur',interrupt);
window.addEventListener('focus',resumeScene);
window.addEventListener('pagehide',interrupt);
render();
